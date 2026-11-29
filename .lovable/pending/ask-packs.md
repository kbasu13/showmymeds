Ask reply packs (ask50 ₹49, ask100 ₹89) — database step is ready in .lovable/pending/ask-topups.sql but not applied because Cloud is paused (out of Cloud credits).

Done:
- ASK_PACKS/isAskPack/planLabel in src/lib/plans.ts; prices and pack allowance tests.
- Premium page shows both packs to active Premium users, with UPI UTR payment dialog and no discount codes.
- Payment, subscription, invoice and Admin labels distinguish Ask packs from Premium.
- Admin Make/Revoke Admin controls and server function are implemented; self-revoke is blocked and unit-tested.

After Cloud resumes:
1. Apply .lovable/pending/ask-topups.sql with lov_database--migration (name: ask_reply_topups). It creates ask_topups, consume_ask_topup(), and updates submit_payment/admin_review_payment.
2. In api/ask.ts, when monthly count >= 100, call db.rpc("consume_ask_topup") after validating the request; return a buy-more 429 if none remains.
3. In ask.tsx, query own ask_topups, sum replies-used, pass packLeft to askAllowanceState, show replies left and Buy more link, and disable Send when blocked.
4. Run all tests, verify pack purchase -> admin approval -> balance -> Ask consumption end-to-end, then commit.
