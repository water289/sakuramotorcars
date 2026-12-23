'use server';

import { testDrives as getTestDrivesCollection, commissions as getCommissionsCollection, contactMessages as getContactMessagesCollection, reviews as getReviewsCollection, settings as getSettingsCollection, users as getUsersCollection, subscribers as getSubscribersCollection } from '@/lib/db';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { ObjectId } from 'mongodb';
import { logAudit } from '@/lib/actions/audit';

export async function updateTestDriveStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const id = formData.get('id') as string;
  const status = formData.get('status') as string;
  if (!id || !status) return;

  const collection = await getTestDrivesCollection();
  await collection.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });
  await logAudit('UPDATE_TEST_DRIVE', 'testDrives', { entityId: id, status }, user.id);
  redirect('/admin/test-drives');
}

export async function updateCommissionStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const id = formData.get('id') as string;
  const status = formData.get('status') as string;
  if (!id || !status) return;

  const collection = await getCommissionsCollection();
  await collection.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });
  await logAudit('UPDATE_COMMISSION', 'commissions', { entityId: id, status }, user.id);
  redirect('/admin/commissions');
}

export async function updateContactStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const id = formData.get('id') as string;
  const status = formData.get('status') as string;
  if (!id || !status) return;

  const collection = await getContactMessagesCollection();
  await collection.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });
  await logAudit('UPDATE_CONTACT', 'contactMessages', { entityId: id, status }, user.id);
  redirect('/admin/messages');
}

export async function updateReviewStatusAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const id = formData.get('id') as string;
  const status = formData.get('status') as string;
  if (!id || !status) return;

  const collection = await getReviewsCollection();
  await collection.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } });
  await logAudit('UPDATE_REVIEW', 'reviews', { entityId: id, status }, user.id);
  redirect('/admin/reviews');
}

export async function updateSettingsAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const vatRate = Number(formData.get('vatRate') || 0.2);
  const depositCents = Number(formData.get('depositCents') || 0);
  const maxDays = Number(formData.get('maxDays') || 30);

  const collection = await getSettingsCollection();
  const existing = await collection.findOne({});
  const update: Record<string, unknown> = {
    $set: {
      vatRate,
      depositAmountCents: depositCents,
      maxRentalDays: maxDays,
      updatedAt: new Date(),
    },
  };
  if (existing) {
    await collection.updateOne({ _id: existing._id }, update);
  } else {
    await collection.insertOne({ vatRate, depositAmountCents: depositCents, maxRentalDays: maxDays, updatedAt: new Date() });
  }
  await logAudit('UPDATE_SETTINGS', 'settings', { vatRate, depositCents, maxDays }, user.id);
  redirect('/admin/settings');
}

export async function updateCustomerTierAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const customerId = formData.get('customerId') as string;
  const tier = formData.get('tier') as string;
  if (!customerId || !tier) return;

  const collection = await getUsersCollection();
  await collection.updateOne({ _id: new ObjectId(customerId) }, { $set: { loyaltyTier: tier, updatedAt: new Date() } });
  await logAudit('UPDATE_CUSTOMER_TIER', 'users', { entityId: customerId, tier }, user.id);
  redirect('/admin/customers');
}

export async function unsubscribeSubscriberAction(formData: FormData) {
  const user = await requireRole(['admin']);
  if (!user) return;

  const id = formData.get('id') as string;
  if (!id) return;

  const collection = await getSubscribersCollection();
  await collection.deleteOne({ _id: new ObjectId(id) });
  await logAudit('UNSUBSCRIBE', 'subscribers', { entityId: id }, user.id);
  redirect('/admin/subscribers');
}
