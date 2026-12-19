# Design Tokens — Sakura Motor Cars

## Colours (CSS custom properties, `app/globals.css`)

| Token | Hex | Usage |
|---|---|---|
| `--sakura-black` | #080808 | Page background, darkest surfaces |
| `--sakura-charcoal` | #111218 | Card/surface backgrounds, sections |
| `--sakura-steel` | #1C1E26 | Secondary surfaces, form card backgrounds |
| `--sakura-silver` | #8A8FA0 | Muted text, labels, secondary text |
| `--sakura-white` | #F0EEE9 | Primary text (warm white, not pure) |
| `--sakura-blossom` | #E8789A | Cherry blossom pink — signature accent |
| `--sakura-petal` | #F2A5BF | Lighter pink for hover states |
| `--sakura-gold` | #C9A96E | Secondary premium accent |
| `--sakura-gradient` | linear-gradient(135deg, #E8789A 0%, #C9A96E 100%) | Progress bar, gradient text, decorative |

Tailwind theme maps these to `sakura-black`, `sakura-charcoal`, `sakura-steel`, `sakura-silver`, `sakura-white`, `sakura-blossom`, `sakura-petal`, `sakura-gold`.

## Typography (loaded via Google Fonts in `app/layout.tsx`)

| Role | Font | Weights | Usage |
|---|---|---|---|
| Display | Cormorant Garamond | 300, 400, 600, italics | Headings, taglines, model names, prices |
| Heading | Tenor Sans | 400 | Section labels, nav, metadata |
| Body | Inter | 300, 400, 500 | Body text, form labels, small text |
| Accent/Japanese | Noto Serif JP | 300, 400 | `桜` kanji logo mark |

Font family CSS variables: `--font-cormorant`, `--font-tenor`, `--font-inter`, `--font-noto`

## Spacing and layout

- Container max width: `1440px`, centered (`mx-auto`)
- Page padding: `px-6` mobile, `px-12` desktop (`lg:`)
- Section vertical padding: `py-24` (most sections), `py-16` (some home sections)
- Section gap: `space-y-24` between major sections
- Grid gap: `gap-6` (3-col model grid), `gap-8` (2-col split), `gap-16` (hero info), `gap-4`/`gap-3` (tiles)
- Breakpoints: `md:` (768px), `lg:` (1024px)

## Component styles

### Buttons (inline, not using shared `Button` everywhere)

- **Ghost:** `border border-[#E8789A] text-[#F0EEE9] hover:bg-[#E8789A] hover:text-[#080808]`
- **Filled:** `bg-[#E8789A] text-[#080808] hover:bg-[#F2A5BF]`
- **Gold:** `border border-[#C9A96E] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#080808]`
- Shared base: `inline-flex items-center justify-center gap-2 px-8 py-3 text-sm tracking-[0.15em] uppercase font-medium transition-all duration-300 relative overflow-hidden group`

### SectionLabel

`text-[#E8789A] text-xs font-medium tracking-[0.3em] uppercase mb-4`

### Inputs (`.sakura-input`)

`background: rgba(28, 30, 38, 0.8)`, `border: 1px solid rgba(138, 143, 160, 0.3)`, `color: var(--sakura-white)`, focus: `border-color: var(--sakura-blossom)`, placeholder: `var(--sakura-silver)`

### Focus ring

`outline: 2px solid var(--sakura-blossom)`, `outline-offset: 2px` (`:focus-visible`)

### Links

Text `#8A8FA0` → hover `#E8789A`, `transition-colors duration-300`, underline variants with `border-b border-[#8A8FA0]/20 hover:border-[#E8789A]`

## Animations

- **AnimatedReveal:** Framer Motion `useInView`, `once: true`, `margin: '-80px'`, `duration: 0.9`, `ease: [0.16, 1, 0.3, 1]`, `y: 60` up-reveal
- **Hero fadeUp:** staggered `fadeUp(delay)` with `duration: 1.1`, same ease
- **Marquee:** CSS `@keyframes marquee`, 30s linear infinite, `animate-marquee` class
- **Blossom particles:** CSS `@keyframes blossomFall`, rotating falling 🌸 petals, `prefers-reduced-motion` aware
- **Scroll progress:** Fixed 2px gradient bar at top, width animated via scroll state
- **Custom cursor:** Framer Motion spring, pink ring, `mix-blend-difference`, hidden on touch devices
- **Navbar smart-hide:** `motion.header` with `y` animation, transparent → `bg-[rgba(8,8,8,0.88)] backdrop-blur-[20px]` on scroll
- **All animations respect `prefers-reduced-motion`**

## Navbar behaviour

- Fixed top, `z-[1000]`
- Transparent on scroll top, blur dark (`backdrop-blur-[20px]`) + `border-b border-white/5` when scrolled > 80px
- Hides on scroll down (>200px), shows on scroll up
- Active page: pink underline (`bg-[#E8789A]`) + `text-[#E8789A]`
- Mobile: hamburger → full-screen dark overlay, staggered link reveal, shows address + phone

## Footer behaviour

- 3-column grid (Brand, Models, Company)
- Dark bg `#080808`, `border-t border-white/5`
- Bottom bar: copyright + address + phone + email

## How to build a new page that matches

1. Create `app/<route>/page.tsx` (server component by default, add `'use client'` only if interactivity needed)
2. Import `Metadata` from `next` and export `metadata` with title/description
3. Wrap content in `<div className="bg-[#080808] min-h-screen">` with `max-w-[1440px] mx-auto px-6 lg:px-12`
4. Use `SectionLabel` (pink all-caps) above `h1/h2` in `font-[Cormorant_Garamond,serif]` italic, `text-[#F0EEE9]`
5. Use `AnimatedReveal` for scroll-triggered sections
6. Use `sakura-input` class for form inputs, `#E8789A` for primary buttons/accents
7. Import fonts in `app/layout.tsx` if a new font family is needed (prefer existing four)
8. Reuse `Navbar`, `Footer`, `CustomCursor`, `ScrollProgress`, `WhatsAppButton` from `components/layout/`
9. Follow existing heading scale: `text-5xl`/`text-6xl` for h1, `text-4xl`/`text-5xl` for h2, `text-xl`/`text-2xl` for body emphasis
10. All images via `next/image` with `fill`, `object-cover`, `priority` for hero, `sizes` attribute
11. No new UI libraries, fonts, colours, or animation styles without updating this doc and `docs/IMPLEMENTATION_NOTES.md`
