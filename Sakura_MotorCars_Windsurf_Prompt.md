# Sakura Motor Cars — Full Website Build Prompt for Windsurf
### Complete lifecycle: Architecture → Design System → Car Lineup → Code → Deploy
### Inspired by: Rolls-Royce, Mercedes-Benz, BMW, Porsche, Volkswagen, Ford

---

## 🧠 BRAND BRIEF & BUSINESS PLAN

**Brand Name:** Sakura Motor Cars
**Tagline:** *"Born in Paris. Driven by Perfection."*
**Brand Philosophy:** Sakura (桜 — Japanese for cherry blossom) represents fleeting beauty, precision engineering, and refined elegance. The brand fuses Japanese minimalist philosophy with French haute couture sensibility to create ultra-luxury motor cars — the spiritual child of Tokyo's precision and Paris's taste.

**Business Position:**
- Ultra-luxury segment (above BMW/Mercedes, competing with Rolls-Royce, Bentley, Maserati)
- French headquarters, sold globally, primary market: France + Western Europe
- Three vehicle lines: Grand Tourer (flagship), Sport Coupé, and Electric SUV
- Revenue model: Direct-to-client sales + Bespoke Commission program + Test drive bookings

**Target Audience (France-Primary):**
- Age: 35–65, HNWIs (High Net Worth Individuals)
- Average luxury car price in France projected at $125,000 in 2025 — price all models accordingly
- Paris has the highest concentration of high-net-worth individuals in Europe — lean into exclusivity
- French luxury buyers prioritize connectivity, smart technology, and autonomous driving features
- SUV is the fastest-growing luxury vehicle segment in France — make the SUV the hero model
- Psychographics: Refined, culturally sophisticated, sustainability-conscious, status-driven, design-obsessed

