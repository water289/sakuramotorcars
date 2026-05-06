'use client';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';

export function PerformanceStats() {
  return (
    <section className="relative h-[70vh] min-h-[500px] overflow-hidden flex items-center">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1920&q=80"
          alt="Sakura Kaze Sport Coupé in motion"
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[#080808]/70" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-12 w-full">
        <AnimatedReveal>
          <p className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-6">Sakura Kaze</p>
        </AnimatedReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {[
            { value: '0–100', unit: 'in 3.6s', label: 'Acceleration' },
            { value: '310', unit: 'km/h', label: 'Top Speed' },
            { value: '510', unit: 'hp', label: 'V8 Biturbo' },
          ].map((stat, i) => (
            <AnimatedReveal key={stat.label} delay={i * 0.15}>
              <div className="border-l-2 border-[#E8789A] pl-6">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-[Cormorant_Garamond,serif] text-5xl md:text-6xl text-[#F0EEE9] font-light">
                    {stat.value}
                  </span>
                  <span className="text-[#E8789A] text-xl font-light">{stat.unit}</span>
                </div>
                <p className="text-[#8A8FA0] text-xs tracking-[0.25em] uppercase">{stat.label}</p>
              </div>
            </AnimatedReveal>
          ))}
        </div>

        <AnimatedReveal delay={0.5}>
          <Link
            href="/models/sakura-kaze"
            className="inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase border border-[#F0EEE9]/50 text-[#F0EEE9] px-8 py-3 hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300"
          >
            Discover the Kaze
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </AnimatedReveal>
      </div>
    </section>
  );
}
