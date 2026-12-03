import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { fetchSiteSettingsAPI, updateSiteSettingsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getWhatsAppUrl } from '../utils/whatsapp';

export default function AdminWhatsAppSettingsPage() {
  const { token } = useAuth();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSiteSettingsAPI({ fallback: false })
      .then(settings => {
        if (active) setPhone(settings.whatsapp_cs || '');
      })
      .catch(error => {
        console.error('Gagal memuat pengaturan WhatsApp:', error);
        toast.error('Pengaturan WhatsApp gagal dimuat. Coba muat ulang halaman.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!getWhatsAppUrl(phone)) {
      toast.error('Masukkan nomor WhatsApp yang valid, termasuk kode negara.');
      return;
    }

    setSaving(true);
    try {
      const settings = await updateSiteSettingsAPI({ whatsapp_cs: phone.trim() }, token);
      setPhone(settings.whatsapp_cs || '');
      toast.success('Nomor WhatsApp customer service berhasil disimpan.');
    } catch (error) {
      toast.error(error.message || 'Gagal menyimpan nomor WhatsApp.');
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = getWhatsAppUrl(phone);

  return (
    <main className="mx-auto max-w-[960px] px-gutter-md py-gutter-xl md:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
        <Link to="/admin" className="hover:text-light-primary">CMS Admin</Link>
        <span>/</span>
        <Link to="/admin/landing" className="hover:text-light-primary">Konten Landing</Link>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">Pengaturan WhatsApp</span>
      </nav>

      <header className="mb-gutter-lg border-b border-light-outline-variant pb-gutter-lg">
        <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">
          Pengaturan WhatsApp
        </h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
          Nomor ini digunakan oleh tombol WhatsApp mengambang dan tombol tanya admin di detail produk.
        </p>
      </header>

      <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        {loading ? (
          <div className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            Memuat pengaturan WhatsApp...
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex max-w-xl flex-col gap-gutter-md">
            <div>
              <label htmlFor="whatsapp-phone" className="mb-1 block font-label text-label-sm text-light-on-surface">
                Nomor WhatsApp Customer Service
              </label>
              <input
                id="whatsapp-phone"
                type="tel"
                required
                value={phone}
                onChange={event => setPhone(event.target.value)}
                placeholder="0812-3456-7890 atau +62812-3456-7890"
                autoComplete="tel"
                className="min-h-[48px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
                Gunakan nomor aktif yang terdaftar di WhatsApp. Nomor lokal Indonesia seperti 08... otomatis memakai kode negara +62.
              </p>
            </div>

            {previewUrl && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start font-label text-label-sm text-light-primary hover:underline"
              >
                Uji nomor WhatsApp yang dimasukkan
              </a>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-full bg-light-primary px-gutter-lg font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container hover:text-light-on-primary-container disabled:cursor-wait disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">save</span>
              {saving ? 'Menyimpan...' : 'Simpan Nomor WhatsApp'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
