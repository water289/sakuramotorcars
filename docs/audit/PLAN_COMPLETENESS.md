# Plan Completeness Table — Sakura Motor Cars

Based on `update info/KILO_MASTER_PROMPT.md` (the master plan) vs. implemented state.

## Phase 0 — Audit

| Requirement | Status | Evidence |
|---|---|---|
| `docs/AUDIT.md` — framework, routes, components, hard-coded content, forms, styling, image handling, env vars | ✅ Complete | `docs/AUDIT.md` exists |
| `docs/DESIGN_TOKENS.md` — colours, fonts, spacing, components, "how to build a new page" recipe | ✅ Complete | `docs/DESIGN_TOKENS.md` exists |
| Checkpoint: summarise findings in 15 lines | ⚠️ Not done as separate deliverable | Findings in `docs/AUDIT.md` |

## Phase 1 — Data layer

| Requirement | Status | Evidence |
|---|---|---|
| `lib/db.ts` — cached MongoClient, `getDb()`, typed accessors, throw if env missing | ✅ Complete | `lib/db.ts` |
| 14 collections with `$jsonSchema` validators | ⚠️ Scripts exist but not verified against live DB | `scripts/db-setup.ts` |
| All specified indexes | ⚠️ Defined in script | `scripts/db-setup.ts` |
| `scripts/db-setup.ts` idempotent, `--db` override | ✅ Complete | `scripts/db-setup.ts` |
| `scripts/db-seed.ts` idempotent import of `db/seed/*.json` | ✅ Complete | `scripts/db-seed.ts` |
| `scripts/admin-seed.ts` bcrypt cost 12, refuses prod unless `--force` | ✅ Complete | `scripts/admin-seed.ts` |
| `scripts/demo-data.ts` deterministic demo data, `isDemo:true`, `--reset-demo` | ✅ Complete | `scripts/demo-data.ts` |
| npm scripts `db:setup`, `db:seed`, `db:demo`, `db:admin` | ✅ Complete | `package.json` |
| `docs/db-evidence.txt` with explain('executionStats') | ❌ Missing | Not created |
| `MONGODB_URI`, `MONGODB_DB`, `AUTH_SECRET` env vars | ✅ Complete | `.env.example` + `.env.local` |

## Phase 2 — Authentication and roles

| Requirement | Status | Evidence |
|---|---|---|
| bcryptjs cost 12, min 10 chars, password ≠ email | ✅ Complete | `lib/auth.ts`, `lib/auth/actions.ts` |
| JWT in httpOnly Secure SameSite=Lax cookie, 7-day, rotating on login | ✅ Complete | `lib/auth.ts`, `setSessionCookie` |
| Payload: `sub`, `role`, `iat`, `exp` only | ✅ Complete | `SessionPayload` type |
| Re-check user `status` and `role` from DB for admin actions | ⚠️ Partial — `requireRole` checks token payload only, not live DB status | `lib/auth/actions.ts` login checks `status === 'blocked'` |
| Middleware redirects unauthenticated to `/login?next=...` | ✅ Complete | `proxy.ts` |
| Non-admins away from `/admin` with redirect | ✅ Complete | `proxy.ts` |
| Role enforced on every server action and API handler | ❌ Not implemented — API routes mostly 404; actions lack consistent role checks | — |
| Per-IP and per-email login rate limiting | ❌ Not implemented | — |
| Generic error messages, lock after 5 failures, constant-time compare | ⚠️ Partial — generic messages only | `lib/auth/actions.ts` |
| `Origin` check on mutating requests | ❌ Not implemented | — |
| zod validation on every input | ⚠️ Partial — auth actions use zod; others inconsistent | — |
| Email normalised to lowercase | ✅ Complete | `findUserByEmail`, register |
| `requireRole()` helper used everywhere | ⚠️ Partial — used in admin pages, not all actions | `lib/auth.ts` |
| UI: login/register in luxury style | ✅ Complete | `app/login`, `app/register` |
| Navbar: account icon, Sign in / account menu, Admin link for staff/admin | ✅ Complete | `components/layout/Navbar.tsx` |

## Phase 3 — Data-driven public site

