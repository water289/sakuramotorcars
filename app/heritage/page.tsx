import type { Metadata } from 'next';
import Image from 'next/image';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { BlossomDivider } from '@/components/ui/BlossomDivider';

export const metadata: Metadata = {
  title: 'Heritage — Born in Paris',
  description: 'The story of Sakura Motor Cars — from Kenji Moreau\'s founding vision in 2019 to the Paris Atelier of today. Born in Paris. Driven by Perfection.',
};

const timeline = [
  { year: '2019', event: 'Kenji Moreau founds Sakura Motor Cars SAS in Paris. The vision: an automobile worthy of Avenue Montaigne.' },
  { year: '2021', event: 'The first Sakura prototype — codenamed "Hanami" — completes its first test circuit. The design language is set.' },
  { year: '2023', event: 'Sakura opens its Atelier at 8 Avenue Montaigne. The Phantom Grand Tourer is unveiled to invited clients.' },
  { year: '2025', event: 'The full trio launches: Phantom, Kaze, and Yama. Sakura delivers to 28 countries. The electric era begins.' },
];

export default function HeritagePage() {
  return (
    <div className="bg-[#080808] min-h-screen">
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px] flex items-end pb-16 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1920&q=80"
            alt="Sakura Motor Cars heritage"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <AnimatedReveal>
            <SectionLabel>Our Story</SectionLabel>
            <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic">
              Born in Paris
            </h1>
          </AnimatedReveal>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24 space-y-24">

        {/* The Origin */}
        <AnimatedReveal>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <SectionLabel>01 — The Origin</SectionLabel>
              <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-6">
                A Dream Born of Two Cultures
              </h2>
              <p className="text-[#8A8FA0] leading-relaxed mb-4">
                In 2019, designer Kenji Moreau left his position at a leading luxury house in Tokyo to pursue a singular dream: to create a motor car worthy of Paris&apos;s Boulevard des Maisons de Luxe.
              </p>
              <p className="text-[#8A8FA0] leading-relaxed">
                The concept was radical — to fuse Japanese minimalist philosophy with French haute couture sensibility. Not merely to combine aesthetics, but to create something that had never existed: an automobile that whispers beauty as loudly as it speaks performance.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80"
                alt="Kenji Moreau designing the first Sakura"
                fill
                className="object-cover grayscale"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </AnimatedReveal>

        <BlossomDivider />

        {/* The Philosophy */}
        <AnimatedReveal>
          <div className="text-center max-w-3xl mx-auto">
            <SectionLabel>02 — The Philosophy</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-8">
              The Cherry Blossom Principle
            </h2>
            <div className="font-[Noto_Serif_JP,serif] text-6xl text-[#E8789A]/40 mb-6">桜</div>
            <p className="text-[#8A8FA0] leading-relaxed text-lg mb-6">
              The sakura — the Japanese cherry blossom — blooms for only two weeks each year. Its beauty is absolute precisely because it is brief, unrepeatable. This is the philosophy at the heart of every automobile we create.
            </p>
            <p className="text-[#8A8FA0] leading-relaxed">
              Each Sakura motor car is built as if it were the last. Not for mass production, not for compromise — but for the singular owner who understands that the finest things in life exist at the intersection of beauty and brevity.
            </p>
          </div>
        </AnimatedReveal>

        <BlossomDivider />

        {/* The Craft */}
        <AnimatedReveal>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative aspect-[4/3] overflow-hidden lg:order-last">
              <Image
                src="https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80"
                alt="Craftsmen at the Sakura Atelier"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div>
              <SectionLabel>03 — The Craft</SectionLabel>
              <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-6">
                2,400 Hours of Purpose
              </h2>
              <p className="text-[#8A8FA0] leading-relaxed mb-4">
                Every Sakura Phantom requires 2,400 hours of hand-craftsmanship. 127 quality inspections are performed at every stage. Our master craftsmen have trained for a minimum of seven years before touching a single Sakura panel.
              </p>
              <p className="text-[#8A8FA0] leading-relaxed mb-6">
                Materials are sourced from the finest suppliers in France, Italy, Japan, and Scotland. Every hide is selected by hand. Every wood veneer is matched for grain continuity. Nothing is left to chance.
              </p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { num: '127', label: 'Quality Checks' },
                  { num: '2,400', label: 'Craft Hours' },
                  { num: '7+', label: 'Years Training' },
                ].map((stat) => (
                  <div key={stat.label} className="text-center border-t border-[#E8789A]/20 pt-4">
                    <p className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9]">{stat.num}</p>
                    <p className="text-[#8A8FA0] text-xs tracking-wider mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </AnimatedReveal>

        <BlossomDivider />

        {/* The Future */}
        <AnimatedReveal>
          <div className="text-center max-w-3xl mx-auto">
            <SectionLabel>04 — The Future</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-8">
              Sustainable Perfection
            </h2>
            <p className="text-[#8A8FA0] leading-relaxed text-lg mb-4">
              By 2027, every Sakura will be available in full-electric configuration. By 2030, our Paris Atelier will be carbon neutral — powered entirely by renewable energy, with zero waste to landfill.
            </p>
            <p className="text-[#8A8FA0] leading-relaxed">
              Beauty that does not cost the earth. We believe these are not contradictions — they are the only future worth pursuing.
            </p>
          </div>
        </AnimatedReveal>

        <BlossomDivider />

        {/* Timeline */}
        <AnimatedReveal>
          <SectionLabel>Timeline</SectionLabel>
          <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic mb-12">
            The Sakura Story
          </h2>
          <div className="relative">
            <div className="absolute top-8 left-0 right-0 h-px timeline-line hidden lg:block" />
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {timeline.map((item, i) => (
                <AnimatedReveal key={item.year} delay={i * 0.15}>
                  <div className="relative">
                    <div className="hidden lg:block absolute -top-[2.35rem] left-0 w-4 h-4 rounded-full bg-[#E8789A] border-2 border-[#080808]" />
                    <p className="font-[Cormorant_Garamond,serif] text-4xl text-[#E8789A] mb-4 italic">{item.year}</p>
                    <p className="text-[#8A8FA0] text-sm leading-relaxed">{item.event}</p>
                  </div>
                </AnimatedReveal>
              ))}
            </div>
          </div>
        </AnimatedReveal>

      </div>
    </div>
  );
}
