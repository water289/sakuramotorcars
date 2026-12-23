import { NextResponse } from 'next/server';
import { orders as getOrdersCollection, users as getUsersCollection, cars as getCarsCollection } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';

const VAT_RATE = 0.2;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { carId, type = 'PURCHASE', color, startDate, endDate } = body;

    if (!carId) return NextResponse.json({ error: 'Car ID required' }, { status: 400 });

    const userDoc = await (await getUsersCollection()).findOne({ _id: new ObjectId(user.id) });
    if (!userDoc) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const carCollection = await getCarsCollection();
    let car = null;
    try {
      car = await carCollection.findOne({ _id: new ObjectId(carId) });
    } catch {}
    if (!car) {
      car = await carCollection.findOne({ slug: carId });
    }
    if (!car) return NextResponse.json({ error: 'Car not found' }, { status: 404 });
    const resolvedCarId = car._id;

    const pricing = car.pricing || {};
    const purchaseDollars = pricing.purchaseDollars ?? (pricing.purchaseCents ?? 0) / 100;
    const rentPerDayDollars = pricing.rentPerDayDollars ?? (pricing.rentPerDayCents ?? 0) / 100;

    let subtotal = 0;
    let rentalInfo: { startDate?: Date; endDate?: Date; days?: number } | null = null;

    if (type === 'RENTAL' && startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const days = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) || 1;
      subtotal = rentPerDayDollars * days;
      rentalInfo = { startDate: s, endDate: e, days };
    } else {
      subtotal = purchaseDollars;
    }

    const vatCents = Math.round(subtotal * VAT_RATE * 100);
    const subtotalCents = Math.round(subtotal * 100);
    const totalCents = subtotalCents + vatCents;

    const orderRef = `SMC-${Date.now().toString().slice(-4)}-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderCollection = await getOrdersCollection();
    const result = await orderCollection.insertOne({
      orderRef,
      type,
      userId: userDoc._id,
      carId: resolvedCarId,
      color: color || '',
      status: 'pending',
      totals: {
        subtotalCents,
        vatCents,
        totalCents,
        totalDollars: totalCents / 100,
      },
      rental: rentalInfo ? { startDate: rentalInfo.startDate, endDate: rentalInfo.endDate } : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      orderId: result.insertedId.toString(),
      orderRef,
      totalDollars: totalCents / 100,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to create order.' }, { status: 500 });
  }
}
