import type { Metadata } from 'next';
import { sakuraModels } from '@/lib/models-data';
import { ModelDetailPage } from '@/components/models/ModelDetailPage';

export const metadata: Metadata = {
  title: 'Sakura Phantom — Grand Tourer',
  description: 'The Sakura Phantom. 6.0L Twin-Turbo V12, 650hp, From €289,000. Silence is the loudest statement.',
};

export default function PhantomPage() {
  const model = sakuraModels.find((m) => m.id === 'sakura-phantom')!;
  return <ModelDetailPage model={model} />;
}
