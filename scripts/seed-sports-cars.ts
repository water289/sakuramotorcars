import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb';
import * as dns from 'node:dns';
dns.setServers(['1.1.1.1']);

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('MONGODB_URI environment variable is required');
}

const CATEGORY_ID = new ObjectId('64f000000000000000000a02'); // Grand Sport Coupé

const sportsCars = [
  {
    slug: 'sakura-tsuba',
    name: 'Sakura Tsuba',
    make: 'Sakura',
    model: 'Tsuba',
    modelYear: 2026,
    tagline: 'Precision forged for the circuit.',
    pricing: { purchaseDollars: 245000, rentPerDayDollars: 3200, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 640, torqueNm: 750, zeroTo100: 3.1, topSpeedKmh: 330, drivetrain: 'Rear-Wheel Drive', transmission: '8-Speed Dual-Clutch', weightKg: 1720, bootL: 240 },
    features: ['Carbon-ceramic brakes', 'Active aerodynamics', 'Track-tuned suspension', 'Alcantara steering wheel', 'Telemetry system', 'Launch control'],
    colours: [{ name: 'Racing Noir', extraCents: 0 }, { name: 'Circuit Silver', extraCents: 5000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920&q=80', alt: 'Sakura Tsuba', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80', alt: 'Sakura Tsuba rear', role: 'gallery' },
      { url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80', alt: 'Sakura Tsuba interior', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-kenzo',
    name: 'Sakura Kenzo',
    make: 'Sakura',
    model: 'Kenzo',
    modelYear: 2026,
    tagline: 'Grand touring redefined.',
    pricing: { purchaseDollars: 310000, rentPerDayDollars: 4100, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 6.0, cylinders: 12, aspiration: 'Naturally Aspirated', fuelType: 'Petrol' },
    specs: { hp: 720, torqueNm: 820, zeroTo100: 3.4, topSpeedKmh: 340, drivetrain: 'All-Wheel Drive', transmission: '9-Speed Automatic', weightKg: 2100, bootL: 420 },
    features: ['Hand-stitched leather', 'Panoramic glass roof', 'Adaptive cruise control', '20-inch forged wheels', 'Premium audio system', 'Heated and ventilated seats'],
    colours: [{ name: 'Midnight Kyoto', extraCents: 0 }, { name: 'Champagne Blanc', extraCents: 3000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1920&q=80', alt: 'Sakura Kenzo', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80', alt: 'Sakura Kenzo side', role: 'gallery' },
      { url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80', alt: 'Sakura Kenzo rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-hayate',
    name: 'Sakura Hayate',
    make: 'Sakura',
    model: 'Hayate',
    modelYear: 2026,
    tagline: 'Wind at your back, power in your hands.',
    pricing: { purchaseDollars: 215000, rentPerDayDollars: 2800, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 3.0, cylinders: 6, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 480, torqueNm: 600, zeroTo100: 3.9, topSpeedKmh: 300, drivetrain: 'Rear-Wheel Drive', transmission: '6-Speed Manual', weightKg: 1580, bootL: 200 },
    features: ['Manual transmission', 'Lightweight carbon body', 'Sport exhaust', 'Recaro seats', 'Limited slip differential', 'Driver-focused cockpit'],
    colours: [{ name: 'Volcanic Orange', extraCents: 0 }, { name: 'Racing Noir', extraCents: 0 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1920&q=80', alt: 'Sakura Hayate', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200&q=80', alt: 'Sakura Hayate rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-raiden',
    name: 'Sakura Raiden',
    make: 'Sakura',
    model: 'Raiden',
    modelYear: 2026,
    tagline: 'Electric thunder on four wheels.',
    pricing: { purchaseDollars: 285000, rentPerDayDollars: 3800, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Tri-Motor All-Electric', rangeKmWltp: 580, charge10to80Min: 18 },
    specs: { hp: 850, torqueNm: 1100, zeroTo100: 2.6, topSpeedKmh: 315, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2450, bootL: 450 },
    features: ['850 hp tri-motor', '580 km WLTP range', '350 kW fast charging', 'Air suspension', 'Autopilot L2+', '15.6 inch touchscreen'],
    colours: [{ name: 'Arctic Pearl', extraCents: 0 }, { name: 'Obsidian Black', extraCents: 2000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1920&q=80', alt: 'Sakura Raiden', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1604054923699-67fb3e1fd059?w=1200&q=80', alt: 'Sakura Raiden front', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-miyabi',
    name: 'Sakura Miyabi',
    make: 'Sakura',
    model: 'Miyabi',
    modelYear: 2025,
    tagline: 'Elegance meets velocity.',
    pricing: { purchaseDollars: 195000, rentPerDayDollars: 2600, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Biturbo', fuelType: 'Petrol' },
    specs: { hp: 550, torqueNm: 700, zeroTo100: 3.5, topSpeedKmh: 305, drivetrain: 'Rear-Wheel Drive', transmission: '7-Speed Dual-Clutch', weightKg: 1780, bootL: 280 },
    features: ['Bespoke interior', 'Carbon fibre trim', 'Adaptive dampers', 'LED matrix headlights', 'Wireless charging', '360-degree camera'],
    colours: [{ name: 'Sakura Blush', extraCents: 0 }, { name: 'Alpine White', extraCents: 1500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1920&q=80', alt: 'Sakura Miyabi', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80', alt: 'Sakura Miyabi interior', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-hikari',
    name: 'Sakura Hikari',
    make: 'Sakura',
    model: 'Hikari',
    modelYear: 2026,
    tagline: 'Lightweight. Electric. Radiant.',
    pricing: { purchaseDollars: 175000, rentPerDayDollars: 2300, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Dual Motor All-Electric', rangeKmWltp: 450, charge10to80Min: 20 },
    specs: { hp: 420, torqueNm: 580, zeroTo100: 4.1, topSpeedKmh: 240, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 1950, bootL: 320 },
    features: ['420 hp electric', '450 km range', 'Panoramic roof', 'Vegan leather interior', 'Wireless Apple CarPlay', 'Solar roof panel'],
    colours: [{ name: 'Glacier Blue', extraCents: 0 }, { name: 'Storm Grey', extraCents: 1000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1920&q=80', alt: 'Sakura Hikari', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=1200&q=80', alt: 'Sakura Hikari side', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-arashi',
    name: 'Sakura Arashi',
    make: 'Sakura',
    model: 'Arashi',
    modelYear: 2026,
    tagline: 'The storm on the track.',
    pricing: { purchaseDollars: 320000, rentPerDayDollars: 4300, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 5.2, cylinders: 10, aspiration: 'Naturally Aspirated', fuelType: 'Petrol' },
    specs: { hp: 680, torqueNm: 710, zeroTo100: 2.9, topSpeedKmh: 350, drivetrain: 'All-Wheel Drive', transmission: '7-Speed Dual-Clutch', weightKg: 1890, bootL: 210 },
    features: ['5.2L V10 engine', 'Carbon ceramic brakes', 'Active rear wing', 'Track telemetry', 'Titanium exhaust', 'Roll cage option'],
    colours: [{ name: 'Racing Noir', extraCents: 0 }, { name: 'Volcanic Orange', extraCents: 4000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=80', alt: 'Sakura Arashi', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80', alt: 'Sakura Arashi rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-sora',
    name: 'Sakura Sora',
    make: 'Sakura',
    model: 'Sora',
    modelYear: 2025,
    tagline: 'Open sky, open road.',
    pricing: { purchaseDollars: 265000, rentPerDayDollars: 3500, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Biturbo', fuelType: 'Petrol' },
    specs: { hp: 580, torqueNm: 650, zeroTo100: 3.6, topSpeedKmh: 320, drivetrain: 'Rear-Wheel Drive', transmission: '8-Speed Automatic', weightKg: 1850, bootL: 180 },
    features: ['Retractable hardtop', 'Wind deflector', 'Bose sound system', 'Heated neck vents', 'Adaptive headlights', 'Keyless entry'],
    colours: [{ name: 'Champagne Blanc', extraCents: 0 }, { name: 'Blossom Argent', extraCents: 2500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1920&q=80', alt: 'Sakura Sora', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80', alt: 'Sakura Sora top down', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-kaminari',
    name: 'Sakura Kaminari',
    make: 'Sakura',
    model: 'Kaminari',
    modelYear: 2026,
    tagline: 'Lightning fast, silently.',
    pricing: { purchaseDollars: 340000, rentPerDayDollars: 4500, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Quad-Motor All-Electric', rangeKmWltp: 520, charge10to80Min: 15 },
    specs: { hp: 1020, torqueNm: 1400, zeroTo100: 2.1, topSpeedKmh: 360, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2600, bootL: 380 },
    features: ['1020 hp quad-motor', '520 km range', '800V architecture', 'Torque vectoring', 'Air suspension', 'Carbon fibre monocoque'],
    colours: [{ name: 'Obsidian Black', extraCents: 0 }, { name: 'Arctic Pearl', extraCents: 3000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1604054923699-67fb3e1fd059?w=1920&q=80', alt: 'Sakura Kaminari', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80', alt: 'Sakura Kaminari front', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-nami',
    name: 'Sakura Nami',
    make: 'Sakura',
    model: 'Nami',
    modelYear: 2025,
    tagline: 'Flow like water, strike like lightning.',
    pricing: { purchaseDollars: 225000, rentPerDayDollars: 2900, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 3.0, cylinders: 6, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 450, torqueNm: 550, zeroTo100: 4.0, topSpeedKmh: 290, drivetrain: 'Rear-Wheel Drive', transmission: '6-Speed Manual', weightKg: 1620, bootL: 190 },
    features: ['Driver-focused cockpit', 'Aluminium pedals', 'Sport bucket seats', 'Apple CarPlay', 'Blind spot monitoring', 'Keyless start'],
    colours: [{ name: 'Deep Malachite', extraCents: 0 }, { name: 'Forest Midnight', extraCents: 2000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=1920&q=80', alt: 'Sakura Nami', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80', alt: 'Sakura Nami side', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-kumo',
    name: 'Sakura Kumo',
    make: 'Sakura',
    model: 'Kumo',
    modelYear: 2026,
    tagline: 'Float above the rest.',
    pricing: { purchaseDollars: 295000, rentPerDayDollars: 3900, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Dual Motor All-Electric', rangeKmWltp: 610, charge10to80Min: 22 },
    specs: { hp: 560, torqueNm: 780, zeroTo100: 3.8, topSpeedKmh: 260, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2300, bootL: 520 },
    features: ['Air suspension', '610 km range', 'Massaging seats', 'Premium audio', 'Head-up display', 'Parking assist 360'],
    colours: [{ name: 'Storm Grey', extraCents: 0 }, { name: 'Glacier Blue', extraCents: 2000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1920&q=80', alt: 'Sakura Kumo', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?w=1200&q=80', alt: 'Sakura Kumo rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-inazuma',
    name: 'Sakura Inazuma',
    make: 'Sakura',
    model: 'Inazuma',
    modelYear: 2026,
    tagline: 'Bolt from the blue.',
    pricing: { purchaseDollars: 355000, rentPerDayDollars: 4700, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 750, torqueNm: 800, zeroTo100: 2.7, topSpeedKmh: 345, drivetrain: 'All-Wheel Drive', transmission: '8-Speed Dual-Clutch', weightKg: 1830, bootL: 230 },
    features: ['750 hp V8', 'Carbon fibre body', 'Active aerodynamics', 'Ceramic brakes', 'Track mode', 'Data logging'],
    colours: [{ name: 'Racing Noir', extraCents: 0 }, { name: 'Sakura Blush', extraCents: 3500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920&q=80', alt: 'Sakura Inazuma', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80', alt: 'Sakura Inazuma rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-hono',
    name: 'Sakura Hono',
    make: 'Sakura',
    model: 'Hono',
    modelYear: 2025,
    tagline: 'Pure fire, pure performance.',
    pricing: { purchaseDollars: 205000, rentPerDayDollars: 2700, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 3.5, cylinders: 6, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 500, torqueNm: 620, zeroTo100: 3.8, topSpeedKmh: 310, drivetrain: 'Rear-Wheel Drive', transmission: '7-Speed Dual-Clutch', weightKg: 1680, bootL: 210 },
    features: ['Sport exhaust', 'Limited slip diff', 'Alcantara interior', 'LED lighting', 'Backup camera', 'Blind spot assist'],
    colours: [{ name: 'Volcanic Orange', extraCents: 0 }, { name: 'Racing Noir', extraCents: 0 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1920&q=80', alt: 'Sakura Hono', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200&q=80', alt: 'Sakura Hono interior', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-yukiko',
    name: 'Sakura Yukiko',
    make: 'Sakura',
    model: 'Yukiko',
    modelYear: 2026,
    tagline: 'Cool elegance, warm performance.',
    pricing: { purchaseDollars: 230000, rentPerDayDollars: 3000, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Dual Motor All-Electric', rangeKmWltp: 490, charge10to80Min: 25 },
    specs: { hp: 440, torqueNm: 620, zeroTo100: 4.2, topSpeedKmh: 245, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2100, bootL: 350 },
    features: ['490 km range', 'Heated steering wheel', 'Ventilated seats', 'Wireless charging', 'Blind spot camera', 'Adaptive cruise'],
    colours: [{ name: 'Arctic Pearl', extraCents: 0 }, { name: 'Obsidian Black', extraCents: 1500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1604054923699-67fb3e1fd059?w=1920&q=80', alt: 'Sakura Yukiko', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=1200&q=80', alt: 'Sakura Yukiko side', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-mizu',
    name: 'Sakura Mizu',
    make: 'Sakura',
    model: 'Mizu',
    modelYear: 2025,
    tagline: 'Fluid dynamics, perfected.',
    pricing: { purchaseDollars: 215000, rentPerDayDollars: 2800, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 3.0, cylinders: 6, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 460, torqueNm: 580, zeroTo100: 4.1, topSpeedKmh: 295, drivetrain: 'Rear-Wheel Drive', transmission: '6-Speed Manual', weightKg: 1600, bootL: 170 },
    features: ['Lightweight body', 'Sport suspension', 'Manual gearbox', 'Carbon trim', 'Sport seats', 'Track-focused'],
    colours: [{ name: 'Deep Malachite', extraCents: 0 }, { name: 'Storm Grey', extraCents: 1500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=1920&q=80', alt: 'Sakura Mizu', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80', alt: 'Sakura Mizu rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-homura',
    name: 'Sakura Homura',
    make: 'Sakura',
    model: 'Homura',
    modelYear: 2026,
    tagline: 'Flame-born performance.',
    pricing: { purchaseDollars: 335000, rentPerDayDollars: 4400, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 5.2, cylinders: 10, aspiration: 'Naturally Aspirated', fuelType: 'Petrol' },
    specs: { hp: 700, torqueNm: 720, zeroTo100: 2.8, topSpeedKmh: 350, drivetrain: 'All-Wheel Drive', transmission: '7-Speed Dual-Clutch', weightKg: 1860, bootL: 200 },
    features: ['700 hp V10', 'Carbon ceramic brakes', 'Active exhaust', 'Track telemetry', 'Recaro racing seats', 'Quick-shift gearbox'],
    colours: [{ name: 'Volcanic Orange', extraCents: 0 }, { name: 'Racing Noir', extraCents: 0 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1920&q=80', alt: 'Sakura Homura', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80', alt: 'Sakura Homura side', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-tsuki',
    name: 'Sakura Tsuki',
    make: 'Sakura',
    model: 'Tsuki',
    modelYear: 2026,
    tagline: 'Moonlit elegance.',
    pricing: { purchaseDollars: 275000, rentPerDayDollars: 3600, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Dual Motor All-Electric', rangeKmWltp: 540, charge10to80Min: 19 },
    specs: { hp: 520, torqueNm: 720, zeroTo100: 3.9, topSpeedKmh: 250, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2200, bootL: 400 },
    features: ['540 km range', 'Panoramic glass roof', 'Nappa leather', 'Burmeister audio', '360 camera', 'Wireless update'],
    colours: [{ name: 'Glacier Blue', extraCents: 0 }, { name: 'Storm Grey', extraCents: 2000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1920&q=80', alt: 'Sakura Tsuki', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80', alt: 'Sakura Tsuki front', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-kazami',
    name: 'Sakura Kazami',
    make: 'Sakura',
    model: 'Kazami',
    modelYear: 2025,
    tagline: 'The wind that moves mountains.',
    pricing: { purchaseDollars: 240000, rentPerDayDollars: 3100, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Biturbo', fuelType: 'Petrol' },
    specs: { hp: 600, torqueNm: 680, zeroTo100: 3.3, topSpeedKmh: 325, drivetrain: 'All-Wheel Drive', transmission: '8-Speed Automatic', weightKg: 1800, bootL: 250 },
    features: ['600 hp biturbo', 'Quattro AWD', 'Adaptive suspension', 'Bang & Olufsen audio', 'Head-up display', 'Parking assist'],
    colours: [{ name: 'Blossom Argent', extraCents: 0 }, { name: 'Bordeaux Prestige', extraCents: 2500 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1920&q=80', alt: 'Sakura Kazami', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80', alt: 'Sakura Kazami interior', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-enishi',
    name: 'Sakura Enishi',
    make: 'Sakura',
    model: 'Enishi',
    modelYear: 2026,
    tagline: 'Fate, forged in steel.',
    pricing: { purchaseDollars: 315000, rentPerDayDollars: 4200, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 4.0, cylinders: 8, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 720, torqueNm: 800, zeroTo100: 2.9, topSpeedKmh: 340, drivetrain: 'Rear-Wheel Drive', transmission: '8-Speed Dual-Clutch', weightKg: 1760, bootL: 220 },
    features: ['720 hp V8', 'Carbon fibre body', 'Ceramic brakes', 'Active aero', 'Launch control', 'Telemetry'],
    colours: [{ name: 'Racing Noir', extraCents: 0 }, { name: 'Volcanic Orange', extraCents: 4000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1920&q=80', alt: 'Sakura Enishi', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80', alt: 'Sakura Enishi rear', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-sazanami',
    name: 'Sakura Sazanami',
    make: 'Sakura',
    model: 'Sazanami',
    modelYear: 2025,
    tagline: 'Gentle waves, fierce heart.',
    pricing: { purchaseDollars: 200000, rentPerDayDollars: 2600, currency: 'EUR' },
    powertrain: { type: 'ICE' as const, displacementL: 3.0, cylinders: 6, aspiration: 'Twin-turbo', fuelType: 'Petrol' },
    specs: { hp: 440, torqueNm: 560, zeroTo100: 4.2, topSpeedKmh: 290, drivetrain: 'Rear-Wheel Drive', transmission: '6-Speed Manual', weightKg: 1590, bootL: 160 },
    features: ['Manual transmission', 'Lightweight build', 'Sport exhaust', 'Bucket seats', 'Alcantara wheel', 'Driver aids'],
    colours: [{ name: 'Deep Malachite', extraCents: 0 }, { name: 'Forest Midnight', extraCents: 2000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=1920&q=80', alt: 'Sakura Sazanami', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1200&q=80', alt: 'Sakura Sazanami side', role: 'gallery' },
    ],
    status: 'published',
  },
  {
    slug: 'sakura-raijin',
    name: 'Sakura Raijin',
    make: 'Sakura',
    model: 'Raijin',
    modelYear: 2026,
    tagline: 'God of thunder on asphalt.',
    pricing: { purchaseDollars: 375000, rentPerDayDollars: 4900, currency: 'EUR' },
    powertrain: { type: 'EV' as const, motorConfig: 'Tri-Motor All-Electric', rangeKmWltp: 560, charge10to80Min: 16 },
    specs: { hp: 950, torqueNm: 1300, zeroTo100: 2.3, topSpeedKmh: 355, drivetrain: 'All-Wheel Drive', transmission: 'Single-Speed Direct Drive', weightKg: 2500, bootL: 360 },
    features: ['950 hp tri-motor', '560 km range', '800V charging', 'Torque vectoring', 'Carbon monocoque', 'Active suspension'],
    colours: [{ name: 'Obsidian Black', extraCents: 0 }, { name: 'Arctic Pearl', extraCents: 3000 }],
    images: [
      { url: 'https://images.unsplash.com/photo-1604054923699-67fb3e1fd059?w=1920&q=80', alt: 'Sakura Raijin', role: 'hero' },
      { url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80', alt: 'Sakura Raijin front', role: 'gallery' },
    ],
    status: 'published',
  },
];

async function main() {
  const mongoUri = uri;
  if (!mongoUri) throw new Error('MONGODB_URI is required');
  const client = new MongoClient(mongoUri, {
    serverApi: ServerApiVersion.v1,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });
  await client.connect();

  const dbs = await client.db().admin().listDatabases();
  const targetDbs = dbs.databases
    .map((d) => d.name)
    .filter((name) => !['admin', 'local', 'config'].includes(name));

  console.log('Target databases:', targetDbs.join(', '));

  for (const dbName of targetDbs) {
    const db = client.db(dbName);
    const cars = db.collection('cars');

    // Get existing slugs to avoid duplicates
    const existingSlugs = await cars.distinct('slug');
    console.log(`\n${dbName}: ${existingSlugs.length} existing cars`);

    const toInsert = sportsCars.filter((c) => !existingSlugs.includes(c.slug));
    console.log(`  To insert: ${toInsert.length} new cars`);

    const now = new Date();
    for (const car of toInsert) {
      await cars.insertOne({
        ...car,
        categoryId: CATEGORY_ID,
        flagship: false,
        purchasable: true,
        rentable: true,
        seo: {
          title: `${car.name} — Sakura Motor Cars`,
          description: car.tagline,
          keywords: ['Sakura', car.name, 'luxury car', 'sports car'],
        },
        pricing: {
          ...car.pricing,
          purchaseCents: Math.round(car.pricing.purchaseDollars * 100),
          rentPerDayCents: Math.round(car.pricing.rentPerDayDollars * 100),
        },
        stats: { views: 0, wishlists: 0, orders: 0 },
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`  Inserted: ${toInsert.length} cars`);
  }

  await client.close();
  console.log('\nSeed complete!');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
