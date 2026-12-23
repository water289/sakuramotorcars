// eslint-disable-next-line @typescript-eslint/no-require-imports
const { MongoClient } = require('mongodb');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const dns = require('node:dns');
dns.setServers(['1.1.1.1']);

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}
const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@sakura-motorcars.com';

async function main() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();

  const dbs = await client.db().admin().listDatabases();
  for (const dbInfo of dbs.databases) {
    const dbName = dbInfo.name;
    if (['admin', 'local', 'config'].includes(dbName)) continue;

    const db = client.db(dbName);
    const users = db.collection('users');
    const count = await users.countDocuments({ email: adminEmail.toLowerCase() });
    const all = await users
      .find({ email: adminEmail.toLowerCase() }, { projection: { email: 1, role: 1, status: 1, createdAt: 1 } })
      .toArray();

    console.log(`\n=== ${dbName}: ${count} admin users ===`);
    for (const u of all) {
      console.log(`  _id: ${u._id} | email: ${u.email} | role: ${u.role} | status: ${u.status} | created: ${u.createdAt}`);
    }
  }

  await client.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
