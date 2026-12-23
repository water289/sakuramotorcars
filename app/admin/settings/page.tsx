import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { settings as getSettingsCollection } from '@/lib/db';
import { updateSettingsAction } from '@/lib/actions/requests';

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
  const docs = (await collection.find({}).limit(1).toArray()) as unknown as SettingsDoc[];

  const doc = docs[0] ?? { vatRate: 0.2, depositAmountCents: 500000, maxRentalDays: 30 };

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Configuration</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Settings</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Global pricing and rental configuration.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <form action={async (formData) => { await updateSettingsAction(formData); }} className="max-w-2xl bg-[#111218] border border-white/5 p-8 rounded-[1px] space-y-6">
          <div className="space-y-3">
            <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">VAT Rate (e.g. 0.20 for 20%)</label>
            <input name="vatRate" type="number" step="0.01" min="0" max="1" defaultValue={doc.vatRate ?? 0.2} className="sakura-input w-full px-4 py-3 text-sm" required />
          </div>
          <div className="space-y-3">
            <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Security Deposit (cents)</label>
            <input name="depositCents" type="number" min="0" step="100" defaultValue={doc.depositAmountCents ?? 500000} className="sakura-input w-full px-4 py-3 text-sm" required />
          </div>
          <div className="space-y-3">
            <label className="block text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Max Rental Days</label>
            <input name="maxDays" type="number" min="1" defaultValue={doc.maxRentalDays ?? 30} className="sakura-input w-full px-4 py-3 text-sm" required />
          </div>
          <div className="flex justify-end pt-4">
            <button type="submit" className="px-8 py-3 text-xs tracking-[0.2em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300">
              Save Settings
            </button>
          </div>
        </form>

        <div className="mt-8">
          <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-4">Raw Settings Document</h2>
          <pre className="text-[#F0EEE9] text-xs font-mono whitespace-pre-wrap overflow-x-auto bg-[#111218] border border-white/5 p-6 rounded-[1px]">
            {JSON.stringify(doc, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
