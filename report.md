# Sakura Motor Cars — Project Report

## 1. Overview

**Project:** Sakura Motor Cars (Luxury automotive e-commerce & CRM platform)
**Repository:** `git@github.com:water289/sakuramotorcars.git`
**Branch:** `feature/db-admin`
**Deployment:** `https://sakuramotorcars.vercel.app`
**Working Directory:** `D:\sakuramotorcars france\sakura-motorcars`

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.4 (App Router) |
| UI | React 19.2.4, React DOM 19.2.4 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4, @tailwindcss/postcss 4 |
| Database | MongoDB 7.10.1 (Atlas, SRV connection) |
| Auth | bcryptjs 3.0.3 (cost 12), jose 6.3.1 (JWT HS256) |
| Forms/Validation | react-hook-form 7.75.0, @hookform/resolvers 5.2.2, zod 4.4.3 |
| UI/Animation | lucide-react 1.14.0, framer-motion 12.38.0 |
| SEO | next-sitemap 4.2.3 |
| Dev tooling | eslint 9, tsx 4.23.16, mongosh 2.14.4, @types/node 20 |

Scripts: `dev`, `build`, `start`, `lint`, `db:setup`, `db:seed`, `db:demo`, `db:admin`

## 3. Database Architecture

### Connection
- MongoDB Atlas via `MONGODB_URI` env var
- Database name from `MONGODB_DB` (default: `sakura`)
- Cloudflare DNS (1.1.1.1) for SRV resolution (system DNS blocked in sandbox)
- Connection pool: max 10, server selection timeout 5s

### Collections & Schemas

#### users
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `email` | string | Unique, lowercased |
| `password` | string | bcrypt hash (cost 12) |
| `role` | string | `customer` \| `staff` \| `admin` |
| `status` | string | `active` \| `blocked` |
| `failedLogins` | number | Login attempt counter |
| `lockedUntil` | Date \| null | 15-min lockout after 5 failures |
| `name.first` / `name.last` | string | |
| `phone` | string | |
| `country` | string | |
| `loyaltyTier` | string | Customer tier (none, etc.) |
| `createdAt` / `updatedAt` | Date | |
| `isDemo` | boolean | Demo account flag |

Indexes: `email` (unique)

#### cars
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `slug` | string | Unique, URL-friendly |
| `name` | string | |
| `make` | string | |
| `model` | string | |
| `status` | string | `published` \| `draft` \| etc. |
| `categoryId` | ObjectId | FK → categories |
| `pricing.purchaseCents` | number | Purchase price in cents |
| `pricing.rentPerDayCents` | number | Daily rental rate in cents |
| `flagship` | boolean | |
| `stats.views` / `stats.orders` / `stats.wishlists` | number | |

Indexes: `slug` (unique); `status + categoryId + pricing.purchaseCents`; text(`name, make, model`)

#### categories
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| (name/slug implied) | | |

#### units
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `vin` | string | Unique |
| `carId` | ObjectId | FK → cars |
| `status` | string | Fleet unit status |

Indexes: `vin` (unique); `carId + status`

#### orders
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `orderRef` | string | Unique reference |
| `userId` | ObjectId | FK → users |
| `carId` | ObjectId | FK → cars |
| `unitId` | ObjectId \| null | FK → units |
| `type` | string | `purchase` \| `rental` |
| `status` | string | `pending`, `confirmed`, `paid`, `delivered`, `completed`, `cancelled`, `rejected` |
| `colour` | string | |
| `snapshot.carName` / `make` / `model` / `unitPriceCents` | | Denormalized car snapshot |
| `totals.subtotalCents` / `vatCents` / `totalCents` | number | |
| `statusHistory[]` | array | `{ status, by, at, note }` |
| `payments[]` | array | Payment records |
| `notes.customer` / `notes.internal` | string | |
| `purchase.financing` / `deliveryAddress` / `preferredDeliveryDate` | | Purchase-specific |
| `rental.startDate` / `endDate` / `days` / `dailyRateCents` / `discountPercent` / `insuranceTier` / `insuranceCents` / `securityDepositCents` / `pickupLocation` | | Rental-specific |
| `createdAt` / `updatedAt` | Date | |

Indexes: `orderRef` (unique); `userId + createdAt`; `status + type + createdAt`; `carId + status`

#### wishlists
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `userId` | ObjectId | FK → users |
| `carId` | ObjectId | FK → cars |

Indexes: `userId + carId` (unique); `carId`

#### reviews
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `userId` | ObjectId | FK → users |
| `carId` | ObjectId | FK → cars |
| `orderId` | ObjectId | FK → orders |
| `rating` | number | 1–5 |
| `comment` | string | |
| `status` | string | `pending` \| `approved` \| `hidden` |
| `createdAt` | Date | |

Indexes: `userId + carId` (unique); `carId + status`

#### testDrives
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` / `email` / `phone` | string | |
| `model` | string | |
| `experience` | string | |
| `date` | string | |
| `message` | string | |
| `status` | string | `new`, `contacted`, `scheduled`, `done`, `cancelled` |
| `createdAt` | Date | |

#### commissions
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` / `email` / `phone` | string | |
| `model` | string | |
| `vision` | string | |
| `budget` | string | |
| `timeline` | string | |
| `status` | string | `new`, `contacted`, `in_progress`, `completed`, `cancelled` |
| `createdAt` | Date | |

