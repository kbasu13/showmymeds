<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Owner account management uses authenticated server functions that verify active status and the database admin role before loading the privileged client; never expose the account directory through browser-admin queries.
- Suspension uses Auth bans plus restrictive database/storage policies against live banned status, so existing tokens cannot retain data access.
- Account contact presentation uses libphonenumber-js to format explicit international numbers without guessing the country of national-only numbers.
- Referral attribution uses per-share opaque links and database claims restricted to new accounts; mobile-derived codes are hashed with the sender ID to avoid publishing mobile numbers.
- Caregiver invitation expiry is enforced in database triggers and acceptance functions; named-link reads expose only linked parties' display names.
- Family and referral sharing reuse browser-safe validation schemas and field errors before persistence; server validation remains enforced without exposing serialized errors.
- Dose push sends dedupe each dose through push_sent, and expired device subscriptions are deleted on 404/410.
- Production builds never emit source maps; keeps client source unreadable in browser tools.
- UPI Premium activates only via admin approval of a submitted UTR (`submit_payment` → `admin_review_payment`); users cannot self-activate because personal UPI gives no payment confirmation.
- Resolve personal display names through the shared profile-name helper and cached profile hook, preserving explicit invoice billing names and contact emails so identity presentation stays consistent without changing account records.
- Ask attachments upload to the caller's own private folder and only paths under that user id are read server-side (photos to the vision model, PDFs text-extracted with unpdf); voice recordings are transcribed by /api/ask-transcribe behind the same active-and-Premium checks, so one account can never read another's file.
- Dose push job stays `*/5` but is switched on/off by `dose_push_sync()`: a SQL-only `dose-push-gate` cron (re-timed by triggers on medicines, push_subscriptions, premium_users) wakes it 2 min before each dose mark and sleeps it 3 min after; never re-time the managed job itself, and keep `dose_push_schedule.job_id` equal to its id.
