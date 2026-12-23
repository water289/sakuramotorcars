import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Analytics' };

type CarDoc = { _id: ObjectId; name?: string; slug?: string; stats?: { views?: number } };

export default async function AdminAnalyticsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/analytics');

  const carCollection = await getCarsCollection();

  const carIds = await carCollection.distinct('_id');
  const cars = (await carCollection.find({ _id: { $in: carIds } }).toArray()) as unknown as CarDoc[];
  const carMap = new Map(cars.map((c) => [c._id.toString(), c]));

  const totalViews = cars.reduce((sum, c) => sum + (c.stats?.views || 0), 0);

  const topCars = [...cars]
    .sort((a, b) => (b.stats?.views || 0) - (a.stats?.views || 0))
    .slice(0, 10);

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
                  <span className="text-[#F0EEE9] text-sm">{t.name ?? '—'}</span>
                  <span className="text-[#C9A96E] text-sm">{t.stats?.views || 0}</span>
                </li>
              ))}
              {topCars.length === 0 && <li className="text-[#8A8FA0] text-sm">No view data yet.</li>}
            </ul>
          </div>

          <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
            <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">All Cars</h2>
            <ul className="space-y-3">
              {cars.map((c) => (
                <li key={c._id.toString()} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0">
                  <span className="text-[#F0EEE9] text-sm">{c.name ?? '—'}</span>
                  <span className="text-[#C9A96E] text-sm">{c.stats?.views || 0} views</span>
                </li>
              ))}
              {cars.length === 0 && <li className="text-[#8A8FA0] text-sm">No cars yet.</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
