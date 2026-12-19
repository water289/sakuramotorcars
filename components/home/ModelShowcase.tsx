'use client';
import Image from 'next/image';
import Link from 'next/link';
import type { CarModel } from '@/lib/models-data';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';

interface ModelShowcaseProps {
  cars: CarModel[];
}

export function ModelShowcase({ cars }: ModelShowcaseProps) {
  return (
    <section className="bg-[#111218] py-24 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <AnimatedReveal className="text-center mb-16">
          <SectionLabel>Our Collection</SectionLabel>
          <h2 className="font-[Cormorant_Garamond,serif] text-5xl md:text-6xl text-[#F0EEE9] font-light italic">
            Three Expressions of Perfection
          </h2>
        </AnimatedReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cars.map((model, i) => (
            <AnimatedReveal key={model.id} delay={i * 0.15}>
              <Link href={`/models/${model.id}`} className="block group relative overflow-hidden aspect-[3/4]">
                {/* Car image */}
                <Image
                  src={model.heroImage}
                  alt={model.name}
                  fill
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />

                {/* Dark base overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/20 to-transparent" />

                {/* Blossom hover overlay */}
                <div className="card-blossom-overlay absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Badge */}
                {model.badge && (
                  <div className="absolute top-4 right-4 bg-[#6eb8c9] text-[#080808] text-[0.6rem] tracking-[0.25em] font-medium px-3 py-1 uppercase">
                    {model.badge}
                  </div>
                )}
                {model.isFlagship && (
                  <div className="absolute top-4 left-4 border border-[#E8789A] text-[#E8789A] text-[0.6rem] tracking-[0.25em] px-3 py-1 uppercase">
                    Flagship
                  </div>
                )}

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[#8A8FA0] text-xs tracking-[0.25em] uppercase mb-1">{model.subtitle}</p>
                  <h3 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] font-light italic mb-1">
                    {model.name}
                  </h3>
                  <p className="text-[#C9A96E] text-sm tracking-wider mb-4">{model.basePrice}</p>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-400">
                    <span className="text-[#F0EEE9] text-xs tracking-[0.2em] uppercase">Explore</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#E8789A]">
                      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </Link>
            </AnimatedReveal>
          ))}
        </div>

        <AnimatedReveal delay={0.5} className="text-center mt-12">
          <Link
            href="/models"
            className="inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase text-[#8A8FA0] hover:text-[#E8789A] transition-colors duration-300 group"
          >
            View All Models
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="group-hover:translate-x-1 transition-transform duration-300">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </AnimatedReveal>
      </div>
    </section>
  );
}
