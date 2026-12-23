'use client';
import { useState } from 'react';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { useToast } from '@/components/ui/Toast';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) return;
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Subscription failed. Please try again.');
        showToast(data.error || 'Subscription failed.', 'error');
        return;
      }
      setSubmitted(true);
      setEmail('');
      showToast('Thank you. Welcome to the Inner Circle.', 'success');
    } catch {
      setError('Subscription failed. Please try again.');
    }
  };

  return (
    <section className="bg-[#111218] py-24 px-6 lg:px-12 border-t border-white/5">
      <div className="max-w-[1440px] mx-auto text-center">
        <AnimatedReveal>
          <div className="font-[Noto_Serif_JP,serif] text-4xl text-[#E8789A] mb-6 opacity-60">桜</div>
          <h2 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-4">
            Join the Inner Circle
          </h2>
          <p className="text-[#8A8FA0] max-w-lg mx-auto mb-10 leading-relaxed">
            Receive advance notice of new models, Bespoke launches, and invitations to private events.
          </p>

          {submitted ? (
            <div className="border border-[#E8789A]/30 px-8 py-6 inline-block">
              <p className="text-[#E8789A] text-sm tracking-wider">Thank you. Welcome to the Inner Circle.</p>
              <p className="text-[#8A8FA0] text-xs mt-2">You will receive our next communication shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-0 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="sakura-input flex-1 px-5 py-3.5 text-sm"
                aria-label="Email address"
              />
              <button
                type="submit"
                className="bg-[#E8789A] text-[#080808] px-8 py-3.5 text-xs tracking-[0.25em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300"
              >
                Request Access
              </button>
            </form>
          )}
          {error && (
            <p className="text-[#E8789A] text-xs mt-4" role="alert">{error}</p>
          )}
        </AnimatedReveal>
      </div>
    </section>
  );
}
