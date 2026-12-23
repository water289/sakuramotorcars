import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { orders as getOrdersCollection, users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';
import { cancelOrderAction } from '@/lib/actions/orders';

export const metadata: Metadata = { title: 'Order Details' };

type OrderDoc = {
  _id: ObjectId;
  orderRef: string;
  type: string;
  status: string;
  userId: ObjectId;
  carId: ObjectId;
  snapshot?: { carName?: string; make?: string; model?: string; unitPriceCents?: number };
  totals?: { subtotalCents?: number; vatCents?: number; totalCents?: number };
  createdAt: Date;
  updatedAt: Date;
};

export default async function AccountOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isValidObjectId(id))) redirect('/account/orders');

  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/orders');

  const orderCollection = await getOrdersCollection();
  const userCollection = await getUsersCollection();

  const userDoc = (await userCollection.findOne({ _id: new ObjectId(user.id) })) as { _id: ObjectId } | null;
  if (!userDoc) redirect('/login?next=/account/orders');

  const order = (await orderCollection.findOne({ _id: new ObjectId(id), userId: userDoc._id })) as OrderDoc | null;
  if (!order) redirect('/account/orders');

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Account / Orders</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Order {order.orderRef}</h1>
          </div>
          <Link href="/account/orders" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to orders
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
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
              <dd className="text-[#F0EEE9] text-sm">{order.status}</dd>
            </div>
            <div>
              <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Vehicle</dt>
              <dd className="text-[#F0EEE9] text-sm">{order.snapshot?.carName ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Placed</dt>
              <dd className="text-[#F0EEE9] text-sm">{new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd>
            </div>
          </dl>
        </div>

        <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] mt-8">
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
          </dl>
        </div>

        {order.status === 'pending' && (
          <div className="bg-[#111218] border border-[#E8789A]/20 p-8 rounded-[1px] mt-8">
            <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-4">Cancel Order</h2>
            <p className="text-[#8A8FA0] text-sm mb-6">
              This order is still pending. You may cancel it before it is confirmed.
            </p>
            <form action={async (formData) => { await cancelOrderAction(formData); }}>
              <input name="orderId" type="hidden" value={order._id.toString()} />
              <button
                type="submit"
                className="px-8 py-3 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300"
              >
                Cancel Order
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
