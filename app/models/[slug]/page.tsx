import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCarBySlug } from '@/lib/cars';
import { trackCarView } from '@/lib/actions/views';
import { ModelDetailPage } from '@/components/models/ModelDetailPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) {
    notFound();
  }
  return {
    title: `${car.name} — ${car.subtitle}`,
    description: `${car.tagline}. From ${car.basePrice}.`,
  };
}

export default async function ModelDetailPageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const car = await getCarBySlug(slug);
  if (!car) {
    notFound();
  }

  // Non-blocking view tracking
  trackCarView(car.id).catch(() => { /* ignore tracking errors */ });

  return <ModelDetailPage model={car} />;
}
