import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!(await isValidObjectId(id))) {
    return NextResponse.json({ error: 'Invalid car ID.' }, { status: 400 });
  }

  const collection = await getCarsCollection();

  // Archive instead of hard delete — cars with orders must never be destroyed
  const car = await collection.findOne({ _id: new ObjectId(id) });
  if (!car) {
    return NextResponse.json({ error: 'Car not found' }, { status: 404 });
  }

  // Prevent archiving published cars that have existing orders
  const ordersCollection = await (await import('@/lib/db')).orders();
  const existingOrders = await ordersCollection.countDocuments({ carId: new ObjectId(id) });
  if (car.status === 'published' && existingOrders > 0) {
    return NextResponse.json(
      { error: 'Cannot archive a published car that has existing orders. Cancel or complete orders first.' },
      { status: 409 },
    );
  }

  await collection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: 'archived', updatedAt: new Date() } },
  );

  return NextResponse.json({ success: true, action: 'archived' });
}
