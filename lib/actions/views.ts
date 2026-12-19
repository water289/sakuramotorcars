'use server';

import { cookies } from 'next/headers';
import { carViews as getCarViewsCollection, carDailyStats as getCarDailyStatsCollection, cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

const SESSION_ID_COOKIE = 'sakura_session_id';

export async function trackCarView(carId: string): Promise<void> {
  try {
    const cookieStore = await cookies();
    let sessionId = cookieStore.get(SESSION_ID_COOKIE)?.value;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      cookieStore.set(SESSION_ID_COOKIE, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    const today = new Date().toISOString().split('T')[0];

    const carViewsCollection = await getCarViewsCollection();

    // Dedup: only count one view per (car, session, day)
    const existing = await carViewsCollection.findOne({ carId: new ObjectId(carId), sessionId, day: today });
    if (existing) return;

    await carViewsCollection.insertOne({
      carId: new ObjectId(carId),
      sessionId,
      day: today,
      viewedAt: new Date(),
    });

    // Increment daily stats
    const dailyStatsCollection = await getCarDailyStatsCollection();
    await dailyStatsCollection.updateOne(
      { carId: new ObjectId(carId), date: today },
      {
        $set: { carId: new ObjectId(carId), date: today },
        $inc: { views: 1, uniqueViews: 1 },
      },
      { upsert: true },
    );

    // Increment car stats
    const carsCollection = await getCarsCollection();
    await carsCollection.updateOne({ _id: new ObjectId(carId) }, { $inc: { 'stats.views': 1 } });
  } catch {
    // Silently ignore tracking errors — must never slow the page
  }
}
