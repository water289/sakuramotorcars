'use server';

import { cars as getCarsCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { logAudit } from '@/lib/actions/audit';
import { ObjectId } from 'mongodb';
import { z } from 'zod';

const carSchema = z.object({
  carId: z.string().optional(),
  slug: z.string().min(1, 'Slug is required.'),
  name: z.string().min(2, 'Name is required.'),
  make: z.string().min(1, 'Make is required.'),
  model: z.string().min(1, 'Model is required.'),
  modelYear: z.coerce.number().min(2000).max(2100),
  categoryId: z.string().min(1, 'Category is required.'),
  tagline: z.string().min(1, 'Tagline is required.'),
  description: z.string().optional(),
  purchaseDollars: z.coerce.number().min(0),
  rentPerDayDollars: z.coerce.number().min(0),
  currency: z.string().default('EUR'),
  powertrainType: z.enum(['ICE', 'EV']),
  engine: z.string().optional(),
  hp: z.coerce.number().optional(),
  torqueNm: z.coerce.number().optional(),
  zeroTo100: z.coerce.number().optional(),
  topSpeedKmh: z.coerce.number().optional(),
  transmission: z.string().optional(),
  drivetrain: z.string().optional(),
  fuelType: z.string().optional(),
  weightKg: z.coerce.number().optional(),
  bootL: z.coerce.number().optional(),
  co2Gkm: z.coerce.number().optional(),
  lengthMm: z.coerce.number().optional(),
  widthMm: z.coerce.number().optional(),
  heightMm: z.coerce.number().optional(),
  wheelbaseMm: z.coerce.number().optional(),
  coloursJson: z.string().optional(),
  imagesJson: z.string().optional(),
  flagship: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']),
});

export async function createCarAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const raw = Object.fromEntries(formData.entries());
  const parsed = carSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;
  const collection = await getCarsCollection();

  const existing = await collection.findOne({ slug: data.slug });
  if (existing) {
    return { error: 'A car with this slug already exists.' };
  }

  let colours: Array<{ name: string; hex: string }> = [];
  let images: Array<{ url: string; alt?: string; role?: 'hero' | 'gallery' }> = [];

  if (data.coloursJson) {
    try {
      colours = JSON.parse(data.coloursJson);
    } catch {
      colours = [];
    }
  }
  if (data.imagesJson) {
    try {
      images = JSON.parse(data.imagesJson);
    } catch {
      images = [];
    }
  }

  const specs: Record<string, unknown> = {};
  if (data.engine) specs.engine = data.engine;
  if (data.hp) specs.hp = data.hp;
  if (data.torqueNm) specs.torqueNm = data.torqueNm;
  if (data.zeroTo100) specs.zeroTo100 = data.zeroTo100;
  if (data.topSpeedKmh) specs.topSpeedKmh = data.topSpeedKmh;
  if (data.transmission) specs.transmission = data.transmission;
  if (data.drivetrain) specs.drivetrain = data.drivetrain;
  if (data.fuelType) specs.fuelType = data.fuelType;
  if (data.weightKg) specs.weightKg = data.weightKg;
  if (data.bootL) specs.bootL = data.bootL;
  if (data.co2Gkm) specs.co2Gkm = data.co2Gkm;
  if (data.lengthMm) specs.lengthMm = data.lengthMm;
  if (data.widthMm) specs.widthMm = data.widthMm;
  if (data.heightMm) specs.heightMm = data.heightMm;
  if (data.wheelbaseMm) specs.wheelbaseMm = data.wheelbaseMm;

  const now = new Date();
  await collection.insertOne({
    slug: data.slug,
    name: data.name,
    make: data.make,
    model: data.model,
    modelYear: data.modelYear,
    categoryId: new ObjectId(data.categoryId),
    tagline: data.tagline,
    description: data.description || '',
    pricing: {
      purchaseDollars: data.purchaseDollars,
      purchaseCents: Math.round(data.purchaseDollars * 100),
      rentPerDayDollars: data.rentPerDayDollars,
      rentPerDayCents: Math.round(data.rentPerDayDollars * 100),
      currency: data.currency,
    },
    powertrain: { type: data.powertrainType },
    specs,
    features: [],
    colours,
    images,
    flagship: data.flagship === true,
    status: data.status,
    stats: { views: 0, orders: 0, wishlists: 0 },
    createdAt: now,
    updatedAt: now,
  });

  await logAudit('CREATE_CAR', 'cars', { entityId: data.slug, slug: data.slug, name: data.name }, user.id);

  redirect('/admin/cars');
}

