import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { wishlists as getWishlistsCollection, users as getUsersCollection, cars as getCarsCollection } from '@/lib/db';
import { logAudit } from '@/lib/actions/audit';
import { ObjectId } from 'mongodb';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { carId } = await request.json();
  if (!carId) return NextResponse.json({ error: 'Car ID required' }, { status: 400 });

  const userDoc = await (await getUsersCollection()).findOne({ _id: new ObjectId(user.id) });
  if (!userDoc) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const wishlistCollection = await getWishlistsCollection();
  const carCollection = await getCarsCollection();

  // Resolve carId: could be slug or ObjectId
  let car = null;
  try {
    car = await carCollection.findOne({ _id: new ObjectId(carId) });
  } catch {}
  if (!car) {
    car = await carCollection.findOne({ slug: carId });
  }
  if (!car) return NextResponse.json({ error: 'Car not found' }, { status: 404 });
  const resolvedCarId = car._id;

  const existing = await wishlistCollection.findOne({ userId: userDoc._id, carId: resolvedCarId });

  if (existing) {
    await wishlistCollection.deleteOne({ _id: existing._id });
    await logAudit('WISHLIST_REMOVE', 'wishlists', { entityId: carId }, user.id);
    return NextResponse.json({ success: true, action: 'removed' });
  }

  await wishlistCollection.insertOne({
    userId: userDoc._id,
    carId: resolvedCarId,
    addedAt: new Date(),
  });
  await logAudit('WISHLIST_ADD', 'wishlists', { entityId: carId }, user.id);
  return NextResponse.json({ success: true, action: 'added' });
}
