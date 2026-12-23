'use server';

import { orders as getOrdersCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole, getCurrentUser } from '@/lib/auth';
import { logAudit } from '@/lib/actions/audit';
import { ObjectId } from 'mongodb';

export async function cancelOrderAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  const orderId = formData.get('orderId') as string;
  if (!orderId) return { error: 'Missing orderId.' };

  const collection = await getOrdersCollection();
  const order = await collection.findOne({ _id: new ObjectId(orderId), userId: new ObjectId(user.id) });
  if (!order) return { error: 'Order not found.' };
  if (order.status !== 'pending') return { error: 'Only pending orders can be cancelled.' };

  await collection.updateOne(
    { _id: new ObjectId(orderId) },
    {
      $set: { status: 'cancelled', updatedAt: new Date() },
      $push: {
        statusHistory: { status: 'cancelled', by: user.id, at: new Date(), note: 'Cancelled by customer' },
      },
    } as never,
  );
  await logAudit('CANCEL_ORDER_CUSTOMER', 'orders', { entityId: orderId }, user.id);
  return { success: true };
}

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
  await logAudit('UPDATE_ORDER_STATUS', 'orders', { entityId: orderId, status }, user.id);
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
  await logAudit('CANCEL_ORDER', 'orders', { entityId: orderId, note: 'Cancelled by admin' }, user.id);
  redirect('/admin/orders');
}
