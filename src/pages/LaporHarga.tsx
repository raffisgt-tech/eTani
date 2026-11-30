import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  HeartHandshake,
  Shield,
  Users,
  Verified,
} from 'lucide-react';
import { QuickEntryForm } from '../components/QuickEntryForm';
import { PILOT_REGION } from '../config';
import { useETani } from '../context/ETaniContext';
import { formatNumberId, formatRupiah } from '../lib/format';
import { iqrFilter } from '../lib/iqr';
import { QualityGrade } from '../types';

interface SubmittedState {
  commodityName: string;
  pricePerKg: number;
  market: string;
  grade: QualityGrade;
  sampleCount: number;
  isOutlier: boolean;
  lowerBound: number;
  upperBound: number;
}

export const LaporHarga: React.FC = () => {
  const { commodities, priceReports, priceSummaries, navigate } = useETani();
  const [formKey, setFormKey] = useState<number>(0);

  const defaultSummary = priceSummaries['cabai-rawit-merah'];
  const [lastSubmitted, setLastSubmitted] = useState<SubmittedState>({
    commodityName: 'Cabai Rawit Merah',
    pricePerKg: defaultSummary.displayPrice,
    market: 'Pasar Induk Brebes',
    grade: 'Grade A',
    sampleCount: defaultSummary.sampleCount,
    isOutlier: false,
    lowerBound: defaultSummary.iqrResult.lowerBound,
    upperBound: defaultSummary.iqrResult.upperBound,
  });

  const stats = useMemo(() => {
    let outlierCount = 0;
    for (const c of commodities) {
      const list = priceReports.filter((r) => r.commoditySlug === c.slug);
      outlierCount += iqrFilter(list).outliers.length;
    }
    const totalReports = priceReports.length;
    const accuracy =
      totalReports > 0
        ? (((totalReports - outlierCount) / totalReports) * 100).toFixed(1).replace('.', ',')
        : '100,0';
    return {
      totalReports,
      outlierCount,
      accuracy,
      farmersHelped: 128 + (priceReports.length - 36),
    };
  }, [commodities, priceReports]);

  return (
    <div className="flex flex-col w-full">
      {/* Main Hero Context Header */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-8 pt-8 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary text-xs font-semibold mb-3">
              <HeartHandshake className="w-4 h-4 text-primary" />
              <span>Kontributor Relawan Pasar · {PILOT_REGION}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
              Lapor Harga Pasar Cepat (&lt; 15 Detik)
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant mt-2 leading-relaxed">
              Bantu petani lokal mendapatkan transparansi harga wajar. Data yang Anda laporkan
              diverifikasi otomatis melalui algoritma statistik interkuartil (IQR) dan langsung
              memperbarui indeks harga sentra.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/35 shadow-sm shrink-0">
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
              <Verified className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-text-muted">Algoritma Validasi</div>
              <div className="font-heading text-lg font-bold text-on-surface tabular-nums">
                IQR ± 1,5× Aktif
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Workspace Grid */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Quick Entry Form (7 Cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-md p-5 sm:p-7 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5">
              <div>
                <span className="text-xs text-text-muted uppercase tracking-wider font-bold">
                  Formulir Langsung Pasar
                </span>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-on-surface">
                  Input Harga Harian Pasar
                </h2>
              </div>
              {/* SINGLE Accent Lime Pill on Screen */}
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shadow-xs self-start sm:self-auto">
                ⚡ Rata-rata waktu input: 12 detik
              </span>
            </div>

            <QuickEntryForm
              key={formKey}
              onSubmitted={(details) => setLastSubmitted(details)}
            />
          </div>

          {/* Right Column: Live Submitted Status Card & Volunteer Info (5 Cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-md p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-surface-container text-primary text-xs font-semibold">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      lastSubmitted.isOutlier ? 'bg-price-warning' : 'bg-price-up'
                    }`}
                  />
                  {lastSubmitted.isOutlier ? 'Tersimpan sebagai Anomali' : 'Status Pengiriman Berhasil'}
                </span>
                <span className="text-xs text-text-muted">Live</span>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                    lastSubmitted.isOutlier
                      ? 'bg-price-warning/15 text-price-warning'
                      : 'bg-price-up/15 text-price-up'
                  }`}
                >
                  {lastSubmitted.isOutlier ? (
                    <AlertTriangle className="w-6 h-6" />
                  ) : (
                    <CheckCircle2 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-on-surface leading-snug">
                    {lastSubmitted.isOutlier
                      ? 'Laporan dicatat, namun di luar rentang wajar IQR'
                      : 'Terima kasih, harga masuk ke data hari ini!'}
                  </h3>
                  <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                    {lastSubmitted.isOutlier
                      ? 'Sistem tetap menyimpan laporan untuk audit, tetapi tidak memasukkannya ke median agar harga petani tidak terdistorsi.'
                      : 'Data Anda lolos kalkulasi IQR dan langsung diperbarui ke indeks harga dashboard.'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Komoditas:</span>
                  <span className="font-bold text-on-surface">
                    {lastSubmitted.commodityName} ({lastSubmitted.grade})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Harga Terlapor:</span>
                  <span className="font-heading text-lg font-bold text-primary tabular-nums">
                    {formatRupiah(lastSubmitted.pricePerKg)}/kg
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-muted">Pasar:</span>
                  <span className="font-semibold text-on-surface">{lastSubmitted.market}</span>
                </div>

                <div className="p-2.5 rounded-lg bg-surface-container-lowest flex items-start gap-2 text-xs">
                  <Verified
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      lastSubmitted.isOutlier ? 'text-price-warning' : 'text-price-up'
                    }`}
                  />
                  <div>
                    <span
                      className={`font-bold block ${
                        lastSubmitted.isOutlier ? 'text-price-warning' : 'text-price-up'
                      }`}
                    >
                      {lastSubmitted.isOutlier
                        ? '⚠ Ditandai Outlier Statistik IQR'
                        : '✓ Masuk Rentang Wajar (Lolos Validasi Statistik)'}
                    </span>
                    <span className="text-text-muted tabular-nums">
                      Batas IQR: {formatRupiah(lastSubmitted.lowerBound)} –{' '}
                      {formatRupiah(lastSubmitted.upperBound)}/kg
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
                  <span>Kontribusi:</span>
                  <span className="font-bold text-primary tabular-nums">
                    Sampel valid komoditas ini: n={lastSubmitted.sampleCount}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setFormKey((k) => k + 1)}
                  className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container text-on-surface text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Lapor Harga Komoditas Lain +</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="w-full py-2 text-center text-xs font-bold text-primary hover:underline flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Lihat Dashboard Harga Live</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Volunteer Activity Card */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-4 flex items-center gap-4">
              <img
                src="/src/assets/images/market_volunteer_brebes_1796045114774.jpg"
                alt="Relawan pengamat harga di Pasar Induk Brebes"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-xl object-cover shrink-0"
              />
              <div>
                <span className="text-xs font-bold text-primary block">
                  Relawan Lapangan Aktif
                </span>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5 line-clamp-2">
                  Pengumpulan harga langsung dari grosir &amp; pedagang Pasar Induk Brebes pukul
                  06:00 – 10:00 WIB.
                </p>
                <span className="inline-flex items-center gap-1 text-xs text-text-muted mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-price-up" /> ID Relawan: R-BBS-042
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Impact Bento Banner */}
      <section className="max-w-[1200px] mx-auto w-full px-4 lg:px-8 pb-12">
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-sm p-5 sm:p-7 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className="text-xs text-text-muted uppercase font-bold tracking-wider">
                Statistik Transparansi Sentra
              </span>
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-on-surface">
                Dampak Kontribusi Relawan Hari Ini
              </h3>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-surface-container text-on-surface font-semibold self-start md:self-auto">
              Zona Pantauan: {PILOT_REGION} (Sentra 1)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-surface-container-low space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                  <ClipboardCheck className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-price-up">Live Sesi Ini</span>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-on-surface tabular-nums">
                  {formatNumberId(stats.totalReports)}
                </div>
                <div className="font-bold text-sm text-on-surface">Laporan Harga Masuk</div>
                <p className="text-xs text-text-muted mt-1">
                  Dari 5 pasar utama Brebes sejak pukul 05:00 WIB.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-surface-container-low space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                  <Filter className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-text-muted tabular-nums">
                  Akurasi {stats.accuracy}%
                </span>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-on-surface tabular-nums">
                  {stats.outlierCount}
                </div>
                <div className="font-bold text-sm text-on-surface">Outlier Disaring Otomatis</div>
                <p className="text-xs text-text-muted mt-1">
                  Kompensasi fluktuasi abnormal di luar ambang batas IQR.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-surface-container-low space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-price-up">
                  <Users className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold text-primary">Dampak Terbuka</span>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-on-surface tabular-nums">
                  {formatNumberId(stats.farmersHelped)}
                </div>
                <div className="font-bold text-sm text-on-surface">Petani Terbantu Hari Ini</div>
                <p className="text-xs text-text-muted mt-1">
                  Menggunakan data ini untuk negosiasi harga tebas &amp; panen.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-primary/5 flex items-center gap-3 text-xs sm:text-sm text-on-surface">
            <Shield className="w-5 h-5 text-primary shrink-0" />
            <p>
              <strong className="text-primary">Integritas Data eTani:</strong> Data diverifikasi
              secara anonim dan transparan demi melindungi petani dari spekulasi tengkulak serta
              manipulasi harga musiman.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
