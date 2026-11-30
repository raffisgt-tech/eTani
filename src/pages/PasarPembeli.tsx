import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Info,
  MessageSquare,
  PlusCircle,
  TrendingUp,
  Verified,
  X,
} from 'lucide-react';
import { PILOT_REGION } from '../config';
import { useETani } from '../context/ETaniContext';
import { formatNumberId, formatPercentDelta, formatRupiah, gradeRank } from '../lib/format';
import { FarmerListing, QualityGrade } from '../types';

export const PasarPembeli: React.FC = () => {
  const {
    commodities,
    priceSummaries,
    listings,
    createBuyerRequest,
    navigate,
    showToast,
  } = useETani();

  // Collapsible Posting Kebutuhan Baru state
  const [isPostOpen, setIsPostOpen] = useState<boolean>(false);
  const [reqBuyerName, setReqBuyerName] = useState<string>('CV Mitra Pangan Brebes');
  const [reqCommoditySlug, setReqCommoditySlug] = useState<string>('cabai-rawit-merah');
  const [reqWeightKg, setReqWeightKg] = useState<number>(500);
  const [reqPrice, setReqPrice] = useState<number>(49500);
  const [reqGrade, setReqGrade] = useState<QualityGrade>('Grade B');
  const [reqLocation, setReqLocation] = useState<string>('Pasar Induk Brebes');
  const [reqDistanceKm, setReqDistanceKm] = useState<number>(15);

  // Filter Sidebar state
  const [filterCommoditySlug, setFilterCommoditySlug] = useState<string>('cabai-rawit-merah');
  const [filterMutu, setFilterMutu] = useState<'Semua' | QualityGrade>('Grade A');
  const [filterMinQty, setFilterMinQty] = useState<number>(500);
  const [filterMaxRadius, setFilterMaxRadius] = useState<number>(30);
  const [filterDate, setFilterDate] = useState<string>('2026-12-10');
  const [sortBy, setSortBy] = useState<'jarak' | 'harga' | 'jumlah'>('jarak');
  const [contactFarmer, setContactFarmer] = useState<FarmerListing | null>(null);

  const refCommoditySlug =
    filterCommoditySlug === 'all' ? 'cabai-rawit-merah' : filterCommoditySlug;
  const refCommodity =
    commodities.find((c) => c.slug === refCommoditySlug) ?? commodities[0];
  const refSummary = priceSummaries[refCommodity.slug];
  const refDelta = formatPercentDelta(refSummary.deltaPercent);

  const filteredListings = useMemo(() => {
    const result = listings.filter((l) => {
      const matchCommodity =
        filterCommoditySlug === 'all' || l.commoditySlug === filterCommoditySlug;
      const matchGrade =
        filterMutu === 'Semua' || gradeRank(l.grade) >= gradeRank(filterMutu);
      const matchQty = l.weightKg >= filterMinQty;
      const matchRadius = l.distanceFromCenterKm <= filterMaxRadius;
      const matchDate = !filterDate || l.harvestDate <= filterDate;
      return matchCommodity && matchGrade && matchQty && matchRadius && matchDate;
    });

    const sorted = [...result];
    if (sortBy === 'jarak') {
      sorted.sort((a, b) => a.distanceFromCenterKm - b.distanceFromCenterKm);
    } else if (sortBy === 'harga') {
      sorted.sort((a, b) => a.askingPricePerKg - b.askingPricePerKg);
    } else {
      sorted.sort((a, b) => b.weightKg - a.weightKg);
    }
    return sorted;
  }, [listings, filterCommoditySlug, filterMutu, filterMinQty, filterMaxRadius, filterDate, sortBy]);

  const handleResetFilters = () => {
    setFilterCommoditySlug('cabai-rawit-merah');
    setFilterMutu('Grade A');
    setFilterMinQty(500);
    setFilterMaxRadius(30);
    setFilterDate('2026-12-10');
  };

  const handlePublishRequest = (e: React.FormEvent) => {
    e.preventDefault();
    createBuyerRequest({
      buyerName: reqBuyerName,
      commoditySlug: reqCommoditySlug,
      weightKg: Math.max(50, reqWeightKg),
      offeredPricePerKg: Math.max(1000, reqPrice),
      minGrade: reqGrade,
      locationLabel: reqLocation,
      distanceKm: Math.max(1, reqDistanceKm),
    });
    setIsPostOpen(false);
  };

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
            className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            2. Rekomendasi Pembeli (Net Return)
          </button>
          <button
            type="button"
            onClick={() => navigate('pasar-pembeli')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            3. Tampilan Pembeli (Cari Petani)
          </button>
        </div>
        <span className="text-xs font-semibold text-text-muted px-2 hidden md:inline">
          Direktori Pasokan Petani Terverifikasi
        </span>
      </div>

      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Pilot Region: {PILOT_REGION} · {listings.length} Petani Aktif
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
            Cari Pasokan Panen Petani
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Temukan petani terverifikasi di sekitar sentra Brebes sesuai kebutuhan komoditas, mutu,
            dan jadwal Anda.
          </p>
        </div>

        <div className="hidden lg:flex items-center gap-4 bg-surface-container-low px-4 py-3 rounded-2xl border border-outline-variant/30">
          <div className="text-right">
            <span className="text-xs text-text-muted block">Referensi {refCommodity.name}</span>
            <span className="font-heading text-xl font-bold text-primary tabular-nums">
              {formatRupiah(refSummary.displayPrice)}
              <span className="text-xs font-normal text-text-muted">/kg</span>
            </span>
          </div>
          <div className="h-8 w-px bg-outline-variant/40" />
          <div
            className={`flex items-center gap-1 text-xs font-bold tabular-nums ${
              refDelta.isUp ? 'text-price-up' : 'text-price-down'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{refDelta.formatted}</span>
          </div>
        </div>
      </section>

      {/* Collapsible Posting Kebutuhan Baru Card */}
      <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-primary-fixed/60 text-primary flex items-center justify-center shrink-0">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-on-surface">
                Posting Kebutuhan Baru
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant">
                Buat permintaan agar langsung muncul pada hasil rekomendasi Net Return petani
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPostOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-sm font-bold cursor-pointer shrink-0"
          >
            <span>{isPostOpen ? 'Tutup Form' : 'Buka Form Kebutuhan'}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${isPostOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {isPostOpen && (
          <form
            onSubmit={handlePublishRequest}
            className="px-4 sm:px-5 pb-5 pt-3 bg-surface-container-low/40 border-t border-outline-variant/30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Nama Usaha Pembeli
              </label>
              <input
                type="text"
                value={reqBuyerName}
                onChange={(e) => setReqBuyerName(e.target.value)}
                required
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Komoditas
              </label>
              <select
                value={reqCommoditySlug}
                onChange={(e) => setReqCommoditySlug(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface"
              >
                {commodities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Volume (kg)
              </label>
              <input
                type="number"
                min={50}
                value={reqWeightKg}
                onChange={(e) => setReqWeightKg(Number(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Target Harga (Rp/kg)
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={reqPrice}
                onChange={(e) => setReqPrice(Number(e.target.value) || 0)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Mutu Minimum
              </label>
              <select
                value={reqGrade}
                onChange={(e) => setReqGrade(e.target.value as QualityGrade)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface"
              >
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B</option>
                <option value="Grade C">Grade C</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Lokasi Gudang / Pasar
              </label>
              <input
                type="text"
                value={reqLocation}
                onChange={(e) => setReqLocation(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-on-surface-variant block">
                Jarak dari Sentra (km)
              </label>
              <input
                type="number"
                min={1}
                max={120}
                value={reqDistanceKm}
                onChange={(e) => setReqDistanceKm(Number(e.target.value) || 1)}
                className="w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full h-11 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold rounded-xl transition-all cursor-pointer"
              >
                Terbitkan Permintaan
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 2-Column Layout: Filter Sidebar + Farmer Table */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Filter Sidebar */}
        <aside className="w-full lg:w-[280px] shrink-0 bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-on-surface">Filter Pencarian</h2>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-komoditas" className="text-xs font-bold text-on-surface-variant block">
              Komoditas
            </label>
            <select
              id="filter-komoditas"
              value={filterCommoditySlug}
              onChange={(e) => setFilterCommoditySlug(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface cursor-pointer"
            >
              <option value="all">Semua Komoditas</option>
              {commodities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-on-surface-variant block">Mutu Minimum</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Semua', 'Grade A', 'Grade B', 'Grade C'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFilterMutu(g)}
                  className={`h-10 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    filterMutu === g
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-qty" className="text-xs font-bold text-on-surface-variant block">
              Jumlah Minimal Dibutuhkan
            </label>
            <div className="relative flex items-center">
              <input
                id="filter-qty"
                type="number"
                min={0}
                step={50}
                value={filterMinQty}
                onChange={(e) => setFilterMinQty(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-11 pl-3 pr-10 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface tabular-nums"
              />
              <span className="absolute right-3 text-xs font-semibold text-text-muted">kg</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface-variant">Radius Jarak Maksimal</span>
              <span className="text-xs font-bold text-primary tabular-nums">≤ {filterMaxRadius} km</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[15, 30, 50, 100].map((rad) => (
                <button
                  key={rad}
                  type="button"
                  onClick={() => setFilterMaxRadius(rad)}
                  className={`h-9 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    filterMaxRadius === rad
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  ≤ {rad} km
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="filter-date" className="text-xs font-bold text-on-surface-variant block">
              Dibutuhkan Paling Lambat
            </label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-text-muted absolute left-3 pointer-events-none" />
              <input
                id="filter-date"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full h-11 pl-9 pr-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-container-low space-y-1">
            <div className="flex items-center gap-1.5 text-primary text-xs font-bold">
              <Info className="w-4 h-4" />
              <span>Harga Referensi</span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Acuan {refCommodity.name}:{' '}
              <strong className="text-on-surface tabular-nums">
                {formatRupiah(refSummary.displayPrice)}/kg
              </strong>
            </p>
            <span className="text-[11px] text-text-muted block">{refSummary.freshnessLabel}</span>
          </div>
        </aside>

        {/* Farmers Table Column */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-container-lowest px-5 py-3.5 rounded-2xl border border-outline-variant/35 shadow-xs">
            <span className="font-heading text-base sm:text-lg font-bold text-on-surface">
              Menampilkan {filteredListings.length} Petani Cocok
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'jarak' | 'harga' | 'jumlah')}
                className="h-9 px-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs font-semibold text-on-surface cursor-pointer"
              >
                <option value="jarak">Jarak Terdekat</option>
                <option value="harga">Harga Terendah</option>
                <option value="jumlah">Stok Terbanyak</option>
              </select>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low text-xs font-bold uppercase tracking-wider text-on-surface-variant border-b border-outline-variant/30">
                  <tr>
                    <th className="py-3.5 px-5">Petani &amp; Desa</th>
                    <th className="py-3.5 px-4">Komoditas &amp; Mutu</th>
                    <th className="py-3.5 px-4 text-right">Jumlah Tersedia</th>
                    <th className="py-3.5 px-4 text-right">Harga Harapan</th>
                    <th className="py-3.5 px-4 text-right">Jarak</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-sm">
                  {filteredListings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 px-6 text-center text-on-surface-variant">
                        Tidak ada petani yang memenuhi kriteria filter ini.{' '}
                        <button
                          type="button"
                          onClick={handleResetFilters}
                          className="text-primary font-bold underline cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredListings.map((farmer) => {
                      const cSummary = priceSummaries[farmer.commoditySlug];
                      const diff = farmer.askingPricePerKg - (cSummary?.displayPrice ?? 0);
                      return (
                        <tr
                          key={farmer.id}
                          className="hover:bg-surface-container-low/40 transition-colors"
                        >
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-on-surface">{farmer.farmerName}</span>
                              {farmer.verified && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold">
                                  <Verified className="w-3 h-3" />
                                  Terverifikasi
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-text-muted block">
                              {farmer.village}, {farmer.district}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-semibold text-on-surface block">
                              {farmer.commodityName}
                            </span>
                            <span className="text-xs font-bold text-primary">{farmer.grade}</span>
                          </td>
                          <td className="py-4 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                            {formatNumberId(farmer.weightKg)} kg
                          </td>
                          <td className="py-4 px-4 text-right tabular-nums whitespace-nowrap">
                            <div className="font-bold text-on-surface">
                              {formatRupiah(farmer.askingPricePerKg)}/kg
                            </div>
                            <span
                              className={`text-xs font-semibold ${
                                diff < 0
                                  ? 'text-price-up'
                                  : diff > 0
                                  ? 'text-price-down'
                                  : 'text-text-muted'
                              }`}
                            >
                              {diff === 0
                                ? 'Sesuai pasar'
                                : `${diff > 0 ? '+' : ''}${formatRupiah(diff)} vs pasar`}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right tabular-nums whitespace-nowrap">
                            {farmer.distanceFromCenterKm} km
                          </td>
                          <td className="py-4 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => setContactFarmer(farmer)}
                              className="inline-flex items-center justify-center h-10 px-4 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold rounded-xl transition-colors cursor-pointer"
                            >
                              Hubungi
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted px-1">
            <span>Harga referensi, bukan harga transaksi.</span>
            <span className="px-2.5 py-1 rounded-lg bg-surface-container-high font-semibold text-on-surface-variant">
              Data demo · eTani Tim Sigiters
            </span>
          </div>
        </div>
      </div>

      {/* Contact Farmer Modal */}
      {contactFarmer && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-on-surface">
                Hubungi {contactFarmer.farmerName}
              </h3>
              <button
                type="button"
                onClick={() => setContactFarmer(null)}
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
                aria-label="Tutup dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5 text-sm">
              <p className="font-bold text-on-surface">
                {contactFarmer.commodityName} · {formatNumberId(contactFarmer.weightKg)} kg (
                {contactFarmer.grade})
              </p>
              <p className="text-xs text-on-surface-variant">
                Lokasi: {contactFarmer.village}, {contactFarmer.district} (
                {contactFarmer.distanceFromCenterKm} km)
              </p>
              <p className="text-xs text-on-surface-variant">
                Harga Harapan: <strong>{formatRupiah(contactFarmer.askingPricePerKg)}/kg</strong> ·
                Siap panen {contactFarmer.harvestDateLabel}
              </p>
              <p className="text-primary font-bold pt-1 tabular-nums">
                WhatsApp Petani: {contactFarmer.phone}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setContactFarmer(null);
                  showToast(`Permintaan pembelian dikirim ke ${contactFarmer.farmerName}.`);
                }}
                className="inline-flex items-center gap-1.5 h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Kirim Tawaran Beli</span>
              </button>
              <button
                type="button"
                onClick={() => setContactFarmer(null)}
                className="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm font-semibold cursor-pointer"
              >
                <Check className="w-4 h-4 inline mr-1" />
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
