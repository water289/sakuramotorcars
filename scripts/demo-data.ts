import { MongoClient, ServerApiVersion } from 'mongodb';
import * as fs from 'fs';
import * as path from 'path';
import * as dns from 'dns';

// System DNS is blocked in this sandbox; use Cloudflare 1.1.1.1 which resolves Atlas SRV records
dns.setServers(['1.1.1.1']);

// Load .env.local manually (tsx does not auto-load it)
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^([A-Z_]+)=["']?([^"']*)["']?$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'sakura_dev';

if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

const reset = process.argv.includes('--reset-demo');
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
if (isProduction) {
  throw new Error('Demo data must not run against production.');
}

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
});

const countries = ['FR', 'DE', 'GB', 'CH', 'BE', 'LU', 'NL', 'IT', 'ES', 'AE', 'US', 'HK', 'SG', 'JP', 'CA'];
const firstNames = ['Amira', 'Julien', 'Sophie', 'Kenji', 'Elena', 'Marcus', 'Clara', 'Thomas', 'Lina', 'Omar'];
const lastNames = ['Khan', 'Moreau', 'Dubois', 'Sato', 'Rossi', 'Weber', 'Muller', 'Chen', 'Bernard', 'Petrov'];
const statuses = ['pending', 'confirmed', 'paid', 'delivered', 'completed', 'cancelled'];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface DemoUser {
  email: string;
  passwordHash: string;
  name: { first: string; last: string };
  phone: string;
  country: string;
  role: string;
  status: string;
  addresses: Array<{ label: string; line1: string; city: string; postalCode: string; country: string; isDefault: boolean }>;
  loyaltyTier: string;
  lastLoginAt: Date | null;
  failedLogins: number;
  lockedUntil: null;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface DemoOrder {
  orderRef: string;
  type: 'PURCHASE' | 'RENTAL';
  userId: unknown;
  carId: unknown;
  colour: string;
  status: string;
  snapshot: { carName: string; make: string; model: string; unitPriceCents: number };
  totals: { subtotalCents: number; vatCents: number; totalCents: number };
  statusHistory: Array<{ status: string; by: string; at: Date }>;
  payments: unknown[];
  notes: { customer: string; internal: string };
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
  purchase?: { financing: string; deliveryAddress: string; preferredDeliveryDate: Date };
  rental?: {
    startDate: Date;
    endDate: Date;
    days: number;
    dailyRateCents: number;
    discountPercent: number;
    insuranceTier: string;
    insuranceCents: number;
    securityDepositCents: number;
    pickupLocation: string;
  };
}

async function main() {
  const targetDb = process.argv.includes('--db') ? process.argv[process.argv.indexOf('--db') + 1] : dbName;
  await client.connect();
  const db = client.db(targetDb);

  if (reset) {
    console.log('Resetting demo data...');
    for (const coll of ['orders', 'wishlists', 'reviews', 'testDrives', 'commissions', 'carViews', 'carDailyStats', 'users']) {
      await db.collection(coll).deleteMany({ isDemo: true });
    }
    console.log('Demo data cleared.');
  }

  const rand = seededRandom(424242);
  const now = new Date();

  // Fetch existing cars
  const cars = await db.collection('cars').find({}).toArray();
  if (cars.length === 0) {
    throw new Error('No cars found. Run db:setup and db:seed first.');
  }

  // Create ~40 demo customers
  const users: DemoUser[] = [];
  for (let i = 0; i < 40; i++) {
    const email = `customer${i + 1}@example.com`;
    const first = firstNames[i % firstNames.length];
    const last = lastNames[i % lastNames.length];
    users.push({
      email,
      passwordHash: '$2b$12$' + 'A'.repeat(50),
      name: { first, last },
      phone: `+33 1 44 72 ${String(8800 + i).padStart(4, '0')}`,
      country: countries[i % countries.length],
      role: 'customer',
      status: 'active',
      addresses: [{ label: 'Home', line1: `${10 + i} Rue Example`, city: 'Paris', postalCode: '75008', country: 'FR', isDefault: true }],
      loyaltyTier: i < 5 ? 'gold' : i < 15 ? 'silver' : 'none',
      lastLoginAt: null,
      failedLogins: 0,
      lockedUntil: null,
      isDemo: true,
      createdAt: new Date(now.getTime() - Math.floor(rand() * 180 * 24 * 3600 * 1000)),
      updatedAt: now,
    });
  }
  for (const u of users) {
    await db.collection('users').replaceOne({ email: u.email }, u, { upsert: true });
  }

  const userDocs = await db.collection('users').find({ isDemo: true }).toArray();

  // Create ~120 orders over the last 6 months
  let orderRefSeq = 1;
  for (let i = 0; i < 120; i++) {
    const user = userDocs[Math.floor(rand() * userDocs.length)];
    const car = cars[Math.floor(rand() * cars.length)];
    const type: 'PURCHASE' | 'RENTAL' = rand() < 0.6 ? 'PURCHASE' : 'RENTAL';
    const daysAgo = Math.floor(rand() * 180);
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 3600 * 1000);

    const purchaseCents = car.pricing.purchaseCents;
    const rentPerDayCents = car.pricing.rentPerDayCents;
    const colour = car.colours && car.colours.length > 0
      ? car.colours[Math.floor(rand() * car.colours.length)].name
      : 'Unspecified';

    const status = statuses[Math.floor(rand() * statuses.length)];
    let subtotalCents = 0;
    let vatCents = 0;
    let totalCents = 0;

    const orderDoc: DemoOrder = {
      orderRef: `SMC-${2026}-${String(orderRefSeq++).padStart(6, '0')}`,
      type,
      userId: user._id,
      carId: car._id,
      colour,
      status,
      snapshot: { carName: car.name, make: car.make, model: car.model, unitPriceCents: type === 'PURCHASE' ? purchaseCents : rentPerDayCents },
      totals: { subtotalCents: 0, vatCents: 0, totalCents: 0 },
      statusHistory: [{ status, by: 'customer', at: createdAt }],
      payments: [],
      notes: { customer: '', internal: '' },
      isDemo: true,
      createdAt,
      updatedAt: now,
    };

    if (type === 'PURCHASE') {
      orderDoc.purchase = { financing: 'cash', deliveryAddress: '8 Avenue Montaigne, 75008 Paris', preferredDeliveryDate: new Date(createdAt.getTime() + 14 * 24 * 3600 * 1000) };
      subtotalCents = purchaseCents;
      vatCents = Math.round(purchaseCents * 0.2);
      totalCents = subtotalCents + vatCents;
    } else {
      const days = Math.max(1, Math.floor(rand() * 14) + 1);
      const dailyRateCents = rentPerDayCents;
      let discountPercent = 0;
      if (days >= 14) discountPercent = 15;
      else if (days >= 7) discountPercent = 10;
      const insuranceCents = 15000 * days;
      subtotalCents = Math.round(dailyRateCents * days * (1 - discountPercent / 100)) + insuranceCents;
      vatCents = Math.round(subtotalCents * 0.2);
      totalCents = subtotalCents + vatCents;
      orderDoc.rental = {
        startDate: new Date(createdAt.getTime() + Math.floor(rand() * 30) * 24 * 3600 * 1000),
        endDate: new Date(0),
        days,
        dailyRateCents,
        discountPercent,
        insuranceTier: 'PREMIUM',
        insuranceCents,
        securityDepositCents: 500000,
        pickupLocation: 'Paris Atelier',
      };
      orderDoc.rental.endDate = new Date(orderDoc.rental.startDate.getTime() + days * 24 * 3600 * 1000);
    }
    orderDoc.totals = { subtotalCents, vatCents, totalCents };

    await db.collection('orders').insertOne(orderDoc);

    // Wishlists skewed towards Phantom
    if (rand() < 0.4 && car.slug === 'sakura-phantom') {
      await db.collection('wishlists').updateOne(
        { userId: user._id, carId: car._id },
        { $setOnInsert: { addedAt: new Date(createdAt.getTime() + 3600000), isDemo: true } },
        { upsert: true },
      );
    }
  }

  // Car views
  for (const car of cars) {
    for (let i = 0; i < Math.floor(rand() * 50) + 10; i++) {
      await db.collection('carViews').insertOne({
        carId: car._id,
        sessionId: `demo-session-${i}`,
        day: new Date(now.getTime() - Math.floor(rand() * 60) * 24 * 3600 * 1000).toISOString().split('T')[0],
        viewedAt: new Date(now.getTime() - Math.floor(rand() * 60) * 24 * 3600 * 1000),
        isDemo: true,
      });
    }
  }

  // Update car stats
  for (const car of cars) {
    const views = await db.collection('carViews').countDocuments({ carId: car._id, isDemo: true });
    const orderCount = await db.collection('orders').countDocuments({ carId: car._id, isDemo: true });
    const wishlistCount = await db.collection('wishlists').countDocuments({ carId: car._id, isDemo: true });
    await db.collection('cars').updateOne(
      { _id: car._id },
      { $set: { 'stats.views': views, 'stats.orders': orderCount, 'stats.wishlists': wishlistCount } }
    );
  }

  console.log(`Demo data created: ${users.length} customers, 120 orders, views, wishlists`);
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
