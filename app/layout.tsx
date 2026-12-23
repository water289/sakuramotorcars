import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: {
    default: "Sakura Motor Cars — Ultra-Luxury Automobiles. Paris.",
    template: "%s | Sakura Motor Cars",
  },
  description:
    "Sakura Motor Cars. Ultra-luxury grand tourers and electric SUVs, crafted in Paris. The Phantom, the Kaze, and the Yama. Born in Paris. Driven by Perfection.",
  keywords: [
    "voiture de luxe Paris",
    "luxury car Paris",
    "ultra luxury automobile France",
    "Sakura Motor Cars",
    "berline de luxe Paris 8",
    "voiture électrique luxe France",
    "bespoke luxury car Paris",
    "grand tourer France",
  ],
  metadataBase: new URL('https://sakura-motorcars.com'),
  openGraph: {
    title: "Sakura Motor Cars — Born in Paris. Driven by Perfection.",
    description:
      "Three extraordinary motor cars. Crafted by hand in Paris. The Phantom Grand Tourer, Kaze Sport Coupé, and Yama Electric SUV.",
    url: "https://sakura-motorcars.com",
    siteName: "Sakura Motor Cars",
    locale: "en_FR",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Tenor+Sans&family=Inter:wght@300;400;500&family=Noto+Serif+JP:wght@300;400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
        <CustomCursor />
        <ScrollProgress />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
        </ToastProvider>
      </body>
    </html>
  );
}
