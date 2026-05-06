'use client';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';

const specs = [
  { value: '620 km', label: 'WLTP Range' },
  { value: '3.2s', label: '0–100 km/h' },
  { value: '680 hp', label: 'Dual Motor' },
  { value: '22 min', label: '10→80% Charge' },
];

export function YamaBanner() {
  return (
    <section className="bg-[#E8789A] py-24 px-6 lg:px-12 overflow-hidden">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <AnimatedReveal>
            <p className="text-[#080808]/60 text-xs tracking-[0.3em] uppercase mb-4 font-medium">
              Sakura Yama · Electric SUV
            </p>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl md:text-6xl text-[#080808] font-light italic mb-4 leading-tight">
              The Future Arrived Quietly
            </h2>
            <p className="font-[Tenor_Sans,sans-serif] text-lg text-[#080808]/80 mb-8 tracking-wide">
              Sakura Yama. 620km. Zero Compromise.
            </p>

            {/* Specs bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {specs.map((spec) => (
                <div key={spec.label} className="border-t border-[#080808]/20 pt-4">
                  <p className="font-[Cormorant_Garamond,serif] text-2xl text-[#080808] font-light">{spec.value}</p>
                  <p className="text-[#080808]/60 text-[0.65rem] tracking-[0.2em] uppercase mt-1">{spec.label}</p>
                </div>
              ))}
            </div>

            <Link
              href="/models/sakura-yama"
              className="inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase border-2 border-[#080808] text-[#080808] px-8 py-3 hover:bg-[#080808] hover:text-[#E8789A] transition-all duration-300"
            >
              Explore the Yama
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </AnimatedReveal>

          {/* Car image */}
          <AnimatedReveal delay={0.2}>
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1200&q=80"
                alt="Sakura Yama Electric SUV in Arctic Pearl"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </AnimatedReveal>
        </div>
      </div>
    </section>
  );
}
