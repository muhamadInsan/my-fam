import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProductAPI, fetchAdminProductAPI, fetchMasterDataAPI, updateProductAPI, uploadProductImagesAPI } from '../api/client';
import { formatRupiah } from '../data/products';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { confirmWithSonner } from '../utils/confirmWithSonner';

export default function AdminTambahProdukPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const { token } = useAuth();
  const { showToast } = useCart();
  const [saveBanner, setSaveBanner] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(Boolean(slug));

  const [formData, setFormData] = useState({
    title: 'Petualangan Biota Laut Nusantara',
    productType: 'buku-cerita',
    ageGroup: '4-6',
    format: 'board',
    price: 135000,
    costPrice: 65000,
    stock: 50,
    status: 'Aktif',
    material: 'Board 350gsm Food Grade',
    pages: '28 Halaman',
    dimension: '20 × 20 cm',
    safety: 'Ujung Tumpul (Rounded Corner)',
    description: 'Buku cerita interaktif yang mengajak anak prasekolah menjelajahi keindahan terumbu karang dan satwa laut Indonesia, dilengkapi ilustrasi kaya warna dan stimulasi pertanyaan seru.',
    benefits: 'Melatih konsentrasi anak\nMengenalkan 15 spesies laut Indonesia\nMembangun kosakata sains awal',
    images: [],
    imageUrlDraft: '',
    videoLabel: '',
    videoUrl: '',
  });
  const [uploadingImages, setUploadingImages] = useState(false);
  const [masterOptions, setMasterOptions] = useState([]);
  const [loadingMasterData, setLoadingMasterData] = useState(true);

  useEffect(() => {
    let active = true;
    fetchMasterDataAPI(token)
      .then(options => {
        if (active) setMasterOptions(options);
      })
      .catch(error => {
        if (active) setSaveError(error.message || 'Gagal memuat pilihan master data.');
      })
      .finally(() => {
        if (active) setLoadingMasterData(false);
      });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!slug) {
      setLoadingProduct(false);
      return undefined;
    }

    let active = true;
    setLoadingProduct(true);
    setSaveError('');
    fetchAdminProductAPI(slug, token)
      .then(product => {
        if (!active) return;
        const specs = product.specs || [];
        setFormData({
          title: product.title || '',
          productType: product.product_type || (
            product.format === 'bundling' ? 'paket-bundling'
              : product.format === 'wipe' ? 'buku-aktivitas'
                : ['komik', 'ensiklopedia'].includes(product.format) ? 'buku-pengetahuan'
                  : 'buku-cerita'
          ),
          ageGroup: product.ageGroup || product.age_group || '1-3',
          format: product.format || 'board',
          price: Number(product.price) || 0,
          costPrice: 0,
          stock: Number(product.stock) || 0,
          status: product.status || 'Aktif',
          material: specs.find(item => item.label === 'Material')?.value || '',
          pages: specs.find(item => item.label === 'Halaman')?.value || '',
          dimension: specs.find(item => item.label === 'Ukuran')?.value || '',
          safety: specs.find(item => item.label === 'Keamanan')?.value || '',
          description: product.desc || '',
          benefits: (product.benefits || []).join('\n'),
          images: product.images?.length
            ? product.images
            : product.img && product.img !== '/images/product-default.svg'
              ? [product.img]
              : [],
          imageUrlDraft: '',
          videoLabel: product.videoLabel || product.video_label || '',
          videoUrl: product.videoUrl || product.video_url || '',
        });
      })
      .catch(err => {
        if (active) setSaveError(err.message || 'Gagal memuat data produk.');
      })
      .finally(() => {
        if (active) setLoadingProduct(false);
      });

    return () => { active = false; };
  }, [slug, token]);

  const addImageUrl = () => {
    const url = formData.imageUrlDraft.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
    } catch {
      showToast('URL gambar harus menggunakan alamat http atau https yang valid.', 'error');
      return;
    }
    if (formData.images.length >= 5) {
      showToast('Maksimal 5 gambar untuk setiap produk.', 'error');
      return;
    }
    setFormData(current => ({
      ...current,
      images: [...current.images, url],
      imageUrlDraft: '',
    }));
  };

  const handleImageFiles = async event => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (formData.images.length + files.length > 5) {
      showToast('Jumlah gambar produk tidak boleh lebih dari 5.', 'error');
      return;
    }
    const maxBytes = 5 * 1024 * 1024;
    const invalidFile = files.find(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type));
    if (invalidFile) {
      showToast('Pilih gambar berformat JPEG, PNG, atau WebP.', 'error');
      return;
    }
    const oversizedFile = files.find(file => file.size > maxBytes);
    if (oversizedFile) {
      showToast(`Ukuran ${oversizedFile.name} melebihi batas 5 MB per gambar.`, 'error');
      return;
    }

    setUploadingImages(true);
    try {
      const uploadedImages = await uploadProductImagesAPI(files, token);
      setFormData(current => ({ ...current, images: [...current.images, ...uploadedImages] }));
      showToast(`${uploadedImages.length} gambar berhasil diunggah.`);
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah gambar.', 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSubmit = async (actionType) => {
    const title = formData.title.trim();
    const videoUrl = formData.videoUrl.trim();
    if (!title || !formData.description.trim() || Number(formData.price) <= 0) {
      setSaveError('Judul, deskripsi, dan harga produk wajib diisi dengan benar.');
      return;
    }
    if (uploadingImages) {
      showToast('Tunggu sampai unggahan gambar selesai.', 'error');
      return;
    }
    if (loadingMasterData || !masterOptions.length) {
      setSaveError('Pilihan master data belum tersedia. Muat ulang halaman atau periksa koneksi.');
      return;
    }
    if (videoUrl) {
      try {
        new URL(videoUrl);
      } catch {
        setSaveError('Tautan video harus berupa URL yang valid.');
        return;
      }
    }

    const actionLabel = slug ? 'menyimpan perubahan' : actionType === 'publish' ? 'menerbitkan produk' : 'menyimpan draf';
    const confirmed = await confirmWithSonner({ title: `Yakin ingin ${actionLabel} "${title}"?` });
    if (!confirmed) return;

    setSaveError('');
    setSaveBanner(null);
    setSubmitting(true);
    try {
      const selectedType = masterOptions.find(option =>
        option.category === 'product_type' && option.value === formData.productType
      );
      const selectedAge = masterOptions.find(option =>
        option.category === 'age_group' && option.value === formData.ageGroup
      );
      const selectedFormat = masterOptions.find(option =>
        option.category === 'format' && option.value === formData.format
      );
      if (!selectedType || !selectedAge || !selectedFormat) {
        throw new Error('Jenis produk, target usia, atau format fisik tidak valid. Periksa kembali pilihan master data.');
      }
      const payload = {
        title,
        short_title: title,
        product_type: selectedType.value,
        product_type_label: selectedType.label,
        age_group: formData.ageGroup,
        age_label: selectedAge.label,
        age_full_label: selectedAge.label,
        format: formData.format,
        format_label: selectedFormat.label,
        price: Number(formData.price),
        stock: Number(formData.stock),
        status: slug ? formData.status : actionType === 'publish' ? 'Aktif' : 'Draf',
        desc: formData.description,
        tagline: formData.description.slice(0, 70),
        img: formData.images[0] || '/images/product-default.svg',
        images: formData.images,
        video_label: formData.videoLabel.trim() || null,
        video_url: videoUrl || null,
        benefits: formData.benefits.split('\n').filter(b => b.trim()),
        specs: [
          { label: 'Material', value: formData.material },
          { label: 'Halaman', value: formData.pages },
          { label: 'Ukuran', value: formData.dimension },
          { label: 'Keamanan', value: formData.safety }
        ]
      };

      if (slug) {
        await updateProductAPI(slug, payload, token);
        showToast(`Produk "${title}" berhasil diperbarui.`);
      } else {
        await createProductAPI(payload, token);
        showToast(`Produk "${title}" berhasil ${actionType === 'publish' ? 'dipublikasikan' : 'disimpan sebagai draf'}.`);
      }
      navigate('/admin');
    } catch (err) {
      setSaveError(err.message || 'Gagal menyimpan produk.');
      showToast(err.message || 'Gagal menyimpan produk.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) {
    return <main className="flex-1 px-gutter-md py-20 text-center font-body text-body-md text-light-on-surface-variant">Memuat produk...</main>;
  }

  const choicesFor = (category, selectedValue) => {
    const activeChoices = masterOptions.filter(option => option.category === category && option.is_active);
    const selectedChoice = masterOptions.find(option => option.category === category && option.value === selectedValue);
    return selectedChoice && !activeChoices.some(option => option.value === selectedValue)
      ? [...activeChoices, selectedChoice]
      : activeChoices;
  };

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md">
        <Link to="/admin" className="hover:text-light-primary">CMS Admin</Link>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">{slug ? 'Edit Produk' : 'Tambah Produk Baru'}</span>
      </nav>

      {saveError && (
        <div role="alert" className="mb-gutter-lg rounded-xl border border-light-error bg-light-error-container p-gutter-md font-body text-body-md text-light-on-error-container">
          {saveError}
        </div>
      )}

      {/* Feedback Banner */}
      {saveBanner && (
        <div className="bg-light-primary-container text-light-on-primary-container border border-lemon p-gutter-md rounded-xl mb-gutter-lg flex items-center gap-2 font-label text-sm animate-fadeIn">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Header with Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-lg">
        <div>
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
            {slug ? 'Edit Buku Edukasi' : 'Tambah Buku Edukasi Baru'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Lengkapi informasi produk, gambar, video, spesifikasi fisik, dan harga retail.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          {!slug && <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
            className="min-h-[44px] px-gutter-lg rounded-full border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm hover:bg-light-surface-container-high transition-colors"
          >
            Simpan Draf
          </button>}
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('publish')}
            className="min-h-[44px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-sm flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">{slug ? 'save' : 'publish'}</span>
            {submitting ? 'Menyimpan...' : slug ? 'Simpan Perubahan' : 'Publikasikan ke Katalog'}
          </button>
        </div>
      </div>

      {/* Main Two-Column Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Basic Info & Specs */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface font-semibold">
              Informasi Umum Buku
            </h2>

            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">Judul Lengkap Buku *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Jenis Produk *</label>
                <select
                  required
                  value={formData.productType}
                  disabled={loadingMasterData}
                  onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none disabled:opacity-60"
                >
                  {choicesFor('product_type', formData.productType).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}{!option.is_active ? ' (Nonaktif)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Target Usia *</label>
                <select
                  required
                  value={formData.ageGroup}
                  disabled={loadingMasterData}
                  onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none disabled:opacity-60"
                >
                  {choicesFor('age_group', formData.ageGroup).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}{!option.is_active ? ' (Nonaktif)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">Format Fisik *</label>
              <select
                required
                value={formData.format}
                disabled={loadingMasterData}
                onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none disabled:opacity-60"
              >
                {choicesFor('format', formData.format).map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}{!option.is_active ? ' (Nonaktif)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">Sinopsis &amp; Nilai Edukasi</label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
              ></textarea>
            </div>

            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">Poin Keunggulan (1 baris per poin)</label>
              <textarea
                rows="3"
                value={formData.benefits}
                onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                className="w-full p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none text-xs"
              ></textarea>
            </div>
          </section>

          {/* Specifications Card */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface font-semibold">
              Spesifikasi Standar Fisik (Tactile Quality)
            </h2>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Material Kertas</label>
                <input
                  type="text"
                  value={formData.material}
                  onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Jumlah Halaman</label>
                <input
                  type="text"
                  value={formData.pages}
                  onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Dimensi Buku</label>
                <input
                  type="text"
                  value={formData.dimension}
                  onChange={(e) => setFormData({ ...formData, dimension: e.target.value })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Standar Keamanan Anak</label>
                <input
                  type="text"
                  value={formData.safety}
                  onChange={(e) => setFormData({ ...formData, safety: e.target.value })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-sm"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Product Media & Pricing */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface font-semibold">
              Gambar &amp; Video Produk
            </h2>

            <div>
              <span className="font-label text-label-sm text-light-on-surface block mb-1">Pratinjau Gambar ({formData.images.length}/5)</span>
              <div className="rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant aspect-[4/3] mb-3">
                <img
                  src={formData.images[0] || '/images/product-default.svg'}
                  alt="Pratinjau produk"
                  className="h-full w-full object-cover"
                />
              </div>

              {formData.images.length > 0 && (
                <div className="mb-3 grid grid-cols-3 gap-2">
                  {formData.images.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden rounded-lg border border-light-outline-variant">
                      <img src={image} alt={`Gambar produk ${index + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        aria-label={`Hapus gambar ${index + 1}`}
                        onClick={() => setFormData(current => ({ ...current, images: current.images.filter((_, imageIndex) => imageIndex !== index) }))}
                        className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-light-surface/90 text-light-error shadow"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label htmlFor="product-image-url" className="font-label text-label-sm text-light-on-surface block mb-1">Tambahkan URL Gambar</label>
              <div className="flex gap-2">
                <input
                  id="product-image-url"
                  type="url"
                  value={formData.imageUrlDraft}
                  onChange={event => setFormData(current => ({ ...current, imageUrlDraft: event.target.value }))}
                  placeholder="https://contoh.com/gambar-buku.jpg"
                  disabled={formData.images.length >= 5 || uploadingImages}
                  className="min-h-[40px] min-w-0 flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 text-sm font-body"
                />
                <button
                  type="button"
                  onClick={addImageUrl}
                  disabled={formData.images.length >= 5 || uploadingImages}
                  className="rounded-md border border-light-outline-variant px-3 font-label text-label-sm disabled:opacity-50"
                >
                  Tambah URL
                </button>
              </div>
              <label htmlFor="product-image-upload" className="mt-3 block font-label text-label-sm text-light-on-surface">
                Upload gambar dari perangkat
              </label>
              <input
                id="product-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={formData.images.length >= 5 || uploadingImages}
                onChange={handleImageFiles}
                className="mt-1 block w-full text-sm file:mr-3 file:min-h-[38px] file:rounded-full file:border-0 file:bg-light-secondary-container file:px-4 file:font-label file:text-label-sm file:text-light-on-secondary-container disabled:opacity-50"
              />
              <p className="mt-1 font-body text-xs text-light-on-surface-variant">
                Maksimal 5 gambar, masing-masing 5 MB. Gambar di atas 3 MB dikompres otomatis.
              </p>
              {uploadingImages && <p role="status" className="font-label text-label-sm text-light-primary">Mengunggah dan mengompres gambar...</p>}
            </div>

            <div>
              <label htmlFor="product-video-label" className="font-label text-label-sm text-light-on-surface block mb-1">Judul Video (opsional)</label>
              <input
                id="product-video-label"
                type="text"
                value={formData.videoLabel}
                onChange={(e) => setFormData({ ...formData, videoLabel: e.target.value })}
                placeholder="Contoh: Intip isi buku"
                className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
              />
            </div>

            <div>
              <label htmlFor="product-video-url" className="font-label text-label-sm text-light-on-surface block mb-1">Link Video Produk (opsional)</label>
              <input
                id="product-video-url"
                type="url"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="https://..."
                className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
              />
            </div>
          </section>

          {/* Pricing & Stock Card */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface font-semibold">
              Harga &amp; Inventori
            </h2>

            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">Harga Jual Konsumen (Rp) *</label>
              <input
                type="number"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-title-md font-semibold text-light-primary focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Biaya Produksi HPP (Rp)</label>
                <input
                  type="number"
                  value={formData.costPrice}
                  onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-sm"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Stok Awal Fisik</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-sm"
                />
              </div>
            </div>

            <div className="bg-light-surface-container-low p-gutter-sm rounded-xl text-xs text-light-on-surface-variant flex justify-between">
              <span>Estimasi Margin Kotor:</span>
              <strong className="text-light-primary">
                {formatRupiah(formData.price - formData.costPrice)} ({Math.round(((formData.price - formData.costPrice) / formData.price) * 100)}%)
              </strong>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
