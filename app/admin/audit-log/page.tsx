import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { auditLogs as getAuditLogsCollection } from '@/lib/db';

export const metadata: Metadata = { title: 'Audit Log' };

type AuditDoc = {
  _id: string;
  action: string;
  entity: string;
  entityId?: string;
  actorId?: string;
  actorEmail?: string;
  details?: unknown;
  createdAt: Date;
};

export default async function AdminAuditLogPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/audit-log');

  const collection = await getAuditLogsCollection();
  const docs = (await collection.find({}).sort({ createdAt: -1 }).limit(200).toArray()) as unknown as AuditDoc[];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / System</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Audit Log</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{docs.length} audit entries (most recent 200).</p>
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
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Date</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Action</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Entity</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Actor</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Details</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{new Date(doc.createdAt).toLocaleString('en-GB')}</td>
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm font-medium">{doc.action}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{doc.entity}{doc.entityId ? `:${doc.entityId}` : ''}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{doc.actorEmail ?? doc.actorId ?? 'system'}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-xs max-w-xs truncate">
                      {doc.details ? JSON.stringify(doc.details) : '—'}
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
