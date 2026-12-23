'use server';

import { users as getUsersCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole, getCurrentUser } from '@/lib/auth';
import { logAudit } from '@/lib/actions/audit';
import { ObjectId } from 'mongodb';
import { z } from 'zod';

const profileSchema = z.object({
  userId: z.string().optional(),
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
  phone: z.string().optional(),
  country: z.string().min(1, 'Country is required.'),
});

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return { error: 'Unauthorized' };

  const raw = Object.fromEntries(formData.entries());
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;
  const collection = await getUsersCollection();

  await collection.updateOne(
    { _id: new ObjectId(user.id) },
    {
      $set: {
        'name.first': data.firstName,
        'name.last': data.lastName,
        phone: data.phone || '',
        country: data.country,
        updatedAt: new Date(),
      },
    },
  );

  return { success: true };
}

export async function updateCustomerAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return { error: 'Unauthorized' };

  const raw = Object.fromEntries(formData.entries());
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const data = parsed.data;
  const customerId = data.userId;
  if (!customerId) return { error: 'Customer ID is required.' };
  const collection = await getUsersCollection();

  await collection.updateOne(
    { _id: new ObjectId(customerId) },
    {
      $set: {
        'name.first': data.firstName,
        'name.last': data.lastName,
        phone: data.phone || '',
        country: data.country,
        updatedAt: new Date(),
      },
    },
  );

  await logAudit('UPDATE_CUSTOMER', 'users', { entityId: customerId, name: `${data.firstName} ${data.lastName}` }, user.id);
  redirect('/admin/customers');
}

export async function toggleCustomerBlockAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const customerId = formData.get('customerId') as string;
  const blocked = formData.get('blocked') === 'true';
  if (!customerId) return;

  const collection = await getUsersCollection();
  await collection.updateOne(
    { _id: new ObjectId(customerId) },
    { $set: { status: blocked ? 'blocked' : 'active', updatedAt: new Date() } },
  );
  await logAudit('TOGGLE_CUSTOMER_BLOCK', 'users', { entityId: customerId, status: blocked ? 'blocked' : 'active' }, user.id);
  return;
}

export async function deleteCustomerAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const customerId = formData.get('customerId') as string;
  if (!customerId) return;

  const collection = await getUsersCollection();
  const customer = await collection.findOne({ _id: new ObjectId(customerId) });
  if (!customer) return;

  // Block instead of hard delete — never destroy customer records
  await collection.updateOne(
    { _id: new ObjectId(customerId) },
    { $set: { status: 'blocked', updatedAt: new Date() } },
  );
  await logAudit('BLOCK_CUSTOMER', 'users', { entityId: customerId, note: 'Blocked instead of hard delete' }, user.id);
  redirect('/admin/customers');
}
