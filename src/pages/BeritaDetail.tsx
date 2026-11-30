import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Share2,
  TrendingUp,
  Type,
} from 'lucide-react';
import { useETani } from '../context/ETaniContext';
import { formatPercentDelta, formatRupiah } from '../lib/format';

type Timeframe = '1H' | '1M' | '1B' | '1T';

export const BeritaDetail: React.FC = () => {
  const {
    news,
    selectedNewsId,
    openNewsArticle,
    commodities,
    priceSummaries,
    navigate,
    openCalculatorWith,
    openBuatListingWith,
    showToast,
  } = useETani();

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [largeText, setLargeText] = useState<boolean>(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const article = useMemo(
    () => news.find((n) => n.id === selectedNewsId) ?? news[0],
    [news, selectedNewsId]
  );

  const relatedCommodities = useMemo(() => {
    const matched = commodities.filter((c) => article.commoditySlugs.includes(c.slug));
    return matched.length > 0 ? matched : [commodities[0]];
  }, [article.commoditySlugs, commodities]);

  const primaryCommodity = relatedCommodities[0];
  const primarySummary = priceSummaries[primaryCommodity.slug];
  const primaryDelta = formatPercentDelta(primarySummary.deltaPercent);

  const chartPoints = useMemo(() => {
    if (timeframe === '1H') {
      return primaryCommodity.history1d;
    }
    if (timeframe === '1M') {
      return primaryCommodity.history7d
        .slice()
        .reverse()
        .map((pt, idx, arr) => ({
          label: pt.shortLabel,
          price: idx === arr.length - 1 ? primarySummary.displayPrice : pt.community,
        }));
    }
    if (timeframe === '1B') {
      return primaryCommodity.history1m;
    }
    return primaryCommodity.history1y;
  }, [timeframe, primaryCommodity, primarySummary.displayPrice]);

  const chartGeometry = useMemo(() => {
    const w = 460;
    const h = 165;
    const padX = 18;
    const padTop = 16;
    const padBottom = 16;
    const prices = chartPoints.map((p) => p.price);
    const minVal = Math.min(...prices) * 0.985;
    const maxVal = Math.max(...prices) * 1.015;
    const range = maxVal - minVal || 1;

    const coords = chartPoints.map((pt, idx) => {
      const x =
        chartPoints.length === 1
          ? w / 2
          : padX + (idx / (chartPoints.length - 1)) * (w - padX * 2);
      const y = h - padBottom - ((pt.price - minVal) / range) * (h - padTop - padBottom);
      return { ...pt, x, y };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)},${h - padBottom} L ${coords[0].x.toFixed(1)},${h - padBottom} Z`
        : '';

    return { w, h, padX, padTop, padBottom, coords, linePath, areaPath };
  }, [chartPoints]);

  const activePoint =
    hoverIndex !== null && chartGeometry.coords[hoverIndex]
      ? chartGeometry.coords[hoverIndex]
      : chartGeometry.coords[chartGeometry.coords.length - 1];

  const isBookmarked = bookmarkedIds.includes(article.id);
  const toggleBookmark = () => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(article.id)
        ? prev.filter((id) => id !== article.id)
        : [...prev, article.id];
      showToast(
        next.includes(article.id)
          ? 'Artikel disimpan ke daftar bacaan Anda.'
          : 'Artikel dihapus dari daftar simpanan.'
      );
      return next;
    });
  };

  const otherArticles = useMemo(
    () => news.filter((n) => n.id !== article.id).slice(0, 3),
    [news, article.id]
  );

  const firstParagraphs = article.fullBody.slice(0, Math.max(1, article.fullBody.length - 1));
  const trailingParagraphs = article.fullBody.slice(Math.max(1, article.fullBody.length - 1));

  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('berita')}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-sm font-semibold text-on-surface transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-primary" />
          <span>Kembali ke Kabar Pasar &amp; Kebijakan</span>
        </button>

        <span className="text-xs font-semibold text-text-muted hidden sm:inline">
          {article.category} · {article.officialDocLabel}
        </span>
      </div>

      {/* Article Header (Matching Reference Top Title + Meta + Action Strip) */}
      <header className="space-y-3">
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-on-surface tracking-tight leading-[1.18] [text-wrap:balance]">
          {article.title}
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
          <div className="space-y-0.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-on-surface">
              <span className="font-bold text-primary">{article.sourceName}</span>
              <span className="text-outline-variant">·</span>
              <span className="text-on-surface-variant">Tim Redaksi eTani Brebes</span>
              <span className="text-outline-variant">·</span>
              <span className="px-2 py-0.5 rounded-md bg-policy-info/10 text-policy-info font-semibold text-xs">
                {article.tagBadge}
              </span>
            </div>
            <p className="text-xs text-text-muted tabular-nums">
              Diterbitkan {article.publishedLabel}
            </p>
          </div>

          {/* Utility Buttons: Share, Bookmark, Font Size */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => showToast(`Tautan artikel "${article.title}" disalin.`)}
              aria-label="Bagikan artikel"
              className="w-10 h-10 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              title="Bagikan artikel"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleBookmark}
              aria-label="Simpan artikel"
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
              title={isBookmarked ? 'Tersimpan' : 'Simpan artikel'}
            >
              <Bookmark className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLargeText((prev) => !prev)}
              aria-label="Ubah ukuran teks bacaan"
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                largeText
                  ? 'bg-primary/15 text-primary'
                  : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
              title="Perbesar teks bacaan"
            >
              <Type className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-width Hero Visual Banner */}
      <figure className="relative w-full h-56 sm:h-[340px] rounded-2xl overflow-hidden bg-surface-container-high border border-outline-variant/30 shadow-sm">
        <img
          src={article.imageUrl}
          alt={article.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <figcaption className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
          <span>© Dokumentasi {article.sourceName}</span>
          {article.effectiveRegion && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 backdrop-blur-sm">
              <MapPin className="w-3.5 h-3.5" />
              {article.effectiveRegion}
            </span>
          )}
        </figcaption>
      </figure>

      {/* "In this article" / "Dalam artikel ini" Commodity Strip */}
      <section className="border-b border-outline-variant/35 pb-4 space-y-2">
        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">
          Komoditas dalam artikel ini:
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {relatedCommodities.map((c) => {
            const s = priceSummaries[c.slug];
            const d = formatPercentDelta(s.deltaPercent);
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => navigate('commodity-detail', { commoditySlug: c.slug })}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant/35 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span className="text-on-surface">{c.name}</span>
                <span className="font-bold text-on-surface tabular-nums">
                  {formatRupiah(s.displayPrice)}/kg
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    d.isUp ? 'text-price-up' : 'text-price-down'
                  }`}
                >
                  {d.formatted}
                </span>
              </button>
            );
          })}
          {article.hapHighlight && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {article.hapHighlight}
            </span>
          )}
        </div>
      </section>

      {/* Centered Narrow Editorial Body Column (Matching Reference Proportions) */}
      <article className="max-w-[720px] mx-auto space-y-6 pt-2">
        {/* Lead Summary */}
        <p
          className={`font-semibold text-on-surface leading-relaxed ${
            largeText ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
          }`}
        >
          {article.summary}
        </p>

        {/* First Editorial Paragraphs */}
        <div
          className={`space-y-4 text-on-surface-variant leading-[1.75] ${
            largeText ? 'text-base sm:text-lg' : 'text-[15px] sm:text-base'
          }`}
        >
          {firstParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* 2-Column Highlight Questions Bar (Matching Reference Mid-Article 2-Col Strip) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-outline-variant/35 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => navigate('commodity-detail', { commoditySlug: primaryCommodity.slug })}
            className="text-left p-3 rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <span className="font-bold text-primary block mb-0.5">
              Berapa harga acuan {primaryCommodity.name} di Brebes hari ini?
            </span>
            <span className="text-on-surface-variant tabular-nums">
              Median komunitas: {formatRupiah(primarySummary.displayPrice)}/kg ({primarySummary.freshnessLabel}) →
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              openCalculatorWith({
                commoditySlug: primaryCommodity.slug,
                offerPricePerKg: primaryCommodity.hapLowerBound ?? primarySummary.displayPrice,
              })
            }
            className="text-left p-3 rounded-xl bg-surface-container-low/70 hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <span className="font-bold text-primary block mb-0.5">
              Bagaimana dampaknya ke laba bersih panen petani?
            </span>
            <span className="text-on-surface-variant">
              Uji tawaran pembeli vs ongkos kirim riil di Kalkulator Harga Wajar →
            </span>
          </button>
        </div>

        {/* Remaining Editorial Paragraphs */}
        {trailingParagraphs.length > 0 && (
          <div
            className={`space-y-4 text-on-surface-variant leading-[1.75] ${
              largeText ? 'text-base sm:text-lg' : 'text-[15px] sm:text-base'
            }`}
          >
            {trailingParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        )}

        {/* Embedded Interactive Market Chart Card (Mirrors ETH/USD Chart Box in Reference) */}
        <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/45 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Chart Area */}
            <div className="md:col-span-8 min-w-0 overflow-hidden p-4 sm:p-5 border-b md:border-b-0 md:border-r border-outline-variant/30 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-text-muted block truncate">
                    {primaryCommodity.name} · {primaryCommodity.scientificOrGrade}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-on-surface tabular-nums">
                      {formatRupiah(activePoint?.price ?? primarySummary.displayPrice)}
                      <span className="text-xs font-normal text-text-muted">/kg</span>
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-bold tabular-nums ${
                        primaryDelta.isUp ? 'text-price-up' : 'text-price-down'
                      }`}
                    >
                      {primaryDelta.formatted}
                    </span>
                  </div>
                </div>

                {/* Timeframe Switcher */}
                <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg shrink-0">
                  {(['1H', '1M', '1B', '1T'] as Timeframe[]).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => {
                        setTimeframe(tf);
                        setHoverIndex(null);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                        timeframe === tf
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive SVG Price Chart */}
              <div className="w-full min-w-0 overflow-hidden">
                <svg
                  viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
                  className="block w-full h-auto"
                  role="img"
                  aria-label={`Grafik harga ${primaryCommodity.name}`}
                  onMouseLeave={() => setHoverIndex(null)}
                >
                  <defs>
                    <linearGradient id="newsChartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[45, 85, 125].map((y) => (
                    <line
                      key={y}
                      x1={chartGeometry.padX}
                      x2={chartGeometry.w - chartGeometry.padX}
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeDasharray="3 3"
                      strokeWidth="0.75"
                      className="text-outline-variant/40"
                    />
                  ))}

                  <path
                    d={chartGeometry.areaPath}
                    fill="url(#newsChartFill)"
                    className="text-primary"
                  />
                  <path
                    d={chartGeometry.linePath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary"
                  />

                  {chartGeometry.coords.map((pt, idx) => {
                    const isActive =
                      hoverIndex === idx ||
                      (hoverIndex === null && idx === chartGeometry.coords.length - 1);
                    return (
                      <g key={pt.label}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={12}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoverIndex(idx)}
                          onClick={() => setHoverIndex(idx)}
                        />
                        {isActive && (
                          <>
                            <line
                              x1={pt.x}
                              y1={chartGeometry.padTop - 4}
                              x2={pt.x}
                              y2={chartGeometry.h - chartGeometry.padBottom}
                              stroke="currentColor"
                              strokeDasharray="3 3"
                              className="text-outline-variant"
                            />
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={4.5}
                              className="fill-primary stroke-surface-light"
                              strokeWidth="2"
                            />
                          </>
                        )}
                      </g>
                    );
                  })}
                </svg>

                <div className="flex items-center justify-between gap-1 text-[11px] text-text-muted px-[3%] pt-1 tabular-nums min-w-0 overflow-hidden">
                  {chartGeometry.coords.map((pt, idx) => (
                    <button
                      key={pt.label}
                      type="button"
                      onClick={() => setHoverIndex(idx)}
                      className={`truncate cursor-pointer transition-colors ${
                        hoverIndex === idx ||
                        (hoverIndex === null && idx === chartGeometry.coords.length - 1)
                          ? 'font-bold text-primary'
                          : 'hover:text-on-surface'
                      }`}
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Mini-Panel Inside Chart Card */}
            <div className="md:col-span-4 min-w-0 p-4 sm:p-5 bg-surface-container-low/50 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Dalam artikel ini
                </p>
                <div className="space-y-2.5">
                  {relatedCommodities.map((c) => {
                    const s = priceSummaries[c.slug];
                    const d = formatPercentDelta(s.deltaPercent);
                    return (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => navigate('commodity-detail', { commoditySlug: c.slug })}
                        className="w-full flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-surface-container-low text-left transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-on-surface block truncate">
                            {c.name}
                          </span>
                          <span className="text-[11px] text-text-muted tabular-nums">
                            {formatRupiah(s.displayPrice)}/kg
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold tabular-nums shrink-0 ${
                            d.isUp ? 'text-price-up' : 'text-price-down'
                          }`}
                        >
                          {d.formatted}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    openCalculatorWith({
                      commoditySlug: primaryCommodity.slug,
                      offerPricePerKg: primarySummary.displayPrice,
                    })
                  }
                  className="w-full h-11 px-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  <span>Hitung Net Return</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('commodity-detail', { commoditySlug: primaryCommodity.slug })
                  }
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/40 text-primary text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>Detail Komoditas</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Action Callout (Matching Bottom Valuation Section in Reference) */}
        <section className="pt-4 border-t border-outline-variant/35 space-y-3">
          <h2 className="font-heading text-lg sm:text-xl font-bold text-on-surface">
            Apakah tawaran pembeli untuk hasil panen {primaryCommodity.name} Anda sudah wajar?
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Gunakan angka referensi resmi dari <strong>{article.sourceName}</strong> dan pantauan
            komunitas Brebes ({formatRupiah(primarySummary.displayPrice)}/kg) sebagai pijakan
            negosiasi di kebun.
          </p>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Pastikan Anda menghitung ongkos angkut riil armada sebelum menyepakati penawaran luar
            kota yang terlihat tinggi di atas kertas.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                openCalculatorWith({
                  commoditySlug: primaryCommodity.slug,
                  offerPricePerKg: primaryCommodity.hapLowerBound ?? primarySummary.displayPrice,
                })
              }
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-xs cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Buka Kalkulator Harga Wajar</span>
            </button>
            <button
              type="button"
              onClick={() =>
                openBuatListingWith({
                  commoditySlug: primaryCommodity.slug,
                  askingPricePerKg: primarySummary.displayPrice,
                })
              }
              className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary text-sm font-bold cursor-pointer"
            >
              <span>Buat Listing Panen Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </article>

      {/* Other Related News Strip */}
      <section className="pt-8 border-t border-outline-variant/35 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-on-surface">
            Kabar Pasar &amp; Kebijakan Lainnya
          </h2>
          <button
            type="button"
            onClick={() => navigate('berita')}
            className="text-xs font-bold text-primary hover:underline cursor-pointer"
          >
            Lihat Semua Kabar →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {otherArticles.map((other) => (
            <article
              key={other.id}
              role="button"
              tabIndex={0}
              onClick={() => openNewsArticle(other.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openNewsArticle(other.id);
                }
              }}
              className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 p-4 shadow-xs hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between gap-3 cursor-pointer group"
            >
              <div className="space-y-2">
                <div className="h-32 w-full rounded-xl overflow-hidden bg-surface-container">
                  <img
                    src={other.imageUrl}
                    alt={other.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-text-muted">
                  <span className="font-bold text-primary">{other.category}</span>
                  <span>{other.publishedLabel}</span>
                </div>
                <h3 className="font-heading text-sm sm:text-base font-bold text-on-surface leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {other.title}
                </h3>
              </div>
              <span className="text-xs font-bold text-primary inline-flex items-center gap-1">
                <span>Buka artikel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
