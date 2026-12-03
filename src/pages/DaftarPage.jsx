import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DaftarPage() {
  const [selectedAges, setSelectedAges] = useState(['1-3', '4-6']);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const toggleAge = (age) => {
    setSelectedAges(prev =>
      prev.includes(age) ? prev.filter(a => a !== age) : [...prev, age]
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!termsAccepted) {
      setErrorMessage('Harap setujui Syarat & Ketentuan My Fam terlebih dahulu.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    const res = await register({
      name,
      phone,
      email: email || null,
      password,
      child_ages: selectedAges
    });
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
      setErrorMessage(res.error || 'Pendaftaran gagal. Silakan periksa kembali data Anda.');
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="max-w-[1000px] w-full grid grid-cols-1 md:grid-cols-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden shadow-sm">
        {/* Left Form Section (Col 7) */}
        <div className="md:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div>
            {/* Brand Logo Header */}
            <div className="flex items-center gap-gutter-sm mb-gutter-md">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 rounded-md">
                <rect width="40" height="40" rx="10" fill="#292F36"></rect>
                <path d="M9 14.5C9 12.8431 10.3431 11.5 12 11.5H19V28.5H12C10.3431 28.5 9 27.1569 9 25.5V14.5Z" fill="#4ECDC4"></path>
                <path d="M21 11.5H28C29.6569 11.5 31 12.8431 31 14.5V25.5C31 27.1569 29.6569 28.5 28 28.5H21V11.5Z" fill="#FFFFFF"></path>
                <path d="M20 24.5C18 22.8 15.5 21.3 15.5 19.3C15.5 18.1 16.4 17.2 17.5 17.2C18.4 17.2 19.3 17.7 20 18.6C20.7 17.7 21.6 17.2 22.5 17.2C23.6 17.2 24.5 18.1 24.5 19.3C24.5 21.3 22 22.8 20 24.5Z" fill="#FF6B6B"></path>
              </svg>
              <span className="font-headline text-title-lg text-light-on-surface">My Fam</span>
            </div>

            <span className="font-label text-xs uppercase bg-sunshine-container text-on-sunshine-container px-3 py-1 rounded-full font-bold">
              Gratis &amp; Instan
            </span>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mt-2">
              Buat Akun Keluarga Baru
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Dapatkan kurasi buku edukasi anak terbaik sesuai usia buah hati Anda.
            </p>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="bg-light-error-container text-light-on-error-container p-3 rounded-xl border border-light-error text-xs font-label mt-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleRegister} className="flex flex-col gap-gutter-sm mt-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">
                  Nama Lengkap (Ayah / Bunda) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bunda Rina Wijaya"
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">
                    Nomor WhatsApp Aktif *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">
                  Buat Kata Sandi *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter..."
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              {/* Child Age Selection */}
              <div className="border-t border-light-outline-variant pt-2 mt-1">
                <span className="font-label text-xs text-light-on-surface font-semibold block mb-1.5">
                  Tahap Usia Anak Anda Saat Ini (Pilih yang sesuai):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: '1-3', label: '1–3 Thn (Balita)' },
                    { id: '4-6', label: '4–6 Thn (TK)' },
                    { id: '7-9', label: '7–9 Thn (SD)' },
                    { id: '10-12', label: '10–12 Thn' }
                  ].map(item => {
                    const checked = selectedAges.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleAge(item.id)}
                        className={`min-h-[38px] px-2 rounded-full border text-xs font-label transition-all ${
                          checked
                            ? 'bg-light-primary text-light-on-primary border-light-primary font-semibold'
                            : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-gutter-sm cursor-pointer mt-1">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="rounded text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-xs text-light-on-surface-variant">
                  Saya menyetujui <a href="#" className="text-light-primary hover:underline">Syarat &amp; Ketentuan</a> serta <a href="#" className="text-light-primary hover:underline">Kebijakan Privasi</a> My Fam.
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-lg transition-colors mt-2 flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? (
                  <span>Mendaftarkan Akun...</span>
                ) : (
                  <>
                    <span>Daftar Akun Sekarang</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="text-center font-body text-body-sm text-light-on-surface-variant border-t border-light-outline-variant pt-gutter-md">
            Sudah punya akun?{' '}
            <Link to="/masuk" state={location.state} className="font-label text-light-primary font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>

        {/* Right Side Visual Banner (Col 5) with Reliable High-Quality Unsplash Image */}
        <div className="hidden md:flex md:col-span-5 bg-light-surface-container-low p-gutter-lg flex-col justify-between border-l border-light-outline-variant">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-xs uppercase bg-lemon/50 text-light-on-primary-container px-3 py-1 rounded-full font-bold self-start">
              Ruang Baca Keluarga
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Literasi Dimulai dari Kehangatan Rumah
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              Daftar sekarang untuk mendapatkan voucher selamat datang senilai <strong>Rp 20.000</strong> dan akses ribuan ulasan buku terpercaya dari orang tua Indonesia.
            </p>
          </div>

          {/* High-Resolution Unsplash Free Asset */}
          <div className="rounded-xl overflow-hidden aspect-[4/3] border border-light-outline-variant shadow-md mt-4 relative bg-light-surface">
            <img
              src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"
              alt="Orang tua dan anak membaca buku edukasi bersama"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80';
              }}
            />
            <div className="absolute bottom-2 left-2 right-2 bg-light-surface/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-[11px] text-light-on-surface font-label flex items-center justify-between">
              <span>⭐️ Pilihan 15.000+ Keluarga</span>
              <span className="text-light-primary font-bold">100% Bebas Gadget</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
