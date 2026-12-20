import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/auth';
import { wishlists as getWishlistsCollection, cars as getCarsCollection, users as getUsersCollection } from '@/lib/db';
import { toggleWishlistAction } from '@/lib/actions/wishlists';
import { ObjectId } from 'mongodb';
import { Trash2 } from 'lucide-react';

export const metadata: Metadata = { title: 'My Wishlist' };

type WishlistDoc = { _id: ObjectId; carId: ObjectId; addedAt: Date };
type CarDoc = { _id: ObjectId; slug?: string; name?: string; make?: string; heroImage?: string; pricing?: { purchaseCents?: number } };

export default async function AccountWishlistPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account/wishlist');

  const wishlistCollection = await getWishlistsCollection();
  const userCollection = await getUsersCollection();
  const carCollection = await getCarsCollection();

  const userDoc = (await userCollection.findOne({ _id: new ObjectId(user.id) }) as { _id: ObjectId } | null);
  if (!userDoc) redirect('/login?next=/account/wishlist');

  const items = (await wishlistCollection
    .find({ userId: userDoc._id })
    .sort({ addedAt: -1 })
    .limit(50)
    .toArray()) as WishlistDoc[];

  const carIds = items.map((i) => i.carId);
  const cars = await carCollection.find({ _id: { $in: carIds } }).toArray() as CarDoc[];
  const carMap = new Map(cars.map((c) => [c._id.toString(), c]));

  return (
    <div className="bg-[#080808] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <span className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase">Account / Wishlist</span>
            <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] italic tracking-tight mt-2">My Wishlist</h1>
            <p className="font-[Tenor_Sans,sans-serif] text-[#8A8FA0] text-sm mt-2">{items.length} model{items.length === 1 ? '' : 's'} saved.</p>
          </div>
          <Link href="/account" className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase hover:text-[#E8789A] transition-colors duration-200">
            ← Back to overview
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#111218] border border-white/5 p-12 text-center rounded-[1px]">
            <p className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-4">Your wishlist is empty</p>
            <p className="text-[#8A8FA0] text-sm mb-8">Save models you love to compare them anytime.</p>
            <Link href="/models" className="inline-block px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300">
              Explore Models
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => {
              const car = carMap.get(item.carId.toString());
              if (!car) return null;
              return (
                <div key={item._id.toString()} className="group relative bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden hover:border-[#E8789A]/50 transition-all duration-300">
                  <div className="relative aspect-[16/10]">
                    {car.heroImage ? (
                      <Image src={car.heroImage} alt={car.name ?? ''} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                    ) : (
                      <div className="w-full h-full bg-[#1C1E26]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 to-transparent" />
                    <form action={async (formData) => {
                      await toggleWishlistAction(formData);
                    }}>
                      <input name="carId" type="hidden" value={car._id.toString()} />
                      <button
                        type="submit"
                        className="absolute top-4 right-4 p-2 bg-[#080808]/80 backdrop-blur text-[#E8789A] hover:text-[#F2A5BF] transition-colors duration-200 rounded-[1px] border border-white/10"
                        title="Remove from wishlist"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                  <Link href={`/models/${car.slug ?? ''}`} className="block p-6 -mt-10 relative">
                    <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-1">{car.make}</p>
                    <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic">{car.name}</p>
                    <p className="text-[#C9A96E] text-sm mt-2">
                      {car.pricing?.purchaseCents ? `€${(car.pricing.purchaseCents / 100).toLocaleString('en-GB')}` : '—'}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
