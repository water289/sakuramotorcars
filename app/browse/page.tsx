import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getPublishedCars } from '@/lib/cars';
import { categories as getCategories } from '@/lib/db';
import type { CarSpecs, CarHighlight, CarColor } from '@/lib/models-data';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';

export const metadata: Metadata = {
  title: 'Browse Collection — Sakura Motor Cars',
  description: 'Explore the complete Sakura Motor Cars collection. Purchase, rent, or book a test drive.',
};

export const dynamic = 'force-dynamic';

interface CartItem {
  carId: string;
  name: string;
  priceDollars: number;
  quantity: number;
  image: string;
}

interface CarWithPrice {
  id: string;
  name: string;
  subtitle: string;
  tagline: string;
  category: string;
  year: number;
  basePrice: string;
  priceRange: string;
  heroImage: string;
  galleryImages: string[];
  specs: CarSpecs;
  highlights: CarHighlight[];
  features: string[];
  colors: CarColor[];
  accentColor: string;
  isElectric: boolean;
  isFlagship: boolean;
  badge?: string;
  purchaseDollars: number;
  rentPerDayDollars: number;
}

export default async function BrowsePage() {
  const models = await getPublishedCars();
  const categoriesCollection = await getCategories();
  const categories = await categoriesCollection.find({}).sort({ name: 1 }).toArray();

  const carsWithPrice: CarWithPrice[] = models.map((m) => ({
    ...m,
    purchaseDollars: 0,
    rentPerDayDollars: 0,
  }));

  return (
    <div className="bg-[#080808] min-h-screen">
      {/* Hero */}
      <div className="relative h-[35vh] min-h-[280px] flex items-end pb-16 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=80"
            alt="Sakura Collection"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#080808]/60" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <SectionLabel>Browse the Collection</SectionLabel>
          <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic">
            Find Your Sakura
          </h1>
          <p className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mt-4">
            Purchase &bull; Rent &bull; Test Drive &bull; Wishlist
          </p>
        </div>
      </div>

      {/* Filters + Results */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 hidden lg:block">
            <div className="bg-[#111218] border border-white/5 p-6 rounded-[1px] sticky top-24">
              <h3 className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-6">
                Filters
              </h3>

              <div className="space-y-6">
                <div>
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-3">Category</p>
                  <div className="space-y-2">
                    {categories.map((cat) => {
                    const name = (cat as { name?: string }).name || 'Category';
                    return (
                      <button
                        key={cat._id.toString()}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]"
                      >
                        {name}
                        <span className="text-[0.5rem] text-[#8A8FA0]/50">0</span>
                      </button>
                    );
                  })}
                  </div>
                </div>

                <div>
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-3">Powertrain</p>
                  <div className="space-y-2">
                    <button className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]">
                      ICE <span className="text-[0.5rem] text-[#8A8FA0]/50">10</span>
                    </button>
                    <button className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]">
                      Electric <span className="text-[0.5rem] text-[#8A8FA0]/50">4</span>
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-3">Price Range</p>
                  <div className="space-y-2">
                    <button className="w-full text-left px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]">
                      Under €100,000
                    </button>
                    <button className="w-full text-left px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]">
                      €100,000 – €250,000
                    </button>
                    <button className="w-full text-left px-3 py-2 text-xs text-[#8A8FA0] hover:text-[#F0EEE9] hover:bg-[#1C1E26]/50 transition-colors duration-200 border border-transparent rounded-[1px]">
                      Over €250,000
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Car Grid */}
          <div className="lg:col-span-9">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase">
                  {carsWithPrice.length} models available
                </p>
              </div>
              <div className="flex gap-3">
                <button className="px-4 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200">
                  Grid
                </button>
                <button className="px-4 py-2 text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#F0EEE9] transition-colors duration-200 border border-[#8A8FA0]/30 rounded-[1px]">
                  List
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {carsWithPrice.map((car, i) => (
                <AnimatedReveal key={car.id} delay={i * 0.05}>
                  <CarCard car={car} />
                </AnimatedReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarCard({ car }: { car: CarWithPrice }) {
  return (
    <div className="group relative bg-[#111218] border border-white/5 rounded-[1px] overflow-hidden hover:border-[#E8789A]/50 transition-all duration-300">
      <div className="relative aspect-[4/5]">
        {car.heroImage ? (
          <Image
            src={car.heroImage}
            alt={car.name}
            fill
            className="object-cover group-hover:scale-[1.05] transition-transform duration-700"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-[#1C1E26]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 to-transparent" />
        {car.badge && (
          <div className="absolute top-4 left-4 bg-[#6eb8c9] text-[#080808] text-[0.6rem] tracking-[0.25em] font-medium px-3 py-1 uppercase">
            {car.badge}
          </div>
        )}
        {car.isElectric && (
          <div className="absolute top-4 right-4 bg-[#E8789A] text-[#080808] text-[0.6rem] tracking-[0.25em] font-medium px-3 py-1 uppercase">
            ELECTRIC
          </div>
        )}
        <div className="absolute bottom-4 left-4 z-10 flex gap-2">
          <button className="p-2 bg-[#080808]/80 backdrop-blur text-[#F0EEE9] hover:text-[#E8789A] transition-colors duration-200 rounded-[1px] border border-white/10" title="Add to Wishlist">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
          <button className="p-2 bg-[#080808]/80 backdrop-blur text-[#F0EEE9] hover:text-[#E8789A] transition-colors duration-200 rounded-[1px] border border-white/10" title="Add to Cart">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.5 10h5.5l2 6H2.5z"/><path d="M15.5 10h5.5l2 6h-9.5z"/></svg>
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="text-[#8A8FA0] text-[0.6rem] tracking-[0.2em] uppercase truncate">{car.category}</p>
          {car.isFlagship && (
            <span className="text-[0.5rem] text-[#C9A96E] tracking-[0.15em] uppercase">Flagship</span>
          )}
        </div>
        <h3 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] font-light italic mb-2">{car.name}</h3>
        <p className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#E8789A] uppercase mb-4">{car.tagline}</p>

        <div className="grid grid-cols-2 gap-2 mb-6">
          <div className="bg-[#1C1E26]/50 p-2 rounded-[1px]">
            <p className="text-[#8A8FA0] text-[0.55rem] tracking-[0.15em] uppercase mb-1">Power</p>
            <p className="text-[#F0EEE9] text-sm">{car.specs.power}</p>
          </div>
          <div className="bg-[#1C1E26]/50 p-2 rounded-[1px]">
            <p className="text-[#8A8FA0] text-[0.55rem] tracking-[0.15em] uppercase mb-1">0–100</p>
            <p className="text-[#F0EEE9] text-sm">{car.specs.acceleration}</p>
          </div>
        </div>

        <p className="text-[#C9A96E] text-lg font-medium mb-6">{car.basePrice}</p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href={`/models/${car.id}`}
            className="flex-1 px-6 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300 text-center"
          >
            Explore
          </Link>
          <button
            className="flex-1 px-6 py-3 text-xs tracking-[0.25em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300 text-center"
            onClick={() => {
              const item = { carId: car.id, name: car.name, priceDollars: car.purchaseDollars, image: car.heroImage, quantity: 1 };
              let cart: CartItem[] = [];
              try {
                cart = JSON.parse(localStorage.getItem('sakura_cart') || '[]') as CartItem[];
              } catch {}
              const existing = cart.find((i: CartItem) => i.carId === car.id);
              if (existing) {
                existing.quantity = (existing.quantity || 1) + 1;
              } else {
                cart.push(item);
              }
              localStorage.setItem('sakura_cart', JSON.stringify(cart));
              window.dispatchEvent(new CustomEvent('sakura-cart-updated'));
              window.dispatchEvent(new CustomEvent('sakura-add-to-cart', { detail: item }));
            }}
          >
            Add to Cart
          </button>
        </div>

        <div className="flex gap-3 mt-4">
          <Link
            href="/experience"
            className="flex-1 px-4 py-2 text-xs tracking-[0.2em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-200 text-center"
          >
            Test Drive
          </Link>
        </div>
      </div>
    </div>
  );
}
