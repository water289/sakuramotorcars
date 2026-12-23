# Interaction Map — Sakura Motor Cars

## Anonymous visitor

| Interaction | Route | Component/Action | Backend call | Result |
|---|---|---|---|---|
| Browse home | `/` | `app/page.tsx` | `getPublishedCars()` → MongoDB `cars` | Renders car cards |
| Browse models | `/models` | `app/models/page.tsx` | `getPublishedCars()` | Renders model grid + comparison table |
| View car detail | `/models/[slug]` | `app/models/[slug]/page.tsx` | `getCarBySlug()` + `trackCarView()` | Renders detail; non-blocking view tracking |
| Open Bespoke form | `/bespoke` | `BespokePageClient` | None (local state) | Success toast only |
| Open Experience form | `/experience` | `ExperiencePageClient` | None (local state) | Success toast only |
| Submit Contact | `/contact` | Contact form | None (local state) | Success toast only |
| Newsletter signup | `/` | `NewsletterSection` | None (local state) | Success toast only |
| Login | `/login` | `LoginForm` → `loginAction` | `users.findOne`, `cookies().set()` | Sets `sakura_session` cookie |
| Register | `/register` | `RegisterForm` → `registerAction` | `users.insertOne`, `cookies().set()` | Sets `sakura_session` cookie |
| Add to cart | `/browse` | `CarCard` "Add to Cart" | None (localStorage) | Writes `sakura_cart` |
| View cart | `/cart` | `app/cart/page.tsx` | None (localStorage read) | Reads `sakura_cart` |
| Purchase from cart | `/cart` | Per-item form → `createOrderAction` | `orders.insertOne` | Redirects to order detail |

## Authenticated customer

| Interaction | Route | Component/Action | Backend call | Result |
|---|---|---|---|---|
| Account overview | `/account` | `app/account/page.tsx` | `orders.countDocuments`, `wishlists.countDocuments`, `users.findOne` | Renders dashboard |
| View orders | `/account/orders` | `app/account/orders/page.tsx` | `orders.find({userId})` | Lists user's orders |
| View order detail | `/account/orders/[id]` | `app/account/orders/[id]/page.tsx` | `orders.findOne({_id})` | Renders order detail |
| View wishlist | `/account/wishlist` | `app/account/wishlist/page.tsx` | `wishlists.find({userId})` + `cars.find` | Grid of saved cars |
| Remove from wishlist | `/account/wishlist` | Form → `/api/wishlist/toggle` | `wishlists.deleteOne` | Removes item |
| Edit profile | `/account/profile` | `ProfileForm` | `users.findOne` (read only) | Displays profile data |
| Logout | Navbar | `logoutAction` (via `/api/auth/logout` — 404) | `cookies().set(maxAge: 0)` | Clears cookie (action may not be reachable via API) |

## Admin

| Interaction | Route | Component/Action | Backend call | Result |
|---|---|---|---|---|
| Admin dashboard | `/admin` | `app/admin/page.tsx` | `requireRole(['admin'])` + count queries | KPI cards |
| View cars | `/admin/cars` | `app/admin/cars/page.tsx` | `cars.find({})` | Car table with edit/view/delete |
| Add car | `/admin/cars/new` | Form POST → `/admin/cars/create` | Not implemented (route handler missing) | Form submits to non-existent handler |
| Edit car | `/admin/cars/[id]` | `app/admin/cars/[id]/page.tsx` | `cars.findOne({_id})` | Edit form (read-oriented) |
| Delete car | `/admin/cars` | Inline form POST → `/admin/cars/[id]/delete` | Not implemented (route handler missing) | Confirms via `window.confirm`, posts to missing handler |
| View orders | `/admin/orders` | `app/admin/orders/page.tsx` | `orders.find({})` | Order listing |
| View order detail | `/admin/orders/[id]` | `app/admin/orders/[id]/page.tsx` | `orders.findOne({_id})` | Order detail |
| View customers | `/admin/customers` | `app/admin/customers/page.tsx` | `users.find({})` | Customer listing |
| View customer detail | `/admin/customers/[id]` | `app/admin/customers/[id]/page.tsx` | `users.findOne({_id})` | Customer detail |

## Server actions used

| Action | File | Auth check | DB writes |
|---|---|---|---|
| `loginAction` | `lib/auth/actions.ts` | None (public) | None (sets cookie only) |
| `registerAction` | `lib/auth/actions.ts` | None (public) | `users.insertOne` |
| `logoutAction` | `lib/auth/actions.ts` | None | None (clears cookie) |
| `resetPasswordAction` | `lib/auth/actions.ts` | None | `users.updateOne` |
| `createOrderAction` | `lib/actions/cart.ts` | `getCurrentUser()` | `orders.insertOne` |
| `trackCarView` | `lib/actions/views.ts` | None | `carViews.insertOne` + `carDailyStats` upsert |

## Client-side only interactions (no backend)

- Contact form submit
- Bespoke commission form submit
- Experience/test-drive reservation submit
- Newsletter signup
- Cart add/remove (localStorage)
- Wishlist heart toggle on browse cards (localStorage + custom event)
