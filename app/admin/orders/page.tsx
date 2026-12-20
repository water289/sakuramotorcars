import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { orders as getOrdersCollection, users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { updateOrderStatusAction, deleteOrderAction } from '@/lib/actions/orders';
import { ArrowRight, Delete } from 'lucide-react';

export const metadata: Metadata = { title: 'Manage Orders' };

type OrderDoc = {
  _id: ObjectId;
  orderRef: string;
  type: string;
  status: string;
  userId: ObjectId;
  carId: ObjectId;
  snapshot?: { carName?: string };
  totals?: { totalCents?: number };
  createdAt: Date;
};

type UserDoc = { _id: ObjectId; name?: { first?: string; last?: string }; email?: string };

const statusOptions = ['pending', 'confirmed', 'paid', 'delivered', 'completed', 'cancelled', 'rejected'];

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-400',
  confirmed: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
  paid: 'bg-[#C9A96E]/10 text-[#C9A96E]',
  delivered: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
  completed: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
  cancelled: 'bg-[#E8789A]/10 text-[#E8789A]',
  rejected: 'bg-[#E8789A]/10 text-[#E8789A]',
};

export default async function AdminOrdersPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/orders');

  const orderCollection = await getOrdersCollection();
  const userCollection = await getUsersCollection();

  const orderDocs = (await orderCollection.find({}).sort({ createdAt: -1 }).limit(200).toArray()) as OrderDoc[];
  const userIds = [...new Set(orderDocs.map((o) => o.userId.toString()))];
  const users = await userCollection.find({ _id: { $in: userIds.map((id) => new ObjectId(id)) } }).toArray() as UserDoc[];
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Orders</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Order Management</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{orderDocs.length} recent orders (latest 200).</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Order</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Customer</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Vehicle</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Type</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Total</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Placed</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orderDocs.map((order) => {
                  const customer = userMap.get(order.userId.toString());
                  const name = customer ? `${customer.name?.first ?? ''} ${customer.name?.last ?? ''}`.trim() : 'Unknown';
                  const email = customer?.email ?? '—';
                  return (
                    <tr key={order._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                      <td className="py-4 px-6">
                        <Link href={`/admin/orders/${order._id.toString()}`} className="text-[#F0EEE9] text-sm font-mono hover:text-[#E8789A] transition-colors duration-200">
                          {order.orderRef}
                        </Link>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-[#F0EEE9] text-sm">{name}</p>
                        <p className="text-[#8A8FA0] text-xs">{email}</p>
                      </td>
                      <td className="py-4 px-6 text-[#F0EEE9] text-sm">{order.snapshot?.carName ?? '—'}</td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-xs uppercase tracking-[0.15em]">{order.type}</td>
                      <td className="py-4 px-6">
                        <form action={async (formData) => {
                          await updateOrderStatusAction(formData);
                        }} className="flex items-center gap-2">
                          <input name="orderId" type="hidden" value={order._id.toString()} />
                          <select
                            name="status"
                            defaultValue={order.status}
                            className={`text-[0.6rem] tracking-[0.2em] uppercase px-2 py-1 rounded-[1px] ${statusStyles[order.status] ?? 'bg-[#8A8FA0]/10 text-[#8A8FA0]'}`}
                          >
                            {statusOptions.map((s) => (
                              <option key={s} value={s} selected={order.status === s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button type="submit" className="p-1 text-[#E8789A] hover:text-[#F0EEE9] transition-colors duration-200">
                            Save
                          </button>
                        </form>
                      </td>
                      <td className="py-4 px-6 text-right text-[#F0EEE9] text-sm">
                        {order.totals?.totalCents ? `€${(order.totals.totalCents / 100).toLocaleString('en-GB')}` : '—'}
                      </td>
                      <td className="py-4 px-6 text-[#8A8FA0] text-sm">
                        {new Date(order.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <form action={async (formData) => {
                          await deleteOrderAction(formData);
                        }}>
                          <input name="orderId" type="hidden" value={order._id.toString()} />
                          <button
                            type="submit"
                            className="p-2 text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
                            title="Delete"
                            onClick={() => window.confirm(`Delete order ${order.orderRef}? This cannot be undone.`)}
                          >
                            <Delete size={16} />
                          </button>
                        </form>
                        <Link
                          href={`/admin/orders/${order._id.toString()}`}
                          className="ml-2 p-2 text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
                          title="View details"
                        >
                          <ArrowRight size={16} />
                        </Link>
                      </td>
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
