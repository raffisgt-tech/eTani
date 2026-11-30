import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Lock, Send, Store, TrendingUp, AlertTriangle } from 'lucide-react';
import { MARKET_LOCATIONS } from '../config';
import { useETani } from '../context/ETaniContext';
import { formatNumberId, formatRupiah } from '../lib/format';
import { iqrFilter } from '../lib/iqr';
import { QualityGrade } from '../types';

interface QuickEntryFormProps {
  onSubmitted?: (details: {
    commodityName: string;
    pricePerKg: number;
    market: string;
    grade: QualityGrade;
    sampleCount: number;
    isOutlier: boolean;
    lowerBound: number;
    upperBound: number;
  }) => void;
  onCancel?: () => void;
  compact?: boolean;
}

export const QuickEntryForm: React.FC<QuickEntryFormProps> = ({
  onSubmitted,
  onCancel,
  compact = false,
}) => {
  const { commodities, priceSummaries, priceReports, submitPriceReport } = useETani();
  const [selectedSlug, setSelectedSlug] = useState<string>('cabai-rawit-merah');
  const [priceInput, setPriceInput] = useState<string>('48.500');
  const [market, setMarket] = useState<string>(MARKET_LOCATIONS[0]);
  const [grade, setGrade] = useState<QualityGrade>('Grade A');

  const selectedCommodity = useMemo(
    () => commodities.find((c) => c.slug === selectedSlug) ?? commodities[0],
    [commodities, selectedSlug]
  );

  const summary = priceSummaries[selectedCommodity.slug];

  const numericPrice = useMemo(() => {
    const cleaned = priceInput.replace(/[^0-9]/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
  }, [priceInput]);

  const liveIqrCheck = useMemo(() => {
    if (numericPrice <= 0) return { status: 'empty' as const, lower: 0, upper: 0 };
    const existing = priceReports.filter((r) => r.commoditySlug === selectedSlug);
    const res = iqrFilter(existing);
    if (existing.length < 4) {
      const ref = summary.displayPrice;
      const lower = Math.round(ref * 0.75);
      const upper = Math.round(ref * 1.25);
      return {
        status: numericPrice >= lower && numericPrice <= upper ? ('valid' as const) : ('outlier' as const),
        lower,
        upper,
      };
    }
    return {
      status:
        numericPrice >= res.lowerBound && numericPrice <= res.upperBound
          ? ('valid' as const)
          : ('outlier' as const),
      lower: res.lowerBound,
      upper: res.upperBound,
    };
  }, [numericPrice, priceReports, selectedSlug, summary.displayPrice]);

  const handleSelectCommodity = (slug: string) => {
    setSelectedSlug(slug);
    const nextSummary = priceSummaries[slug];
    if (nextSummary) {
      setPriceInput(formatNumberId(nextSummary.displayPrice));
    }
  };

  const handlePriceChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    if (!digits) {
      setPriceInput('');
      return;
    }
    setPriceInput(parseInt(digits, 10).toLocaleString('id-ID'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericPrice <= 0) return;

    const result = submitPriceReport({
      commoditySlug: selectedSlug,
      pricePerKg: numericPrice,
      market,
      grade,
    });

    onSubmitted?.({
      commodityName: selectedCommodity.name,
      pricePerKg: numericPrice,
      market,
      grade,
      sampleCount: result.summaryAfter.sampleCount,
      isOutlier: result.isOutlier,
      lowerBound: result.summaryAfter.iqrResult.lowerBound,
      upperBound: result.summaryAfter.iqrResult.upperBound,
    });
  };

  const chipCommodities = commodities.slice(0, 6);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 1. Commodity Chips */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-on-surface">1. Komoditas Terpantau</label>
          <span className="text-xs text-text-muted">Pilih 1 komoditas</span>
        </div>
        <div className={`grid ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'} gap-2`}>
          {chipCommodities.map((c) => {
            const active = c.slug === selectedSlug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => handleSelectCommodity(c.slug)}
                className={`min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold transition-all text-left active:scale-[0.98] ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className="truncate">{c.name}</span>
                {active && <Check className="w-4 h-4 shrink-0 ml-1" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Large Numeric Price Input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="quick-price-input" className="text-sm font-semibold text-on-surface">
            2. Harga Pasar per Kilogram
          </label>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-price-up">
            <TrendingUp className="w-3.5 h-3.5" />
            Acuan: {formatRupiah(summary.displayPrice)}/kg
          </span>
        </div>

        <div className="relative flex items-center rounded-xl bg-surface-container-low border border-outline-variant/40 focus-within:border-primary focus-within:bg-surface-container-lowest transition-all">
          <span className="absolute left-4 text-lg font-bold text-on-surface-variant pointer-events-none">
            Rp
          </span>
          <input
            id="quick-price-input"
            type="text"
            inputMode="numeric"
            value={priceInput}
            onChange={(e) => handlePriceChange(e.target.value)}
            placeholder="0"
            className="w-full h-14 pl-12 pr-16 bg-transparent rounded-xl text-2xl sm:text-[28px] font-bold text-on-surface tabular-nums outline-none placeholder:text-text-muted"
          />
          <span className="absolute right-4 text-sm font-medium text-text-muted pointer-events-none">
            /kg
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <p className="text-xs text-text-muted">
            Rentang wajar saat ini:{' '}
            <span className="font-semibold text-on-surface tabular-nums">
              {formatRupiah(summary.minValid)} – {formatRupiah(summary.maxValid)}/kg
            </span>
          </p>
          {liveIqrCheck.status === 'valid' && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-price-up">
              <CheckCircle2 className="w-3.5 h-3.5" /> IQR Valid
            </span>
          )}
          {liveIqrCheck.status === 'outlier' && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-price-warning">
              <AlertTriangle className="w-3.5 h-3.5" /> Di luar rentang wajar IQR
            </span>
          )}
        </div>
      </div>

      {/* 3. Market Sentra Selector */}
      <div className="space-y-1.5">
        <label htmlFor="quick-market-select" className="text-sm font-semibold text-on-surface block">
          3. Lokasi Pasar / Sentra Pengamatan
        </label>
        <div className="relative flex items-center rounded-xl bg-surface-container-low border border-outline-variant/40">
          <Store className="w-5 h-5 text-primary absolute left-3.5 pointer-events-none z-10" />
          <select
            id="quick-market-select"
            value={market}
            onChange={(e) => setMarket(e.target.value)}
            className="w-full h-12 pl-11 pr-8 bg-surface-container-low rounded-xl text-sm font-medium text-on-surface outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {MARKET_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Quality Grade Selector */}
      <div className="space-y-1.5">
        <span className="text-sm font-semibold text-on-surface block">4. Mutu / Kualitas Komoditas</span>
        <div className="grid grid-cols-3 gap-2">
          {(['Grade A', 'Grade B', 'Grade C'] as QualityGrade[]).map((g) => {
            const active = grade === g;
            const subLabel = g === 'Grade A' ? 'Segar' : g === 'Grade B' ? 'Standar' : 'Ekonomis';
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {g} <span className="hidden sm:inline opacity-80">({subLabel})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="submit"
          disabled={numericPrice <= 0}
          className="w-full sm:flex-1 h-[52px] px-6 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-50 text-on-primary text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Kirim Laporan Harga</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setPriceInput(formatNumberId(summary.displayPrice));
            setMarket(MARKET_LOCATIONS[0]);
            setGrade('Grade A');
            onCancel?.();
          }}
          className="w-full sm:w-auto h-[52px] px-5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant text-sm font-semibold transition-colors cursor-pointer"
        >
          Batal
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-text-muted pt-1">
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3.5 h-3.5" /> Validasi statistik IQR aktif
        </span>
        <span className="tabular-nums">ID Sesi Relawan: #RB-8924</span>
      </div>
    </form>
  );
};
