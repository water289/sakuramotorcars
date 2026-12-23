'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { CarModel } from '@/lib/models-data';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { SpecTable } from '@/components/models/SpecTable';
import { ColorSelector } from '@/components/models/ColorSelector';
import { ModelCTA } from '@/components/models/ModelCTA';
import { OrderForm } from '@/components/models/OrderForm';
import { ReviewForm } from '@/components/ui/ReviewForm';

interface ModelDetailPageProps {
  model: CarModel;
}

const featureStories = [
  { title: 'Exterior Design', desc: 'Form follows emotion. Every surface of the {name} has been sculpted to communicate movement, strength, and refinement. The result is automotive architecture that commands attention without demanding it.' },
  { title: 'Performance', desc: 'Engineering without compromise. The drivetrain has been developed to deliver effortless power delivery — a seamless dialogue between driver and machine.' },
  { title: 'Interior', desc: 'The cabin is your sanctuary. Hand-selected materials, precision stitching, and layouts designed around you — because the finest journey begins the moment you are seated.' },
  { title: 'Technology', desc: 'Intelligence integrated invisibly. Our systems work silently to anticipate your preferences, protect your journey, and keep you connected — without ever intruding on the experience.' },
  { title: 'Sustainability', desc: 'Beautiful responsibility. Sakura Motor Cars is committed to carbon neutrality by 2030. Every material is ethically sourced; every process refined for the least environmental impact.' },
];

export function ModelDetailPage({ model }: ModelDetailPageProps) {
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImg(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="bg-[#080808] min-h-screen">
      {/* Hero */}
      <section className="relative h-screen min-h-[700px] flex items-end pb-20 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={model.heroImage}
            alt={model.name}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <AnimatedReveal>
            <p className="text-[#8A8FA0] text-xs tracking-[0.3em] uppercase mb-3">{model.category} · {model.year}</p>
            <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-8xl text-[#F0EEE9] font-light italic mb-3">
              {model.name}
            </h1>
            <p className="font-[Cormorant_Garamond,serif] text-2xl italic text-[#F0EEE9]/70 mb-6 max-w-xl">
              &ldquo;{model.tagline}&rdquo;
            </p>
            <p className="text-[#C9A96E] text-lg tracking-wider mb-8">{model.basePrice}</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => {
                  const item = {
                    carId: model.id,
                    name: model.name,
                    priceDollars: model.purchaseDollars,
                    image: model.heroImage,
                    quantity: 1,
                  };
                  let cart: typeof item[] = [];
                  try {
                    cart = JSON.parse(localStorage.getItem('sakura_cart') || '[]') as typeof item[];
                  } catch {}
                  const existing = cart.find((i) => i.carId === model.id);
                  if (existing) {
                    existing.quantity = (existing.quantity || 1) + 1;
                  } else {
                    cart.push(item);
                  }
                  localStorage.setItem('sakura_cart', JSON.stringify(cart));
                  window.dispatchEvent(new CustomEvent('sakura-cart-updated'));
                  window.dispatchEvent(new CustomEvent('sakura-add-to-cart', { detail: item }));
                }}
                className="flex-1 px-10 py-3.5 text-xs tracking-[0.25em] uppercase border border-[#8A8FA0]/40 text-[#8A8FA0] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300"
              >
                Add to Cart
              </button>
              <Link href="/bespoke" className="px-10 py-3.5 text-xs tracking-[0.25em] uppercase bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF] transition-all duration-300">
                Configure Yours
              </Link>
              <Link href="/experience" className="px-10 py-3.5 text-xs tracking-[0.25em] uppercase border border-[#F0EEE9]/50 text-[#F0EEE9] hover:border-[#E8789A] hover:text-[#E8789A] transition-all duration-300">
                Book a Test Drive
              </Link>
            </div>
          </AnimatedReveal>
        </div>
      </section>

      {/* Key highlights bar */}
      <section className="bg-[#111218] border-y border-white/5">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5">
            {model.highlights.map((h) => (
              <div key={h.label} className="py-8 px-6 text-center">
                <p className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] font-light">{h.label}</p>
                <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mt-2">{h.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature storytelling panels */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-16">
            <SectionLabel>The Story</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
              Every Detail Considered
            </h2>
          </AnimatedReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/5">
            {featureStories.map((story, i) => (
              <AnimatedReveal key={story.title} delay={i * 0.1}>
                <div className="bg-[#080808] p-8 h-full">
                  <div className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-4">0{i + 1}</div>
                  <h3 className="font-[Tenor_Sans,sans-serif] text-xl text-[#F0EEE9] mb-4">{story.title}</h3>
                  <p className="text-[#8A8FA0] text-sm leading-relaxed">
                    {story.desc.replace('{name}', model.name)}
                  </p>
                </div>
              </AnimatedReveal>
            ))}
            {/* Features list */}
            <AnimatedReveal delay={0.5} className="md:col-span-2 lg:col-span-2">
              <div className="bg-[#080808] p-8 h-full">
                <div className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-4">Features</div>
                <h3 className="font-[Tenor_Sans,sans-serif] text-xl text-[#F0EEE9] mb-6">Standard Appointments</h3>
                <ul className="space-y-3">
                  {model.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 text-sm text-[#8A8FA0]">
                      <span className="text-[#E8789A] mt-0.5 flex-shrink-0">◆</span>
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedReveal>
          </div>
        </div>
      </section>

      {/* Specifications */}
      <section className="bg-[#111218] py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Technical Data</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Specifications
            </h2>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <SpecTable specs={model.specs} />
          </AnimatedReveal>
        </div>
      </section>

      {/* Color configurator */}
      <section className="py-24 px-6 lg:px-12 bg-[#0d0d0d]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Personalise</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Choose Your Colour
            </h2>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <ColorSelector colors={model.colors} />
          </AnimatedReveal>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-24 px-6 lg:px-12 bg-[#080808]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Gallery</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Every Angle with Purpose
            </h2>
          </AnimatedReveal>

          <div className="masonry-grid">
            {model.galleryImages.map((img, i) => (
              <div
                key={i}
                className="masonry-item relative overflow-hidden cursor-pointer group"
                onClick={() => setLightboxImg(img)}
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={img}
                    alt={`${model.name} gallery image ${i + 1}`}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-[#080808]/0 group-hover:bg-[#080808]/30 transition-colors duration-300 flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[9000] bg-[#080808]/95 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div className="relative max-w-5xl w-full aspect-[16/10]">
            <Image src={lightboxImg} alt={model.name} fill className="object-contain" sizes="100vw" />
          </div>
          <button
            className="absolute top-6 right-6 text-[#F0EEE9] hover:text-[#E8789A] transition-colors"
            aria-label="Close lightbox"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}

      {/* Order */}
      <section className="py-24 px-6 lg:px-12 bg-[#080808]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Purchase</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Order Your {model.name}
            </h2>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <OrderForm
              carId={model.id}
              name={model.name}
              purchaseDollars={model.purchaseDollars}
              rentPerDayDollars={model.rentPerDayDollars}
            />
          </AnimatedReveal>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-24 px-6 lg:px-12 bg-[#0d0d0d]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Community</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Share Your Experience
            </h2>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <div className="bg-[#111218] border border-white/5 p-8 rounded-[1px] max-w-2xl">
              <ReviewForm carId={model.id} />
            </div>
          </AnimatedReveal>
        </div>
      </section>

      {/* CTA form */}
      <ModelCTA modelName={model.name} />
    </div>
  );
}
