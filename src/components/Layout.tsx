import React from 'react';
import {
  BarChart3,
  Calculator,
  ClipboardPlus,
  Moon,
  Newspaper,
  Plus,
  Radio,
  Store,
  Sun,
  X,
} from 'lucide-react';
import { useETani } from '../context/ETaniContext';
import { formatPercentDelta, formatRupiah } from '../lib/format';
import { AppRoute, UserRole } from '../types';
import { QuickEntryForm } from './QuickEntryForm';

const ROLE_LABELS: Record<UserRole, string> = {
  visitor: 'Pengunjung',
  farmer: 'Petani',
  buyer: 'Pembeli',
  volunteer: 'Relawan',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    role,
    setRole,
    darkMode,
    toggleDarkMode,
    route,
    navigate,
    commodities,
    priceSummaries,
    openBuatListingWith,
    isVolunteerSheetOpen,
    setIsVolunteerSheetOpen,
    toast,
  } = useETani();

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'farmer' && (route === 'pasar-pembeli' || route === 'lapor-harga')) {
      navigate('buat-listing');
    } else if (nextRole === 'buyer' && (route === 'buat-listing' || route === 'hasil-rekomendasi')) {
      navigate('pasar-pembeli');
    } else if (nextRole === 'volunteer' && (route === 'buat-listing' || route === 'pasar-pembeli')) {
      navigate('lapor-harga');
    }
  };

  const navItems: { id: AppRoute; label: string; isActive: (r: AppRoute) => boolean }[] = [
    {
      id: 'home',
      label: 'Harga',
      isActive: (r) => r === 'home' || r === 'commodity-detail',
    },
    {
      id: role === 'buyer' ? 'pasar-pembeli' : 'buat-listing',
      label: 'Pasar',
      isActive: (r) => r === 'buat-listing' || r === 'hasil-rekomendasi' || r === 'pasar-pembeli',
    },
    {
      id: 'berita',
      label: 'Berita',
      isActive: (r) => r === 'berita' || r === 'berita-detail',
    },
    {
      id: 'kalkulator',
      label: 'Kalkulator',
      isActive: (r) => r === 'kalkulator',
    },
    {
      id: 'lapor-harga',
      label: 'Lapor',
      isActive: (r) => r === 'lapor-harga',
    },
  ];

  const handlePrimaryAction = () => {
    if (role === 'volunteer') {
      setIsVolunteerSheetOpen(true);
    } else if (role === 'buyer') {
      navigate('pasar-pembeli');
    } else {
      openBuatListingWith();
    }
  };

  const primaryActionLabel =
    role === 'volunteer'
      ? '+ Lapor Harga'
      : role === 'buyer'
      ? 'Cari Petani'
      : '+ Listing Panen';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface transition-colors">
      {/* Top Translucent Header (Single Row, Clean 3 Zones) */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface-light/85 dark:bg-base-dark/85 backdrop-blur-xl border-b border-outline-variant/30">
        <div className="h-full max-w-[1200px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-lg px-1"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-primary">
              eTani
            </span>
          </button>

          {/* Zone 2: Nav Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-surface-container-low/80"
          >
            {navItems.map((item) => {
              const active = item.isActive(route);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary-container shadow-xs'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Role Switcher + Theme + Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="sr-only" htmlFor="role-switcher">
              Pilih Peran Demo
            </label>
            <select
              id="role-switcher"
              value={role}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="h-10 sm:h-11 px-2.5 sm:px-3 rounded-xl bg-surface-container-low text-on-surface text-xs sm:text-sm font-semibold border border-outline-variant/40 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
              title="Ganti peran demo (Petani / Pembeli / Relawan / Pengunjung)"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((rKey) => (
                <option key={rKey} value={rKey}>
                  Peran: {ROLE_LABELS[rKey]}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handlePrimaryAction}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-xs transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{primaryActionLabel.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Live Price Ticker Strip */}
      <div className="sticky top-16 z-40 mt-16 w-full bg-surface-light/90 dark:bg-base-dark/90 backdrop-blur-md border-b border-outline-variant/30">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-2 flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 pr-3 border-r border-outline-variant/40">
            <Radio className="w-3.5 h-3.5 text-price-up" />
            <span className="text-xs font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap">
              Pasar Brebes
            </span>
          </div>

          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
            <div className="animate-ticker flex items-center gap-3 py-0.5">
              {[...commodities, ...commodities].map((c, index) => {
                const summary = priceSummaries[c.slug];
                const delta = formatPercentDelta(summary.deltaPercent);
                return (
                  <button
                    key={`${c.slug}-${index}`}
                    type="button"
                    onClick={() => navigate('commodity-detail', { commoditySlug: c.slug })}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="font-semibold text-on-surface">{c.name}</span>
                    <span className="font-bold tabular-nums text-on-surface">
                      {formatRupiah(summary.displayPrice)}/kg
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        delta.isUp ? 'text-price-up' : 'text-price-down'
                      }`}
                    >
                      {delta.formatted}
                    </span>
                    <span className="text-text-muted">· {summary.source}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full pb-24 md:pb-12">{children}</main>

      {/* Persistent Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/30 py-8 mb-16 md:mb-0">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <span className="px-3 py-1 rounded-lg bg-surface-container text-xs font-semibold text-on-surface">
              Data demo · eTani Tim Sigiters
            </span>
            <p className="text-sm text-on-surface-variant">
              Harga referensi, bukan harga transaksi.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => navigate('states')}
              className="text-primary hover:underline underline-offset-4 cursor-pointer"
            >
              Status Sistem (UI States)
            </button>
            <span className="text-outline-variant">·</span>
            <a
              href="https://pihps.bi.go.id"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline underline-offset-4"
            >
              PIHPS Nasional
            </a>
            <span className="text-outline-variant">·</span>
            <a
              href="https://bapanas.go.id"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline underline-offset-4"
            >
              Bapanas RI
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (<768px, 44px+ touch targets) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-light/95 dark:bg-base-dark/95 backdrop-blur-xl border-t border-outline-variant/40 px-2 py-1"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { id: 'home' as AppRoute, label: 'Harga', icon: BarChart3, active: route === 'home' || route === 'commodity-detail' },
            {
              id: (role === 'buyer' ? 'pasar-pembeli' : 'buat-listing') as AppRoute,
              label: 'Pasar',
              icon: Store,
              active: route === 'buat-listing' || route === 'hasil-rekomendasi' || route === 'pasar-pembeli',
            },
            { id: 'kalkulator' as AppRoute, label: 'Hitung', icon: Calculator, active: route === 'kalkulator' },
            { id: 'berita' as AppRoute, label: 'Berita', icon: Newspaper, active: route === 'berita' || route === 'berita-detail' },
            { id: 'lapor-harga' as AppRoute, label: 'Lapor', icon: ClipboardPlus, active: route === 'lapor-harga' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.id === 'lapor-harga') {
                    setIsVolunteerSheetOpen(true);
                  } else {
                    navigate(item.id);
                  }
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  item.active ? 'text-primary bg-primary/10' : 'text-on-surface-variant'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Volunteer Quick Entry Bottom Sheet (Mobile & Quick Action) */}
      {isVolunteerSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-base-dark/50 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Lapor Harga Pasar Cepat"
        >
          <div className="w-full md:max-w-xl bg-surface-container-lowest rounded-t-2xl md:rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="w-10 h-1 bg-outline-variant/60 rounded-full mx-auto mb-4 md:hidden" />
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Kontributor Pasar Brebes
                </p>
                <h2 className="font-heading text-xl font-bold text-on-surface">
                  Lapor Harga Pasar Cepat
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsVolunteerSheetOpen(false)}
                className="w-11 h-11 rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
                aria-label="Tutup form lapor harga"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <QuickEntryForm
              compact
              onSubmitted={() => {
                setIsVolunteerSheetOpen(false);
              }}
              onCancel={() => setIsVolunteerSheetOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:max-w-md z-50 bg-base-dark text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center justify-between gap-3"
        >
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
