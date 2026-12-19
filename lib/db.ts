import { MongoClient, ServerApiVersion, Db } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
  const globalWithMongo = globalThis as unknown as { _mongoClientPromise?: Promise<MongoClient> };
  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, {
      serverApi: ServerApiVersion.v1,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, {
    serverApi: ServerApiVersion.v1,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });
  clientPromise = client.connect();
}

export async function getDb(): Promise<Db> {
  const c = await clientPromise;
  return c.db(dbName);
}

export async function getClient(): Promise<MongoClient> {
  return clientPromise;
}

export async function cars() {
  const db = await getDb();
  return db.collection('cars');
}

export async function categories() {
  const db = await getDb();
  return db.collection('categories');
}

export async function units() {
  const db = await getDb();
  return db.collection('units');
}

export async function orders() {
  const db = await getDb();
  return db.collection('orders');
}

export async function wishlists() {
  const db = await getDb();
  return db.collection('wishlists');
}

export async function reviews() {
  const db = await getDb();
  return db.collection('reviews');
}

export async function testDrives() {
  const db = await getDb();
  return db.collection('testDrives');
}

export async function commissions() {
  const db = await getDb();
  return db.collection('commissions');
}

export async function carViews() {
  const db = await getDb();
  return db.collection('carViews');
}

export async function carDailyStats() {
  const db = await getDb();
  return db.collection('carDailyStats');
}

export async function auditLogs() {
  const db = await getDb();
  return db.collection('auditLogs');
}

export async function subscribers() {
  const db = await getDb();
  return db.collection('subscribers');
}

export async function contactMessages() {
  const db = await getDb();
  return db.collection('contactMessages');
}

export async function settings() {
  const db = await getDb();
  return db.collection('settings');
}

export async function users() {
  const db = await getDb();
  return db.collection('users');
}
