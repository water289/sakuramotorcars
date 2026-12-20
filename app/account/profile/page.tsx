import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { users as getUsersCollection } from '@/lib/db';
import { updateProfileAction } from '@/lib/actions/users';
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Edit form */}
          <div className="lg:col-span-7">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-6">Edit Profile</h2>
              <form action={async (formData) => {
                await updateProfileAction(formData);
              }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">First Name</label>
                  <input
                    name="firstName"
                    defaultValue={doc.name?.first}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Last Name</label>
                  <input
                    name="lastName"
                    defaultValue={doc.name?.last}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                  />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Email</label>
                  <input
                    name="email"
                    type="email"
                    defaultValue={doc.email}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                    required
                    disabled
                  />
                  <p className="text-[#8A8FA0] text-xs mt-1">Email cannot be changed.</p>
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Phone</label>
                  <input
                    name="phone"
                    defaultValue={doc.phone}
                    className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Country</label>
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
          </div>

          {/* Read-only details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">Account</h2>
              <p className="text-[#8A8FA0] text-xs uppercase tracking-[0.2em] mb-1">Role</p>
              <p className="text-[#F0EEE9] text-sm mb-4">{doc.role ?? 'customer'}</p>
              <p className="text-[#8A8FA0] text-xs uppercase tracking-[0.2em] mb-1">Status</p>
              <p className="text-[#F0EEE9] text-sm">{doc.status ?? 'active'}</p>
            </div>

            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px]">
              <h2 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-6">Addresses</h2>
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
