import { MongoClient, ServerApiVersion } from 'mongodb';
import * as fs from 'fs';
import * as path from 'path';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

const seedDir = path.resolve(process.cwd(), 'db', 'seed');
const seedFiles = ['categories.json', 'cars.json', 'units.json', 'settings.json'];

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
});

function parseExtendedJSON(filePath: string): Record<string, unknown>[] {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw, (key, value) => {
    if (value && typeof value === 'object') {
      if (value.$oid) return value.$oid;
      if (value.$date) return new Date(value.$date);
    }
    return value;
  });
}

async function main() {
  const targetDb = process.argv.includes('--db') ? process.argv[process.argv.indexOf('--db') + 1] : dbName;
  await client.connect();
  const db = client.db(targetDb);

  console.log(`Seeding database: ${targetDb}`);

  for (const file of seedFiles) {
    const collectionName = file.replace('.json', '');
    const filePath = path.join(seedDir, file);
    if (!fs.existsSync(filePath)) {
      console.warn(`Skipping missing seed file: ${filePath}`);
      continue;
    }
    const docs = parseExtendedJSON(filePath);
    if (!Array.isArray(docs) || docs.length === 0) {
      console.warn(`No documents in ${file}`);
      continue;
    }

    // Idempotent: replace by _id if present, otherwise insert
    const collection = db.collection(collectionName);
    for (const doc of docs) {
      if (doc._id) {
        await collection.replaceOne({ _id: doc._id }, doc, { upsert: true });
      } else {
        await collection.insertOne(doc);
      }
    }
    console.log(`  ${collectionName}: ${docs.length} document(s) upserted`);
  }

  await client.close();
  console.log('Seed complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
