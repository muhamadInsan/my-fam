import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TESTIMONIALS as DEFAULT_TESTIMONIALS, FAQS as DEFAULT_FAQS, formatRupiah } from '../data/products';
import BookCard from '../components/BookCard';
import LookInsideModal from '../components/LookInsideModal';
import { useCart } from '../context/CartContext';
import { fetchProducts, fetchTestimonialsAPI, fetchFAQsAPI } from '../api/client';
import { useSeoMeta } from '../utils/useSeoMeta';

export default function LandingPage() {
  const [products, setProducts] = useState([]);
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [loading, setLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [modalProduct, setModalProduct] = useState(null);
  const [faqOpenIndex, setFaqOpenIndex] = useState(0);
  const { addToCart } = useCart();

  useSeoMeta({
    title: 'Buku Edukasi Anak Usia 1–12 Tahun | My Fam',
    description: 'Temukan buku edukasi anak berkualitas untuk usia 1–12 tahun. Pilih buku cerita, aktivitas, dan paket belajar yang mendukung tumbuh kembang anak.',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1200&q=80',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'My Fam',
      description: 'Buku edukasi anak usia 1–12 tahun untuk menumbuhkan cinta membaca sejak dini.',
      url: `${window.location.origin}/`,
      inLanguage: 'id-ID',
    },
  });

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      const [prodData, testData, faqData] = await Promise.all([
        fetchProducts({ age: selectedAge, q: searchFilter }),
        fetchTestimonialsAPI().catch(() => DEFAULT_TESTIMONIALS),
        fetchFAQsAPI().catch(() => DEFAULT_FAQS)
      ]);
      if (isMounted) {
        setProducts(prodData);
        if (testData && testData.length > 0) setTestimonials(testData);
        if (faqData && faqData.length > 0) setFaqs(faqData);
        setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [selectedAge, searchFilter]);

  const bundlingProduct = products.find(p => p.format === 'bundling') || products[0] || {
    slug: 'paket-tumbuh-cerdas',
    title: 'Paket Tumbuh Cerdas (Usia 1–6 Tahun)',
    price: 445000,
    originalPrice: 540000,
    img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-gutter-xl md:py-16">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            {/* Age Badge Milestone */}
            <div className="inline-flex items-center gap-gutter-xs self-start bg-sunshine-container text-on-sunshine-container px-gutter-md py-gutter-xs rounded-full">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span className="font-label text-label-sm font-semibold">Kurasi Terpercaya untuk Usia 1–12 Tahun</span>
            </div>

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface">
              Bantu Si Kecil Jatuh Cinta pada Membaca <span className="text-light-primary italic">Tanpa Gadget.</span>
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl">
              Koleksi buku edukatif berstandar editorial dunia yang dirancang pas dengan tahapan motorik, sensorik, dan kognitif anak Indonesia. Tahan sobek, ramah balita, dan penuh kehangatan keluarga.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <a
                href="#katalog"
                className="inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors duration-state-change font-label text-label-lg shadow-sm"
              >
                Jelajahi Berdasarkan Usia
              </a>
              <Link
                to={`/produk/${bundlingProduct.slug}`}
                className="inline-flex items-center justify-center min-h-[48px] px-gutter-lg rounded-full border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-high transition-colors font-label text-label-lg text-light-on-surface gap-1"
              >
                <span className="material-symbols-outlined text-[20px] text-sunshine">local_mall</span>
                Paket Bundling Hemat
              </Link>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant/60 max-w-lg">
              <div>
                <span className="font-headline text-headline-md text-light-primary font-bold">15.000+</span>
                <span className="block font-body text-body-sm text-light-on-surface-variant">Keluarga Indonesia</span>
              </div>
              <div>
                <span className="font-headline text-headline-md text-light-primary font-bold">4.9 / 5.0</span>
                <span className="block font-body text-body-sm text-light-on-surface-variant">Ulasan Pembaca</span>
              </div>
              <div>
                <span className="font-headline text-headline-md text-light-primary font-bold">100%</span>
                <span className="block font-body text-body-sm text-light-on-surface-variant">Food-grade &amp; Aman</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface shadow-lg aspect-[4/3] md:aspect-[5/4]">
              <img
                src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80"
                alt="Keluarga Indonesia asyik membaca buku bersama"
                className="w-full h-full object-cover"
                loading="eager"
              />
              <div className="absolute bottom-3 left-3 right-3 bg-light-surface/95 backdrop-blur-sm p-gutter-sm rounded-xl border border-light-outline-variant flex items-center justify-between">
                <div>
                  <span className="font-label text-label-sm font-semibold text-light-primary block">Rekomendasi Minggu Ini:</span>
                  <span className="font-body text-xs text-light-on-surface">Paket Cerdas Balita Berkarakter</span>
                </div>
                <span className="font-label text-xs bg-lemon/40 text-light-on-primary-container px-2 py-1 rounded-md font-bold">
                  Bebas Ongkir
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Age Navigation Pills & Search Bar */}
      <section id="katalog" className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg">
          <div>
            <span className="font-label text-label-sm text-light-primary font-bold uppercase tracking-wider block mb-1">
              Navigasi Berdasarkan Usia
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Pilih Buku Sesuai Usia Si Kecil
            </h2>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <span className="material-symbols-outlined absolute left-3 top-3 text-light-on-surface-variant text-[20px]">search</span>
            <input
              type="text"
              id="book-search"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Cari judul buku..."
              className="w-full min-h-[44px] pl-10 pr-4 rounded-full border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Filter Pills Buttons */}
        <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xl">
          {[
            { id: 'all', label: 'Semua Usia (1–12 Thn)' },
            { id: '1-3', label: '👶 Usia 1–3 Tahun (Sensori & Board Book)' },
            { id: '4-6', label: '🎨 Usia 4–6 Tahun (Wipe-Clean & Prasekolah)' },
            { id: '7-9', label: '🚀 Usia 7–9 Tahun (Komik Sains SD)' },
            { id: '10-12', label: '📚 Usia 10–12 Tahun (Logika & Praremaja)' }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setSelectedAge(pill.id)}
              className={`min-h-[44px] px-gutter-lg rounded-full font-label text-label-md transition-all duration-state-change ${
                selectedAge === pill.id
                  ? 'bg-light-primary text-light-on-primary shadow-sm scale-105'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Book Card Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-light-primary border-t-transparent"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-light-surface-container-low rounded-2xl border border-dashed border-light-outline-variant">
            <span className="material-symbols-outlined text-4xl text-light-on-surface-variant mb-2">auto_stories</span>
            <p className="font-title text-title-md text-light-on-surface">Tidak ada buku yang sesuai dengan pencarian.</p>
            <button
              type="button"
              onClick={() => { setSelectedAge('all'); setSearchFilter(''); }}
              className="mt-4 px-6 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {products.map((product) => (
              <BookCard
                key={product.id}
                product={product}
                onLookInside={(prod) => setModalProduct(prod)}
              />
            ))}
          </div>
        )}

        <div className="mt-gutter-xl text-center">
          <Link
            to="/katalog"
            className="inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-full border-2 border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-label text-label-lg transition-colors gap-2"
          >
            <span>Buka Katalog Lengkap</span>
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Bundling Package Promo Banner */}
      <section className="bg-sunshine-container border-y border-light-outline-variant py-gutter-xl">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-4 rounded-xl overflow-hidden aspect-[4/3] bg-light-surface border border-light-outline-variant shadow-md">
            <img
              src={bundlingProduct.img}
              alt={bundlingProduct.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-2">
              <span className="font-label text-xs uppercase bg-sunshine text-white px-3 py-1 rounded-full font-bold">
                Penawaran Bundling Spesial
              </span>
              <span className="font-label text-xs bg-lemon/50 text-light-on-primary-container px-3 py-1 rounded-full font-bold">
                Hemat Rp 95.000
              </span>
            </div>

            <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {bundlingProduct.title}
            </h3>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
              Dapatkan 4 seri buku favorit sekaligus dalam satu kotak kado eksklusif dengan bonus flashcard edukatif. Cocok sebagai hadiah ulang tahun atau bekal literasi lengkap di rumah.
            </p>

            <div className="flex flex-wrap items-baseline gap-3 pt-2">
              <span className="font-title text-display-lg-mobile text-light-primary font-bold">
                {formatRupiah(bundlingProduct.price)}
              </span>
              <span className="font-body text-title-md text-light-on-surface-variant line-through">
                {formatRupiah(bundlingProduct.originalPrice || 540000)}
              </span>
              <span className="font-label text-label-sm text-sunshine font-semibold">
                (Termasuk Gratis Ongkir Seluruh Jawa)
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => addToCart(bundlingProduct, 1)}
                className="inline-flex items-center justify-center min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-lg transition-colors shadow-sm gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">shopping_cart</span>
                Beli Paket Bundling
              </button>
              <Link
                to={`/produk/${bundlingProduct.slug}`}
                className="inline-flex items-center justify-center min-h-[48px] px-gutter-lg rounded-full border border-light-outline-variant bg-light-surface font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high transition-colors"
              >
                Intip Isi Paket
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Testimonials */}
      <section className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
        <div className="text-center max-w-xl mx-auto mb-gutter-xl">
          <span className="font-label text-label-sm text-light-primary font-bold uppercase tracking-wider block mb-1">
            Cerita Ayah &amp; Bunda
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            Membaca Jadi Momen Paling Dinanti
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {testimonials.map((testi, idx) => (
            <div
              key={testi.id || idx}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex text-sunshine">
                  {[...Array(testi.rating || 5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body text-body-md text-light-on-surface italic leading-relaxed">
                  "{testi.comment}"
                </p>
              </div>

              <div className="pt-gutter-sm border-t border-light-outline-variant/60">
                <span className="font-title text-title-md text-light-on-surface block font-semibold">{testi.name}</span>
                <span className="font-body text-xs text-light-on-surface-variant">{testi.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-light-surface-container-low border-t border-light-outline-variant py-gutter-xl">
        <div className="max-w-[800px] mx-auto px-gutter-md">
          <div className="text-center mb-gutter-xl">
            <span className="font-label text-label-sm text-light-primary font-bold uppercase tracking-wider block mb-1">
              Pertanyaan Umum
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Yang Sering Ditanyakan Orang Tua
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {faqs.map((faq, idx) => {
              const isOpen = faqOpenIndex === idx;
              const question = faq.question || faq.q;
              const answer = faq.answer || faq.a;
              return (
                <div
                  key={faq.id || idx}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setFaqOpenIndex(isOpen ? -1 : idx)}
                    className="w-full text-left p-gutter-md flex items-center justify-between gap-gutter-md hover:bg-light-surface-container-low/50"
                  >
                    <span className="font-title text-title-md text-light-on-surface font-semibold">{question}</span>
                    <span className={`material-symbols-outlined text-light-primary transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-gutter-md pb-gutter-md font-body text-body-md text-light-on-surface-variant leading-relaxed border-t border-light-outline-variant/40 pt-gutter-sm">
                      {answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Look Inside Modal */}
      <LookInsideModal
        isOpen={!!modalProduct}
        onClose={() => setModalProduct(null)}
        product={modalProduct}
      />
    </main>
  );
}
