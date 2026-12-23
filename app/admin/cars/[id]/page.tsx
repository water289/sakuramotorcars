import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { cars as getCarsCollection, categories as getCategoriesCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from '@/lib/security';

export const metadata: Metadata = { title: 'Edit Car' };

type CarDoc = {
  _id: ObjectId;
  slug?: string;
  name?: string;
  make?: string;
  model?: string;
  modelYear?: number;
  categoryId?: ObjectId;
  tagline?: string;
  description?: string;
  pricing?: { purchaseCents?: number; rentPerDayCents?: number; currency?: string };
  powertrain?: { type?: 'ICE' | 'EV' };
  specs?: Record<string, unknown>;
  colours?: Array<{ name?: string; hex?: string }>;
  images?: Array<{ url?: string; alt?: string; role?: 'hero' | 'gallery' }>;
  flagship?: boolean;
  status?: string;
};

export default async function EditCarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isValidObjectId(id))) redirect('/admin/cars');

  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/cars');

  const collection = await getCarsCollection();
  const car = (await collection.findOne({ _id: new ObjectId(id) })) as CarDoc | null;

  if (!car) redirect('/admin/cars');

  const categoriesCollection = await getCategoriesCollection();
  const categories = (await categoriesCollection.find({}).sort({ name: 1 }).toArray()) as Array<{ _id: ObjectId; name: string }>;

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-3xl mx-auto px-6 lg:px-12 py-24">
        <div className="flex items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Cars / Edit</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Edit {car.name}</h1>
          </div>
          <Link href="/admin/cars" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to catalogue
          </Link>
        </div>

        <form action={`/admin/cars/${car._id.toString()}/update`} method="POST" className="bg-[#111218] border border-white/5 p-8 rounded-[1px] space-y-8">
          <input name="carId" type="hidden" value={car._id.toString()} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Slug</label>
              <input
                name="slug"
                defaultValue={car.slug}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Name</label>
              <input
                name="name"
                defaultValue={car.name}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Make</label>
              <input
                name="make"
                defaultValue={car.make}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Model</label>
              <input
                name="model"
                defaultValue={car.model}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Model Year</label>
              <input
                name="modelYear"
                type="number"
                defaultValue={car.modelYear}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Category</label>
              <select name="categoryId" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                {categories.map((cat) => (
                  <option key={cat._id.toString()} value={cat._id.toString()} selected={cat._id.toString() === car.categoryId?.toString()}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Tagline</label>
              <textarea
                name="tagline"
                defaultValue={car.tagline}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                rows={3}
                required
              />
            </div>
            <div className="space-y-3 md:col-span-2">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Description</label>
              <textarea
                name="description"
                defaultValue={car.description}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                rows={4}
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Purchase Price (cents)</label>
              <input
                name="purchaseCents"
                type="number"
                defaultValue={car.pricing?.purchaseCents}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Rent Per Day (cents)</label>
              <input
                name="rentPerDayCents"
                type="number"
                defaultValue={car.pricing?.rentPerDayCents}
                className="sakura-input w-full pl-4 pr-4 py-3 text-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Powertrain Type</label>
              <select name="powertrainType" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                <option value="ICE" selected={car.powertrain?.type === 'ICE'}>ICE</option>
                <option value="EV" selected={car.powertrain?.type === 'EV'}>EV</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Status</label>
              <select name="status" className="sakura-input w-full pl-4 pr-4 py-3 text-sm">
                <option value="draft" selected={car.status === 'draft'}>Draft</option>
                <option value="published" selected={car.status === 'published'}>Published</option>
                <option value="archived" selected={car.status === 'archived'}>Archived</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase cursor-pointer">
                <input
                  name="flagship"
                  type="checkbox"
                  defaultChecked={car.flagship === true}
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
                <input name="engine" defaultValue={String(car.specs?.engine ?? '')} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Power (hp)</label>
                <input name="hp" type="number" defaultValue={car.specs?.hp as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Torque (Nm)</label>
                <input name="torqueNm" type="number" defaultValue={car.specs?.torqueNm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">0-100 km/h (s)</label>
                <input name="zeroTo100" type="number" step="0.1" defaultValue={car.specs?.zeroTo100 as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Top Speed (km/h)</label>
                <input name="topSpeedKmh" type="number" defaultValue={car.specs?.topSpeedKmh as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Transmission</label>
                <input name="transmission" defaultValue={String(car.specs?.transmission ?? '')} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Drivetrain</label>
                <input name="drivetrain" defaultValue={String(car.specs?.drivetrain ?? '')} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Fuel Type</label>
                <input name="fuelType" defaultValue={String(car.specs?.fuelType ?? '')} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Weight (kg)</label>
                <input name="weightKg" type="number" defaultValue={car.specs?.weightKg as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Boot (L)</label>
                <input name="bootL" type="number" defaultValue={car.specs?.bootL as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">CO2 (g/km)</label>
                <input name="co2Gkm" type="number" defaultValue={car.specs?.co2Gkm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Length (mm)</label>
                <input name="lengthMm" type="number" defaultValue={car.specs?.lengthMm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Width (mm)</label>
                <input name="widthMm" type="number" defaultValue={car.specs?.widthMm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Height (mm)</label>
                <input name="heightMm" type="number" defaultValue={car.specs?.heightMm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
              <div className="space-y-3">
                <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">Wheelbase (mm)</label>
                <input name="wheelbaseMm" type="number" defaultValue={car.specs?.wheelbaseMm as string | number} className="sakura-input w-full pl-4 pr-4 py-3 text-sm" />
              </div>
            </div>
          </div>

          {/* Colours */}
          <div className="md:col-span-2">
            <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-4">Exterior Colours (JSON)</h3>
            <p className="text-[#8A8FA0] text-xs mb-3">{`Example: [{"name":"Midnight Kyoto","hex":"#1a1a2e"},{"name":"Arctic Pearl","hex":"#eeeee9"}]`}</p>
            <textarea
              name="coloursJson"
              defaultValue={JSON.stringify(car.colours?.map((c) => ({ name: c.name, hex: c.hex })) ?? [], null, 2)}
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
              defaultValue={JSON.stringify(car.images ?? [], null, 2)}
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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
