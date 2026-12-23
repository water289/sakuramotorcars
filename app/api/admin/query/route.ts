import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';

const EXAMPLE_QUERIES: Record<string, () => Promise<unknown[]>> = {
  'All cars (published)': async () => {
    const db = await getDb();
    return db.collection('cars').find({ status: 'published' }).limit(20).toArray();
  },
  'All users': async () => {
    const db = await getDb();
    return db.collection('users').find({}).limit(50).toArray();
  },
  'All orders': async () => {
    const db = await getDb();
    return db.collection('orders').find({}).limit(50).toArray();
  },
  'All units by status': async () => {
    const db = await getDb();
    return db.collection('units').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();
  },
  'Reviews by rating': async () => {
    const db = await getDb();
    return db.collection('reviews').aggregate([{ $group: { _id: '$rating', count: { $sum: 1 } } }]).toArray();
  },
  'Test drives by status': async () => {
    const db = await getDb();
    return db.collection('testDrives').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();
  },
  'Commissions by status': async () => {
    const db = await getDb();
    return db.collection('commissions').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();
  },
  'Contact messages by status': async () => {
    const db = await getDb();
    return db.collection('contactMessages').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();
  },
  'Subscribers count': async () => {
    const db = await getDb();
    return db.collection('subscribers').aggregate([{ $group: { _id: null, count: { $sum: 1 } } }]).toArray();
  },
  'Car views (last 7 days)': async () => {
    const db = await getDb();
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return db.collection('carViews').find({ viewedAt: { $gte: since } }).limit(50).toArray();
  },
  'Daily stats summary': async () => {
    const db = await getDb();
    return db.collection('carDailyStats').find({}).limit(50).toArray();
  },
  'Wishlists by car': async () => {
    const db = await getDb();
    return db.collection('wishlists').aggregate([{ $group: { _id: '$carId', count: { $sum: 1 } } }, { $sort: { count: -1 } }]).toArray();
  },
  'Orders by status': async () => {
    const db = await getDb();
    return db.collection('orders').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();
  },
  'Collection counts': async () => {
    const db = await getDb();
    const collections = await db.listCollections().toArray();
    const results = [];
    for (const c of collections) {
      const count = await db.collection(c.name).countDocuments();
      results.push({ collection: c.name, count });
    }
    return results;
  },
};

export async function POST(request: Request) {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { queryName } = await request.json();
  const queryFn = EXAMPLE_QUERIES[queryName];
  if (!queryFn) {
    return NextResponse.json({ error: 'Unknown query' }, { status: 400 });
  }

  try {
    const results = await queryFn();
    return NextResponse.json({ results, count: results.length });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function GET() {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ queries: Object.keys(EXAMPLE_QUERIES) });
}
