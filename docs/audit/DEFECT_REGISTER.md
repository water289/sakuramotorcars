# Defect Register — Sakura Motor Cars

**Scope:** Audit only — defects documented, not fixed.
**Branch:** `feature/db-admin`
**Date:** 2026-12-23
**Build verified:** `tsc --noEmit` clean, `eslint` clean (app code), `npm run build` passes (31 routes)

## Resolved defects (present at earlier audit, now fixed)

| ID | Severity | Area | Description | Resolution |
|---|---|---|---|---|
| D-001 | High | Auth | `/api/auth/session` returned 404 | Route handler exists at `app/api/auth/session/route.ts` |
| D-002 | High | Auth | `/api/auth/logout` returned 404 | Route handler exists at `app/api/auth/logout/route.ts` |
| D-004 | High | Admin | `/admin/cars/create` POST handler missing | Route handler exists at `app/admin/cars/create/route.ts` |
| D-005 | High | Admin | `/admin/cars/[id]/delete` POST handler missing | Route handler exists at `app/admin/cars/[id]/delete/route.ts` |
| D-006 | High | Admin | No update handler for editing cars | Route handler exists at `app/admin/cars/[id]/update/route.ts` |

## Open defects

| ID | Severity | Area | Description | Location |
|---|---|---|---|---|
| D-003 | High | Auth | Navbar `handleLogout` calls `fetch('/api/auth/logout')` instead of `logoutAction` server action directly; cookie clearing relies on API route | `components/layout/Navbar.tsx:69-73` |
| D-007 | High | Orders | `createOrderAction` returns `{ error: 'Unauthorized' }` for guests with no "send to login and return" flow | `lib/actions/cart.ts:19` |
| D-008 | High | Orders | `orderRef` format `SMC-<ts>-<rand>` does not match required `SMC-YYYY-000123` counter format; no uniqueness guarantee | `lib/actions/cart.ts:61` |
| D-009 | High | Orders | `snapshot{carName,make,model,unitPriceCents}` not populated on order creation | `lib/actions/cart.ts:64-80` |
| D-010 | High | Orders | No status machine transitions, no `statusHistory`, no `payments[]` writes | `lib/actions/cart.ts` |
| D-011 | High | Orders | No unit reservation / availability check for rental or purchase | `lib/actions/cart.ts` |
| D-012 | High | Security | No rate limiting on login, register, or any form | `lib/auth/actions.ts` |
| D-013 | High | Security | No security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors) | `proxy.ts`, `next.config.ts` |
| D-014 | High | Security | No NoSQL injection hardening (no `$`-operator rejection, no type coercion) | Various |
| D-015 | High | Security | `requireRole` checks token payload only; does not re-verify live DB `status`/`role` per request | `lib/auth.ts:88` |
| D-016 | Medium | Public | `/forgot-password` has no backend to generate/send reset token; `/reset-password/[token]` depends on token that `/api/auth/reset` now generates (but contact form doesn't email it) | `app/forgot-password/page.tsx`, `app/api/auth/reset/route.ts` |
| D-017 | Medium | Public | No "Rent" CTA on model cards; only "Configure & Explore" | `app/models/page.tsx` |
| D-018 | Medium | Public | All dynamic pages use `dynamic = 'force-dynamic'` — no ISR/caching, DB hit on every request | `app/models/page.tsx`, `app/models/[slug]/page.tsx` |
| D-019 | Medium | Data | `cars.stats.wishlists` and `cars.stats.orders` never incremented (only `views`) | `lib/actions/views.ts` |
| D-020 | Medium | Data | `carDailyStats` empty (0 docs) — no backfill script | `scripts/` |
| D-021 | Medium | Data | `units` collection never queried by any order or availability flow | — |
| D-022 | Medium | Data | `lastLoginAt`, `failedLogins`, `lockedUntil` never updated | `lib/auth/actions.ts` |
| D-023 | Medium | UI | Contact, Bespoke, Experience, newsletter forms are local-state only — not wired to DB collections | `app/contact/page.tsx`, `components/pages/*`, `components/home/NewsletterSection.tsx` |
| D-024 | Medium | UI | `/account/profile` ProfileForm has no submit handler — read-only display | `app/account/profile/page.tsx` |
| D-025 | Medium | UI | No order cancel action while `pending` | `app/account/orders/page.tsx` |
| D-026 | Medium | UI | Admin pages lack search, filter, sort, pagination, CSV export | `app/admin/cars/page.tsx`, etc. |
| D-027 | Medium | UI | No settings UI (VAT, deposit, tiers, security deposit, max days) | — |
| D-028 | Medium | UI | No audit log UI (collection exists but empty, no page) | — |
| D-029 | Medium | Data | Dual price representation: `purchaseDollars` and `purchaseCents` both exist; inconsistent reads across code paths | `lib/cars.ts`, `lib/actions/cart.ts` |
| D-030 | Low | Data | Pricing `vatRate` default 0.2 fallback hard-coded in `createOrderAction` | `lib/actions/cart.ts:42` |
| D-031 | Low | Auth | `resetPasswordAction` uses `$set: { password: passwordHash }` (field name `password`, not `passwordHash`) — likely bug | `lib/auth/actions.ts:169` |
| D-032 | Low | Auth | No email verification flow on registration | `lib/auth/actions.ts` |
| D-033 | Low | Build | ESLint has 7 errors in `.cjs` utility scripts, 2 pre-existing warnings | `scripts/*.cjs` |

## Open defects by severity

| Severity | Count | IDs |
|---|---|---|
| High | 10 | D-003, D-007, D-008, D-009, D-010, D-011, D-012, D-013, D-014, D-015 |
| Medium | 13 | D-016 to D-028 |
| Low | 4 | D-029 to D-033 |
| **Total** | **27** | |

## Open defects by area

| Area | Count |
|---|---|
| Auth / Session | 6 (D-003, D-012, D-013, D-014, D-015, D-031, D-032) |
| Orders / Cart | 5 (D-007, D-008, D-009, D-010, D-011) |
| Data / DB | 6 (D-019, D-020, D-021, D-022, D-029, D-030) |
| Public site | 3 (D-016, D-017, D-018) |
| UI / Customer | 6 (D-023, D-024, D-025, D-026, D-027, D-028) |
| Build / Lint | 1 (D-033) |

## Notes

- All defects documented for audit purposes only — no fixes applied per audit-only directive.
- Production database `sakura` not touched; no deployment performed.
- High-severity defects D-003, D-007 through D-015 affect core auth, order integrity, and security.
