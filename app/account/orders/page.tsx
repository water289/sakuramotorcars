import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { orders as getOrdersCollection, users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'My Orders' };

type OrderDoc = {
  _id: ObjectId;
  orderRef: string;
  type: string;
  status: string;
  carId: ObjectId;
  snapshot?: { carName?: string };
  totals?: { totalCents?: number; totalDollars?: number };
  createdAt: Date;
};

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/orders');

  const orderCollection = await getOrdersCollection();
  const userCollection = await getUsersCollection();

  const userDoc = (await userCollection.findOne({ _id: new ObjectId(user.id) }) as
    | { _id: ObjectId }
    | null);
  if (!userDoc) redirect('/login?next=/account/orders');

  const orders = (await orderCollection
    .find({ userId: userDoc._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()) as OrderDoc[];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Account / Orders</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">My Orders</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{orders.length} order{orders.length === 1 ? '' : 's'} on file.</p>
          </div>
          <Link href="/account" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to overview
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-[#111218] border border-white/5 p-12 text-center rounded-[1px]">
            <p className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-4">No orders yet</p>
            <p className="text-[#8A8FA0] text-sm mb-8">When you purchase or rent a car, it will appear here.</p>
            <Link href="/models" className="inline-block px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300">
              Browse the Collection
            </Link>
          </div>
        ) : (
          <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Order</th>
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Vehicle</th>
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Type</th>
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                    <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Total</th>
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id.toString()} className="border-b border-white/5 last:border-0">
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm font-mono">
                        <Link href={`/account/orders/${order._id.toString()}`} className="hover:text-[#E8789A] transition-colors duration-200">
                          {order.orderRef}
                        </Link>
                      </td>
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm">{order.snapshot?.carName ?? '—'}</td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-xs uppercase tracking-[0.15em]">{order.type}</td>
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm">{order.status}</td>
                      <td className="py-4 px-6 text-right text-[#F0EEE9] text-sm">
                        {order.totals?.totalDollars ?? order.totals?.totalCents ? `€${(order.totals?.totalDollars ?? (order.totals.totalCents! / 100)).toLocaleString('en-GB')}` : '—'}
                      </td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(order.createdAt).toLocaleDateString('en-GB')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
