import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Flag,
  Info,
  MapPin,
  MessageSquare,
  Scale,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Verified,
  X,
} from 'lucide-react';
import { Sparkline } from '../components/Sparkline';
import { useETani } from '../context/ETaniContext';
import { formatNumberId, formatRupiah } from '../lib/format';
import { matchRequests } from '../lib/matching';
import { MatchResult } from '../types';

export const HasilRekomendasi: React.FC = () => {
  const {
    listings,
    activeListingId,
    setActiveListingId,
    buyerRequests,
    commodities,
    navigate,
    openBuatListingWith,
    showToast,
  } = useETani();

  const activeListing = useMemo(
    () => listings.find((l) => l.id === activeListingId) ?? listings[0],
    [listings, activeListingId]
  );

  const matches = useMemo(
    () => matchRequests(activeListing, buyerRequests),
    [activeListing, buyerRequests]
  );

  const commodity = useMemo(
    () => commodities.find((c) => c.slug === activeListing.commoditySlug) ?? commodities[0],
    [commodities, activeListing.commoditySlug]
  );

  const [focusedBuyerId, setFocusedBuyerId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState<boolean>(false);
  const [detailMatch, setDetailMatch] = useState<MatchResult | null>(null);
  const [contactMatch, setContactMatch] = useState<MatchResult | null>(null);

  const sidebarMatch = useMemo(() => {
    if (matches.length === 0) return null;
    return matches.find((m) => m.buyer.id === focusedBuyerId) ?? matches[0];
  }, [matches, focusedBuyerId]);

  const highestGrossMatch = useMemo(() => {
    if (matches.length === 0) return null;
    return matches.reduce((best, curr) =>
      curr.grossReturn > best.grossReturn ? curr : best
    );
  }, [matches]);

  const topMatch = matches[0] ?? null;

  const topVsHighestGrossDiff = useMemo(() => {
    if (!topMatch || !highestGrossMatch) return 0;
    if (topMatch.buyer.id === highestGrossMatch.buyer.id) {
      return topMatch.netReturn - activeListing.weightKg * activeListing.askingPricePerKg;
    }
    return topMatch.netReturn - highestGrossMatch.netReturn;
  }, [topMatch, highestGrossMatch, activeListing.weightKg, activeListing.askingPricePerKg]);

  const toggleCompare = (buyerId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(buyerId)) {
        return prev.filter((id) => id !== buyerId);
      }
      if (prev.length >= 3) {
        showToast('Maksimal 3 pembeli dapat dibandingkan sekaligus.');
        return prev;
      }
      return [...prev, buyerId];
    });
  };

  const comparedMatches = useMemo(
    () => matches.filter((m) => compareIds.includes(m.buyer.id)),
    [matches, compareIds]
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Pasar Mode Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-light border border-outline-variant/40 rounded-2xl p-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('buat-listing')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            1. Buat Listing Panen (Petani)
          </button>
          <button
            type="button"
            onClick={() => navigate('hasil-rekomendasi')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            2. Rekomendasi Pembeli (Net Return)
          </button>
          <button
            type="button"
            onClick={() => navigate('pasar-pembeli')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            3. Tampilan Pembeli (Cari Petani)
          </button>
        </div>

        {/* Listing Switcher */}
        <div className="flex items-center gap-2">
          <label htmlFor="active-listing-select" className="text-xs font-semibold text-text-muted">
            Listing:
          </label>
          <select
            id="active-listing-select"
            value={activeListing.id}
            onChange={(e) => {
              setActiveListingId(e.target.value);
              setCompareIds([]);
              setFocusedBuyerId(null);
            }}
            className="h-9 px-2.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs font-bold text-on-surface"
          >
            {listings.slice(0, 6).map((l) => (
              <option key={l.id} value={l.id}>
                #{l.id} · {l.commodityName} ({l.weightKg} kg)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Listing Banner Card */}
      <section className="w-full bg-surface-container-lowest rounded-2xl border border-outline-variant/35 p-5 lg:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Listing Aktif #{activeListing.id}
              </span>
              <span className="text-xs text-text-muted">Dibuat {activeListing.createdAtLabel}</span>
              <span className="text-outline-variant">•</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <Clock className="w-3.5 h-3.5" />
                Jadwal Panen: {activeListing.harvestDateLabel}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
              {activeListing.commodityName} · {formatNumberId(activeListing.weightKg)} kg
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-on-surface-variant">
              <span className="inline-flex items-center gap-1">
                <Verified className="w-4 h-4 text-primary" />
                Mutu {activeListing.grade}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-text-muted" />
                Sentra: {activeListing.district}
              </span>
              <span className="font-semibold text-primary tabular-nums">
                Harga Harapan: {formatRupiah(activeListing.askingPricePerKg)}/kg{' '}
                <span className="text-text-muted font-normal">
                  (Target Kotor{' '}
                  {formatRupiah(activeListing.weightKg * activeListing.askingPricePerKg)})
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                openBuatListingWith({
                  commoditySlug: activeListing.commoditySlug,
                  weightKg: activeListing.weightKg,
                  askingPricePerKg: activeListing.askingPricePerKg,
                })
              }
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container text-on-surface text-sm font-semibold cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Ubah Listing</span>
            </button>
            <button
              type="button"
              onClick={() =>
                showToast(`Tautan Listing #${activeListing.id} disalin untuk dibagikan.`)
              }
              className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-primary text-sm font-semibold cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Bagikan Link</span>
            </button>
          </div>
        </div>
      </section>

      {/* Results Header & Comparison Toolbar */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="w-4 h-4" />
            <span>Pencocokan Pembeli Berbasis Net Return</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Hasil Rekomendasi Pembeli Terverifikasi{' '}
            <span className="text-primary">({matches.length} Ditemukan)</span>
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1 max-w-3xl">
            Diurutkan berdasarkan <strong>Estimasi Bersih Diterima (Net Return)</strong> setelah
            dikurangi ongkos angkut riil, bukan sekadar harga tawaran kotor tertinggi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold">
            ✓ Urutan: Net Return Tertinggi
          </span>
          <button
            type="button"
            onClick={() => {
              if (compareIds.length < 2) {
                showToast('Centang minimal 2 pembeli untuk membandingkan berdampingan.');
                return;
              }
              setShowCompareModal(true);
            }}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface text-xs font-bold hover:bg-surface-container-low shadow-xs cursor-pointer"
          >
            <Scale className="w-4 h-4 text-primary" />
            <span>Bandingkan Pembeli ({compareIds.length}/3)</span>
          </button>
        </div>
      </section>

      {/* Main 2-Col Grid */}
      {matches.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-10 text-center space-y-4">
          <h3 className="font-heading text-xl font-bold text-on-surface">
            Belum ada pembeli yang memenuhi semua 5 kriteria listing ini
          </h3>
          <p className="text-sm text-on-surface-variant max-w-xl mx-auto">
            Periksa kembali volume panen ({formatNumberId(activeListing.weightKg)} kg), mutu (
            {activeListing.grade}), atau jadwal panen agar cocok dengan permintaan pembeli aktif.
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('buat-listing')}
              className="h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
            >
              Sesuaikan Listing Panen
            </button>
            <button
              type="button"
              onClick={() => navigate('pasar-pembeli')}
              className="h-11 px-5 rounded-xl bg-surface-container-low text-primary text-sm font-bold cursor-pointer"
            >
              Posting Permintaan di Pasar
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Match Cards */}
          <div className="lg:col-span-8 space-y-5">
            {matches.map((match, idx) => {
              const isBest = idx === 0;
              const isChecked = compareIds.includes(match.buyer.id);
              const priceVsAsking =
                match.buyer.offeredPricePerKg - activeListing.askingPricePerKg;
              const netVsTarget =
                match.netReturn - activeListing.weightKg * activeListing.askingPricePerKg;

              return (
                <article
                  key={match.buyer.id}
                  onMouseEnter={() => setFocusedBuyerId(match.buyer.id)}
                  className={`bg-surface-container-lowest rounded-2xl overflow-hidden transition-all border ${
                    isBest
                      ? 'border-primary/60 shadow-md'
                      : 'border-outline-variant/35 shadow-sm hover:shadow-md'
                  }`}
                >
                  {/* Best Match Banner with SINGLE Lime Accent Chip */}
                  {isBest && (
                    <div className="bg-primary px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-on-primary">
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                        <Verified className="w-4 h-4 text-secondary-fixed" />★ Rekomendasi Terbaik
                        (Net Margin Tertinggi · Rank #1)
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shadow-xs tabular-nums">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {topVsHighestGrossDiff >= 0 ? '+' : ''}
                        {formatRupiah(topVsHighestGrossDiff)}{' '}
                        {topMatch?.buyer.id === highestGrossMatch?.buyer.id
                          ? 'vs target harga Anda'
                          : 'dibanding tawaran kotor tertinggi'}
                      </span>
                    </div>
                  )}

                  <div className="p-5 lg:p-6 space-y-5">
                    {/* Margin Warning on Highest Gross Offer outranked by logistics cost */}
                    {match.marginWarning && (
                      <div className="p-3.5 rounded-xl bg-error-container text-on-error-container flex items-start gap-2.5 text-xs sm:text-sm">
                        <AlertTriangle className="w-5 h-5 shrink-0 text-error mt-0.5" />
                        <span>
                          <strong>Peringatan Margin:</strong> {match.marginWarning}
                        </span>
                      </div>
                    )}

                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
                            isBest
                              ? 'bg-primary/10 text-primary'
                              : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {match.buyer.initials}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-text-muted">#{idx + 1}</span>
                            <h3 className="font-heading text-lg font-bold text-on-surface">
                              {match.buyer.buyerName}
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                              <Verified className="w-3.5 h-3.5" />
                              Terverifikasi
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                            {match.buyer.buyerType}
                          </p>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 cursor-pointer select-none bg-surface-container-low px-3 py-2 rounded-xl hover:bg-surface-container transition-colors shrink-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompare(match.buyer.id)}
                          className="w-4 h-4 accent-primary cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-on-surface hidden sm:inline">
                          Pilih Bandingkan
                        </span>
                      </label>
                    </div>

                    {/* 4-Column Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-surface-container-low">
                      <div>
                        <span className="text-xs text-text-muted block">Harga Tawaran</span>
                        <span
                          className={`font-heading text-lg font-bold tabular-nums ${
                            isBest ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {formatRupiah(match.buyer.offeredPricePerKg)}
                          <span className="text-xs font-normal text-on-surface-variant">/kg</span>
                        </span>
                        <span
                          className={`text-xs font-semibold block tabular-nums ${
                            priceVsAsking >= 0 ? 'text-price-up' : 'text-price-warning'
                          }`}
                        >
                          {priceVsAsking >= 0 ? '+' : ''}
                          {formatRupiah(priceVsAsking)} vs harapan
                        </span>
                      </div>

                      <div>
                        <span className="text-xs text-text-muted block">Kebutuhan</span>
                        <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
                          {formatNumberId(match.matchedKg)} kg
                        </span>
                        <span className="text-xs font-semibold text-price-up block">
                          Pas 100% Panen
                        </span>
                      </div>

                      <div>
                        <span className="text-xs text-text-muted block">Lokasi &amp; Jarak</span>
                        <span
                          className={`font-heading text-lg font-bold tabular-nums ${
                            match.buyer.distanceKm >= 60 ? 'text-price-down' : 'text-on-surface'
                          }`}
                        >
                          {match.buyer.distanceKm} km
                        </span>
                        <span className="text-xs text-on-surface-variant truncate block">
                          {match.buyer.locationLabel}
                        </span>
                      </div>

                      <div>
                        <span className="text-xs text-text-muted block">Armada Jemput</span>
                        <span className="font-heading text-lg font-bold text-on-surface">
                          {match.buyer.fleetType}
                        </span>
                        <span className="text-xs font-semibold text-primary block">
                          {match.rits} Rit ke Lokasi
                        </span>
                      </div>
                    </div>

                    {/* Itemized Gross -> Logistics -> Net */}
                    <div className="space-y-1.5 px-1 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-on-surface-variant">
                          Pendapatan Kotor (Gross){' '}
                          <span className="text-text-muted text-xs tabular-nums">
                            ({formatNumberId(match.matchedKg)} kg ×{' '}
                            {formatRupiah(match.buyer.offeredPricePerKg)})
                          </span>
                        </span>
                        <span className="font-semibold text-on-surface tabular-nums">
                          {formatRupiah(match.grossReturn)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-on-surface-variant">
                          Ongkos Angkut Riil{' '}
                          <span className="text-text-muted text-xs">
                            ({match.buyer.transportModeLabel})
                          </span>
                        </span>
                        <span className="font-semibold text-price-down tabular-nums">
                          −{formatRupiah(match.totalLogisticsCost)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-on-surface-variant">Komisi / Potongan Tengkulak</span>
                        <span className="font-semibold text-price-up tabular-nums">
                          Rp 0 (Bebas Potongan)
                        </span>
                      </div>
                    </div>

                    {/* Net Return Highlight Box + CTAs */}
                    <div
                      className={`p-4 sm:p-5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                        isBest ? 'bg-surface-container-high/70' : 'bg-surface-container'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-text-muted block">
                          Estimasi Bersih Diterima Petani:
                        </span>
                        <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                          <span
                            className={`font-display text-2xl sm:text-3xl font-bold tabular-nums ${
                              isBest ? 'text-primary' : 'text-on-surface'
                            }`}
                          >
                            {formatRupiah(match.netReturn)}
                          </span>
                          <span className="text-sm font-semibold text-on-surface-variant tabular-nums">
                            (Net {formatRupiah(match.netPerKg)}/kg)
                          </span>
                        </div>
                        <div
                          className={`inline-flex items-center gap-1 mt-1 text-xs font-semibold ${
                            isBest
                              ? 'text-price-up'
                              : match.marginWarning
                              ? 'text-price-down'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {isBest ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span className="tabular-nums">
                                {netVsTarget >= 0 ? '+' : ''}
                                {formatRupiah(netVsTarget)} dibanding target harga harapan Anda!
                              </span>
                            </>
                          ) : topMatch ? (
                            <>
                              <Info className="w-4 h-4 shrink-0" />
                              <span className="tabular-nums">
                                Selisih {formatRupiah(topMatch.netReturn - match.netReturn)} lebih
                                rendah dibanding {topMatch.buyer.buyerName}.
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                        <button
                          type="button"
                          onClick={() => setContactMatch(match)}
                          className={`inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl text-sm font-bold transition-all active:scale-[0.98] cursor-pointer ${
                            isBest
                              ? 'bg-primary hover:bg-primary-container text-on-primary shadow-sm'
                              : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface'
                          }`}
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Hubungi Pembeli</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailMatch(match)}
                          className="inline-flex items-center justify-center gap-1 h-12 px-4 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low text-primary text-sm font-bold cursor-pointer"
                        >
                          <span>Lihat Rincian</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right Sticky Sidebar: Cost Breakdown & Trust */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-32">
            {sidebarMatch && (
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-primary font-heading text-lg font-bold">
                  <span>Simulasi Rincian Biaya</span>
                </div>
                <p className="text-xs sm:text-sm text-on-surface-variant">
                  Breakdown transparansi eTani untuk{' '}
                  <strong className="text-on-surface">{sidebarMatch.buyer.buyerName}</strong>.
                </p>

                <div className="p-3 rounded-xl bg-surface-container-low text-xs text-on-surface">
                  <strong className="text-primary">Formula:</strong> Net Return = (Harga × Volume)
                  − Ongkos Angkut Riil
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-on-surface-variant">
                      Nilai Bruto ({formatNumberId(sidebarMatch.matchedKg)} kg)
                    </span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {formatRupiah(sidebarMatch.grossReturn)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-muted">
                      Jarak Jemput ({sidebarMatch.buyer.locationLabel})
                    </span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      {sidebarMatch.buyer.distanceKm} km
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-muted pl-2">BBM &amp; Sewa Armada ({sidebarMatch.rits} rit)</span>
                    <span className="text-price-down tabular-nums">
                      −{formatRupiah(sidebarMatch.transportCost)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-muted pl-2">Jasa Bongkar Muat</span>
                    <span className="text-price-down tabular-nums">
                      −{formatRupiah(sidebarMatch.loadingFee)}
                    </span>
                  </div>
                  <div className="h-px bg-outline-variant/30 my-1" />
                  <div className="flex justify-between items-center font-semibold text-price-down">
                    <span>Total Potongan Ongkos</span>
                    <span className="tabular-nums">
                      −{formatRupiah(sidebarMatch.totalLogisticsCost)}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-primary/10 flex justify-between items-center mt-2">
                    <div>
                      <span className="text-xs font-bold text-primary block">
                        Bersih Masuk Rekening
                      </span>
                      <span className="text-[11px] text-text-muted">Langsung dari pembeli</span>
                    </div>
                    <span className="font-heading text-lg font-bold text-primary tabular-nums">
                      {formatRupiah(sidebarMatch.netReturn)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 space-y-1.5">
                  <div className="flex justify-between text-xs text-text-muted">
                    <span>Tren Harga {commodity.name} 7 Hari</span>
                    <span className="text-price-up font-semibold">Pantauan Lapangan</span>
                  </div>
                  <div className="w-full h-14 bg-surface-container-low rounded-xl p-2 flex items-center justify-center">
                    <Sparkline values={commodity.sparkline7d} isUp className="w-full h-10" />
                  </div>
                </div>
              </div>
            )}

            {/* Trust Box */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 font-heading text-base font-bold text-on-surface">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h3>Jaminan Keamanan eTani</h3>
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm text-on-surface-variant">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-on-surface">Pembeli Terverifikasi:</strong> Lolos
                    validasi gudang &amp; riwayat transaksi sentra.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-on-surface">Kontak Langsung Tanpa Pungli:</strong> Bebas
                    potongan makelar terselubung.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-on-surface">Timbangan Digital di Lokasi:</strong>{' '}
                    Transparan sebelum muat armada.
                  </span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() =>
                  showToast('Laporan pengawasan harga dikirim ke tim verifikasi lapangan Brebes.')
                }
                className="w-full py-2.5 px-3 rounded-xl bg-surface-container-high hover:bg-error-container hover:text-on-error-container text-on-surface-variant text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Laporkan Ketidaksesuaian Harga</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Detail Breakdown Modal */}
      {detailMatch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-on-surface">
                Rincian {detailMatch.buyer.buyerName}
              </h3>
              <button
                type="button"
                onClick={() => setDetailMatch(null)}
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant cursor-pointer"
                aria-label="Tutup rincian"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low space-y-2 text-sm">
              <div className="text-xs text-text-muted">Target Penerimaan Bersih:</div>
              <div className="font-display text-3xl font-bold text-primary tabular-nums">
                {formatRupiah(detailMatch.netReturn)}
              </div>
              <div className="text-xs text-on-surface-variant tabular-nums">
                Jarak tempuh: {detailMatch.buyer.distanceKm} km · Armada {detailMatch.buyer.fleetType} ({detailMatch.rits} rit)
              </div>
            </div>
            <div className="text-xs sm:text-sm text-on-surface-variant space-y-1.5">
              <div className="flex justify-between">
                <span>Penawaran Kotor:</span>
                <span className="font-semibold tabular-nums">
                  {formatRupiah(detailMatch.grossReturn)}
                </span>
              </div>
              <div className="flex justify-between text-price-down">
                <span>Ongkos Angkut + Bongkar Muat:</span>
                <span className="font-semibold tabular-nums">
                  −{formatRupiah(detailMatch.totalLogisticsCost)}
                </span>
              </div>
              {detailMatch.buyer.notes && (
                <p className="pt-2 text-xs text-text-muted">{detailMatch.buyer.notes}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setDetailMatch(null)}
              className="w-full h-11 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
            >
              Tutup Rincian
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && comparedMatches.length >= 2 && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-3xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-on-surface">
                Perbandingan Pembeli Terpilih ({comparedMatches.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
                aria-label="Tutup perbandingan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/40 text-xs text-text-muted uppercase">
                    <th className="py-2.5 pr-4">Metrik</th>
                    {comparedMatches.map((m) => (
                      <th key={m.buyer.id} className="py-2.5 px-3 text-on-surface font-bold">
                        {m.buyer.buyerName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/25 tabular-nums">
                  <tr>
                    <td className="py-3 pr-4 text-on-surface-variant">Harga Tawaran/kg</td>
                    {comparedMatches.map((m) => (
                      <td key={m.buyer.id} className="py-3 px-3 font-semibold">
                        {formatRupiah(m.buyer.offeredPricePerKg)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-on-surface-variant">Pendapatan Kotor</td>
                    {comparedMatches.map((m) => (
                      <td key={m.buyer.id} className="py-3 px-3">
                        {formatRupiah(m.grossReturn)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-on-surface-variant">Jarak &amp; Armada</td>
                    {comparedMatches.map((m) => (
                      <td key={m.buyer.id} className="py-3 px-3">
                        {m.buyer.distanceKm} km · {m.buyer.fleetType}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-on-surface-variant">Ongkos Angkut Riil</td>
                    {comparedMatches.map((m) => (
                      <td key={m.buyer.id} className="py-3 px-3 text-price-down font-semibold">
                        −{formatRupiah(m.totalLogisticsCost)}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-primary/5">
                    <td className="py-3 pr-4 font-bold text-primary">Net Return (Bersih)</td>
                    {comparedMatches.map((m) => (
                      <td key={m.buyer.id} className="py-3 px-3 font-bold text-primary text-base">
                        {formatRupiah(m.netReturn)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
              >
                Selesai Membandingkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App WhatsApp Contact Preview Modal */}
      {contactMatch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-on-surface">
                Hubungi {contactMatch.buyer.buyerName}
              </h3>
              <button
                type="button"
                onClick={() => setContactMatch(null)}
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
                aria-label="Tutup dialog kontak"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-surface-container-low text-xs sm:text-sm space-y-1.5">
              <p className="text-text-muted">Pesan Siap Kirim (WhatsApp Langsung):</p>
              <p className="text-on-surface font-medium leading-relaxed">
                &ldquo;Halo {contactMatch.buyer.buyerName}, saya petani dari{' '}
                {activeListing.district} memiliki panen {activeListing.commodityName}{' '}
                {formatNumberId(activeListing.weightKg)} kg ({activeListing.grade}) siap{' '}
                {activeListing.harvestDateLabel}. Estimasi Net Return di eTani:{' '}
                {formatRupiah(contactMatch.netReturn)}.&rdquo;
              </p>
              <p className="text-primary font-bold tabular-nums pt-1">
                Kontak Terverifikasi: {contactMatch.buyer.phone}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setContactMatch(null);
                  showToast(
                    `Pesan penawaran dikirim ke ${contactMatch.buyer.buyerName} (${contactMatch.buyer.phone}).`
                  );
                }}
                className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Kirim Pesan Penawaran</span>
              </button>
              <button
                type="button"
                onClick={() => setContactMatch(null)}
                className="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm font-semibold cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
