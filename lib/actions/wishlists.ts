'use server';

import { wishlists as getWishlistsCollection, users as getUsersCollection, cars as getCarsCollection } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function toggleWishlistAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  const carId = formData.get('carId') as string;
  if (!carId) return { error: 'Car ID is required.' };

  const userDoc = await (await getUsersCollection()).findOne({ _id: new ObjectId(user.id) });
  if (!userDoc) return { error: 'User not found' };

  const wishlistCollection = await getWishlistsCollection();
  const carCollection = await getCarsCollection();

  const existing = await wishlistCollection.findOne({ userId: userDoc._id, carId: new ObjectId(carId) });

  if (existing) {
    await wishlistCollection.deleteOne({ _id: existing._id });
    return { success: true, action: 'removed' };
  }

  const car = await carCollection.findOne({ _id: new ObjectId(carId) });
  if (!car) return { error: 'Car not found' };

  await wishlistCollection.insertOne({
    userId: userDoc._id,
    carId: new ObjectId(carId),
    addedAt: new Date(),
    isDemo: false,
  });
  return { success: true, action: 'added' };
}
