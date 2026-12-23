import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { users as getUsersCollection, orders as getOrdersCollection } from '@/lib/db';
import { updateCustomerAction } from '@/lib/actions/users';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export const metadata: Metadata = { title: 'Customer Details' };

type UserDoc = {
  _id: ObjectId;
  email?: string;
  name?: { first?: string; last?: string };
  role?: string;
  status?: string;
  country?: string;
  loyaltyTier?: string;
  phone?: string;
  createdAt?: Date;
  addresses?: Array<{ label?: string; line1?: string; city?: string; postalCode?: string; country?: string }>;
};

type OrderDoc = {
  _id: ObjectId;
  orderRef: string;
  type: string;
  status: string;
  snapshot?: { carName?: string };
  totals?: { totalCents?: number };
  createdAt: Date;
};

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isValidObjectId(id))) redirect('/admin/customers');

  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/customers');

  const userCollection = await getUsersCollection();
  const orderCollection = await getOrdersCollection();

  const doc = (await userCollection.findOne({ _id: new ObjectId(id) })) as UserDoc | null;
  if (!doc) redirect('/admin/customers');

  const orders = (await orderCollection
    .find({ userId: doc._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()) as OrderDoc[];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Customers</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Customer Details</h1>
          </div>
          <Link href="/admin/customers" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to customers
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left - Profile */}
          <div className="lg:col-span-7">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] mb-8">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Profile</h2>
              <form action={async (formData) => {
                await updateCustomerAction(formData);
              }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input name="userId" type="hidden" value={doc._id.toString()} />
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">First Name</label>
                  <input
                    name="firstName"
                    defaultValue={doc.name?.first}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Last Name</label>
                  <input
                    name="lastName"
                    defaultValue={doc.name?.last}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Email</label>
                  <input
                    name="email"
                    type="email"
                    defaultValue={doc.email}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Phone</label>
                  <input
                    name="phone"
                    defaultValue={doc.phone}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Country</label>
                  <input
                    name="country"
                    defaultValue={doc.country}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="md:col-span-2 flex justify-end pt-4">
                  <button
                    type="submit"
                    className="px-8 py-3 text-xs tracking-[0.2em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Account</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Role</dt>
                  <dd className="text-[#F0EEE9] text-sm uppercase tracking-[0.15em]">{doc.role}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Status</dt>
                  <dd className="text-[#F0EEE9] text-sm">{doc.status}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Loyalty Tier</dt>
                  <dd className="text-[#C9A96E] text-sm">{doc.loyaltyTier ?? 'none'}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Joined</dt>
                  <dd className="text-[#F0EEE9] text-sm">{doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('en-GB') : '—'}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right - Orders */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Orders</h2>
              {orders.length === 0 ? (
                <p className="text-[#8A8FA0] text-sm">No orders on file.</p>
              ) : (
                <ul className="space-y-4">
                  {orders.map((o) => (
                    <li key={o._id.toString()} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                      <p className="text-[#F0EEE9] text-sm font-mono">{o.orderRef}</p>
                      <p className="text-[#8A8FA0] text-xs">{o.type} • {o.status}</p>
                      <p className="text-[#F0EEE9] text-sm">{o.snapshot?.carName ?? '—'}</p>
                      <p className="text-[#C9A96E] text-sm mt-1">{o.totals?.totalCents ? `€${(o.totals.totalCents / 100).toLocaleString('en-GB')}` : '—'}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