**Business Details:**
- **Address:** 8 Avenue Montaigne, 75008 Paris, France (Paris's most prestigious golden triangle, avenue of haute couture)
- **Phone:** +33 1 44 72 88 00
- **Email:** atelier@sakura-motorcars.com
- **Showroom Hours:** Mon–Sat 09:00–19:00 | Sunday by private appointment only

---

## 🎨 DESIGN DIRECTION — "Dark Sakura"

### Aesthetic Identity
This is a **cinematic dark luxury** website. Think: Rolls-Royce meets Polestar meets a Paris fashion house. Dark, confident, restrained — with unexpected flashes of cherry blossom pink as the sole accent. No clutter. No noise. Every pixel earns its place.

Reference sites to study aesthetically:
- Rolls-Royce (cinematic full-screen, silence = prestige)
- Porsche Racing (performance drama)
- Mercedes-Benz (clean dark luxury, model storytelling)
- BMW (precision, tech, editorial)

### Color Palette
```css
:root {
  --sakura-black:    #080808;   /* Near-black background */
  --sakura-charcoal: #111218;   /* Card/surface backgrounds */
  --sakura-steel:    #1C1E26;   /* Secondary surfaces */
  --sakura-silver:   #8A8FA0;   /* Muted text, labels */
  --sakura-white:    #F0EEE9;   /* Primary text — warm white, not pure */
  --sakura-blossom:  #E8789A;   /* Cherry blossom pink — THE signature accent */
  --sakura-petal:    #F2A5BF;   /* Lighter pink for hover states */
  --sakura-gold:     #C9A96E;   /* Secondary premium accent */
  --sakura-gradient: linear-gradient(135deg, #E8789A 0%, #C9A96E 100%);
}
```

### Typography
```
Display font:    "Cormorant Garamond" — ultra-thin to bold, editorial and aristocratic
Heading font:    "Tenor Sans" — geometric, modern, confident
Body font:       "Inter" — clean, readable at small sizes
Accent/Japanese: "Noto Serif JP" — for the 桜 logo mark and Japanese-inspired accents
```
Load all via Google Fonts.

### Motion Language
- **Page load:** Full black screen → logo fade in → dissolve to hero (Rolls-Royce style)
- **Scroll:** Parallax on hero. Sections reveal with a cinematic upward drift (60px, 0.9s ease)
- **Hover on cars:** Subtle zoom (scale 1.02), a pink blossom shimmer overlay appears briefly
- **Cursor:** Custom cursor — small circle that enlarges on hover over links/buttons. Pink on dark surfaces.
- **Navigation:** Appears from top on scroll down, disappears on scroll up (smart hide)
- **Car model pages:** Horizontal scroll storytelling (like BMW model pages) with pinned sections
- All animations respect `prefers-reduced-motion`

### Logo Treatment
- `桜` (kanji, in Noto Serif JP) + `SAKURA` (in Cormorant Garamond, tracked wide) + `MOTOR CARS` (in Tenor Sans, tiny, below)
- Rendered as SVG, white on dark, blossom-pink on white backgrounds

---

## 🏗️ TECH STACK

- **Framework:** Next.js 14 (App Router) with TypeScript
- **Styling:** Tailwind CSS + custom CSS variables
- **Animation:** Framer Motion (page transitions, scroll effects, car reveal animations)
- **3D/WebGL:** Three.js or `@react-three/fiber` — for the rotating car model on homepage hero
- **Cursor:** Custom cursor component with Framer Motion
- **Forms:** React Hook Form + Zod
- **Maps:** Google Maps Embed (showroom location)
- **Video:** Native HTML5 video (autoplay, muted, loop) for hero background
- **Icons:** Lucide React
- **Fonts:** Google Fonts
- **Image optimization:** Next.js `<Image>` with WebP, blurDataURL placeholders
- **SEO:** Next.js Metadata API, JSON-LD (Car + Organization schemas)
- **Analytics:** Vercel Analytics
- **Deployment:** Vercel

---

## 📁 PROJECT STRUCTURE

```
sakura-motorcars/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                      # Homepage
│   ├── models/
│   │   ├── page.tsx                  # All models overview
│   │   ├── sakura-phantom/page.tsx   # Grand Tourer model page
│   │   ├── sakura-kaze/page.tsx      # Sport Coupé model page
│   │   └── sakura-yama/page.tsx      # Electric SUV model page
│   ├── bespoke/page.tsx              # Custom commission program
│   ├── experience/page.tsx           # Test drive booking
│   ├── heritage/page.tsx             # Brand story & craftsmanship
│   ├── contact/page.tsx              # Showroom + contact
│   ├── legal/page.tsx                # Legal notice (French law: Mentions Légales)
│   └── globals.css
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx                # Smart-hide, transparent → blur on scroll
│   │   ├── Footer.tsx
│   │   └── CustomCursor.tsx          # Pink ring cursor
│   ├── home/
│   │   ├── HeroSection.tsx           # Cinematic full-screen car reveal
│   │   ├── ModelShowcase.tsx         # 3-car horizontal preview strip
│   │   ├── BrandManifesto.tsx        # "Born in Paris" story section
│   │   ├── PerformanceStats.tsx      # Animated specs counter section
│   │   ├── BespokeTeaser.tsx         # Custom commission CTA
│   │   ├── HeritageBanner.tsx        # Craftsmanship storytelling
│   │   └── NewsletterSection.tsx     # Private client membership sign-up
│   ├── models/
│   │   ├── ModelHero.tsx
│   │   ├── SpecTable.tsx
│   │   ├── ColorSelector.tsx         # Interactive exterior color picker
│   │   ├── FeatureCarousel.tsx
│   │   └── ModelCTA.tsx
│   ├── ui/
│   │   ├── Button.tsx                # Ghost, filled, and icon variants
│   │   ├── SectionLabel.tsx          # Small all-caps pink label above headings
│   │   ├── AnimatedReveal.tsx
│   │   ├── BlossomDivider.tsx        # Decorative SVG sakura petal divider
│   │   └── VideoBackground.tsx
│   └── forms/
│       ├── TestDriveForm.tsx
│       └── BespokeInquiryForm.tsx
├── lib/
│   ├── models-data.ts                # All car specs, features, images
│   └── utils.ts
├── public/
│   ├── images/cars/                  # Car photography (sourced below)
│   ├── videos/hero.mp4               # Cinematic hero video placeholder
│   └── og-image.jpg
├── styles/
│   └── globals.css
├── tailwind.config.ts
└── vercel.json
```

---

## 🚗 CAR LINEUP — FULL SPECIFICATIONS DATA

```typescript
// lib/models-data.ts

export const sakuraModels = [
  {
    id: "sakura-phantom",
    name: "Sakura Phantom",
    subtitle: "The Grand Tourer",
    tagline: "Silence is the loudest statement.",
    category: "Grand Tourer Saloon",
    year: 2025,
    basePrice: "€289,000",
    priceRange: "From €289,000",
    availableFrom: "Q3 2025",
    
    // Use beautiful Unsplash car images - dark, dramatic
    heroImage: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d", // Dark luxury car
    galleryImages: [
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70",
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8",
      "https://images.unsplash.com/photo-1542362567-b07e54358753",
      "https://images.unsplash.com/photo-1485291571150-772bcfc10da5",
    ],
    
    specs: {
      engine: "6.0L Twin-Turbo V12",
      power: "650 hp",
      torque: "850 Nm",
      acceleration: "0–100 km/h in 4.2s",
      topSpeed: "280 km/h",
      transmission: "9-Speed Automatic",
      drivetrain: "All-Wheel Drive",
      fuelType: "Petrol + Mild Hybrid",
      fuelConsumption: "11.2L/100km",
      co2: "254 g/km",
      length: "5,380 mm",
      width: "1,980 mm",
      height: "1,510 mm",
      wheelbase: "3,295 mm",
      weight: "2,350 kg",
      bootSpace: "560 L",
    },

    highlights: [
      { icon: "zap", label: "650 hp", sub: "Twin-Turbo V12" },
      { icon: "timer", label: "4.2s", sub: "0–100 km/h" },
      { icon: "wind", label: "280 km/h", sub: "Top Speed" },
      { icon: "leaf", label: "Mild Hybrid", sub: "Eco Assist" },
    ],

    features: [
      "Sakura Silence Cabin — 40% quieter than class competitors",
      "Bespoke hand-stitched Nappa leather interior",
      "21\" forged Asahi wheels in machined aluminium",
      "Night Vision with Pedestrian Detection",
      "Sakura Connect — AI concierge system",
      "Massage + heating + ventilated front & rear seats",
      "Panoramic starlight glass roof",
      "Rear executive lounge configuration",
      "Burmeister® 3D Surround Sound (18 speakers)",
    ],

    colors: [
      { name: "Midnight Kyoto", hex: "#1a1a2e" },
      { name: "Champagne Blanc", hex: "#f0ebe1" },
      { name: "Blossom Argent", hex: "#c8ccd4" },
      { name: "Bordeaux Prestige", hex: "#3d0c1e" },
      { name: "Deep Malachite", hex: "#1a3a2e" },
    ],

    accentColor: "#E8789A",
    isElectric: false,
    isFlagship: true,
  },

  {
    id: "sakura-kaze",
    name: "Sakura Kaze",
    subtitle: "The Sport Coupé",
    tagline: "Beauty that moves at the speed of desire.",
    category: "Grand Sport Coupé",
    year: 2025,
    basePrice: "€198,000",
    priceRange: "From €198,000",
    availableFrom: "Q1 2025",

    heroImage: "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023",
    galleryImages: [
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b",
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7",
      "https://images.unsplash.com/photo-1470899236785-1e1a3a928b66",
      "https://images.unsplash.com/photo-1601362840469-51e4d8d58785",
    ],

    specs: {
      engine: "4.0L Biturbo V8",
      power: "510 hp",
      torque: "680 Nm",
      acceleration: "0–100 km/h in 3.6s",
      topSpeed: "310 km/h",
      transmission: "8-Speed Dual-Clutch PDK",
      drivetrain: "Rear-Wheel Drive",
      fuelType: "Petrol",
      fuelConsumption: "10.4L/100km",
      co2: "237 g/km",
      length: "4,820 mm",
      width: "1,940 mm",
      height: "1,330 mm",
      wheelbase: "2,950 mm",
      weight: "1,860 kg",
      bootSpace: "320 L",
    },

    highlights: [
      { icon: "zap", label: "510 hp", sub: "Biturbo V8" },
      { icon: "timer", label: "3.6s", sub: "0–100 km/h" },
      { icon: "wind", label: "310 km/h", sub: "Top Speed" },
      { icon: "activity", label: "Sport+", sub: "Drive Mode" },
    ],

    features: [
      "Active Sport Suspension with Magnetic Damping",
      "Carbon fibre roof and bonnet panels",
      "20\" Kaze Split-Spoke forged wheels",
      "Sakura Track Mode with Launch Control",
      "Head-Up Display with performance data overlay",
      "Alcantara sport interior with carbon trim",
      "Adaptive sport exhaust with soundtrack tuning",
      "Driver-focused cockpit with 12\" curved display",
      "Torque Vectoring rear axle",
    ],

    colors: [
      { name: "Racing Noir", hex: "#111111" },
      { name: "Alpine White", hex: "#f5f5f0" },
      { name: "Sakura Blush", hex: "#e8789a" },
      { name: "Ocean Titanium", hex: "#4a5568" },
      { name: "Volcanic Orange", hex: "#c05a1e" },
    ],

    accentColor: "#C9A96E",
    isElectric: false,
    isFlagship: false,
  },

  {
    id: "sakura-yama",
    name: "Sakura Yama",
    subtitle: "The Electric Mountain",
    tagline: "The future, refined to perfection.",
    category: "Luxury Electric SUV",
    year: 2025,
    basePrice: "€165,000",
    priceRange: "From €165,000",
    availableFrom: "Now Available",

    heroImage: "https://images.unsplash.com/photo-1571068316344-75bc76f77890",
    galleryImages: [
      "https://images.unsplash.com/photo-1604054923699-67fb3e1fd059",
      "https://images.unsplash.com/photo-1547036967-23d11aacaee0",
      "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c",
      "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5",
    ],

    specs: {
      engine: "Dual Motor All-Electric",
      power: "680 hp",
      torque: "900 Nm",
      acceleration: "0–100 km/h in 3.2s",
      topSpeed: "250 km/h",
      transmission: "Single-Speed Direct Drive",
      drivetrain: "All-Wheel Drive (Dual Motor)",
      fuelType: "Full Electric (BEV)",
      batteryCapacity: "120 kWh",
      range: "620 km (WLTP)",
      chargingSpeed: "350 kW DC Fast Charge",
      chargeTime10to80: "22 minutes",
      co2: "0 g/km tailpipe",
      length: "5,120 mm",
      width: "2,010 mm",
      height: "1,760 mm",
      wheelbase: "3,080 mm",
      weight: "2,680 kg",
      bootSpace: "680 L + 85 L frunk",
    },

    highlights: [
      { icon: "zap", label: "680 hp", sub: "Dual Motor" },
      { icon: "timer", label: "3.2s", sub: "0–100 km/h" },
      { icon: "battery-charging", label: "620 km", sub: "WLTP Range" },
      { icon: "leaf", label: "0g CO₂", sub: "Zero Emission" },
    ],

    features: [
      "620km WLTP range — Paris to Nice on a single charge",
      "Air suspension with terrain-adaptive ride height",
      "22\" Yama five-spoke wheels with aero inserts",
      "Sakura Autopilot L2+ — hands-free motorway driving",
      "6-seat lounge configuration with executive rear",
      "Ambient lighting with 64 colour zones",
      "15.6\" ultra-bright centre touchscreen",
      "Over-the-air software updates",
      "Augmented Reality parking + surround camera system",
    ],

    colors: [
      { name: "Arctic Pearl", hex: "#eeeee9" },
      { name: "Forest Midnight", hex: "#1a2e1e" },
      { name: "Storm Grey", hex: "#4a4e57" },
      { name: "Glacier Blue", hex: "#2a4a6e" },
      { name: "Obsidian Black", hex: "#0d0d0d" },
    ],

    accentColor: "#6eb8c9",
    isElectric: true,
    isFlagship: false,
    badge: "ELECTRIC",
  },
];
```

---

## 📄 PAGE-BY-PAGE SPECIFICATIONS

---

### PAGE 1 — HOMEPAGE (`/`)

**Opening Sequence (above the fold):**
- Full viewport, full bleed
- `<VideoBackground>`: Autoplay, muted, looped cinematic video of a dark car moving through rain-slicked Paris streets at night. Use a high-quality Unsplash video or Pexels video URL. Fallback: full-bleed dark image of `sakura-phantom` hero photo
- 60% dark gradient overlay (bottom to top)
- Centered content:
  ```
  桜
  SAKURA
  MOTOR CARS
  
  Born in Paris. Driven by Perfection.
  ```
  Animate each line with staggered Framer Motion `fadeInUp`, 0.2s delay between each
- Two ghost CTAs side-by-side: `[Discover Our Models]` and `[Book a Private Viewing]`
- Bottom left: scroll indicator — thin vertical line + "SCROLL" in tracked uppercase
- Bottom right: quick specs ticker — scrolling horizontal marquee: "PHANTOM · KAZE · YAMA · ELECTRIC · V12 · PARIS · BESPOKE · CRAFTSMANSHIP ·"

**Section 2 — Model Showcase (the three cars):**
- Dark section, `#111218` background
- Section label (small, pink, all-caps): `OUR COLLECTION`
- Heading: *"Three Expressions of Perfection"*
- 3-column layout on desktop, stacked on mobile
- Each model card:
  - Full-bleed car image filling the card (use heroImage from models data)
  - On hover: scale 1.03, pink blossom gradient overlay appears at bottom with model name + "Explore →"
  - Bottom bar: model name (Cormorant Garamond display), subtitle, price from
  - Badge for electric model
  - Link to individual model page

**Section 3 — Brand Manifesto:**
- Split layout, dark green-black bg
- Left: giant editorial quote in Cormorant Garamond italic:
  *"We do not build automobiles. We craft moving architecture — objects of desire that carry their owners through life's most important chapters."*
  — Kenji Moreau, Founder & Chief Designer
- Right: moody black-and-white photo of craftsman hands on leather interior
- Below: 4 icon stat pillars animated with count-up on scroll:
  - `🔧 127` — Components hand-inspected per vehicle
  - `🕐 2,400` — Hours of craftsmanship per Phantom
  - `🌸 3` — Model lines
  - `🌍 28` — Countries where Sakura is delivered

**Section 4 — Performance Showcase:**
- Full-bleed Sakura Kaze image (landscape, dramatic)
- Overlaid: large bold stats revealed with scroll pin:
  - "0–100 in 3.6s"  
  - "310 km/h Top Speed"  
  - "V8 Biturbo — 510 hp"
- CTA: `[Discover the Kaze →]`

**Section 5 — Bespoke Program Teaser:**
- `#0d0d0d` background
- Section label: `ATELIER SAKURA`
- Heading: *"Your Vision. Our Obsession."*
- Copy: *"Every Sakura can be yours alone. Commission a colour matched to your most treasured painting. Request an interior in your family tartan. The Bespoke programme has no catalogue — only possibilities."*
- 3 visual tiles side-by-side: Exterior Colour, Interior Trim, Monogramming
- CTA: `[Begin Your Commission]` — links to `/bespoke`

**Section 6 — Yama Electric Banner:**
- Cherry blossom pink (`#E8789A`) background — the ONLY section with a light background
- Dark text
- Heading: *"The Future Arrived Quietly"*
- Subheading: *"Sakura Yama. 620km. Zero Compromise."*
- Specs bar: Range · Acceleration · Power · Charging
- Car image: Sakura Yama in Arctic Pearl, angled 3/4 view
- CTA: `[Explore the Yama]`

**Section 7 — Private Client Experience:**
- Dark, editorial feel
- Two columns: left = text, right = image of Paris showroom exterior (Avenue Montaigne)
- Text: *"Visit our Atelier at 8 Avenue Montaigne, Paris. Step into a world where every detail has been considered. Our private client advisors are available six days a week, with exclusive Sunday appointments for discerning clients."*
- CTA: `[Reserve a Private Visit]`

**Section 8 — Footer teaser into Newsletter:**
- Heading: *"Join the Inner Circle"*
- Copy: *"Receive advance notice of new models, Bespoke launches, and invitations to private events."*
- Email input + `[Request Access]` button (not "Subscribe" — the language is exclusivity)

---

### PAGE 2 — ALL MODELS (`/models`)

- Dark hero banner: *"The Sakura Collection"*
- 3 large model cards (full viewport height each as you scroll, like BMW's models page)
- Each card: full-bleed car image, model name overlay, key specs bar, `[Configure & Explore]` CTA
- Comparison table at bottom: side-by-side Phantom vs Kaze vs Yama across 12 spec rows
- Filter tabs: All | Petrol | Electric | Sport | Grand Tourer

---

### PAGE 3 — MODEL DETAIL PAGES (`/models/sakura-phantom`, `/models/sakura-kaze`, `/models/sakura-yama`)

Each model page follows this exact structure:

**Section 1 — Cinematic Hero:**
- Full-screen car image, title, price from
- Scroll-triggered parallax
- Two CTAs: `[Configure Yours]` and `[Book a Test Drive]`

**Section 2 — Scrolling Feature Storytelling:**
- Horizontal scroll (pinned, like Porsche model pages): each panel reveals one key feature
- Panels: Exterior Design → Performance → Interior → Technology → Sustainability

**Section 3 — Specifications Table:**
- `<SpecTable>` component: two-column layout, dark card, expandable rows
- Full spec list from models data

**Section 4 — Color Configurator:**
- `<ColorSelector>` component
- Row of color swatches pulled from model's `colors` array
- On click: the hero car image changes to show that color (use separate Unsplash car images per color or overlay technique with CSS filter + blend mode)
- Show selected color name

**Section 5 — Gallery:**
- Masonry grid of galleryImages
- Click to open fullscreen lightbox
- Caption: "Every angle of the [Model Name] has been designed with purpose."

**Section 6 — Model CTA:**
- Dark split panel: left = *"Ready to make it yours?"*, right = form with Name, Email, Phone, Preferred Contact Date → `[Request Private Consultation]`

---

### PAGE 4 — BESPOKE (`/bespoke`)

- Hero: full-bleed close-up of leather stitching on steering wheel
- Section label: `ATELIER SAKURA BESPOKE`
- Heading: *"The Only Limit is Your Imagination"*
- 4-step process reveal (animated timeline):
  1. **The Vision** — A private consultation with our Head of Design in Paris
  2. **The Palette** — 40,000+ exterior colours, any material for the interior
  3. **The Creation** — 2,400 hours of craftsmanship in our Paris Atelier
  4. **The Delivery** — Your Sakura arrives with a private ceremony
- Gallery: 6 Bespoke commissions (colour + material close-up photos)
- Bespoke Inquiry Form (React Hook Form + Zod):
  - Fields: Full Name, Email, Phone, Model of Interest (dropdown: Phantom / Kaze / Yama), Budget Range (dropdown), Country, Your Vision (textarea — 500 chars), Preferred consultation date
  - Submit: `[Begin My Commission]`
  - Success state: elegant modal — *"Thank you. A Sakura Bespoke Advisor will contact you within 48 hours."*

---

### PAGE 5 — EXPERIENCE / TEST DRIVE (`/experience`)

- Hero: driver's perspective POV shot at speed, Paris night lights blurred
- Heading: *"Feel It Before You Choose It"*
- Two test drive options:
  - **The Circuit Experience** — Private track day at Circuit de Monaco, co-piloted by a Sakura instructor
  - **The Paris Drive** — 90-minute private road experience through Paris in your chosen model
- Test Drive Booking Form (React Hook Form + Zod):
  - Name, Email, Phone, Which model (radio: Phantom / Kaze / Yama), Which experience (radio), Preferred date (date picker, future only), Special requirements
  - Submit: `[Reserve My Experience]`
- Map section: showroom location Google Maps embed at 8 Avenue Montaigne

---

### PAGE 6 — HERITAGE (`/heritage`)

**Brand Story sections:**
1. **The Origin** — *"In 2019, designer Kenji Moreau left his position at a leading luxury house in Tokyo to pursue a singular dream: to create a motor car worthy of Paris's Boulevard des Maisons de Luxe."*
2. **The Philosophy** — Cherry blossom as brand metaphor: beautiful, precise, brief, perfect
3. **The Craft** — Atelier process: 2,400 hours, 127 quality checks, hand-assembled
4. **The Future** — *"By 2027, every Sakura will be available in full-electric. By 2030, our Paris Atelier will be carbon neutral."*
5. **Timeline** — 2019 → 2021 → 2023 → 2025 (model launches) — horizontal scroll timeline

---

### PAGE 7 — CONTACT (`/contact`)

- Heading: *"We Are at Your Service"*
- 3-column info grid:
  - **Atelier Paris** — 8 Avenue Montaigne, 75008 Paris · +33 1 44 72 88 00 · atelier@sakura-motorcars.com · Mon–Sat 09:00–19:00
  - **Bespoke Inquiries** — bespoke@sakura-motorcars.com · 48-hour response commitment
  - **Press & Media** — press@sakura-motorcars.com
- Google Maps embed iframe centred on 8 Avenue Montaigne, Paris (satellite view)
- Contact form: Name, Email, Subject (dropdown), Message → `[Send Message]`
- Social row: Instagram, LinkedIn, YouTube (icons with hover glow)

---

### PAGE 8 — MENTIONS LÉGALES (`/legal`)

French law requires a *Mentions Légales* (legal notice) page. Include:
- **Éditeur:** Sakura Motor Cars SAS
- **Siège social:** 8 Avenue Montaigne, 75008 Paris, France
- **Directeur de la publication:** Kenji Moreau
- **SIRET:** 912 345 678 00019 (placeholder)
- **TVA Intracommunautaire:** FR 12 912345678 (placeholder)
- **Hébergeur:** Vercel Inc., 340 Pine Street Suite 1001, San Francisco, CA 94104
- **Propriété intellectuelle:** all content © 2025 Sakura Motor Cars SAS
- **RGPD (GDPR) notice:** data collection, cookies policy
- **Cookies:** usage of analytics cookies, opt-out link

---

## 🧭 NAVIGATION

**Navbar (smart-hide, transparent → blur dark):**
```
[桜 SAKURA MOTOR CARS]          Models  Heritage  Bespoke  Experience  Contact          [Book a Visit]
```
- On scroll down 100px: background becomes `rgba(8,8,8,0.85)` with `backdrop-filter: blur(20px)`
- On scroll up: navbar slides back in from top
- Active page: thin pink underline on nav item
- `[Book a Visit]` button: pink blossom border, ghost style, fills pink on hover
- Mobile: hamburger → full-screen overlay, dark, with staggered link reveal animation (Framer Motion)
- Mobile overlay shows address and phone number too

**Footer (3-column, dark):**
```
Col 1: 桜 SAKURA MOTOR CARS logo + tagline + Social icons (Instagram, YouTube, LinkedIn)
Col 2: Models: Phantom | Kaze | Yama | Compare | Configure | Bespoke
Col 3: Company: Heritage | Experience | Contact | Mentions Légales | Privacy | Careers
```
Bottom bar: `© 2025 Sakura Motor Cars SAS · 8 Avenue Montaigne, 75008 Paris · +33 1 44 72 88 00`

---

## 🔍 SEO & METADATA

```typescript
// app/layout.tsx
export const metadata: Metadata = {
  title: {
    default: "Sakura Motor Cars — Ultra-Luxury Automobiles. Paris.",
    template: "%s | Sakura Motor Cars"
  },
  description: "Sakura Motor Cars. Ultra-luxury grand tourers and electric SUVs, crafted in Paris. The Phantom, the Kaze, and the Yama. Born in Paris. Driven by Perfection.",
  keywords: [
    "voiture de luxe Paris", "luxury car Paris", "ultra luxury automobile France",
    "Sakura Motor Cars", "berline de luxe Paris 8", "voiture électrique luxe France",
    "bespoke luxury car Paris", "grand tourer France"
  ],
  openGraph: {
    title: "Sakura Motor Cars — Born in Paris. Driven by Perfection.",
    description: "Three extraordinary motor cars. Crafted by hand in Paris. The Phantom Grand Tourer, Kaze Sport Coupé, and Yama Electric SUV.",
    url: "https://sakura-motorcars.com",
    siteName: "Sakura Motor Cars",
    locale: "en_FR",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};
```

**JSON-LD Schema (in `app/page.tsx`):**
```json
{
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "name": "Sakura Motor Cars",
  "url": "https://sakura-motorcars.com",
  "logo": "https://sakura-motorcars.com/logo.svg",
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
}
```

Add individual `Car` JSON-LD schema on each model page (use `vehicleModelDate`, `offers`, `fuelType`, `vehicleEngine`).

---

## ⚙️ KEY COMPONENT IMPLEMENTATION NOTES

### CustomCursor.tsx
```tsx
'use client'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

export function CustomCursor() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 500, damping: 28 })
  const springY = useSpring(y, { stiffness: 500, damping: 28 })
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const move = (e: MouseEvent) => { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', move)
    document.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => setHovered(true))
      el.addEventListener('mouseleave', () => setHovered(false))
    })
    return () => window.removeEventListener('mousemove', move)
  }, [])

  return (
    <motion.div
      style={{ left: springX, top: springY }}
      animate={{ scale: hovered ? 2.5 : 1, backgroundColor: hovered ? '#E8789A' : 'transparent' }}
      className="pointer-events-none fixed z-[9999] w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E8789A] mix-blend-difference"
    />
  )
}
```

### AnimatedReveal.tsx
```tsx
'use client'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

export function AnimatedReveal({ children, delay = 0, direction = 'up' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const variants = {
    hidden: { opacity: 0, y: direction === 'up' ? 60 : -60 },
    visible: { opacity: 1, y: 0 }
  }
  return (
    <motion.div ref={ref} variants={variants}
      initial="hidden" animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  )
}
```

### SectionLabel.tsx
```tsx
export function SectionLabel({ children }) {
  return (
    <p className="text-[#E8789A] text-xs font-medium tracking-[0.3em] uppercase mb-4">
      {children}
    </p>
  )
}
```

### ColorSelector.tsx
```tsx
// Shows color swatches for a car model, updates displayed image on selection
// Import model's colors array, render as circular swatches with border on selected
// On click: update parent state `selectedColor`, swap displayed car image
```

### Marquee ticker (bottom of hero):
```tsx
// CSS-only infinite scroll marquee using @keyframes translateX
// Items: model names and brand keywords separated by · dots
// Speed: 30s linear infinite
```

---

## 🚀 DEPLOYMENT CONFIGURATION

### `vercel.json`
```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "installCommand": "npm install",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}
```

### `next.config.mjs`
```js
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
    ],
  },
  experimental: { scrollRestoration: true },
}
export default nextConfig
```

### `.env.example`
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
NEXT_PUBLIC_SITE_URL=https://sakura-motorcars.com
RESEND_API_KEY=your_resend_key_here
```

### Deployment Steps:
1. `npm run build` — verify zero TypeScript errors
2. `npm run lint` — verify zero ESLint errors
3. Push to GitHub repository `sakura-motorcars`
4. Connect to Vercel → import project
5. Add environment variables in Vercel dashboard
6. Set custom domain: `sakura-motorcars.com`
7. Enable Vercel Analytics + Speed Insights (free)
8. Test: Lighthouse Performance >90, SEO 100, Accessibility >90

---

## ✅ QUALITY CHECKLIST (Complete Before Launch)

**Legal (French Law):**
- [ ] Mentions Légales page exists at `/legal` with all required fields
- [ ] RGPD-compliant cookie consent banner (use `react-cookie-consent`)
- [ ] Privacy policy accessible from footer

**Technical:**
- [ ] All images use Next.js `<Image>` with `alt` attributes
- [ ] Custom cursor hidden on touch devices (`@media (pointer: coarse)`)
- [ ] All Framer Motion animations wrapped with `useReducedMotion` check
- [ ] No `console.error` or TypeScript errors
- [ ] `next-sitemap` configured to generate `sitemap.xml` and `robots.txt`
- [ ] All forms show validation errors inline, success state, and error state
- [ ] Video background has an image fallback

**Performance:**
- [ ] Hero video < 5MB, served as WebM + MP4
- [ ] All images use WebP format via Next.js Image optimization
- [ ] Fonts loaded with `font-display: swap`
- [ ] Lighthouse Performance score > 88 on mobile

**Design:**
- [ ] Test on 375px, 414px, 768px, 1280px, 1440px, 1920px
- [ ] Dark mode is the only mode (no light mode toggle needed)
- [ ] Custom cursor only shows on desktop (hidden on mobile/tablet)
- [ ] All hover states work correctly
- [ ] Pink blossom accent used consistently — never overused

**Accessibility:**
- [ ] Color contrast meets WCAG AA for body text on dark backgrounds
- [ ] Keyboard navigation works for all interactive elements
- [ ] ARIA labels on all icon buttons
- [ ] Focus ring visible (use pink outline, `outline: 2px solid #E8789A`)

---

## 💡 CREATIVE EXTRAS (World-Class Finishing Touches)

1. **Loading screen:** On first visit, show the `桜` kanji growing in size, then fading into the hero — just like Rolls-Royce's animated logo intro
2. **Blossom particle effect:** Subtle CSS falling cherry blossom petals on the hero (pure CSS, no performance cost, `prefers-reduced-motion` aware)
3. **Sound toggle:** A small speaker icon — when enabled, a very subtle engine purr or ambient Paris street sound plays quietly in the background (muted by default, opt-in)
4. **Progress bar:** Thin pink line across the top of the viewport that fills as you scroll down the page
5. **360° car viewer:** On model pages, embed a Sketchfab or `@react-three/fiber` rotating 3D car viewer if a free model is available
6. **Private Client Portal teaser:** A locked page `/clients` with a beautiful black screen: *"This area is reserved for Sakura clients. Please enter your access code."* — placeholder for future member portal
7. **WhatsApp Private Client button:** Floating bottom-right, links to a WhatsApp Business number with pre-filled message: *"Bonjour, I am interested in a private consultation at Sakura Motor Cars."*
8. **Smooth page transitions:** Framer Motion `AnimatePresence` for page-to-page transitions — a full-black screen swipe that reveals the new page, like a stage curtain

---

*End of Prompt. Build sequentially: 1) Install + configure 2) Global layout (Navbar, Footer, CustomCursor) 3) Homepage 4) Model pages 5) Bespoke + Experience 6) Heritage + Contact 7) Legal pages 8) SEO + sitemap 9) Deploy to Vercel. Test on mobile at every major milestone.*
