'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/components/ui/Toast';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(6, 'Phone required'),
  date: z.string().min(1, 'Date required'),
});

type FormData = z.infer<typeof schema>;

interface ModelCTAProps {
  modelName: string;
}

export function ModelCTA({ modelName }: ModelCTAProps) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await fetch('/api/test-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, model: modelName }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to submit' }));
        setError(err.error || 'Failed to submit. Please try again.');
        showToast(err.error || 'Failed to submit test drive request.', 'error');
        return;
      }
      setSubmitted(true);
      showToast('Test drive request submitted successfully', 'success');
    } catch {
      setError('Failed to submit. Please try again.');
    }
  };

  return (
    <section className="bg-[#111218] py-24 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-[#E8789A] text-xs tracking-[0.3em] uppercase mb-4">Private Consultation</p>
            <h2 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic mb-6">
              Ready to make it yours?
            </h2>
            <p className="text-[#8A8FA0] leading-relaxed mb-6">
              Our private client advisors will guide you through every detail of the {modelName} — from
              specification to delivery. Schedule a personal consultation at our Paris Atelier.
            </p>
            <div className="border-l-2 border-[#E8789A] pl-4">
              <p className="text-[#F0EEE9] text-sm">8 Avenue Montaigne, 75008 Paris</p>
              <p className="text-[#8A8FA0] text-xs mt-1">+33 1 44 72 88 00 · atelier@sakura-motorcars.com</p>
            </div>
          </div>

          <div className="bg-[#1C1E26] p-8 border border-white/5">
            {error && (
              <div className="bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px] mb-4">
                <p className="text-[#E8789A] text-sm">{error}</p>
              </div>
            )}
            {submitted ? (
              <div className="text-center py-8">
                <div className="text-[#E8789A] text-4xl mb-4">桜</div>
                <h3 className="font-[Cormorant_Garamond,serif] text-2xl text-[#F0EEE9] italic mb-3">
                  Thank you.
                </h3>
                <p className="text-[#8A8FA0] text-sm leading-relaxed">
                  A Sakura private client advisor will contact you within 24 hours to confirm your consultation.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <input {...register('name')} placeholder="Full Name" className="sakura-input w-full px-4 py-3 text-sm" />
                  {errors.name && <p className="text-[#E8789A] text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <input {...register('email')} type="email" placeholder="Email Address" className="sakura-input w-full px-4 py-3 text-sm" />
                  {errors.email && <p className="text-[#E8789A] text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <input {...register('phone')} placeholder="Phone Number" className="sakura-input w-full px-4 py-3 text-sm" />
                  {errors.phone && <p className="text-[#E8789A] text-xs mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <input {...register('date')} type="date" className="sakura-input w-full px-4 py-3 text-sm" min={new Date().toISOString().split('T')[0]} />
                  {errors.date && <p className="text-[#E8789A] text-xs mt-1">{errors.date.message}</p>}
                </div>
                <button type="submit" className="w-full bg-[#E8789A] text-[#080808] py-3.5 text-xs tracking-[0.25em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300">
                  Request Private Consultation
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