#### contactMessages
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` / `email` / `subject` / `message` | string | |
| `status` | string | `new`, `read`, `replied`, `archived` |
| `createdAt` | Date | |

#### subscribers
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `email` | string | Unique |
| `subscribedAt` / `createdAt` | Date | |

Indexes: `email` (unique)

#### auditLogs
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `at` | Date | Indexed descending |
| (action, entity, entityId, userId, etc.) | | Audit trail fields |

Indexes: `at` (desc)

#### carViews
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `carId` | ObjectId | FK → cars |
| `sessionId` | string | |
| `day` | string | Day bucket |
| `viewedAt` | Date | TTL 60 days (5,184,000s) |

Indexes: `carId + sessionId + day` (unique); `viewedAt` (TTL)

#### carDailyStats
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `carId` | ObjectId | FK → cars |
| `date` | string | |

Indexes: `carId + date` (unique)

## 4. Customer-Facing Routes

| Route | Description |
|---|---|
| `/` | Home page |
| `/models` | Full model catalogue |
| `/models/[slug]` | Individual car detail page |
| `/browse` | Browse/filter collection |
| `/bespoke` | Bespoke commission request |
| `/experience` | Experience/test drive booking |
| `/heritage` | Heritage page |
| `/clients` | Clients page |
| `/contact` | Contact form |
| `/cart` | Shopping cart & checkout |
| `/account` | Account dashboard |
| `/account/profile` | Profile editing |
| `/account/orders` | Order history |
| `/account/orders/[id]` | Order detail |
| `/account/wishlist` | Saved wishlist |
| `/login` | Login |
| `/register` | Registration |
| `/forgot-password` | Password reset request |
| `/reset-password/[token]` | Password reset completion |
| `/legal` | Legal page |

## 5. Admin Routes

| Route | Description |
|---|---|
| `/admin` | Dashboard with stat cards + quick actions |
| `/admin/analytics` | Analytics dashboard |
| `/admin/audit-log` | Audit log viewer |
| `/admin/cars` | Car catalogue management |
| `/admin/cars/new` | Add new car |
| `/admin/cars/[id]` | Edit car |
| `/admin/commissions` | Bespoke commission management |
| `/admin/customers` | Customer management |
| `/admin/customers/[id]` | Customer detail |
| `/admin/messages` | Contact message management |
| `/admin/orders` | Order management |
| `/admin/orders/[id]` | Order detail |
| `/admin/query` | Ad-hoc MongoDB query/aggregation console |
| `/admin/reviews` | Review moderation |
| `/admin/subscribers` | Newsletter subscriber management |
| `/admin/test-drives` | Test drive request management |
| `/admin/units` | Fleet unit management |
| `/admin/wishlists` | Wishlist analytics |

## 6. API Routes

### Auth
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | Login (email + password) |
| POST | `/api/auth/register` | Registration |
| POST | `/api/auth/logout` | Logout (clear session) |
| GET | `/api/auth/session` | Get current session |
| POST | `/api/auth/reset` | Password reset |

### Public/Customer
| Method | Path | Description |
|---|---|---|
| GET | `/api/cars/public` | Published cars `{ name, slug }` |
| GET | `/api/clients/verify` | Client verification |
| POST | `/api/orders` | Place order |
| POST | `/api/bespoke` | Submit bespoke request |
| POST | `/api/test-drive` | Request test drive |
| POST | `/api/contact` | Contact form submission |
| POST | `/api/reviews` | Submit review |
| POST | `/api/subscribers` | Newsletter subscribe |
| POST | `/api/wishlist/toggle` | Toggle wishlist item |

### Admin
| Method | Path | Description |
|---|---|---|
| GET/POST | `/api/admin/query` | Predefined + custom MongoDB queries |

## 7. Customer Capabilities

- **Browse & Search**: View full model catalogue, filter/browse collection, view individual car detail pages with pricing
- **Wishlist**: Toggle wishlist on any car, view saved wishlist
- **Shopping Cart**: Add cars to cart, view cart, checkout
- **Place Orders**: Purchase or rental orders with colour selection, delivery address, financing options, rental dates, insurance tier, pickup location
- **Bespoke Requests**: Submit custom commission requests with model, vision, budget, timeline
- **Test Drive Requests**: Request test drives with model, preferred date, experience level
- **Reviews**: Submit reviews (rating + comment) on cars
- **Newsletter**: Subscribe to newsletter
- **Contact**: Submit contact/inquiry messages
- **Account Management**: View/edit profile (name, phone, country), view order history, view order detail, cancel pending orders
- **Authentication**: Register, login, logout, password reset flow

## 8. Admin Capabilities

- **Dashboard**: Stat cards (cars, orders, customers, pending orders, new messages, reviews, test drives, commissions, subscribers, audit log) + quick actions
- **Car Management**: Create, edit, delete cars; manage pricing (purchase/rental), status (published/draft), flagship flag, stats
- **Order Management**: View all orders, update status (pending → confirmed → paid → delivered → completed/cancelled/rejected), view order detail with customer info, pricing breakdown, rental/purchase details, status history
- **Customer Management**: View customers, block/unblock, update loyalty tier, view customer detail with order count
- **Review Moderation**: View reviews, approve/hide, link to customer and car
- **Test Drive Management**: View requests, update status (new → contacted → scheduled → done/cancelled)
- **Commission Tracking**: View bespoke requests, update status (new → contacted → in_progress → completed/cancelled)
- **Message Management**: View contact messages, update status (new → read → replied → archived)
- **Subscriber Management**: View subscribers, remove (hard delete)
- **Wishlist Analytics**: View wishlist data by car
- **Analytics**: Analytics dashboard
- **Audit Log**: View audit trail of all admin actions
- **Query Console**: Run 14 predefined queries OR custom MongoDB queries (find/count/aggregate) against any collection
- **Fleet Units**: View/manage fleet units by VIN and status

## 9. Security Features

- **JWT Auth**: HS256, 7-day expiry, httpOnly/secure/sameSite cookies
- **Role-Based Access**: `customer`, `staff`, `admin` roles; proxy middleware blocks non-admin from `/admin`
- **Live DB Re-verification**: `requireRole` re-checks user status/role on every request (blocks demoted/blocked users immediately)
- **Rate Limiting**: 5 login attempts/hour, 15-min lockout after 5 failures (stored on user doc)
- **Input Sanitization**: NoSQL injection protection (strips keys starting with `$`)
- **ObjectId Validation**: All route handlers validate 24-hex ObjectId format
- **Security Headers**: X-Content-Type-Options, Referrer-Policy, X-Frame-Options, CSP
- **Password Policy**: Minimum 10 characters, bcrypt cost 12
- **Audit Logging**: Fire-and-forget audit trail for all admin actions (never blocks primary operation)
- **Soft Deletes**: Hard deletes replaced with archive/cancel/block (except wishlist unsubscribe — admin-only hard delete)

## 10. Design System

- **Theme**: Dark luxury — backgrounds `#080808`, `#111218`, `#1C1E26`; accent `#C9A96E` (gold), `#E8789A` (rose), `#6eb8c9` (teal)
- **Fonts**: Cormorant Garamond (serif), Tenor Sans (sans), Noto Serif JP (logo)
- **Icons**: Lucide React
- **Animation**: Framer Motion
- **Components**: Toast notifications (ToastProvider in root layout), error boundaries, 404 page
- **No new fonts/colors/UI libraries** — constraint maintained throughout

