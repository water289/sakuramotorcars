import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { ClientAccessForm } from '@/components/layout/ClientAccessForm';

export const metadata: Metadata = {
  title: 'Private Clients — Member Portal',
  description: 'Sakura Motor Cars private client portal. Reserved for Sakura owners and commission clients.',
  robots: { index: false, follow: false },
};

export default async function ClientsPage() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="font-[Noto_Serif_JP,serif] text-7xl text-[#E8789A]/30 mb-10">桜</div>
        <h1 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-6 max-w-lg leading-tight">
          Private Client Portal
        </h1>
        <p className="text-[#8A8FA0] text-sm mb-8 max-w-sm">
          Welcome, {user.role === 'admin' ? 'Administrator' : 'Sakura Client'}. This area is reserved for Sakura owners and commission clients.
        </p>
        <a
          href="/account"
          className="bg-[#E8789A] text-[#080808] px-8 py-3.5 text-xs tracking-[0.3em] uppercase font-medium hover:bg-[#F2A5BF] transition-colors duration-300"
        >
          Go to Account
        </a>
      </div>
    );
  }

  return (
    <div className="bg-[#080808] min-h-screen flex flex-col items-center justify-center text-center px-6 py-24">
      <div className="font-[Noto_Serif_JP,serif] text-7xl text-[#E8789A]/30 mb-10">桜</div>
      <p className="text-[#8A8FA0] text-xs tracking-[0.4em] uppercase mb-6">Private Client Portal</p>
      <h1 className="font-[Cormorant_Garamond,serif] text-4xl md:text-5xl text-[#F0EEE9] font-light italic mb-6 max-w-lg leading-tight">
        Access Reserved for Sakura Clients
      </h1>
      <p className="text-[#8A8FA0] text-sm mb-10 max-w-sm">
        Please enter your access code, or contact your private client advisor to request access.
      </p>
      <ClientAccessForm />
      <p className="text-[#8A8FA0]/50 text-xs mt-8 tracking-wider">
        No access code? Contact{' '}
        <a href="mailto:atelier@sakura-motorcars.com" className="text-[#E8789A] hover:text-[#F2A5BF] transition-colors">
          atelier@sakura-motorcars.com
        </a>
      </p>
    </div>
  );
}
