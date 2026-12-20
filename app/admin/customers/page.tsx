import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { orders as getOrdersCollection, users as getUsersCollection } from '@/lib/db';
import type { ObjectId } from 'mongodb';
import { toggleCustomerBlockAction, deleteCustomerAction } from '@/lib/actions/users';
import { Edit2, Delete } from 'lucide-react';

export const metadata: Metadata = { title: 'Manage Customers' };

type UserDoc = {
  _id: ObjectId;
  email?: string;
  name?: { first?: string; last?: string };
  role?: string;
  status?: string;
  country?: string;
  loyaltyTier?: string;
  createdAt?: Date;
  isDemo?: boolean;
};

type OrderCountDoc = { _id: ObjectId; count: number };

export default async function AdminCustomersPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/customers');

  const userCollection = await getUsersCollection();
  const orderCollection = await getOrdersCollection();

  const userDocs = (await userCollection.find({}).sort({ createdAt: -1 }).limit(200).toArray()) as UserDoc[];

  const orderCounts = await orderCollection
    .aggregate([
      { $group: { _id: '$userId', count: { $sum: 1 } } },
      { $limit: 500 },
    ])
    .toArray() as OrderCountDoc[];
  const countMap = new Map(orderCounts.map((c) => [c._id.toString(), c.count]));

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Customers</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Customer Admin</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{userDocs.length} recent accounts (latest 200).</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Customer</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Role</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Country</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Tier</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Orders</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Joined</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {userDocs.map((u) => (
                  <tr key={u._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6">
                      <Link href={`/admin/customers/${u._id.toString()}`} className="text-[#F0EEE9] text-sm hover:text-[#E8789A] transition-colors duration-200">
                        {u.name?.first} {u.name?.last}
                      </Link>
                      <p className="text-[#8A8FA0] text-xs">{u.email}</p>
                    </td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-xs uppercase tracking-[0.15em]">{u.role}</td>
                    <td className="py-4 px-6">
                      <form action={async (formData) => {
                        await toggleCustomerBlockAction(formData);
                      }} className="inline">
                        <input name="customerId" type="hidden" value={u._id.toString()} />
                        <select
                          name="blocked"
                          defaultValue={u.status === 'blocked' ? 'true' : 'false'}
                          className="text-[0.6rem] tracking-[0.2em] uppercase px-2 py-1 rounded-[1px] bg-[#1C1E26]/50 text-[#F0EEE9] border border-white/10"
                        >
                          <option value="false">Active</option>
                          <option value="true">Blocked</option>
                        </select>
                        <button type="submit" className="ml-2 p-1 text-[#E8789A] hover:text-[#F0EEE9] transition-colors duration-200">
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{u.country ?? '—'}</td>
                    <td className="py-4 px-6 text-[#C9A96E] text-sm">{u.loyaltyTier ?? 'none'}</td>
                    <td className="py-4 px-6 text-right text-[#8A8FA0] text-sm">{countMap.get(u._id.toString()) ?? 0}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/admin/customers/${u._id.toString()}`}
                        className="p-2 text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </Link>
                      <form action={async (formData) => {
                        await deleteCustomerAction(formData);
                      }}>
                        <input name="customerId" type="hidden" value={u._id.toString()} />
                        <button
                          type="submit"
                          className="ml-2 p-2 text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
                          title="Delete"
                          onClick={() => window.confirm(`Delete customer ${u.name?.first} ${u.name?.last}? This cannot be undone.`)}
                        >
                          <Delete size={16} />
                        </button>
                      </form>
                    </td>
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
