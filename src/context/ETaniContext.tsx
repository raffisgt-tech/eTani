import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_BUYER_REQUESTS,
  SEED_COMMODITIES,
  SEED_FARMER_LISTINGS,
  SEED_NEWS,
  SEED_PRICE_REPORTS,
} from '../data/seed';
import { communityPrice, CommunityPriceSummary } from '../lib/iqr';
import {
  AppRoute,
  BuyerRequest,
  Commodity,
  FarmerListing,
  NewsArticle,
  PriceReport,
  QualityGrade,
  UserRole,
} from '../types';

export interface CalculatorPrefill {
  commoditySlug?: string;
  quantityKg?: number;
  offerPricePerKg?: number;
}

export interface ListingPrefill {
  commoditySlug?: string;
  weightKg?: number;
  askingPricePerKg?: number;
}

interface ETaniContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  route: AppRoute;
  navigate: (route: AppRoute, options?: { commoditySlug?: string; listingId?: string }) => void;
  selectedCommoditySlug: string;
  setSelectedCommoditySlug: (slug: string) => void;
  selectedNewsId: string;
  openNewsArticle: (articleId: string) => void;
  commodities: Commodity[];
  priceReports: PriceReport[];
  priceSummaries: Record<string, CommunityPriceSummary>;
  listings: FarmerListing[];
  activeListingId: string;
  setActiveListingId: (id: string) => void;
  buyerRequests: BuyerRequest[];
  news: NewsArticle[];
  calculatorPrefill: CalculatorPrefill | null;
  openCalculatorWith: (prefill: CalculatorPrefill) => void;
  listingPrefill: ListingPrefill | null;
  openBuatListingWith: (prefill?: ListingPrefill) => void;
  isVolunteerSheetOpen: boolean;
  setIsVolunteerSheetOpen: (open: boolean) => void;
  submitPriceReport: (input: {
    commoditySlug: string;
    pricePerKg: number;
    market: string;
    grade: QualityGrade;
  }) => { report: PriceReport; isOutlier: boolean; summaryAfter: CommunityPriceSummary };
  createListing: (input: Omit<FarmerListing, 'id' | 'createdAtLabel' | 'verified'>) => FarmerListing;
  createBuyerRequest: (input: {
    buyerName: string;
    commoditySlug: string;
    weightKg: number;
    offeredPricePerKg: number;
    minGrade: QualityGrade;
    locationLabel: string;
    distanceKm: number;
  }) => BuyerRequest;
  toast: string | null;
  showToast: (msg: string) => void;
}

const ETaniContext = createContext<ETaniContextValue | null>(null);