| Requirement | Status | Evidence |
|---|---|---|
| `/models`, `/models/[slug]`, home page data-driven from `cars` (published only) | ✅ Complete | `app/models/page.tsx`, `app/models/[slug]/page.tsx`, `app/page.tsx` |
| Pixel-identical look to original | ✅ Complete | Same design tokens, components |
| Migrate text, specs, galleries, colours, story into DB | ⚠️ Partial — seed data has 3 cars; story[] and some fields not populated | `db/seed/cars.json` |
| Caching: ISR or cached fetches, invalidated by `revalidateTag`/`revalidatePath` | ❌ Not implemented — `dynamic = 'force-dynamic'` on all pages (no caching) | `app/models/page.tsx`, `app/models/[slug]/page.tsx` |
| Unknown slug → 404 | ✅ Complete | `notFound()` |
| Draft/archived → 404 publicly | ✅ Complete | `status: 'published'` filter |
| Wishlist heart button with optimistic UI + sign-in prompt for guests | ❌ Not implemented — heart button on browse cards has no handler | `app/browse/page.tsx` |
| Purchase and Rent CTAs (hidden if not purchasable/rentable) | ❌ Partial — "Configure & Explore" links to detail page; no Rent CTA | `app/models/page.tsx` |
| From-price and per-day price | ✅ Complete | `priceRange` in `lib/cars.ts` |
| Availability note for rent | ❌ Not implemented | — |
| View tracking: non-blocking, dedupe per session/car/day, `carViews` + `carDailyStats` + `cars.stats.views` | ✅ Complete | `lib/actions/views.ts` |
| Ignore bots by user-agent | ❌ Not implemented | — |

## Phase 4 — Customer features

| Requirement | Status | Evidence |
|---|---|---|
| `/account` overview (greeting, latest order, wishlist count) | ✅ Complete | `app/account/page.tsx` |
| Orders list + detail with status timeline, cancel while pending | ⚠️ Partial — list exists; detail page exists; no timeline, no cancel | `app/account/orders/page.tsx`, `[id]/page.tsx` |
| Wishlist grid, remove, move to order | ⚠️ Partial — grid + remove via API; no "move to order" | `app/account/wishlist/page.tsx` |
| Profile: name, phone, country, addresses CRUD, change password | ⚠️ Partial — read-only display; ProfileForm exists but no submit handler wired | `app/account/profile/page.tsx` |
| Order flow `/order/new?car=<slug>&type=...` requires login, guests sent to login | ❌ Not implemented — no `/order/new` route; purchase only via `/cart` | — |
| Multi-step: Choose → Configure → Review → Confirm | ❌ Not implemented | — |
| Colour with price delta | ❌ Not implemented | — |
| Purchase: financing, delivery address, date, notes | ❌ Not implemented | — |
| Rental: calendar, unavailable ranges, pickup, insurance | ❌ Not implemented | — |
| Review step with itemised server price + terms checkbox | ❌ Not implemented | — |
| Confirm creates `pending` order, confirmation page with order ref | ⚠️ Partial — `createOrderAction` creates pending order, redirects to order detail | `lib/actions/cart.ts` |
| Pricing rules from `settings` (never hard-coded) | ⚠️ Partial — vatRate from settings with 0.2 fallback; other rates hard-coded | `lib/actions/cart.ts` |
| Rental availability: units − overlapping rentals > 0 | ❌ Not implemented | — |
| Purchase reserves unit (`reserved`); delivery marks `sold` | ❌ Not implemented | — |
| Simulated payments (no card handling) | ❌ Not implemented | — |
| Wire Experience → `testDrives`, Bespoke → `commissions`, Inner Circle → `subscribers`, Contact → `contactMessages` | ❌ Not implemented — all forms are local-state only | — |
| Server validation, honeypot, rate limit on forms | ❌ Not implemented | — |
| Status machines (purchase/rental transitions) with `statusHistory` + `auditLogs` | ❌ Not implemented | — |

## Phase 5 — Admin panel

