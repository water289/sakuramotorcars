import { NextResponse } from 'next/server';
import { reviews as getReviewsCollection, cars as getCarsCollection, orders as getOrdersCollection } from '@/lib/db';
import { z } from 'zod';
import { sanitizeInput } from '@/lib/security';
import { getCurrentUser } from '@/lib/auth';
import { ObjectId } from 'mongodb';

const schema = z.object({
  carId: z.string().min(1, 'Car ID required'),
  rating: z.number().min(1, 'Rating required').max(5, 'Max 5'),
  comment: z.string().max(1000, 'Max 1000 chars').optional(),
  orderId: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Please sign in to leave a review' }, { status: 401 });

    const rawBody = await request.json();
    const body = (await sanitizeInput(rawBody)) as Record<string, unknown>;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const carCollection = await getCarsCollection();
    let car = null;
    try {
      car = await carCollection.findOne({ _id: new ObjectId(parsed.data.carId) });
    } catch {}
    if (!car) {
      car = await carCollection.findOne({ slug: parsed.data.carId });
    }
    if (!car) return NextResponse.json({ error: 'Car not found' }, { status: 404 });
    const resolvedCarId = car._id;

    // Verify the user actually purchased/rented this car via an order
    if (parsed.data.orderId) {
      const orders = await getOrdersCollection();
      const order = await orders.findOne({ _id: new ObjectId(parsed.data.orderId), userId: new ObjectId(user.id) });
      if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      if (order.carId.toString() !== parsed.data.carId && order.carId.toString() !== resolvedCarId.toString()) {
        return NextResponse.json({ error: 'Order does not match this car' }, { status: 400 });
      }
    }

    const reviewCollection = await getReviewsCollection();
    await reviewCollection.insertOne({
      userId: new ObjectId(user.id),
      carId: resolvedCarId,
      orderId: parsed.data.orderId ? new ObjectId(parsed.data.orderId) : undefined,
      rating: parsed.data.rating,
      comment: parsed.data.comment ?? '',
      status: 'pending',
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to submit review.' }, { status: 500 });
  }
}
