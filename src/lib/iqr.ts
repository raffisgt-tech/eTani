import { MIN_COMMUNITY_SAMPLES } from '../config';
import { Commodity, PriceReport, PriceSource } from '../types';
import { formatRelativeMinutes } from './format';

export interface IqrFilterResult {
  valid: PriceReport[];
  outliers: PriceReport[];
  q1: number;
  q3: number;
  iqr: number;
  lowerBound: number;
  upperBound: number;
}

export interface CommunityPriceSummary {
  displayPrice: number;
  source: PriceSource;
  freshnessLabel: string;
  sampleCount: number;
  isLowData: boolean;
  medianCommunity: number | null;
  minValid: number;
  maxValid: number;
  iqrResult: IqrFilterResult;
  deltaPercent: number;
  deltaNominal: number;
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/**
 * Pure IQR anomaly filter (1.5 * IQR fence) to protect farmers from
 * speculative lowballing or artificial spikes.
 */
export function iqrFilter(reports: PriceReport[]): IqrFilterResult {
  if (reports.length === 0) {
    return { valid: [], outliers: [], q1: 0, q3: 0, iqr: 0, lowerBound: 0, upperBound: 0 };
  }
  if (reports.length < 4) {
    const prices = reports.map((r) => r.pricePerKg).sort((a, b) => a - b);
    const q1 = quantile(prices, 0.25);
    const q3 = quantile(prices, 0.75);
    return {
      valid: [...reports],
      outliers: [],
      q1,
      q3,
      iqr: q3 - q1,
      lowerBound: prices[0],
      upperBound: prices[prices.length - 1],
    };
  }

  const prices = reports.map((r) => r.pricePerKg).sort((a, b) => a - b);
  const q1 = quantile(prices, 0.25);
  const q3 = quantile(prices, 0.75);
  const iqr = q3 - q1;

  // Guard against zero-IQR clusters by allowing at least ±15% band around median
  const med = medianOf(prices);
  const lowerBound = iqr > 0 ? Math.round(q1 - 1.5 * iqr) : Math.round(med * 0.85);
  const upperBound = iqr > 0 ? Math.round(q3 + 1.5 * iqr) : Math.round(med * 1.15);

  const valid: PriceReport[] = [];
  const outliers: PriceReport[] = [];

  for (const r of reports) {
    if (r.pricePerKg >= lowerBound && r.pricePerKg <= upperBound) {
      valid.push(r);
    } else {
      outliers.push(r);
    }
  }

  return { valid, outliers, q1, q3, iqr, lowerBound, upperBound };
}

/**
 * Computes the authoritative community price (median of IQR-valid reports).
 * Automatically falls back to official PIHPS / Bapanas benchmark when valid samples < 4.
 */
export function communityPrice(
  commodity: Commodity,
  allReports: PriceReport[]
): CommunityPriceSummary {
  const reports = allReports.filter((r) => r.commoditySlug === commodity.slug);
  const iqrResult = iqrFilter(reports);
  const validPrices = iqrResult.valid.map((r) => r.pricePerKg);
  const isLowData = validPrices.length < MIN_COMMUNITY_SAMPLES;

  const latestMinutes =
    iqrResult.valid.length > 0
      ? Math.min(...iqrResult.valid.map((r) => r.minutesAgo))
      : 120;

  if (isLowData) {
    const fallbackSource: PriceSource = commodity.preferredFallback;
    const fallbackPrice =
      fallbackSource === 'PIHPS' ? commodity.pihpsPrice : commodity.bapanasPrice;
    const fallbackLabel =
      fallbackSource === 'PIHPS'
        ? `PIHPS · ${commodity.pihpsUpdatedLabel}`
        : `Bapanas · ${commodity.bapanasUpdatedLabel}`;

    const deltaNominal = fallbackPrice - commodity.yesterdayPrice;
    const deltaPercent =
      commodity.yesterdayPrice > 0
        ? (deltaNominal / commodity.yesterdayPrice) * 100
        : 0;

    return {
      displayPrice: fallbackPrice,
      source: fallbackSource,
      freshnessLabel: fallbackLabel,
      sampleCount: validPrices.length,
      isLowData: true,
      medianCommunity: validPrices.length > 0 ? medianOf(validPrices) : null,
      minValid: validPrices.length > 0 ? Math.min(...validPrices) : fallbackPrice - 300,
      maxValid: validPrices.length > 0 ? Math.max(...validPrices) : fallbackPrice + 300,
      iqrResult,
      deltaPercent,
      deltaNominal,
    };
  }

  const median = medianOf(validPrices);
  const deltaNominal = median - commodity.yesterdayPrice;
  const deltaPercent =
    commodity.yesterdayPrice > 0 ? (deltaNominal / commodity.yesterdayPrice) * 100 : 0;

  return {
    displayPrice: median,
    source: 'Komunitas',
    freshnessLabel: `Komunitas · n=${validPrices.length} · ${formatRelativeMinutes(latestMinutes)}`,
    sampleCount: validPrices.length,
    isLowData: false,
    medianCommunity: median,
    minValid: Math.min(...validPrices),
    maxValid: Math.max(...validPrices),
    iqrResult,
    deltaPercent,
    deltaNominal,
  };
}
