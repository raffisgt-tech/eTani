import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import { TRANSPORT_RATE_PER_KM, VEHICLE_CAPACITY_KG } from '../config';
import { useETani } from '../context/ETaniContext';
import { formatNumberId, formatRupiah } from '../lib/format';
import { computeNetReturnValues } from '../lib/matching';

export const KalkulatorHarga: React.FC = () => {
  const {
    commodities,
    priceSummaries,
    calculatorPrefill,
    openBuatListingWith,
    navigate,
  } = useETani();

  const [commoditySlug, setCommoditySlug] = useState<string>(
    calculatorPrefill?.commoditySlug ?? 'cabai-rawit-merah'
  );
  const [quantityKg, setQuantityKg] = useState<number>(calculatorPrefill?.quantityKg ?? 500);
  const [offerPrice, setOfferPrice] = useState<number>(
    calculatorPrefill?.offerPricePerKg ?? 50000
  );
  const [distanceKm, setDistanceKm] = useState<number>(14);

  useEffect(() => {
    if (calculatorPrefill) {
      if (calculatorPrefill.commoditySlug) setCommoditySlug(calculatorPrefill.commoditySlug);
      if (calculatorPrefill.quantityKg) setQuantityKg(calculatorPrefill.quantityKg);
      if (calculatorPrefill.offerPricePerKg) setOfferPrice(calculatorPrefill.offerPricePerKg);
    }
  }, [calculatorPrefill]);

  const commodity = useMemo(
    () => commodities.find((c) => c.slug === commoditySlug) ?? commodities[0],
    [commodities, commoditySlug]
  );

  const summary = priceSummaries[commodity.slug];

  const handleCommodityChange = (nextSlug: string) => {
    setCommoditySlug(nextSlug);
    const nextSummary = priceSummaries[nextSlug];
    if (nextSummary) {
      setOfferPrice(nextSummary.displayPrice + 1500);
    }
  };

  const calc = useMemo(
    () =>
      computeNetReturnValues({
        quantityKg,
        pricePerKg: offerPrice,
        distanceKm,
      }),
    [quantityKg, offerPrice, distanceKm]
  );

  const diffVsMarket = calc.netPerKg - summary.displayPrice;
  const pctDiff =
    summary.displayPrice > 0 ? (diffVsMarket / summary.displayPrice) * 100 : 0;
  const pctFormatted = Math.abs(pctDiff).toFixed(1).replace('.', ',');

  const maxRef = Math.max(
    calc.netPerKg,
    summary.displayPrice,
    commodity.pihpsPrice,
    commodity.bapanasPrice,
    1
  ) * 1.05;

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2 mb-8 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">
          Kalkulator Laba Riil
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
          Kalkulator Harga Wajar
        </h1>
        <p className="text-sm sm:text-base text-on-surface-variant">
          Hitung estimasi pendapatan bersih setelah ongkos angkut sebelum Anda menyepakati harga
          dengan pembeli. Hasil diperbarui otomatis saat angka diubah.
        </p>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Inputs */}
        <section className="lg:col-span-5 bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-6 shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-on-surface">
              Parameter Penawaran
            </h2>
            <span className="text-xs font-semibold text-primary">4 Input Cepat</span>
          </div>

          {/* 1. Komoditas */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-commodity" className="text-sm font-semibold text-on-surface">
              1. Komoditas
            </label>
            <select
              id="calc-commodity"
              value={commoditySlug}
              onChange={(e) => handleCommodityChange(e.target.value)}
              className="w-full h-[52px] px-4 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {commodities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name} ({c.scientificOrGrade})
                </option>
              ))}
            </select>
            <p className="text-xs text-on-surface-variant">
              Acuan saat ini:{' '}
              <strong className="text-on-surface tabular-nums">
                {formatRupiah(summary.displayPrice)}/kg
              </strong>{' '}
              ({summary.freshnessLabel})
            </p>
          </div>

          {/* 2. Jumlah Panen */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-qty" className="text-sm font-semibold text-on-surface">
              2. Jumlah Panen
            </label>
            <div className="relative flex items-center">
              <input
                id="calc-qty"
                type="number"
                min={1}
                step={10}
                value={quantityKg || ''}
                onChange={(e) => setQuantityKg(Math.max(0, Number(e.target.value)))}
                className="w-full h-[52px] pl-4 pr-14 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="absolute right-4 text-sm font-semibold text-on-surface-variant pointer-events-none">
                kg
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {[250, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuantityKg(preset)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    quantityKg === preset
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {formatNumberId(preset)} kg
                </button>
              ))}
            </div>
            <p className="text-xs text-on-surface-variant">
              Kapasitas 1 rit Pick-up L300 maksimal {formatNumberId(VEHICLE_CAPACITY_KG)} kg.
            </p>
          </div>

          {/* 3. Harga Tawaran Pembeli */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-price" className="text-sm font-semibold text-on-surface">
              3. Harga Tawaran Pembeli
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-sm font-bold text-on-surface-variant pointer-events-none">
                Rp
              </span>
              <input
                id="calc-price"
                type="number"
                min={0}
                step={500}
                value={offerPrice || ''}
                onChange={(e) => setOfferPrice(Math.max(0, Number(e.target.value)))}
                className="w-full h-[52px] pl-11 pr-14 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="absolute right-4 text-sm font-semibold text-on-surface-variant pointer-events-none">
                /kg
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Masukkan harga kotor yang ditawarkan pengepul atau pembeli.
            </p>
          </div>

          {/* 4. Jarak Lokasi Pembeli */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="calc-distance" className="text-sm font-semibold text-on-surface">
              4. Jarak Lokasi Pembeli
            </label>
            <div className="relative flex items-center">
              <input
                id="calc-distance"
                type="number"
                min={0}
                step={1}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Math.max(0, Number(e.target.value)))}
                className="w-full h-[52px] pl-4 pr-14 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="absolute right-4 text-sm font-semibold text-on-surface-variant pointer-events-none">
                km
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Tarif logistik standar mitra eTani: {formatRupiah(TRANSPORT_RATE_PER_KM)}/km + biaya
              bongkar muat per rit.
            </p>
          </div>
        </section>

        {/* Right Column: Live Calculation Output */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          {/* Primary Result Card */}
          <div className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-7 shadow-md flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Estimasi Bersih Diterima (Net Return)
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Radio className="w-3.5 h-3.5 text-price-up" />
                Update Otomatis
              </span>
            </div>

            <div>
              <div className="font-display text-4xl sm:text-5xl font-bold text-on-surface tabular-nums tracking-tight">
                {formatRupiah(calc.netReturn)}
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-2.5">
                <span className="text-lg font-bold text-primary tabular-nums">
                  Setara {formatRupiah(calc.netPerKg)}/kg bersih
                </span>
                {/* Single Lime Accent Badge */}
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shadow-xs tabular-nums">
                  {diffVsMarket >= 0
                    ? `★ +${formatRupiah(diffVsMarket)}/kg di atas harga pasar`
                    : `★ ${formatRupiah(Math.abs(diffVsMarket))}/kg di bawah harga pasar`}
                </span>
              </div>
            </div>

            {/* Breakdown List */}
            <div className="bg-surface-container-low rounded-xl p-4 sm:p-5 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-on-surface-variant">
                  Pendapatan Kotor ({formatNumberId(quantityKg)} kg × {formatRupiah(offerPrice)})
                </span>
                <span className="font-bold text-on-surface tabular-nums">
                  {formatRupiah(calc.grossReturn)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-on-surface-variant">
                  Ongkos Angkut Riil ({calc.rits} rit × {distanceKm} km + bongkar muat)
                </span>
                <span className="font-bold text-price-down tabular-nums">
                  −{formatRupiah(calc.totalLogisticsCost)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-on-surface-variant">Komisi / Potongan Perantara</span>
                <span className="font-bold text-price-up tabular-nums">Rp 0 (Bebas Potongan)</span>
              </div>
              <div className="h-px bg-outline-variant/40 my-1" />
              <div className="flex items-center justify-between gap-3 text-base">
                <span className="font-bold text-on-surface">Total Diterima</span>
                <span className="font-bold text-primary tabular-nums">
                  {formatRupiah(calc.netReturn)}
                </span>
              </div>
            </div>
          </div>

          {/* Market Benchmark Comparison Bars */}
          <div className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-7 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-on-surface">
                Perbandingan dengan Harga Pasar Brebes
              </h3>
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>

            <div className="space-y-4">
              {/* Bar 1: Net Yours */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-bold text-primary mb-1">
                  <span>Harga Bersih Anda</span>
                  <span className="tabular-nums">{formatRupiah(calc.netPerKg)}/kg</span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(8, (calc.netPerKg / maxRef) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bar 2: Komunitas / Active Reference */}
              <div>
                <div className="flex flex-wrap justify-between text-xs sm:text-sm mb-1 gap-2">
                  <span className="text-on-surface font-medium">
                    Indeks Komunitas{' '}
                    <span className="text-xs text-text-muted">({summary.freshnessLabel})</span>
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    {formatRupiah(summary.displayPrice)}/kg
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full bg-outline-variant transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(8, (summary.displayPrice / maxRef) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bar 3: PIHPS */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-1">
                  <span className="text-on-surface font-medium">
                    PIHPS Bank Indonesia{' '}
                    <span className="text-xs text-text-muted">({commodity.pihpsUpdatedLabel})</span>
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    {formatRupiah(commodity.pihpsPrice)}/kg
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full bg-outline-variant transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(8, (commodity.pihpsPrice / maxRef) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bar 4: Bapanas */}
              <div>
                <div className="flex justify-between text-xs sm:text-sm mb-1">
                  <span className="text-on-surface font-medium">
                    Bapanas Panel Harga{' '}
                    <span className="text-xs text-text-muted">({commodity.bapanasUpdatedLabel})</span>
                  </span>
                  <span className="font-semibold text-on-surface tabular-nums">
                    {formatRupiah(commodity.bapanasPrice)}/kg
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                  <div
                    className="h-full rounded-full bg-outline-variant transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(8, (commodity.bapanasPrice / maxRef) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Verdict */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-container-low">
              {pctDiff >= 0 ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-price-up shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-price-up">
                    ▲ +{pctFormatted}% Lebih tinggi dari acuan pasar lokal. Tawaran ini layak
                    dipertimbangkan.
                  </p>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-price-warning shrink-0 mt-0.5" />
                  <p className="text-sm font-semibold text-price-warning">
                    ▼ −{pctFormatted}% Lebih rendah dari acuan pasar lokal. Pertimbangkan negosiasi
                    ulang atau cek pembeli terdekat.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* CTA Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={() =>
                openBuatListingWith({
                  commoditySlug: commodity.slug,
                  weightKg: quantityKg || 500,
                  askingPricePerKg: offerPrice || summary.displayPrice,
                })
              }
              className="w-full sm:flex-1 h-[52px] px-6 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Buat Listing dengan Harga Ini</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('pasar-pembeli')}
              className="w-full sm:w-auto h-[52px] px-5 rounded-xl bg-surface-light border border-outline-variant/40 text-primary text-sm font-semibold hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              Lihat Daftar Pembeli
            </button>
          </div>
        </section>
      </div>

      <p className="text-xs text-text-muted mt-6">
        Harga referensi, bukan harga transaksi. Perhitungan ongkos angkut bersifat estimasi standar
        armada Pick-up L300 ({formatNumberId(VEHICLE_CAPACITY_KG)} kg/rit).
      </p>
    </div>
  );
};