export const ETaniProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('farmer');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [route, setRoute] = useState<AppRoute>('home');
  const [selectedCommoditySlug, setSelectedCommoditySlug] = useState<string>('cabai-rawit-merah');
  const [selectedNewsId, setSelectedNewsId] = useState<string>(SEED_NEWS[0].id);
  const [commodities] = useState<Commodity[]>(SEED_COMMODITIES);
  const [priceReports, setPriceReports] = useState<PriceReport[]>(SEED_PRICE_REPORTS);
  const [listings, setListings] = useState<FarmerListing[]>(SEED_FARMER_LISTINGS);
  const [activeListingId, setActiveListingId] = useState<string>(SEED_FARMER_LISTINGS[0].id);
  const [buyerRequests, setBuyerRequests] = useState<BuyerRequest[]>(SEED_BUYER_REQUESTS);
  const [news] = useState<NewsArticle[]>(SEED_NEWS);
  const [calculatorPrefill, setCalculatorPrefill] = useState<CalculatorPrefill | null>(null);
  const [listingPrefill, setListingPrefill] = useState<ListingPrefill | null>(null);
  const [isVolunteerSheetOpen, setIsVolunteerSheetOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: { commoditySlug?: string; listingId?: string }) => {
      if (options?.commoditySlug) {
        setSelectedCommoditySlug(options.commoditySlug);
      }
      if (options?.listingId) {
        setActiveListingId(options.listingId);
      }
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const openCalculatorWith = useCallback((prefill: CalculatorPrefill) => {
    setCalculatorPrefill(prefill);
    setRoute('kalkulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openBuatListingWith = useCallback((prefill?: ListingPrefill) => {
    setListingPrefill(prefill ?? null);
    setRoute('buat-listing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openNewsArticle = useCallback((articleId: string) => {
    setSelectedNewsId(articleId);
    setRoute('berita-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const priceSummaries = useMemo(() => {
    const map: Record<string, CommunityPriceSummary> = {};
    for (const c of commodities) {
      map[c.slug] = communityPrice(c, priceReports);
    }
    return map;
  }, [commodities, priceReports]);

  const submitPriceReport = useCallback(
    (input: {
      commoditySlug: string;
      pricePerKg: number;
      market: string;
      grade: QualityGrade;
    }) => {
      const report: PriceReport = {
        id: `rep-${Date.now()}`,
        commoditySlug: input.commoditySlug,
        pricePerKg: Math.round(input.pricePerKg),
        market: input.market,
        grade: input.grade,
        reporterLabel: 'Relawan #RB-8924 (Anda)',
        minutesAgo: 0,
        timestampLabel: 'Baru saja',
        note: 'Dikirim via Lapor Cepat eTani',
      };

      const nextReports = [report, ...priceReports];
      setPriceReports(nextReports);

      const commodity = commodities.find((c) => c.slug === input.commoditySlug) ?? commodities[0];
      const summaryAfter = communityPrice(commodity, nextReports);
      const isOutlier = summaryAfter.iqrResult.outliers.some((o) => o.id === report.id);

      showToast(
        isOutlier
          ? `Laporan disimpan, namun ditandai outlier IQR (di luar batas wajar ${commodity.name}).`
          : `Laporan ${commodity.name} masuk! Indeks diperbarui langsung.`
      );

      return { report, isOutlier, summaryAfter };
    },
    [commodities, priceReports, showToast]
  );

  const createListing = useCallback(
    (input: Omit<FarmerListing, 'id' | 'createdAtLabel' | 'verified'>) => {
      const newListing: FarmerListing = {
        ...input,
        id: `ETN-${Math.floor(8831 + Math.random() * 900)}`,
        createdAtLabel: 'Baru saja',
        verified: true,
      };
      setListings((prev) => [newListing, ...prev]);
      setActiveListingId(newListing.id);
      setRoute('hasil-rekomendasi');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Listing #${newListing.id} aktif! Menampilkan pembeli diurutkan berdasarkan Net Return.`);
      return newListing;
    },
    [showToast]
  );

  const createBuyerRequest = useCallback(
    (input: {
      buyerName: string;
      commoditySlug: string;
      weightKg: number;
      offeredPricePerKg: number;
      minGrade: QualityGrade;
      locationLabel: string;
      distanceKm: number;
    }) => {
      const commodity = commodities.find((c) => c.slug === input.commoditySlug) ?? commodities[0];
      const words = input.buyerName.trim().split(/\s+/);
      const initials =
        words.length >= 2
          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
          : input.buyerName.slice(0, 2).toUpperCase();

      const newReq: BuyerRequest = {
        id: `BUY-${Math.floor(200 + Math.random() * 799)}`,
        buyerName: input.buyerName.trim() || 'Mitra Pembeli Baru',
        initials,
        buyerType: 'Pembeli Terverifikasi Baru · Mitra eTani Brebes',
        verified: true,
        rating: 4.9,
        completedTransactions: 1,
        commoditySlug: commodity.slug,
        commodityName: commodity.name,
        minGrade: input.minGrade,
        minWeightKg: Math.max(50, Math.round(input.weightKg * 0.5)),
        maxWeightKg: Math.max(input.weightKg, Math.round(input.weightKg * 1.5)),
        offeredPricePerKg: input.offeredPricePerKg,
        locationLabel: input.locationLabel || 'Brebes',
        distanceKm: input.distanceKm,
        fleetType: input.weightKg > 1000 ? 'Truk Engkel' : 'Pick-up L300',
        transportModeLabel: `${input.distanceKm} km · tarif logistik mitra`,
        neededByDate: '2026-12-15',
        neededByLabel: '15 Des 2026',
        phone: '0812-8800-1234',
        notes: 'Permintaan diterbitkan langsung melalui Pasar eTani.',
      };
      setBuyerRequests((prev) => [newReq, ...prev]);
      showToast(`Kebutuhan ${newReq.commodityName} (${input.weightKg} kg) berhasil diterbitkan!`);
      return newReq;
    },
    [commodities, showToast]
  );

  return (
    <ETaniContext.Provider
      value={{
        role,
        setRole,
        darkMode,
        toggleDarkMode,
        route,
        navigate,
        selectedCommoditySlug,
        setSelectedCommoditySlug,
        selectedNewsId,
        openNewsArticle,
        commodities,
        priceReports,
        priceSummaries,
        listings,
        activeListingId,
        setActiveListingId,
        buyerRequests,
        news,
        calculatorPrefill,
        openCalculatorWith,
        listingPrefill,
        openBuatListingWith,
        isVolunteerSheetOpen,
        setIsVolunteerSheetOpen,
        submitPriceReport,
        createListing,
        createBuyerRequest,
        toast,
        showToast,
      }}
    >
      {children}
    </ETaniContext.Provider>
  );
};

export function useETani(): ETaniContextValue {
  const ctx = useContext(ETaniContext);
  if (!ctx) {
    throw new Error('useETani must be used inside ETaniProvider');
  }
  return ctx;
}