export async function updateCarAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const raw = Object.fromEntries(formData.entries());
  const parsed = carSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;
  const carId = data.carId;
  if (!carId) return { error: 'Car ID is required.' };
  const collection = await getCarsCollection();

  const existing = await collection.findOne({ slug: data.slug, _id: { $ne: new ObjectId(carId) } });
  if (existing) {
    return { error: 'A car with this slug already exists.' };
  }

  let colours: Array<{ name: string; hex: string }> = [];
  let images: Array<{ url: string; alt?: string; role?: 'hero' | 'gallery' }> = [];

  if (data.coloursJson) {
    try {
      colours = JSON.parse(data.coloursJson);
    } catch {
      colours = [];
    }
  }
  if (data.imagesJson) {
    try {
      images = JSON.parse(data.imagesJson);
    } catch {
      images = [];
    }
  }

  const specs: Record<string, unknown> = {};
  if (data.engine) specs.engine = data.engine;
  if (data.hp !== undefined) specs.hp = data.hp;
  if (data.torqueNm !== undefined) specs.torqueNm = data.torqueNm;
  if (data.zeroTo100 !== undefined) specs.zeroTo100 = data.zeroTo100;
  if (data.topSpeedKmh !== undefined) specs.topSpeedKmh = data.topSpeedKmh;
  if (data.transmission) specs.transmission = data.transmission;
  if (data.drivetrain) specs.drivetrain = data.drivetrain;
  if (data.fuelType) specs.fuelType = data.fuelType;
  if (data.weightKg !== undefined) specs.weightKg = data.weightKg;
  if (data.bootL !== undefined) specs.bootL = data.bootL;
  if (data.co2Gkm !== undefined) specs.co2Gkm = data.co2Gkm;
  if (data.lengthMm !== undefined) specs.lengthMm = data.lengthMm;
  if (data.widthMm !== undefined) specs.widthMm = data.widthMm;
  if (data.heightMm !== undefined) specs.heightMm = data.heightMm;
  if (data.wheelbaseMm !== undefined) specs.wheelbaseMm = data.wheelbaseMm;

  const now = new Date();
  await collection.updateOne(
    { _id: new ObjectId(carId) },
    {
      $set: {
        slug: data.slug,
        name: data.name,
        make: data.make,
        model: data.model,
        modelYear: data.modelYear,
        categoryId: new ObjectId(data.categoryId),
        tagline: data.tagline,
        description: data.description || '',
        pricing: {
          purchaseDollars: data.purchaseDollars,
          purchaseCents: Math.round(data.purchaseDollars * 100),
          rentPerDayDollars: data.rentPerDayDollars,
          rentPerDayCents: Math.round(data.rentPerDayDollars * 100),
          currency: data.currency,
        },
        powertrain: { type: data.powertrainType },
        specs,
        colours,
        images,
        flagship: data.flagship === true,
        status: data.status,
        updatedAt: now,
      },
    },
  );

  await logAudit('UPDATE_CAR', 'cars', { entityId: carId, slug: data.slug, name: data.name, status: data.status }, user.id);

  redirect('/admin/cars');
}

export async function deleteCarAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const carId = formData.get('carId') as string;
  if (!carId) return;

  const collection = await getCarsCollection();
  const car = await collection.findOne({ _id: new ObjectId(carId) });
  if (!car) return;

  // Prevent archiving published cars that have existing orders
  const ordersCollection = await (await import('@/lib/db')).orders();
  const existingOrders = await ordersCollection.countDocuments({ carId: new ObjectId(carId) });
  if (car.status === 'published' && existingOrders > 0) {
    return { error: 'Cannot archive a published car that has existing orders.' };
  }

  // Archive instead of hard delete
  await collection.updateOne(
    { _id: new ObjectId(carId) },
    { $set: { status: 'archived', updatedAt: new Date() } },
  );
  await logAudit('ARCHIVE_CAR', 'cars', { entityId: carId, name: car.name }, user.id);
  redirect('/admin/cars');
}

export async function toggleCarPublishAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const carId = formData.get('carId') as string;
  const status = formData.get('status') as string;
  if (!carId || !status) return { error: 'Missing parameters.' };

  const collection = await getCarsCollection();
  await collection.updateOne(
    { _id: new ObjectId(carId) },
    { $set: { status, updatedAt: new Date() } },
  );
  return { success: true };
}
