export interface CarColor {
  name: string;
  hex: string;
}

export interface CarHighlight {
  icon: string;
  label: string;
  sub: string;
}

export interface CarSpecs {
  engine: string;
  power: string;
  torque: string;
  acceleration: string;
  topSpeed: string;
  transmission: string;
  drivetrain: string;
  fuelType: string;
  fuelConsumption?: string;
  co2: string;
  length: string;
  width: string;
  height: string;
  wheelbase: string;
  weight: string;
  bootSpace: string;
  batteryCapacity?: string;
  range?: string;
  chargingSpeed?: string;
  chargeTime10to80?: string;
}

export interface CarModel {
  id: string;
  name: string;
  subtitle: string;
  tagline: string;
  category: string;
  year: number;
  basePrice: string;
  priceRange: string;
  availableFrom: string;
  heroImage: string;
  galleryImages: string[];
  specs: CarSpecs;
  highlights: CarHighlight[];
  features: string[];
  colors: CarColor[];
  accentColor: string;
  isElectric: boolean;
  isFlagship: boolean;
  badge?: string;
  purchaseDollars: number;
  rentPerDayDollars: number;
}

export const sakuraModels: CarModel[] = [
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
    heroImage: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1920&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80",
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80",
      "https://images.unsplash.com/photo-1542362567-b07e54358753?w=1200&q=80",
      "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?w=1200&q=80",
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
    purchaseDollars: 289000,
    rentPerDayDollars: 2890,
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
    heroImage: "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=1920&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200&q=80",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80",
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80",
      "https://images.unsplash.com/photo-1470899236785-1e1a3a928b66?w=1200&q=80",
      "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=1200&q=80",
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
    purchaseDollars: 198000,
    rentPerDayDollars: 1980,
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
    heroImage: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1920&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1604054923699-67fb3e1fd059?w=1200&q=80",
      "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=1200&q=80",
      "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?w=1200&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80",
      "https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?w=1200&q=80",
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
    purchaseDollars: 165000,
    rentPerDayDollars: 1650,
  },
];
