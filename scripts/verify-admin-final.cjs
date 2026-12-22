const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const dns = require('node:dns');
dns.setServers(['1.1.1.1']);

async function main() {
  const uri = 'mongodb+srv://Vercel-Admin-DB:GOoKMRgRSmol0uiV@db.q0nnegs.mongodb.net/?retryWrites=true&w=majority';
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();

  const dbs = await client.db().admin().listDatabases();
  for (const dbInfo of dbs.databases) {
    const dbName = dbInfo.name;
    if (['admin', 'local', 'config'].includes(dbName)) continue;

    const db = client.db(dbName);
    const users = db.collection('users');
    const count = await users.countDocuments({ email: 'admin@sakura-motorcars.com' });
    const all = await users.find({ email: 'admin@sakura-motorcars.com' }, { projection: { email: 1, role: 1, status: 1, passwordHash: 1, createdAt: 1 } }).toArray();
    
    console.log(`\n=== ${dbName}: ${count} admin users ===`);
    for (const u of all) {
      const match = await bcrypt.compare('sakura@admin', u.passwordHash);
      console.log(`  _id: ${u._id} | role: ${u.role} | status: ${u.status} | passMatch: ${match} | created: ${u.createdAt}`);
    }
  }

  await client.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
