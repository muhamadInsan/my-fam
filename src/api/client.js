import { PRODUCTS, VOUCHERS, TESTIMONIALS, FAQS } from '../data/products';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// --- Products API ---
export async function fetchProducts(params = {}) {
  try {
    const query = new URLSearchParams();
    if (params.age && params.age !== 'all') query.set('age', params.age);
    if (params.format) query.set('format', params.format);
    if (params.q) query.set('q', params.q);
    if (params.min_price) query.set('min_price', params.min_price);
    if (params.max_price) query.set('max_price', params.max_price);
    if (params.sort) query.set('sort', params.sort);

    const res = await fetch(`${API_BASE_URL}/products?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch from backend');
    return await res.json();
  } catch (err) {
    console.warn('[API Client] Backend unreachable, using fallback products:', err.message);
    let list = [...PRODUCTS];
    if (params.age && params.age !== 'all') {
      list = list.filter(p => p.ageGroup === params.age || p.ageGroup.includes(params.age));
    }
    if (params.format) {
      list = list.filter(p => p.format === params.format);
    }
    if (params.max_price) {
      list = list.filter(p => p.price <= params.max_price);
    }
    if (params.q) {
      const q = params.q.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    }
    return list;
  }
}

export async function fetchProductBySlug(slug) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${slug}`);
    if (!res.ok) throw new Error('Not found');
    return await res.json();
  } catch (err) {
    return PRODUCTS.find(p => p.slug === slug || p.id === slug) || PRODUCTS[0];
  }
}

async function adminProductRequest(path, token, options = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal mengelola produk.');
  return data;
}

export function fetchAdminProductsAPI(token) {
  return adminProductRequest('/products/admin', token);
}

export function fetchAdminProductAPI(idOrSlug, token) {
  return adminProductRequest(`/products/admin/${encodeURIComponent(idOrSlug)}`, token);
}

export async function uploadProductImagesAPI(files, token) {
  const formData = new FormData();
  files.forEach(file => formData.append('files', file));
  const res = await fetch(`${API_BASE_URL}/products/admin/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal mengunggah gambar produk.');
  return data.images.map(image => image.url);
}

export function createProductAPI(productData, token) {
  return adminProductRequest('/products', token, {
    method: 'POST',
    body: JSON.stringify(productData),
  });
}

export function updateProductAPI(idOrSlug, productData, token) {
  return adminProductRequest(`/products/${encodeURIComponent(idOrSlug)}`, token, {
    method: 'PUT',
    body: JSON.stringify(productData),
  });
}

export function deleteProductAPI(idOrSlug, token) {
  return adminProductRequest(`/products/${encodeURIComponent(idOrSlug)}`, token, {
    method: 'DELETE',
  });
}

async function adminMasterDataRequest(path, token, options = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal mengelola master data.');
  return data;
}

export function fetchMasterDataAPI(token) {
  return adminMasterDataRequest('/master-data/options', token);
}

export function createMasterDataOptionAPI(option, token) {
  return adminMasterDataRequest('/master-data/options', token, {
    method: 'POST',
    body: JSON.stringify(option),
  });
}

export function updateMasterDataOptionAPI(id, changes, token) {
  return adminMasterDataRequest(`/master-data/options/${id}`, token, {
    method: 'PUT',
    body: JSON.stringify(changes),
  });
}

export function deleteMasterDataOptionAPI(id, token) {
  return adminMasterDataRequest(`/master-data/options/${id}`, token, {
    method: 'DELETE',
  });
}

// --- Vouchers API ---
export async function fetchVouchersAPI() {
  try {
    const res = await fetch(`${API_BASE_URL}/vouchers`);
    if (!res.ok) throw new Error('Failed to fetch vouchers');
    return await res.json();
  } catch (err) {
    return VOUCHERS;
  }
}

export async function validateVoucherAPI(code, subtotal) {
  try {
    const res = await fetch(`${API_BASE_URL}/vouchers/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Voucher tidak valid');
    return data;
  } catch (err) {
    const clean = code.trim().toUpperCase();
    if (clean === 'MYFAMHEMAT') {
      return { valid: true, code: 'MYFAMHEMAT', amount: 20000, free_shipping: false, message: 'Voucher MYFAMHEMAT aktif!' };
    } else if (clean === 'BUKUANAK25') {
      return { valid: true, code: 'BUKUANAK25', amount: 25000, free_shipping: false, message: 'Voucher BUKUANAK25 aktif!' };
    }
    throw err;
  }
}

