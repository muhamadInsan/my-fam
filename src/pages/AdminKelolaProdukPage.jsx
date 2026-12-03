import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../data/products';
import { deleteProductAPI, fetchAdminProductsAPI, updateProductAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { confirmWithSonner } from '../utils/confirmWithSonner';
import { getProductTypeLabel } from '../utils/productLabels';

const PAGE_SIZE = 10;

export default function AdminKelolaProdukPage() {
  const { token } = useAuth();
  const { showToast } = useCart();
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [ageFilter, setAgeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [savingIds, setSavingIds] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchAdminProductsAPI(token)
      .then(data => {
        if (active) setProductList(data);
      })
      .catch(err => {
        if (active) setError(err.message || 'Gagal memuat daftar produk.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  const filteredProducts = useMemo(() => productList.filter(product => {
    const age = product.ageGroup || product.age_group || '';
    const ageMatch = ageFilter === 'all' || age.includes(ageFilter);
    const query = searchFilter.trim().toLowerCase();
    const searchMatch = !query || [product.title, product.slug, product.id]
      .some(value => value?.toLowerCase().includes(query));
    return ageMatch && searchMatch;
  }), [productList, ageFilter, searchFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const updateProduct = async (product, changes, message) => {
    setError('');
    setSavingIds(ids => [...ids, product.id]);
    try {
      const updated = await updateProductAPI(product.id, changes, token);
      setProductList(items => items.map(item => item.id === updated.id ? updated : item));
      showToast(message);
    } catch (err) {
      setError(err.message || 'Gagal memperbarui produk.');
      showToast(err.message || 'Gagal memperbarui produk.', 'error');
    } finally {
      setSavingIds(ids => ids.filter(id => id !== product.id));
    }
  };

  const handleToggleStatus = async product => {
    const nextStatus = product.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    const action = nextStatus === 'Aktif' ? 'mengaktifkan' : 'menonaktifkan';
    const confirmed = await confirmWithSonner({
      title: `Yakin ingin ${action} produk "${product.title}"?`,
      confirmLabel: nextStatus === 'Aktif' ? 'Aktifkan' : 'Nonaktifkan',
    });
    if (!confirmed) return;
    updateProduct(
      product,
      { status: nextStatus },
      `Produk "${product.title}" berhasil ${nextStatus === 'Aktif' ? 'diaktifkan' : 'dinonaktifkan'}.`
    );
  };

  const handleDeleteProduct = async product => {
    const confirmed = await confirmWithSonner({
      title: `Hapus produk "${product.title}" secara permanen?`,
      description: 'Tindakan ini tidak dapat dibatalkan.',
      confirmLabel: 'Hapus produk',
      destructive: true,
    });
    if (!confirmed) return;
    setError('');
    setSavingIds(ids => [...ids, product.id]);
    try {
      await deleteProductAPI(product.id, token);
      setProductList(items => items.filter(item => item.id !== product.id));
      showToast(`Produk "${product.title}" berhasil dihapus.`);
    } catch (err) {
      setError(err.message || 'Gagal menghapus produk.');
      showToast(err.message || 'Gagal menghapus produk.', 'error');
    } finally {
      setSavingIds(ids => ids.filter(id => id !== product.id));
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] px-gutter-md py-gutter-xl md:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
        <Link to="/" className="hover:text-light-primary">Beranda</Link>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">CMS Admin — Kelola Inventori Produk</span>
      </nav>

      <div className="mb-gutter-lg flex flex-col justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg sm:flex-row sm:items-center">
        <div>
          <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">
            Katalog &amp; Inventori Buku
          </h1>
          <p className="mt-0.5 font-body text-body-md text-light-on-surface-variant">
            Kelola informasi, stok, dan status publikasi produk My Fam.
          </p>
        </div>
        <Link
          to="/admin/tambah"
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-light-primary px-gutter-lg font-label text-label-sm text-light-on-primary shadow-sm transition-colors hover:bg-light-primary-container hover:text-light-on-primary-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          Tambah Produk Baru
        </Link>
      </div>

      <div className="mb-gutter-lg flex flex-col items-center justify-between gap-gutter-md md:flex-row">
        <label className="relative block w-full md:w-80">
          <span className="material-symbols-outlined absolute left-3 top-2.5 text-[20px] text-light-on-surface-variant" aria-hidden="true">search</span>
          <input
            type="search"
            value={searchFilter}
            onChange={event => { setSearchFilter(event.target.value); setPage(1); }}
            placeholder="Cari judul atau SKU..."
            className="min-h-[44px] w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-4 font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </label>

        <div className="flex w-full items-center gap-1.5 overflow-x-auto md:w-auto">
          {[
            { id: 'all', label: 'Semua Usia' },
            { id: '1-3', label: '1–3 Thn' },
            { id: '4-6', label: '4–6 Thn' },
            { id: '7-9', label: '7–9 Thn' },
            { id: '10-12', label: '10–12 Thn' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setAgeFilter(tab.id); setPage(1); }}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-label text-label-sm transition-colors ${
                ageFilter === tab.id
                  ? 'bg-light-primary font-semibold text-light-on-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-gutter-md rounded-lg border border-light-error bg-light-error-container p-gutter-md font-body text-body-md text-light-on-error-container">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-light-primary border-t-transparent" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center font-body text-body-md text-light-on-surface-variant">
            {productList.length ? 'Tidak ada produk yang cocok dengan filter.' : 'Belum ada produk.'}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface">
                    <th className="px-gutter-md py-gutter-md">Buku &amp; Format</th>
                    <th className="px-gutter-md py-gutter-md">Usia Target</th>
                    <th className="px-gutter-md py-gutter-md">Harga Retail</th>
                    <th className="px-gutter-md py-gutter-md">Stok Fisik</th>
                    <th className="px-gutter-md py-gutter-md">Status</th>
                    <th className="px-gutter-md py-gutter-md text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-sm text-light-on-surface">
                  {paginatedProducts.map(product => {
                    const ageLabel = product.ageLabel || product.age_label || `Usia ${product.ageGroup || product.age_group} Thn`;
                    const formatLabel = product.formatLabel || product.format_label || 'Buku';
                    const saving = savingIds.includes(product.id);
                    return (
                      <tr key={product.id} className="transition-colors hover:bg-light-surface-container-low/40">
                        <td className="px-gutter-md py-gutter-md">
                          <div className="flex items-center gap-gutter-sm">
                            <img
                              src={product.img}
                              alt={product.title}
                              className="h-12 w-12 shrink-0 rounded-lg border border-light-outline-variant bg-light-surface-container-low object-cover"
                            />
                            <div>
                              <Link to={`/produk/${product.slug}`} className="line-clamp-1 block font-title text-title-sm font-semibold hover:text-light-primary">
                                {product.title}
                              </Link>
                              <span className="block font-label text-xs text-light-primary">{getProductTypeLabel(product)}</span>
                              <span className="font-label text-xs text-light-on-surface-variant">{formatLabel}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-md">
                          <span className="rounded-full bg-light-secondary-container px-2.5 py-1 font-label text-xs text-light-on-secondary-container">
                            {ageLabel}
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono font-semibold tabular-nums text-light-primary">
                          {formatRupiah(product.price)}
                        </td>
                        <td className="px-gutter-md py-gutter-md">
                          <span className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                            product.stock < 20 ? 'bg-sunshine-container text-on-sunshine-container' : 'bg-light-surface-container-high'
                          }`}>
                            {product.stock} eks
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-md">
                          <span className={`rounded-full px-2.5 py-0.5 font-label text-xs font-semibold ${
                            product.status === 'Aktif'
                              ? 'bg-light-primary-container text-light-on-primary-container'
                              : 'bg-light-surface-container-high text-light-on-surface-variant'
                          }`}>
                            {product.status || 'Aktif'}
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-md text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              to={`/admin/edit/${encodeURIComponent(product.slug)}`}
                              aria-label={`Edit ${product.title}`}
                              title="Edit Produk"
                              className="rounded-full p-1.5 text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-primary"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                            </Link>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleToggleStatus(product)}
                              title={product.status === 'Aktif' ? 'Nonaktifkan Produk' : 'Aktifkan Produk'}
                              aria-label={`${product.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'} ${product.title}`}
                              className="rounded-full p-1.5 text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-primary disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                {product.status === 'Aktif' ? 'toggle_on' : 'toggle_off'}
                              </span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleDeleteProduct(product)}
                              title="Hapus Produk"
                              aria-label={`Hapus ${product.title}`}
                              className="rounded-full p-1.5 text-light-error hover:bg-light-error-container/40 disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-gutter-sm border-t border-light-outline-variant px-gutter-md py-gutter-sm sm:flex-row">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredProducts.length)} dari {filteredProducts.length} produk
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="min-h-[38px] rounded-full border border-light-outline-variant px-4 font-label text-label-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <span aria-live="polite" className="min-w-[72px] text-center font-label text-label-sm text-light-on-surface-variant">
                  {currentPage} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage(currentPage + 1)}
                  className="min-h-[38px] rounded-full border border-light-outline-variant px-4 font-label text-label-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
