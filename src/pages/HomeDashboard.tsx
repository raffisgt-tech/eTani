import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  ExternalLink,
  Info,
  Search,
  ShieldCheck,
  TrendingUp,
  Verified,
} from 'lucide-react';
import { PILOT_REGION } from '../config';
import { useETani } from '../context/ETaniContext';
import { IMAGES } from '../data/seed';
import { formatPercentDelta, formatRupiah } from '../lib/format';
import { Sparkline } from '../components/Sparkline';

export const HomeDashboard: React.FC = () => {
  const {
    commodities,
    priceSummaries,
    priceReports,
    news,
    navigate,
    openBuatListingWith,
    openNewsArticle,
  } = useETani();

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'sayur' | 'pokok'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredCommodities = useMemo(() => {
    return commodities.filter((c) => {
      const catMatch = categoryFilter === 'all' || c.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const textMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.scientificOrGrade.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [commodities, categoryFilter, searchQuery]);

  const totalCommunityReports = useMemo(() => {
    return priceReports.length + 80; // Seed historical + today's crowd reports
  }, [priceReports.length]);

  const previewNews = news.slice(0, 3);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative w-full max-w-[1200px] mx-auto px-4 lg:px-8 pt-8 pb-12 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="text-xs sm:text-sm font-semibold text-primary mb-3">
              Pasar Tani Digital Pilot · {PILOT_REGION}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-bold text-on-surface tracking-tight leading-[1.1] mb-4 max-w-xl [text-wrap:balance]">
              Tahu harga, temukan pembeli, untung lebih.
            </h1>

            <p className="text-base sm:text-lg text-on-surface-variant mb-7 max-w-lg leading-relaxed">
              Platform intelijen harga pangan crowdsource pertama yang memperhitungkan ongkos
              angkut riil dan mencocokkan hasil panen Anda langsung ke pembeli terverifikasi.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto mb-8">
              <button
                type="button"
                onClick={() => openBuatListingWith()}
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Buat listing panen</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#tabel-harga"
                className="inline-flex items-center justify-center h-[52px] px-6 rounded-xl bg-surface-light border border-outline-variant/50 text-on-surface text-sm font-semibold hover:bg-surface-container-low transition-colors"
              >
                Lihat perbandingan harga
              </a>
            </div>

            {/* Quick Trust Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant/40 w-full max-w-md">
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-primary tabular-nums">
                  {commodities.length}
                </span>
                <span className="text-xs text-on-surface-variant">Komoditas Aktif</span>
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-xl font-bold text-primary tabular-nums">
                  {totalCommunityReports}
                </span>
                <span className="text-xs text-on-surface-variant">Laporan Komunitas</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <Verified className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-heading text-lg sm:text-xl font-bold text-on-surface">
                    Transparan
                  </span>
                </div>
                <span className="text-xs text-on-surface-variant">Net Riil Setelah Ongkir</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden shadow-md bg-surface-light border border-outline-variant/30 p-4 flex flex-col gap-4">
              <div className="relative h-52 sm:h-56 w-full rounded-xl overflow-hidden bg-surface-container">
                <img
                  src={IMAGES.heroFarmer}
                  alt="Petani bawang merah di sentra Kabupaten Brebes memeriksa hasil panen pagi hari"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white gap-2">
                  <div>
                    <p className="text-xs opacity-85">Sentra Utama Pilot</p>
                    <p className="font-heading text-lg font-bold leading-snug">
                      Kec. Larangan, Brebes
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-md text-xs font-semibold whitespace-nowrap">
                    Aktif Hari Ini
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <BarChart2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-on-surface-variant">Rata-rata Margin Petani Pilot</p>
                    <p className="font-heading text-base sm:text-lg font-bold text-primary tabular-nums">
                      +18,4%{' '}
                      <span className="text-xs font-normal text-on-surface-variant">
                        vs tengkulak lokal
                      </span>
                    </p>
                  </div>
                </div>
                <TrendingUp className="w-5 h-5 text-price-up shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commodity Intelligence Section */}
      <section id="tabel-harga" className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
              Intelijen Pasar Lapangan
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-on-surface">
              Pantauan Harga Komoditas Hari Ini
            </h2>
          </div>

          {/* Filter Tabs + Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex p-1 bg-surface-container-low rounded-xl border border-outline-variant/30">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'sayur', label: 'Sayuran & Bumbu' },
                  { id: 'pokok', label: 'Pangan Pokok' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-surface-light text-primary shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari komoditas..."
                aria-label="Cari komoditas"
                className="h-[44px] pl-9 pr-4 rounded-xl bg-surface-light border border-outline-variant/40 text-sm text-on-surface placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* IQR Statistical Integrity Banner */}
        <div className="flex items-start sm:items-center gap-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 mb-5">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-sm text-on-surface-variant">
            Setiap data harga komunitas telah dibersihkan secara statistik (
            <strong className="text-on-surface">IQR filter eliminasi anomali</strong>) dan
            disandingkan secara harian dengan acuan resmi nasional (PIHPS BI &amp; Bapanas).
          </p>
        </div>

        {/* Commodity Table */}
        <div className="w-full bg-surface-light rounded-2xl border border-outline-variant/40 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase tracking-wider border-b border-outline-variant/40">
                  <th className="py-3.5 px-4 sm:px-6">Komoditas</th>
                  <th className="py-3.5 px-4">Harga Saat Ini</th>
                  <th className="py-3.5 px-4">Perubahan 24J</th>
                  <th className="py-3.5 px-4">Tren 7 Hari</th>
                  <th className="py-3.5 px-4">Rentang (Min - Max)</th>
                  <th className="py-3.5 px-4">Sumber &amp; Kebaruan</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/25 text-sm">
                {filteredCommodities.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-6 text-center text-on-surface-variant">
                      Komoditas &ldquo;{searchQuery}&rdquo; tidak ditemukan.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setCategoryFilter('all');
                        }}
                        className="text-primary font-semibold underline cursor-pointer"
                      >
                        Reset pencarian
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredCommodities.map((c) => {
                    const summary = priceSummaries[c.slug];
                    const delta = formatPercentDelta(summary.deltaPercent);
                    return (
                      <tr
                        key={c.slug}
                        onClick={() => navigate('commodity-detail', { commoditySlug: c.slug })}
                        className="hover:bg-surface-container-low/50 transition-colors cursor-pointer"
                      >
                        <td className="py-4 px-4 sm:px-6">
                          <div className="font-heading font-bold text-on-surface">{c.name}</div>
                          <div className="text-xs text-on-surface-variant">
                            {c.scientificOrGrade}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-bold text-on-surface tabular-nums whitespace-nowrap">
                          {formatRupiah(summary.displayPrice)}
                          <span className="text-xs font-normal text-on-surface-variant">
                            /{c.unit}
                          </span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center font-bold tabular-nums ${
                              delta.isUp ? 'text-price-up' : 'text-price-down'
                            }`}
                          >
                            {delta.formatted}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <Sparkline
                            values={[...c.sparkline7d.slice(0, 6), summary.displayPrice]}
                            isUp={delta.isUp}
                          />
                        </td>
                        <td className="py-4 px-4 tabular-nums font-medium text-on-surface whitespace-nowrap">
                          {formatRupiah(summary.minValid)} – {formatRupiah(summary.maxValid)}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              summary.source === 'Komunitas'
                                ? 'text-primary'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            {summary.freshnessLabel}
                          </span>
                        </td>
                        <td className="py-4 px-4 sm:px-6 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate('commodity-detail', { commoditySlug: c.slug });
                            }}
                            className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-surface-container-low text-primary text-xs font-bold hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                          >
                            Detail →
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-surface-container-low/70 border-t border-outline-variant/30 flex items-start gap-2.5 text-xs text-on-surface-variant">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              Harga referensi, bukan harga transaksi. Diperbarui otomatis dari pantauan komunitas
              lapangan terverifikasi dan basis data resmi PIHPS Bank Indonesia &amp; Panel Harga
              Bapanas.
            </span>
          </div>
        </div>
      </section>

      {/* Net Return Educational Feature Section */}
      <section className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
        <div className="rounded-2xl bg-surface-light border border-outline-variant/40 p-6 lg:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-start">
              <span className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                Kalkulasi Laba Riil
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-on-surface mb-3 [text-wrap:balance]">
                Kenapa Harga Bersih (Net Return) Lebih Penting?
              </h2>
              <p className="text-sm sm:text-base text-on-surface-variant mb-5 leading-relaxed">
                Harga penawaran tinggi di luar kota sering kali menjebak. eTani mengkalkulasi jarak,
                bahan bakar, dan armada secara otomatis sebelum Anda sepakat menjual muatan.
              </p>
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 w-full mb-5">
                <p className="text-xs text-on-surface-variant mb-1">Rumus Perhitungan Transparan:</p>
                <p className="font-mono text-xs sm:text-sm font-bold text-primary">
                  Net Return = (Harga/kg × Volume) − Ongkir Riil
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('kalkulator')}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors cursor-pointer"
              >
                <span>Coba Kalkulator Harga Wajar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Side-by-side Simulation */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Opsi A */}
              <div className="flex flex-col justify-between p-5 rounded-xl bg-surface-container-low/70 border border-outline-variant/40">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold uppercase text-on-surface-variant">
                      Opsi A (Luar Kota)
                    </span>
                    <span className="text-on-surface-variant tabular-nums">Jarak: 60 km</span>
                  </div>
                  <div className="mb-4">
                    <p className="text-xs text-on-surface-variant">Penawaran kotor</p>
                    <p className="font-heading text-2xl font-bold text-on-surface tabular-nums">
                      Rp 50.000<span className="text-sm font-normal">/kg</span>
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
                      Muatan panen: 1.000 kg (Rp 50.000.000)
                    </p>
                  </div>
                  <div className="py-2 px-3 rounded-lg bg-error-container/50 text-xs font-medium text-price-down flex items-center justify-between mb-4">
                    <span>Ongkos Angkut (Pick-up):</span>
                    <span className="font-bold tabular-nums">− Rp 1.500.000</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface-light border border-outline-variant/30">
                  <span className="text-xs text-on-surface-variant block">
                    Hasil Bersih Diterima:
                  </span>
                  <span className="font-heading text-xl font-bold text-on-surface tabular-nums">
                    Rp 48.500.000
                  </span>
                </div>
              </div>

              {/* Opsi B (Winning — Single Lime Accent) */}
              <div className="relative flex flex-col justify-between p-5 rounded-xl bg-surface-light border-2 border-primary shadow-md">
                <div className="absolute -top-3 right-4 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shadow-sm">
                  ★ +Rp 300.000 Lebih Untung
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold uppercase text-primary">Opsi B (Sentra Lokal)</span>
                    <span className="font-semibold text-primary tabular-nums">Jarak: 8 km</span>
                  </div>
                  <div className="mb-4">
                    <p className="text-xs text-on-surface-variant">Penawaran kotor</p>
                    <p className="font-heading text-2xl font-bold text-on-surface tabular-nums">
                      Rp 49.000<span className="text-sm font-normal">/kg</span>
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
                      Muatan panen: 1.000 kg (Rp 49.000.000)
                    </p>
                  </div>
                  <div className="py-2 px-3 rounded-lg bg-primary/10 text-xs font-medium text-on-surface-variant flex items-center justify-between mb-4">
                    <span>Ongkos Angkut Dekat:</span>
                    <span className="text-primary font-bold tabular-nums">− Rp 200.000</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <span className="text-xs text-primary font-bold block">
                    Hasil Bersih Diterima:
                  </span>
                  <span className="font-heading text-xl font-bold text-primary tabular-nums">
                    Rp 48.800.000
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* News & Policy Preview */}
      <section className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Rangkuman Terverifikasi
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-on-surface">
              Berita &amp; Kebijakan Pasar Terbaru
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('berita')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <span>Lihat Semua Berita</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {previewNews.map((article) => (
            <article
              key={article.id}
              role="button"
              tabIndex={0}
              onClick={() => openNewsArticle(article.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openNewsArticle(article.id);
                }
              }}
              className="flex flex-col justify-between p-5 rounded-2xl bg-surface-light border border-outline-variant/40 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-policy-info">{article.category}</span>
                  <span className="text-text-muted">{article.publishedLabel}</span>
                </div>
                <p className="text-xs text-on-surface-variant mb-1.5">
                  Sumber: {article.sourceName}
                </p>
                <h3 className="font-heading text-lg font-bold text-on-surface group-hover:text-primary transition-colors mb-2 leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm text-on-surface-variant line-clamp-3 mb-4">
                  {article.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:underline underline-offset-4 self-start">
                <span>Buka artikel lengkap</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
