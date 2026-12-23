import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!(await isValidObjectId(id))) {
    return NextResponse.json({ error: 'Invalid customer ID.' }, { status: 400 });
  }

  const collection = await getUsersCollection();

  const customer = await collection.findOne({ _id: new ObjectId(id) });
  if (!customer) {
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  }

  // Block instead of hard delete — never destroy customer records
  await collection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: 'blocked', updatedAt: new Date() } },
  );

  return NextResponse.json({ success: true, action: 'blocked' });
}
