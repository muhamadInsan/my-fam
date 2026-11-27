import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatRupiah } from '../data/products';
import BookCard from '../components/BookCard';
import LookInsideModal from '../components/LookInsideModal';
import { fetchProducts } from '../api/client';

export default function KatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlAge = searchParams.get('usia');
  const urlQuery = searchParams.get('q');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState(urlAge || 'all');
  const [selectedFormats, setSelectedFormats] = useState([]);
  const [maxPrice, setMaxPrice] = useState(500000);
  const [sortBy, setSortBy] = useState('popular');
  const [searchKeyword, setSearchKeyword] = useState(urlQuery || '');
  const [modalProduct, setModalProduct] = useState(null);

  useEffect(() => {
    if (urlAge) setSelectedAge(urlAge);
    if (urlQuery) setSearchKeyword(urlQuery);
  }, [urlAge, urlQuery]);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      const data = await fetchProducts({
        age: selectedAge,
        q: searchKeyword,
        max_price: maxPrice,
        sort: sortBy
      });
      if (isMounted) {
        let res = data;
        if (selectedFormats.length > 0) {
          res = res.filter(p => selectedFormats.includes(p.format));
        }
        setProducts(res);
        setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [selectedAge, selectedFormats, maxPrice, searchKeyword, sortBy]);

  const toggleFormat = (fmt) => {
    setSelectedFormats(prev =>
      prev.includes(fmt) ? prev.filter(f => f !== fmt) : [...prev, fmt]
    );
  };

  const resetFilters = () => {
    setSelectedAge('all');
    setSelectedFormats([]);
    setMaxPrice(500000);
    setSearchKeyword('');
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md">
        <a href="/" className="hover:text-light-primary">Beranda</a>
        <span>/</span>
        <span className="text-light-on-surface font-semibold">Katalog Lengkap</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-lg">
        <div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            Katalog Buku Edukasi Anak
          </h1>
          <p id="result-count" className="font-body text-body-md text-light-on-surface-variant mt-1">
            Menampilkan {products.length} koleksi pilihan untuk usia 1–12 tahun
          </p>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-gutter-sm self-start md:self-auto">
          <label htmlFor="catalog-sort" className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            Urutkan:
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="min-h-[40px] px-gutter-md rounded-full border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
          >
            <option value="popular">Paling Populer &amp; Ulasan Tertinggi</option>
            <option value="low">Harga: Rendah ke Tinggi</option>
            <option value="high">Harga: Tinggi ke Rendah</option>
            <option value="az">Abjad: A – Z</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-lg sticky top-24">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface font-semibold">Filter Koleksi</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              Reset Semua
            </button>
          </div>

          {/* Search filter in sidebar */}
          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm text-light-on-surface font-semibold">Pencarian Kata Kunci</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-2.5 text-light-on-surface-variant text-[18px]">search</span>
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Judul, topik, dll..."
                className="w-full min-h-[38px] pl-9 pr-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-xs font-body text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>

          {/* Age Filter */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface font-semibold">Kategori Usia</span>
            <div className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface">
              {[
                { id: 'all', label: 'Semua Usia' },
                { id: '1-3', label: 'Usia 1–3 Tahun (Balita)' },
                { id: '4-6', label: 'Usia 4–6 Tahun (Prasekolah/TK)' },
                { id: '7-9', label: 'Usia 7–9 Tahun (SD Awal)' },
                { id: '10-12', label: 'Usia 10–12 Tahun (Praremaja)' }
              ].map(opt => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer hover:text-light-primary">
                  <input
                    type="radio"
                    name="age-filter"
                    checked={selectedAge === opt.id}
                    onChange={() => setSelectedAge(opt.id)}
                    className="text-light-primary focus:ring-light-primary"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Format Filter */}
          <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <span className="font-label text-label-sm text-light-on-surface font-semibold">Format Buku</span>
            <div className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface">
              {[
                { id: 'board', label: 'Board Book Tebal' },
                { id: 'wipe', label: 'Wipe-Clean (Tulis-Hapus)' },
                { id: 'komik', label: 'Komik Sains Edukatif' },
                { id: 'ensiklopedia', label: 'Ensiklopedia & Jurnal' },
                { id: 'bundling', label: 'Paket Bundling' }
              ].map(fmt => (
                <label key={fmt.id} className="flex items-center gap-2 cursor-pointer hover:text-light-primary">
                  <input
                    type="checkbox"
                    checked={selectedFormats.includes(fmt.id)}
                    onChange={() => toggleFormat(fmt.id)}
                    className="rounded text-light-primary focus:ring-light-primary"
                  />
                  <span>{fmt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface font-semibold">Rentang Harga</span>
              <span className="font-mono text-mono-sm text-light-primary font-bold">
                Maks {formatRupiah(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min="100000"
              max="500000"
              step="25000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-light-primary cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-light-on-surface-variant font-mono">
              <span>Rp 100rb</span>
              <span>Rp 500rb</span>
            </div>
          </div>
        </aside>

        {/* Product Grid List */}
        <section className="lg:col-span-9 flex flex-col gap-gutter-lg">
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-light-primary border-t-transparent"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-light-surface-container-low rounded-xl border border-dashed border-light-outline-variant">
              <span className="material-symbols-outlined text-5xl text-light-on-surface-variant mb-2">menu_book</span>
              <h3 className="font-title text-title-md text-light-on-surface font-semibold">Tidak Ada Buku yang Cocok</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1 max-w-sm mx-auto">
                Coba sesuaikan filter usia, format, atau ubah kata kunci pencarian Anda.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 px-6 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div id="product-list-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {products.map(product => (
                <BookCard
                  key={product.id}
                  product={product}
                  onLookInside={(prod) => setModalProduct(prod)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Look Inside Modal */}
      <LookInsideModal
        isOpen={!!modalProduct}
        onClose={() => setModalProduct(null)}
        product={modalProduct}
      />
    </main>
  );
}
