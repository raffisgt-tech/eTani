import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Download,
  Gavel,
  Headset,
  Info,
  Landmark,
  MapPin,
  PhoneCall,
  Search,
  TrendingUp,
  Verified,
  X,
} from 'lucide-react';
import { useETani } from '../context/ETaniContext';

type CategoryFilter =
  | 'all'
  | 'Kebijakan & Regulasi'
  | 'Tren & Analisis Harga'
  | 'Logistik & Distribusi'
  | 'Panduan Petani';

export const KabarPasar: React.FC = () => {
  const { news, openCalculatorWith, openNewsArticle, showToast } = useETani();

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'priority' | 'impact'>('newest');
  const [sniModalTitle, setSniModalTitle] = useState<string | null>(null);

  const featuredArticle = useMemo(
    () => news.find((n) => n.isFeatured) ?? news[0],
    [news]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: news.length,
      'Kebijakan & Regulasi': 0,
      'Tren & Analisis Harga': 0,
      'Logistik & Distribusi': 0,
      'Panduan Petani': 0,
    };
    for (const item of news) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [news]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = news.filter((item) => {
      const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
      const matchSource = sourceFilter === 'all' || item.sourceFilterKey === sourceFilter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q) ||
        item.commoditySlugs.some((s) => s.includes(q));
      return matchCat && matchSource && matchSearch;
    });

    const sorted = [...list];
    if (sortOrder === 'priority') {
      sorted.sort((a, b) => b.priorityScore - a.priorityScore);
    } else if (sortOrder === 'impact') {
      sorted.sort((a, b) => b.impactScore - a.impactScore);
    }
    return sorted;
  }, [news, categoryFilter, sourceFilter, sortOrder, searchQuery]);

  const showFeaturedBanner =
    featuredArticle &&
    filteredArticles.some((a) => a.id === featuredArticle.id) &&
    categoryFilter === 'all' &&
    !searchQuery.trim() &&
    sourceFilter === 'all';

  const feedList = showFeaturedBanner
    ? filteredArticles.filter((a) => a.id !== featuredArticle.id)
    : filteredArticles;

  const handleCardKeyDown = (e: React.KeyboardEvent, articleId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openNewsArticle(articleId);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8 lg:py-10 space-y-6">
      {/* Header Section */}
      <header className="flex flex-col items-start gap-2.5 max-w-4xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-primary text-xs font-bold shadow-xs">
          <Verified className="w-4 h-4" />
          <span>Pusat Regulasi &amp; Warta Resmi Sentra Pertanian</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-on-surface tracking-tight">
          Kabar Pasar &amp; Kebijakan Pangan
        </h1>
        <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-[68ch]">
          Informasi kebijakan harga acuan pemerintah (HAP), regulasi distribusi logistik, dan
          dinamika pasar terkini langsung dari sumber resmi JDIH Kementan, Bapanas, dan pantauan
          sentra lokal. Klik kartu berita mana pun untuk membuka halaman artikel lengkap.
        </p>
      </header>

      {/* Category Filter Tabs */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="flex items-center gap-2 min-w-max">
          {(
            [
              'all',
              'Kebijakan & Regulasi',
              'Tren & Analisis Harga',
              'Logistik & Distribusi',
              'Panduan Petani',
            ] as CategoryFilter[]
          ).map((cat) => {
            const active = categoryFilter === cat;
            const label = cat === 'all' ? 'Semua Kabar' : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                <span>{label}</span>
                {cat === 'Kebijakan & Regulasi' && (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      active ? 'bg-secondary-fixed' : 'bg-policy-info'
                    }`}
                  />
                )}
                <span className={active ? 'opacity-85' : 'text-on-surface-variant font-normal'}>
                  ({categoryCounts[cat]})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Controls */}
      <section className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl border border-outline-variant/35 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative flex items-center">
            <Search className="w-4 h-4 text-text-muted absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor regulasi, komoditas (misal: cabai, bawang), atau kebijakan..."
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface-container-low text-sm text-on-surface placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="md:col-span-3 relative flex items-center">
            <Landmark className="w-4 h-4 text-text-muted absolute left-3.5 pointer-events-none" />
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              aria-label="Filter sumber"
              className="w-full h-12 pl-10 pr-4 rounded-xl bg-surface-container-low text-xs sm:text-sm font-semibold text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Sumber (JDIH, Bapanas)</option>
              <option value="jdih">JDIH Kementan RI</option>
              <option value="bapanas">Badan Pangan Nasional</option>
              <option value="bmkg">BMKG Klimatologi</option>
              <option value="komunitas">Komunitas eTani</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'priority' | 'impact')}
              aria-label="Urutkan berita"
              className="w-full h-12 px-4 rounded-xl bg-surface-container-low text-xs sm:text-sm font-semibold text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="newest">Paling Baru Ditayangkan</option>
              <option value="priority">Prioritas Kebijakan</option>
              <option value="impact">Dampak Tertinggi Petani</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Feed Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Featured Policy Card — Entire Card Clickable */}
          {showFeaturedBanner && featuredArticle && (
            <article
              role="button"
              tabIndex={0}
              onClick={() => openNewsArticle(featuredArticle.id)}
              onKeyDown={(e) => handleCardKeyDown(e, featuredArticle.id)}
              className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 shadow-md hover:shadow-xl hover:border-primary/40 transition-all overflow-hidden group cursor-pointer"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary-fixed-dim to-policy-info" />
              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-policy-info/10 text-policy-info text-xs font-bold px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-policy-info" />
                      {featuredArticle.tagBadge}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-surface-container-high text-on-surface-variant text-xs font-medium px-2.5 py-1 rounded-full">
                      {featuredArticle.sourceName}
                    </span>
                  </div>
                  <time className="text-xs text-text-muted tabular-nums">
                    Diterbitkan: {featuredArticle.publishedLabel}
                  </time>
                </div>

                <h2 className="font-heading text-xl sm:text-2xl font-bold text-on-surface leading-snug group-hover:text-primary transition-colors">
                  {featuredArticle.title}
                </h2>

                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                  {featuredArticle.summary}
                </p>

                <div className="p-3.5 rounded-xl bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {featuredArticle.hapHighlight && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-lowest font-bold text-primary shadow-xs">
                        {featuredArticle.hapHighlight}
                      </span>
                    )}
                    {featuredArticle.effectiveRegion && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant font-medium">
                        <MapPin className="w-3.5 h-3.5" />
                        {featuredArticle.effectiveRegion}
                      </span>
                    )}
                  </div>

                  {/* SINGLE #EDFF57 Lime Accent Pill */}
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shadow-xs whitespace-nowrap self-start md:self-auto">
                    ★ Dampak: Jaminan Nilai Jual Panen Adil
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:underline underline-offset-4">
                    <span>Buka Halaman Artikel Lengkap</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openCalculatorWith({
                        commoditySlug: 'cabai-rawit-merah',
                        offerPricePerKg: 45000,
                      });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                  >
                    <span>Bandingkan di Kalkulator Harga</span>
                    <TrendingUp className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Counter Header */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs uppercase font-bold tracking-wider text-text-muted">
              Warta Sentra &amp; Dinamika Lapangan Terverifikasi
            </span>
            <span className="text-xs text-text-muted tabular-nums">
              Menampilkan {filteredArticles.length} dari {news.length} laporan
            </span>
          </div>

          {/* News Cards List — Entire Card Clickable */}
          {feedList.length === 0 && !showFeaturedBanner ? (
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/35 p-10 text-center space-y-3">
              <p className="font-heading font-bold text-lg text-on-surface">
                Tidak ada warta atau kebijakan yang cocok
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setSourceFilter('all');
                  setSearchQuery('');
                }}
                className="h-10 px-4 rounded-xl bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Tampilkan Semua Kabar
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {feedList.map((article) => (
                <article
                  key={article.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => openNewsArticle(article.id)}
                  onKeyDown={(e) => handleCardKeyDown(e, article.id)}
                  className="bg-surface-container-lowest p-4 sm:p-5 rounded-2xl border border-outline-variant/35 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex flex-col md:flex-row gap-5 group cursor-pointer"
                >
                  <div className="w-full md:w-44 h-36 rounded-xl bg-surface-container-high overflow-hidden shrink-0 relative">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 left-2 bg-black/75 backdrop-blur-md text-white text-[11px] font-semibold px-2 py-0.5 rounded">
                      {article.tagBadge}
                    </span>
                  </div>

                  <div className="flex flex-col justify-between flex-1 gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-primary">{article.category}</span>
                        <span className="text-text-muted tabular-nums">
                          {article.publishedLabel}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg font-bold text-on-surface leading-snug group-hover:text-primary transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-sm text-on-surface-variant line-clamp-2">
                        {article.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-text-muted">
                        Sumber:{' '}
                        <strong className="text-on-surface-variant">{article.sourceName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-primary group-hover:underline">
                        <span>Buka artikel</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Hak Petani */}
          <section className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/35 shadow-sm space-y-3.5">
            <div className="flex items-center gap-2 text-primary">
              <Gavel className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold text-on-surface">
                Hak Petani dalam Penjualan
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Pemerintah melalui regulasi perdagangan hortikultura menetapkan perlindungan bagi
              produsen hulu:
            </p>
            <ul className="space-y-2.5 text-sm">
              {[
                {
                  title: 'Standar Timbangan Tera Sah',
                  desc: 'Wajib menggunakan alat ukur berstempel tera metrologi resmi.',
                },
                {
                  title: 'Hak Tolak Potongan Tara Sepihak',
                  desc: 'Potongan kadar air atau kotoran harus sesuai uji sampel transparan.',
                },
                {
                  title: 'Acuan Batas Bawah HAP',
                  desc: 'Pedoman negosiasi resmi agar pembeli tidak menekan harga di bawah biaya pokok.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-on-surface text-xs sm:text-sm">
                      {item.title}
                    </strong>
                    <span className="text-xs text-on-surface-variant">{item.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                showToast('Ringkasan Panduan Perlindungan Petani siap dibaca di menu Berita.')
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer pt-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Simpan Panduan Perlindungan Petani</span>
            </button>
          </section>

          {/* Saluran Pengaduan */}
          <section className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/35 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-price-warning">
              <Headset className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold text-on-surface">Saluran Pengaduan</h3>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Laporkan praktik kartel, pemotongan tara liar, atau pembelian di bawah ketetapan HAP
              resmi:
            </p>
            <div className="space-y-2">
              <div className="bg-surface-container-lowest p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-text-muted uppercase block">
                    Hotline Satgas Pangan Polri
                  </span>
                  <span className="font-bold text-sm text-on-surface tabular-nums">
                    0812-8899-7711
                  </span>
                </div>
                <PhoneCall className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-surface-container-lowest p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-text-muted uppercase block">
                    Bapanas Call Center
                  </span>
                  <span className="font-bold text-sm text-on-surface tabular-nums">1500-244</span>
                </div>
                <PhoneCall className="w-4 h-4 text-primary" />
              </div>
            </div>
            <span className="text-[11px] text-text-muted block text-center">
              Layanan aduan aktif 24 jam · Bebas pulsa
            </span>
          </section>

          {/* SNI Guidelines */}
          <section className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/35 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-on-surface">
              <BookOpen className="w-5 h-5 text-primary" />
              <h3 className="font-heading text-lg font-bold">Pedoman Mutu Nasional (SNI)</h3>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Pahami grading komoditas agar hasil panen Anda dinilai pada kelas mutu tertinggi:
            </p>
            <div className="space-y-1.5 text-sm">
              {[
                'SNI 01-3158-1992: Bawang Merah',
                'SNI 01-4480-1998: Cabai Segar',
              ].map((sni) => (
                <button
                  key={sni}
                  type="button"
                  onClick={() => setSniModalTitle(sni)}
                  className="w-full p-2.5 rounded-xl hover:bg-surface-container-low transition-colors flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="font-semibold text-xs sm:text-sm text-on-surface">{sni}</span>
                  <ChevronRight className="w-4 h-4 text-text-muted" />
                </button>
              ))}
            </div>
          </section>

          <div className="p-4 rounded-2xl bg-surface-container-high/60 text-xs text-on-surface-variant space-y-1">
            <div className="flex items-center gap-1.5 text-primary font-bold">
              <Info className="w-4 h-4" />
              <span>Integritas Data Regulasi</span>
            </div>
            <p>
              Harga referensi, bukan harga transaksi. Berita dan regulasi dirangkum dari rilis resmi
              kementerian dan lembaga negara.
            </p>
          </div>
        </aside>
      </div>

      {/* SNI Detail Modal */}
      {sniModalTitle && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-on-surface">{sniModalTitle}</h3>
              <button
                type="button"
                onClick={() => setSniModalTitle(null)}
                className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center cursor-pointer"
                aria-label="Tutup pedoman SNI"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-sm text-on-surface-variant">
              <li>
                <strong className="text-on-surface">Mutu I (Grade A):</strong> Seragam bentuk &amp;
                warna, bebas busuk/hama (&lt; 2% cacat).
              </li>
              <li>
                <strong className="text-on-surface">Mutu II (Grade B):</strong> Ukuran bervariasi
                wajar, kadar air standar panen kering askip/segar (&lt; 5% cacat).
              </li>
              <li>
                <strong className="text-on-surface">Mutu III (Grade C):</strong> Layak konsumsi
                untuk pengolahan industri sambal/bumbu.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setSniModalTitle(null)}
              className="w-full h-11 rounded-xl bg-primary text-on-primary text-sm font-bold cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
