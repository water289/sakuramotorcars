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
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(6, 'Phone required'),
  model: z.string().min(1, 'Select a model'),
  experience: z.string().min(1, 'Select an experience'),
  date: z.string().min(1, 'Date required').refine(
    (d) => new Date(d) > new Date(),
    'Please select a future date'
  ),
  requirements: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const experiences = [
  {
    title: 'The Circuit Experience',
    location: 'Circuit de Monaco',
    desc: 'A private track day at Circuit de Monaco, co-piloted by a Sakura performance instructor. Experience the full capability of your chosen model in a controlled, exhilarating environment.',
    duration: 'Full Day',
    img: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80',
  },
  {
    title: 'The Paris Drive',
    location: 'Avenue Montaigne, Paris',
    desc: 'A 90-minute private road experience through Paris in your chosen Sakura model. From the golden triangle of the 8th arrondissement to the banks of the Seine — Paris as your stage.',
    duration: '90 Minutes',
    img: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80',
  },
];

export function ExperiencePageClient() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cars, setCars] = useState<{ name: string; slug: string }[]>([]);
  const { showToast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch('/api/cars/public')
      .then((r) => r.json())
      .then((data) => setCars(data.cars || []))
      .catch(() => setCars([]));
  }, []);
  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await fetch('/api/test-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          model: data.model,
          message: `Experience: ${data.experience}\nDate: ${data.date}\nRequirements: ${data.requirements || 'None'}`,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to submit' }));
        setError(err.error || 'Failed to submit. Please try again.');
        showToast(err.error || 'Failed to submit.', 'error');
        return;
      }
      setSubmitted(true);
      showToast('Experience reserved successfully', 'success');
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
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=80"
            alt="Driver perspective at speed through Paris at night"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto w-full">
          <AnimatedReveal>
            <SectionLabel>Private Experience</SectionLabel>
            <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic leading-tight">
              Feel It Before<br />You Choose It
            </h1>
          </AnimatedReveal>
        </div>
      </section>

      {/* Two experience options */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="mb-16">
            <SectionLabel>Choose Your Experience</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
              Two Ways to Discover Sakura
            </h2>
          </AnimatedReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {experiences.map((exp, i) => (
              <AnimatedReveal key={exp.title} delay={i * 0.15}>
                <div className="group relative overflow-hidden">
                  <div className="relative aspect-[16/10]">
                    <Image
                      src={exp.img}
                      alt={exp.title}
                      fill
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/30 to-transparent" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-[#E8789A] text-xs tracking-[0.3em] uppercase">{exp.location}</span>
                      <span className="text-[#8A8FA0] text-xs">·</span>
                      <span className="text-[#8A8FA0] text-xs tracking-wider">{exp.duration}</span>
                    </div>
                    <h3 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-3">{exp.title}</h3>
                    <p className="text-[#8A8FA0] text-sm leading-relaxed">{exp.desc}</p>
                  </div>
                </div>
              </AnimatedReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Booking form */}
      <section className="bg-[#111218] py-24 px-6 lg:px-12">
        <div className="max-w-[900px] mx-auto">
          <AnimatedReveal className="text-center mb-12">
            <SectionLabel>Reserve</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
              Reserve My Experience
            </h2>
          </AnimatedReveal>

          {submitted ? (
            <AnimatedReveal>
              <div className="bg-[#1C1E26] border border-[#E8789A]/20 p-16 text-center">
                <div className="font-[Noto_Serif_JP,serif] text-5xl text-[#E8789A] mb-6">桜</div>
                <h3 className="font-[Cormorant_Garamond,serif] text-3xl text-[#F0EEE9] italic mb-4">Your experience is reserved.</h3>
                <p className="text-[#8A8FA0]">A Sakura advisor will confirm your booking within 24 hours.</p>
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
                    <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Preferred Date</label>
                    <input
                      {...register('date')}
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className="sakura-input w-full px-4 py-3 text-sm"
                    />
                    {errors.date && <p className="text-[#E8789A] text-xs mt-1">{errors.date.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-3">Which Model</label>
                  <div className="flex flex-wrap gap-3">
                    {cars.length > 0 ? (
                      cars.map((m) => (
                        <label key={m.slug} className="flex items-center gap-2 cursor-pointer group">
                          <input {...register('model')} type="radio" value={m.name} className="sr-only peer" />
                          <div className="px-5 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#8A8FA0]/30 text-[#8A8FA0] peer-checked:border-[#E8789A] peer-checked:text-[#E8789A] transition-all duration-300">
                            {m.name}
                          </div>
                        </label>
                      ))
                    ) : (
                      ['Sakura Phantom', 'Sakura Kaze', 'Sakura Yama'].map((m) => (
                        <label key={m} className="flex items-center gap-2 cursor-pointer group">
                          <input {...register('model')} type="radio" value={m} className="sr-only peer" />
                          <div className="px-5 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#8A8FA0]/30 text-[#8A8FA0] peer-checked:border-[#E8789A] peer-checked:text-[#E8789A] transition-all duration-300">
                            {m}
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                  {errors.model && <p className="text-[#E8789A] text-xs mt-1">{errors.model.message}</p>}
                </div>

                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-3">Which Experience</label>
                  <div className="flex flex-wrap gap-3">
                    {['The Circuit Experience', 'The Paris Drive'].map((exp) => (
                      <label key={exp} className="flex items-center gap-2 cursor-pointer">
                        <input {...register('experience')} type="radio" value={exp} className="sr-only peer" />
                        <div className="px-5 py-2.5 text-xs tracking-[0.2em] uppercase border border-[#8A8FA0]/30 text-[#8A8FA0] peer-checked:border-[#E8789A] peer-checked:text-[#E8789A] transition-all duration-300">
                          {exp}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.experience && <p className="text-[#E8789A] text-xs mt-1">{errors.experience.message}</p>}
                </div>

                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Special Requirements (optional)</label>
                  <textarea {...register('requirements')} rows={3} className="sakura-input w-full px-4 py-3 text-sm resize-none" />
                </div>

                <button type="submit" className="w-full bg-[#E8789A] text-[#080808] py-4 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300">
                  Reserve My Experience
                </button>
              </form>
            </AnimatedReveal>
          )}
        </div>
      </section>

      {/* Map */}
      <section className="py-24 px-6 lg:px-12 bg-[#0d0d0d]">
        <div className="max-w-[1440px] mx-auto">
          <AnimatedReveal className="text-center mb-12">
            <SectionLabel>Find Us</SectionLabel>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic">
              8 Avenue Montaigne, Paris
            </h2>
          </AnimatedReveal>
          <AnimatedReveal delay={0.1}>
            <div className="relative aspect-[16/7] overflow-hidden border border-white/5">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.3234396085!2d2.3008!3d48.8658!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66fc16e1ef271%3A0x7b74b1c76c4f6cc5!2s8%20Av.%20Montaigne%2C%2075008%20Paris!5e0!3m2!1sen!2sfr!4v1700000000000!5m2!1sen!2sfr"
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'grayscale(1) invert(0.9) contrast(0.9)' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Sakura Motor Cars Showroom Location"
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </AnimatedReveal>
        </div>
      </section>
    </div>
  );
}
