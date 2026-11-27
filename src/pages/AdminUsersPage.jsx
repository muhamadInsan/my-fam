import React, { useEffect, useMemo, useState } from 'react';
import {
  createAdminUserAPI,
  fetchAdminUsersAPI,
  updateAdminUserAPI,
} from '../api/client';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  password: '',
  role: 'user',
};

export default function AdminUsersPage() {
  const { token, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingUserIds, setSavingUserIds] = useState([]);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAdminUsersAPI(token)
      .then(data => {
        if (active) setUsers(data);
      })
      .catch(err => {
        if (active) setError(err.message || 'Gagal memuat daftar pengguna.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter(account =>
      [account.name, account.phone, account.email, account.role]
        .some(value => value?.toLowerCase().includes(query))
    );
  }, [users, search]);

  const updateAccount = async (account, changes, successMessage) => {
    setError('');
    setNotice('');
    setSavingUserIds(ids => [...ids, account.id]);
    try {
      const updated = await updateAdminUserAPI(account.id, changes, token);
      setUsers(items => items.map(item => item.id === updated.id ? updated : item));
      setNotice(successMessage);
      return true;
    } catch (err) {
      setError(err.message || 'Gagal memperbarui akun.');
      return false;
    } finally {
      setSavingUserIds(ids => ids.filter(id => id !== account.id));
    }
  };

  const handleCreate = async event => {
    event.preventDefault();
    setError('');
    setNotice('');
    setCreating(true);
    try {
      const created = await createAdminUserAPI({
        ...form,
        email: form.email.trim() || null,
      }, token);
      setUsers(items => [created, ...items]);
      setForm(EMPTY_FORM);
      setFormOpen(false);
      setNotice('Akun baru berhasil dibuat.');
    } catch (err) {
      setError(err.message || 'Gagal membuat akun.');
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async event => {
    event.preventDefault();
    if (!resetUser) return;
    const updated = await updateAccount(resetUser, { password: newPassword }, 'Kata sandi berhasil direset.');
    if (updated) {
      setResetUser(null);
      setNewPassword('');
    }
  };

  const activeCount = users.filter(account => account.is_active).length;
  const adminCount = users.filter(account => account.is_active && account.role === 'admin').length;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-gutter-md py-gutter-xl md:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant">
        <span>Admin</span>
        <span>/</span>
        <span className="font-semibold text-light-on-surface">Manajemen Pengguna</span>
      </nav>

      <div className="mb-gutter-lg flex flex-col justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg sm:flex-row sm:items-center">
        <div>
          <h1 className="font-headline text-display-lg-mobile text-light-on-surface md:text-headline-lg">
            Manajemen Pengguna
          </h1>
          <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
            Atur akun, status akses, dan role pengguna My Fam.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setError(''); setFormOpen(true); }}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-light-primary px-gutter-lg font-label text-label-sm text-light-on-primary transition-colors hover:bg-light-primary-container hover:text-light-on-primary-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>
          Tambah Pengguna
        </button>
      </div>

      <div className="mb-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        {[
          { label: 'Total Akun', value: users.length, icon: 'group' },
          { label: 'Akun Aktif', value: activeCount, icon: 'check_circle' },
          { label: 'Admin Aktif', value: adminCount, icon: 'admin_panel_settings' },
        ].map(stat => (
          <section key={stat.label} className="flex items-center gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md">
            <span className="material-symbols-outlined rounded-full bg-light-primary-container p-2 text-light-on-primary-container" aria-hidden="true">
              {stat.icon}
            </span>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">{stat.label}</p>
              <p className="font-title text-title-lg text-light-on-surface">{stat.value}</p>
            </div>
          </section>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-gutter-md rounded-lg border border-light-error bg-light-error-container p-gutter-md font-body text-body-md text-light-on-error-container">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="mb-gutter-md rounded-lg border border-light-primary bg-light-primary-container p-gutter-md font-body text-body-md text-light-on-primary-container">
          {notice}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
        <div className="flex flex-col gap-gutter-md border-b border-light-outline-variant p-gutter-md sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-title text-title-md font-semibold text-light-on-surface">Daftar Akun</h2>
          <label className="relative block w-full sm:max-w-xs">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[20px] text-light-on-surface-variant" aria-hidden="true">search</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Cari nama, nomor, email..."
              className="min-h-[40px] w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-4 font-body text-body-sm focus:border-light-primary focus:outline-none"
            />
          </label>
        </div>

        {loading ? (
          <div className="py-16 text-center font-body text-body-md text-light-on-surface-variant">Memuat akun...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center font-body text-body-md text-light-on-surface-variant">
            {users.length ? 'Tidak ada akun yang cocok dengan pencarian.' : 'Belum ada akun pengguna.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant">
                  <th className="px-gutter-md py-gutter-sm">Pengguna</th>
                  <th className="px-gutter-md py-gutter-sm">Role</th>
                  <th className="px-gutter-md py-gutter-sm">Status</th>
                  <th className="px-gutter-md py-gutter-sm">Terdaftar</th>
                  <th className="px-gutter-md py-gutter-sm text-right">Pengaturan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm text-light-on-surface">
                {filteredUsers.map(account => {
                  const saving = savingUserIds.includes(account.id);
                  const isSelf = account.id === currentUser?.id;
                  return (
                    <tr key={account.id} className="align-middle hover:bg-light-surface-container-low/50">
                      <td className="px-gutter-md py-gutter-md">
                        <p className="font-title text-title-md font-semibold">{account.name}</p>
                        <p className="text-light-on-surface-variant">{account.phone}</p>
                        {account.email && <p className="text-xs text-light-on-surface-variant">{account.email}</p>}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <select
                          aria-label={`Role ${account.name}`}
                          value={account.role}
                          disabled={saving || isSelf}
                          onChange={event => updateAccount(account, { role: event.target.value }, 'Role pengguna berhasil diperbarui.')}
                          className="min-h-[38px] rounded-md border border-light-outline-variant bg-light-surface px-2 font-label text-label-sm disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <option value="user">Pengguna</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <span className={`rounded-full px-2.5 py-1 font-label text-label-sm ${
                          account.is_active
                            ? 'bg-light-primary-container text-light-on-primary-container'
                            : 'bg-light-surface-container-high text-light-on-surface-variant'
                        }`}>
                          {account.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-md text-light-on-surface-variant">
                        {account.created_at ? new Date(account.created_at).toLocaleDateString('id-ID') : '—'}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => { setError(''); setResetUser(account); setNewPassword(''); }}
                            className="min-h-[36px] rounded-full border border-light-outline-variant px-3 font-label text-label-sm hover:bg-light-surface-container-low disabled:opacity-50"
                          >
                            Reset Sandi
                          </button>
                          <button
                            type="button"
                            disabled={saving || isSelf}
                            onClick={() => updateAccount(
                              account,
                              { is_active: !account.is_active },
                              account.is_active ? 'Akun berhasil dinonaktifkan.' : 'Akun berhasil diaktifkan.'
                            )}
                            className={`min-h-[36px] rounded-full px-3 font-label text-label-sm disabled:cursor-not-allowed disabled:opacity-50 ${
                              account.is_active
                                ? 'border border-light-error text-light-error hover:bg-light-error-container'
                                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container hover:text-light-on-primary-container'
                            }`}
                          >
                            {account.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-secondary/60 p-gutter-md backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="create-user-title" className="w-full max-w-lg rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-2xl">
            <div className="mb-gutter-md flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 id="create-user-title" className="font-title text-title-md font-semibold">Tambah Pengguna</h2>
              <button type="button" aria-label="Tutup" onClick={() => setFormOpen(false)} className="rounded-full p-1 hover:bg-light-surface-container-low">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>
            <form onSubmit={handleCreate} className="flex flex-col gap-gutter-sm">
              <label className="font-label text-label-sm">
                Nama lengkap
                <input required maxLength={120} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} className="mt-1 min-h-[42px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm" />
              </label>
              <label className="font-label text-label-sm">
                Nomor WhatsApp
                <input required type="tel" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} className="mt-1 min-h-[42px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm" />
              </label>
              <label className="font-label text-label-sm">
                Email (opsional)
                <input type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} className="mt-1 min-h-[42px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm" />
              </label>
              <label className="font-label text-label-sm">
                Kata sandi awal (minimal 8 karakter)
                <input required minLength={8} type="password" autoComplete="new-password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} className="mt-1 min-h-[42px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm" />
              </label>
              <label className="font-label text-label-sm">
                Role
                <select value={form.role} onChange={event => setForm({ ...form, role: event.target.value })} className="mt-1 min-h-[42px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm">
                  <option value="user">Pengguna</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <p className="text-xs text-light-on-surface-variant">Akun yang dinonaktifkan tidak dapat masuk. Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan rolenya.</p>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setFormOpen(false)} className="min-h-[40px] rounded-full border border-light-outline-variant px-4 font-label text-label-sm">Batal</button>
                <button type="submit" disabled={creating} className="min-h-[40px] rounded-full bg-light-primary px-5 font-label text-label-sm text-light-on-primary disabled:opacity-50">{creating ? 'Membuat...' : 'Buat Akun'}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {resetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-secondary/60 p-gutter-md backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="reset-password-title" className="w-full max-w-md rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-2xl">
            <h2 id="reset-password-title" className="mb-gutter-sm font-title text-title-md font-semibold">Reset Kata Sandi</h2>
            <p className="mb-gutter-md font-body text-body-sm text-light-on-surface-variant">Atur kata sandi baru untuk {resetUser.name}.</p>
            <form onSubmit={handleResetPassword} className="flex flex-col gap-gutter-md">
              <input
                autoFocus
                required
                minLength={8}
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                aria-label="Kata sandi baru"
                className="min-h-[44px] w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 font-body text-body-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setResetUser(null)} className="min-h-[40px] rounded-full border border-light-outline-variant px-4 font-label text-label-sm">Batal</button>
                <button type="submit" disabled={savingUserIds.includes(resetUser.id)} className="min-h-[40px] rounded-full bg-light-primary px-5 font-label text-label-sm text-light-on-primary disabled:opacity-50">Simpan Sandi</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
