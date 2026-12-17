ALTER TABLE public.dose_push_schedule ADD COLUMN hold_until timestamptz;

CREATE OR REPLACE FUNCTION public.dose_push_sync(p_catch_up boolean DEFAULT false)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expr text;
  v_needed boolean;
  v_late boolean;
  v_state public.dose_push_schedule%ROWTYPE;
BEGIN
  -- serialise concurrent saves so the last one always sees the others' dose times
  PERFORM pg_advisory_xact_lock(871204551);
  SELECT * INTO v_state FROM public.dose_push_schedule WHERE id;
  IF NOT FOUND THEN RETURN NULL; END IF;

  BEGIN
    WITH zones AS (
      SELECT DISTINCT s.user_id, coalesce(z.name, 'Asia/Kolkata') AS tz
      FROM public.push_subscriptions s
      JOIN public.premium_users p
        ON p.user_id = s.user_id AND (p.expires_at IS NULL OR p.expires_at > now())
      LEFT JOIN pg_timezone_names z ON z.name = s.tz
    ), raw AS (
      SELECT zn.tz,
        CASE WHEN t.hhmm ~ '^([01]?\d|2[0-3]):[0-5]\d'
          THEN split_part(t.hhmm, ':', 1)::int * 60 + left(split_part(t.hhmm, ':', 2), 2)::int
        END AS t_min
      FROM zones zn
      JOIN public.medicines m
        ON m.user_id = zn.user_id AND m.status = 'active'
       AND (m.end_date IS NULL OR m.end_date >= current_date - 1)
      CROSS JOIN LATERAL unnest(m.times) AS t(hhmm)
    ), doses AS (
      SELECT DISTINCT tz, t_min FROM raw WHERE t_min IS NOT NULL
    ), ticks AS (
      -- first 5-minute mark at or after each dose time, in UTC (today's and tomorrow's offset)
      SELECT DISTINCT ceil((extract(hour FROM u.at_utc) * 60 + extract(minute FROM u.at_utc)) / 5.0)::int * 5 AS tick
      FROM doses d
      CROSS JOIN generate_series(0, 1) AS n
      CROSS JOIN LATERAL (
        SELECT ((((now() AT TIME ZONE d.tz)::date + n + make_interval(mins => d.t_min)) AT TIME ZONE d.tz) AT TIME ZONE 'UTC') AS at_utc
      ) u
    ), gates AS (
      -- wake 2 minutes before each mark (switch on) and 3 minutes after it (switch off)
      SELECT DISTINCT (tick + o + 1440) % 1440 AS g FROM ticks CROSS JOIN (VALUES (-2), (3)) AS off(o)
    ), gap AS (
      -- minutes from each dose time to the next 5-minute mark, in the user's own time zone
      SELECT ((((floor((extract(hour FROM l.ts) * 60 + extract(minute FROM l.ts)) / 5)::int * 5 + 5) - d.t_min) % 1440) + 1440) % 1440 AS mins
      FROM doses d
      CROSS JOIN LATERAL (SELECT now() AT TIME ZONE d.tz AS ts) l
    )
    SELECT
      CASE WHEN NOT EXISTS (SELECT 1 FROM gates) THEN '26 1 * * *'
        ELSE (SELECT string_agg(v::text, ',' ORDER BY v) FROM (SELECT DISTINCT g % 60 AS v FROM gates) a)
          || ' ' ||
          (SELECT string_agg(v::text, ',' ORDER BY v) FROM (SELECT DISTINCT g / 60 AS v FROM gates) b)
          || ' * * *'
      END,
      EXISTS (SELECT 1 FROM gap WHERE mins <= 4),
      EXISTS (SELECT 1 FROM gap WHERE mins IN (5, 6))
    INTO v_expr, v_needed, v_late;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'dose_push_sync plan failed: %', SQLERRM;
    v_expr := '3-59/5 * * * *';
    v_needed := true;
    v_late := false;
  END;

  -- a dose time saved just after its own mark is still sent at the next mark, as before
  IF p_catch_up AND v_late THEN
    v_state.hold_until := now() + interval '6 minutes';
    UPDATE public.dose_push_schedule SET hold_until = v_state.hold_until WHERE id;
  END IF;
  IF v_state.hold_until IS NOT NULL AND v_state.hold_until > now() THEN
    v_needed := true;
  END IF;

  IF v_state.gate_expr IS DISTINCT FROM v_expr THEN
    PERFORM cron.schedule('dose-push-gate', v_expr, 'SELECT public.dose_push_sync(false);');
    UPDATE public.dose_push_schedule SET gate_expr = v_expr WHERE id;
  END IF;
  PERFORM cron.alter_job(v_state.job_id, active := v_needed);
  RETURN v_expr || ' | ' || v_needed::text;
END;
$$;

REVOKE ALL ON FUNCTION public.dose_push_sync(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dose_push_sync(boolean) TO service_role;

SELECT public.dose_push_sync(false);