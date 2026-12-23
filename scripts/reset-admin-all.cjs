// eslint-disable-next-line @typescript-eslint/no-require-imports
const { MongoClient } = require('mongodb');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bcrypt = require('bcryptjs');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const dns = require('node:dns');
dns.setServers(['1.1.1.1']);

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}
const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@sakura-motorcars.com';
const adminPassword = process.env.ADMIN_SEED_PASSWORD;
if (!adminPassword) {
  throw new Error('ADMIN_SEED_PASSWORD environment variable is required');
}

async function main() {
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const now = new Date();

  const userDoc = {
    email: adminEmail.toLowerCase(),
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
  };

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();

  const dbs = await client.db().admin().listDatabases();
  for (const dbInfo of dbs.databases) {
    const dbName = dbInfo.name;
    if (['admin', 'local', 'config'].includes(dbName)) continue;

    const db = client.db(dbName);
    const users = db.collection('users');

    const delResult = await users.deleteMany({ email: adminEmail.toLowerCase() });
    console.log(`${dbName}: deleted ${delResult.deletedCount} existing admin(s)`);

    await users.insertOne(userDoc);
    console.log(`${dbName}: inserted fresh admin`);
  }

  await client.close();
  console.log('\nDone. Admin user seeded (password set via ADMIN_SEED_PASSWORD env var).');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
