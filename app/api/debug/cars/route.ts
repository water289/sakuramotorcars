import { NextResponse } from 'next/server';
import { cars as getCarsCollection } from '@/lib/db';

export async function GET() {
  try {
    const collection = await getCarsCollection();
    const cars = await collection.find({}, { projection: { _id: 1, name: 1, slug: 1 } }).limit(20).toArray();
    return NextResponse.json({ cars: cars.map((c: any) => ({ id: c._id.toString(), name: c.name, slug: c.slug })) });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch cars' }, { status: 500 });
  }
}
