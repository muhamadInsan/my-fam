import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function AdminProfilePage() {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      password: '',
    });
  }, [user]);

  const handleSubmit = async event => {
    event.preventDefault();
    if (formData.password && formData.password.length < 6) {
      toast.error('Kata sandi baru minimal 6 karakter.');
      return;
    }

    setSaving(true);
    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || null,
    };
    if (formData.password) payload.password = formData.password;

    const result = await updateProfile(payload);
    setSaving(false);
    if (!result.success) {
      toast.error(result.error || 'Gagal memperbarui profil.');
      return;
    }
    setFormData(current => ({ ...current, password: '' }));
    toast.success('Profil admin berhasil diperbarui.');
  };

  return (
    <main className="mx-auto w-full max-w-[960px] px-gutter-md py-gutter-xl md:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
        <Link to="/admin" className="hover:text-light-primary">CMS Admin</Link>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">Profil</span>
      </nav>
      <header className="mb-gutter-lg border-b border-light-outline-variant pb-gutter-lg">
        <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">Profil Admin</h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant">Perbarui informasi akun dan kata sandi admin.</p>
      </header>

      <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm">
        <div className="flex flex-col gap-gutter-md">
          <label className="font-label text-label-sm text-light-on-surface">
            Nama
            <input
              required
              value={formData.name}
              onChange={event => setFormData(current => ({ ...current, name: event.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md"
            />
          </label>
          <label className="font-label text-label-sm text-light-on-surface">
            Nomor WhatsApp
            <input
              required
              value={formData.phone}
              onChange={event => setFormData(current => ({ ...current, phone: event.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md"
            />
          </label>
          <label className="font-label text-label-sm text-light-on-surface">
            Email
            <input
              type="email"
              value={formData.email}
              onChange={event => setFormData(current => ({ ...current, email: event.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md"
            />
          </label>
          <label className="font-label text-label-sm text-light-on-surface">
            Kata sandi baru (opsional)
            <input
              type="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={event => setFormData(current => ({ ...current, password: event.target.value }))}
              className="mt-1 min-h-[44px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md font-body text-body-md"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="mt-2 min-h-[44px] self-start rounded-full bg-light-primary px-gutter-lg font-label text-label-sm text-light-on-primary disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </main>
  );
}
