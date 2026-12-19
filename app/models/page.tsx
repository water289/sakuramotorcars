import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getPublishedCars } from '@/lib/cars';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';

const specKeys = [
  { key: 'engine', label: 'Engine' },
  { key: 'power', label: 'Power' },
  { key: 'acceleration', label: '0–100' },
  { key: 'topSpeed', label: 'Top Speed' },
  { key: 'drivetrain', label: 'Drive' },
  { key: 'transmission', label: 'Gearbox' },
] as const;

export const metadata: Metadata = {
  title: 'The Collection',
  description: 'The Sakura Motor Cars collection — Phantom, Kaze, and Yama. Three expressions of ultra-luxury, crafted in Paris.',
};

export const dynamic = 'force-dynamic';

export default async function ModelsPage() {
  const models = await getPublishedCars();

  return (
    <div className="bg-[#080808] min-h-screen">
      {/* Hero banner */}
      <div className="relative h-[50vh] min-h-[400px] flex items-end pb-16 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=80"
            alt="Sakura Motor Cars Collection"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <SectionLabel>The Collection</SectionLabel>
          <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic">
            The Sakura Collection
          </h1>
        </div>
      </div>

      {/* Models — full-height cards */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 space-y-24">
        {models.map((model, i) => (
          <AnimatedReveal key={model.id} delay={i * 0.1}>
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-center ${i % 2 === 1 ? 'lg:grid-flow-dense' : ''}`}>
              {/* Image */}
              <div className={`relative aspect-[16/10] overflow-hidden group ${i % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                <Image
                  src={model.heroImage}
                  alt={model.name}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/50 to-transparent" />
                {model.badge && (
                  <div className="absolute top-4 left-4 bg-[#6eb8c9] text-[#080808] text-[0.6rem] tracking-[0.25em] font-medium px-3 py-1 uppercase">
                    {model.badge}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className={`space-y-6 ${i % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div>
                  <p className="text-[#8A8FA0] text-xs tracking-[0.3em] uppercase mb-2">{model.category}</p>
                  <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-2">
                    {model.name}
                  </h2>
                  <p className="text-[#C9A96E] text-base tracking-wider">{model.basePrice}</p>
                </div>

                <p className="font-[Cormorant_Garamond,serif] text-xl italic text-[#F0EEE9]/70 leading-relaxed">
                  &ldquo;{model.tagline}&rdquo;
                </p>

                {/* Key specs */}
                <div className="grid grid-cols-2 gap-3">
                  {specKeys.map((sk) => {
                    const val = model.specs[sk.key as keyof typeof model.specs];
                    return val ? (
                      <div key={sk.key} className="bg-[#111218] px-4 py-3 border-l border-[#E8789A]/30">
                        <p className="text-[#8A8FA0] text-[0.65rem] tracking-[0.2em] uppercase mb-1">{sk.label}</p>
                        <p className="text-[#F0EEE9] text-sm">{val as string}</p>
                      </div>
                    ) : null;
                  })}
                </div>

                <div className="flex gap-4 pt-2">
                  <Link
                    href={`/models/${model.id}`}
                    className="px-8 py-3 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-colors duration-300"
                  >
                    Configure & Explore
                  </Link>
                  <Link
                    href="/experience"
                    className="px-8 py-3 text-xs tracking-[0.25em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300"
                  >
                    Book Test Drive
                  </Link>
                </div>
              </div>
            </div>
          </AnimatedReveal>
        ))}
      </div>

      {/* Comparison table */}
      <div className="bg-[#111218] py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="text-center mb-16">
            <SectionLabel>Comparison</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Side by Side
            </h2>
          </AnimatedReveal>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-[#8A8FA0] text-xs tracking-[0.25em] uppercase font-normal">Specification</th>
                  {models.map((m) => (
                    <th key={m.id} className="py-4 px-4 text-center">
                      <p className="text-[#E8789A] text-xs tracking-[0.2em] uppercase mb-1">{m.subtitle}</p>
                      <p className="font-[Cormorant_Garamond,serif] text-lg text-[#F0EEE9] italic">{m.name}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Starting Price', key: 'basePrice' as const },
                  { label: 'Engine', key: 'engine' as const },
                  { label: 'Power', key: 'power' as const },
                  { label: 'Torque', key: 'torque' as const },
                  { label: '0–100 km/h', key: 'acceleration' as const },
                  { label: 'Top Speed', key: 'topSpeed' as const },
                  { label: 'Drivetrain', key: 'drivetrain' as const },
                  { label: 'Weight', key: 'weight' as const },
                  { label: 'Boot Space', key: 'bootSpace' as const },
                ].map(({ label, key }, i) => (
                  <tr key={label} className={i % 2 === 0 ? 'bg-[#1C1E26]/30' : ''}>
                    <td className="py-4 px-4 text-[#8A8FA0] text-sm">{label}</td>
                    {models.map((m) => {
                      const val = key === 'basePrice' ? m.basePrice : m.specs[key as keyof typeof m.specs];
                      return (
                        <td key={m.id} className="py-4 px-4 text-center text-[#F0EEE9] text-sm">
                          {val as string || '—'}
                        </td>
                      );
                    })}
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
