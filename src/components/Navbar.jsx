import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/katalog?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-gutter-sm shrink-0 group">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="shrink-0 rounded-md transition-transform duration-state-change group-hover:scale-105">
            <rect width="40" height="40" rx="10" fill="#292F36"></rect>
            <path d="M9 14.5C9 12.8431 10.3431 11.5 12 11.5H19V28.5H12C10.3431 28.5 9 27.1569 9 25.5V14.5Z" fill="#4ECDC4"></path>
            <path d="M21 11.5H28C29.6569 11.5 31 12.8431 31 14.5V25.5C31 27.1569 29.6569 28.5 28 28.5H21V11.5Z" fill="#FFFFFF"></path>
            <path d="M20 24.5C18 22.8 15.5 21.3 15.5 19.3C15.5 18.1 16.4 17.2 17.5 17.2C18.4 17.2 19.3 17.7 20 18.6C20.7 17.7 21.6 17.2 22.5 17.2C23.6 17.2 24.5 18.1 24.5 19.3C24.5 21.3 22 22.8 20 24.5Z" fill="#FF6B6B"></path>
          </svg>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface leading-none">My Fam</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">Buku Edukasi Anak 1–12 Thn</span>
          </div>
        </Link>

        {/* Desktop Primary Nav */}
        <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-gutter-lg">
          <Link
            to="/katalog?usia=1-3"
            className={`font-label text-label-lg transition-colors duration-state-change ${
              location.search.includes('usia=1-3') ? 'text-light-primary font-semibold' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Usia 1–3
          </Link>
          <Link
            to="/katalog?usia=4-6"
            className={`font-label text-label-lg transition-colors duration-state-change ${
              location.search.includes('usia=4-6') ? 'text-light-primary font-semibold' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Usia 4–6
          </Link>
          <Link
            to="/katalog?usia=7-9"
            className={`font-label text-label-lg transition-colors duration-state-change ${
              location.search.includes('usia=7-9') ? 'text-light-primary font-semibold' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Usia 7–9
          </Link>
          <Link
            to="/katalog?usia=10-12"
            className={`font-label text-label-lg transition-colors duration-state-change ${
              location.search.includes('usia=10-12') ? 'text-light-primary font-semibold' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Usia 10–12
          </Link>
          <Link
            to="/katalog"
            className={`font-label text-label-lg transition-colors duration-state-change ${
              isActive('/katalog') && !location.search ? 'text-light-primary font-semibold' : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            Semua Koleksi
          </Link>
          {isAdmin && (
            <div className="flex items-center gap-1">
              <Link
                to="/admin"
                className="rounded-l-full bg-light-surface-container-high px-2.5 py-1 font-label text-label-sm text-light-on-surface-variant transition-colors hover:bg-light-secondary-container/50 hover:text-light-primary"
              >
                CMS Produk
              </Link>
              <Link
                to="/admin/landing"
                className="rounded-r-full bg-light-secondary-container/40 px-2.5 py-1 font-label text-label-sm font-semibold text-light-primary transition-colors hover:bg-light-secondary-container"
              >
                CMS Landing
              </Link>
            </div>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-gutter-sm">
          {/* Search input desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
            <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[18px] pointer-events-none">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul / usia..."
              className="min-h-[40px] pl-9 pr-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-body-sm font-body text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary transition-all w-44 focus:w-60"
            />
          </form>

          {/* User Account Link / Name */}
          {isAuthenticated ? (
            <Link
              to="/akun"
              aria-label="Akun Pengguna"
              title={`Akun: ${user.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low hover:text-light-primary transition-colors text-xs font-label"
            >
              <div className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-bold text-[11px]">
                {user.name ? user.name.slice(0, 1).toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline font-semibold truncate max-w-[90px]">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/masuk"
              className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full border border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-sm transition-colors"
            >
              Masuk
            </Link>
          )}

          {/* Wishlist link */}
          <Link
            to="/akun"
            aria-label="Wishlist"
            title="Buku Favorit"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low hover:text-sunshine transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]">favorite</span>
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-sunshine text-white font-label text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart button */}
          <Link
            to="/keranjang"
            aria-label="Keranjang Belanja"
            className="relative inline-flex items-center justify-center min-h-[42px] px-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors duration-state-change ease-state-change gap-gutter-xs"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">shopping_bag</span>
            <span className="font-label text-label-sm hidden sm:inline">Keranjang</span>
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-light-surface text-light-primary font-label text-[11px] font-bold flex items-center justify-center tabular-nums ml-1">
              {totalItemsCount}
            </span>
          </Link>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Buka menu navigasi"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[22px]">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface px-gutter-md py-gutter-lg flex flex-col gap-gutter-md shadow-lg animate-fadeIn">
          <form onSubmit={handleSearch} className="flex items-center relative">
            <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[18px]">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul buku atau usia..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-body-md font-body text-light-on-surface"
            />
          </form>

          <div className="flex flex-col gap-gutter-sm font-label text-label-lg">
            <Link
              to="/katalog?usia=1-3"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg hover:bg-light-surface-container-low text-light-on-surface"
            >
              👶 Buku Usia 1–3 Tahun
            </Link>
            <Link
              to="/katalog?usia=4-6"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg hover:bg-light-surface-container-low text-light-on-surface"
            >
              🎨 Buku Usia 4–6 Tahun
            </Link>
            <Link
              to="/katalog?usia=7-9"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg hover:bg-light-surface-container-low text-light-on-surface"
            >
              🚀 Buku Usia 7–9 Tahun
            </Link>
            <Link
              to="/katalog?usia=10-12"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg hover:bg-light-surface-container-low text-light-on-surface"
            >
              📚 Buku Usia 10–12 Tahun
            </Link>
            <Link
              to="/katalog"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-lg hover:bg-light-surface-container-low text-light-primary font-semibold"
            >
              🔍 Semua Katalog Buku
            </Link>
            <hr className="border-light-outline-variant my-1" />
            <div className="flex items-center justify-between pt-1">
              <Link
                to="/akun"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 px-3 text-light-on-surface font-semibold"
              >
                <span className="material-symbols-outlined text-[20px]">person</span>
                {isAuthenticated ? user.name : 'Masuk / Akun'}
              </Link>
              {isAdmin && (
                <div className="flex gap-1">
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-light-surface-container-high px-2.5 py-1.5 font-label text-xs text-light-on-surface-variant"
                  >
                    CMS Produk
                  </Link>
                  <Link
                    to="/admin/landing"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full bg-light-primary-container px-2.5 py-1.5 font-label text-xs font-bold text-light-on-primary-container"
                  >
                    CMS Landing
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
