'use client';
import { useRef } from 'react';
import { useInView } from 'framer-motion';
import Image from 'next/image';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';

const stats = [
  { number: 127, label: 'Components hand-inspected per vehicle', suffix: '' },
  { number: 2400, label: 'Hours of craftsmanship per Phantom', suffix: '' },
  { number: 3, label: 'Model lines', suffix: '' },
  { number: 28, label: 'Countries where Sakura is delivered', suffix: '' },
];

function CountUp({ target, inView }: { target: number; inView: boolean }) {
  return (
    <span className="font-[Cormorant_Garamond,serif] text-5xl md:text-6xl text-[#F0EEE9] font-light">
      {inView ? target.toLocaleString() : '0'}
    </span>
  );
}

export function BrandManifesto() {
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: '-100px' });

  return (
    <section className="bg-[#0a0f0a] py-24 px-6 lg:px-12 overflow-hidden">
      <div className="max-w-[1440px] mx-auto">
        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <AnimatedReveal>
            <p className="font-[Cormorant_Garamond,serif] text-2xl md:text-3xl lg:text-4xl italic text-[#F0EEE9]/90 leading-relaxed mb-8">
              &ldquo;We do not build automobiles. We craft moving architecture — objects of desire that carry their owners through life&apos;s most important chapters.&rdquo;
            </p>
            <div className="flex items-center gap-4">
              <div className="w-8 h-px bg-[#E8789A]" />
              <p className="text-[#8A8FA0] text-sm tracking-wider">Kenji Moreau, Founder &amp; Chief Designer</p>
            </div>
          </AnimatedReveal>

          <AnimatedReveal delay={0.2}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80"
                alt="Master craftsman working on Sakura interior leather"
                fill
                className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/40 to-transparent" />
            </div>
          </AnimatedReveal>
        </div>

        {/* Stats pillars */}
        <div ref={statsRef} className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <AnimatedReveal key={stat.label} delay={i * 0.1}>
              <div className="text-center border-t border-[#E8789A]/20 pt-8">
                <CountUp target={stat.number} inView={statsInView} />
                <p className="text-[#8A8FA0] text-xs tracking-wider mt-3 leading-relaxed">{stat.label}</p>
              </div>
            </AnimatedReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
