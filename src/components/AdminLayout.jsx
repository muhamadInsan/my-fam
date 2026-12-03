import React from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navigationItems = [
  { label: 'Ringkasan', icon: 'dashboard', disabled: true },
  { label: 'Kelola Produk', icon: 'inventory_2', to: '/admin' },
  { label: 'Tambah Produk', icon: 'add_box', to: '/admin/tambah' },
  { label: 'Master Data', icon: 'list_alt', to: '/admin/master-data' },
  { label: 'Paket Bundling', icon: 'layers', disabled: true },
  { label: 'Konten Landing', icon: 'web', to: '/admin/landing' },
  { label: 'Pengaturan WhatsApp', icon: 'call', to: '/admin/whatsapp', submenu: true },
  { label: 'Pesanan', icon: 'receipt_long', disabled: true },
  { label: 'Manajemen Pengguna', icon: 'manage_accounts', to: '/admin/users' },
  { label: 'Profil', icon: 'account_circle', to: '/admin/profil' },
];

function AdminSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <aside className="w-full shrink-0 border-b border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg lg:min-h-screen lg:w-[260px] lg:border-b-0 lg:border-r">
      <div className="flex flex-col gap-gutter-lg lg:sticky lg:top-gutter-lg lg:min-h-[calc(100vh-48px)]">
        <Link to="/" className="flex items-center gap-gutter-sm" aria-label="My Fam, kembali ke beranda">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="shrink-0 rounded-md">
            <rect width="40" height="40" rx="10" fill="#292F36" />
            <path d="M9 14.5C9 12.8431 10.3431 11.5 12 11.5H19V28.5H12C10.3431 28.5 9 27.1569 9 25.5V14.5Z" fill="#4ECDC4" />
            <path d="M21 11.5H28C29.6569 11.5 31 12.8431 31 14.5V25.5C31 27.1569 29.6569 28.5 28 28.5H21V11.5Z" fill="#FFFFFF" />
            <path d="M20 24.5C18 22.8 15.5 21.3 15.5 19.3C15.5 18.1 16.4 17.2 17.5 17.2C18.4 17.2 19.3 17.7 20 18.6C20.7 17.7 21.6 17.2 22.5 17.2C23.6 17.2 24.5 18.1 24.5 19.3C24.5 21.3 22 22.8 20 24.5Z" fill="#FF6B6B" />
          </svg>
          <span className="flex flex-col">
            <span className="font-headline text-title-lg leading-none text-light-on-surface">My Fam</span>
            <span className="font-label text-label-sm text-light-primary">Panel Admin CMS</span>
          </span>
        </Link>

        <nav aria-label="Navigasi Admin" className="flex gap-gutter-xs overflow-x-auto lg:flex-col">
          {navigationItems.map((item) => {
            if (item.disabled) {
              return (
                <span
                  key={item.label}
                  aria-disabled="true"
                  title="Menu ini belum tersedia"
                  className="flex shrink-0 cursor-not-allowed items-center gap-gutter-sm rounded-md px-gutter-md py-gutter-sm text-light-on-surface-variant/60"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                  <span className="font-label text-label-lg">{item.label}</span>
                  <span className="sr-only">Belum tersedia</span>
                </span>
              );
            }

            const active = item.to === '/admin'
              ? pathname === '/admin'
              : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/admin'}
                aria-current={active ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-gutter-sm rounded-md px-gutter-md py-gutter-sm transition-colors ${
                  item.submenu ? 'ml-5 lg:ml-7 lg:border-l-2 lg:border-light-outline-variant' : ''
                } ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                <span className="font-label text-label-lg">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-gutter-sm border-t border-light-outline-variant pt-gutter-md lg:mt-auto lg:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-light-secondary-container font-label text-label-lg text-light-on-secondary-container">
            AD
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface">{user?.name || 'Administrator'}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant">Panel My Fam</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function AdminLayout() {
  const { authReady, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return <div className="flex min-h-screen items-center justify-center font-body text-body-md text-light-on-surface-variant">Memeriksa sesi...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/masuk" replace state={{ from: location }} />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
