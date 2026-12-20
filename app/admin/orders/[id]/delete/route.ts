import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { orders as getOrdersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const collection = await getOrdersCollection();
  const { id } = await params;
  await collection.deleteOne({ _id: new ObjectId(id) });

  return NextResponse.json({ success: true });
}
