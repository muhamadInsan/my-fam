import React, { useCallback, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PRODUCTS, VOUCHERS, formatRupiah } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import BookCard from '../components/BookCard';
import {
  fetchMyOrdersAPI,
  fetchPaymentConfigAPI,
} from '../api/client';
import { loadMidtransSnap } from '../utils/midtransSnap';

export default function AkunDashboardPage() {
  const [activeTab, setActiveTab] = useState('pesanan');
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user, token, authReady, isAuthenticated, logout, updateProfile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [copiedCode, setCopiedCode] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [payingOrderNumber, setPayingOrderNumber] = useState('');

  useEffect(() => {
    if (authReady && !isAuthenticated) {
      navigate('/masuk', {
        replace: true,
        state: { from: { pathname: location.pathname, search: location.search } },
      });
    }
  }, [authReady, isAuthenticated, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!token) {
      setOrdersLoading(false);
      return undefined;
    }
    let active = true;
    setOrdersLoading(true);
    setOrdersError('');
    fetchMyOrdersAPI(token)
      .then(orders => {
        if (active) setUserOrders(orders);
      })
      .catch(error => {
        if (active) setOrdersError(error.message || 'Gagal memuat transaksi Anda.');
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  // Profile Edit State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    child_ages: [],
    password: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
        child_ages: user.child_ages || [],
        password: ''
      });
    }
  }, [user]);

  const favoriteProducts = PRODUCTS.filter(p => wishlist.includes(p.id));

  const handleCopyVoucher = (code) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getInitials = (name) => {
    if (!name) return 'MF';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const handleAgeToggle = (ageVal) => {
    setFormData(prev => {
      const exists = prev.child_ages.includes(ageVal);
      return {
        ...prev,
        child_ages: exists
          ? prev.child_ages.filter(a => a !== ageVal)
          : [...prev.child_ages, ageVal]
      };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setSaveSuccess(false);
    setSaveError('');

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || null,
      child_ages: formData.child_ages
    };
    if (formData.password && formData.password.trim().length >= 6) {
      payload.password = formData.password.trim();
    }

    const res = await updateProfile(payload);
    setSavingProfile(false);
    if (res.success) {
      setSaveSuccess(true);
      setFormData(prev => ({ ...prev, password: '' }));
      setTimeout(() => setSaveSuccess(false), 4000);
    } else {
      setSaveError(res.error || 'Gagal menyimpan perubahan.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/masuk');
  };

  const refreshUserOrders = useCallback(async () => {
    if (!token) return;
    setRefreshingOrders(true);
    setOrdersError('');
    try {
      setUserOrders(await fetchMyOrdersAPI(token));
    } catch (error) {
      setOrdersError(error.message || 'Gagal memperbarui transaksi.');
    } finally {
      setRefreshingOrders(false);
    }
  }, [token]);

  const handleResumePayment = async (order) => {
    if (!order.snap_token) {
      setOrdersError('Sesi pembayaran untuk pesanan ini tidak tersedia.');
      return;
    }
    setPayingOrderNumber(order.order_number);
    setOrdersError('');
    try {
      const config = await fetchPaymentConfigAPI();
      const snap = await loadMidtransSnap(config.client_key, config.is_production);
      const refreshAfterPayment = () => {
        setPayingOrderNumber('');
        refreshUserOrders();
      };
      snap.pay(order.snap_token, {
        onSuccess: refreshAfterPayment,
        onPending: refreshAfterPayment,
        onError: refreshAfterPayment,
        onClose: refreshAfterPayment,
      });
    } catch (error) {
      setOrdersError(error.message || 'Gagal membuka pembayaran.');
      setPayingOrderNumber('');
    }
  };

  const pendingOrders = userOrders.filter(order => order.payment_status === 'pending');
  const historicalOrders = userOrders.filter(order => order.payment_status !== 'pending');
  const paymentStatusLabels = {
    pending: 'Menunggu Pembayaran',
    paid: 'Pembayaran Berhasil',
    expired: 'Kedaluwarsa',
    failed: 'Pembayaran Gagal',
  };
  const paymentMethodLabels = {
    qris: 'QRIS',
    virtual_account: 'Virtual Account',
    ewallet: 'E-wallet',
  };

  if (!authReady || !isAuthenticated) {
    return (
      <main className="flex-1 flex items-center justify-center py-gutter-xl px-gutter-md" role="status">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {authReady ? 'Mengalihkan ke halaman masuk...' : 'Memeriksa sesi akun...'}
        </p>
      </main>
    );
  }

  const ageLabels = {
    '1-3': '1–3 Tahun (Sensori & Board Book)',
    '4-6': '4–6 Tahun (Kognitif & Cerita Nilai)',
    '7-9': '7–9 Tahun (Eksplorasi Sains & Cerita Mandiri)',
    '10-12': '10–12 Tahun (Kritis & Ensiklopedia)'
  };

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md">
        <Link to="/" className="hover:text-light-primary">Beranda</Link>
        <span>/</span>
        <span className="text-light-on-surface font-semibold">Dashboard Akun Pengguna</span>
      </nav>

      {/* Header Profil Dinamis */}
      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-gutter-lg mb-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md shadow-sm">
        <div className="flex items-center gap-gutter-md">
          <div className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-2xl font-bold shadow-sm">
            {getInitials(user?.name)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {user?.name || 'Pengguna My Fam'}
              </h1>
              <span className={`font-label text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                isAdmin 
                  ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}>
                {isAdmin ? 'Admin Pengelola' : 'Member Setia My Fam'}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
              WhatsApp: <strong>{user?.phone || '-'}</strong> {user?.email && `· Email: ${user.email}`}
            </p>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              Usia Anak: <strong>{user?.child_ages?.length > 0 ? user.child_ages.map(a => `${a} thn`).join(', ') : 'Belum diatur'}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('profil')}
            className="px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-high font-label text-xs flex items-center gap-1 shadow-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
            Edit Profil
          </button>
          {isAdmin && (
            <Link
              to="/admin/landing"
              className="px-4 py-2 rounded-full border border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 font-label text-xs flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
              CMS Landing
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-full border border-light-error text-light-error hover:bg-light-error-container/30 font-label text-xs flex items-center gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            Keluar Akun
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-light-outline-variant pb-gutter-xs mb-gutter-lg overflow-x-auto">
        {[
          { id: 'pesanan', label: 'Pesanan Saya', icon: 'local_shipping', count: `${pendingOrders.length} Belum Dibayar` },
          { id: 'profil', label: 'Edit Profil & Preferensi', icon: 'manage_accounts', count: 'Pengaturan' },
          { id: 'favorit', label: 'Buku Favorit (Wishlist)', icon: 'favorite', count: `${wishlist.length} Buku` },
          { id: 'voucher', label: 'Voucher Tersimpan', icon: 'confirmation_number', count: `${VOUCHERS.length} Promo` },
          { id: 'alamat', label: 'Daftar Alamat', icon: 'home_pin', count: '2 Alamat' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-sm whitespace-nowrap flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-light-primary text-light-on-primary font-semibold shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
            <span>{tab.label}</span>
            <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
              activeTab === tab.id ? 'bg-light-surface text-light-primary font-bold' : 'bg-light-surface-container-high'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content: Edit Profil */}
      {activeTab === 'profil' && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg max-w-2xl shadow-sm">
          <div className="border-b border-light-outline-variant/60 pb-gutter-md mb-gutter-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Ubah Informasi Profil Akun</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sesuaikan identitas Ayah/Bunda dan tahapan usia si kecil untuk rekomendasi buku yang lebih tepat sasaran.
            </p>
          </div>

          {saveSuccess && (
            <div className="mb-gutter-md p-gutter-sm bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
              <span>Profil Anda berhasil diperbarui!</span>
            </div>
          )}

          {saveError && (
            <div className="mb-gutter-md p-gutter-sm bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-rose-600 text-[20px]">error</span>
              <span>{saveError}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-gutter-md">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Nama Lengkap (Ayah / Bunda) <span className="text-light-error">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface focus:outline-none focus:border-light-primary text-sm"
                placeholder="Contoh: Bunda Sarah Andini"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Nomor WhatsApp <span className="text-light-error">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface focus:outline-none focus:border-light-primary text-sm"
                  placeholder="0812xxxxxxxx"
                />
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Alamat Email (Opsional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface focus:outline-none focus:border-light-primary text-sm"
                  placeholder="nama@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Rentang Usia Buah Hati
              </label>
              <p className="text-xs text-light-on-surface-variant mb-2">
                Pilih rentang usia anak yang ada di rumah untuk mempermudah kurasi katalog:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(ageLabels).map(([val, label]) => {
                  const isChecked = formData.child_ages.includes(val);
                  return (
                    <label
                      key={val}
                      className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer text-xs transition-colors ${
                        isChecked 
                          ? 'border-light-primary bg-light-primary/5 text-light-primary font-semibold' 
                          : 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleAgeToggle(val)}
                        className="rounded text-light-primary focus:ring-light-primary"
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Ubah Kata Sandi (Kosongkan bila tidak ingin diubah)
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-light-outline-variant bg-light-surface text-light-on-surface focus:outline-none focus:border-light-primary text-sm"
                placeholder="Minimal 6 karakter"
              />
            </div>

            <div className="pt-gutter-sm flex items-center gap-3">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-sm font-semibold transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
              >
                {savingProfile ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                    Menyimpan Perubahan...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    Simpan Perubahan Profil
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('pesanan')}
                className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high font-label text-sm"
              >
                Kembali ke Pesanan
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tab: Pesanan Saya */}
      {activeTab === 'pesanan' && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface font-semibold">Transaksi Anda</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Tagihan belum dibayar dan riwayat pembayaran pesanan Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={refreshUserOrders}
              disabled={ordersLoading || refreshingOrders}
              className="min-h-[40px] px-4 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high disabled:opacity-60 font-label text-sm inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              {refreshingOrders ? 'Memperbarui...' : 'Perbarui status'}
            </button>
          </div>

          {ordersError && (
            <div className="p-gutter-md bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-sm" role="alert">
              {ordersError}
            </div>
          )}

          {ordersLoading ? (
            <div className="bg-light-surface-container-low rounded-2xl p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant" role="status">
              Memuat transaksi Anda...
            </div>
          ) : userOrders.length === 0 ? (
            <div className="bg-light-surface-container-low rounded-2xl p-gutter-xl text-center border border-dashed border-light-outline-variant">
              <span className="material-symbols-outlined text-5xl text-light-on-surface-variant/60">receipt_long</span>
              <h3 className="font-title text-title-md text-light-on-surface font-semibold mt-2">Belum ada transaksi</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Pesanan yang Anda buat akan muncul di sini.
              </p>
              <Link to="/katalog" className="inline-flex mt-4 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm">
                Mulai Belanja
              </Link>
            </div>
          ) : (
            <>
              {pendingOrders.length > 0 && (
                <div className="flex flex-col gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface font-semibold">
                    Menunggu Pembayaran ({pendingOrders.length})
                  </h3>
                  {pendingOrders.map(order => (
                    <article key={order.order_number} className="bg-light-surface-container-lowest border border-amber-300 rounded-2xl p-gutter-lg shadow-sm">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
                        <div className="min-w-0">
                          <span className="font-mono text-xs text-light-primary font-bold">#{order.order_number}</span>
                          <p className="font-body text-xs text-light-on-surface-variant mt-1">
                            {new Date(order.created_at).toLocaleString('id-ID')} · {paymentMethodLabels[order.payment_method] || order.payment_method}
                          </p>
                          <ul className="mt-3 space-y-1">
                            {order.items.map((item, index) => (
                              <li key={`${order.order_number}-${item.product_id || item.title}-${index}`} className="font-body text-sm text-light-on-surface">
                                {item.title} <span className="text-light-on-surface-variant">× {item.quantity}</span>
                              </li>
                            ))}
                          </ul>
                          {order.payment_expires_at && (
                            <p className="font-body text-xs text-light-on-surface-variant mt-2">
                              Batas pembayaran: {new Date(order.payment_expires_at).toLocaleString('id-ID')}
                            </p>
                          )}
                        </div>
                        <div className="sm:text-right shrink-0">
                          <span className="inline-flex items-center gap-1 font-label text-xs bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-semibold">
                            <span className="material-symbols-outlined text-[14px]">schedule</span>
                            Menunggu Pembayaran
                          </span>
                          <span className="block font-headline text-headline-sm text-light-primary font-bold mt-2">
                            {formatRupiah(order.grand_total)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleResumePayment(order)}
                            disabled={payingOrderNumber === order.order_number}
                            className="mt-3 min-h-[40px] px-5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container disabled:opacity-60 font-label text-sm"
                          >
                            {payingOrderNumber === order.order_number ? 'Menyiapkan...' : 'Lanjutkan Pembayaran'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {historicalOrders.length > 0 && (
                <div className="flex flex-col gap-gutter-sm mt-gutter-md">
                  <h3 className="font-title text-title-md text-light-on-surface font-semibold">
                    Riwayat Transaksi ({historicalOrders.length})
                  </h3>
                  {historicalOrders.map(order => (
                    <article key={order.order_number} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
                        <div className="min-w-0">
                          <span className="font-mono text-xs text-light-primary font-bold">#{order.order_number}</span>
                          <p className="font-body text-xs text-light-on-surface-variant mt-1">
                            {new Date(order.created_at).toLocaleString('id-ID')} · {paymentMethodLabels[order.payment_method] || order.payment_method}
                          </p>
                          <ul className="mt-3 space-y-1">
                            {order.items.map((item, index) => (
                              <li key={`${order.order_number}-${item.product_id || item.title}-${index}`} className="font-body text-sm text-light-on-surface">
                                {item.title} <span className="text-light-on-surface-variant">× {item.quantity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <span className={`inline-flex items-center gap-1 font-label text-xs px-3 py-1 rounded-full font-semibold ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-100 text-emerald-900'
                              : order.payment_status === 'expired' || order.payment_status === 'failed'
                                ? 'bg-rose-100 text-rose-900'
                                : 'bg-light-surface-container-high text-light-on-surface-variant'
                          }`}>
                            {paymentStatusLabels[order.payment_status] || order.payment_status}
                          </span>
                          <span className="block font-headline text-headline-sm text-light-primary font-bold mt-2">
                            {formatRupiah(order.grand_total)}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Tab: Buku Favorit */}
      {activeTab === 'favorit' && (
        <section>
          {favoriteProducts.length === 0 ? (
            <div className="text-center py-16 bg-light-surface-container-low rounded-2xl border border-light-outline-variant">
              <span className="material-symbols-outlined text-4xl text-light-on-surface-variant/50">favorite_border</span>
              <p className="font-title text-title-md text-light-on-surface mt-2 font-semibold">Belum ada buku favorit</p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Klik ikon hati pada katalog untuk menyimpan buku yang diinginkan.</p>
              <Link to="/katalog" className="inline-flex items-center gap-1 mt-4 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm">
                Buka Katalog Buku
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
              {favoriteProducts.map(p => (
                <BookCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Voucher */}
      {activeTab === 'voucher' && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {VOUCHERS.map(voucher => (
            <div
              key={voucher.code}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold bg-sunshine-container text-on-sunshine-container px-2.5 py-1 rounded-md">
                    {voucher.code}
                  </span>
                  <span className="font-headline text-headline-sm text-light-primary font-bold">
                    {voucher.amount}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface font-semibold mt-2">{voucher.title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{voucher.desc}</p>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
                <span className="text-xs text-light-on-surface-variant">Min. Belanja: {formatRupiah(voucher.minSpend || 0)}</span>
                <button
                  type="button"
                  onClick={() => handleCopyVoucher(voucher.code)}
                  className="px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-xs hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors"
                >
                  {copiedCode === voucher.code ? 'Tersalin!' : 'Salin Kode'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tab: Daftar Alamat */}
      {activeTab === 'alamat' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border-2 border-light-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-title text-title-md font-semibold text-light-on-surface">Rumah (Utama)</span>
                <span className="font-label text-xs bg-light-primary text-light-on-primary px-2 py-0.5 rounded-full">Alamat Utama</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-2 leading-relaxed">
                <strong>{user?.name || 'Bunda Sarah Andini'}</strong> ({user?.phone || '0812-9876-5432'})<br />
                Jl. Melati Indah No. 42, RT 03/RW 05, Cilandak Barat, Cilandak, Kota Jakarta Selatan, DKI Jakarta 12430
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
              <button type="button" onClick={() => setActiveTab('profil')} className="text-xs font-label text-light-primary hover:underline">
                Ubah Profil Kontak
              </button>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-title text-title-md font-semibold text-light-on-surface">Alamat Kantor</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-2 leading-relaxed">
                <strong>{user?.name || 'Bunda Sarah'}</strong> ({user?.phone || '0812-9876-5432'})<br />
                Gedung EduCenter Lt. 4, Jl. TB Simatupang No. 18, Pasar Minggu, Jakarta Selatan 12520
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
              <button type="button" className="text-xs font-label text-light-primary hover:underline">Jadikan Utama</button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}