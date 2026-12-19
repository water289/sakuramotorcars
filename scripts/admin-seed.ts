import { MongoClient, ServerApiVersion } from 'mongodb';
import * as bcrypt from 'bcryptjs';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';
const adminEmail = process.env.ADMIN_SEED_EMAIL;
const adminPassword = process.env.ADMIN_SEED_PASSWORD;

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}
if (!adminEmail || !adminPassword) {
  throw new Error('ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD are required');
}

const force = process.argv.includes('--force');
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';

if (isProduction && !force) {
  throw new Error('Refusing to seed admin in production. Use --force to override.');
}

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
});

async function main() {
  await client.connect();
  const db = client.db(dbName);

  const email = adminEmail!.toLowerCase();
  const existing = await db.collection('users').findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    await client.close();
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword!, 12);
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
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
