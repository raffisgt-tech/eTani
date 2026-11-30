import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CloudCheck,
  Headset,
  Lightbulb,
  MapPin,
  Scale,
  Sparkles,
  Truck,
  Verified,
  Wallet,
} from 'lucide-react';
import { PILOT_REGION, PILOT_SUBDISTRICTS, VEHICLE_CAPACITY_KG } from '../config';
import { useETani } from '../context/ETaniContext';
import { IMAGES } from '../data/seed';
import { formatNumberId, formatRupiah } from '../lib/format';
import { computeNetReturnValues } from '../lib/matching';
import { QualityGrade } from '../types';

const STEPS = [
  { id: 1, short: '1. Komoditas' },
  { id: 2, short: '2. Jumlah Panen' },
  { id: 3, short: '3. Mutu' },
  { id: 4, short: '4. Lokasi' },
  { id: 5, short: '5. Jadwal' },
  { id: 6, short: '6. Harga' },
];

const QUICK_WEIGHTS = [100, 250, 500, 1000, 2500];

export const BuatListing: React.FC = () => {
  const {
    commodities,
    priceSummaries,
    listingPrefill,
    createListing,
    navigate,
    showToast,
  } = useETani();

  const [step, setStep] = useState<number>(2);
  const [commoditySlug, setCommoditySlug] = useState<string>(
    listingPrefill?.commoditySlug ?? 'cabai-rawit-merah'
  );
  const [weightKg, setWeightKg] = useState<number>(listingPrefill?.weightKg ?? 500);
  const [grade, setGrade] = useState<QualityGrade>('Grade A');
  const [district, setDistrict] = useState<string>(PILOT_SUBDISTRICTS[0]);
  const [village, setVillage] = useState<string>('Desa Larangan');
  const [harvestDate, setHarvestDate] = useState<string>('2026-12-02');
  const [askingPriceInput, setAskingPriceInput] = useState<string>(
    formatNumberId(listingPrefill?.askingPricePerKg ?? 48000)
  );
  const [farmerName, setFarmerName] = useState<string>('Slamet Riyadi');
  const [phone, setPhone] = useState<string>('0812-3401-8821');
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);

  useEffect(() => {
    if (!listingPrefill) return;
    if (listingPrefill.commoditySlug) {
      setCommoditySlug(listingPrefill.commoditySlug);
      const refSummary = priceSummaries[listingPrefill.commoditySlug];
      if (!listingPrefill.askingPricePerKg && refSummary) {
        setAskingPriceInput(formatNumberId(refSummary.displayPrice));
      }
    }
    if (listingPrefill.weightKg) {
      setWeightKg(listingPrefill.weightKg);
    }
    if (listingPrefill.askingPricePerKg) {
      setAskingPriceInput(formatNumberId(listingPrefill.askingPricePerKg));
    }
  }, [listingPrefill, priceSummaries]);

  const selectedCommodity = useMemo(
    () => commodities.find((c) => c.slug === commoditySlug) ?? commodities[0],
    [commodities, commoditySlug]
  );

  const summary = priceSummaries[selectedCommodity.slug];

  const askingPrice = useMemo(() => {
    const digits = askingPriceInput.replace(/[^0-9]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }, [askingPriceInput]);

  const netPreview = useMemo(() => {
    return computeNetReturnValues({
      quantityKg: weightKg,
      pricePerKg: askingPrice,
      distanceKm: 14,
    });
  }, [weightKg, askingPrice]);

  const fleetLoadPct = useMemo(() => {
    const remainder = weightKg % VEHICLE_CAPACITY_KG;
    if (weightKg === 0) return 0;
    if (remainder === 0) return 100;
    return Math.round((remainder / VEHICLE_CAPACITY_KG) * 100);
  }, [weightKg]);

  const ritsNeeded = Math.max(1, Math.ceil(Math.max(weightKg, 1) / VEHICLE_CAPACITY_KG));

  const harvestDateLabel = useMemo(() => {
    const d = new Date(`${harvestDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return harvestDate;
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, [harvestDate]);

  const priceFairness = useMemo(() => {
    if (askingPrice <= 0) {
      return { label: 'Masukkan harga harapan per kg', tone: 'neutral' as const };
    }
    const diffPct = ((askingPrice - summary.displayPrice) / summary.displayPrice) * 100;
    if (diffPct <= 5 && diffPct >= -8) {
      return {
        label: 'Sesuai rata-rata pasar setempat ✓ (Peluang terjual > 85% dalam 24 jam)',
        tone: 'good' as const,
      };
    }
    if (diffPct > 5) {
      return {
        label: `+${diffPct.toFixed(1).replace('.', ',')}% di atas median Brebes — negosiasi mungkin butuh waktu lebih lama`,
        tone: 'warn' as const,
      };
    }
    return {
      label: 'Di bawah median pasar — cek kembali batas bawah wajar agar margin optimal',
      tone: 'warn' as const,
    };
  }, [askingPrice, summary.displayPrice]);

  const handleSelectCommodity = (slug: string) => {
    setCommoditySlug(slug);
    const nextSummary = priceSummaries[slug];
    if (nextSummary) {
      setAskingPriceInput(formatNumberId(nextSummary.displayPrice));
    }
  };

  const handlePriceChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    setAskingPriceInput(digits ? parseInt(digits, 10).toLocaleString('id-ID') : '');
  };

  const handlePublish = () => {
    if (weightKg < 50) {
      showToast('Minimal estimasi panen adalah 50 kg untuk penjemputan armada.');
      setStep(2);
      return;
    }
    if (askingPrice <= 0) {
      showToast('Masukkan harga harapan jual per kilogram.');
      setStep(6);
      return;
    }
    createListing({
      farmerName: farmerName.trim() || 'Petani Mitra eTani',
      village: village.trim() || 'Desa Larangan',
      district,
      commoditySlug: selectedCommodity.slug,
      commodityName: selectedCommodity.name,
      grade,
      weightKg,
      askingPricePerKg: askingPrice,
      harvestDate,
      harvestDateLabel,
      distanceFromCenterKm: 12,
      phone,
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Pasar Mode Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-light border border-outline-variant/40 rounded-2xl p-2 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('buat-listing')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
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
            className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            3. Tampilan Pembeli (Cari Petani)
          </button>
        </div>
        <span className="text-xs font-semibold text-text-muted px-2 hidden md:inline">
          Alur Penjualan Panen Langsung
        </span>
      </div>

      {/* Pilot Region Banner Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-surface-container-high/70 border border-outline-variant/30">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
            <Sparkles className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-primary truncate">
              Pilot Project: Sentra Pertanian {PILOT_REGION}
            </p>
            <p className="text-xs sm:text-sm text-on-surface-variant truncate">
              Listing langsung terhubung ke jaringan pembeli Jawa Tengah &amp; Jabodetabek
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest text-primary text-xs font-semibold shadow-xs shrink-0 self-start sm:self-center">
          <span className="h-2 w-2 rounded-full bg-price-up animate-pulse" />
          Aktif Pasar Grosir
        </span>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: 6-Step Wizard Form */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 sm:p-8 space-y-6">
          {/* Interactive 6-Step Progress Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                Langkah {step} dari 6
              </span>
              <span className="text-xs text-on-surface-variant flex items-center gap-1 font-semibold">
                <Verified className="w-4 h-4 text-price-up" />
                {selectedCommodity.name}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
              {STEPS.map((s) => {
                const isDone = s.id < step;
                const isActive = s.id === step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className="flex flex-col gap-1 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded"
                  >
                    <div
                      className={`h-2 rounded-full transition-colors ${
                        isDone || isActive ? 'bg-primary' : 'bg-surface-container-highest group-hover:bg-primary/40'
                      }`}
                    />
                    <span
                      className={`hidden sm:block text-[11px] truncate ${
                        isActive
                          ? 'text-primary font-bold'
                          : isDone
                          ? 'text-primary font-semibold'
                          : 'text-text-muted'
                      }`}
                    >
                      {s.short} {isDone ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 1: Komoditas */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Komoditas apa yang akan Anda panen?
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Pilih komoditas agar sistem menampilkan acuan harga lokal Brebes &amp; pembeli
                  terverifikasi yang cocok.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {commodities.map((c) => {
                  const s = priceSummaries[c.slug];
                  const active = c.slug === commoditySlug;
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => handleSelectCommodity(c.slug)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-primary/10 border-primary shadow-xs'
                          : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                      }`}
                    >
                      <div>
                        <p className="font-heading font-bold text-on-surface">{c.name}</p>
                        <p className="text-xs text-text-muted">{c.scientificOrGrade}</p>
                        <p className="text-xs font-semibold text-primary mt-1 tabular-nums">
                          Acuan: {formatRupiah(s.displayPrice)}/kg
                        </p>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Jumlah Panen (Main Stitch Focal Screen) */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Berapa kilogram perkiraan hasil panen Anda?
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Masukkan estimasi total berat panen. Ongkos angkut nantinya dihitung otomatis
                  berdasarkan kapasitas armada pick-up agar laba bersih Anda transparan.
                </p>
              </div>

              {/* Selected Commodity Quick Pill */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low">
                <div className="flex items-center gap-3">
                  <img
                    src={IMAGES.chiliHarvest}
                    alt={selectedCommodity.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover shrink-0 shadow-xs"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-on-surface">
                        {selectedCommodity.name}
                      </span>
                      <Verified className="w-4 h-4 text-price-up" />
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      {district} · {grade}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-primary text-sm font-bold hover:underline cursor-pointer px-2 py-1"
                >
                  Ubah
                </button>
              </div>

              {/* Big Weight Input */}
              <div className="space-y-1.5">
                <label htmlFor="panen-weight" className="block text-sm font-bold text-on-surface">
                  Estimasi Berat Panen Total
                </label>
                <div className="relative flex items-center">
                  <input
                    id="panen-weight"
                    type="number"
                    min={50}
                    step={25}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full h-16 pl-4 pr-24 rounded-xl bg-surface-container-low border border-outline-variant/40 text-3xl font-bold text-on-surface tabular-nums outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-highest text-on-surface text-sm font-bold">
                    <Scale className="w-4 h-4 text-primary" />
                    <span>kg</span>
                  </div>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Min. 50 kg untuk penjemputan kurir lokal armada Tani.
                </p>
              </div>

              {/* Quick Selection Chips */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-on-surface-variant block">
                  Pilihan Cepat:
                </span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_WEIGHTS.map((val) => {
                    const active = weightKg === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setWeightKg(val)}
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-[0.98] cursor-pointer ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high'
                        }`}
                      >
                        {formatNumberId(val)} kg{val === 1000 ? ' (1 Ton)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fleet Load Indicator */}
              <div className="p-4 rounded-xl bg-surface-container-low flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0 text-primary">
                  <Truck className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <h3 className="text-sm font-bold text-on-surface">Rekomendasi Armada Angkut</h3>
                    <span className="text-xs font-bold text-price-up bg-price-up/10 px-2.5 py-0.5 rounded-md tabular-nums">
                      Muatan {ritsNeeded} Rit · {fleetLoadPct}% Kapasitas
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Estimasi armada:{' '}
                    <strong className="text-on-surface">
                      {ritsNeeded} rit Pick-up Colt L300
                    </strong>{' '}
                    (Kapasitas wajar 1.000 kg/rit).
                  </p>
                  <div className="mt-2.5 w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, fleetLoadPct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Integrated Step 6 Preview */}
              <div className="p-4 sm:p-5 rounded-xl bg-surface-container-low/70 border border-outline-variant/35 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-bold">
                        Langkah 6 Preview
                      </span>
                      <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface">
                        Harga Harapan Jual Petani
                      </h3>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Bisa disesuaikan sekarang atau di langkah akhir sebelum publikasi.
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center">
                  <span className="absolute left-4 text-lg font-bold text-on-surface-variant">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label="Harga harapan jual per kilogram"
                    value={askingPriceInput}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    className="w-full h-14 pl-12 pr-16 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-xl font-bold text-on-surface tabular-nums outline-none focus:ring-2 focus:ring-primary"
                  />
                  <span className="absolute right-4 text-sm font-semibold text-on-surface-variant">
                    / kg
                  </span>
                </div>

                {/* Live Brebes Market Context Box */}
                <div className="p-3.5 rounded-xl bg-surface-container-lowest space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-on-surface">
                      <Lightbulb className="w-4 h-4 text-price-warning" />
                      <span>Harga Pasar Brebes Hari Ini:</span>
                    </div>
                    <span className="font-bold text-primary tabular-nums text-base">
                      {formatRupiah(summary.minValid)} – {formatRupiah(summary.maxValid)}{' '}
                      <span className="text-xs font-normal text-on-surface-variant">/kg</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container text-on-surface">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {summary.freshnessLabel}:{' '}
                      <strong className="tabular-nums">{formatRupiah(summary.displayPrice)}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container text-on-surface">
                      <span className="h-1.5 w-1.5 rounded-full bg-policy-info" />
                      PIHPS: <strong className="tabular-nums">{formatRupiah(selectedCommodity.pihpsPrice)}</strong>
                    </span>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                      priceFairness.tone === 'good'
                        ? 'bg-price-up/10 text-price-up'
                        : 'bg-price-warning/15 text-price-warning'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{priceFairness.label}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Mutu / Grade */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Pilih tingkat mutu hasil panen
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Kesesuaian grade membantu mencocokkan permintaan industri, katering, maupun pasar
                  induk tanpa penolakan saat timbang di kebun.
                </p>
              </div>
              <div className="space-y-3">
                {(
                  [
                    {
                      id: 'Grade A' as QualityGrade,
                      title: 'Grade A (Petik Segar / Pilihan Super)',
                      desc: 'Ukuran seragam, warna cerah penuh, bebas busuk & tangkai utuh.',
                    },
                    {
                      id: 'Grade B' as QualityGrade,
                      title: 'Grade B (Campur Standar Pasar Induk)',
                      desc: 'Kualitas baik layak konsumsi rumah tangga & katering, variasi ukuran wajar.',
                    },
                    {
                      id: 'Grade C' as QualityGrade,
                      title: 'Grade C (Ekonomis / Bahan Olahan)',
                      desc: 'Cocok untuk industri sambal, saus, atau pengolahan cepat.',
                    },
                  ] as const
                ).map((item) => {
                  const active = grade === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGrade(item.id)}
                      className={`w-full p-4 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-primary/10 border-primary shadow-xs'
                          : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                      }`}
                    >
                      <div>
                        <p className="font-heading font-bold text-on-surface">{item.title}</p>
                        <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                      {active && <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Lokasi */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Di mana lokasi titik jemput panen Anda?
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Lokasi menentukan jarak tempuh armada pembeli dan ongkos angkut riil dalam
                  perhitungan Net Return.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="listing-district" className="text-sm font-bold text-on-surface block">
                    Kecamatan Sentra (Brebes)
                  </label>
                  <select
                    id="listing-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm font-medium text-on-surface"
                  >
                    {PILOT_SUBDISTRICTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="listing-village" className="text-sm font-bold text-on-surface block">
                    Desa / Dusun Titik Muat
                  </label>
                  <input
                    id="listing-village"
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="listing-farmer" className="text-sm font-bold text-on-surface block">
                    Nama Petani / Kelompok Tani
                  </label>
                  <input
                    id="listing-farmer"
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="listing-phone" className="text-sm font-bold text-on-surface block">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    id="listing-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-12 px-3 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm text-on-surface tabular-nums"
                  />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-container-low flex items-center gap-2.5 text-xs text-on-surface-variant">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>Akses jalan dapat dilalui kendaraan Pick-up L300 &amp; Truk Engkel.</span>
              </div>
            </div>
          )}

          {/* Step 5: Jadwal */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Kapan panen siap dijemput pembeli?
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Hanya pembeli dengan tanggal kebutuhan pada atau setelah jadwal panen Anda yang
                  akan ditampilkan.
                </p>
              </div>
              <div className="space-y-2 max-w-sm">
                <label htmlFor="listing-date" className="text-sm font-bold text-on-surface block">
                  Tanggal Siap Panen / Muat
                </label>
                <input
                  id="listing-date"
                  type="date"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-surface-container-low border border-outline-variant/40 text-sm font-semibold text-on-surface"
                />
                <p className="text-xs text-primary font-semibold">Terjadwal: {harvestDateLabel}</p>
              </div>
            </div>
          )}

          {/* Step 6: Harga & Publikasi */}
          {step === 6 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                  Tentukan harga harapan jual per kilogram
                </h1>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Bandingkan harga harapan Anda dengan indeks komunitas Brebes dan PIHPS sebelum
                  mencocokkan pembeli.
                </p>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-lg font-bold text-on-surface-variant">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Harga harapan akhir per kg"
                  value={askingPriceInput}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  className="w-full h-16 pl-12 pr-16 rounded-xl bg-surface-container-low border border-outline-variant/40 text-2xl font-bold text-on-surface tabular-nums outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="absolute right-4 text-sm font-semibold text-on-surface-variant">
                  / kg
                </span>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-on-surface-variant">Median Komunitas ({summary.sampleCount} sampel):</span>
                  <span className="font-bold text-primary tabular-nums">
                    {formatRupiah(summary.displayPrice)}/kg
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-on-surface-variant">PIHPS Bank Indonesia:</span>
                  <span className="font-bold text-on-surface tabular-nums">
                    {formatRupiah(selectedCommodity.pihpsPrice)}/kg
                  </span>
                </div>
                <p
                  className={`text-xs font-bold pt-1 ${
                    priceFairness.tone === 'good' ? 'text-price-up' : 'text-price-warning'
                  }`}
                >
                  {priceFairness.label}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons Footer */}
          <div className="pt-4 border-t border-outline-variant/30 space-y-3">
            <div className="flex flex-col-reverse sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                disabled={step === 1}
                className="w-full sm:w-auto h-12 px-5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest disabled:opacity-45 text-on-surface text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Langkah Sebelumnya</span>
              </button>

              {step < 6 ? (
                <div className="w-full sm:flex-1 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => setStep((prev) => Math.min(6, prev + 1))}
                    className="w-full sm:flex-1 h-[52px] px-6 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Lanjut ke {STEPS[step].short.replace(/^\d+\.\s*/, '')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handlePublish}
                    className="w-full sm:w-auto h-[52px] px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-sm font-bold cursor-pointer whitespace-nowrap"
                  >
                    Cari Pembeli Sekarang →
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  className="w-full sm:flex-1 h-[52px] px-6 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm sm:text-base font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-5 h-5" />
                  <span>Publikasikan &amp; Cari Pembeli →</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CloudCheck className="w-4 h-4 text-price-up" />
                Draf listing tersimpan otomatis di sesi ini
              </span>
              <span>Batal listing kapan pun tanpa penalti</span>
            </div>
          </div>
        </section>

        {/* Right Column: Live Summary & Field Trust */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Live Draft Summary */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-on-surface">
                Ringkasan Listing Anda
              </h2>
              {/* SINGLE Accent Lime Pill on Screen */}
              <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold">
                Draf Siap Kirim
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant">Komoditas:</span>
                <span className="font-bold text-on-surface">{selectedCommodity.name}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant">Sentra Panen:</span>
                <span className="font-semibold text-on-surface">{district}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant">Target Mutu:</span>
                <span className="font-bold text-primary">{grade}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
                <span className="text-on-surface-variant">Jadwal Petik:</span>
                <span className="font-semibold text-on-surface">{harvestDateLabel}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  Potensi Bruto Panen:
                </span>
                <Wallet className="w-4 h-4 text-primary" />
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-2xl sm:text-3xl font-bold text-primary tabular-nums">
                  {formatRupiah(netPreview.grossReturn)}
                </span>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  ({formatNumberId(weightKg)} kg × {formatRupiah(askingPrice)})
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-1.5">
                Estimasi laba bersih setelah kurir pick-up terdekat (14 km):{' '}
                <strong className="text-on-surface tabular-nums">
                  {formatRupiah(netPreview.netReturn)}
                </strong>
              </p>
            </div>
          </div>

          {/* Field Verification Card */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm overflow-hidden">
            <div className="relative h-44 w-full">
              <img
                src={IMAGES.heroFarmer}
                alt="Petani mitra terverifikasi di Kabupaten Brebes"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="text-sm font-bold">Kebun Pak {farmerName || 'Slamet Riyadi'}</p>
                <p className="text-xs text-white/80">
                  Petani Terverifikasi · 12x Transaksi Sukses eTani
                </p>
              </div>
            </div>
            <div className="p-4 text-xs sm:text-sm text-on-surface-variant">
              Listing Anda langsung dicocokkan dengan jaringan pengepul, koperasi, dan industri
              terverifikasi di Jawa Tengah &amp; Jabodetabek.
            </div>
          </div>

          {/* Help Desk Card */}
          <div className="p-4 rounded-2xl bg-surface-container-high/50 border border-outline-variant/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Headset className="w-7 h-7 text-primary shrink-0" />
              <div>
                <p className="text-sm font-bold text-on-surface">Butuh Bantuan Petugas Lapang?</p>
                <p className="text-xs text-on-surface-variant">
                  Koordinator Brebes: Mas Yanto (0812-8899-7711)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-surface-container-lowest text-primary text-xs font-bold shadow-xs hover:bg-surface-container cursor-pointer shrink-0"
            >
              Hubungi
            </button>
          </div>
        </aside>
      </div>

      {/* In-App Help Modal */}
      {showHelpModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="font-heading text-lg font-bold text-on-surface">
              Kontak Petugas Pendamping Brebes
            </h3>
            <p className="text-sm text-on-surface-variant">
              Mas Yanto siap membantu verifikasi mutu panen dan penjadwalan armada pick-up di
              Kecamatan Larangan, Wanasari, dan Bulakamba.
            </p>
            <div className="p-3.5 rounded-xl bg-surface-container-low text-sm space-y-1">
              <p className="font-bold text-on-surface">Posko Relawan Pasar Induk Brebes</p>
              <p className="text-primary font-semibold tabular-nums">WhatsApp: 0812-8899-7711</p>
              <p className="text-xs text-text-muted">Jam layanan: 05:00 – 17:00 WIB</p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowHelpModal(false);
                  showToast('Permintaan panggilan balik dikirim ke Posko Brebes.');
                }}
                className="h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
              >
                Kirim Permintaan Bantuan
              </button>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="h-11 px-4 rounded-xl bg-surface-container-low text-on-surface text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
