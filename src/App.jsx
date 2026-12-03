import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { Toaster } from 'sonner';
import AdminLayout from './components/AdminLayout';

// Components
import AnnouncementBar from './components/AnnouncementBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton';

// Pages
import LandingPage from './pages/LandingPage';
import KatalogPage from './pages/KatalogPage';
import DetailProdukPage from './pages/DetailProdukPage';
import KeranjangCheckoutPage from './pages/KeranjangCheckoutPage';
import MasukPage from './pages/MasukPage';
import DaftarPage from './pages/DaftarPage';
import AkunDashboardPage from './pages/AkunDashboardPage';
import AdminKelolaProdukPage from './pages/AdminKelolaProdukPage';
import AdminTambahProdukPage from './pages/AdminTambahProdukPage';
import AdminMasterDataPage from './pages/AdminMasterDataPage';
import AdminLandingCMSPage from './pages/AdminLandingCMSPage';
import AdminWhatsAppSettingsPage from './pages/AdminWhatsAppSettingsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminProfilePage from './pages/AdminProfilePage';

function AppContent() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className={`min-h-screen bg-light-surface text-light-on-surface font-body ${isAdminRoute ? '' : 'flex flex-col'}`}>
      {!isAdminRoute && <AnnouncementBar />}

      {!isAdminRoute && <Navbar />}

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/katalog" element={<KatalogPage />} />
        <Route path="/produk/:slug" element={<DetailProdukPage />} />
        <Route path="/keranjang" element={<KeranjangCheckoutPage />} />
        <Route path="/checkout" element={<KeranjangCheckoutPage />} />
        <Route path="/masuk" element={<MasukPage />} />
        <Route path="/daftar" element={<DaftarPage />} />
        <Route path="/akun" element={<AkunDashboardPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminKelolaProdukPage />} />
          <Route path="tambah" element={<AdminTambahProdukPage />} />
          <Route path="master-data" element={<AdminMasterDataPage />} />
          <Route path="edit/:slug" element={<AdminTambahProdukPage />} />
          <Route path="landing" element={<AdminLandingCMSPage />} />
          <Route path="whatsapp" element={<AdminWhatsAppSettingsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="profil" element={<AdminProfilePage />} />
        </Route>
      </Routes>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <WhatsAppFloatingButton />}

      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
