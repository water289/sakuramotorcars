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
  const formData = await _request.formData();
  const status = formData.get('status') as string;

  if (!status) {
    return NextResponse.json({ error: 'Missing status.' }, { status: 400 });
  }

  await collection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: new Date() } },
  );

  return NextResponse.redirect(new URL('/admin/orders', _request.url));
}
