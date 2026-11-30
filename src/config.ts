export const PILOT_REGION = 'Kabupaten Brebes';
export const PILOT_SUBDISTRICTS = [
  'Kec. Larangan, Brebes',
  'Kec. Wanasari, Brebes',
  'Kec. Bulakamba, Brebes',
  'Kec. Brebes, Brebes',
  'Kec. Jatibarang, Brebes',
  'Kec. Kersana, Brebes',
  'Kec. Ketanggungan, Brebes',
] as const;

export const MAX_DISTANCE_KM = 120;
export const VEHICLE_CAPACITY_KG = 1000; // 1 rit Pick-up Colt L300
export const TRANSPORT_RATE_PER_KM = 3000; // Rp 3.000/km standar logistik mitra
export const BASE_LOADING_FEE = 208000; // Biaya bongkar muat & operasional per rit (14km * 3000 + 208000 = 250.000)
export const MIN_COMMUNITY_SAMPLES = 4; // Ambang minimum IQR anti-distorsi

export const MARKET_LOCATIONS = [
  'Pasar Induk Brebes (Kec. Brebes)',
  'Pasar Larangan (Kec. Larangan)',
  'Pasar Bawang Klampok (Kec. Wanasari)',
  'Pasar Ketanggungan (Kec. Ketanggungan)',
  'Pasar Bumiayu (Brebes Selatan)',
] as const;
