import type { Metadata } from 'next';
import { AnimatedReveal } from '@/components/ui/AnimatedReveal';
import { SectionLabel } from '@/components/ui/SectionLabel';

export const metadata: Metadata = {
  title: 'Mentions Légales',
  description: 'Mentions légales de Sakura Motor Cars SAS — informations légales conformément au droit français.',
};

export default function LegalPage() {
  return (
    <div className="bg-[#080808] min-h-screen pt-28">
      <div className="max-w-[900px] mx-auto px-6 lg:px-12 py-16">
        <AnimatedReveal className="mb-12">
          <SectionLabel>Mentions Légales</SectionLabel>
          <h1 className="font-[Cormorant_Garamond,serif] text-5xl text-[#F0EEE9] font-light italic">
            Informations Légales
          </h1>
        </AnimatedReveal>

        <div className="space-y-10 text-[#8A8FA0] text-sm leading-relaxed">
          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">1. Éditeur du site</h2>
            <p><span className="text-[#F0EEE9]">Raison sociale :</span> Sakura Motor Cars SAS</p>
            <p><span className="text-[#F0EEE9]">Siège social :</span> 8 Avenue Montaigne, 75008 Paris, France</p>
            <p><span className="text-[#F0EEE9]">Directeur de la publication :</span> Kenji Moreau</p>
            <p><span className="text-[#F0EEE9]">SIRET :</span> 912 345 678 00019</p>
            <p><span className="text-[#F0EEE9]">TVA Intracommunautaire :</span> FR 12 912345678</p>
            <p><span className="text-[#F0EEE9]">Téléphone :</span> +33 1 44 72 88 00</p>
            <p><span className="text-[#F0EEE9]">Email :</span> atelier@sakura-motorcars.com</p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">2. Hébergeur</h2>
            <p><span className="text-[#F0EEE9]">Hébergeur :</span> Vercel Inc.</p>
            <p><span className="text-[#F0EEE9]">Adresse :</span> 340 Pine Street Suite 1001, San Francisco, CA 94104, États-Unis</p>
            <p><span className="text-[#F0EEE9]">Site web :</span> https://vercel.com</p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">3. Propriété intellectuelle</h2>
            <p>
              L&apos;ensemble du contenu de ce site (textes, images, vidéos, photographies, logos, marques, icônes) est la propriété exclusive de Sakura Motor Cars SAS, protégé par les lois françaises et internationales relatives à la propriété intellectuelle et au droit d&apos;auteur.
            </p>
            <p className="mt-3">
              © 2025 Sakura Motor Cars SAS. Tous droits réservés. Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable de Sakura Motor Cars SAS.
            </p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">4. Protection des données personnelles (RGPD)</h2>
            <p>
              Conformément au Règlement Général sur la Protection des Données (RGPD) — Règlement (UE) 2016/679 — et à la loi française Informatique et Libertés, vous disposez des droits suivants concernant vos données personnelles :
            </p>
            <ul className="mt-3 space-y-2 list-none">
              {[
                "Droit d'accès à vos données personnelles",
                'Droit de rectification des données inexactes',
                'Droit à l\'effacement ("droit à l\'oubli")',
                'Droit à la limitation du traitement',
                'Droit à la portabilité des données',
                'Droit d\'opposition au traitement',
              ].map((right) => (
                <li key={right} className="flex items-start gap-2">
                  <span className="text-[#E8789A] flex-shrink-0">◆</span>
                  {right}
                </li>
              ))}
            </ul>
            <p className="mt-4">
              Pour exercer ces droits, contactez notre Délégué à la Protection des Données :
              <span className="text-[#F0EEE9]"> dpo@sakura-motorcars.com</span>
            </p>
            <p className="mt-3">
              En cas de réclamation non résolue, vous pouvez saisir la CNIL (Commission Nationale de l&apos;Informatique et des Libertés) à l&apos;adresse : www.cnil.fr
            </p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">5. Politique de cookies</h2>
            <p>
              Ce site utilise des cookies pour améliorer votre expérience de navigation. Les cookies utilisés sont :
            </p>
            <ul className="mt-3 space-y-2 list-none">
              <li className="flex items-start gap-2">
                <span className="text-[#E8789A] flex-shrink-0">◆</span>
                <span><span className="text-[#F0EEE9]">Cookies essentiels :</span> nécessaires au fonctionnement du site. Ils ne peuvent pas être désactivés.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#E8789A] flex-shrink-0">◆</span>
                <span><span className="text-[#F0EEE9]">Cookies analytiques :</span> utilisés via Vercel Analytics pour mesurer l&apos;audience du site de manière anonyme.</span>
              </li>
            </ul>
            <p className="mt-4">
              Vous pouvez désactiver les cookies non essentiels à tout moment via les paramètres de votre navigateur, ou en nous contactant à : privacy@sakura-motorcars.com
            </p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">6. Limitation de responsabilité</h2>
            <p>
              Sakura Motor Cars SAS s&apos;efforce d&apos;assurer l&apos;exactitude et la mise à jour des informations diffusées sur ce site. Toutefois, Sakura Motor Cars SAS ne peut garantir l&apos;exactitude, la précision ou l&apos;exhaustivité des informations mises à disposition sur ce site. En conséquence, Sakura Motor Cars SAS décline toute responsabilité pour toute imprécision, inexactitude ou omission.
            </p>
          </section>

          <div className="h-px bg-white/5" />

          <section>
            <h2 className="font-[Tenor_Sans,sans-serif] text-lg text-[#F0EEE9] mb-4">7. Droit applicable</h2>
            <p>
              Les présentes mentions légales sont régies par le droit français. En cas de litige, les tribunaux français seront seuls compétents.
            </p>
            <p className="mt-3 text-[#8A8FA0]/60 text-xs">Dernière mise à jour : janvier 2025</p>
          </section>
        </div>
      </div>
    </div>
  );
}
