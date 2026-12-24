// db setup/setup.ts
// Full database setup script for Sakura Motor Cars
// Creates all 10 collections with validators and indexes, then seeds one admin account.
//
// Usage:
//   npx tsx "db setup/setup.ts"
//   npx tsx "db setup/setup.ts" --db sakura_dev
//   npx tsx "db setup/setup.ts" --db sakura
//
// Environment (.env.local):
//   MONGODB_URI=mongodb+srv://...
//   MONGODB_DB=sakura
//   ADMIN_SEED_EMAIL=admin@sakura-motorcars.com
//   ADMIN_SEED_PASSWORD=your-secure-password

import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';
import * as dns from 'dns';

dns.setServers(['1.1.1.1']);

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
const dbName = process.env.MONGODB_DB || 'sakura';
const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@sakura-motorcars.com';
const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'SakuraAdmin2026!';

if (!uri) throw new Error('MONGODB_URI environment variable is required');

const targetDb = process.argv.includes('--db') ? process.argv[process.argv.indexOf('--db') + 1] : dbName;

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
});

async function createCollections(db: any) {
  console.log('Creating collections...');

  // users
  await db.createCollection('users', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['email', 'passwordHash', 'role', 'status', 'createdAt'],
        properties: {
          email: { bsonType: 'string' },
          passwordHash: { bsonType: 'string', minLength: 50 },
          role: { enum: ['customer', 'staff', 'admin'] },
          status: { enum: ['active', 'blocked'] },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e: any) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // cars
  await db.createCollection('cars', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['slug', 'name', 'make', 'model', 'status', 'pricing', 'createdAt', 'updatedAt'],
        properties: {
          slug: { bsonType: 'string' },
          name: { bsonType: 'string' },
          make: { bsonType: 'string' },
          model: { bsonType: 'string' },
          status: { enum: ['draft', 'published', 'archived'] },
          pricing: { bsonType: 'object' },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e: any) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // orders
  await db.createCollection('orders', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['orderRef', 'type', 'userId', 'carId', 'status', 'totals', 'createdAt'],
        properties: {
          orderRef: { bsonType: 'string' },
          type: { enum: ['PURCHASE', 'RENTAL'] },
          userId: { bsonType: 'objectId' },
          carId: { bsonType: 'objectId' },
          status: { enum: ['pending', 'confirmed', 'paid', 'delivered', 'active', 'returned', 'completed', 'cancelled', 'rejected'] },
          totals: { bsonType: 'object' },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e: any) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // wishlists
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
  }).catch((e: any) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // reviews
  await db.createCollection('reviews', {
    validator: {
      $jsonSchema: {
        bsonType: 'object',
        required: ['userId', 'carId', 'rating', 'status', 'createdAt'],
        properties: {
          userId: { bsonType: 'objectId' },
          carId: { bsonType: 'objectId' },
          rating: { bsonType: 'int', minimum: 1, maximum: 5 },
          status: { enum: ['pending', 'approved', 'hidden'] },
        },
      },
    },
    validationLevel: 'strict',
    validationAction: 'error',
  }).catch((e: any) => { if (e.codeName !== 'NamespaceExists') throw e; });

  // Collections without strict validators (log-style / flexible)
  for (const name of ['testDrives', 'commissions', 'contactMessages', 'subscribers', 'auditLogs']) {
    try {
      await db.createCollection(name);
    } catch (e: any) {
      if (e.codeName !== 'NamespaceExists') throw e;
    }
  }

  console.log('All 10 collections created.');
}

async function createIndexes(db: any) {
  console.log('Creating indexes...');

  await db.collection('users').createIndex({ email: 1 }, { unique: true }).catch(() => {});

  await db.collection('cars').createIndex({ slug: 1 }, { unique: true }).catch(() => {});
  await db.collection('cars').createIndex({ status: 1, 'pricing.purchaseCents': 1 }).catch(() => {});
  await db.collection('cars').createIndex({ name: 'text', make: 'text', model: 'text' }).catch(() => {});

  await db.collection('orders').createIndex({ orderRef: 1 }, { unique: true }).catch(() => {});
  await db.collection('orders').createIndex({ userId: 1, createdAt: -1 }).catch(() => {});
  await db.collection('orders').createIndex({ status: 1, type: 1, createdAt: -1 }).catch(() => {});
  await db.collection('orders').createIndex({ carId: 1, status: 1 }).catch(() => {});

  await db.collection('wishlists').createIndex({ userId: 1, carId: 1 }, { unique: true }).catch(() => {});
  await db.collection('wishlists').createIndex({ carId: 1 }).catch(() => {});

  await db.collection('reviews').createIndex({ userId: 1, carId: 1 }, { unique: true }).catch(() => {});
  await db.collection('reviews').createIndex({ carId: 1, status: 1 }).catch(() => {});

  await db.collection('subscribers').createIndex({ email: 1 }, { unique: true }).catch(() => {});
  await db.collection('auditLogs').createIndex({ at: -1 }).catch(() => {});

  console.log('Indexes created.');
}

async function seedAdmin(db: any) {
  console.log('Seeding admin account...');

  const email = adminEmail.toLowerCase();
  const existing = await db.collection('users').findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const now = new Date();

  await db.collection('users').insertOne({
    email,
    passwordHash,
    name: { first: 'Admin', last: 'User' },
    phone: '',
    country: 'FR',
    role: 'admin',
    status: 'active',
    addresses: [],
    loyaltyTier: 'none',
    lastLoginAt: null,
    failedLogins: 0,
    lockedUntil: null,
    createdAt: now,
    updatedAt: now,
  });

  console.log(`Admin created: ${email}`);
  console.log(`Password: ${adminPassword}`);
}

async function main() {
  await client.connect();
  const db = client.db(targetDb);

  console.log(`\n=== Sakura Motor Cars DB Setup ===`);
  console.log(`Database: ${targetDb}\n`);

  await createCollections(db);
  await createIndexes(db);
  await seedAdmin(db);

  const collections = await db.listCollections().toArray();
  console.log(`\nCollections (${collections.length}):`);
  collections.forEach((c: any) => console.log(`  - ${c.name}`));

  console.log('\nSetup complete.\n');
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
