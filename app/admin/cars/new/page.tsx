import type { Metadata } from 'next';
import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { categories as getCategoriesCollection } from '@/lib/db';
import { createCarAction } from '@/lib/actions/cars';
import type { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Add Car' };

export default async function NewCarPage() {
  const user = await requireRole(['admin']);
  if (!user) return null;

  const categoriesCollection = await getCategoriesCollection();
  const categories = (await categoriesCollection.find({}).sort({ name: 1 }).toArray()) as Array<{ _id: ObjectId; name: string }>;

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-2xl mx-auto px-6 lg:px-12 py-24">
        <div className="flex items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Cars / New</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Add Car</h1>
          </div>
          <Link href="/admin/cars" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to catalogue
          </Link>
        </div>

        <form action={async (formData) => {
          await createCarAction(formData);
        }} className="bg-[#111218] border border-white/5 p-8 rounded-[1px] space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Slug</label>
              <input
                name="slug"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Name</label>
              <input
                name="name"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Make</label>
              <input
                name="make"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Model</label>
              <input
                name="model"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Model Year</label>
              <input
                name="modelYear"
                type="number"
                defaultValue={2025}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Category</label>
              <select name="categoryId" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                {categories.map((cat) => (
                  <option key={cat._id.toString()} value={cat._id.toString()}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Tagline</label>
              <textarea
                name="tagline"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                rows={3}
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Description</label>
              <textarea
                name="description"
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                rows={4}
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Purchase Price (cents)</label>
              <input
                name="purchaseCents"
                type="number"
                defaultValue={0}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Rent Per Day (cents)</label>
              <input
                name="rentPerDayCents"
                type="number"
                defaultValue={0}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Powertrain Type</label>
              <select name="powertrainType" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                <option value="ICE">ICE</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Status</label>
              <select name="status" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase cursor-pointer">
                <input
                  name="flagship"
                  type="checkbox"
                  className="rounded border-[#8A8FA0]/40 bg-[#080808] text-[#E8789A] focus:ring-0"
                />
                Flagship Model
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-white/10 mt-8">
            <Link href="/admin/cars" className="px-6 py-3 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-300">
              Cancel
            </Link>
            <button
              type="submit"
              className="px-8 py-3 text-xs tracking-[0.2em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300"
            >
              Create Car
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
