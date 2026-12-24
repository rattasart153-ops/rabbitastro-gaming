# Rabbitastro Wallet Backend

## Stack
- Vercel Node.js serverless functions
- Supabase PostgreSQL + private Storage bucket
- Player identity: Player ID + Recovery Code (no conventional account/password login)
- Currency: Moon and Moony
- Manual THB transfer; admin approval required before Moony is credited

## Environment variables
Set these in Vercel Project Settings (never commit real values):
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- RECOVERY_PEPPER (long random secret, keep stable; rotating it requires a recovery migration)
- WALLET_ADMIN_API_KEY (long random admin-only secret)

## Database setup
1. Create a Supabase project.
2. Run `supabase/migrations/001_wallet.sql` in the Supabase SQL Editor.
3. Create a private Storage bucket named `payment-proofs` (max file size 5 MB; allow JPEG, PNG, WebP and PDF).
4. Insert top-up packages into `topup_packages` only after deciding the THB-to-Moony rates.

## API foundation
- POST /api/wallet/register — creates Player ID, one-time Recovery Code and both wallets at zero.
- POST /api/wallet/recover — validates Player ID + Recovery Code and issues a 30-day bearer session.
- GET /api/wallet/balance — reads authoritative Moon/Moony balances.
- GET /api/wallet/history — reads the player's ledger and top-up requests.
- POST /api/wallet/topups — creates a pending manual top-up request from an active package.
- POST /api/wallet/submit-proof — uploads transfer evidence to private Storage and marks the request submitted.
- GET /api/admin/topup-queue — admin-only list of submitted requests.
- POST /api/admin/approve-topup — admin-only approve/reject operation; approval credits Moony exactly once in a database transaction.

## Security notes
- Never expose SUPABASE_SERVICE_ROLE_KEY, RECOVERY_PEPPER or WALLET_ADMIN_API_KEY in browser code.
- The browser's Local Storage is a cache only; it must never be trusted as the source of Moony.
- Recovery Code is returned once at registration; only its scrypt hash is stored.
- Admin approval is server-side and uses a row lock plus unique idempotency key.
- Payment proof files are stored in a private bucket; only the backend/admin service role should access them.
- This is a backend foundation, not yet a production payment service. Admin queue currently returns private storage paths; add a short-lived signed-URL endpoint before building the admin UI.
- Rate limiting, proof-image inspection, admin identity/roles, player session revocation, automated bank reconciliation, and a complete browser integration remain required before production.
- Set up monitoring, database backups, retention rules and a proper admin identity system before accepting real customer payments.
