# Navbar Report — Sakura Motor Cars

## Component
- File: `components/layout/Navbar.tsx`
- Type: Client Component (`'use client'`)
- Framework: React 19 + Framer Motion + Lucide icons

## Structure

### Desktop (always visible)
1. **Logo** (left): 桜 + SAKURA MOTOR CARS, links to `/`
2. **Main nav links** (center): Models (`/models`), Heritage (`/heritage`), Bespoke (`/bespoke`), Experience (`/experience`), Contact (`/contact`)
3. **Admin link** (right, admin only): `/admin`
4. **Account dropdown** (right, authenticated only): My Account, Orders, Wishlist, Profile, [Admin sublinks: Dashboard, Cars, Orders, Customers], Sign out
5. **Sign in link** (right, not authenticated): `/login`
6. **CTAs** (far right): Book a Visit (`/experience`), Cart (`/cart` with badge)

### Mobile overlay (full-screen, hamburger-triggered)
- Same links as desktop, rendered as large Cormorant Garamond italic links with staggered reveal animation
- Admin sublinks (admin only)
- Account sublinks (authenticated only)
- Sign out / Sign in
- Contact address + phone at bottom

## Auth-aware behavior

| State | Rendered |
|---|---|
| Not authenticated | Sign in link; no account dropdown; no admin links |
| Authenticated (customer) | Account dropdown (My Account, Orders, Wishlist, Profile, Sign out); no admin links |
| Authenticated (admin) | Admin link in desktop nav; Account dropdown + Admin sublinks (Dashboard, Cars, Orders, Customers) |

Session is fetched on mount via `fetch('/api/auth/session')` → **returns 404** (route not implemented). Fallback sets `session = { authenticated: false }`. This means the Navbar may not correctly reflect authentication state after login/register unless the page reloads.

## Cart badge
- Reads `localStorage.getItem('sakura_cart')` on mount
- Listens for `sakura-cart-updated` custom event
- Displays item count as a pink badge on the Cart link

## Logout
- Calls `fetch('/api/auth/logout', { method: 'POST' })` → **returns 404** (route not implemented)
- Then `router.push('/')`
- Cookie clearing relies on `logoutAction` server action, not the API route — so the API call is a no-op (404) but the action itself isn't invoked from Navbar

## Styling
- Fixed top, `z-[1000]`
- Transparent at scroll top; blur dark (`backdrop-blur-[20px]`) + `border-b border-white/5` when scrolled > 80px
- Smart-hide: scrolls down >200px hides, scrolls up shows
- Active page: pink underline + pink text
- Dark luxury theme; `--sakura-black`, `--sakura-blossom`, `--sakura-gold`, `--sakura-white` colors
- Fonts: Tenor Sans (nav links), Cormorant Garamond (mobile overlay), Noto Serif JP (logo)

## Issues / gaps

| # | Issue | Severity |
|---|---|---|
| 1 | `/api/auth/session` returns 404 → Navbar session detection broken | High |
| 2 | `/api/auth/logout` returns 404 → logout API call is a no-op | High |
| 3 | Logout uses `router.push('/')` but does not call `logoutAction` server action directly | Medium |
| 4 | Admin subpages (cars, orders, customers) link from dropdown but their create/edit/delete handlers are not implemented | Medium |
| 5 | No "Add to Wishlist" handler on browse cards (heart button has no onClick) | Low |
| 6 | Cart is localStorage-only; no server persistence or sync across devices | Low |

## Navigation coverage

Routes directly linked from Navbar:
`/`, `/models`, `/heritage`, `/bespoke`, `/experience`, `/contact`, `/cart`, `/login`, `/account`, `/account/orders`, `/account/wishlist`, `/account/profile`, `/admin`, `/admin/cars`, `/admin/orders`, `/admin/customers`

Routes NOT directly linked (accessible only via cards/other pages):
`/models/[slug]`, `/browse`, `/forgot-password`, `/reset-password/[token]`, `/admin/cars/new`, `/admin/cars/[id]`, `/admin/orders/[id]`, `/admin/customers/[id]`, `/legal`, `/clients`
