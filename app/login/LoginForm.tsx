'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { loginAction } from '@/lib/auth/actions';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginForm = z.infer<typeof loginSchema>;

interface LoginFormProps {
  next: string;
}

export function LoginForm({ next }: LoginFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginForm) {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.set('email', values.email);
    formData.set('password', values.password);
    formData.set('next', next);

    const result = await loginAction(null, formData);

    if (result?.error) {
      setIsSubmitting(false);
      showToast(result.error, 'error');
      return;
    }

    if (result?.success) {
      showToast('Signed in successfully', 'success');
      router.push(result.next);
      router.refresh();
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Email address</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8FA0] size-4" />
          <input
            {...form.register('email')}
            type="email"
            placeholder="you@example.com"
            className="sakura-input w-full pl-10 pr-4 py-3 text-sm"
          />
          {form.formState.errors.email && (
            <p className="text-[#E8789A] text-xs mt-1">{form.formState.errors.email.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-[Tenor_Sans,sans-serif] text-xs tracking-[0.3em] text-[#8A8FA0] uppercase mb-2">Password</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8FA0] size-4" />
          <input
            {...form.register('password')}
            type="password"
            placeholder="••••••••••"
            className="sakura-input w-full pl-10 pr-4 py-3 text-sm"
          />
          {form.formState.errors.password && (
            <p className="text-[#E8789A] text-xs mt-1">{form.formState.errors.password.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase cursor-pointer">
          <a href="/forgot-password" className="text-[#E8789A] hover:text-[#F2A5BF] transition-colors">Forgot password?</a>
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 text-xs tracking-[0.2em] uppercase border border-[#E8789A] text-[#E8789A] hover:bg-[#E8789A] hover:text-[#080808] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin size-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Signing in…
          </span>
        ) : (
          <span className="flex items-center gap-2">
            Sign in <ArrowRight size={16} />
          </span>
        )}
      </button>
    </form>
  );
}
