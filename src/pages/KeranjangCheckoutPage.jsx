import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from '../data/products';
import { toast } from 'sonner';
import { fetchOrderPaymentStatusAPI, fetchPaymentConfigAPI } from '../api/client';
import { loadMidtransSnap } from '../utils/midtransSnap';

export default function KeranjangCheckoutPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItemsCount,
    shippingCost,
    setShippingCost,
    discountAmount,
    promoCodeApplied,
    applyPromoCode,
    removePromoCode,
    grandTotal,
    submitOrder,
    lastCreatedOrder,
    clearCart
  } = useCart();
  const { token, user, authReady, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const checkoutDraft = location.state?.checkoutDraft;

  const [inputCode, setInputCode] = useState('');
  const [shippingDestination, setShippingDestination] = useState(checkoutDraft?.shippingDestination || 'jawa');
  const [courier, setCourier] = useState(checkoutDraft?.courier || 'jne');
  const [paymentMethod, setPaymentMethod] = useState(checkoutDraft?.paymentMethod || 'qris');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [paymentMessage, setPaymentMessage] = useState('');
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [snapReady, setSnapReady] = useState(false);
  const [paymentConfigError, setPaymentConfigError] = useState('');
  const [snapLoadError, setSnapLoadError] = useState('');

  useEffect(() => {
    let active = true;
    let configLoaded = false;
    fetchPaymentConfigAPI()
      .then(config => {
        configLoaded = true;
        if (active) setPaymentConfig(config);
        return loadMidtransSnap(config.client_key, config.is_production);
      })
      .then(() => {
        if (active) setSnapReady(true);
      })
      .catch(error => {
        if (active) {
          if (!configLoaded) setPaymentConfigError(error.message);
          else setSnapLoadError(error.message);
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!checkoutSuccess || !lastCreatedOrder?.order_number) return undefined;
    let active = true;
    let timer;
    const checkStatus = async () => {
      try {
        const status = await fetchOrderPaymentStatusAPI(lastCreatedOrder.order_number, token);
        if (!active) return;
        setPaymentStatus(status.payment_status);
        if (status.payment_status === 'paid') {
          setPaymentMessage('Pembayaran telah dikonfirmasi.');
          clearCart();
          return;
        }
        if (status.payment_status === 'expired') {
          setPaymentMessage('Batas waktu pembayaran telah berakhir. Silakan buat pesanan baru.');
          return;
        }
        if (status.payment_status === 'failed') {
          setPaymentMessage('Pembayaran gagal. Silakan coba buat pesanan baru.');
          return;
        }
      } catch (error) {
        if (active) setPaymentMessage('Status pembayaran belum dapat diperiksa. Mencoba kembali...');
      }
      if (active) timer = window.setTimeout(checkStatus, 4000);
    };
    checkStatus();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [checkoutSuccess, lastCreatedOrder?.order_number, token]);

  // Form fields
  const [formData, setFormData] = useState(checkoutDraft?.formData || {
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        phone: user.phone || prev.phone,
      }));
    }
  }, [user]);

  const handleShippingChange = (dest) => {
    setShippingDestination(dest);
    if (dest === 'jawa') {
      setShippingCost(0); // Free shipping Java
    } else {
      setShippingCost(35000); // Subsidized flat shipping outside Java
    }
  };

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    if (inputCode) {
      await applyPromoCode(inputCode);
      setInputCode('');
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!authReady) {
      toast.info('Sedang memeriksa sesi akun. Silakan coba kembali sebentar lagi.');
      return;
    }
    if (!isAuthenticated) {
      navigate('/masuk', {
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            state: {
              checkoutDraft: {
                formData,
                shippingDestination,
                courier,
                paymentMethod,
              },
            },
          },
        },
      });
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        customer_name: formData.name,
        customer_phone: formData.phone,
        customer_address: formData.address,
        city: formData.city,
        postal_code: formData.postalCode,
        notes: formData.notes,
        shipping_destination: shippingDestination,
        courier: courier,
        payment_method: paymentMethod === 'va' ? 'virtual_account' : paymentMethod
      }, token);
      setCheckoutSuccess(true);
      setPaymentStatus(order.payment_status);
      setPaymentMessage('Menunggu pembayaran melalui Midtrans Snap.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      try {
        await openSnapPayment(order);
      } catch (error) {
        setPaymentMessage(`Pesanan dibuat, tetapi jendela pembayaran gagal dibuka: ${error.message}`);
      }
    } catch (err) {
      toast.error(`Gagal memproses pesanan: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const openSnapPayment = async (order = lastCreatedOrder) => {
    if (!order?.snap_token || !paymentConfig) {
      throw new Error('Sesi pembayaran tidak tersedia.');
    }
    const snap = window.snap || await loadMidtransSnap(paymentConfig.client_key, paymentConfig.is_production);
    snap.pay(order.snap_token, {
      onSuccess: () => setPaymentMessage('Pembayaran diterima, menunggu konfirmasi dari penyedia pembayaran.'),
      onPending: () => setPaymentMessage('Pembayaran belum selesai. Ikuti instruksi yang tampil di Midtrans.'),
      onError: () => setPaymentMessage('Midtrans melaporkan pembayaran gagal.'),
      onClose: () => setPaymentMessage('Jendela pembayaran ditutup. Pesanan tetap menunggu pembayaran.')
    });
  };

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md">
        <Link to="/" className="hover:text-light-primary">Beranda</Link>
        <span>/</span>
        <span className="text-light-on-surface font-semibold">Keranjang &amp; Checkout</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-md mb-gutter-lg">
        <div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Keranjang &amp; Pembayaran
          </h1>
          <span id="cart-item-badge" className="font-body text-body-sm text-light-on-surface-variant">
            {totalItemsCount} Produk Siap Diproses
          </span>
        </div>
        <Link to="/katalog" className="font-label text-label-sm text-light-primary hover:underline flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          Lanjut Belanja
        </Link>
      </div>

      {/* Success Checkout Notification Banner */}
      {checkoutSuccess && (
        <div id="checkout-success-banner" className="bg-light-primary-container/30 border-2 border-light-primary text-light-on-primary-container p-gutter-lg rounded-2xl mb-gutter-xl flex flex-col md:flex-row items-center justify-between gap-gutter-md animate-fadeIn">
          <div className="flex items-center gap-gutter-md">
            <span className="material-symbols-outlined text-4xl text-light-primary">verified</span>
            <div>
              <h2 className="font-title text-title-lg font-bold text-light-on-surface">
                {paymentStatus === 'paid' ? 'Pembayaran Berhasil' : 'Pesanan Menunggu Pembayaran'} #{lastCreatedOrder?.order_number}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                {paymentMessage || 'Memeriksa status pembayaran...'} Total pesanan: <strong>{formatRupiah(lastCreatedOrder?.grand_total || 0)}</strong>.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {paymentStatus === 'pending' && (
              <button
                type="button"
                onClick={() => openSnapPayment().catch(error => setPaymentMessage(error.message))}
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors"
              >
                Lanjutkan Pembayaran
              </button>
            )}
            {(paymentStatus === 'expired' || paymentStatus === 'failed') && cartItems.length > 0 && (
              <button
                type="button"
                onClick={() => setCheckoutSuccess(false)}
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Kembali ke Checkout
              </button>
            )}
            <Link
              to="/akun"
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors"
            >
              Lihat di Dashboard
            </Link>
          </div>
        </div>
      )}

      {checkoutSuccess ? null : cartItems.length === 0 ? (
        <div className="text-center py-20 bg-light-surface-container-low rounded-2xl border border-dashed border-light-outline-variant">
          <span className="material-symbols-outlined text-6xl text-light-on-surface-variant mb-2">shopping_basket</span>
          <h3 className="font-headline text-headline-md text-light-on-surface">Keranjang Belanja Masih Kosong</h3>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-sm mx-auto">
            Temukan buku edukasi terbaik untuk mendampingi masa emas tumbuh kembang Si Kecil.
          </p>
          <Link
            to="/katalog"
            className="mt-6 inline-flex items-center justify-center min-h-[44px] px-8 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Mulai Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Cart Items & Checkout Form */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            {/* Cart Table Items */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm">
              <h2 className="font-title text-title-md text-light-on-surface font-semibold mb-gutter-md">
                Daftar Buku di Keranjang
              </h2>

              <div className="divide-y divide-light-outline-variant">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="cart-row py-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
                    {/* Product details */}
                    <div className="flex items-center gap-gutter-md">
                      <img
                        src={item.product.img}
                        alt={item.product.title}
                        className="w-20 h-20 rounded-lg object-cover bg-light-surface-container-low border border-light-outline-variant shrink-0"
                      />
                      <div>
                        <span className="font-label text-xs bg-light-secondary-container text-light-on-secondary-container px-2 py-0.5 rounded-full">
                          {item.product.ageLabel || `Usia ${item.product.ageGroup} Thn`}
                        </span>
                        <h3 className="font-title text-title-sm text-light-on-surface mt-1 line-clamp-1">
                          {item.product.title}
                        </h3>
                        <span className="font-mono text-xs text-light-primary font-semibold">
                          {formatRupiah(item.unitPrice)}
                        </span>
                      </div>
                    </div>

                    {/* Quantity & Remove Action */}
                    <div className="flex items-center justify-between w-full sm:w-auto gap-gutter-md">
                      <div className="inline-flex items-center border border-light-outline-variant rounded-full bg-light-surface-container-low p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface text-light-on-surface"
                          aria-label="Kurangi"
                        >
                          <span className="material-symbols-outlined text-[16px]">remove</span>
                        </button>
                        <span className="row-qty w-8 text-center font-title text-title-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, 1)}
                          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-surface text-light-on-surface"
                          aria-label="Tambah"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-title text-title-sm text-light-on-surface font-semibold block tabular-nums">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-xs text-light-error hover:underline flex items-center gap-0.5 ml-auto"
                        >
                          <span className="material-symbols-outlined text-[14px]">delete</span>
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Customer & Shipping Form */}
            <form onSubmit={handleCheckoutSubmit} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-light-on-surface font-semibold">
                Alamat Pengiriman &amp; Penerima
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">Nama Ayah / Bunda *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">Nomor WhatsApp Aktif *</label>
                  <input
                    type="tel"
                    required
                    minLength={8}
                    maxLength={24}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Alamat Lengkap Rumah *</label>
                <textarea
                  required
                  rows="2"
                  minLength={5}
                  maxLength={500}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">Kota / Kabupaten *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-label text-label-sm text-light-on-surface block mb-1">Kode Pos</label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Shipping Destination Zone Selector */}
              <div className="border-t border-light-outline-variant pt-gutter-md">
                <label className="font-label text-label-sm text-light-on-surface block mb-2 font-semibold">
                  Wilayah Pengiriman:
                </label>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className={`p-gutter-sm rounded-xl border-2 cursor-pointer transition-all flex flex-col ${
                    shippingDestination === 'jawa' ? 'border-light-primary bg-light-primary-container/10' : 'border-light-outline-variant bg-light-surface-container-low'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm font-semibold">Pulau Jawa</span>
                      <input
                        type="radio"
                        name="ship-dest"
                        checked={shippingDestination === 'jawa'}
                        onChange={() => handleShippingChange('jawa')}
                        className="text-light-primary"
                      />
                    </div>
                    <span className="font-body text-xs text-light-primary font-bold mt-1">Gratis Ongkir (Rp 0)</span>
                  </label>

                  <label className={`p-gutter-sm rounded-xl border-2 cursor-pointer transition-all flex flex-col ${
                    shippingDestination === 'luar-jawa' ? 'border-light-primary bg-light-primary-container/10' : 'border-light-outline-variant bg-light-surface-container-low'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm font-semibold">Luar Pulau Jawa</span>
                      <input
                        type="radio"
                        name="ship-dest"
                        checked={shippingDestination === 'luar-jawa'}
                        onChange={() => handleShippingChange('luar-jawa')}
                        className="text-light-primary"
                      />
                    </div>
                    <span className="font-body text-xs text-light-on-surface-variant font-semibold mt-1">Subsidi Ongkir (Rp 35.000)</span>
                  </label>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="border-t border-light-outline-variant pt-gutter-md">
                <label className="font-label text-label-sm text-light-on-surface block mb-2 font-semibold">
                  Metode Pembayaran:
                </label>
                <div className="grid grid-cols-3 gap-gutter-xs">
                  {[
                    { id: 'qris', label: 'QRIS Instan', icon: 'qr_code_2' },
                    { id: 'va', label: 'Virtual Account', icon: 'account_balance' },
                    { id: 'ewallet', label: 'GoPay / OVO / DANA', icon: 'wallet' }
                  ].map(method => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-gutter-sm rounded-lg border-2 text-center flex flex-col items-center gap-1 transition-all ${
                        paymentMethod === method.id
                          ? 'border-light-primary bg-light-surface-container-lowest font-semibold shadow-sm'
                          : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-light-primary">{method.icon}</span>
                      <span className="text-xs font-label">{method.label}</span>
                    </button>
                  ))}
                </div>
                {snapReady && paymentConfig && (
                  <p className="mt-2 text-xs text-light-on-surface-variant" role="status">
                    Lingkungan pembayaran: {paymentConfig.is_production ? 'Produksi Midtrans' : 'Sandbox Midtrans'}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !snapReady || !authReady}
                className="w-full min-h-[50px] rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-lg transition-colors mt-2 shadow-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">lock</span>
                {submitting
                  ? 'Memproses Pesanan...'
                  : !snapReady
                    ? 'Pembayaran belum tersedia'
                    : !isAuthenticated
                      ? `Masuk & Bayar (${formatRupiah(grandTotal)})`
                      : `Bayar Sekarang (${formatRupiah(grandTotal)})`}
              </button>
              {!isAuthenticated && authReady && (
                <p className="text-sm text-light-on-surface-variant text-center">
                  Anda dapat melihat keranjang tanpa masuk. Login diperlukan untuk melanjutkan pembayaran.
                </p>
              )}
              {paymentConfigError && !checkoutSuccess && (
                <p className="text-sm text-light-error" role="alert">
                  Konfigurasi Midtrans belum tersedia. Pastikan MIDTRANS_SERVER_KEY dan MIDTRANS_CLIENT_KEY sudah diatur di backend.
                </p>
              )}
              {snapLoadError && !checkoutSuccess && (
                <p className="text-sm text-light-error" role="alert">
                  Skrip Snap gagal dimuat. Periksa koneksi internet atau kebijakan keamanan browser, lalu muat ulang halaman.
                </p>
              )}
            </form>
          </div>

          {/* Right: Summary Card & Voucher */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md sticky top-24">
            {/* Voucher Input Box */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm">
              <span className="font-label text-label-sm text-light-on-surface font-semibold block mb-2">
                Punya Kode Voucher Promo?
              </span>
              <form onSubmit={handleApplyVoucher} className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Contoh: MYFAMHEMAT"
                  className="flex-1 min-h-[42px] px-gutter-md rounded-full border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-sm uppercase focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-gutter-lg rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm hover:bg-light-primary transition-colors"
                >
                  Terapkan
                </button>
              </form>

              {promoCodeApplied && (
                <div id="promo-msg" className="flex items-center justify-between bg-sunshine-container text-on-sunshine-container px-3 py-2 rounded-lg mt-3 text-xs font-label">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <span>Voucher <strong>{promoCodeApplied}</strong> aktif!</span>
                  </div>
                  <button type="button" onClick={removePromoCode} className="underline hover:text-light-error">
                    Hapus
                  </button>
                </div>
              )}

              <div className="mt-3 text-xs text-light-on-surface-variant bg-light-surface-container-low p-2 rounded-md">
                💡 Tips: Coba kode voucher <code>MYFAMHEMAT</code> untuk potongan Rp 20.000.
              </div>
            </div>

            {/* Ringkasan Pesanan Card */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-light-on-surface font-semibold border-b border-light-outline-variant pb-gutter-sm">
                Ringkasan Pembayaran
              </h2>

              <div className="flex flex-col gap-gutter-sm text-body-md font-body text-light-on-surface-variant">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItemsCount} Buku)</span>
                  <span id="summary-subtotal" className="font-mono text-light-on-surface font-semibold tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Ongkos Kirim</span>
                  <span id="summary-shipping" className="font-mono text-light-primary font-semibold">
                    {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div id="discount-row" className="flex justify-between text-sunshine font-semibold">
                    <span>Diskon Voucher ({promoCodeApplied})</span>
                    <span className="font-mono tabular-nums">
                      - {formatRupiah(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="border-t border-light-outline-variant pt-gutter-sm flex justify-between items-baseline">
                  <span className="font-title text-title-md text-light-on-surface font-bold">Total Pembayaran</span>
                  <span id="summary-total" className="font-title text-display-lg-mobile text-light-primary font-bold tabular-nums">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Guarantee security badges */}
              <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant flex flex-col gap-2 text-xs text-light-on-surface-variant">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[18px]">security</span>
                  <span>Transaksi 100% aman terenkripsi SSL 256-bit</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[18px]">inventory_2</span>
                  <span>Garansi retur buku jika cacat atau rusak pengiriman</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
