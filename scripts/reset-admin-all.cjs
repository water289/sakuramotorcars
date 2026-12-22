const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const dns = require('node:dns');
dns.setServers(['1.1.1.1']);

async function main() {
  const uri = 'mongodb+srv://Vercel-Admin-DB:GOoKMRgRSmol0uiV@db.q0nnegs.mongodb.net/?retryWrites=true&w=majority';
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();

  const passwordHash = await bcrypt.hash('sakura@admin', 12);
  const now = new Date();

  const userDoc = {
    email: 'admin@sakura-motorcars.com',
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

  const dbs = await client.db().admin().listDatabases();
  for (const dbInfo of dbs.databases) {
    const dbName = dbInfo.name;
    if (['admin', 'local', 'config'].includes(dbName)) continue;

    const db = client.db(dbName);
    const users = db.collection('users');

    // Delete all existing admin users
    const delResult = await users.deleteMany({ email: 'admin@sakura-motorcars.com' });
    console.log(`${dbName}: deleted ${delResult.deletedCount} existing admin(s)`);

    // Insert one fresh admin
    await users.insertOne(userDoc);
    console.log(`${dbName}: inserted fresh admin`);
  }

  await client.close();
  console.log('\nDone. Admin password is: sakura@admin');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
