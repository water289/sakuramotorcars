'use server';

import { orders as getOrdersCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function updateOrderStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const orderId = formData.get('orderId') as string;
  const status = formData.get('status') as string;
  if (!orderId || !status) return { error: 'Missing parameters.' };

  const collection = await getOrdersCollection();
  await collection.updateOne(
    { _id: new ObjectId(orderId) },
    { $set: { status, updatedAt: new Date() } },
  );
  redirect('/admin/orders');
}

export async function deleteOrderAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const orderId = formData.get('orderId') as string;
  if (!orderId) return { error: 'Order ID is required.' };

  const collection = await getOrdersCollection();
  await collection.deleteOne({ _id: new ObjectId(orderId) });
  redirect('/admin/orders');
}
