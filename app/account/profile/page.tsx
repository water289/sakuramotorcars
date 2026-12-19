import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'My Profile' };

type UserDoc = {
  _id: ObjectId;
  email?: string;
  name?: { first?: string; last?: string };
  phone?: string;
  country?: string;
  role?: string;
  status?: string;
  loyaltyTier?: string;
  createdAt?: Date;
  addresses?: Array<{ label?: string; line1?: string; city?: string; postalCode?: string; country?: string }>;
};

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/profile');

  const userCollection = await getUsersCollection();
  const doc = (await userCollection.findOne({ _id: new ObjectId(user.id) }) as UserDoc | null);
  if (!doc) redirect('/login?next=/account/profile');

  const fullName = `${doc.name?.first ?? ''} ${doc.name?.last ?? ''}`.trim() || 'Sakura Client';

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Account / Profile</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Profile</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">Your personal details at Sakura Motor Cars.</p>
          </div>
          <Link href="/account" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to overview
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-[#111218] border border-white/5 p-8 rounded-[1px]">
            <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Personal Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Full name</dt>
                <dd className="text-[#F0EEE9] text-sm">{fullName}</dd>
              </div>
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Email</dt>
                <dd className="text-[#F0EEE9] text-sm">{doc.email ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Phone</dt>
                <dd className="text-[#F0EEE9] text-sm">{doc.phone ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Country</dt>
                <dd className="text-[#F0EEE9] text-sm">{doc.country ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Member since</dt>
                <dd className="text-[#F0EEE9] text-sm">{doc.createdAt ? new Date(doc.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '—'}</dd>
              </div>
              <div>
                <dt className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">Loyalty tier</dt>
                <dd className="text-[#C9A96E] text-sm">{doc.loyaltyTier ?? 'none'}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-8">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-4">Account</h2>
              <p className="text-[#8A8FA0] text-xs uppercase tracking-[0.2em] mb-1">Role</p>
              <p className="text-[#F0EEE9] text-sm mb-4">{doc.role ?? 'customer'}</p>
              <p className="text-[#8A8FA0] text-xs uppercase tracking-[0.2em] mb-1">Status</p>
              <p className="text-[#F0EEE9] text-sm">{doc.status ?? 'active'}</p>
            </div>

            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-4">Addresses</h2>
              {doc.addresses && doc.addresses.length > 0 ? (
                <ul className="space-y-4">
                  {doc.addresses.map((a, i) => (
                    <li key={i} className="text-[#F0EEE9] text-sm">
                      <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">{a.label ?? 'Address'}</p>
                      {a.line1}<br />
                      {[a.postalCode, a.city].filter(Boolean).join(' ')}<br />
                      {a.country}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[#8A8FA0] text-sm">No addresses saved yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
