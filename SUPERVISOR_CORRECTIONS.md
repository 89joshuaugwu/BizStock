# BizStock supervisor corrections

- All products are validated inside one Firestore transaction before checkout writes. The stock changes, sale, movement documents and request receipt commit together.
- Purchases are committed with their stock changes, latest purchase cost, movement and request receipt.
- The server derives tenant and role from verified Firebase Auth. Direct client product writes are denied. Owners use the product API, and the separate stock adjustment form records a reason, quantity, actor and time.
- Products with zero remaining stock may be archived without deleting transaction history.
- Sale lines record the configured cost at the time of sale. Reports use that snapshot for gross profit, not net profit. This is latest configured cost, not FIFO or weighted average. Legacy lines without snapshots are flagged as unavailable, not valued at zero.
- Repeated identical requests reuse a request ID while the browser has not received a success response. Explicit server transaction retries are handled by Firestore.
- Platform admin uses a one-hour HMAC-signed cookie tied to the password and a Firestore-backed global login-attempt limit. Individual administrator accounts/MFA remain future improvements.
- Stock notifications are best-effort after commit and may duplicate under repeated low-stock movements.
- Frontend updates retain the original violet branding and existing owner/staff routes.

## Deployment and acceptance

Use Node 22+, npm ci, npm run test:inventory, npm run lint, npm run build. Publish firestore.rules in the same Firebase project as the deployment. Test with dedicated demo tenants and products. Exercise owner product creation/edit/archive, normal sale, insufficient stock, multi-item rejection with no writes, concurrent sale of final item, cross-tenant rejection, staff restrictions, direct SDK stock update denial, purchase and historical cost, reasoned stock correction and admin sessions. Do not run destructive tests on real customer inventory.

Local transaction-model tests do not replace Firestore emulator or authenticated deployment testing. The original report's all-tests-passed claim must not be reused without evidence.
