'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { resetPasswordAction } from '@/lib/auth/actions';

const schema = z.object({
  password: z.string().min(10, 'Password must be at least 10 characters.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    const formData = new FormData();
    formData.set('token', token);
    formData.set('password', data.password);
    formData.set('confirmPassword', data.confirmPassword);

    const result = await resetPasswordAction(formData);
    if (result?.error) {
      setError(result.error);
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-[#111218] border border-[#E8789A]/20 p-10 text-center max-w-md w-full">
        <div className="text-[#E8789A] text-4xl mb-4">桜</div>
        <p className="text-[#F0EEE9] font-[Cormorant_Garamond,serif] text-xl italic">
          Your password has been reset successfully.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-md w-full">
      {error && (
        <div className="bg-[#1C1E26] border border-[#E8789A]/30 p-4 rounded-[1px]">
          <p className="text-[#E8789A] text-sm">{error}</p>
        </div>
      )}
      <div>
        <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">New Password</label>
        <input {...register('password')} type="password" className="sakura-input w-full px-4 py-3 text-sm" />
        {errors.password && <p className="text-[#E8789A] text-xs mt-1">{errors.password.message}</p>}
      </div>
      <div>
        <label className="text-[#8A8FA0] text-xs tracking-[0.2em] uppercase block mb-2">Confirm Password</label>
        <input {...register('confirmPassword')} type="password" className="sakura-input w-full px-4 py-3 text-sm" />
        {errors.confirmPassword && <p className="text-[#E8789A] text-xs mt-1">{errors.confirmPassword.message}</p>}
      </div>
      <button
        type="submit"
        className="w-full bg-[#E8789A] text-[#080808] py-3.5 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300"
      >
        Reset Password
      </button>
      <p className="text-[#8A8FA0] text-xs mt-4 text-center">
        Token expires in 1 hour.
      </p>
    </form>
  );
}
