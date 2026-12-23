'use server';

import { cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function trackCarView(carId: string): Promise<void> {
  try {
    const carsCollection = await getCarsCollection();
    await carsCollection.updateOne({ _id: new ObjectId(carId) }, { $inc: { 'stats.views': 1 } });
  } catch {
    // Silently ignore tracking errors — must never slow the page
  }
}
