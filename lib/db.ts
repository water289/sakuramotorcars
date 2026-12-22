import { MongoClient, ServerApiVersion, Db } from 'mongodb';
import * as dns from 'node:dns';

// System DNS is blocked in this sandbox; use Cloudflare 1.1.1.1 which resolves Atlas SRV records
dns.setServers(['1.1.1.1']);

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

let clientPromise: Promise<MongoClient> | null = null;

function getClient(): Promise<MongoClient> {
  if (!clientPromise) {
    const client = new MongoClient(uri!, {
      serverApi: ServerApiVersion.v1,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    clientPromise = client.connect();
  }
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(dbName);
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
