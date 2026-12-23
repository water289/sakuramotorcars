import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { units as getUnitsCollection, cars as getCarsCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';
import { Car, Edit2, Delete } from 'lucide-react';

export const metadata: Metadata = { title: 'Fleet Units' };

type UnitDoc = {
  _id: ObjectId;
  carId: ObjectId;
  vin: string;
  colour: string;
  odometerKm: number;
  status: string;
  location: string;
};

type CarDoc = { _id: ObjectId; name?: string };

const statusStyles: Record<string, string> = {
  available: 'bg-[#6eb8c9]/10 text-[#6eb8c9]',
  reserved: 'bg-[#C9A96E]/10 text-[#C9A96E]',
  rented: 'bg-[#E8789A]/10 text-[#E8789A]',
  sold: 'bg-[#8A8FA0]/10 text-[#8A8FA0]',
  service: 'bg-amber-500/10 text-amber-400',
};

export default async function AdminUnitsPage() {
  const user = await requireRole(['admin']);
  if (!user) redirect('/login?next=/admin/units');

  const unitCollection = await getUnitsCollection();
  const carCollection = await getCarsCollection();

  const unitDocs = (await unitCollection.find({}).sort({ carId: 1 }).toArray()) as UnitDoc[];
  const carIds = [...new Set(unitDocs.map((u) => u.carId.toString()))];
  const cars = await carCollection.find({ _id: { $in: carIds.map((id) => new ObjectId(id)) } }).toArray() as unknown as CarDoc[];
  const carMap = new Map(cars.map((c) => [c._id.toString(), c.name]));

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#C9A96E] uppercase">Admin / Fleet</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">Fleet Units</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{unitDocs.length} physical units in the fleet.</p>
          </div>
          <Link href="/admin" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to dashboard
          </Link>
        </div>

        <div className="bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Car</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">VIN</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Colour</th>
                  <th className="text-right py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Odometer</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Status</th>
                  <th className="text-left py-4 px-6 text-[#8A8FA0] text-xs tracking-[0.2em] uppercase font-normal">Location</th>
                </tr>
              </thead>
              <tbody>
                {unitDocs.map((unit) => (
                  <tr key={unit._id.toString()} className="border-b border-white/5 last:border-0 hover:bg-[#1C1E26]/40 transition-colors duration-200">
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{carMap.get(unit.carId.toString()) ?? 'Unknown'}</td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-xs font-mono">{unit.vin}</td>
                    <td className="py-4 px-6 text-[#F0EEE9] text-sm">{unit.colour}</td>
                    <td className="py-4 px-6 text-right text-[#F0EEE9] text-sm">{unit.odometerKm.toLocaleString('en-GB')} km</td>
                    <td className="py-4 px-6">
                      <span className={`text-[0.6rem] tracking-[0.2em] uppercase px-2 py-1 rounded-[1px] ${statusStyles[unit.status] ?? 'bg-[#8A8FA0]/10 text-[#8A8FA0]'}`}>
                        {unit.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-[#8A8FA0] text-sm">{unit.location}</td>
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
