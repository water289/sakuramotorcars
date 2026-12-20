'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email('Valid email required'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || 'Failed to process request.');
        return;
      }
      setSubmitted(true);
      if (result.resetToken) {
        setResetToken(result.resetToken);
      }
    } catch {
      setError('Failed to process request. Please try again.');
    }
  };

  return (
    <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center px-6 py-24">
      <div className="font-[Noto_Serif_JP,serif] text-7xl text-[#E8789A]/30 mb-10">桜</div>
      <p className="text-[#8A8FA0] text-xs tracking-[0.4em] uppercase mb-6">Password Reset</p>
      <h1 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-6 max-w-lg leading-tight">
        {submitted ? 'Reset Instructions' : 'Forgot your password?'}
      </h1>

      {!submitted ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-md w-full">
          {error && (
            <div className="bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px]">
              <p className="text-[#E8789A] text-sm">{error}</p>
            </div>
          )}
          <div>
            <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Email Address</label>
            <input {...register('email')} type="email" className="sakura-input w-full px-4 py-3 text-sm" />
            {errors.email && <p className="text-[#E8789A] text-xs mt-1">{errors.email.message}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-[#E8789A] text-[#080808] py-3.5 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300"
          >
            Send Reset Link
          </button>
          <p className="text-[#8A8FA0] text-xs mt-4 text-center">
            Remember your password?{' '}
            <a href="/login" className="text-[#E8789A] hover:text-[#F2A5BF] transition-colors">
              Sign in
            </a>
          </p>
        </form>
      ) : (
        <div className="bg-[#111218] border border-[#E8789A]/20 p-10 text-center max-w-md w-full">
          <div className="text-[#E8789A] text-4xl mb-4">桜</div>
          <p className="text-[#F0EEE9] font-[Cormorant_Garamond,serif] text-xl italic mb-6">
            If an account exists for that email, a password reset token has been generated.
          </p>
          {resetToken && (
            <div className="bg-[#1C1E26] border border-white/5 p-6 rounded-[1px] mb-6">
              <p className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase mb-2">Reset Token</p>
              <p className="text-[#F0EEE9] text-sm font-mono mb-2">{resetToken}</p>
              <p className="text-[#8A8FA0] text-xs">
                Use this token at the reset URL below (in production, this would be emailed to you):
              </p>
            </div>
          )}
          <p className="text-[#8A8FA0] text-sm">
            Reset URL:{' '}
            <code className="text-[#C9A96E]">
              /reset-password/{resetToken || 'TOKEN'}
            </code>
          </p>
          <p className="text-[#8A8FA0] text-xs mt-4">
            Token expires in 1 hour.
          </p>
          <a
            href="/login"
            className="mt-6 inline-block px-6 py-2.5 text-xs tracking-[0.3em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300"
          >
            Back to Sign In
          </a>
        </div>
      )}
    </div>
  );
}
