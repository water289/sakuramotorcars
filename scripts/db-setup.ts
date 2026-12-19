import { MongoClient, ServerApiVersion } from 'mongodb';
import * as fs from 'fs';
import * as path from 'path';
import * as dns from 'dns';

// System DNS is blocked in this sandbox; use Cloudflare 1.1.1.1 which resolves Atlas SRV records
dns.setServers(['1.1.1.1']);

// Load .env.local manually (tsx does not auto-load it)
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^([A-Z_]+)=["']?([^"']*)["']?$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
});

async function main() {
  const targetDb = process.argv.includes('--db') ? process.argv[process.argv.indexOf('--db') + 1] : dbName;
  await client.connect();
  const db = client.db(targetDb);

  console.log(`Setting up database: ${targetDb}`);

  // ---- Collections with validators ----

  await db.createCollection('users', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['email', 'passwordHash', 'role', 'status', 'createdAt'],
        properties: {
          email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+(\\.[^@\\s]+)?$' },
          passwordHash: { bsonType: 'string', minLength: 50 },
          role: { enum: ['customer', 'staff', 'admin'] },
          status: { enum: ['active', 'blocked'] },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('categories', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['name', 'slug'],
        properties: {
          name: { bsonType: 'string', minLength: 2, maxLength: 100 },
          slug: { bsonType: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('cars', {
    validator: {
      $and: [
        {
          $jsonSchema: {
            bsonType: 'object',
            required: ['slug', 'name', 'make', 'model', 'modelYear', 'categoryId', 'tagline', 'pricing', 'powertrain', 'specs', 'features', 'colours', 'images', 'stats', 'status', 'createdAt', 'updatedAt'],
            properties: {
              slug: { bsonType: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' },
              name: { bsonType: 'string', minLength: 2, maxLength: 120 },
              make: { bsonType: 'string' },
              model: { bsonType: 'string' },
              modelYear: { bsonType: ['int', 'long', 'double'], minimum: 2000, maximum: 2100 },
              categoryId: { bsonType: 'objectId' },
              tagline: { bsonType: 'string' },
              description: { bsonType: 'string' },
              pricing: {
                bsonType: 'object',
                required: ['purchaseCents', 'rentPerDayCents', 'currency'],
                properties: {
                  purchaseCents: { bsonType: ['int', 'long', 'double'], minimum: 0 },
                  rentPerDayCents: { bsonType: ['int', 'long', 'double'], minimum: 0 },
                  currency: { enum: ['EUR'] },
                },
              },
              purchasable: { bsonType: 'bool' },
              rentable: { bsonType: 'bool' },
              powertrain: {
                bsonType: 'object',
                required: ['type'],
                properties: { type: { enum: ['ICE', 'EV'] } },
              },
              specs: { bsonType: 'object' },
              features: { bsonType: 'array', items: { bsonType: 'string' } },
              colours: { bsonType: 'array' },
              images: { bsonType: 'array', items: { bsonType: 'object', required: ['url', 'alt'] } },
              seo: { bsonType: 'object' },
              flagship: { bsonType: 'bool' },
              status: { enum: ['draft', 'published', 'archived'] },
              stats: { bsonType: 'object' },
            },
          },
        },
        { $expr: { $lte: ['$pricing.rentPerDayCents', '$pricing.purchaseCents'] } },
      ],
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('units', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['carId', 'vin', 'colour', 'odometerKm', 'status', 'location'],
        properties: {
          carId: { bsonType: 'objectId' },
          vin: { bsonType: 'string', minLength: 10, maxLength: 50 },
          colour: { bsonType: 'string' },
          odometerKm: { bsonType: ['int', 'long', 'double'], minimum: 0 },
          status: { enum: ['available', 'reserved', 'rented', 'sold', 'service'] },
          location: { bsonType: 'string' },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('orders', {
    validator: {
      $and: [
        {
          $jsonSchema: {
            bsonType: 'object',
            required: ['orderRef', 'type', 'userId', 'carId', 'status', 'totals', 'createdAt'],
            properties: {
              orderRef: { bsonType: 'string', pattern: '^SMC-[0-9]{4}-[0-9]{6}$' },
              type: { enum: ['PURCHASE', 'RENTAL'] },
              userId: { bsonType: 'objectId' },
              carId: { bsonType: 'objectId' },
              unitId: { bsonType: ['objectId', 'null'] },
              colour: { bsonType: 'string' },
              status: {
                enum: ['pending', 'confirmed', 'paid', 'delivered', 'active', 'returned', 'completed', 'cancelled', 'rejected'],
              },
              totals: {
                bsonType: 'object',
                required: ['subtotalCents', 'vatCents', 'totalCents'],
                properties: {
                  subtotalCents: { bsonType: ['int', 'long', 'double'], minimum: 0 },
                  vatCents: { bsonType: ['int', 'long', 'double'], minimum: 0 },
                  totalCents: { bsonType: ['int', 'long', 'double'], minimum: 0 },
                },
              },
            },
          },
        },
        { $expr: { $eq: ['$totals.totalCents', { $add: ['$totals.subtotalCents', '$totals.vatCents'] }] } },
        { $or: [{ type: 'PURCHASE' }, { $expr: { $gt: ['$rental.endDate', '$rental.startDate'] } }] },
      ],
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('wishlists', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['userId', 'carId', 'addedAt'],
        properties: {
          userId: { bsonType: 'objectId' },
          carId: { bsonType: 'objectId' },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  await db.createCollection('reviews', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['userId', 'carId', 'rating', 'status', 'createdAt'],
        properties: {
          userId: { bsonType: 'objectId' },
          carId: { bsonType: 'objectId' },
          orderId: { bsonType: ['objectId', 'null'] },
          rating: { bsonType: 'int', minimum: 1, maximum: 5 },
          comment: { bsonType: 'string' },
          status: { enum: ['pending', 'approved', 'hidden'] },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // Collections without strict validators (append-only / log-style)
  for (const name of ['testDrives', 'commissions', 'carViews', 'carDailyStats', 'auditLogs', 'subscribers', 'contactMessages', 'settings']) {
    try {
      await db.createCollection(name);
    } catch (e) {
      const err = e as { codeName?: string };
      if (err.codeName !== 'NamespaceExists') throw e;
    }
  }

  // ---- Indexes ----

  await db.collection('users').createIndex({ email: 1 }, { unique: true }).catch(() => {});

  await db.collection('cars').createIndex({ slug: 1 }, { unique: true }).catch(() => {});
  await db.collection('cars').createIndex({ status: 1, categoryId: 1, 'pricing.purchaseCents': 1 }).catch(() => {});
  await db.collection('cars').createIndex({ name: 'text', make: 'text', model: 'text' }).catch(() => {});

  await db.collection('units').createIndex({ vin: 1 }, { unique: true }).catch(() => {});
  await db.collection('units').createIndex({ carId: 1, status: 1 }).catch(() => {});

  await db.collection('orders').createIndex({ orderRef: 1 }, { unique: true }).catch(() => {});
  await db.collection('orders').createIndex({ userId: 1, createdAt: -1 }).catch(() => {});
  await db.collection('orders').createIndex({ status: 1, type: 1, createdAt: -1 }).catch(() => {});
  await db.collection('orders').createIndex({ carId: 1, status: 1 }).catch(() => {});
  await db.collection('orders').createIndex(
    { unitId: 1, 'rental.startDate': 1, 'rental.endDate': 1 },
    { partialFilterExpression: { type: 'RENTAL' } }
  ).catch(() => {});

  await db.collection('wishlists').createIndex({ userId: 1, carId: 1 }, { unique: true }).catch(() => {});
  await db.collection('wishlists').createIndex({ carId: 1 }).catch(() => {});

  await db.collection('reviews').createIndex({ userId: 1, carId: 1 }, { unique: true }).catch(() => {});
  await db.collection('reviews').createIndex({ carId: 1, status: 1 }).catch(() => {});

  await db.collection('carViews').createIndex({ carId: 1, sessionId: 1, day: 1 }, { unique: true }).catch(() => {});
  await db.collection('carViews').createIndex({ viewedAt: 1 }, { expireAfterSeconds: 5184000 }).catch(() => {});

  await db.collection('carDailyStats').createIndex({ carId: 1, date: 1 }, { unique: true }).catch(() => {});

  await db.collection('subscribers').createIndex({ email: 1 }, { unique: true }).catch(() => {});
  await db.collection('auditLogs').createIndex({ at: -1 }).catch(() => {});

  console.log('Collections and indexes created.');

  // Print collection list
  const collections = await db.listCollections().toArray();
  console.log('\nCollections:');
  collections.forEach((c) => console.log(`  - ${c.name}`));

  // Print index list
  console.log('\nIndexes:');
  for (const coll of collections) {
    const indexes = await db.collection(coll.name).indexes();
    if (indexes.length > 1) {
      console.log(`  ${coll.name}:`);
      indexes.forEach((idx) => console.log(`    - ${idx.name}: ${JSON.stringify(idx.key)}` + (idx.unique ? ' [unique]' : '') + (idx.expireAfterSeconds !== undefined ? ` [TTL ${idx.expireAfterSeconds}s]` : '')));
    }
  }

  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
