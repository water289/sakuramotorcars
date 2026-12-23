import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { orders as getOrdersCollection, users as getUsersCollection, cars as getCarsCollection } from '@/lib/db';
import { updateOrderStatusAction } from '@/lib/actions/orders';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export const metadata: Metadata = { title: 'Order Details' };

type OrderDoc = {
  _id: ObjectId;
  orderRef: string;
  type: string;
  status: string;
  userId: ObjectId;
  carId: ObjectId;
  unitId?: ObjectId | null;
  colour?: string;
  snapshot?: { carName?: string; make?: string; model?: string; unitPriceCents?: number };
  totals?: { subtotalCents?: number; vatCents?: number; totalCents?: number };
  statusHistory?: Array<{ status: string; by: string; at: Date }>;
  payments?: unknown[];
  notes?: { customer?: string; internal?: string };
  purchase?: { financing?: string; deliveryAddress?: string; preferredDeliveryDate?: Date };
  rental?: {
    startDate?: Date;
    endDate?: Date;
    days?: number;
    dailyRateCents?: number;
    discountPercent?: number;
    insuranceTier?: string;
    insuranceCents?: number;
    securityDepositCents?: number;
    pickupLocation?: string;
  };
  createdAt: Date;
  updatedAt: Date;
};

type UserDoc = { _id: ObjectId; name?: { first?: string; last?: string }; email?: string; phone?: string; country?: string };
type CarDoc = { _id: ObjectId; name?: string; make?: string; model?: string; slug?: string };

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isValidObjectId(id))) redirect('/admin/orders');

  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/orders');

  const orderCollection = await getOrdersCollection();
  const userCollection = await getUsersCollection();
  const carCollection = await getCarsCollection();

  const order = (await orderCollection.findOne({ _id: new ObjectId(id) })) as OrderDoc | null;
  if (!order) redirect('/admin/orders');

  const customer = (await userCollection.findOne({ _id: order.userId })) as UserDoc | null;
  const car = (await carCollection.findOne({ _id: order.carId })) as CarDoc | null;

  const statusOptions = ['pending', 'confirmed', 'paid', 'delivered', 'completed', 'cancelled', 'rejected'];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Orders</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Order {order.orderRef}</h1>
          </div>
          <Link href="/admin/orders" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to orders
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column - Order details */}
          <div className="lg:col-span-7">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] mb-8">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Order Summary</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Order Reference</dt>
                  <dd className="text-[#F0EEE9] text-sm font-mono">{order.orderRef}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Type</dt>
                  <dd className="text-[#F0EEE9] text-sm uppercase tracking-[0.15em]">{order.type}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Status</dt>
                  <dd className="text-[#F0EEE9] text-sm">
                    <form action={async (formData) => {
                      await updateOrderStatusAction(formData);
                    }} className="flex items-center gap-2">
                      <input name="orderId" type="hidden" value={order._id.toString()} />
                      <select
                        name="status"
                        defaultValue={order.status}
                        className={`text-[0.6rem] tracking-[0.2em] uppercase px-2 py-1 rounded-[1px] ${order.status === 'pending' ? 'bg-amber-500/10 text-amber-400' : 'bg-[#8A8FA0]/10 text-[#8A8FA0]'}`}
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
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Vehicle</dt>
                  <dd className="text-[#F0EEE9] text-sm">{car?.name ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Colour</dt>
                  <dd className="text-[#F0EEE9] text-sm">{order.colour ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Placed</dt>
                  <dd className="text-[#F0EEE9] text-sm">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Updated</dt>
                  <dd className="text-[#F0EEE9] text-sm">{new Date(order.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Pricing</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Subtotal</dt>
                  <dd className="text-[#F0EEE9] text-sm">{order.totals?.subtotalCents ? `€${(order.totals.subtotalCents / 100).toLocaleString('en-GB')}` : '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">VAT (20%)</dt>
                  <dd className="text-[#F0EEE9] text-sm">{order.totals?.vatCents ? `€${(order.totals.vatCents / 100).toLocaleString('en-GB')}` : '—'}</dd>
                </div>
                <div>
                  <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Total</dt>
                  <dd className="text-[#C9A96E] text-lg font-mono">{order.totals?.totalCents ? `€${(order.totals.totalCents / 100).toLocaleString('en-GB')}` : '—'}</dd>
                </div>
                {order.rental && (
                  <>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Daily Rate</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.rental.dailyRateCents ? `€${(order.rental.dailyRateCents / 100).toLocaleString('en-GB')}` : '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Duration</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.rental.days} day{order.rental.days !== 1 ? 's' : ''}</dd>
                    </div>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Discount</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.rental.discountPercent}%</dd>
                    </div>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Security Deposit</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.rental.securityDepositCents ? `€${(order.rental.securityDepositCents / 100).toLocaleString('en-GB')}` : '—'}</dd>
                    </div>
                  </>
                )}
                {order.purchase && (
                  <>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Financing</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.purchase.financing}</dd>
                    </div>
                    <div>
                      <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Delivery Address</dt>
                      <dd className="text-[#F0EEE9] text-sm">{order.purchase.deliveryAddress}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>
          </div>

          {/* Right column - Customer info */}
          <div className="lg:col-span-5">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] mb-8">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Customer</h2>
              <p className="text-[#F0EEE9] text-lg">{customer?.name?.first} {customer?.name?.last}</p>
              <p className="text-[#8A8FA0] text-sm mt-2">{customer?.email}</p>
              <p className="text-[#F0EEE9] text-sm mt-1">{customer?.phone ?? 'No phone'}</p>
              <p className="text-[#F0EEE9] text-sm">{customer?.country ?? 'No country'}</p>
            </div>

            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
                <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Status History</h2>
                <ul className="space-y-4">
                  {order.statusHistory.map((h, i) => (
                    <li key={i} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                      <p className="text-[#F0EEE9] text-sm">{h.status}</p>
                      <p className="text-[#8A8FA0] text-xs">{h.by} • {new Date(h.at).toLocaleDateString('en-GB')}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
