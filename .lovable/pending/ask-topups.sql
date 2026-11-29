CREATE TABLE public.ask_topups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  payment_id uuid NOT NULL UNIQUE REFERENCES public.payments(id),
  replies integer NOT NULL CHECK (replies > 0),
  used integer NOT NULL DEFAULT 0 CHECK (used >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (used <= replies)
);
GRANT SELECT ON public.ask_topups TO authenticated;
GRANT ALL ON public.ask_topups TO service_role;
ALTER TABLE public.ask_topups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ask topups" ON public.ask_topups FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "admin ask topups" ON public.ask_topups FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX ask_topups_user_available ON public.ask_topups (user_id, created_at);

CREATE OR REPLACE FUNCTION public.consume_ask_topup()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare chosen uuid;
begin
  if auth.uid() is null then raise exception 'Please sign in again.'; end if;
  if not public.is_account_active() then raise exception 'Account access is suspended.'; end if;
  if not exists (select 1 from premium_users where user_id = auth.uid() and (expires_at is null or expires_at > now())) then
    raise exception 'Ask reply packs need active Premium.';
  end if;
  update public.ask_topups as t set used = t.used + 1
  where t.id = (
    select id from public.ask_topups
    where user_id = auth.uid() and used < replies
    order by created_at, id limit 1 for update skip locked
  )
  returning t.id into chosen;
  if chosen is null then raise exception 'No extra Ask replies left.'; end if;
  return chosen;
end $$;
REVOKE EXECUTE ON FUNCTION public.consume_ask_topup() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.consume_ask_topup() TO authenticated;

CREATE OR REPLACE FUNCTION public.submit_payment(_plan text, _code text, _utr text, _bill_name text, _gstin text)
RETURNS public.payments LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare price numeric; pct int := 0; base numeric; gst numeric; r public.payments; u text := upper(regexp_replace(coalesce(_utr,''), '\s', '', 'g'));
  g text := nullif(upper(trim(coalesce(_gstin,''))), '');
begin
  if auth.uid() is null then raise exception 'Please sign in again.'; end if;
  if not public.is_account_active() then raise exception 'Account access is suspended.'; end if;
  price := case _plan when 'monthly' then 99 when 'yearly' then 990 when 'lifetime' then 4990 when 'ask50' then 49 when 'ask100' then 89 else null end;
  if price is null then raise exception 'Unknown plan'; end if;
  if _plan in ('ask50', 'ask100') then
    if not exists (select 1 from premium_users where user_id = auth.uid() and (expires_at is null or expires_at > now())) then
      raise exception 'Ask reply packs need active Premium.';
    end if;
    if length(trim(coalesce(_code, ''))) > 0 then raise exception 'Discount codes are not valid for Ask reply packs.'; end if;
  end if;
  if u !~ '^[A-Z0-9]{8,30}$' then raise exception 'Enter the UPI transaction ID (UTR) shown in your UPI app.'; end if;
  if g is not null and g !~ '^[0-9]{2}[A-Z0-9]{13}$' then raise exception 'GSTIN should be 15 characters, like 19ABCDE1234F1Z5.'; end if;
  if exists (select 1 from payments where upper(utr) = u and status <> 'rejected') then raise exception 'This transaction ID was already submitted.'; end if;
  if exists (select 1 from payments where user_id = auth.uid() and status = 'pending') then raise exception 'You already have a payment waiting for approval.'; end if;
  if _code is not null and length(trim(_code)) > 0 then pct := public.redeem_discount(_code, _plan); end if;
  base := round(price * (100 - pct) / 100.0);
  gst := round(base * 18 / 100.0, 2);
  insert into payments(user_id, plan, discount_code, discount_percent, base_amount, gst_amount, total, utr, bill_name, user_gstin)
    values (auth.uid(), _plan, nullif(upper(trim(coalesce(_code,''))), ''), pct, base, gst, base + gst, u, nullif(trim(coalesce(_bill_name,'')), ''), g)
    returning * into r;
  return r;
end $$;
REVOKE EXECUTE ON FUNCTION public.submit_payment(text,text,text,text,text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.submit_payment(text,text,text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_review_payment(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare p public.payments; cur timestamptz; base timestamptz; exp timestamptz; cid uuid; rid uuid;
begin
  if not public.is_account_active() or not public.has_role(auth.uid(), 'admin') then raise exception 'Only an admin can do this.'; end if;
  select * into p from payments where id = _id for update;
  if not found then raise exception 'Payment not found'; end if;
  if p.status <> 'pending' then raise exception 'This payment was already reviewed.'; end if;
  if not _approve then
    update payments set status = 'rejected', admin_note = nullif(trim(coalesce(_note,'')), ''), reviewed_at = now() where id = _id;
    if p.discount_code is not null then
      select id into cid from discount_codes where code = p.discount_code for update;
      if cid is not null then
        select id into rid from discount_redemptions where code_id = cid and user_id = p.user_id order by redeemed_at desc limit 1;
        if rid is not null then
          delete from discount_redemptions where id = rid;
          update discount_codes set used_count = greatest(used_count - 1, 0) where id = cid;
        end if;
      end if;
    end if;
    return;
  end if;
  if p.plan in ('ask50', 'ask100') then
    insert into ask_topups(user_id, payment_id, replies)
      values (p.user_id, p.id, case p.plan when 'ask50' then 50 when 'ask100' then 100 end)
      on conflict (payment_id) do nothing;
    update payments set status = 'approved', reviewed_at = now(), premium_until = null,
      admin_note = nullif(trim(coalesce(_note,'')), ''),
      invoice_no = 'SMM/' || to_char(now(), 'YYYYMM') || '/' || lpad(nextval('public.invoice_seq')::text, 4, '0')
      where id = _id;
    return;
  end if;
  select expires_at into cur from premium_users where user_id = p.user_id;
  base := greatest(coalesce(cur, now()), now());
  exp := case p.plan when 'monthly' then base + interval '1 month' when 'yearly' then base + interval '1 year' else null end;
  insert into premium_users(user_id, expires_at, source) values (p.user_id, exp, 'payment')
    on conflict (user_id) do update set expires_at = excluded.expires_at, granted_at = now(), source = 'payment';
  update payments set status = 'approved', reviewed_at = now(), premium_until = exp,
    admin_note = nullif(trim(coalesce(_note,'')), ''),
    invoice_no = 'SMM/' || to_char(now(), 'YYYYMM') || '/' || lpad(nextval('public.invoice_seq')::text, 4, '0')
    where id = _id;
end $$;
REVOKE EXECUTE ON FUNCTION public.admin_review_payment(uuid,boolean,text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.admin_review_payment(uuid,boolean,text) TO authenticated;
