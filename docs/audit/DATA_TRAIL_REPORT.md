# Data Trail Report — Sakura Motor Cars

## Data stores

### MongoDB Atlas (free M0 cluster)
- Cluster hostname: `db.q0nnegs.mongodb.net` (SRV; not resolvable from local sandbox — uses Cloudflare DNS `1.1.1.1`)
- Databases: `sakura` (production), `sakura_dev` (dev), plus two trailing-space variants `sakura ` and `sakura_dev `
- Testing database: `sakura_dev` — production `sakura` must NOT be touched
- Driver: official `mongodb` Node driver v7.10.1
- Connection: cached `MongoClient` (module-level promise, `globalThis` not used), `maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`

### localStorage (client)
- `sakura_cart` — cart items array `{carId, name, priceDollars, quantity, image}`
- No wishlist persistence in localStorage

### Cookies
- `sakura_session` — JWT (HS256), httpOnly, Secure (production only), SameSite=Lax, 7-day maxAge, path `/`
- No `sessionId` cookie for anonymous view tracking (uses in-memory/ephemeral session)

## Collections and data flow

### users
| Field | Source | Flow |
|---|---|---|
| email (unique, lowercase) | register form | insertOn register; findOne on login |
| passwordHash | bcryptjs cost 12 | set on register/reset; compared on login; never returned |
| name{first,last} | register form | insertOn register |
| phone, country | register form (defaults) | stored; editable in profile (read-only UI currently) |
| role (customer\|staff\|admin) | register defaults 'customer' | checked by `requireRole` / `proxy.ts` |
| status (active\|blocked) | default 'active' | checked on login; not exposed in UI for self |
| addresses[] | — | defined in schema; no CRUD UI |
| loyaltyTier | default 'none' | stored; not used |
| lastLoginAt, failedLogins, lockedUntil | — | defined; not used (no rate limiting / lockout implemented) |
| createdAt, updatedAt | timestamps | set on insert |

**Data trail:** Registration writes `users` doc. Login reads `users` by email, compares hash, issues JWT. No failed-login counter increments, no lockout, no lastLoginAt update.

### cars
| Field | Source | Flow |
|---|---|---|
| slug (unique) | admin create form | insertOn create; lookup by slug for public detail |
| name, make, model, modelYear | admin create form | insertOn create |
| categoryId | admin select | references `categories._id` |
| tagline, description | admin form | insertOn create |
| story[] | — | defined; not populated from UI |
| pricing{purchaseCents, rentPerDayCents, currency} | admin form (cents) | insertOn create; read for display (converted to dollars) |
| purchasable, rentable | — | defined; not in create form |
| powertrain{type, ICE/EV fields} | admin form | insertOn create |
| specs{hp,torqueNm,...} | admin form | insertOn create |
| features[] | — | defined; not in create form |
| colours[{name,hex,extraCents,image}] | admin form (JSON) | insertOn create |
| images[{url,alt,role}] | admin form (JSON) | insertOn create |
| seo{title,description} | — | defined; not in create form |
| flagship | admin checkbox | insertOn create |
| status (draft\|published\|archived) | admin select | insertOn create; public filter `status='published'` |
| stats{views,wishlists,orders} | — | defined; `views` incremented by tracking; others not maintained |

**Data trail:** Admin create writes `cars` doc. Public pages read published cars. View tracking increments `cars.stats.views` (and `carViews`, `carDailyStats`).

### categories
- `name` (unique), `slug` (unique)
- Seed: 6 categories; read for browse filters (count shown as hard-coded "0")

### units (fleet)
- `carId`, `vin` (unique), `colour`, `odometerKm`, `status` (available\|reserved\|rented\|sold\|service), `location`
- Seed: 9 units (3 per car)
- Not referenced by any order flow or availability check

### orders
| Field | Source | Flow |
|---|---|---|
| orderRef (unique, `SMC-YYYY-000123` format) | `createOrderAction` | Generated as `SMC-<4-digit-timestamp>-<random 6-digit>` — does NOT match `SMC-YYYY-000123` spec, no counter collection |
| type (PURCHASE\|RENTAL) | cart form | insertOn create |
| userId | session | insertOn create |
| carId | cart form | insertOn create |
| unitId | — | optional; never set |
| colour | cart form | insertOn create |
| snapshot{carName,make,model,unitPriceCents} | — | NOT captured (snapshot missing) |
| purchase{} or rental{} | partial | `rental` partially set (startDate, endDate only); `purchase` not set |
| totals{subtotalCents, vatCents, totalCents, totalDollars} | `createOrderAction` | computed server-side from pricing + settings vatRate |
| status | default 'pending' | insertOn create; no status machine transitions |
| statusHistory[] | — | defined; never written |
| payments[] | — | defined; never written (simulated payment not implemented) |
| notes{} | — | defined; not used |
| createdAt, updatedAt | timestamps | set on insert |

