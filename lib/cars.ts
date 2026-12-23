import { cars as getCarsCollection, categories as getCategoriesCollection } from './db';
import type { CarModel } from './models-data';
import type { ObjectId } from 'mongodb';

type DBSpecs = {
  engine?: string;
  hp?: number;
  torqueNm?: number;
  zeroTo100?: number | string;
  topSpeedKmh?: number | string;
  transmission?: string;
  drivetrain?: string;
  fuelType?: string;
  weightKg?: number | string;
  bootL?: number | string;
  co2Gkm?: number | string;
  lengthMm?: number | string;
  widthMm?: number | string;
  heightMm?: number | string;
  wheelbaseMm?: number | string;
};

type DBPowertrain = {
  type?: 'ICE' | 'EV';
};

type DBColour = {
  name?: string;
  hex?: string;
};

type DBImage = {
  url?: string;
  alt?: string;
  role?: 'hero' | 'gallery';
};

type DBCarDoc = {
  _id?: ObjectId;
  slug?: string;
  name?: string;
  tagline?: string;
  categoryId?: ObjectId;
  make?: string;
  modelYear?: number;
  pricing?: {
    purchaseDollars?: number;
    purchaseCents?: number;
    rentPerDayDollars?: number;
    rentPerDayCents?: number;
    currency?: string;
  };
  powertrain?: DBPowertrain;
  specs?: DBSpecs;
  features?: string[];
  colours?: DBColour[];
  images?: DBImage[];
  flagship?: boolean;
  status?: string;
};

type MappedSpecs = {
  engine: string;
  power: string;
  torque: string;
  acceleration: string;
  topSpeed: string;
  transmission: string;
  drivetrain: string;
  fuelType: string;
  weight: string;
  bootSpace: string;
  co2: string;
  length: string;
  width: string;
  height: string;
  wheelbase: string;
};

type MappedHighlight = {
  icon: string;
  label: string;
  sub: string;
};

function formatPrice(dollars: number): string {
  return `€${dollars.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatPriceRange(purchaseDollars: number, rentPerDayDollars?: number): string {
  const base = formatPrice(purchaseDollars);
  if (rentPerDayDollars && rentPerDayDollars > 0) {
    return `From ${base} / €${formatPrice(rentPerDayDollars)} per day`;
  }
  return `From ${base}`;
}

function mapSpecs(dbSpecs: DBSpecs | undefined): MappedSpecs {
  const s = dbSpecs || {};
  return {
    engine: s.engine || '—',
    power: s.hp ? `${s.hp} hp` : '—',
    torque: s.torqueNm ? `${s.torqueNm} Nm` : '—',
    acceleration: s.zeroTo100 ? `0–100 km/h in ${s.zeroTo100}s` : '—',
    topSpeed: s.topSpeedKmh ? `${s.topSpeedKmh} km/h` : '—',
    transmission: s.transmission || '—',
    drivetrain: s.drivetrain || '—',
    fuelType: s.fuelType || '—',
    weight: s.weightKg ? `${s.weightKg} kg` : '—',
    bootSpace: s.bootL ? `${s.bootL} L` : '—',
    co2: s.co2Gkm ? `${s.co2Gkm} g/km` : '—',
    length: s.lengthMm ? `${s.lengthMm} mm` : '—',
    width: s.widthMm ? `${s.widthMm} mm` : '—',
    height: s.heightMm ? `${s.heightMm} mm` : '—',
    wheelbase: s.wheelbaseMm ? `${s.wheelbaseMm} mm` : '—',
  };
}

function mapHighlights(dbSpecs: DBSpecs | undefined, powertrainType: string): MappedHighlight[] {
  const s = dbSpecs || {};
  const highlights: MappedHighlight[] = [];
  if (s.hp) highlights.push({ icon: 'zap', label: `${s.hp} hp`, sub: powertrainType });
  if (s.zeroTo100) highlights.push({ icon: 'timer', label: `${s.zeroTo100}s`, sub: '0–100 km/h' });
  if (s.topSpeedKmh) highlights.push({ icon: 'wind', label: `${s.topSpeedKmh} km/h`, sub: 'Top Speed' });
  if (powertrainType === 'Electric') highlights.push({ icon: 'leaf', label: 'Zero Emission', sub: 'BEV' });
  else highlights.push({ icon: 'activity', label: 'ICE', sub: 'Internal Combustion' });
  return highlights;
}

export async function getPublishedCars(): Promise<CarModel[]> {
  const collection = await getCarsCollection();
  const docs = await collection.find({ status: 'published' }).sort({ 'pricing.purchaseCents': 1 }).toArray() as DBCarDoc[];
  return docs.map((doc) => mapCarDocToModel(doc));
}

export async function getCarBySlug(slug: string): Promise<CarModel | null> {
  const collection = await getCarsCollection();
  const doc = await collection.findOne({ slug, status: 'published' }) as DBCarDoc | null;
  if (!doc) return null;
  return mapCarDocToModel(doc);
}

export async function getCategories() {
  const collection = await getCategoriesCollection();
  return collection.find({}).sort({ name: 1 }).toArray();
}

function mapCarDocToModel(doc: DBCarDoc): CarModel {
  const heroImage = doc.images?.find((img) => img.role === 'hero')?.url || doc.images?.[0]?.url || '';
  const galleryImages = doc.images?.filter((img) => img.role === 'gallery').map((img) => img.url || '') || doc.images?.map((img) => img.url || '') || [];
  const colours = doc.colours?.map((c) => ({ name: c.name || '', hex: c.hex || '#E8789A' })) || [];
  const isElectric = doc.powertrain?.type === 'EV';
  const specs = mapSpecs(doc.specs);
  const powertrainType = doc.powertrain?.type === 'EV' ? 'Electric' : 'ICE';

    const purchaseDollars = doc.pricing?.purchaseDollars ?? (doc.pricing?.purchaseCents ?? 0) / 100;
    const rentPerDayDollars = doc.pricing?.rentPerDayDollars ?? (doc.pricing?.rentPerDayCents ?? 0) / 100;

    return {
      id: doc.slug || '',
      name: doc.name || '',
      subtitle: doc.tagline || '',
      tagline: doc.tagline || '',
      category: doc.categoryId ? String(doc.categoryId) : doc.make || 'Grand Tourer',
      year: doc.modelYear || 2025,
      basePrice: formatPrice(purchaseDollars),
      priceRange: formatPriceRange(purchaseDollars, rentPerDayDollars),
    availableFrom: 'Now Available',
    heroImage,
    galleryImages,
    specs,
    highlights: mapHighlights(doc.specs, powertrainType),
    features: doc.features || [],
    colors: colours,
    accentColor: doc.colours?.[0]?.hex || '#E8789A',
    isElectric,
    isFlagship: doc.flagship === true,
    badge: isElectric ? 'ELECTRIC' : undefined,
    purchaseDollars,
    rentPerDayDollars,
  };
}
