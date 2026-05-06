import type { Metadata } from 'next';
import { ExperiencePageClient } from '@/components/pages/ExperiencePageClient';

export const metadata: Metadata = {
  title: 'Experience — Book a Test Drive',
  description: 'Feel the Sakura before you choose it. Circuit de Monaco private track day or 90-minute Paris road experience. Reserve your test drive.',
};

export default function ExperiencePage() {
  return <ExperiencePageClient />;
}
