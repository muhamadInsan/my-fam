import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  createMasterDataOptionAPI,
  deleteMasterDataOptionAPI,
  fetchMasterDataAPI,
  updateMasterDataOptionAPI,
} from '../api/client';
import { useAuth } from '../context/AuthContext';
import { confirmWithSonner } from '../utils/confirmWithSonner';

const CATEGORIES = [
  { id: 'product_type', label: 'Jenis Produk', help: 'Kategori produk yang tampil di kartu dan detail produk.' },
  { id: 'age_group', label: 'Target Usia', help: 'Pilihan usia yang digunakan saat mengisi produk.' },
  { id: 'format', label: 'Format Fisik', help: 'Bentuk fisik atau kemasan produk.' },
];

export default function AdminMasterDataPage() {
  const { token } = useAuth();
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [options, setOptions] = useState([]);
  const [newLabel, setNewLabel] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const currentCategory = CATEGORIES.find(item => item.id === category);
  const categoryOptions = useMemo(
    () => options.filter(option => option.category === category),
    [options, category]
  );

  const loadOptions = async () => {
    setLoading(true);
    setError('');
    try {
      setOptions(await fetchMasterDataAPI(token));
    } catch (loadError) {
      setError(loadError.message || 'Gagal memuat master data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOptions();
  }, [token]);

  const handleCreate = async event => {
    event.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    setSaving(true);
    setError('');
    try {
      const option = await createMasterDataOptionAPI({ category, label }, token);
      setOptions(current => [...current, option]);
      setNewLabel('');
      toast.success(`${currentCategory.label} berhasil ditambahkan.`);
    } catch (saveError) {
      setError(saveError.message || 'Gagal menambahkan pilihan.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (option, changes) => {
    setSaving(true);
    setError('');
    try {
      const updated = await updateMasterDataOptionAPI(option.id, changes, token);
      setOptions(current => current.map(item => item.id === updated.id ? updated : item));
      setEditingId(null);
      toast.success('Pilihan master data berhasil diperbarui.');
    } catch (saveError) {
      setError(saveError.message || 'Gagal memperbarui pilihan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async option => {
    const confirmed = await confirmWithSonner({
      title: `Hapus pilihan "${option.label}"?`,
      description: 'Pilihan yang sudah dipakai produk tidak dapat dihapus. Nonaktifkan pilihan tersebut agar tidak muncul untuk produk baru.',
      confirmLabel: 'Hapus pilihan',
      destructive: true,
    });
    if (!confirmed) return;

    setSaving(true);
    setError('');
    try {
      await deleteMasterDataOptionAPI(option.id, token);
      setOptions(current => current.filter(item => item.id !== option.id));
      toast.success('Pilihan master data berhasil dihapus.');
    } catch (deleteError) {
      setError(deleteError.message || 'Gagal menghapus pilihan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1100px] px-gutter-md py-gutter-xl md:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
        <Link to="/admin" className="hover:text-light-primary">CMS Admin</Link>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">Master Data</span>
      </nav>

      <header className="mb-gutter-lg border-b border-light-outline-variant pb-gutter-lg">
        <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">
          Master Data Produk
        </h1>
        <p className="mt-1 max-w-3xl font-body text-body-md text-light-on-surface-variant">
          Kelola pilihan dropdown jenis produk, target usia, dan format fisik yang tersedia saat menambah atau mengedit produk.
        </p>
      </header>

      <div className="mb-gutter-md flex flex-wrap gap-gutter-sm" role="tablist" aria-label="Kelompok master data">
        {CATEGORIES.map(item => (
          <button
            key={item.id}
            id={`tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={category === item.id}
            aria-controls="master-data-panel"
            onClick={() => {
              setCategory(item.id);
              setEditingId(null);
            }}
            className={`min-h-[44px] rounded-full px-gutter-md font-label text-label-sm transition-colors ${
              category === item.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section
        id="master-data-panel"
        role="tabpanel"
        aria-labelledby={`tab-${category}`}
        className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm"
      >
        <div className="mb-gutter-md">
          <h2 className="font-title text-title-md font-semibold text-light-on-surface">{currentCategory.label}</h2>
          <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">{currentCategory.help}</p>
        </div>

        {error && (
          <div role="alert" className="mb-gutter-md rounded-lg border border-light-error bg-light-error-container p-gutter-md font-body text-body-sm text-light-on-error-container">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="mb-gutter-lg flex flex-col gap-gutter-sm sm:flex-row">
          <label htmlFor="new-master-data-label" className="sr-only">Nama pilihan baru</label>
          <input
            id="new-master-data-label"
            type="text"
            required
            maxLength={100}
            value={newLabel}
            onChange={event => setNewLabel(event.target.value)}
            placeholder={`Tambah ${currentCategory.label.toLowerCase()} baru`}
            className="min-h-[44px] min-w-0 flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md focus:border-light-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full bg-light-primary px-gutter-lg font-label text-label-sm text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            Tambah Pilihan
          </button>
        </form>

        {loading ? (
          <p className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">Memuat master data...</p>
        ) : categoryOptions.length === 0 ? (
          <p className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">Belum ada pilihan untuk kelompok ini.</p>
        ) : (
          <div className="divide-y divide-light-outline-variant">
            {categoryOptions.map(option => (
              <div key={option.id} className="flex flex-col gap-gutter-sm py-gutter-md sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  {editingId === option.id ? (
                    <label className="sr-only" htmlFor={`edit-option-${option.id}`}>Ubah nama {option.label}</label>
                  ) : null}
                  {editingId === option.id ? (
                    <input
                      id={`edit-option-${option.id}`}
                      type="text"
                      maxLength={100}
                      value={editingLabel}
                      onChange={event => setEditingLabel(event.target.value)}
                      className="min-h-[40px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm focus:border-light-primary focus:outline-none"
                    />
                  ) : (
                    <>
                      <p className={`font-label text-label-md font-semibold ${option.is_active ? 'text-light-on-surface' : 'text-light-on-surface-variant'}`}>
                        {option.label}
                        {!option.is_active && <span className="ml-2 font-normal">(Nonaktif)</span>}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-light-on-surface-variant">{option.value}</p>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {editingId === option.id ? (
                    <>
                      <button
                        type="button"
                        disabled={saving || !editingLabel.trim()}
                        onClick={() => handleUpdate(option, { label: editingLabel.trim() })}
                        className="min-h-[36px] rounded-full bg-light-primary px-3 font-label text-xs text-light-on-primary disabled:opacity-50"
                      >
                        Simpan Nama
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[36px] rounded-full border border-light-outline-variant px-3 font-label text-xs text-light-on-surface"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => {
                          setEditingId(option.id);
                          setEditingLabel(option.label);
                        }}
                        className="min-h-[36px] rounded-full border border-light-outline-variant px-3 font-label text-xs text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
                      >
                        Ubah Nama
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleUpdate(option, { is_active: !option.is_active })}
                        className="min-h-[36px] rounded-full border border-light-outline-variant px-3 font-label text-xs text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
                      >
                        {option.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDelete(option)}
                        className="min-h-[36px] rounded-full border border-light-error/40 px-3 font-label text-xs text-light-error hover:bg-light-error-container disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
