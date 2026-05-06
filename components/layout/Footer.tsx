import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#080808] border-t border-white/5 pt-16 pb-8">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          {/* Col 1 — Brand */}
          <div>
            <div className="mb-6">
              <div className="font-[Noto_Serif_JP,serif] text-3xl text-[#F0EEE9] mb-1">桜</div>
              <div className="font-[Cormorant_Garamond,serif] text-base tracking-[0.35em] text-[#F0EEE9] font-light">
                SAKURA
              </div>
              <div className="font-[Tenor_Sans,sans-serif] text-[0.55rem] tracking-[0.3em] text-[#8A8FA0] mt-0.5">
                MOTOR CARS
              </div>
            </div>
            <p className="text-[#8A8FA0] text-sm leading-relaxed mb-6 font-[Cormorant_Garamond,serif] italic text-base">
              Born in Paris. Driven by Perfection.
            </p>
            <div className="flex gap-4">
              <a href="https://instagram.com/sakuramotorcars" target="_blank" rel="noopener noreferrer"
                className="text-[#8A8FA0] hover:text-[#E8789A] transition-colors duration-300"
                aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg>
              </a>
              <a href="https://youtube.com/sakuramotorcars" target="_blank" rel="noopener noreferrer"
                className="text-[#8A8FA0] hover:text-[#E8789A] transition-colors duration-300"
                aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="currentColor" stroke="none"/></svg>
              </a>
              <a href="https://linkedin.com/company/sakura-motorcars" target="_blank" rel="noopener noreferrer"
                className="text-[#8A8FA0] hover:text-[#E8789A] transition-colors duration-300"
                aria-label="LinkedIn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
            </div>
          </div>

          {/* Col 2 — Models */}
          <div>
            <h3 className="text-xs tracking-[0.3em] uppercase text-[#E8789A] mb-6">Models</h3>
            <ul className="space-y-3">
              {[
                { label: 'Sakura Phantom', href: '/models/sakura-phantom' },
                { label: 'Sakura Kaze', href: '/models/sakura-kaze' },
                { label: 'Sakura Yama', href: '/models/sakura-yama' },
                { label: 'Compare Models', href: '/models' },
                { label: 'Bespoke Programme', href: '/bespoke' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href}
                    className="text-[#8A8FA0] text-sm hover:text-[#F0EEE9] transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Company */}
          <div>
            <h3 className="text-xs tracking-[0.3em] uppercase text-[#E8789A] mb-6">Company</h3>
            <ul className="space-y-3">
              {[
                { label: 'Heritage', href: '/heritage' },
                { label: 'Experience', href: '/experience' },
                { label: 'Contact', href: '/contact' },
                { label: 'Mentions Légales', href: '/legal' },
                { label: 'Private Clients', href: '/clients' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href}
                    className="text-[#8A8FA0] text-sm hover:text-[#F0EEE9] transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#8A8FA0] tracking-wide">
          <p>© 2025 Sakura Motor Cars SAS · 8 Avenue Montaigne, 75008 Paris</p>
          <p>+33 1 44 72 88 00 · atelier@sakura-motorcars.com</p>
        </div>
      </div>
    </footer>
  );
}
