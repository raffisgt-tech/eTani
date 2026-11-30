export type UserRole = 'visitor' | 'farmer' | 'buyer' | 'volunteer';

export type QualityGrade = 'Grade A' | 'Grade B' | 'Grade C';

export type CommodityCategory = 'sayur' | 'pokok';

export type PriceSource = 'Komunitas' | 'PIHPS' | 'Bapanas';

export type AppRoute =
  | 'home'
  | 'commodity-detail'
  | 'buat-listing'
  | 'hasil-rekomendasi'
  | 'pasar-pembeli'
  | 'kalkulator'
  | 'berita'
  | 'berita-detail'
  | 'lapor-harga'
  | 'states';

export interface PriceReport {
  id: string;
  commoditySlug: string;
  pricePerKg: number;
  market: string;
  grade: QualityGrade;
  reporterLabel: string;
  minutesAgo: number;
  timestampLabel: string;
  note?: string;
}

export interface HistoricalPoint {
  dateLabel: string;
  shortLabel: string;
  community: number;
  pihps: number;
  bapanas: number;
  min: number;
  max: number;
  samples: number;
}

export interface Commodity {
  slug: string;
  name: string;
  scientificOrGrade: string;
  category: CommodityCategory;
  unit: string;
  yesterdayPrice: number;
  pihpsPrice: number;
  pihpsUpdatedLabel: string;
  bapanasPrice: number;
  bapanasUpdatedLabel: string;
  preferredFallback: 'PIHPS' | 'Bapanas';
  hapLowerBound?: number;
  supplyStatus: string;
  sentraLabel: string;
  sparkline7d: number[];
  history7d: HistoricalPoint[];
  history1d: { label: string; price: number }[];
  history1m: { label: string; price: number }[];
  history1y: { label: string; price: number }[];
}

export interface FarmerListing {
  id: string;
  farmerName: string;
  verified: boolean;
  village: string;
  district: string;
  commoditySlug: string;
  commodityName: string;
  grade: QualityGrade;
  weightKg: number;
  askingPricePerKg: number;
  harvestDate: string; // YYYY-MM-DD
  harvestDateLabel: string;
  distanceFromCenterKm: number;
  createdAtLabel: string;
  phone: string;
}

export interface BuyerRequest {
  id: string;
  buyerName: string;
  initials: string;
  buyerType: string;
  verified: boolean;
  rating: number;
  completedTransactions: number;
  commoditySlug: string;
  commodityName: string;
  minGrade: QualityGrade;
  minWeightKg: number;
  maxWeightKg: number;
  offeredPricePerKg: number;
  locationLabel: string;
  distanceKm: number;
  fleetType: string;
  transportModeLabel: string;
  customTransportCostPerRit?: number; // Optional buyer-specific trucking tariff
  customLoadingFee?: number;
  neededByDate: string; // YYYY-MM-DD
  neededByLabel: string;
  phone: string;
  notes?: string;
}

export interface MatchResult {
  buyer: BuyerRequest;
  matchedKg: number;
  grossReturn: number;
  rits: number;
  transportCost: number;
  loadingFee: number;
  totalLogisticsCost: number;
  netReturn: number;
  netPerKg: number;
  isHighestGrossOffer: boolean;
  marginWarning?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  fullBody: string[];
  category: 'Kebijakan & Regulasi' | 'Tren & Analisis Harga' | 'Logistik & Distribusi' | 'Panduan Petani';
  tagBadge: string;
  sourceName: string;
  sourceFilterKey: 'jdih' | 'bapanas' | 'bmkg' | 'komunitas';
  publishedLabel: string;
  priorityScore: number;
  impactScore: number;
  isFeatured?: boolean;
  imageUrl: string;
  commoditySlugs: string[];
  hapHighlight?: string;
  effectiveRegion?: string;
  officialDocLabel: string;
}
