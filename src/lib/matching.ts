import {
  BASE_LOADING_FEE,
  MAX_DISTANCE_KM,
  TRANSPORT_RATE_PER_KM,
  VEHICLE_CAPACITY_KG,
} from '../config';
import { BuyerRequest, FarmerListing, MatchResult } from '../types';
import { gradeRank } from './format';

export interface NetReturnCalculation {
  matchedKg: number;
  grossReturn: number;
  rits: number;
  transportCost: number;
  loadingFee: number;
  totalLogisticsCost: number;
  netReturn: number;
  netPerKg: number;
}

/**
 * Pure Net Return calculator used across both the Fair Price Calculator and
 * Buyer Match Ranking.
 * Formula: Net Return = (Offered Price * Volume) - Real Logistics Cost
 */
export function computeNetReturnValues(params: {
  quantityKg: number;
  pricePerKg: number;
  distanceKm: number;
  customTransportCostPerRit?: number;
  customLoadingFee?: number;
}): NetReturnCalculation {
  const qty = Math.max(0, params.quantityKg);
  const price = Math.max(0, params.pricePerKg);
  const distance = Math.max(0, params.distanceKm);

  const rits = qty > 0 ? Math.max(1, Math.ceil(qty / VEHICLE_CAPACITY_KG)) : 0;
  const grossReturn = qty * price;

  if (distance === 0 || qty === 0) {
    return {
      matchedKg: qty,
      grossReturn,
      rits,
      transportCost: 0,
      loadingFee: 0,
      totalLogisticsCost: 0,
      netReturn: grossReturn,
      netPerKg: qty > 0 ? price : 0,
    };
  }

  const transportCost =
    params.customTransportCostPerRit !== undefined
      ? rits * params.customTransportCostPerRit
      : rits * distance * TRANSPORT_RATE_PER_KM;

  const loadingFee =
    params.customLoadingFee !== undefined
      ? rits * params.customLoadingFee
      : rits * BASE_LOADING_FEE;

  const totalLogisticsCost = transportCost + loadingFee;
  const netReturn = grossReturn - totalLogisticsCost;
  const netPerKg = qty > 0 ? Math.round(netReturn / qty) : 0;

  return {
    matchedKg: qty,
    grossReturn,
    rits,
    transportCost,
    loadingFee,
    totalLogisticsCost,
    netReturn,
    netPerKg,
  };
}

export function netReturn(listing: FarmerListing, buyer: BuyerRequest): NetReturnCalculation {
  const matchedKg = Math.min(listing.weightKg, buyer.maxWeightKg);
  return computeNetReturnValues({
    quantityKg: matchedKg,
    pricePerKg: buyer.offeredPricePerKg,
    distanceKm: buyer.distanceKm,
    customTransportCostPerRit: buyer.customTransportCostPerRit,
    customLoadingFee: buyer.customLoadingFee,
  });
}

/**
 * Filters buyer requests by the 5 strict matching rules:
 * 1. Commodity matches
 * 2. Minimum grade/quality satisfied
 * 3. Farmer harvest volume fits buyer demand window
 * 4. Distance within MAX_DISTANCE_KM
 * 5. Harvest date <= buyer needed-by date
 *
 * Returns matches ranked strictly by highest Net Return (not gross offered price).
 */
export function matchRequests(
  listing: FarmerListing,
  buyerRequests: BuyerRequest[]
): MatchResult[] {
  const eligible = buyerRequests.filter((buyer) => {
    const rule1Commodity = buyer.commoditySlug === listing.commoditySlug;
    const rule2Grade = gradeRank(listing.grade) >= gradeRank(buyer.minGrade);
    const rule3Volume =
      listing.weightKg >= buyer.minWeightKg && listing.weightKg <= buyer.maxWeightKg;
    const rule4Distance = buyer.distanceKm <= MAX_DISTANCE_KM;
    const rule5Schedule = listing.harvestDate <= buyer.neededByDate;

    return rule1Commodity && rule2Grade && rule3Volume && rule4Distance && rule5Schedule;
  });

  if (eligible.length === 0) return [];

  const maxOfferedPrice = Math.max(...eligible.map((b) => b.offeredPricePerKg));

  const calculated: MatchResult[] = eligible.map((buyer) => {
    const calc = netReturn(listing, buyer);
    const isHighestGrossOffer = buyer.offeredPricePerKg === maxOfferedPrice;
    return {
      buyer,
      ...calc,
      isHighestGrossOffer,
    };
  });

  // Sort strictly by highest Net Return descending
  calculated.sort((a, b) => b.netReturn - a.netReturn);

  const bestNet = calculated[0].netReturn;
  return calculated.map((item, idx) => {
    if (idx > 0 && item.isHighestGrossOffer && item.netReturn < bestNet) {
      return {
        ...item,
        marginWarning: `Penawaran kotor tertinggi (${`Rp ${item.buyer.offeredPricePerKg.toLocaleString('id-ID')}/kg`}), namun ongkos angkut jarak ${item.buyer.distanceKm} km memotong laba bersih Anda.`,
      };
    }
    return item;
  });
}