**Data trail:** Cart purchase writes `orders` doc with `status='pending'`. No status transitions, no unit assignment, no payment record, no statusHistory.

### wishlists
- `userId`, `carId`, `addedAt`; unique `(userId, carId)`
- Seed: 14 entries
- Flow: account wishlist page can remove via `/api/wishlist/toggle`; no add flow from browse

### reviews
- `userId`, `carId`, `orderId`, `rating` 1–5, `comment`, `status` (pending\|approved\|hidden); unique `(userId, carId)`
- Seed: 0; no UI for reviews

### testDrives
- From Experience reservation form; Seed: 0; form is local-state only (not wired to DB)

### commissions
- From Bespoke form; Seed: 0; form is local-state only (not wired to DB)

### carViews
- `carId`, `userId?`, `sessionId`, `day`, `viewedAt`; unique `(carId, sessionId, day)`; TTL 60 days
- Seed: 59; populated at runtime by `trackCarView`

### carDailyStats
- `carId`, `date`, `views`, `uniqueViews`; unique `(carId, date)`
- Seed: 0 (empty until runtime)

### auditLogs
- `adminId`, `action`, `entity`, `entityId`, `diff`, `at`
- Seed: 0; no audit writes observed in any action

### subscribers / contactMessages
- `subscribers.email` unique; Seed: 0; newsletter and contact forms are local-state only (not wired)

### settings
- `_id:'pricing'` (VAT rate, deposit percent, rental discount tiers, insurance tiers, security deposit, max rental days)
- Seed: 1 doc; `vatRate` read by `createOrderAction` (default 0.2 fallback)

## Pricing data trail

- Stored in DB as cents (`purchaseCents`, `rentPerDayCents`)
- `lib/cars.ts` `mapCarDocToModel` converts cents → dollars: `(purchaseCents ?? 0) / 100`
- `createOrderAction` reads `purchaseDollars ?? purchaseCents/100`, computes vat/total in cents
- UI formats as `€{dollars.toLocaleString('en-GB')}`
- Inconsistency: some code paths read `purchaseDollars` (may be undefined), others `purchaseCents`; dual representation exists

## Observed data quality / consistency issues

1. `orderRef` format `SMC-<ts>-<rand>` does not match required `SMC-YYYY-000123` counter format; no uniqueness guaranteed beyond timestamp+random collision resistance
2. `cars.stats.wishlists` and `cars.stats.orders` never incremented (only `views`)
3. `carDailyStats` empty (0 docs) — no backfill
4. `units` collection never queried by order/availability flows
5. `snapshot` on orders not populated (no car name/price snapshot at order time)
6. `statusHistory` and `payments` arrays never written
7. `auditLogs` never written
8. `lastLoginAt`, `failedLogins`, `lockedUntil` never updated (no rate limiting / lockout)

## Secrets and sensitive data

- `AUTH_SECRET` — in `.env.local` (git-ignored), set on Vercel; NOT in client bundle or response bodies
- `MONGODB_URI` — in `.env.local`, set on Vercel; NOT exposed
- Password hashes — never returned by API; `verifyToken` returns only `{sub, role, iat, exp}`
- No PII in logs; no `console.log` of secrets observed

## Data trail summary by action

| Action | Reads | Writes |
|---|---|---|
| `getPublishedCars` | `cars` (status=published) | — |
| `getCarBySlug` | `cars` (slug + status) | — |
| `trackCarView` | — | `carViews` insert, `carDailyStats` upsert, `cars.stats.views` $inc |
| `loginAction` | `users` (by email) | cookie set (no DB write) |
| `registerAction` | `users` (existing check) | `users` insert |
| `createOrderAction` | `users`, `cars`, `settings` | `orders` insert |
| `/api/wishlist/toggle` | `wishlists` | `wishlists` delete |
| Account pages | `users`, `orders`, `wishlists`, `cars` | — |
| Admin pages | `cars`, `orders`, `users`, `contactMessages` | — |
