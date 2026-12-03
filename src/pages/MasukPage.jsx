import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function MasukPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const res = await login(identifier, password);
    setLoading(false);

    if (res.success) {
      const returnTo = location.state?.from;
      navigate(returnTo?.pathname
        ? { pathname: returnTo.pathname, search: returnTo.search || '' }
        : '/akun', {
        replace: true,
        state: returnTo?.state,
      });
    } else {
      setErrorMessage(res.error || 'Login gagal. Periksa kembali email/nomor WhatsApp dan kata sandi.');
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="max-w-[1000px] w-full grid grid-cols-1 md:grid-cols-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden shadow-sm">
        {/* Form Section (Col 7) */}
        <div className="md:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div>
            <div className="flex items-center gap-gutter-sm mb-gutter-md">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 rounded-md">
                <rect width="40" height="40" rx="10" fill="#292F36"></rect>
                <path d="M9 14.5C9 12.8431 10.3431 11.5 12 11.5H19V28.5H12C10.3431 28.5 9 27.1569 9 25.5V14.5Z" fill="#4ECDC4"></path>
                <path d="M21 11.5H28C29.6569 11.5 31 12.8431 31 14.5V25.5C31 27.1569 29.6569 28.5 28 28.5H21V11.5Z" fill="#FFFFFF"></path>
                <path d="M20 24.5C18 22.8 15.5 21.3 15.5 19.3C15.5 18.1 16.4 17.2 17.5 17.2C18.4 17.2 19.3 17.7 20 18.6C20.7 17.7 21.6 17.2 22.5 17.2C23.6 17.2 24.5 18.1 24.5 19.3C24.5 21.3 22 22.8 20 24.5Z" fill="#FF6B6B"></path>
              </svg>
              <span className="font-headline text-title-lg text-light-on-surface">My Fam</span>
            </div>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface">
              Selamat Datang Kembali, Ayah Bunda
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Masuk untuk melihat status pesanan, wishlist favorit, dan rekomendasi buku literasi anak.
            </p>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="bg-light-error-container text-light-on-error-container p-3 rounded-xl border border-light-error text-xs font-label mt-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md mt-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">
                  Nomor WhatsApp atau Email *
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="0812-xxxx-xxxx atau nama@email.com"
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <div id="password-group">
                <div className="flex items-center justify-between mb-1">
                  <label className="font-label text-label-sm text-light-on-surface">Kata Sandi *</label>
                  <a href="#" className="font-label text-xs text-light-primary hover:underline">
                    Lupa Sandi?
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi..."
                    className="w-full min-h-[44px] pl-gutter-md pr-11 rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-light-on-surface-variant hover:text-light-primary"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-lg transition-colors mt-2 flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <span>Sedang Masuk...</span>
                ) : (
                  <span>Masuk ke Akun</span>
                )}
              </button>
            </form>
          </div>

          {/* Bottom link */}
          <p className="font-body text-body-md text-light-on-surface-variant text-center">
            Belum memiliki akun My Fam?{' '}
            <Link to="/daftar" state={location.state} className="font-label text-light-primary font-semibold hover:underline">
              Daftar Sekarang
            </Link>
          </p>
        </div>

        {/* Right Side Banner with Verified Unsplash Free Asset */}
        <div className="hidden md:flex md:col-span-5 bg-light-surface-container-low p-gutter-lg flex-col justify-between border-l border-light-outline-variant">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-xs uppercase bg-lemon/50 text-light-on-primary-container px-3 py-1 rounded-full font-bold self-start">
              Komunitas Literasi My Fam
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Bergabung Bersama 15.000+ Ayah &amp; Bunda
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              Nikmati kemudahan pelacakan pesanan, voucher kejutan bulanan, serta panduan stimulasi membaca anak bebas layar.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden aspect-[4/3] border border-light-outline-variant shadow-sm mt-4 bg-light-surface">
            <img
              src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80"
              alt="Keluarga membaca bersama"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
