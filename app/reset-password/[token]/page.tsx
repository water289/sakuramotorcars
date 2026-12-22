import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { users as getUsersCollection } from '@/lib/db';
import { ResetPasswordForm } from '@/components/layout/ResetPasswordForm';

export const metadata: Metadata = { title: 'Reset Password' };

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const collection = await getUsersCollection();
  const user = await collection.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center px-6 py-24">
      <div className="font-[Noto_Serif_JP,serif] text-7xl text-[#E8789A]/30 mb-10">桜</div>
      <p className="text-[#8A8FA0] text-xs tracking-[0.4em] uppercase mb-6">Password Reset</p>
      <h1 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-6 max-w-lg leading-tight">
        Enter New Password
      </h1>
      <ResetPasswordForm token={token} />
    </div>
  );
}
