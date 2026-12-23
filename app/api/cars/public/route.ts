import { NextResponse } from 'next/server';
import { cars as getCarsCollection } from '@/lib/db';

export async function GET() {
  try {
    const collection = await getCarsCollection();
    const cars = await collection
      .find({ status: 'published' }, { projection: { name: 1, slug: 1 } })
      .sort({ 'pricing.purchaseCents': 1 })
      .toArray();
    return NextResponse.json({
      cars: cars.map((c: any) => ({ name: c.name, slug: c.slug })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch cars' }, { status: 500 });
  }
}
