import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { sanitizeInput } from '@/lib/security';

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

const ALLOWED_COLLECTIONS = [
  'cars', 'categories', 'units', 'orders', 'wishlists', 'reviews', 'testDrives',
  'commissions', 'contactMessages', 'subscribers', 'users', 'auditLogs',
];

function parseCustomQuery(body: { collection?: string; filter?: string; operation?: string; limit?: string }) {
  if (!body.collection || !ALLOWED_COLLECTIONS.includes(body.collection)) {
    throw new Error('Invalid or missing collection');
  }
  const filter = body.filter ? JSON.parse(body.filter) : {};
  const limit = body.limit ? parseInt(body.limit, 10) : 50;
  const operation = body.operation || 'find';
  return { collection: body.collection, filter, limit, operation };
}

export async function POST(request: Request) {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  // Predefined query by name
  if (body.queryName) {
    const queryFn = EXAMPLE_QUERIES[body.queryName];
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

  // Custom free-text MongoDB query
  if (body.collection) {
    try {
      const { collection, filter, limit, operation } = parseCustomQuery(body);
      const db = await getDb();
      const coll = db.collection(collection);

      let results: unknown[];
      if (operation === 'count') {
        const count = await coll.countDocuments(filter);
        results = [{ count }];
      } else if (operation === 'aggregate') {
        const pipeline = Array.isArray(filter) ? filter : [{ $match: filter }];
        results = await coll.aggregate(pipeline).limit(limit).toArray();
      } else {
        results = await coll.find(filter).limit(limit).toArray();
      }

      return NextResponse.json({ results, count: results.length });
    } catch (error) {
      return NextResponse.json({ error: String(error) }, { status: 500 });
    }
  }

  return NextResponse.json({ error: 'Missing queryName or collection' }, { status: 400 });
}

export async function GET() {
  const user = await requireRole(['admin']);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ queries: Object.keys(EXAMPLE_QUERIES), collections: ALLOWED_COLLECTIONS });
}
