import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { carViews as getCarViewsCollection, carDailyStats as getCarDailyStatsCollection, cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Analytics' };

type CarDoc = { _id: ObjectId; name?: string; slug?: string };

export default async function AdminAnalyticsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/analytics');

  const viewsCollection = await getCarViewsCollection();
  const statsCollection = await getCarDailyStatsCollection();
  const carCollection = await getCarsCollection();

  const carIds = await carCollection.distinct('_id');
  const cars = (await carCollection.find({ _id: { $in: carIds } }).toArray()) as unknown as CarDoc[];
  const carMap = new Map(cars.map((c) => [c._id.toString(), c]));

  const totalViews = await viewsCollection.countDocuments({});
  const recentViews = (await viewsCollection.find({}).sort({ viewedAt: -1 }).limit(20).toArray()) as unknown as Array<{
    _id: ObjectId;
    carId: ObjectId;
    viewedAt: Date;
    sessionId?: string;
  }>;

  const dailyStats = (await statsCollection.find({}).sort({ date: -1 }).limit(30).toArray()) as unknown as Array<{
    _id: ObjectId;
    carId?: ObjectId;
    date?: Date;
    views?: number;
  }>;

  const topCars = (await viewsCollection.aggregate([
    { $group: { _id: '$carId', views: { $sum: 1 } } },
    { $sort: { views: -1 } },
    { $limit: 10 },
  ]).toArray()) as unknown as Array<{ _id: ObjectId; views: number }>;

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Analytics</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Analytics</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{totalViews} total car views tracked.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
            <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">Top Cars by Views</h2>
            <ul className="space-y-3">
              {topCars.map((t) => (
                <li key={t._id.toString()} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0">
                  <span className="text-[#F0EEE9] text-sm">{carMap.get(t._id.toString())?.name ?? '—'}</span>
                  <span className="text-[#C9A96E] text-sm">{t.views}</span>
                </li>
              ))}
              {topCars.length === 0 && <li className="text-[#8A8FA0] text-sm">No view data yet.</li>}
            </ul>
          </div>

          <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
            <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">Daily Stats (last 30)</h2>
            <ul className="space-y-3">
              {dailyStats.map((s) => (
                <li key={s._id.toString()} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0">
                  <span className="text-[#8A8FA0] text-sm">
                    {s.date ? new Date(s.date).toLocaleDateString('en-GB') : '—'}
                    {s.carId ? ` — ${carMap.get(s.carId.toString())?.name ?? ''}` : ''}
                  </span>
                  <span className="text-[#F0EEE9] text-sm">{s.views ?? 0} views</span>
                </li>
              ))}
              {dailyStats.length === 0 && <li className="text-[#8A8FA0] text-sm">No daily stats yet.</li>}
            </ul>
          </div>
        </div>

        <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] mt-8">
          <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">Recent Views</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Car</th>
                  <th className="text-left py-3 px-4 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">When</th>
                  <th className="text-left py-3 px-4 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Session</th>
                </tr>
              </thead>
              <tbody>
                {recentViews.map((v) => (
                  <tr key={v._id.toString()} className="border-b border-white/5 last:border-0">
                    <td className="py-3 px-4 text-[#F0EEE9] text-sm">{carMap.get(v.carId.toString())?.name ?? '—'}</td>
                    <td className="py-3 px-4 text-[#8A8FA0] text-sm">{new Date(v.viewedAt).toLocaleString('en-GB')}</td>
                    <td className="py-3 px-4 text-[#8A8FA0] text-xs font-mono">{v.sessionId ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
