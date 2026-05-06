'use client';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';

export function HeritageBanner() {
  return (
    <section className="py-24 px-6 lg:px-12 bg-[#080808]">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <AnimatedReveal>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80"
                alt="Sakura showroom at 8 Avenue Montaigne, Paris"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/30 to-transparent" />
              <div className="absolute bottom-6 left-6 border border-[#E8789A]/40 px-4 py-2">
                <p className="text-[#E8789A] text-xs tracking-[0.25em] uppercase">8 Avenue Montaigne, Paris</p>
              </div>
            </div>
          </AnimatedReveal>

          {/* Text */}
          <AnimatedReveal delay={0.2}>
            <p className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-4">Private Client Experience</p>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-6 leading-tight">
              Visit Our Atelier at the Heart of Paris
            </h2>
            <p className="text-[#8A8FA0] leading-relaxed mb-8">
              Step into a world where every detail has been considered. Our private client advisors are available
              six days a week, with exclusive Sunday appointments for discerning clients. Located at 8 Avenue
              Montaigne — Paris&apos;s most prestigious address.
            </p>

            <div className="flex flex-col gap-3 mb-8 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#E8789A]" />
                <span className="text-[#8A8FA0]">Mon–Sat 09:00–19:00</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#E8789A]" />
                <span className="text-[#8A8FA0]">Sunday by private appointment only</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 rounded-full bg-[#E8789A]" />
                <span className="text-[#8A8FA0]">+33 1 44 72 88 00</span>
              </div>
            </div>

            <Link
              href="/experience"
              className="inline-flex items-center gap-3 text-xs tracking-[0.25em] uppercase border border-[#E8789A] text-[#E8789A] px-8 py-3 hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300"
            >
              Reserve a Private Visit
            </Link>
          </AnimatedReveal>
        </div>
      </div>
    </section>
  );
}
