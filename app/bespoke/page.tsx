import type { Metadata } from 'next';
import { BespokePageClient } from '@/components/pages/BespokePageClient';

export const metadata: Metadata = {
  title: 'Bespoke — Atelier Sakura',
  description: 'Commission your perfect Sakura. 40,000+ exterior colours, any interior material, 2,400 hours of Parisian craftsmanship. The Bespoke programme has no catalogue — only possibilities.',
};

export default function BespokePage() {
  return <BespokePageClient />;
}
