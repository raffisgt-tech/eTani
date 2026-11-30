import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  CloudOff,
  Gavel,
  Headset,
  Info,
  Landmark,
  PlusCircle,
  RefreshCw,
  Shield,
  Verified,
  WifiOff,
} from 'lucide-react';
import { useETani } from '../context/ETaniContext';
import { formatRupiah } from '../lib/format';

type StateTab = 'all' | 'empty' | 'skeleton' | 'error' | 'lowdata';

export const StatesSheet: React.FC = () => {
  const {
    priceSummaries,
    commodities,
    navigate,
    openBuatListingWith,
    setIsVolunteerSheetOpen,
    showToast,
  } = useETani();

  const [filterTab, setFilterTab] = useState<StateTab>('all');
  const [showLoadedPreview, setShowLoadedPreview] = useState<boolean>(false);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const [offlineModeActive, setOfflineModeActive] = useState<boolean>(false);

  const lowDataCommodity =
    commodities.find((c) => c.slug === 'bawang-merah-super') ?? commodities[1];
  const lowDataSummary = priceSummaries[lowDataCommodity.slug];

  const handleRetry = () => {
    setIsRetrying(true);
    setTimeout(() => {
      setIsRetrying(false);
      showToast('Koneksi dipulihkan! Data harga terbaru siap ditampilkan.');
    }, 800);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Sub-header & Filter Pills */}
      <section className="w-full bg-surface-container-low/70 py-8 border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Sistem Desain &amp; Status Aplikasi · UI Component States
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
                Lembar Status Komponen (Application States)
              </h1>
              <p className="text-sm sm:text-base text-on-surface-variant mt-1.5">
                Standar visual penanganan kondisi sistem eTani: Empty State, Loading Skeleton, Error
                State, dan Low-Data Fallback tanpa layout shift dan ramah petani.
              </p>
            </div>

            <div className="flex items-center flex-wrap gap-1.5 p-1 bg-surface-container-highest/60 rounded-xl">
              {(
                [
                  { id: 'all', label: 'Semua Status (4)' },
                  { id: 'empty', label: 'Empty State' },
                  { id: 'skeleton', label: 'Loading Skeleton' },
                  { id: 'error', label: 'Error State' },
                  { id: 'lowdata', label: 'Low-Data Fallback' },
                ] as { id: StateTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-surface-light text-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* States Cards Container */}
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-10 space-y-12 w-full">
        {/* 1. EMPTY STATE */}
        {(filterTab === 'all' || filterTab === 'empty') && (
          <article className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary text-sm flex items-center justify-center font-bold">
                  1
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-on-surface">
                    Kondisi Kosong (Empty State)
                  </h2>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Konteks: Dasbor Petani ketika petani belum memiliki entri panen aktif.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-surface-container text-xs font-semibold text-on-surface-variant">
                Prinsip: Ramah, Edukatif &amp; Akselerasi CTA
              </span>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-6 sm:p-10 text-center space-y-5">
              <div className="w-20 h-20 rounded-2xl bg-surface-container-low mx-auto flex items-center justify-center text-primary">
                <svg className="w-12 h-12" fill="none" viewBox="0 0 56 56" aria-hidden="true">
                  <rect fill="currentColor" fillOpacity="0.12" height="32" rx="8" width="48" x="4" y="16" />
                  <path
                    d="M12 24l8 8-8 8M44 24l-8 8 8 8M20 16V10a4 4 0 014-4h8a4 4 0 014 4v6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  <circle cx="28" cy="32" fill="currentColor" r="5" />
                </svg>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
                Belum Ada Listing Panen Aktif
              </h3>
              <p className="text-sm sm:text-base text-on-surface-variant max-w-xl mx-auto">
                Anda belum memposting hasil panen cabai atau bawang. Buat listing panen pertama
                Anda dalam 2 menit untuk langsung mendapatkan rekomendasi pembeli terverifikasi
                dengan kalkulasi laba bersih tertinggi.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface">
                  <Verified className="w-4 h-4 text-primary" /> Bebas potongan tengkulak gelap
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface">
                  <Calculator className="w-4 h-4 text-primary" /> Estimasi laba bersih transparan
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openBuatListingWith()}
                  className="w-full sm:w-auto h-12 px-6 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold rounded-xl shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Buat Listing Pertama Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('kalkulator')}
                  className="w-full sm:w-auto h-12 px-5 bg-surface-container-low text-primary text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Pelajari Cara Kerja eTani</span>
                </button>
              </div>
            </div>
          </article>
        )}

        {/* 2. LOADING SKELETON */}
        {(filterTab === 'all' || filterTab === 'skeleton') && (
          <article className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary text-sm flex items-center justify-center font-bold">
                  2
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-on-surface">
                    Pemuatan Data (Loading Skeleton)
                  </h2>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Konteks: Tabel Harga Komoditas saat agregasi IQR sedang dihitung.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowLoadedPreview((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-primary/10 text-primary text-xs font-bold cursor-pointer"
              >
                {showLoadedPreview ? 'Tampilkan Skeleton' : 'Simulasikan Data Selesai Dimuat'}
              </button>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant text-xs uppercase font-bold">
                    <th className="py-3 px-4 rounded-l-xl">Komoditas</th>
                    <th className="py-3 px-4">Harga Terkini</th>
                    <th className="py-3 px-4">Perubahan 24J</th>
                    <th className="py-3 px-4 rounded-r-xl">Sumber</th>
                  </tr>
                </thead>
                <tbody>
                  {showLoadedPreview
                    ? commodities.slice(0, 3).map((c) => {
                        const s = priceSummaries[c.slug];
                        return (
                          <tr key={c.slug} className="border-t border-outline-variant/20 text-sm">
                            <td className="py-4 px-4 font-bold text-on-surface">{c.name}</td>
                            <td className="py-4 px-4 font-bold tabular-nums">
                              {formatRupiah(s.displayPrice)}/kg
                            </td>
                            <td className="py-4 px-4 font-bold text-price-up tabular-nums">
                              ▲ +{Math.abs(s.deltaPercent).toFixed(1).replace('.', ',')}%
                            </td>
                            <td className="py-4 px-4 text-xs text-primary font-semibold">
                              {s.freshnessLabel}
                            </td>
                          </tr>
                        );
                      })
                    : [1, 2, 3].map((row) => (
                        <tr key={row} className="animate-pulse border-t border-outline-variant/15">
                          <td className="py-4 px-4">
                            <div className="h-4 w-36 bg-surface-container-highest rounded" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-5 w-24 bg-surface-container-highest rounded" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-5 w-16 bg-surface-container-highest rounded-full" />
                          </td>
                          <td className="py-4 px-4">
                            <div className="h-4 w-32 bg-surface-container-highest rounded" />
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </article>
        )}

        {/* 3. ERROR STATE */}
        {(filterTab === 'all' || filterTab === 'error') && (
          <article className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-error text-on-error text-sm flex items-center justify-center font-bold">
                  3
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-on-surface">
                    Penanganan Kendala (Error State)
                  </h2>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Konteks: Gangguan koneksi lapangan saat mengirim laporan atau memuat harga.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-error-container text-on-error-container text-xs font-semibold">
                Prinsip: Bahasa Manusia, Solutif, Data Tetap Aman
              </span>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl border border-error/25 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-error-container text-error flex items-center justify-center shrink-0">
                  <WifiOff className="w-7 h-7" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-error">
                    Gangguan Sambungan Jaringan
                  </div>
                  <h3 className="font-heading text-xl font-bold text-on-surface">
                    Gagal Menampilkan Data Harga Terkini
                  </h3>
                  <p className="text-sm text-on-surface-variant max-w-2xl">
                    Koneksi internet Anda terputus atau sinkronisasi harga sedang terganggu.
                    Laporan dan draf transaksi Anda tetap tersimpan aman di memori perangkat.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleRetry}
                      disabled={isRetrying}
                      className="h-11 px-5 bg-error text-on-error text-sm font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
                      <span>{isRetrying ? 'Mencoba Ulang...' : 'Coba Muat Ulang (Retry)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOfflineModeActive((prev) => !prev);
                        showToast('Mode Offline aktif: menampilkan data tersimpan terakhir.');
                      }}
                      className="h-11 px-4 bg-surface-container-high text-on-surface text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
                    >
                      <CloudOff className="w-4 h-4" />
                      <span>
                        {offlineModeActive
                          ? 'Mode Offline Aktif ✓'
                          : 'Gunakan Mode Offline (Data Tersimpan)'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {offlineModeActive && (
                <div className="p-3.5 rounded-xl bg-price-up/10 text-price-up text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Cache Offline Lokal Aktif: Cabai Rawit Merah terakhir Rp 48.500/kg, Bawang Merah
                    Rp 32.000/kg.
                  </span>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Headset className="w-4 h-4 text-price-warning" />
                  Butuh bantuan mendesak? Posko Brebes: <strong>0812-8899-7711</strong>
                </span>
                <span className="text-text-muted font-mono">NET_TIMEOUT_RETRYABLE</span>
              </div>
            </div>
          </article>
        )}

        {/* 4. LOW-DATA FALLBACK */}
        {(filterTab === 'all' || filterTab === 'lowdata') && (
          <article className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-price-warning text-white text-sm flex items-center justify-center font-bold">
                  4
                </span>
                <div>
                  <h2 className="font-heading text-lg font-bold text-on-surface">
                    Data Komunitas Terbatas (Low-Data Fallback)
                  </h2>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Konteks: Laporan komunitas &lt; 4 sampel valid. Sistem mengalihkan acuan ke
                    PIHPS/Bapanas.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-high text-xs font-semibold">
                <Shield className="w-3.5 h-3.5 text-price-warning" />
                Integritas Algoritma &amp; Anti-Bias
              </span>
            </div>

            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 sm:p-7 space-y-5">
              <div className="p-4 rounded-xl bg-surface-container-high flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-price-warning/20 text-price-warning flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-on-surface">
                        Data Komunitas Sentra Belum Cukup (&lt; 4 Laporan Valid)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-price-warning/20 text-price-warning text-xs font-bold">
                        LOW_DATA
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                      Untuk komoditas <strong>{lowDataCommodity.name}</strong>, saat ini tercatat{' '}
                      <strong>{lowDataSummary.sampleCount} laporan terverifikasi</strong>. Sesuai
                      aturan eTani, acuan dialihkan otomatis ke {lowDataCommodity.preferredFallback}{' '}
                      hingga minimal 4 sampel tercapai.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVolunteerSheetOpen(true)}
                  className="shrink-0 h-10 px-4 rounded-xl bg-surface-container-lowest text-primary text-xs font-bold shadow-xs hover:bg-surface-container flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Laporkan Harga Pasar Ini</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-surface-container-low rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Crowd Intelijen Lokal
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-price-warning/15 text-price-warning text-xs font-bold tabular-nums">
                      {lowDataSummary.sampleCount} dari min. 4 Sampel
                    </span>
                  </div>
                  <h4 className="font-heading text-lg font-bold text-on-surface">
                    {lowDataSummary.isLowData
                      ? 'Data Komunitas Belum Cukup'
                      : 'Ambang Komunitas Terpenuhi!'}
                  </h4>
                  <p className="text-xs sm:text-sm text-on-surface-variant">
                    Algoritma IQR eTani membutuhkan sekurang-kurangnya 4 laporan independen untuk
                    menyaring distorsi harga.
                  </p>
                </div>

                <div className="bg-surface-container-low rounded-xl p-5 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-policy-info inline-flex items-center gap-1">
                      <Landmark className="w-3.5 h-3.5" /> Fallback Resmi Pemerintah
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-policy-info text-white text-xs font-bold">
                      Acuan Aktif
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-surface-container-lowest">
                      <span className="text-xs text-text-muted block">PIHPS BI</span>
                      <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
                        {formatRupiah(lowDataCommodity.pihpsPrice)}/kg
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-surface-container-lowest">
                      <span className="text-xs text-text-muted block">Bapanas RI</span>
                      <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
                        {formatRupiah(lowDataCommodity.bapanasPrice)}/kg
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-on-surface-variant">Rekomendasi aman:</span>
                    {/* SINGLE Accent Lime Pill on Screen */}
                    <span className="px-3 py-1 rounded-lg bg-secondary-fixed text-on-secondary-fixed text-xs font-bold tabular-nums">
                      {formatRupiah(lowDataCommodity.bapanasPrice)} –{' '}
                      {formatRupiah(lowDataCommodity.pihpsPrice)} / kg
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low/70 flex items-center gap-2.5 text-xs text-on-surface-variant">
                <Gavel className="w-4 h-4 text-primary shrink-0" />
                <span>
                  <strong>Jaminan Netralitas Data:</strong> Median komunitas tidak dipublikasikan
                  sebelum mencapai 4 sampel terverifikasi.
                </span>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
