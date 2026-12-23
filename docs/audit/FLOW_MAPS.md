# Flow Maps — Sakura Motor Cars

## Flow 1: Anonymous browse → car detail → add to cart

```
User lands on /
  ↓ (getPublishedCars → MongoDB cars, status=published)
Home page renders ModelShowcase
  ↓ User clicks "Configure & Explore" on a model
/models/[slug]
  ↓ (getCarBySlug → MongoDB; trackCarView non-blocking)
Car detail page renders ModelDetailPage
  ↓ User clicks "Add to Cart"
localStorage sakura_cart updated; window.dispatchEvent('sakura-cart-updated')
  ↓ User clicks Cart in Navbar
/cart
  ↓ (reads localStorage sakura_cart)
Cart page renders items with per-item purchase forms
  ↓ User clicks "Purchase X"
createOrderAction (server action)
  ↓ (getCurrentUser → REQUIRES LOGIN; guest blocked)
If not logged in: returns { error: 'Unauthorized' }
If logged in: orders.insertOne → redirect /account/orders/[id]
```

**Guest gap:** There is no guest checkout or "send to login and return" flow for purchase from cart. The order flow requires login inline via server action error.

## Flow 2: Registration → login → account

```
User clicks "Sign in" (logged out) → /login
LoginForm submits → loginAction (server action)
  ↓ validate (zod) → findUserByEmail → comparePassword
  ↓ check user.status !== 'blocked'
  ↓ signToken (jose HS256, 7-day) → cookies().set('sakura_session')
  ↓ return { success: true, next: '/account' }
Client: router.push(next) + router.refresh()
  ↓ /account (getCurrentUser → cookie verified)
Account overview renders
```

**Login loop history:** Previously `loginAction` called `redirect()` which conflicted with cookie persistence (Next.js 16). Fixed in Phase 4 to return result object + client-side `router.push`/`router.refresh`.

## Flow 3: Wishlist add/remove (browse card)

```
On /browse, CarCard heart button clicked
  ↓ No backend API for wishlist toggle on browse cards
  ↓ (only localStorage cart updated, NOT wishlist)
```

**Gap:** Browse card "Add to Wishlist" button has no handler wired. Wishlist toggle only works via `/api/wishlist/toggle` from the account wishlist page (remove only). No add-to-wishlist from browse.

## Flow 4: Admin car management

```
Admin logged in → /admin
  ↓ Click "Add New Car" → /admin/cars/new
NewCarPage renders form (slug, name, make, model, year, category, tagline, description,
  pricing cents, powertrain, specs, colours JSON, images JSON, flagship, status)
  ↓ User clicks "Create Car"
Form POST → /admin/cars/create
  ↓ NO route handler exists for /admin/cars/create
  ↓ 404 / form submission fails
```

**Gap:** Admin car create has no POST route handler. Edit page at `/admin/cars/[id]` exists but no update handler. Delete posts to `/admin/cars/[id]/delete` with no handler.

## Flow 5: Password reset

```
/forgot-password → form submits (local state only, no backend)
/reset-password/[token] → resetPasswordAction
  ↓ validate token + expiry → hashPassword → users.updateOne ($set password, $unset token)
```

**Gap:** `/forgot-password` has no backend to generate/send a reset token. `/reset-password/[token]` expects a token that can never be issued.

## Flow 6: Order placement (cart purchase)

```
/cart → per-item form POST → createOrderAction
  ↓ getCurrentUser (requires login)
  ↓ find user, find car, read pricing + settings (vatRate)
  ↓ compute subtotal/vat/total (cents)
  ↓ generate orderRef `SMC-<4-digit-timestamp>-<random 6-digit>`
  ↓ orders.insertOne ({orderRef, type, userId, carId, color, status:'pending', totals, createdAt, updatedAt})
  ↓ redirect /account/orders/[id]
```

**Gaps:** No unit reservation, no availability check, no payment simulation, no status machine transitions, no audit log write on order creation.

## Flow 7: View tracking (non-blocking)

```
/models/[slug] loads
  ↓ trackCarView(car.id).catch(ignore)
  ↓ carViews.insertOne ({carId, userId?, sessionId, day, viewedAt})
  ↓ carDailyStats upsert $inc views
  ↓ cars.stats.views $inc
```

**Note:** Wrapped in `.catch()` so tracking errors never surface to user. `carDailyStats` currently empty (0 docs) until runtime accumulation.
