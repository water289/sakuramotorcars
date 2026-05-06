'use client';
import { motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { BlossomParticles } from '@/components/layout/BlossomParticles';

const marqueeItems = [
  'PHANTOM', 'KAZE', 'YAMA', 'ELECTRIC', 'V12', 'PARIS',
  'BESPOKE', 'CRAFTSMANSHIP', 'GRAND TOURER', 'SPORT COUPÉ',
];

export function HeroSection() {
  const shouldReduce = useReducedMotion();

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: shouldReduce ? 0 : 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  });

  return (
    <section className="relative h-screen min-h-[700px] flex flex-col items-center justify-center overflow-hidden">
      {/* Background image fallback */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1920&q=80"
          alt="Sakura Phantom — Ultra-luxury automobile"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>

      {/* Gradient overlay */}
      <div className="hero-overlay absolute inset-0 z-10" />

      {/* Blossom particles */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <BlossomParticles />
      </div>

      {/* Content */}
      <div className="relative z-30 text-center px-4 flex flex-col items-center">
        <motion.div {...fadeUp(0.2)} className="font-[Noto_Serif_JP,serif] text-6xl md:text-8xl text-[#E8789A] mb-3">
          桜
        </motion.div>

        <motion.h1 {...fadeUp(0.4)} className="font-[Cormorant_Garamond,serif] text-5xl md:text-7xl lg:text-8xl tracking-[0.4em] text-[#F0EEE9] font-light">
          SAKURA
        </motion.h1>

        <motion.p {...fadeUp(0.6)} className="font-[Tenor_Sans,sans-serif] text-xs tracking-[0.4em] text-[#8A8FA0] mt-2 mb-8">
          MOTOR CARS
        </motion.p>

        <motion.p {...fadeUp(0.8)} className="font-[Cormorant_Garamond,serif] text-xl md:text-2xl italic text-[#F0EEE9]/80 mb-12 max-w-md">
          Born in Paris. Driven by Perfection.
        </motion.p>

        <motion.div {...fadeUp(1.0)} className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/models"
            className="px-10 py-3.5 text-xs tracking-[0.25em] uppercase border border-[#F0EEE9]/60 text-[#F0EEE9] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-400"
          >
            Discover Our Models
          </Link>
          <Link
            href="/experience"
            className="px-10 py-3.5 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-all duration-300"
          >
            Book a Private Viewing
          </Link>
        </motion.div>
      </div>

      {/* Scroll indicator — bottom left */}
      <motion.div
        {...fadeUp(1.4)}
        className="absolute bottom-10 left-8 z-30 flex flex-col items-center gap-3 hidden md:flex"
      >
        <div className="w-px h-12 bg-gradient-to-b from-transparent to-[#E8789A]" />
        <span className="text-[0.6rem] tracking-[0.4em] uppercase text-[#8A8FA0] rotate-0">SCROLL</span>
      </motion.div>

      {/* Marquee ticker — bottom right area */}
      <div className="absolute bottom-0 left-0 right-0 z-30 py-3 border-t border-white/5 overflow-hidden">
        <div className="flex">
          <div className="animate-marquee whitespace-nowrap flex">
            {[...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="text-[0.6rem] tracking-[0.35em] uppercase text-[#8A8FA0] mx-6">
                {item} <span className="text-[#E8789A]/60 mx-2">·</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
