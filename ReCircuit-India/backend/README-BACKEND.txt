RECIRCUIT INDIA - UPDATED BACKEND MVP

IMPORTANT:
- This package intentionally does NOT contain your real .env or MongoDB credentials.
- Keep your existing backend/.env file. Do not overwrite it with .env.example.
- This package uses PickupRequest as the single pickup model. Pickup.js is no longer used by the API.
- Do not delete existing MongoDB collections manually.

INSTALL:
1. Back up your current backend folder.
2. Replace the source files with this package, but KEEP your existing .env.
3. Open terminal in backend folder.
4. Run: npm install
5. Run: npm run dev

API:
GET    /api/health

AUTH:
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

CATEGORIES:
GET    /api/categories
GET    /api/categories/:id
POST   /api/categories                 admin
PUT    /api/categories/:id             admin
DELETE /api/categories/:id             admin

PROVIDERS:
POST   /api/providers/apply
GET    /api/providers/me
GET    /api/providers/admin            admin
PATCH  /api/providers/admin/:id/verification  admin

PICKUPS:
POST   /api/pickups                    user
GET    /api/pickups/my                 user
PATCH  /api/pickups/:id/cancel         user
GET    /api/pickups/provider           approved collector
PATCH  /api/pickups/:id/accept         approved collector
POST   /api/pickups/:id/verify-otp     approved collector
PATCH  /api/pickups/:id/complete       approved collector
GET    /api/pickups/admin              admin

WALLET:
GET    /api/wallet                     logged-in user

ADMIN:
GET    /api/admin/dashboard            admin

RECYCLER BATCHES:
GET    /api/batches/my                 approved recycler
POST   /api/batches                    approved recycler
PATCH  /api/batches/:id/status         approved recycler

PICKUP FLOW:
1. User creates booking. In development mode, API returns handoverOtp once because SMS provider is not configured.
2. User shares OTP directly with collector only at actual handover.
3. Approved collector accepts request and verifies OTP.
4. Collector records actualWeight and completes pickup.
5. Buyback amount is credited to user's in-app wallet and recorded as a transaction.

LIMITATIONS / PRODUCTION TODO:
- OTP is returned in development API response for testing. Integrate an SMS provider before production; do not expose OTP in logs or public UI.
- Wallet is an internal ledger balance, not a bank/UPI payout integration.
- Certificate numbers are generated for recycler batches; branded PDF generation and regulatory validation still need implementation.
- MongoDB multi-document transactions require a replica set. MongoDB Atlas supports this; a standalone local MongoDB may not.
- This is an MVP backend, not a production compliance certification system.
