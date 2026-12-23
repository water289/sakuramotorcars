import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { subscribers as getSubscribersCollection } from '@/lib/db';
import { unsubscribeSubscriberAction } from '@/lib/actions/requests';

export const metadata: Metadata = { title: 'Subscribers' };

type SubscriberDoc = {
  _id: string;
  email: string;
  subscribedAt?: Date;
  createdAt?: Date;
};

export default async function AdminSubscribersPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/subscribers');

  const collection = await getSubscribersCollection();
  let docs: SubscriberDoc[] = [];
  try {
    docs = (await collection.find({}).sort({ createdAt: -1 }).limit(500).toArray()) as unknown as SubscriberDoc[];
  } catch {
    docs = [];
  }

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Requests</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Subscribers</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{docs.length} newsletter subscribers.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Email</th>
                    <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Subscribed</th>
                    <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Action</th>
                  </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{doc.email}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(doc.createdAt ?? doc.subscribedAt ?? new Date()).toLocaleDateString('en-GB')}</td>
                    <td className="py-4 px-6 text-right">
                      <form action={async (formData) => { await unsubscribeSubscriberAction(formData); }} className="inline">
                        <input name="id" type="hidden" value={doc._id.toString()} />
                        <button type="submit" className="text-xs text-[#E8789A] hover:text-[#F2A5BF] transition-colors">
                          Remove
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
