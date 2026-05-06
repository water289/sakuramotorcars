'use client';
import Image from 'next/image';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { Button } from '@/components/ui/Button';

const tiles = [
  {
    label: 'Exterior Colour',
    desc: '40,000+ custom colours, matched to any reference',
    img: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=600&q=80',
  },
  {
    label: 'Interior Trim',
    desc: 'Any leather, suede, wood, or carbon for every surface',
    img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80',
  },
  {
    label: 'Monogramming',
    desc: 'Your initials, crest, or personal motif — everywhere',
    img: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=80',
  },
];

export function BespokeTeaser() {
  return (
    <section className="bg-[#0d0d0d] py-24 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <AnimatedReveal className="mb-16 max-w-2xl">
          <SectionLabel>Atelier Sakura</SectionLabel>
          <h2 className="font-[Cormorant_Garamond,serif] text-5xl md:text-6xl text-[#F0EEE9] font-light italic mb-6">
            Your Vision. Our Obsession.
          </h2>
          <p className="text-[#8A8FA0] leading-relaxed text-base">
            Every Sakura can be yours alone. Commission a colour matched to your most treasured painting.
            Request an interior in your family tartan. The Bespoke programme has no catalogue — only possibilities.
          </p>
        </AnimatedReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {tiles.map((tile, i) => (
            <AnimatedReveal key={tile.label} delay={i * 0.15}>
              <div className="relative aspect-[4/5] overflow-hidden group">
                <Image
                  src={tile.img}
                  alt={tile.label}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[#E8789A] text-xs tracking-[0.25em] uppercase mb-2">{tile.label}</p>
                  <p className="text-[#F0EEE9]/80 text-sm leading-relaxed">{tile.desc}</p>
                </div>
              </div>
            </AnimatedReveal>
          ))}
        </div>

        <AnimatedReveal delay={0.4}>
          <Button href="/bespoke" variant="ghost">Begin Your Commission</Button>
        </AnimatedReveal>
      </div>
    </section>
  );
}
