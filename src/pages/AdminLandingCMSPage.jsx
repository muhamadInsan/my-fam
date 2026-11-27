import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchTestimonialsAPI,
  createTestimonialAPI,
  deleteTestimonialAPI,
  fetchFAQsAPI,
  createFAQAPI,
  deleteFAQAPI,
  fetchSiteSettingsAPI,
  updateSiteSettingsAPI
} from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { confirmWithSonner } from '../utils/confirmWithSonner';

export default function AdminLandingCMSPage() {
  const [activeTab, setActiveTab] = useState('testimoni'); // 'testimoni', 'faq', 'settings'
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [settings, setSettings] = useState({
    announcement_text: '',
    whatsapp_cs: '',
    whatsapp_url: '',
    cs_operational_hours: '',
    instagram_url: '',
    youtube_url: '',
    tiktok_url: '',
    facebook_url: '',
    hero_title: '',
    hero_subtitle: ''
  });

  const [loading, setLoading] = useState(true);
  const [modalTestiOpen, setModalTestiOpen] = useState(false);
  const [modalFaqOpen, setModalFaqOpen] = useState(false);
  const { showToast } = useCart();
  const { token } = useAuth();

  // Testimonial Form State
  const [testiForm, setTestiForm] = useState({
    name: '',
    role: '',
    comment: '',
    rating: 5
  });

  // FAQ Form State
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: ''
  });

  const loadAll = async () => {
    setLoading(true);
    const [t, f, s] = await Promise.all([
      fetchTestimonialsAPI(),
      fetchFAQsAPI(),
      fetchSiteSettingsAPI()
    ]);
    setTestimonials(t);
    setFaqs(f);
    setSettings(s);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Handlers for Testimonials
  const handleCreateTestimonial = async (e) => {
    e.preventDefault();
    if (!testiForm.name || !testiForm.comment) return;
    try {
      const created = await createTestimonialAPI({
        name: testiForm.name,
        role: testiForm.role,
        comment: testiForm.comment,
        rating: Number(testiForm.rating) || 5
      });
      setTestimonials([created, ...testimonials]);
      setModalTestiOpen(false);
      setTestiForm({ name: '', role: '', comment: '', rating: 5 });
      showToast('Testimoni berhasil ditambahkan ke Landing Page!');
    } catch (err) {
      toast.error(err.message || 'Gagal menambahkan testimoni.');
    }
  };

  const handleDeleteTestimonial = async (id) => {
    if (await confirmWithSonner({
      title: 'Hapus ulasan testimoni ini?',
      confirmLabel: 'Hapus',
      destructive: true,
    })) {
      try {
        await deleteTestimonialAPI(id);
        setTestimonials(prev => prev.filter(t => t.id !== id));
        showToast('Testimoni telah dihapus.', 'info');
      } catch (err) {
        toast.error(err.message || 'Gagal menghapus testimoni.');
      }
    }
  };

  // Handlers for FAQ
  const handleCreateFAQ = async (e) => {
    e.preventDefault();
    if (!faqForm.question || !faqForm.answer) return;
    try {
      const created = await createFAQAPI({
        question: faqForm.question,
        answer: faqForm.answer
      });
      setFaqs([created, ...faqs]);
      setModalFaqOpen(false);
      setFaqForm({ question: '', answer: '' });
      showToast('FAQ baru berhasil ditambahkan!');
    } catch (err) {
      toast.error(err.message || 'Gagal menambahkan FAQ.');
    }
  };

  const handleDeleteFAQ = async (id) => {
    if (await confirmWithSonner({
      title: 'Hapus pertanyaan FAQ ini?',
      confirmLabel: 'Hapus',
      destructive: true,
    })) {
      try {
        await deleteFAQAPI(id);
        setFaqs(prev => prev.filter(f => f.id !== id));
        showToast('FAQ telah dihapus.', 'info');
      } catch (err) {
        toast.error(err.message || 'Gagal menghapus FAQ.');
      }
    }
  };

  // Handler for Site Settings & Social Media
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateSiteSettingsAPI(settings, token);
      setSettings(updated);
      showToast('Pengaturan Landing Page & Media Sosial berhasil disimpan!');
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan pengaturan Landing Page.');
    }
  };

  return (
    <main className="flex-1 max-w-[1280px] mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant mb-gutter-md">
        <Link to="/admin" className="hover:text-light-primary">CMS Admin</Link>
        <span>/</span>
        <span className="text-light-on-surface font-semibold">CMS Konten Landing Page</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-lg">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface">
              Pengelolaan Landing Page
            </h1>
            <span className="font-label text-xs bg-light-secondary-container text-light-on-secondary-container px-2.5 py-0.5 rounded-full font-bold">
              CMS Admin
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
            Atur testimoni orang tua, pertanyaan FAQ, tautan media sosial resmi, dan informasi kontak situs.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/admin"
            className="min-h-[44px] px-gutter-lg rounded-full border border-light-outline-variant bg-light-surface font-label text-label-sm hover:bg-light-surface-container-high transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">inventory_2</span>
            Kelola Produk Buku
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-gutter-lg rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-sm flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            Lihat Live Landing Page
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-light-outline-variant pb-gutter-xs mb-gutter-lg">
        {[
          { id: 'testimoni', label: 'Ulasan Testimoni', icon: 'rate_review', count: `${testimonials.length}` },
          { id: 'faq', label: 'Tanya Jawab (FAQ)', icon: 'quiz', count: `${faqs.length}` },
          { id: 'settings', label: 'Media Sosial & Kontak', icon: 'share', count: 'Aktif' }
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
            <span className={`text-[11px] px-2 py-0.5 rounded-full ${
              activeTab === tab.id ? 'bg-light-surface text-light-primary font-bold' : 'bg-light-surface-container-high'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab 1: Testimoni Management */}
      {activeTab === 'testimoni' && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-light-on-surface font-semibold">
              Daftar Ulasan Orang Tua di Landing Page
            </span>
            <button
              type="button"
              onClick={() => setModalTestiOpen(true)}
              className="min-h-[40px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-sm flex items-center gap-1 shadow-sm hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Tambah Testimoni Baru
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {testimonials.map(item => (
              <div key={item.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex text-sunshine">
                      {[...Array(item.rating || 5)].map((_, i) => (
                        <span key={i} className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          star
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTestimonial(item.id)}
                      className="p-1 rounded-full text-light-error hover:bg-light-error-container/30"
                      title="Hapus Testimoni"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface italic leading-relaxed">
                    "{item.comment}"
                  </p>
                </div>

                <div className="pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-title text-title-sm font-semibold text-light-on-surface block">{item.name}</span>
                  <span className="font-body text-xs text-light-on-surface-variant">{item.role}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 2: FAQ Management */}
      {activeTab === 'faq' && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-light-on-surface font-semibold">
              Pertanyaan yang Sering Diajukan (FAQ)
            </span>
            <button
              type="button"
              onClick={() => setModalFaqOpen(true)}
              className="min-h-[40px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-sm flex items-center gap-1 shadow-sm hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Tambah FAQ Baru
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {faqs.map(item => (
              <div key={item.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex items-start justify-between gap-gutter-md shadow-sm">
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                    {item.question}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {item.answer}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteFAQ(item.id)}
                  className="p-1.5 rounded-full text-light-error hover:bg-light-error-container/30 shrink-0"
                  title="Hapus FAQ"
                >
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 3: Media Sosial & Site Settings Form */}
      {activeTab === 'settings' && (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-xl shadow-sm">
          <form onSubmit={handleSaveSettings} className="flex flex-col gap-gutter-lg max-w-2xl">
            <div>
              <h2 className="font-title text-title-lg font-semibold text-light-on-surface">
                Pengaturan Informasi Situs &amp; Media Sosial
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Perubahan kontak WhatsApp akan mengubah tombol telepon mengambang di kanan bawah halaman publik.
              </p>
            </div>

            {/* Announcement Bar Text */}
            <div>
              <label className="font-label text-label-sm text-light-on-surface block mb-1">
                Teks Announcement Promo Bar (Paling Atas)
              </label>
              <input
                type="text"
                value={settings.announcement_text || ''}
                onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </div>

            {/* WhatsApp CS & Operational Hours */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">
                  Nomor WhatsApp Customer Service (untuk tombol mengambang)
                </label>
                <input
                  type="tel"
                  value={settings.whatsapp_cs || ''}
                  onChange={(e) => setSettings({ ...settings, whatsapp_cs: e.target.value })}
                  placeholder="0812-3456-7890 atau +62812-3456-7890"
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                />
                <p className="mt-1 text-xs text-light-on-surface-variant">
                  Simpan nomor aktif dengan kode negara agar pelanggan dapat langsung menghubungi melalui WhatsApp.
                </p>
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">
                  Jam Operasional Layanan
                </label>
                <input
                  type="text"
                  value={settings.cs_operational_hours || ''}
                  onChange={(e) => setSettings({ ...settings, cs_operational_hours: e.target.value })}
                  placeholder="Senin–Sabtu, 08.00–20.00 WIB"
                  className="w-full min-h-[44px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Social Media Links */}
            <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface font-semibold block">
                Tautan Akun Media Sosial Resmi:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="font-label text-xs text-light-on-surface-variant block mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={settings.instagram_url || ''}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                    placeholder="https://instagram.com/myfam.id"
                    className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-xs focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-label text-xs text-light-on-surface-variant block mb-1">TikTok URL</label>
                  <input
                    type="url"
                    value={settings.tiktok_url || ''}
                    onChange={(e) => setSettings({ ...settings, tiktok_url: e.target.value })}
                    placeholder="https://tiktok.com/@myfam.id"
                    className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-xs focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-label text-xs text-light-on-surface-variant block mb-1">YouTube URL</label>
                  <input
                    type="url"
                    value={settings.youtube_url || ''}
                    onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
                    placeholder="https://youtube.com/@myfam_id"
                    className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-xs focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-label text-xs text-light-on-surface-variant block mb-1">Facebook URL</label>
                  <input
                    type="url"
                    value={settings.facebook_url || ''}
                    onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
                    placeholder="https://facebook.com/myfam.id"
                    className="w-full min-h-[40px] px-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-xs focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="self-start min-h-[48px] px-8 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-label text-label-md transition-colors shadow-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">save</span>
              <span>Simpan Perubahan Pengaturan Situs</span>
            </button>
          </form>
        </section>
      )}

      {/* Modal Add Testimonial */}
      {modalTestiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-secondary/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h3 className="font-title text-title-md font-semibold text-light-on-surface">Tambah Testimoni Orang Tua</h3>
              <button type="button" onClick={() => setModalTestiOpen(false)} className="p-1 rounded-full hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTestimonial} className="flex flex-col gap-gutter-sm">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Nama Orang Tua *</label>
                <input
                  type="text"
                  required
                  value={testiForm.name}
                  onChange={(e) => setTestiForm({ ...testiForm, name: e.target.value })}
                  placeholder="Contoh: Bunda Maya"
                  className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Peran &amp; Kota *</label>
                <input
                  type="text"
                  required
                  value={testiForm.role}
                  onChange={(e) => setTestiForm({ ...testiForm, role: e.target.value })}
                  placeholder="Ibu dari Kenzo (3 thn) · Yogyakarta"
                  className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Rating Bintang (1–5)</label>
                <select
                  value={testiForm.rating}
                  onChange={(e) => setTestiForm({ ...testiForm, rating: Number(e.target.value) })}
                  className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                >
                  <option value={5}>⭐️⭐️⭐️⭐️⭐️ (5 Bintang)</option>
                  <option value={4}>⭐️⭐️⭐️⭐️ (4 Bintang)</option>
                  <option value={3}>⭐️⭐️⭐️ (3 Bintang)</option>
                </select>
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Isi Ulasan Testimoni *</label>
                <textarea
                  required
                  rows="3"
                  value={testiForm.comment}
                  onChange={(e) => setTestiForm({ ...testiForm, comment: e.target.value })}
                  placeholder="Tulis ulasan pengalaman membaca bersama anak..."
                  className="w-full p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalTestiOpen(false)}
                  className="px-4 py-2 rounded-full border border-light-outline-variant text-xs font-label"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs hover:bg-light-primary-container hover:text-light-on-primary-container"
                >
                  Simpan Testimoni
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add FAQ */}
      {modalFaqOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-light-secondary/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h3 className="font-title text-title-md font-semibold text-light-on-surface">Tambah Pertanyaan FAQ</h3>
              <button type="button" onClick={() => setModalFaqOpen(false)} className="p-1 rounded-full hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateFAQ} className="flex flex-col gap-gutter-sm">
              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Pertanyaan *</label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  placeholder="Contoh: Berapa lama waktu pengiriman?"
                  className="w-full min-h-[40px] px-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                />
              </div>

              <div>
                <label className="font-label text-label-sm text-light-on-surface block mb-1">Jawaban Penjelasan *</label>
                <textarea
                  required
                  rows="3"
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  placeholder="Tuliskan jawaban yang ramah dan jelas bagi orang tua..."
                  className="w-full p-3 rounded-md border border-light-outline-variant bg-light-surface-container-low text-sm font-body"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalFaqOpen(false)}
                  className="px-4 py-2 rounded-full border border-light-outline-variant text-xs font-label"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-xs hover:bg-light-primary-container hover:text-light-on-primary-container"
                >
                  Simpan FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