## 11. Key Files Reference

| File | Purpose |
|---|---|
| `lib/db.ts` | MongoDB connection + collection helpers |
| `lib/auth.ts` | JWT auth, session, requireRole |
| `lib/security.ts` | Rate limiting, sanitization, ObjectId validation, user verification |
| `lib/actions/orders.ts` | Order server actions (create, cancel, update status, delete) |
| `lib/actions/cart.ts` | Cart server actions |
| `lib/actions/cars.ts` | Car server actions |
| `lib/actions/users.ts` | User/customer server actions |
| `lib/actions/requests.ts` | Test drive, commission, contact, review, subscriber actions |
| `lib/actions/audit.ts` | Audit logging (fire-and-forget) |
| `lib/cars.ts` | Car query helpers (getPublishedCars, getCarBySlug) |
| `proxy.ts` | Middleware (auth, rate limiting, security headers) |
| `app/layout.tsx` | Root layout (ToastProvider, fonts) |
| `app/admin/page.tsx` | Admin dashboard |
| `app/admin/query/page.tsx` | Query console (predefined + custom) |
| `components/layout/Navbar.tsx` | Navigation (desktop + mobile) |
| `components/layout/Footer.tsx` | Footer |
| `components/ui/Toast.tsx` | Toast notification system |

## 12. Environment Variables

| Variable | Purpose | Default |
|---|---|---|
| `MONGODB_URI` | MongoDB connection string | (required) |
| `MONGODB_DB` | Database name | `sakura` |
| `AUTH_SECRET` | JWT signing secret | (required) |
| `NODE_ENV` | Environment | — |

## 13. Deployment

- **Platform**: Vercel
- **Production URL**: `https://sakuramotorcars.vercel.app`
- **Branch**: `feature/db-admin`
- **Deployment protection**: Vercel authentication enabled

## 14. Notes

- Production database `sakura` is never touched without approval; dev uses `sakura_dev`
- Empty collections (`carViews`, `carDailyStats`, `settings`, `categories`, `units`) may still exist in production DB — require manual drop in Atlas UI
- `orders` collection has 0 documents in production (requires authenticated user to complete a purchase)
- No `experience` or `clients` collection exists in production DB
- Review and Experience concepts were considered for unification (not yet implemented)
- Cart shows separate buy button per cart item; total buy button with summed price is a pending enhancement
- Auto-fill user info in forms from session/DB is a pending enhancement
- Review button relocation to experience page is a pending enhancement
- Catalogue button in navbar is a pending enhancement
