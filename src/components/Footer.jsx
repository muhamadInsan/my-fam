import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchSiteSettingsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAdmin } = useAuth();
  const [settings, setSettings] = useState({
    instagram_url: 'https://instagram.com/myfam.id',
    youtube_url: 'https://youtube.com/@myfam_id',
    tiktok_url: 'https://tiktok.com/@myfam.id',
    facebook_url: 'https://facebook.com/myfam.id'
  });

  useEffect(() => {
    let isMounted = true;
    fetchSiteSettingsAPI().then(data => {
      if (isMounted && data) {
        setSettings(prev => ({ ...prev, ...data }));
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, []);

  return (
    <footer className="bg-light-surface-container border-t border-light-outline-variant py-gutter-xl mt-auto">
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
        {/* Brand Info */}
        <div className="md:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="shrink-0 rounded-md">
              <rect width="40" height="40" rx="10" fill="#292F36"></rect>
              <path d="M9 14.5C9 12.8431 10.3431 11.5 12 11.5H19V28.5H12C10.3431 28.5 9 27.1569 9 25.5V14.5Z" fill="#4ECDC4"></path>
              <path d="M21 11.5H28C29.6569 11.5 31 12.8431 31 14.5V25.5C31 27.1569 29.6569 28.5 28 28.5H21V11.5Z" fill="#FFFFFF"></path>
              <path d="M20 24.5C18 22.8 15.5 21.3 15.5 19.3C15.5 18.1 16.4 17.2 17.5 17.2C18.4 17.2 19.3 17.7 20 18.6C20.7 17.7 21.6 17.2 22.5 17.2C23.6 17.2 24.5 18.1 24.5 19.3C24.5 21.3 22 22.8 20 24.5Z" fill="#FF6B6B"></path>
            </svg>
            <span className="font-headline text-title-lg text-light-on-surface">My Fam</span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Kurasi buku edukasi anak usia 1–12 tahun untuk membantu keluarga Indonesia menumbuhkan cinta membaca sejak dini tanpa ketergantungan gadget.
          </p>

          {/* Social Media Links */}
          <div className="flex items-center gap-3 pt-2">
            <span className="font-label text-xs text-light-on-surface-variant font-semibold">Ikuti Kami:</span>
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-light-surface hover:text-light-primary text-light-on-surface border border-light-outline-variant text-xs font-label">
                Instagram
              </a>
            )}
            {settings.tiktok_url && (
              <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-light-surface hover:text-light-primary text-light-on-surface border border-light-outline-variant text-xs font-label">
                TikTok
              </a>
            )}
            {settings.youtube_url && (
              <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-full bg-light-surface hover:text-light-primary text-light-on-surface border border-light-outline-variant text-xs font-label">
                YouTube
              </a>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2 text-light-on-surface-variant text-xs">
            <span>© {new Date().getFullYear()} My Fam Indonesia. All rights reserved.</span>
          </div>
        </div>

        {/* Site Links */}
        <div className="md:col-span-3 flex flex-col gap-gutter-xs">
          <span className="font-title text-title-md text-light-on-surface font-semibold">Jelajahi My Fam</span>
          <div className="flex flex-col gap-1 pt-2 font-body text-body-sm text-light-on-surface-variant">
            <Link to="/katalog" className="hover:text-light-primary">Katalog Buku Lengkap</Link>
            <Link to="/keranjang" className="hover:text-light-primary">Keranjang Belanja</Link>
            <Link to="/akun" className="hover:text-light-primary">Dashboard Akun Pengguna</Link>
            {isAdmin && (
              <>
                <Link to="/admin" className="hover:text-light-primary">CMS Produk</Link>
                <Link to="/admin/landing" className="font-semibold text-light-primary hover:text-light-primary">CMS Landing</Link>
              </>
            )}
          </div>
        </div>

        {/* Payment methods */}
        <div className="md:col-span-4 flex flex-col gap-gutter-xs">
          <span className="font-title text-title-md text-light-on-surface font-semibold">Metode Pembayaran Resmi</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Pembayaran otomatis, aman, dan terverifikasi secara instan:
          </p>
          <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">QRIS</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">GoPay</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">DANA</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">OVO</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">ShopeePay</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">BCA VA</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">Mandiri VA</span>
            <span className="font-label text-label-sm bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs rounded-sm">BRI VA</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
