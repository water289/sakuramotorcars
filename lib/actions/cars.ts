'use server';

import { cars as getCarsCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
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
  purchaseCents: z.coerce.number().min(0),
  rentPerDayCents: z.coerce.number().min(0),
  currency: z.string().default('EUR'),
  powertrainType: z.enum(['ICE', 'EV']),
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
      purchaseCents: data.purchaseCents,
      rentPerDayCents: data.rentPerDayCents,
      currency: data.currency,
    },
    powertrain: { type: data.powertrainType },
    specs: {},
    features: [],
    colours: [],
    images: [],
    flagship: data.flagship === true,
    status: data.status,
    stats: { views: 0, orders: 0, wishlists: 0 },
    createdAt: now,
    updatedAt: now,
  });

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
          purchaseCents: data.purchaseCents,
          rentPerDayCents: data.rentPerDayCents,
          currency: data.currency,
        },
        powertrain: { type: data.powertrainType },
        flagship: data.flagship === true,
        status: data.status,
        updatedAt: now,
      },
    },
  );

  redirect('/admin/cars');
}

export async function deleteCarAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const carId = formData.get('carId') as string;
  if (!carId) return { error: 'Car ID is required.' };

  const collection = await getCarsCollection();
  await collection.deleteOne({ _id: new ObjectId(carId) });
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
