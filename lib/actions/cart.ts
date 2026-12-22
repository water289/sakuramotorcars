'use server';

import { orders as getOrdersCollection, users as getUsersCollection, cars as getCarsCollection } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { redirect } from 'next/navigation';
import { settings as getSettingsCollection } from '@/lib/db';

export interface CartItem {
  carId: string;
  name: string;
  priceDollars: number;
  quantity: number;
  image: string;
}

export async function createOrderAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  const carId = formData.get('carId') as string;
  const type = formData.get('type') as string; // 'PURCHASE' or 'RENTAL'
  const color = formData.get('color') as string;
  const startDate = formData.get('startDate') as string;
  const endDate = formData.get('endDate') as string;

  if (!carId || !type) return { error: 'Missing required fields.' };

  const userDoc = await (await getUsersCollection()).findOne({ _id: new ObjectId(user.id) });
  if (!userDoc) return { error: 'User not found' };

  const carCollection = await getCarsCollection();
  const car = await carCollection.findOne({ _id: new ObjectId(carId) });
  if (!car) return { error: 'Car not found' };

  const pricing = car.pricing || {};
  const purchaseDollars = pricing.purchaseDollars ?? (pricing.purchaseCents ?? 0) / 100;
  const rentPerDayDollars = pricing.rentPerDayDollars ?? (pricing.rentPerDayCents ?? 0) / 100;

  const settingsCollection = await getSettingsCollection();
  const settingsDoc = await settingsCollection.findOne({}) || {};
  const vatRate = (settingsDoc as { vatRate?: number }).vatRate ?? 0.2;

  let subtotal = 0;
  let rentalInfo: { startDate?: Date; endDate?: Date; days?: number } | null = null;

  if (type === 'RENTAL' && startDate && endDate) {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const days = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) || 1;
    subtotal = rentPerDayDollars * days;
    rentalInfo = { startDate: s, endDate: e, days };
  } else {
    subtotal = purchaseDollars;
  }

  const vatCents = Math.round(subtotal * vatRate * 100);
  const subtotalCents = Math.round(subtotal * 100);
  const totalCents = subtotalCents + vatCents;

  const orderRef = `SMC-${Date.now().toString().slice(-4)}-${Math.floor(100000 + Math.random() * 900000)}`;

  const orderCollection = await getOrdersCollection();
  const result = await orderCollection.insertOne({
    orderRef,
    type,
    userId: userDoc._id,
    carId: new ObjectId(carId),
    color: color || '',
    status: 'pending',
    totals: {
      subtotalCents,
      vatCents,
      totalCents,
      totalDollars: totalCents / 100,
    },
    rental: rentalInfo ? { startDate: rentalInfo.startDate, endDate: rentalInfo.endDate } : null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  redirect(`/account/orders/${result.insertedId.toString()}`);
}

export async function getCartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.priceDollars * item.quantity, 0);
}
