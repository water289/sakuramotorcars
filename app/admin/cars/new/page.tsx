import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { categories as getCategoriesCollection } from '@/lib/db';
import { createCarAction } from '@/lib/actions/cars';
import type { ObjectId } from 'mongodb';

export const metadata: Metadata = { title: 'Add Car' };

export default async function NewCarPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/cars/new');

  const categoriesCollection = await getCategoriesCollection();
  const categories = (await categoriesCollection.find({}).sort({ name: 1 }).toArray()) as Array<{ _id: ObjectId; name: string }>;

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-3xl mx-auto px-6 lg:px-12 py-24">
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
        }} className="bg-[#111218] border border-white/5 p-8 rounded-[1px] space-y-8">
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

          {/* Specifications */}
          <div className="md:col-span-2">
            <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-4">Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Engine</label>
                <input name="engine" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Power (hp)</label>
                <input name="hp" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Torque (Nm)</label>
                <input name="torqueNm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">0-100 km/h (s)</label>
                <input name="zeroTo100" type="number" step="0.1" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Top Speed (km/h)</label>
                <input name="topSpeedKmh" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Transmission</label>
                <input name="transmission" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Drivetrain</label>
                <input name="drivetrain" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Fuel Type</label>
                <input name="fuelType" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Weight (kg)</label>
                <input name="weightKg" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Boot (L)</label>
                <input name="bootL" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">CO2 (g/km)</label>
                <input name="co2Gkm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Length (mm)</label>
                <input name="lengthMm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Width (mm)</label>
                <input name="widthMm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Height (mm)</label>
                <input name="heightMm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Wheelbase (mm)</label>
                <input name="wheelbaseMm" type="number" className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
            </div>
          </div>

          {/* Colours */}
          <div className="md:col-span-2">
            <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-4">Exterior Colours (JSON)</h3>
            <p className="text-[#8A8FA0] text-xs mb-3">{`Example: [{"name":"Midnight Kyoto","hex":"#1a1a2e"},{"name":"Arctic Pearl","hex":"#eeeee9"}]`}</p>
            <textarea
              name="coloursJson"
              rows={4}
              className="sakura-input w-full pl-4 pr-4 py-3 text-sm font-mono"
            />
          </div>

          {/* Images */}
          <div className="md:col-span-2">
            <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-4">Images (JSON)</h3>
            <p className="text-[#8A8FA0] text-xs mb-3">{`Example: [{"url":"https://...","alt":"Hero","role":"hero"},{"url":"https://...","alt":"Gallery","role":"gallery"}]`}</p>
            <textarea
              name="imagesJson"
              rows={4}
              className="sakura-input w-full pl-4 pr-4 py-3 text-sm font-mono"
            />
          </div>

          <div className="md:col-span-2 flex justify-end gap-4 pt-6 border-t border-white/10 mt-8">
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
