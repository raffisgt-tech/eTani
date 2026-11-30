import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Home,
  Info,
  MapPin,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import { useETani } from '../context/ETaniContext';
import { formatPercentDelta, formatRupiah } from '../lib/format';

type Timeframe = '1H' | '1M' | '1B' | '1T';

export const CommodityDetail: React.FC = () => {
  const {
    commodities,
    selectedCommoditySlug,
    setSelectedCommoditySlug,
    priceSummaries,
    news,
    navigate,
    openNewsArticle,
    openBuatListingWith,
    openCalculatorWith,
    showToast,
  } = useETani();

  const commodity = useMemo(
    () => commodities.find((c) => c.slug === selectedCommoditySlug) ?? commodities[0],
    [commodities, selectedCommoditySlug]
  );

  const summary = priceSummaries[commodity.slug];
  const delta = formatPercentDelta(summary.deltaPercent);
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [showOutliers, setShowOutliers] = useState<boolean>(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const chartSeries = useMemo(() => {
    if (timeframe === '1H') {
      return commodity.history1d.map((p, idx) =>
        idx === commodity.history1d.length - 1
          ? { label: p.label, price: summary.displayPrice }
          : p
      );
    }
    if (timeframe === '1M') {
      return [...commodity.history7d]
        .reverse()
        .map((h, idx, arr) => ({
          label: h.shortLabel,
          price: idx === arr.length - 1 ? summary.displayPrice : h.community,
        }));
    }
    if (timeframe === '1B') {
      return commodity.history1m.map((p, idx) =>
        idx === commodity.history1m.length - 1
          ? { label: p.label, price: summary.displayPrice }
          : p
      );
    }
    return commodity.history1y.map((p, idx) =>
      idx === commodity.history1y.length - 1
        ? { label: p.label, price: summary.displayPrice }
        : p
    );
  }, [commodity, timeframe, summary.displayPrice]);

  const activePointIndex =
    hoverIndex !== null && hoverIndex < chartSeries.length
      ? hoverIndex
      : chartSeries.length - 1;
  const activePoint = chartSeries[activePointIndex];

  const stats7d = useMemo(() => {
    const prices = [...commodity.history7d.map((h) => h.community), summary.displayPrice];
    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const totalSamples = commodity.history7d.reduce((acc, h) => acc + h.samples, 0);
    return { high, low, avg, totalSamples };
  }, [commodity.history7d, summary.displayPrice]);

  const relatedNews = useMemo(() => {
    const matched = news.filter((n) => n.commoditySlugs.includes(commodity.slug));
    return (matched.length >= 2 ? matched : news).slice(0, 2);
  }, [news, commodity.slug]);

  const handleDownloadCsv = () => {
    const header = 'Tanggal,Komunitas_Median_Rp,PIHPS_BI_Rp,Bapanas_Rp,Min_Rp,Max_Rp,Sampel_n\n';
    const rows = commodity.history7d
      .map(
        (r, idx) =>
          `"${r.dateLabel}",${idx === 0 ? summary.displayPrice : r.community},${r.pihps},${r.bapanas},${r.min},${r.max},${idx === 0 ? summary.sampleCount : r.samples}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `etani-riwayat-${commodity.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Data historis ${commodity.name} berhasil diunduh (.csv).`);
  };

  // Chart SVG coordinates
  const svgW = 840;
  const svgH = 200;
  const padX = 24;
  const padY = 20;
  const minVal = Math.min(...chartSeries.map((p) => p.price)) * 0.96;
  const maxVal = Math.max(...chartSeries.map((p) => p.price)) * 1.03;
  const rangeVal = maxVal - minVal || 1;

  const coords = chartSeries.map((p, idx) => {
    const x =
      chartSeries.length > 1
        ? padX + (idx / (chartSeries.length - 1)) * (svgW - padX * 2)
        : svgW / 2;
    const y = svgH - padY - ((p.price - minVal) / rangeVal) * (svgH - padY * 2);
    return { x, y, ...p };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const polygonPoints = `${polylinePoints} ${coords[coords.length - 1].x.toFixed(1)},${svgH - 4} ${coords[0].x.toFixed(1)},${svgH - 4}`;
  const activeCoord = coords[activePointIndex];

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 lg:px-8 pt-6 pb-12 flex flex-col gap-6">
      {/* Breadcrumbs & Quick Commodity Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-on-surface-variant">
            <li>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Beranda
              </button>
            </li>
            <li>/</li>
            <li>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:text-primary cursor-pointer"
              >
                Harga Komoditas
              </button>
            </li>
            <li>/</li>
            <li className="font-semibold text-on-surface">{commodity.name}</li>
          </ol>
        </nav>

        <div className="flex items-center gap-2">
          <label htmlFor="detail-commodity-switch" className="text-xs text-on-surface-variant">
            Komoditas:
          </label>
          <select
            id="detail-commodity-switch"
            value={commodity.slug}
            onChange={(e) => setSelectedCommoditySlug(e.target.value)}
            className="h-9 px-3 rounded-lg bg-surface-light border border-outline-variant/40 text-xs font-semibold text-on-surface cursor-pointer"
          >
            {commodities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Header Komoditas & Key Metrics */}
      <section className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            <span className="font-semibold text-primary">{commodity.supplyStatus}</span>
            <span aria-hidden="true">·</span>
            <span>{commodity.scientificOrGrade}</span>
            <span aria-hidden="true">·</span>
            <span>PIHPS Validated</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
            {commodity.name}
          </h1>

          <p className="text-sm text-on-surface-variant flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-primary shrink-0" />
            <span>Sentra Pantauan: {commodity.sentraLabel}</span>
          </p>

          <div className="flex flex-wrap items-baseline gap-4 pt-1">
            <span className="font-display text-4xl sm:text-5xl font-bold text-primary tabular-nums tracking-tight">
              {formatRupiah(summary.displayPrice)}
              <span className="text-xl font-semibold text-on-surface-variant">
                /{commodity.unit}
              </span>
            </span>
            <span
              className={`inline-flex items-center gap-1 text-base font-bold tabular-nums ${
                delta.isUp ? 'text-price-up' : 'text-price-down'
              }`}
            >
              {delta.formatted} ({delta.sign}
              {formatRupiah(Math.abs(summary.deltaNominal))})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant pt-1">
            <span className="font-semibold text-primary">{summary.freshnessLabel}</span>
            <span aria-hidden="true">·</span>
            <span>vs kemarin {formatRupiah(commodity.yesterdayPrice)}/kg</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[260px]">
          <button
            type="button"
            onClick={() =>
              openBuatListingWith({
                commoditySlug: commodity.slug,
                askingPricePerKg: summary.displayPrice,
              })
            }
            className="w-full h-[52px] px-5 bg-primary hover:bg-primary-container text-on-primary text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buat Listing Panen Ini</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              openCalculatorWith({
                commoditySlug: commodity.slug,
                offerPricePerKg: summary.displayPrice + 1500,
              })
            }
            className="w-full h-[44px] px-5 bg-surface-container-low hover:bg-surface-container text-primary text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Buka di Kalkulator Net-Margin</span>
          </button>
        </div>
      </section>

      {/* Low-Data Notice if sampleCount < 4 */}
      {summary.isLowData && (
        <section className="rounded-xl p-4 bg-policy-info/10 border border-policy-info/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-policy-info shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-on-surface">
                Data Komunitas Terbatas ({summary.sampleCount} dari min. 4 laporan valid)
              </p>
              <p className="text-xs sm:text-sm text-on-surface-variant">
                Untuk mencegah distorsi harga, eTani menampilkan rujukan resmi{' '}
                <strong>{summary.source}</strong> sampai 4 laporan komunitas terkumpul.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('lapor-harga')}
            className="shrink-0 h-10 px-4 rounded-xl bg-surface-light border border-outline-variant/40 text-primary text-xs font-bold hover:bg-surface-container-low cursor-pointer"
          >
            + Tambah Laporan Pasar
          </button>
        </section>
      )}

      {/* Interactive Chart Section */}
      <section className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-7 shadow-sm flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-on-surface">
              Tren Dinamika Harga Petani
            </h2>
            <p className="text-sm text-on-surface-variant">
              Sentuh atau arahkan kursor pada grafik untuk melihat rincian tiap titik
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-surface-container-low self-start sm:self-auto">
            {(['1H', '1M', '1B', '1T'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setTimeframe(tf);
                  setHoverIndex(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  timeframe === tf
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Chart Container */}
        <div className="relative w-full bg-surface-container-low/40 rounded-xl border border-outline-variant/25 p-4 flex flex-col gap-3 overflow-hidden">
          {/* Active Point Tooltip */}
          <div className="self-end bg-base-dark text-white rounded-xl px-3.5 py-2.5 shadow-md text-xs z-10 max-w-full">
            <div className="flex items-center justify-between gap-3 text-text-muted-dark">
              <span>{activePoint.label}</span>
              <span className="text-primary-dark font-bold">
                {summary.isLowData ? summary.source : 'Terverifikasi IQR'}
              </span>
            </div>
            <div className="text-base font-bold tabular-nums mt-0.5">
              {formatRupiah(activePoint.price)}/{commodity.unit}
            </div>
          </div>

          <div className="relative w-full h-[180px] sm:h-[210px] min-w-0 min-h-0 overflow-hidden">
            <svg
              className="block w-full h-full"
              viewBox={`0 0 ${svgW} ${svgH}`}
              preserveAspectRatio="none"
              onMouseLeave={() => setHoverIndex(null)}
            >
              <defs>
                <linearGradient id="detailChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[50, 100, 150].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2={svgW}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-outline-variant/40"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <polygon fill="url(#detailChartGrad)" points={polygonPoints} />
              <polyline
                fill="none"
                stroke="#0F766E"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={polylinePoints}
              />
              <line
                x1={activeCoord.x}
                x2={activeCoord.x}
                y1={12}
                y2={svgH - 4}
                stroke="#0F766E"
                strokeDasharray="3 3"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
              {coords.map((pt, idx) => {
                const isActive = idx === activePointIndex;
                return (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6.5 : 4}
                      fill={isActive ? '#EDFF57' : '#FFFFFF'}
                      stroke="#0F766E"
                      strokeWidth="2.5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={16}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoverIndex(idx)}
                      onClick={() => setHoverIndex(idx)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-on-surface-variant pt-1 px-2 tabular-nums min-w-0">
            {chartSeries.map((p, idx) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setHoverIndex(idx)}
                className={`cursor-pointer truncate ${
                  idx === activePointIndex ? 'font-bold text-primary' : ''
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Quick Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-surface-container-low">
            <span className="text-xs text-on-surface-variant block">Tertinggi 7H</span>
            <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
              {formatRupiah(stats7d.high)}
              <span className="text-xs font-normal text-on-surface-variant">/kg</span>
            </span>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <span className="text-xs text-on-surface-variant block">Terendah 7H</span>
            <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
              {formatRupiah(stats7d.low)}
              <span className="text-xs font-normal text-on-surface-variant">/kg</span>
            </span>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <span className="text-xs text-on-surface-variant block">Rata-rata 7H</span>
            <span className="font-heading text-lg font-bold text-primary tabular-nums">
              {formatRupiah(stats7d.avg)}
              <span className="text-xs font-normal text-on-surface-variant">/kg</span>
            </span>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <span className="text-xs text-on-surface-variant block">Volume Sampel 7H</span>
            <span className="font-heading text-lg font-bold text-on-surface tabular-nums">
              {stats7d.totalSamples} Laporan
            </span>
          </div>
        </div>
      </section>

      {/* IQR Outlier Notice Banner + Togglable Extreme Reports */}
      <section className="rounded-2xl p-4 sm:p-5 bg-price-warning/10 border border-price-warning/30 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-price-warning shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-on-surface">
                Filter Anomali Data (Interquartile Range - IQR) Aktif
              </p>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {summary.iqrResult.outliers.length > 0 ? (
                  <>
                    <strong className="text-on-surface">
                      {summary.iqrResult.outliers.length} laporan harga di luar kewajaran
                      disembunyikan secara statistik
                    </strong>{' '}
                    (Batas wajar: {formatRupiah(summary.iqrResult.lowerBound)} –{' '}
                    {formatRupiah(summary.iqrResult.upperBound)}/kg) guna melindungi nilai tawar
                    petani dari spekulasi.
                  </>
                ) : (
                  <>
                    Semua {summary.iqrResult.valid.length} laporan untuk {commodity.name} berada
                    dalam rentang wajar statistik IQR.
                  </>
                )}
              </p>
            </div>
          </div>

          {summary.iqrResult.outliers.length > 0 && (
            <button
              type="button"
              onClick={() => setShowOutliers((prev) => !prev)}
              className="shrink-0 h-10 px-4 rounded-xl bg-surface-light border border-outline-variant/40 text-primary hover:bg-surface-container-low text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <span>
                {showOutliers
                  ? 'Sembunyikan data ekstrem'
                  : `Tampilkan (${summary.iqrResult.outliers.length} laporan)`}
              </span>
              {showOutliers ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {showOutliers && summary.iqrResult.outliers.length > 0 && (
          <div className="bg-surface-light rounded-xl border border-outline-variant/40 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-price-warning">
              Laporan Outlier yang Disaring (Tidak Mempengaruhi Median Komunitas)
            </p>
            <div className="divide-y divide-outline-variant/30">
              {summary.iqrResult.outliers.map((out) => (
                <div
                  key={out.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-semibold text-on-surface">{out.market}</span>
                    <span className="text-on-surface-variant"> · {out.reporterLabel} · {out.timestampLabel}</span>
                    {out.note && <p className="text-xs text-text-muted mt-0.5">{out.note}</p>}
                  </div>
                  <span className="font-bold text-price-down tabular-nums shrink-0">
                    {formatRupiah(out.pricePerKg)}/kg (Outlier)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3-Source Comparison (Komunitas vs PIHPS vs Bapanas) */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-on-surface">
              Komparasi Multilateral Pasar
            </h2>
            <p className="text-sm text-on-surface-variant">
              Verifikasi silang harga produsen dengan pasar grosir induk dan regulator pemerintah
            </p>
          </div>
          <span className="text-xs text-on-surface-variant">Periode pantau 24 Jam Terakhir</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Komunitas eTani */}
          <div className="bg-surface-light rounded-2xl border border-primary/40 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1 font-bold text-primary">
                  <ShieldCheck className="w-4 h-4" /> Komunitas eTani
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    delta.isUp ? 'text-price-up' : 'text-price-down'
                  }`}
                >
                  {delta.formatted}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-3">
                Tingkat Ladang / Produsen Langsung
              </p>
              <div className="font-display text-3xl font-bold text-primary tabular-nums mb-4">
                {summary.medianCommunity ? formatRupiah(summary.medianCommunity) : 'Belum cukup'}
                {summary.medianCommunity && (
                  <span className="text-sm font-normal text-on-surface-variant">/kg</span>
                )}
              </div>
              <ul className="space-y-1.5 text-xs text-on-surface-variant">
                <li className="flex justify-between">
                  <span>Filter Validitas:</span>
                  <strong className="text-price-up">Terverifikasi IQR</strong>
                </li>
                <li className="flex justify-between">
                  <span>Ukuran Sampel:</span>
                  <strong className="text-on-surface tabular-nums">
                    n = {summary.sampleCount} laporan
                  </strong>
                </li>
                <li className="flex justify-between">
                  <span>Status:</span>
                  <strong className="text-primary">
                    {summary.isLowData ? 'Menunggu ≥4 sampel' : 'Acuan Utama Aktif'}
                  </strong>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 2: PIHPS BI */}
          <div className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-on-surface">PIHPS Bank Indonesia</span>
                <span className="font-semibold text-policy-info tabular-nums">
                  {commodity.pihpsPrice >= summary.displayPrice ? '+' : '−'}
                  {formatRupiah(Math.abs(commodity.pihpsPrice - summary.displayPrice))} vs indeks
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-3">
                Pasar Induk Brebes &amp; Pasar Pagi Tegal
              </p>
              <div className="font-display text-3xl font-bold text-on-surface tabular-nums mb-4">
                {formatRupiah(commodity.pihpsPrice)}
                <span className="text-sm font-normal text-on-surface-variant">/kg</span>
              </div>
              <ul className="space-y-1.5 text-xs text-on-surface-variant">
                <li className="flex justify-between">
                  <span>Cakupan Pasar:</span>
                  <strong className="text-on-surface">Grosir Antar-Kota</strong>
                </li>
                <li className="flex justify-between">
                  <span>Pembaruan:</span>
                  <strong className="text-on-surface">{commodity.pihpsUpdatedLabel}</strong>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 3: Bapanas */}
          <div className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-on-surface">Panel Badan Pangan</span>
                <span className="font-semibold text-on-surface-variant tabular-nums">
                  {commodity.bapanasPrice >= summary.displayPrice ? '+' : '−'}
                  {formatRupiah(Math.abs(commodity.bapanasPrice - summary.displayPrice))} vs indeks
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mb-3">
                Panel Harga Pangan Kab. Brebes
              </p>
              <div className="font-display text-3xl font-bold text-on-surface tabular-nums mb-4">
                {formatRupiah(commodity.bapanasPrice)}
                <span className="text-sm font-normal text-on-surface-variant">/kg</span>
              </div>
              <ul className="space-y-1.5 text-xs text-on-surface-variant">
                <li className="flex justify-between">
                  <span>Status Pasokan:</span>
                  <strong className="text-price-up">{commodity.supplyStatus}</strong>
                </li>
                <li className="flex justify-between">
                  <span>Pembaruan:</span>
                  <strong className="text-on-surface">{commodity.bapanasUpdatedLabel}</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Daily History Table */}
      <section className="bg-surface-light rounded-2xl border border-outline-variant/40 p-5 sm:p-7 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-on-surface">
              Riwayat &amp; Dispersi Laporan Harian
            </h2>
            <p className="text-sm text-on-surface-variant">
              Log data harga historis tingkat petani dengan rentang laporan
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-xs font-bold transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV Data</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4 rounded-l-xl">Tanggal</th>
                <th className="py-3 px-4 text-primary">Komunitas (Median)</th>
                <th className="py-3 px-4">PIHPS BI</th>
                <th className="py-3 px-4">Bapanas</th>
                <th className="py-3 px-4">Rentang (Min - Max)</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Sampel (n)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/25">
              {commodity.history7d.map((row, idx) => (
                <tr key={row.dateLabel} className="hover:bg-surface-container-low/40">
                  <td className="py-3 px-4 font-semibold text-on-surface whitespace-nowrap">
                    {row.dateLabel}
                  </td>
                  <td className="py-3 px-4 font-bold text-primary tabular-nums whitespace-nowrap">
                    {formatRupiah(idx === 0 ? summary.displayPrice : row.community)}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-on-surface whitespace-nowrap">
                    {formatRupiah(row.pihps)}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-on-surface-variant whitespace-nowrap">
                    {formatRupiah(row.bapanas)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant whitespace-nowrap">
                    {formatRupiah(idx === 0 ? summary.minValid : row.min)} –{' '}
                    {formatRupiah(idx === 0 ? summary.maxValid : row.max)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                    {idx === 0 ? summary.sampleCount : row.samples} laporan
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Related News */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-on-surface">
            Kabar Pasar &amp; Regulasi Terkait
          </h2>
          <button
            type="button"
            onClick={() => navigate('berita')}
            className="text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            Semua Berita →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {relatedNews.map((item) => (
            <article
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => openNewsArticle(item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openNewsArticle(item.id);
                }
              }}
              className="group bg-surface-light rounded-2xl border border-outline-variant/40 hover:border-primary/40 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="sm:w-2/5 h-44 sm:h-auto shrink-0 bg-surface-container overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                <div>
                  <p className="text-xs text-on-surface-variant mb-1">
                    {item.sourceName} · {item.publishedLabel}
                  </p>
                  <h3 className="font-heading text-base font-bold text-on-surface group-hover:text-primary transition-colors leading-snug mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant line-clamp-2">{item.summary}</p>
                </div>
                <span className="text-xs font-bold text-primary group-hover:underline self-start">
                  Baca Selengkapnya →
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner (Single #EDFF57 Accent Button) */}
      <section className="rounded-2xl bg-gradient-to-r from-primary to-primary-container p-6 sm:p-8 text-on-primary shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-on-primary-container mb-1">
            Prinsip Transparansi Petani eTani
          </p>
          <h3 className="font-heading text-2xl font-bold mb-2">
            Punya Panen {commodity.name} Siap Petik?
          </h3>
          <p className="text-sm text-on-primary-container leading-relaxed">
            Jangan hanya tergiur harga tawar kotor di atas kertas. Hitung ongkos angkut riil dengan
            Kalkulator Net-Margin sebelum menyepakati penjualan.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openCalculatorWith({
              commoditySlug: commodity.slug,
              offerPricePerKg: summary.displayPrice + 1500,
            })
          }
          className="h-[52px] px-6 bg-secondary-fixed hover:bg-secondary-fixed-dim text-on-secondary-fixed text-sm font-bold rounded-xl shadow-md transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Hitung Bersih Panen Saya Sekarang</span>
        </button>
      </section>
    </div>
  );
};