| Requirement | Status | Evidence |
|---|---|---|
| Dashboard KPI cards, charts, filters | ⚠️ Partial — KPI cards only; no charts, no date-range filter | `app/admin/page.tsx` |
| Cars table: search, filters, sort, pagination, bulk actions | ⚠️ Partial — table only; no search/filter/sort/pagination | `app/admin/cars/page.tsx` |
| Create/Edit form with tabs (General, Pricing, Powertrain, Features, Colours, Media, Fleet units, SEO, Visibility) | ⚠️ Partial — Create form exists (single page, no tabs); Edit form exists; no tabbed structure | `app/admin/cars/new/page.tsx`, `[id]/page.tsx` |
| Unsaved-changes guard, zod errors, duplicate-slug detection | ❌ Not implemented | — |
| Duplicate car action, archive instead of hard delete | ❌ Not implemented | — |
| `revalidateTag` on changes | ❌ Not implemented | — |
| Orders: filters, search, CSV export, detail with timeline, status actions, unit assignment, payment received, print sheet | ⚠️ Partial — listing + detail only | `app/admin/orders/page.tsx`, `[id]/page.tsx` |
| Customers: list/detail, block/unblock, change role | ⚠️ Partial — listing + detail only | `app/admin/customers/page.tsx`, `[id]/page.tsx` |
| Engagement: wishlist leaderboard, reviews moderation | ❌ Not implemented | — |
| Requests: test drives, commissions, contact, subscribers with status workflow, CSV export | ❌ Not implemented | — |
| Analytics (Phase 6) | ❌ Not implemented | — |
| Audit log: filterable list with diffs | ❌ Not implemented — collection empty, no UI | — |
| Settings: VAT, deposit, tiers, security deposit, max days; staff management | ❌ Not implemented — no settings UI | — |

## Phase 6 — Analytics

| Requirement | Status | Evidence |
|---|---|---|
| `lib/analytics.ts` with aggregation pipelines | ❌ Not implemented | — |
| Per-car performance table, most liked/ordered, funnel, revenue by month, rental utilisation, orders by status/country, top customers, price-band distribution, test drives per model, commissions by budget | ❌ Not implemented | — |
| `$facet` dashboard, `cars.stats` maintenance, "Recompute stats" action | ❌ Not implemented | — |
| Charts with text fallback tables and empty states | ❌ Not implemented | — |

## Phase 7 — Security and robustness

| Requirement | Status | Evidence |
|---|---|---|
| Every `/admin` page, action, API enforces role server-side | ⚠️ Partial — pages use `requireRole`; API routes mostly missing | — |
| Customer can only read/modify own data | ⚠️ Partial — orders/wishlist filtered by userId; no ID-tampering tests | — |
| No NoSQL injection (coerce types, reject `$`-prefixed keys) | ❌ Not implemented | — |
| zod validation on every endpoint; length limits; sanitised output | ⚠️ Partial — auth actions only | — |
| Rate limits on login, register, forms, wishlist toggle | ❌ Not implemented | — |
| Security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors) | ❌ Not implemented | — |
| Cookie flags (httpOnly, Secure, SameSite) | ✅ Complete | `lib/auth.ts` |
| No secrets in client bundle | ✅ Complete | Verified — no secrets in code |
| User-friendly messages, no stack traces, server logs without PII | ⚠️ Partial — generic auth errors; other errors unchecked | — |
| Atlas dedicated DB user with least privilege | ❌ Not verified | — |

## Phase 8 — QA and release

| Requirement | Status | Evidence |
|---|---|---|
| `npm run lint`, type-check, `npm run build` clean | ✅ Complete | Verified: tsc clean, eslint clean, build passes |
| Unit tests for pricing, overlap, status transitions | ❌ Not implemented | — |
| Manual test matrix in `docs/TEST_PLAN.md` | ❌ Not implemented | — |
| Lighthouse ≥ 90 perf/a11y on public pages | ❌ Not run | — |
| Deploy Vercel preview at `sakura_dev`, run matrix | ❌ Not done (audit only — no deployment) | — |
| `docs/IMPLEMENTATION_NOTES.md` with Lab evidence section | ❌ Not implemented | — |

## Overall completeness

| Phase | Complete | Partial | Not started |
|---|---|---|---|
| Phase 0 — Audit | ✅ | — | — |
| Phase 1 — Data layer | ⚠️ | Scripts defined; evidence missing | — |
| Phase 2 — Auth | ⚠️ | Core auth works; rate limiting, Origin checks, live status re-check missing | — |
| Phase 3 — Data-driven public | ✅ | Caching, wishlist heart, Rent CTA, availability, bot filtering missing | — |
| Phase 4 — Customer features | ⚠️ | Account read-only; order flow via cart only; forms not wired; no status machine | — |
| Phase 5 — Admin panel | ⚠️ | Read-only listings; no create/edit/delete handlers; no settings, audit log UI | — |
| Phase 6 — Analytics | ❌ | Not implemented | — |
| Phase 7 — Security | ⚠️ | Cookie flags OK; headers, rate limiting, NoSQL hardening missing | — |
| Phase 8 — QA | ⚠️ | Build/lint/typecheck clean; tests, TEST_PLAN, Lighthouse, IMPLEMENTATION_NOTES missing | — |
