# DB Setup — Sakura Motor Cars

This folder contains everything needed to set up the MongoDB database from scratch.

## Prerequisites

1. **Node.js** (v18+) and **npm** installed
2. **MongoDB Atlas** connection string (or local MongoDB)
3. A `.env.local` file in the project root with:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/
   MONGODB_DB=sakura
   ADMIN_SEED_EMAIL=admin@sakura-motorcars.com
   ADMIN_SEED_PASSWORD=your-secure-password
   ```

## Collections Created (10 total)

| Collection | Validator | Indexes |
|---|---|---|
| users | strict (email, passwordHash, role, status, createdAt) | email (unique) |
| cars | strict (slug, name, make, model, status, pricing, ...) | slug (unique), status+price, text search |
| orders | strict (orderRef, type, userId, carId, status, totals, createdAt) | orderRef (unique), userId+createdAt, status+type+createdAt, carId+status |
| wishlists | strict (userId, carId, addedAt) | userId+carId (unique), carId |
| reviews | strict (userId, carId, rating, status, createdAt) | userId+carId (unique), carId+status |
| testDrives | none (flexible) | — |
| commissions | none (flexible) | — |
| contactMessages | none (flexible) | — |
| subscribers | none (flexible) | email (unique) |
| auditLogs | none (flexible) | at (desc) |

## Run Commands

### Option 1: TypeScript setup script (recommended)

Creates all collections, indexes, and seeds one admin account.

```bash
# From project root
npx tsx "db setup/setup.ts"

# Target a specific database
npx tsx "db setup/setup.ts" --db sakura_dev
npx tsx "db setup/setup.ts" --db sakura
```

### Option 2: mongosh script (collections + indexes only)

Creates collections and indexes. Does NOT seed admin (password hashing requires Node.js).

```bash
# From project root
mongosh "$MONGODB_URI" --file "db setup/setup.mongosh.js"

# Or specify database in the script (edit dbName variable)
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/sakura" --file "db setup/setup.mongosh.js"
```

### Option 3: Manual mongosh commands

```javascript
use sakura

// Create collections
db.createCollection("users")
db.createCollection("cars")
db.createCollection("orders")
db.createCollection("wishlists")
db.createCollection("reviews")
db.createCollection("testDrives")
db.createCollection("commissions")
db.createCollection("contactMessages")
db.createCollection("subscribers")
db.createCollection("auditLogs")

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.cars.createIndex({ slug: 1 }, { unique: true })
db.orders.createIndex({ orderRef: 1 }, { unique: true })
db.wishlists.createIndex({ userId: 1, carId: 1 }, { unique: true })
db.reviews.createIndex({ userId: 1, carId: 1 }, { unique: true })
db.subscribers.createIndex({ email: 1 }, { unique: true })
db.auditLogs.createIndex({ at: -1 })
```

## Admin Account

After running `setup.ts`, one admin account is created:

- **Email:** value of `ADMIN_SEED_EMAIL` (default: `admin@sakura-motorcars.com`)
- **Password:** value of `ADMIN_SEED_PASSWORD`
- **Role:** `admin`
- **Status:** `active`

The admin account is only created if it doesn't already exist (idempotent).

## Notes

- The setup script is idempotent — safe to run multiple times
- Collections that already exist are skipped (no error)
- Indexes that already exist are skipped (no error)
- The admin seed checks for existing admin before creating
- Production database `sakura` should only be modified with explicit approval
- Dev database `sakura_dev` is used for development and testing
