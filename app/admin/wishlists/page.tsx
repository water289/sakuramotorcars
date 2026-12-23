import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { wishlists as getWishlistsCollection, cars as getCarsCollection, users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Wishlists' };

type WishlistDoc = { _id: ObjectId; userId: ObjectId; carId: ObjectId; addedAt: Date };
type CarDoc = { _id: ObjectId; name?: string; make?: string; slug?: string };
type UserDoc = { _id: ObjectId; email?: string; name?: { first?: string; last?: string } };

export default async function AdminWishlistsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/wishlists');

  const wishlistCollection = await getWishlistsCollection();
  const carCollection = await getCarsCollection();
  const userCollection = await getUsersCollection();

  const items = (await wishlistCollection.find({}).sort({ addedAt: -1 }).limit(300).toArray()) as unknown as WishlistDoc[];
  const userIds = [...new Set(items.map((i) => i.userId.toString()))];
  const carIds = [...new Set(items.map((i) => i.carId.toString()))];
  const users = await userCollection.find({ _id: { $in: userIds.map((id) => new ObjectId(id)) } }).toArray() as unknown as UserDoc[];
  const cars = await carCollection.find({ _id: { $in: carIds.map((id) => new ObjectId(id)) } }).toArray() as unknown as CarDoc[];
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));
  const carMap = new Map(cars.map((c) => [c._id.toString(), c]));

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Engagement</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Wishlists</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{items.length} wishlist entries across {new Set(items.map((i) => i.userId.toString())).size} customers.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Customer</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Car</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Added</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const customer = userMap.get(item.userId.toString());
                  const car = carMap.get(item.carId.toString());
                  return (
                    <tr key={item._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                      <td className="py-4 px-6">
                        <p className="text-[#F0EEE9] text-sm">{customer?.name?.first} {customer?.name?.last}</p>
                        <p className="text-[#8A8FA0] text-xs">{customer?.email}</p>
                      </td>
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm">{car?.name ?? '—'}</td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(item.addedAt).toLocaleDateString('en-GB')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
