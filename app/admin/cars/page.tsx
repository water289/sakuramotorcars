import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { cars as getCarsCollection } from '@/lib/db';
import { deleteCarAction } from '@/lib/actions/cars';
import type { ObjectId } from 'mongodb';
import { Delete, Edit2, Eye } from 'lucide-react';

export const metadata: Metadata = { title: 'Manage Cars' };

type CarDoc = {
  _id: ObjectId;
  slug?: string;
  name?: string;
  make?: string;
  model?: string;
  status?: string;
  pricing?: { purchaseCents?: number; rentPerDayCents?: number };
  flagship?: boolean;
  stats?: { views?: number; orders?: number; wishlists?: number };
};

export default async function AdminCarsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/cars');

  const collection = await getCarsCollection();
  const docs = (await collection.find({}).sort({ name: 1 }).toArray()) as CarDoc[];

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Cars</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Catalogue</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{docs.length} models in the collection.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/cars/new" className="px-6 py-3 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300">
              Add Car
            </Link>
            <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
              ← Back to dashboard
            </Link>
          </div>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Model</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Purchase</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Views</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Orders</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Wishlist</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((car) => (
                  <tr key={car._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6">
                      <p className="text-[#F0EEE9] text-sm">{car.name}</p>
                      <p className="text-[#8A8FA0] text-xs">{car.make} {car.model}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[0.6rem] tracking-[0.2em] uppercase px-2 py-1 rounded-[1px] ${car.status === 'published' ? 'bg-[#6eb8c9]/10 text-[#6eb8c9]' : 'bg-[#8A8FA0]/10 text-[#8A8FA0]'}`}>
                        {car.status}
                      </span>
                      {car.flagship && <span className="ml-2 text-[0.6rem] tracking-[0.2em] uppercase text-[#C9A96E]">Flagship</span>}
                    </td>
                    <td className="py-4 px-6 text-right text-[#F0EEE9] text-sm">
                      {car.pricing?.purchaseCents ? `€${(car.pricing.purchaseCents / 100).toLocaleString('en-GB')}` : '—'}
                    </td>
                    <td className="py-4 px-6 text-right text-[#8A8FA0] text-sm">{car.stats?.views ?? 0}</td>
                    <td className="py-4 px-6 text-right text-[#8A8FA0] text-sm">{car.stats?.orders ?? 0}</td>
                    <td className="py-4 px-6 text-right text-[#8A8FA0] text-sm">{car.stats?.wishlists ?? 0}</td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/admin/cars/${car._id.toString()}`}
                        className="p-2 text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </Link>
                      <Link
                        href={`/models/${car.slug ?? ''}`}
                        className="ml-2 p-2 text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200"
                        title="View"
                      >
                        <Eye size={16} />
                      </Link>
                      <form action={async (formData) => {
                        await deleteCarAction(formData);
                      }}>
                        <input name="carId" type="hidden" value={car._id.toString()} />
                        <button
                          type="submit"
                          className="ml-2 p-2 text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200"
                          title="Delete"
                          onClick={() => window.confirm(`Delete "${car.name}"? This cannot be undone.`)}
                        >
                          <Delete size={16} />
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