// --- Orders API ---
export async function createOrderAPI(orderPayload, token) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderPayload)
  });
  const data = await res.json();
  if (!res.ok) {
    const detail = Array.isArray(data.detail)
      ? `Data pesanan tidak valid: ${data.detail.map(({ loc, msg }) => {
        const field = loc?.slice(1).join('.') || 'pesanan';
        const labels = {
          customer_name: 'Nama penerima',
          customer_phone: 'Nomor WhatsApp',
          customer_address: 'Alamat',
          city: 'Kota / Kabupaten',
          items: 'Produk di keranjang',
          payment_method: 'Metode pembayaran',
          shipping_destination: 'Wilayah pengiriman',
        };
        const message = msg === 'Field required'
          ? 'wajib diisi'
          : msg.replace('String should have at least ', 'minimal ')
            .replace(' characters', ' karakter')
            .replace('String should have at most ', 'maksimal ')
            .replace('Input should be ', 'harus ');
        return `${labels[field] || field}: ${message}`;
      }).join('; ')}`
      : data.detail || 'Gagal membuat sesi pembayaran.';
    throw new Error(detail);
  }
  return data;
}

export async function fetchMyOrdersAPI(token) {
  const res = await fetch(`${API_BASE_URL}/orders/mine`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal memuat transaksi Anda.');
  return data;
}

export async function fetchOrderPaymentStatusAPI(orderNumber, token) {
  const res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderNumber)}/payment-status`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal memeriksa status pembayaran.');
  return data;
}

export async function fetchPaymentConfigAPI() {
  const res = await fetch(`${API_BASE_URL}/orders/payment-config`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Pembayaran belum dikonfigurasi.');
  return data;
}

// --- Auth API ---
export async function registerAPI(userData) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Pendaftaran gagal');
  return data;
}

export async function loginAPI(identifier, password, mode = 'password') {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password, mode })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Login gagal');
  return data;
}

export async function fetchMeAPI(token) {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE_URL}/auth/me`, { headers });
  if (!res.ok) throw new Error('Gagal mengambil sesi profil');
  return await res.json();
}

export async function updateProfileAPI(userData, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(userData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal memperbarui profil');
  return data;
}

async function adminUsersRequest(path, token, options = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal mengelola akun pengguna.');
  return data;
}

export function fetchAdminUsersAPI(token) {
  return adminUsersRequest('/auth/admin/users', token);
}

export function createAdminUserAPI(userData, token) {
  return adminUsersRequest('/auth/admin/users', token, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export function updateAdminUserAPI(userId, changes, token) {
  return adminUsersRequest(`/auth/admin/users/${userId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  });
}

// --- CMS Content API (Testimoni, FAQ, Media Sosial) ---
export async function fetchTestimonialsAPI() {
  try {
    const res = await fetch(`${API_BASE_URL}/content/testimonials`);
    if (!res.ok) throw new Error('Failed to fetch testimonials');
    return await res.json();
  } catch (err) {
    return TESTIMONIALS;
  }
}

export async function createTestimonialAPI(data) {
  const res = await fetch(`${API_BASE_URL}/content/testimonials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Gagal menambahkan testimoni');
  return await res.json();
}

export async function deleteTestimonialAPI(id) {
  const res = await fetch(`${API_BASE_URL}/content/testimonials/${id}`, {
    method: 'DELETE'
  });
  return res.ok;
}

export async function fetchFAQsAPI() {
  try {
    const res = await fetch(`${API_BASE_URL}/content/faqs`);
    if (!res.ok) throw new Error('Failed to fetch FAQs');
    return await res.json();
  } catch (err) {
    return FAQS.map((f, i) => ({ id: i + 1, question: f.q, answer: f.a, is_active: true }));
  }
}

export async function createFAQAPI(data) {
  const res = await fetch(`${API_BASE_URL}/content/faqs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Gagal menambahkan FAQ');
  return await res.json();
}

export async function deleteFAQAPI(id) {
  const res = await fetch(`${API_BASE_URL}/content/faqs/${id}`, {
    method: 'DELETE'
  });
  return res.ok;
}

export async function fetchSiteSettingsAPI({ fallback = true } = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/content/settings`);
    if (!res.ok) throw new Error('Failed to fetch site settings');
    return await res.json();
  } catch (err) {
    if (!fallback) throw err;
    return {
      announcement_text: "Gratis ongkir seluruh Jawa & subsidi ongkir luar pulau untuk pembelian Paket Bundling · Pembayaran QRIS, E-Wallet, & VA Bank",
      whatsapp_cs: "0812-3456-7890",
      whatsapp_url: "https://wa.me/6281234567890",
      cs_operational_hours: "Senin–Sabtu, 08.00–20.00 WIB",
      instagram_url: "https://instagram.com/myfam.id",
      youtube_url: "https://youtube.com/@myfam_id",
      tiktok_url: "https://tiktok.com/@myfam.id",
      facebook_url: "https://facebook.com/myfam.id"
    };
  }
}

export async function updateSiteSettingsAPI(settingsData, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE_URL}/content/settings`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(settingsData)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Gagal memperbarui pengaturan situs');
  return data;
}
