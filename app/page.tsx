import { HeroSection } from '@/components/home/HeroSection';
import { ModelShowcase } from '@/components/home/ModelShowcase';
import { BrandManifesto } from '@/components/home/BrandManifesto';
import { PerformanceStats } from '@/components/home/PerformanceStats';
import { BespokeTeaser } from '@/components/home/BespokeTeaser';
import { YamaBanner } from '@/components/home/YamaBanner';
import { HeritageBanner } from '@/components/home/HeritageBanner';
import { NewsletterSection } from '@/components/home/NewsletterSection';
import { getPublishedCars } from '@/lib/cars';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const cars = await getPublishedCars();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AutoDealer",
            "name": "Sakura Motor Cars",
            "url": "https://sakura-motorcars.com",
            "description": "Ultra-luxury motor cars crafted in Paris",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "8 Avenue Montaigne",
              "addressLocality": "Paris",
              "postalCode": "75008",
              "addressCountry": "FR"
            },
            "telephone": "+33144728800",
            "openingHours": "Mo-Sa 09:00-19:00",
            "priceRange": "€€€€€",
            "sameAs": [
              "https://instagram.com/sakuramotorcars",
              "https://linkedin.com/company/sakura-motorcars"
            ]
          }),
        }}
      />
      <HeroSection />
      <ModelShowcase cars={cars} />
      <BrandManifesto />
      <PerformanceStats />
      <BespokeTeaser />
      <YamaBanner />
      <HeritageBanner />
      <NewsletterSection />
    </>
  );
}
