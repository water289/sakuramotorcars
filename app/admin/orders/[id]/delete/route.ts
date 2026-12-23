import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { orders as getOrdersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!(await isValidObjectId(id))) {
    return NextResponse.json({ error: 'Invalid order ID.' }, { status: 400 });
  }

  const collection = await getOrdersCollection();

  const order = await collection.findOne({ _id: new ObjectId(id) });
  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  // Cancel instead of hard delete — record the cancellation
  const update: Record<string, unknown> = {
    $set: {
      status: 'cancelled',
      updatedAt: new Date(),
      'notes.internal': (order.notes?.internal || '') + ' [Cancelled by admin via archive]',
    },
    $push: {
      statusHistory: {
        status: 'cancelled',
        by: user.id,
        at: new Date(),
        note: 'Order cancelled (archived) by admin',
      },
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await collection.updateOne({ _id: new ObjectId(id) }, update as any);

  return NextResponse.json({ success: true, action: 'cancelled' });
}
