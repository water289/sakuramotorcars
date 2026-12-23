'use client';
import { useState } from 'react';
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
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(10, 'Message required'),
});

type FormData = z.infer<typeof schema>;

const contacts = [
  {
    title: 'Atelier Paris',
    lines: [
      '8 Avenue Montaigne, 75008 Paris',
      '+33 1 44 72 88 00',
      'atelier@sakura-motorcars.com',
      'Mon–Sat 09:00–19:00',
      'Sunday by private appointment',
    ],
  },
  {
    title: 'Bespoke Inquiries',
    lines: [
      'bespoke@sakura-motorcars.com',
      '48-hour response commitment',
      'Private consultations available',
    ],
  },
  {
    title: 'Press & Media',
    lines: [
      'press@sakura-motorcars.com',
      'High-resolution press assets',
      'available upon request',
    ],
  },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to send message' }));
        setError(err.error || 'Failed to send message. Please try again.');
        showToast(err.error || 'Failed to send message.', 'error');
        return;
      }
      setSubmitted(true);
      showToast('Message sent successfully', 'success');
    } catch {
      setError('Failed to send message. Please try again.');
    }
  };

  return (
    <div className="bg-[#080808] min-h-screen pt-28">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16">
        <AnimatedReveal className="mb-16">
          <SectionLabel>Get in Touch</SectionLabel>
          <h1 className="font-[Cormorant_Garamond,serif] text-6xl md:text-7xl text-[#F0EEE9] font-light italic">
            We Are at Your Service
          </h1>
        </AnimatedReveal>

        {/* 3-column info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {contacts.map((c, i) => (
            <AnimatedReveal key={c.title} delay={i * 0.1}>
              <div className="border-t border-[#E8789A]/30 pt-8">
                <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">{c.title}</h2>
                <div className="space-y-2">
                  {c.lines.map((line) => (
                    <p key={line} className="text-[#8A8FA0] text-sm leading-relaxed">{line}</p>
                  ))}
                </div>
              </div>
            </AnimatedReveal>
          ))}
        </div>

        {/* Map */}
        <AnimatedReveal className="mb-20">
          <div className="relative aspect-[21/9] overflow-hidden border border-white/5">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.3234396085!2d2.3008!3d48.8658!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66fc16e1ef271%3A0x7b74b1c76c4f6cc5!2s8%20Av.%20Montaigne%2C%2075008%20Paris!5e0!3m2!1sen!2sfr!4v1700000000000!5m2!1sen!2sfr"
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'grayscale(1) invert(0.85) contrast(0.9)' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Sakura Motor Cars — 8 Avenue Montaigne, Paris"
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </AnimatedReveal>

        {/* Contact form + socials */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <AnimatedReveal>
            <h2 className="font-[Cormorant_Garamond,serif] text-4xl text-[#F0EEE9] font-light italic mb-8">
              Send a Message
            </h2>
            {submitted ? (
              <div className="bg-[#111218] border border-[#E8789A]/20 p-10 text-center">
                <div className="text-[#E8789A] text-4xl mb-4">桜</div>
                <p className="text-[#F0EEE9] font-[Cormorant_Garamond,serif] text-xl italic">Thank you. We will be in touch shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {error && (
                  <div className="bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px]">
                    <p className="text-[#E8789A] text-sm">{error}</p>
                  </div>
                )}
                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Your Name</label>
                  <input {...register('name')} className="sakura-input w-full px-4 py-3 text-sm" />
                  {errors.name && <p className="text-[#E8789A] text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Email Address</label>
                  <input {...register('email')} type="email" className="sakura-input w-full px-4 py-3 text-sm" />
                  {errors.email && <p className="text-[#E8789A] text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Subject</label>
                  <select {...register('subject')} className="sakura-input w-full px-4 py-3 text-sm bg-[#1C1E26]">
                    <option value="">Select a subject</option>
                    <option value="Model Inquiry">Model Inquiry</option>
                    <option value="Bespoke Commission">Bespoke Commission</option>
                    <option value="Test Drive Booking">Test Drive Booking</option>
                    <option value="Press & Media">Press &amp; Media</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                  {errors.subject && <p className="text-[#E8789A] text-xs mt-1">{errors.subject.message}</p>}
                </div>
                <div>
                  <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Message</label>
                  <textarea {...register('message')} rows={5} className="sakura-input w-full px-4 py-3 text-sm resize-none" />
                  {errors.message && <p className="text-[#E8789A] text-xs mt-1">{errors.message.message}</p>}
                </div>
                <button type="submit" className="w-full bg-[#E8789A] text-[#080808] py-3.5 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300">
                  Send Message
                </button>
              </form>
            )}
          </AnimatedReveal>

          {/* Socials + info */}
          <AnimatedReveal delay={0.2}>
            <div className="space-y-8">
              <div>
                <h3 className="font-[Tenor_Sans,sans-serif] text-xl text-[#F0EEE9] mb-4">Follow Sakura</h3>
                <div className="flex gap-5">
                  {[
                    { label: 'Instagram', href: 'https://instagram.com/sakuramotorcars' },
                    { label: 'YouTube', href: 'https://youtube.com/sakuramotorcars' },
                    { label: 'LinkedIn', href: 'https://linkedin.com/company/sakura-motorcars' },
                  ].map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer"
                      className="text-xs tracking-[0.2em] uppercase text-[#8A8FA0] hover:text-[#E8789A] transition-colors duration-300 border-b border-[#8A8FA0]/20 hover:border-[#E8789A] pb-0.5">
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/5 pt-8">
                <Image
                  src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&q=80"
                  alt="Sakura Atelier Paris"
                  width={600}
                  height={400}
                  className="w-full object-cover aspect-[4/3]"
                />
              </div>
            </div>
          </AnimatedReveal>
        </div>
      </div>
    </div>
  );
}
