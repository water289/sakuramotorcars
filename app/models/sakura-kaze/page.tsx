import type { Metadata } from 'next';
import { sakuraModels } from '@/lib/models-data';
import { ModelDetailPage } from '@/components/models/ModelDetailPage';

export const metadata: Metadata = {
  title: 'Sakura Kaze — Sport Coupé',
  description: 'The Sakura Kaze. 4.0L Biturbo V8, 510hp, 310 km/h. Beauty that moves at the speed of desire. From €198,000.',
};

export default function KazePage() {
  const model = sakuraModels.find((m) => m.id === 'sakura-kaze')!;
  return <ModelDetailPage model={model} />;
}
