import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { formatRupiah } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import BookCard from '../components/BookCard';
import { fetchProductBySlug, fetchProducts, fetchSiteSettingsAPI } from '../api/client';
import { getWhatsAppUrl } from '../utils/whatsapp';
import { getProductTypeLabel } from '../utils/productLabels';
import { useSeoMeta } from '../utils/useSeoMeta';

export default function DetailProdukPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [purchaseMode, setPurchaseMode] = useState('single');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [whatsappPhone, setWhatsappPhone] = useState('');

  const seoDescription = product?.desc || 'Lihat detail buku edukasi anak My Fam.';
  useSeoMeta({
    title: product ? `${product.title} | Buku Edukasi Anak My Fam` : 'Detail Produk | My Fam',
    description: seoDescription.length > 160 ? `${seoDescription.slice(0, 157).trimEnd()}...` : seoDescription,
    image: product?.img,
    type: 'product',
    structuredData: product ? {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: product.desc,
      image: (product.images?.length ? product.images : [product.img]).filter(Boolean)
        .map(image => new URL(image, window.location.origin).href),
      sku: product.id,
      category: getProductTypeLabel(product),
      brand: { '@type': 'Brand', name: 'My Fam' },
      offers: {
        '@type': 'Offer',
        url: `${window.location.origin}/produk/${product.slug}`,
        priceCurrency: 'IDR',
        price: product.price,
        availability: product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      },
      ...((product.reviewCount ?? product.review_count) > 0 ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviewCount ?? product.review_count,
        },
      } : {}),
    } : undefined,
  });

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      const [prod, all] = await Promise.all([
        fetchProductBySlug(slug),
        fetchProducts(),
      ]);
      if (isMounted) {
        setProduct(prod);
        setActiveImageIndex(0);
        setRelatedProducts(all.filter(p => p.id !== prod.id).slice(0, 3));
        setLoading(false);
      }
      const settings = await fetchSiteSettingsAPI();
      if (isMounted) setWhatsappPhone(settings?.whatsapp_cs || '');
    }
    load();
    return () => { isMounted = false; };
  }, [slug]);

  const galleryImages = product?.images?.length
    ? product.images
    : [product?.img || '/images/product-default.svg'];
  const activeImage = galleryImages[Math.min(activeImageIndex, galleryImages.length - 1)];

  if (loading || !product) {
    return (
      <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md py-20 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-light-primary border-t-transparent"></div>
      </main>
    );
  }

  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate('/keranjang');
  };
  const whatsappUrl = getWhatsAppUrl(
    whatsappPhone,
    `Halo Admin, saya ingin bertanya tentang produk "${product.title}".`
  );

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md flex-wrap">
        <Link to="/" className="hover:text-light-primary">Beranda</Link>
        <span>/</span>
        <Link to="/katalog" className="hover:text-light-primary">Katalog Buku</Link>
        <span>/</span>
        <span className="text-light-primary font-semibold">{product.ageLabel || `Usia ${product.ageGroup} Thn`}</span>
        <span>/</span>
        <span className="text-light-on-surface font-semibold truncate max-w-[200px]">{product.title}</span>
      </nav>

      {/* Product Showcase Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Image Gallery & Video Simulation */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {/* Main Book Image Container */}
          <div className="relative bg-light-surface-container-low rounded-2xl overflow-hidden border border-light-outline-variant aspect-[4/3] md:aspect-[16/11]">
            <img
              src={activeImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {product.badge && (
                <span className="font-label text-xs bg-light-secondary text-light-on-secondary px-3 py-1 rounded-full font-semibold shadow-sm">
                  {product.badge}
                </span>
              )}
              <span className="font-label text-xs bg-lemon text-light-on-primary-container px-3 py-1 rounded-full font-bold shadow-sm">
                {product.formatLabel || 'Buku Edukasi'}
              </span>
            </div>
            {/* Wishlist button */}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Wishlist"
              className={`absolute top-4 right-4 inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface/90 backdrop-blur-sm border transition-colors ${
                wishlisted ? 'border-sunshine text-sunshine' : 'border-light-outline-variant text-light-on-surface hover:text-sunshine'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: wishlisted ? "'FILL' 1" : "'FILL' 0" }}>
                favorite
              </span>
            </button>
          </div>
          {galleryImages.length > 1 && (
            <div className="flex flex-wrap gap-2" aria-label="Galeri gambar produk">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`Tampilkan gambar ${index + 1}`}
                  aria-pressed={activeImageIndex === index}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    activeImageIndex === index ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Video Flip-Through Interactive Preview Card */}
          <div className="bg-light-surface-container-low rounded-xl border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-light-primary text-[22px]">play_circle</span>
                <span className="font-title text-title-sm text-light-on-surface font-semibold">
                  Video Flip-Through (Intip Isi Buku 45 Detik)
                </span>
              </div>
              <span className="font-mono text-xs text-light-on-surface-variant font-medium">
                {videoPlaying ? '00:28 / 00:45' : (product.videoTime || '00:15 / 00:45')}
              </span>
            </div>

            <div className="relative rounded-lg overflow-hidden bg-light-secondary/90 aspect-[16/9] flex items-center justify-center group cursor-pointer" onClick={() => setVideoPlaying(!videoPlaying)}>
              <img
                src={activeImage}
                alt="Video preview frame"
                className="w-full h-full object-cover opacity-70 group-hover:opacity-85 transition-opacity"
              />
              <button
                type="button"
                aria-label={videoPlaying ? 'Jeda video' : 'Putar preview'}
                className="absolute inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-primary text-light-on-primary shadow-xl group-hover:scale-110 transition-transform"
              >
                <span className="material-symbols-outlined text-[32px]">
                  {videoPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>

              <div className="absolute bottom-3 left-3 right-3 bg-light-surface/95 backdrop-blur-sm px-3 py-1.5 rounded-md flex items-center justify-between text-xs">
                <span className="font-label text-light-primary font-semibold">
                  {videoPlaying ? 'Sedang Memutar Bab Unggulan' : (product.videoLabel || 'Preview Halaman Pilihan')}
                </span>
                <span className="font-body text-light-on-surface-variant">Klik untuk {videoPlaying ? 'Jeda' : 'Putar'}</span>
              </div>
              {(product.videoUrl || product.video_url) && (
                <a
                  href={product.videoUrl || product.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 self-start rounded-full border border-light-outline-variant bg-light-surface px-gutter-md font-label text-label-sm text-light-primary hover:bg-light-primary hover:text-light-on-primary"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
                  Buka Video Produk
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right: Purchasing Controls & Details */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm">
          {/* Header info */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-label text-label-sm bg-light-primary-container text-light-on-primary-container px-3 py-0.5 rounded-full">
                {getProductTypeLabel(product)}
              </span>
              <span className="font-label text-label-sm bg-light-secondary-container text-light-on-secondary-container px-3 py-0.5 rounded-full">
                {product.ageFullLabel || `Usia ${product.ageGroup} Tahun`}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Stok: <strong className="text-light-primary">{product.stock} eks</strong>
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-light-on-surface mt-1">
              {product.title}
            </h1>
          </div>

          {/* Ratings & reviews */}
          <div className="flex items-center gap-2 pb-gutter-xs border-b border-light-outline-variant">
            <div className="flex text-sunshine">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
              ))}
            </div>
            <span className="font-label text-label-sm text-light-on-surface font-semibold">{product.rating}</span>
            <span className="text-xs text-light-on-surface-variant">({product.reviewCount} ulasan Ayah Bunda)</span>
          </div>

          {/* Price Display */}
          <div>
            <span className="font-title text-display-lg-mobile text-light-primary font-bold">
              {formatRupiah(product.price)}
            </span>
            <span className="block font-body text-body-sm text-light-on-surface-variant mt-0.5">
              {product.subtitle || 'Buku Edukasi Anak'} · PPN 11% &amp; Subsidi Ongkir Termasuk
            </span>
          </div>

          {/* Purchase Options */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface font-semibold">Pilihan Paket:</span>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPurchaseMode('single')}
                className={`p-gutter-sm rounded-xl text-left border-2 transition-all ${
                  purchaseMode === 'single'
                    ? 'border-light-primary bg-light-surface-container-lowest shadow-sm'
                    : 'border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-label-sm font-bold block text-light-on-surface">1 Buku Satuan</span>
                <span className="font-body text-xs text-light-primary font-semibold">{formatRupiah(product.price)}</span>
              </button>

              <button
                type="button"
                onClick={() => setPurchaseMode('bundle')}
                className={`p-gutter-sm rounded-xl text-left border-2 transition-all relative ${
                  purchaseMode === 'bundle'
                    ? 'border-light-primary bg-light-surface-container-lowest shadow-sm'
                    : 'border-light-outline-variant bg-light-surface-container-low'
                }`}
              >
                <span className="absolute -top-2 right-2 text-[10px] bg-sunshine text-white px-2 py-0.5 rounded-full font-bold">
                  Hemat Rp 95rb
                </span>
                <span className="font-label text-label-sm font-bold block text-light-on-surface">Paket Bundling + Kado</span>
                <span className="font-body text-xs text-light-primary font-semibold">Rp 445.000</span>
              </button>
            </div>
          </div>

          {/* Quantity Controller */}
          <div className="flex items-center gap-gutter-md">
            <span className="font-label text-label-sm text-light-on-surface font-semibold">Jumlah:</span>
            <div className="inline-flex items-center border border-light-outline-variant rounded-full bg-light-surface-container-low p-1">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Kurangi jumlah"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-light-surface text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">remove</span>
              </button>
              <span className="w-12 text-center font-title text-title-md font-semibold text-light-on-surface tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                aria-label="Tambah jumlah"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-light-surface text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
              <span>Tambah ke Keranjang</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full min-h-[48px] rounded-full border-2 border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg transition-colors flex items-center justify-center gap-2"
            >
              <span>Beli Sekarang (Langsung Checkout)</span>
            </button>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] rounded-full border border-[#25D366] text-[#128C4A] hover:bg-[#25D366]/10 font-label text-label-lg transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">chat</span>
                <span>Tanya Admin via WhatsApp</span>
              </a>
            )}
          </div>

          {/* Benefits bullet list */}
          <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant mt-2">
            <span className="font-label text-label-sm text-light-on-surface font-semibold block mb-2">
              Manfaat Utama untuk Si Kecil:
            </span>
            <ul className="space-y-2">
              {product.benefits?.map((benefit, i) => (
                <li key={i} className="flex items-start gap-2 text-xs font-body text-light-on-surface-variant leading-relaxed">
                  <span className="material-symbols-outlined text-light-primary text-[16px] shrink-0 mt-0.5">check_circle</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Physical Specs Section */}
      <section className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-xl">
        <h2 className="font-headline text-headline-md text-light-on-surface mb-gutter-md">
          Spesifikasi Fisik &amp; Kualitas Buku
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          {product.specs?.map((spec, i) => (
            <div key={i} className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">{spec.label}</span>
              <span className="font-title text-title-md text-light-on-surface font-semibold">{spec.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Related Books Section */}
      <section className="mt-gutter-xl border-t border-light-outline-variant pt-gutter-xl">
        <div className="flex items-center justify-between mb-gutter-lg">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Buku Edukasi Terkait Lainnya
          </h2>
          <Link to="/katalog" className="font-label text-label-sm text-light-primary hover:underline">
            Lihat Semua →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {relatedProducts.map(p => (
            <BookCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
