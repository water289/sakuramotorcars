# Route Map — Sakura Motor Cars

**Verified against `npm run build` output (31 routes + middleware proxy).**
**Database:** `sakura_dev` (audit testing); production `sakura` untouched.

## Public routes (no auth required)

| Route | Page/API file | Type | Notes |
|---|---|---|---|
| `/` | `app/page.tsx` | Dynamic SSR | Homepage, data-driven |
| `/models` | `app/models/page.tsx` | Dynamic SSR | Collection overview, `force-dynamic` |
| `/models/[slug]` | `app/models/[slug]/page.tsx` | Dynamic SSR | Car detail, `notFound()` for unknown/draft/archived |
| `/heritage` | `app/heritage/page.tsx` | Static | Brand story |
| `/bespoke` | `app/bespoke/page.tsx` | Static | Bespoke commission form (client) |
| `/experience` | `app/experience/page.tsx` | Static | Test-drive booking (client) |
| `/contact` | `app/contact/page.tsx` | Static | Contact form |
| `/legal` | `app/legal/page.tsx` | Static | Mentions Légales (French law) |
| `/clients` | `app/clients/page.tsx` | Static | Private client portal (noindex) |
| `/browse` | `app/browse/page.tsx` | Dynamic SSR | Unified browse with filters, localStorage cart |
| `/cart` | `app/cart/page.tsx` | Dynamic SSR | Shopping cart (localStorage), purchase action |
| `/login` | `app/login/page.tsx` | Dynamic SSR | Redirects to `/account` if authenticated |
| `/register` | `app/register/page.tsx` | Static | Redirects to `/account` if authenticated |
| `/forgot-password` | `app/forgot-password/page.tsx` | Static | Password reset request |
| `/reset-password/[token]` | `app/reset-password/[token]/page.tsx` | Dynamic SSR | Token-gated reset |
| `/_not-found` | `app/_not-found` | Static | 404 page |

## Auth-gated account routes (`proxy.ts` matcher: `/account/:path*`)

| Route | Page file | Access | Redirect when unauthenticated |
|---|---|---|---|
| `/account` | `app/account/page.tsx` | Authenticated | `/login?next=/account` |
| `/account/orders` | `app/account/orders/page.tsx` | Authenticated | `/login?next=/account/orders` |
| `/account/orders/[id]` | `app/account/orders/[id]/page.tsx` | Authenticated | `/login?next=/account/orders/[id]` |
| `/account/profile` | `app/account/profile/page.tsx` | Authenticated | `/login?next=/account/profile` |
| `/account/wishlist` | `app/account/wishlist/page.tsx` | Authenticated | `/login?next=/account/wishlist` |

## Admin routes (`proxy.ts` matcher: `/admin/:path*`, admin role only)

| Route | Page/API file | Access | Redirect when non-admin |
|---|---|---|---|
| `/admin` | `app/admin/page.tsx` | Admin | `/account` |
| `/admin/cars` | `app/admin/cars/page.tsx` | Admin | `/account` |
| `/admin/cars/new` | `app/admin/cars/new/page.tsx` | Admin | `/account` |
| `/admin/cars/[id]` | `app/admin/cars/[id]/page.tsx` | Admin | `/account` |
| `/admin/cars/create` | `app/admin/cars/create/route.ts` | Admin (POST) | — |
| `/admin/cars/[id]/update` | `app/admin/cars/[id]/update/route.ts` | Admin (POST) | — |
| `/admin/cars/[id]/delete` | `app/admin/cars/[id]/delete/route.ts` | Admin (POST) | — |
| `/admin/orders` | `app/admin/orders/page.tsx` | Admin | `/account` |
| `/admin/orders/[id]` | `app/admin/orders/[id]/page.tsx` | Admin | `/account` |
| `/admin/orders/[id]/status` | `app/admin/orders/[id]/status/route.ts` | Admin (POST) | — |
| `/admin/orders/[id]/delete` | `app/admin/orders/[id]/delete/route.ts` | Admin (POST) | — |
| `/admin/customers` | `app/admin/customers/page.tsx` | Admin | `/account` |
| `/admin/customers/[id]` | `app/admin/customers/[id]/page.tsx` | Admin | `/account` |
| `/admin/customers/[id]/delete` | `app/admin/customers/[id]/delete/route.ts` | Admin (POST) | — |
| `/admin/customers/[id]/toggle` | `app/admin/customers/[id]/toggle/route.ts` | Admin (POST) | — |

## API routes

| Route | Method | Auth | Notes |
|---|---|---|---|
| `/api/wishlist/toggle` | POST | Customer+ | Add/remove wishlist (toggle) |
| `/api/contact` | POST | None | Contact message, zod validated |
| `/api/test-drive` | POST | None | Test drive request, zod validated |
| `/api/bespoke` | POST | None | Bespoke commission, zod validated |
| `/api/experience` | POST | None | Experience booking, zod validated |
| `/api/clients/verify` | POST | None | Clients access code verify |
| `/api/auth/session` | GET | None | Session check (used by Navbar) |
| `/api/auth/logout` | POST | None | Clears `sakura_session` cookie |
| `/api/auth/reset` | POST | None | Generates password reset token (returns token in dev) |

## Middleware (`proxy.ts`)

- Matcher: `/account/:path*`, `/admin/:path*`, `/login`, `/register`
- Authenticated + auth page → redirect `/account`
- Unauthenticated + account/admin page → redirect `/login?next=pathname`
- Non-admin + admin page → redirect `/account`
- No rate limiting
- No CSP/security headers set

## Build verification

- `tsc --noEmit`: clean (0 errors)
- `eslint`: 7 errors (all in `.cjs` utility scripts — not app code), 2 warnings (pre-existing)
- `npm run build`: passes — 31 routes + middleware proxy, all static/dynamic rendered
