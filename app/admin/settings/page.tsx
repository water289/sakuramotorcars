import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { settings as getSettingsCollection } from '@/lib/db';

export const metadata: Metadata = { title: 'Settings' };

type SettingsDoc = {
  _id: string;
  key?: string;
  value?: unknown;
  vatRate?: number;
  depositAmountCents?: number;
  tiers?: unknown[];
  securityDepositCents?: number;
  maxRentalDays?: number;
  updatedAt?: Date;
};

export default async function AdminSettingsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/settings');

  const collection = await getSettingsCollection();
  const docs = (await collection.find({}).toArray()) as unknown as SettingsDoc[];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Configuration</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Settings</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{docs.length} settings documents.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="space-y-6">
          {docs.map((doc) => (
            <div key={doc._id.toString()} className="bg-[#111218] border border-white/5 rounded-[1px] p-6">
              <pre className="text-[#F0EEE9] text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                {JSON.stringify(doc, null, 2)}
              </pre>
            </div>
          ))}
          {docs.length === 0 && (
            <div className="bg-[#111218] border border-white/5 rounded-[1px] p-12 text-center">
              <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm">No settings documents found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
