# Audit Summary — Sakura Motor Cars Platform

**Scope:** Full end-to-end audit (read-only, no fixes, no deployment, no production data alteration).
**Branch:** `feature/db-admin`
**Commit:** `8d51699`
**Working directory:** `D:\sakuramotorcars france\sakura-motorcars`

## What exists

A Next.js 16 App Router (React 19, TypeScript strict) luxury automotive site for Sakura Motor Cars, deployed at `https://sakuramotorcars.vercel.app`, backed by MongoDB Atlas free cluster (M0).

### Implemented layers

| Layer | Status | Details |
|---|---|---|
| Data layer (`lib/db.ts`) | Implemented | Cached MongoClient, typed accessors for 14 collections |
| Auth (`lib/auth.ts`, `lib/auth/actions.ts`) | Implemented | bcryptjs cost 12, jose HS256 JWT in `sakura_session` cookie, 7-day expiry |
| Middleware/protection (`proxy.ts`) | Implemented | Matcher `/account/:path*`, `/admin/:path*`, `/login`, `/register` |
| Public models (`/models`, `/models/[slug]`) | Implemented | Data-driven from DB (`getPublishedCars`, `getCarBySlug`) |
| Home page | Implemented | Data-driven, async server component |
| Account area (`/account`, orders, wishlist, profile) | Implemented | Auth-gated, read-oriented |
| Admin (`/admin`, cars, orders, customers) | Implemented | Admin-gated, mostly read-only listings |
| Cart (`/cart`, `/browse`) | Implemented | localStorage cart, purchase order action |
| View tracking (`lib/actions/views.ts`) | Implemented | Non-blocking car view dedupe |
| API routes | Partial | `/api/wishlist/toggle`; several listed API routes return 404 |
| Seed scripts | Implemented | `db-setup.ts`, `db-seed.ts`, `admin-seed.ts`, `demo-data.ts`, `seed-sports-cars.ts` |
| Route audit script | Implemented | `scripts/route-audit.mjs` |

### Database

- MongoDB Atlas free cluster; local sandbox cannot resolve `db.q0nnegs.mongodb.net` SRV records (uses Cloudflare DNS `1.1.1.1` fallback)
- 4 databases observed: `sakura`, `sakura ` (trailing space), `sakura_dev`, `sakura_dev ` (trailing space)
- Testing on `sakura_dev`; production `sakura` must NOT be touched
- 14 collections: `users`, `categories`, `cars`, `units`, `orders`, `wishlists`, `reviews`, `testDrives`, `commissions`, `carViews`, `carDailyStats`, `auditLogs`, `subscribers`, `contactMessages`, `settings`

### Seed data (sakura_dev)

| Collection | Count |
|---|---|
| users | 41 (40 demo + 1 admin) |
| cars | 3 (Phantom, Kaze, Yama) |
| orders | 120 |
| wishlists | 14 |
| categories | 6 |
| units | 9 |
| settings | 1 |
| carViews | 59 |
| carDailyStats | 0 |
| testDrives / commissions / auditLogs / subscribers / contactMessages | 0 |

### Verification

- `tsc --noEmit`: clean
- `eslint`: clean (2 pre-existing warnings)
- `npm run build`: passes (31 routes + middleware proxy)
- Admin credentials: local dev only — set via `ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD` env vars (never committed)
- AUTH_SECRET: generated secret, set via env var (never committed)

## Audit approach

Audit conducted as three user roles:
1. **Anonymous** (no session cookie)
2. **Customer** (valid JWT cookie)
3. **Admin** (admin JWT cookie)

Route audit script `scripts/route-audit.mjs` signs HS256 JWT cookies and tests routes per role, checking status codes, redirects, and secret exposure in response bodies.

## Key findings (summary)

- No secrets exposed in response bodies or client bundles
- Role-based redirect logic works correctly per role
- Admin pages are largely read-only listings (no create/edit/delete handlers wired)
- Several API routes referenced in docs return 404 (`/api/contact`, `/api/test-drive`, `/api/bespoke`, `/api/experience`, `/api/auth/*`)
- Cart is localStorage-only (no server persistence)
- Pricing uses dollars in UI but cents in DB; conversion present but ad-hoc
- `carDailyStats` empty until runtime views accumulate
- No rate limiting on login/register/forms
- No NoSQL injection hardening visible
- No security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors)
- Audit log exists but empty; no audit writes observed in actions

Full details in: ROUTE_MAP.md, INTERACTION_MAP.md, FLOW_MAPS.md, DATA_TRAIL_REPORT.md, NAVBAR_REPORT.md, PLAN_COMPLETENESS.md, DEFECT_REGISTER.md