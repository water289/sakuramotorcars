import type { Metadata } from 'next';
import { sakuraModels } from '@/lib/models-data';
import { ModelDetailPage } from '@/components/models/ModelDetailPage';

export const metadata: Metadata = {
  title: 'Sakura Yama — Electric SUV',
  description: 'The Sakura Yama. 680hp Dual Motor, 620km WLTP range, 0g CO₂. The future, refined to perfection. From €165,000.',
};

export default function YamaPage() {
  const model = sakuraModels.find((m) => m.id === 'sakura-yama')!;
  return <ModelDetailPage model={model} />;
}
