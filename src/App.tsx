/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { Layout } from './components/Layout';
import { ETaniProvider, useETani } from './context/ETaniContext';
import { BeritaDetail } from './pages/BeritaDetail';
import { BuatListing } from './pages/BuatListing';
import { CommodityDetail } from './pages/CommodityDetail';
import { HasilRekomendasi } from './pages/HasilRekomendasi';
import { HomeDashboard } from './pages/HomeDashboard';
import { KabarPasar } from './pages/KabarPasar';
import { KalkulatorHarga } from './pages/KalkulatorHarga';
import { LaporHarga } from './pages/LaporHarga';
import { PasarPembeli } from './pages/PasarPembeli';
import { StatesSheet } from './pages/StatesSheet';

const AppRouter: React.FC = () => {
  const { route } = useETani();

  switch (route) {
    case 'home':
      return <HomeDashboard />;
    case 'commodity-detail':
      return <CommodityDetail />;
    case 'buat-listing':
      return <BuatListing />;
    case 'hasil-rekomendasi':
      return <HasilRekomendasi />;
    case 'pasar-pembeli':
      return <PasarPembeli />;
    case 'kalkulator':
      return <KalkulatorHarga />;
    case 'berita':
      return <KabarPasar />;
    case 'berita-detail':
      return <BeritaDetail />;
    case 'lapor-harga':
      return <LaporHarga />;
    case 'states':
      return <StatesSheet />;
    default:
      return <HomeDashboard />;
  }
};

export default function App() {
  return (
    <ETaniProvider>
      <Layout>
        <AppRouter />
      </Layout>
    </ETaniProvider>
  );
}
