# Phase 0 Audit — Sakura Motor Cars

## Framework and version

- **Framework:** Next.js 16.2.4 (App Router), React 19.2.4, ReactDOM 19.2.4
- **Package manager:** npm (package-lock.json present)
- **Language:** TypeScript 5.x, strict mode
- **Linting:** ESLint 9 with `eslint-config-next` (core-web-vitals + typescript rules)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`), CSS variables in `app/globals.css`
- **Animations:** Framer Motion 12.38.0
- **Icons:** Lucide React 1.14.0
- **Forms:** React Hook Form 7.75.0 + Zod 4.4.3 (`@hookform/resolvers` 5.2.2)
- **Images:** Next.js `<Image>` with `next/image`, remote patterns for `images.unsplash.com` and `plus.unsplash.com`
- **Sitemap:** `next-sitemap` 4.2.3 (`next-sitemap.config.js`)
- **Deployment:** Vercel (vercel.json), live at sakuramotorcars.vercel.app

## Routes and pages

| Route | Page | Notes |
|---|---|---|
| `/` | `app/page.tsx` | Homepage: HeroSection, ModelShowcase, BrandManifesto, PerformanceStats, BespokeTeaser, YamaBanner, HeritageBanner, NewsletterSection |
| `/models` | `app/models/page.tsx` | All models overview + comparison table |
| `/models/sakura-phantom` | `app/models/sakura-phantom/page.tsx` | Phantom detail (client component via ModelDetailPage) |
| `/models/sakura-kaze` | `app/models/sakura-kaze/page.tsx` | Kaze detail |
| `/models/sakura-yama` | `app/models/sakura-yama/page.tsx` | Yama detail |
| `/bespoke` | `app/bespoke/page.tsx` | Bespoke commission form (BespokePageClient) |
| `/experience` | `app/experience/page.tsx` | Test drive booking (ExperiencePageClient) |
| `/heritage` | `app/heritage/page.tsx` | Brand story + timeline |
| `/contact` | `app/contact/page.tsx` | Contact info + form + map |
| `/legal` | `app/legal/page.tsx` | Mentions Légales (French law) |
| `/clients` | `app/clients/page.tsx` | Private client portal (noindex) |

Layout: `app/layout.tsx` (root, includes Navbar, Footer, CustomCursor, ScrollProgress, WhatsAppButton).

## Shared components

**Layout:** `components/layout/Navbar.tsx`, `Footer.tsx`, `CustomCursor.tsx`, `ScrollProgress.tsx`, `WhatsAppButton.tsx`, `BlossomParticles.tsx`

**UI:** `components/ui/SectionLabel.tsx`, `Button.tsx`, `BlossomDivider.tsx`, `AnimatedReveal.tsx`

**Home:** `components/home/HeroSection.tsx`, `ModelShowcase.tsx`, `BrandManifesto.tsx`, `PerformanceStats.tsx`, `BespokeTeaser.tsx`, `YamaBanner.tsx`, `HeritageBanner.tsx`, `NewsletterSection.tsx`

**Models:** `components/models/ModelDetailPage.tsx`, `ModelCTA.tsx`, `ColorSelector.tsx`, `SpecTable.tsx`

**Pages:** `components/pages/BespokePageClient.tsx`, `ExperiencePageClient.tsx`

## Hard-coded content

All car data lives in `lib/models-data.ts` (3 models: Phantom, Kaze, Yama) with specs, features, colours, images, pricing. The home page sections pull from `sakuraModels` directly. Model detail pages use `ModelDetailPage` which reads from `sakuraModels`. No database layer exists yet.

## Existing forms

1. **Contact** (`app/contact/page.tsx`, client): Name, Email, Subject, Message. Submit sets local `submitted` state; no backend.
2. **Bespoke** (`components/pages/BespokePageClient.tsx`): Name, Email, Phone, Model, Budget, Country, Vision (max 500), Date. Submit sets local state; no backend.
3. **Experience** (`components/pages/ExperiencePageClient.tsx`): Name, Email, Phone, Model, Experience, Date (future-only), Requirements. Submit sets local state; no backend.
4. **Inner Circle newsletter** (`components/home/NewsletterSection.tsx`): Email only. Submit sets local state; no backend.
5. **Clients access** (`app/clients/page.tsx`): Password input, no backend.

## Styling system

- Tailwind CSS v4 with `@import "tailwindcss"` in `app/globals.css`
- CSS custom properties: `--sakura-black` (#080808), `--sakura-charcoal` (#111218), `--sakura-steel` (#1C1E26), `--sakura-silver` (#8A8FA0), `--sakura-white` (#F0EEE9), `--sakura-blossom` (#E8789A), `--sakura-petal` (#F2A5BF), `--sakura-gold` (#C9A96E), `--sakura-gradient` (135deg pink→gold)
- Tailwind theme maps these to `sakura-*` colors and font families (`cormorant`, `tenor`, `inter`, `noto`)
- Custom CSS in globals.css: marquee animation, blossom particles, scroll progress bar, section reveal, card blossom overlay, input styles, spec table rows, color swatches, masonry grid, timeline line, gradient text
- Dark-only theme, no light mode
- `* { cursor: none }` with `pointer: coarse` override to `auto`

## Image handling

- `next/image` with `fill` and `object-cover` throughout
- Remote patterns in `next.config.ts`: `images.unsplash.com`, `plus.unsplash.com`
- All car imagery sourced from Unsplash URLs

## MongoDB Atlas / env vars

- No MongoDB driver currently installed; no database layer exists
- `vercel.json` and `next.config.ts` contain no MongoDB configuration
- Master prompt specifies: `MONGODB_URI` (Atlas connection string, from Vercel Atlas integration + `vercel env pull` to `.env.local`), `MONGODB_DB` (`sakura` production, `sakura_dev` dev/preview), `AUTH_SECRET` (32+ random bytes), `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` (local only)
- `.env.example` to be created with names only; `.env*` already git-ignored
