'use server';

import { orders as getOrdersCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function updateOrderStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const orderId = formData.get('orderId') as string;
  const status = formData.get('status') as string;
  if (!orderId || !status) return;

  const collection = await getOrdersCollection();
  await collection.updateOne(
    { _id: new ObjectId(orderId) },
    { $set: { status, updatedAt: new Date() } },
  );
  redirect('/admin/orders');
}

export async function deleteOrderAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const orderId = formData.get('orderId') as string;
  if (!orderId) return;

  const collection = await getOrdersCollection();
  const order = await collection.findOne({ _id: new ObjectId(orderId) });
  if (!order) return;

  // Cancel instead of hard delete
  const update: Record<string, unknown> = {
    $set: {
      status: 'cancelled',
      updatedAt: new Date(),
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
  await collection.updateOne({ _id: new ObjectId(orderId) }, update as any);
  redirect('/admin/orders');
}
