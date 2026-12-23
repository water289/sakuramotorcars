import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { contactMessages as getContactMessagesCollection } from '@/lib/db';
import { updateContactStatusAction } from '@/lib/actions/requests';

export const metadata: Metadata = { title: 'Contact Messages' };

type ContactDoc = {
  _id: string;
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  status: string;
  createdAt: Date;
};

const statusStyles: Record<string, string> = {
  new: 'bg-amber-500/10 text-amber-400',
  read: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
  replied: 'bg-[#C9A96E]/10 text-[#C9A96E]',
  archived: 'bg-[#8A8FA0]/10 text-[#8A8FA0]',
};

export default async function AdminContactMessagesPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/messages');

  const collection = await getContactMessagesCollection();
  let docs: ContactDoc[] = [];
  try {
    docs = (await collection.find({}).sort({ createdAt: -1 }).limit(200).toArray()) as unknown as ContactDoc[];
  } catch {
    docs = [];
  }

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Requests</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Contact Messages</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{docs.length} messages.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Name</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Email</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Subject</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Message</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Date</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{doc.name}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-xs">{doc.email}</td>
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{doc.subject}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm max-w-xs truncate">{doc.message}</td>
                    <td className="py-4 px-6">
                      <form action={async (formData) => { await updateContactStatusAction(formData); }} className="flex items-center gap-2">
                        <input name="id" type="hidden" value={doc._id.toString()} />
                        <select name="status" defaultValue={doc.status} className="text-xs bg-[#1C1E26] border border-white/10 text-[#F0EEE9] rounded-[1px] px-2 py-1">
                          {['new', 'read', 'replied', 'archived'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button type="submit" className="text-[#E8789A] hover:text-[#F2A5BF] transition-colors text-xs">Save</button>
                      </form>
                    </td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(doc.createdAt).toLocaleDateString('en-GB')}</td>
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
