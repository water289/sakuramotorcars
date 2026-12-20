'use client';

import { useState } from 'react';

export function ClientAccessForm() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/clients/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode: code }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        window.location.href = '/clients';
      } else {
        setError(data.error || 'Invalid access code.');
      }
    } catch {
      setError('Invalid access code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex gap-0 max-w-sm w-full">
        <input
          type="password"
          placeholder="Access code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="sakura-input flex-1 px-5 py-3.5 text-sm text-center tracking-[0.3em]"
          aria-label="Client access code"
          disabled={submitting}
        />
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="bg-[#E8789A] text-[#080808] px-6 py-3.5 text-xs tracking-[0.2em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Verifying…' : 'Enter'}
        </button>
      </div>
      {error && (
        <p className="text-[#E8789A] text-sm mt-4">{error}</p>
      )}
    </>
  );
}
