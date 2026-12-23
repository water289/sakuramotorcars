'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { useToast } from '@/components/ui/Toast';

const schema = z.object({
  name: z.string().min(2, 'Full name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(6, 'Phone required'),
  model: z.string().min(1, 'Please select a model'),
  budget: z.string().min(1, 'Please select a budget range'),
  country: z.string().min(2, 'Country required'),
  vision: z.string().min(10, 'Please describe your vision').max(500),
  date: z.string().min(1, 'Preferred date required'),
});

type FormData = z.infer<typeof schema>;

const steps = [
  {
    number: '01',
    title: 'The Vision',
    desc: 'A private consultation with our Head of Design in Paris. We listen to your story, your aesthetic, your ambitions — before a single line is drawn.',
  },
  {
    number: '02',
    title: 'The Palette',
    desc: '40,000+ exterior colours matched to any reference. Any leather, suede, wood, carbon, or rare material for every interior surface.',
  },
  {
    number: '03',
    title: 'The Creation',
    desc: '2,400 hours of craftsmanship in our Paris Atelier. Every component hand-inspected. Every stitch deliberate.',
  },
  {
    number: '04',
    title: 'The Delivery',
    desc: 'Your Sakura arrives with a private ceremony at 8 Avenue Montaigne — a moment as extraordinary as the automobile itself.',
  },
];

const gallery = [
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80',
  'https://images.unsplash.com/photo-1542362567-b07e54358753?w=800&q=80',
  'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=800&q=80',
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
  'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&q=80',
];

export function BespokePageClient() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cars, setCars] = useState<{ name: string; slug: string }[]>([]);
  const { showToast } = useToast();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch('/api/cars/public')
      .then((r) => r.json())
      .then((data) => setCars(data.cars || []))
      .catch(() => setCars([]));
  }, []);

  const visionLength = watch('vision', '').length;
  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await fetch('/api/bespoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to submit' }));
        setError(err.error || 'Failed to submit. Please try again.');
        showToast(err.error || 'Failed to submit.', 'error');
        return;
      }
      setSubmitted(true);
      showToast('Bespoke inquiry submitted successfully', 'success');
    } catch {
      setError('Failed to submit. Please try again.');
    }
  };

  return (
    <div className="bg-[#080808] min-h-screen">
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] flex items-end pb-20 px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1920&q=80"
            alt="Bespoke Sakura leather stitching"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <AnimatedReveal>
            <SectionLabel>Atelier Sakura Bespoke</SectionLabel>
            <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic leading-tight">
              The Only Limit is<br />Your Imagination
            </h1>
          </AnimatedReveal>
        </div>
      </section>

      {/* Process timeline */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-16">
            <SectionLabel>The Process</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
              Four Steps to Singularity
            </h2>
          </AnimatedReveal>

          <div className="relative">
            {/* Connecting line */}
            <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-[#E8789A] to-[#C9A96E] hidden lg:block" style={{ left: '2.75rem' }} />

            <div className="space-y-12">
              {steps.map((step, i) => (
                <AnimatedReveal key={step.number} delay={i * 0.15}>
                  <div className="flex gap-8 items-start">
                    <div className="flex-shrink-0 w-20 h-20 border border-[#E8789A]/40 flex items-center justify-center relative z-10 bg-[#080808]">
                      <span className="font-[Cormorant_Garamond,serif] text-2xl text-[#E8789A] italic">{step.number}</span>
                    </div>
                    <div className="pt-4">
                      <h3 className="font-[Tenor_Sans,sans-serif] text-2xl text-[#F0EEE9] mb-3">{step.title}</h3>
                      <p className="text-[#8A8FA0] leading-relaxed max-w-2xl">{step.desc}</p>
                    </div>
                  </div>
                </AnimatedReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-[#111218] py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-12">
            <SectionLabel>Past Commissions</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              Each One Unique
            </h2>
          </AnimatedReveal>
          <div className="masonry-grid">
            {gallery.map((img, i) => (
              <div key={i} className="masonry-item relative overflow-hidden group">
                <div className="relative aspect-[4/3]">
                  <Image
                    src={img}
                    alt={`Bespoke commission ${i + 1}`}
                    fill
                    className="object-cover group-hover:scale-[1.04] transition-transform duration-600"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 to-transparent" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry form */}
      <section className="py-24 px-6 lg:px-12 bg-[#0d0d0d]">
        <div className="max-w-[900px] mx-auto">
          <AnimatedReveal className="text-center mb-12">
            <SectionLabel>Begin Your Commission</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
              Tell Us Your Vision
            </h2>
          </AnimatedReveal>

          {submitted ? (
            <AnimatedReveal>
              <div className="bg-[#111218] border border-[#E8789A]/20 p-16 text-center">
                <div className="font-[Noto_Serif_JP,serif] text-5xl text-[#E8789A] mb-6">桜</div>
                <h3 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-4">
                  Thank you.
                </h3>
                <p className="text-[#8A8FA0] leading-relaxed max-w-md mx-auto">
                  A Sakura Bespoke Advisor will contact you within 48 hours to begin your commission journey.
                </p>
              </div>
            </AnimatedReveal>
          ) : (
            <AnimatedReveal delay={0.1}>
              {error && (
                <div className="bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px] mb-6">
                  <p className="text-[#E8789A] text-sm">{error}</p>
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Full Name</label>
                    <input {...register('name')} className="sakura-input w-full px-4 py-3 text-sm" />
                    {errors.name && <p className="text-[#E8789A] text-xs mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Email Address</label>
                    <input {...register('email')} type="email" className="sakura-input w-full px-4 py-3 text-sm" />
                    {errors.email && <p className="text-[#E8789A] text-xs mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Phone Number</label>
                    <input {...register('phone')} className="sakura-input w-full px-4 py-3 text-sm" />
                    {errors.phone && <p className="text-[#E8789A] text-xs mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Country</label>
                    <input {...register('country')} className="sakura-input w-full px-4 py-3 text-sm" />
                    {errors.country && <p className="text-[#E8789A] text-xs mt-1">{errors.country.message}</p>}
                  </div>
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Model of Interest</label>
                    <select {...register('model')} className="sakura-input w-full px-4 py-3 text-sm bg-[#1C1E26]">
                      <option value="">Select a model</option>
                      {cars.length > 0 ? (
                        cars.map((m) => (
                          <option key={m.slug} value={m.name}>
                            {m.name}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="Sakura Phantom">Sakura Phantom — Grand Tourer</option>
                          <option value="Sakura Kaze">Sakura Kaze — Sport Coupé</option>
                          <option value="Sakura Yama">Sakura Yama — Electric SUV</option>
                        </>
                      )}
                    </select>
                    {errors.model && <p className="text-[#E8789A] text-xs mt-1">{errors.model.message}</p>}
                  </div>
                  <div>
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Budget Range</label>
                    <select {...register('budget')} className="sakura-input w-full px-4 py-3 text-sm bg-[#1C1E26]">
                      <option value="">Select budget</option>
                      <option value="165k-250k">€165,000 – €250,000</option>
                      <option value="250k-400k">€250,000 – €400,000</option>
                      <option value="400k-600k">€400,000 – €600,000</option>
                      <option value="600k+">€600,000+</option>
                    </select>
                    {errors.budget && <p className="text-[#E8789A] text-xs mt-1">{errors.budget.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">
                    Your Vision <span className="text-[#8A8FA0]/50">({visionLength}/500)</span>
                  </label>
                  <textarea
                    {...register('vision')}
                    rows={5}
                    placeholder="Describe your dream Sakura. What colours inspire you? What materials define your taste? What does this commission mean to you?"
                    className="sakura-input w-full px-4 py-3 text-sm resize-none"
                    maxLength={500}
                  />
                  {errors.vision && <p className="text-[#E8789A] text-xs mt-1">{errors.vision.message}</p>}
                </div>

                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Preferred Consultation Date</label>
                  <input
                    {...register('date')}
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="sakura-input w-full px-4 py-3 text-sm"
                  />
                  {errors.date && <p className="text-[#E8789A] text-xs mt-1">{errors.date.message}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#E8789A] text-[#080808] py-4 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300"
                >
                  Begin My Commission
                </button>
              </form>
            </AnimatedReveal>
          )}
        </div>
      </section>
    </div>
  );
}
