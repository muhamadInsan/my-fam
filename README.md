# My Fam 2.0 — Fullstack Architecture (FastAPI + PostgreSQL 19 + React JS + Docker)

Platform e-commerce buku edukasi anak Indonesia (usia 1–12 tahun) dengan arsitektur modern, ringan (*lite*), aman, dan terintegrasi penuh antara **FastAPI Backend**, **PostgreSQL 19 Database**, dan **React JS Frontend** di dalam container **Docker**.

---

## 🛠️ Tech Stack & Spesifikasi Versi

| Lapisan | Teknologi | Versi / Rilis | Catatan |
|---|---|---|---|
| **Backend** | **FastAPI** | **`0.165.0`** (2026-11-18) | Asynchronous REST API, Pydantic v2 schemas, SQLAlchemy ORM |
| **Database** | **PostgreSQL** | **`19`** (`postgres:19-alpine`) | Relasional ACID, volume persistensi data `pgdata` |
| **Frontend** | **React JS + Vite** | React 18 / Vite 6 | Tactile Editorial Design System, Tailwind CSS v3, React Router |
| **Orchestrasi** | **Docker & Compose** | Multi-Container | `db` (Postgres 19), `backend` (FastAPI), `frontend` (Nginx SPA proxy) |
| **Media Aset** | **Unsplash Free** | `images.unsplash.com` | Gambar resolusi tinggi buku edukasi anak bebas royalti |

---

## 🏗️ Arsitektur Integrasi & Port Mapping

```
[Browser Klien]
       │
       ▼ (Port 8080)
┌────────────────────────────────────────────────────────┐
│ Frontend Container (Nginx Alpine ~22MB)                │
│ - Melayani SPA React (HTML, CSS, JS terkompresi)       │
│ - Reverse Proxy `/api/` ──────────────┐                │
└───────────────────────────────────────┼────────────────┘
                                        ▼ (Port 8000 internal)
┌────────────────────────────────────────────────────────┐
│ Backend Container (FastAPI 0.165.0)                    │
│ - Endpoints: `/api/products`, `/api/vouchers`, dll.    │
│ - Auto-seeding database pada startup                   │
└───────────────────────────────────────┬────────────────┘
                                        ▼ (Port 5432 internal)
┌────────────────────────────────────────────────────────┐
│ Database Container (PostgreSQL 19 Alpine)              │
│ - User: myfam, DB: myfam_db, Volume: pgdata            │
└────────────────────────────────────────────────────────┘
```

---

## 📚 Dummy Data Produk (Unsplash Free Assets)

Tersedia 8 produk buku edukasi anak yang otomatis di-seed ke PostgreSQL saat backend pertama kali dijalankan:

1. **Pertama Mengenal Hewan Nusantara** (Usia 1–3 Thn · *Board Book*) — `Rp 125.000`
   - *Aset:* `https://images.unsplash.com/photo-1544717305-2782549b5136`
2. **Seri Pintar Menulis & Berhitung** (Usia 4–6 Thn · *Wipe-Clean*) — `Rp 145.000`
   - *Aset:* `https://images.unsplash.com/photo-1503676260728-1c00da094a0b`
3. **Petualangan Bumi & Antariksa** (Usia 7–9 Thn · *Komik Sains*) — `Rp 138.000`
   - *Aset:* `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe`
4. **Jurnal Eksplorasi & Logika Praremaja** (Usia 10–12 Thn · *Ensiklopedia*) — `Rp 165.000`
   - *Aset:* `https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8`
5. **Paket Tumbuh Cerdas** (Usia 1–6 Thn · *Paket Bundling Kado*) — `Rp 445.000`
   - *Aset:* `https://images.unsplash.com/photo-1512820790803-83ca734da794`
6. **Cerita Emosi Bersama Keluarga** (Usia 4–6 Thn · *Board Book*) — `Rp 135.000`
   - *Aset:* `https://images.unsplash.com/photo-1516627145497-ae6968895b74`
7. **Kumpulan Dongeng Satwa Langka Indonesia** (Usia 4–6 Thn · *Picture Book*) — `Rp 128.000`
   - *Aset:* `https://images.unsplash.com/photo-1532012164546-f432f2e3edd4`
8. **Eksplorasi Matematika Ajaib & Logika** (Usia 7–9 Thn · *Aktivitas Sains*) — `Rp 139.000`
   - *Aset:* `https://images.unsplash.com/photo-1509062522246-3755977927d7`

---

## 🔌 API Endpoints (FastAPI 0.165.0)

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/health` | Status healthcheck server dan koneksi database |
| `GET` | `/api/products` | Mengambil katalog produk dengan filter usia, format, harga, kata kunci, dan sort |
| `GET` | `/api/products/{id_or_slug}` | Detail buku berdasarkan slug atau id |
| `GET` | `/api/products/admin` | Daftar seluruh produk termasuk draf/nonaktif (khusus admin) |
| `GET` | `/api/master-data/options` | Daftar pilihan dropdown jenis produk, usia, dan format (khusus admin) |
| `POST` | `/api/master-data/options` | Menambahkan pilihan master data (khusus admin) |
| `PUT` | `/api/master-data/options/{id}` | Mengubah label atau status pilihan master data (khusus admin) |
| `DELETE` | `/api/master-data/options/{id}` | Menghapus pilihan yang belum digunakan produk (khusus admin) |
| `POST` | `/api/products/admin/images` | Unggah maksimal 5 gambar produk JPEG/PNG/WebP (khusus admin; masing-masing maksimal 5 MB) |
| `POST` | `/api/products` | Menambahkan buku baru ke inventori (CMS Admin) |
| `PUT` | `/api/products/{id_or_slug}` | Memperbarui informasi buku |
| `DELETE`| `/api/products/{id_or_slug}` | Menghapus buku dari database |
| `GET` | `/api/vouchers` | Daftar voucher promo aktif |
| `POST` | `/api/vouchers/validate` | Validasi kode voucher terhadap subtotal belanja |
| `GET` | `/api/orders/payment-config` | Konfigurasi publik Snap (client key dan mode) |
| `POST` | `/api/orders` | (Bearer login) Menghitung total dari katalog server, mengaitkan order ke pemilik, dan membuat sesi Snap |
| `GET` | `/api/orders/mine` | (Bearer login) Daftar transaksi milik akun aktif, termasuk tagihan pending dan token Snap untuk melanjutkan pembayaran |
| `GET` | `/api/orders/{order_number}/payment-status` | (Bearer login) Status transaksi milik user/admin |
| `POST` | `/api/orders/midtrans/notification` | Webhook Midtrans dengan verifikasi signature dan nominal |
| `GET` | `/api/orders` | Riwayat terbaru seluruh pesanan (khusus admin) |
| `POST` | `/api/auth/login` | Masuk menggunakan nomor/email dan kata sandi |
| `GET` | `/api/auth/admin/users` | Daftar akun pengguna (khusus admin) |
| `POST` | `/api/auth/admin/users` | Membuat akun dengan role `user` atau `admin` (khusus admin) |
| `PATCH` | `/api/auth/admin/users/{id}` | Mengubah role/status akun atau mereset kata sandi (khusus admin) |

Dokumentasi interaktif OpenAPI Swagger dapat diakses di: **`http://localhost:8000/docs`**

Manajemen akun tersedia di **`http://localhost:8080/admin/users`** setelah masuk dengan akun admin. Akun dapat dibuat, diubah rolenya, diaktifkan/dinonaktifkan, dan direset kata sandinya. Admin aktif terakhir dan akun admin yang sedang digunakan tidak dapat dinonaktifkan atau diturunkan rolenya.

Produk dapat dikelola di **`http://localhost:8080/admin`** setelah masuk sebagai admin. Daftar produk menyediakan pencarian, filter usia, pagination, edit, pengaktifan/nonaktifkan cepat, dan hapus dengan konfirmasi Sonner. Menu **Master Data** mengelola pilihan jenis produk, target usia, dan format fisik untuk form produk; pilihan yang digunakan produk tidak dapat dihapus, tetapi dapat dinonaktifkan. Form produk mendukung hingga 5 URL gambar dan unggahan JPEG/PNG/WebP dari perangkat; setiap file maksimal 5 MB dan gambar di atas 3 MB dikompres otomatis. Gambar default digunakan jika gambar tidak disediakan. Unggahan disimpan di volume Docker `product_uploads`. Profil admin dapat diubah melalui menu **Profil** di sidebar.

Landing page menyediakan metadata dasar Open Graph dan structured data `WebSite`; halaman detail produk memperbarui title, description, canonical URL, Open Graph, dan structured data `Product` berdasarkan produk yang dibuka. `public/robots.txt` mengizinkan crawling halaman publik dan mengecualikan rute admin.

Nomor untuk tombol WhatsApp mengambang dan tombol tanya admin di detail produk dapat diubah admin melalui submenu **Pengaturan WhatsApp**.

Keranjang dapat dibuka dan digunakan tanpa masuk; isi keranjang tamu disimpan di sesi tab browser dan tidak dipertahankan setelah sesi berakhir. Login atau pendaftaran baru diperlukan saat melanjutkan pembayaran. Setelah berhasil, pengguna kembali ke checkout dengan isian yang sudah dimasukkan. Pesanan muncul di dashboard akun pada tab **Pesanan Saya**, dipisahkan antara tagihan yang menunggu pembayaran dan riwayat transaksi. Pengguna dapat melanjutkan Snap dari daftar tagihan; status pembayaran diperbarui berdasarkan backend/webhook Midtrans.

Untuk mempertahankan sesi setelah backend dimulai ulang, atur `MYFAM_TOKEN_SECRET` ke nilai rahasia acak minimal 32 karakter di environment deployment. Jika tidak diatur, backend membuat secret sementara dan pengguna perlu masuk kembali setelah backend restart.

Checkout menggunakan Midtrans Snap. Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` pada `.env` dengan kredensial sandbox saat pengujian; `MIDTRANS_IS_PRODUCTION=false` secara default. Server key hanya digunakan backend dan tidak pernah dikirim ke browser. Atur URL notifikasi Midtrans ke `https://<domain-api>/api/orders/midtrans/notification` agar status pesanan diperbarui setelah pembayaran. Untuk pengujian lokal, endpoint webhook harus dapat dijangkau dari Midtrans melalui URL publik sementara. Total, harga produk, ongkir, dan voucher dihitung ulang di backend; status sukses dari browser saja tidak menandai pesanan sudah dibayar.

---

## 🚀 Panduan Menjalankan dengan Docker

### 0. Siapkan Environment
Salin `.env.example` menjadi `.env`, lalu ganti semua nilai contoh dengan nilai milik Anda. Gunakan karakter URL-safe (huruf, angka, tanda hubung, atau garis bawah) untuk `POSTGRES_PASSWORD`. Untuk database yang sudah ada, `POSTGRES_PASSWORD` harus cocok dengan password role PostgreSQL saat ini; mengubah variabel ini saja tidak mengubah password di volume database. `MYFAM_ADMIN_PASSWORD` harus minimal 8 karakter dan hanya digunakan saat membuat admin awal pada database yang belum memiliki pengguna. Isi `MYFAM_TOKEN_SECRET` dengan nilai acak minimal 32 karakter agar sesi tetap berlaku setelah backend dimulai ulang. File `.env` diabaikan oleh Git.

```bash
cp .env.example .env
```

### 1. Jalankan Seluruh Layanan Sekaligus
Pastikan Docker Desktop aktif di komputer Anda:
```bash
docker compose up --build -d
```

### 2. Cek Status Container
```bash
docker compose ps
```
Akan terlihat 3 container aktif:
- `myfam-postgres` (PostgreSQL 19 pada port 5432)
- `myfam-backend` (FastAPI 0.165.0 pada port 8000)
- `myfam-frontend` (React + Nginx pada port 8080)

### 3. Akses Aplikasi
- **Aplikasi Web Utama:** [http://localhost:8080](http://localhost:8080)
- **FastAPI Backend Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **API Healthcheck:** [http://localhost:8080/api/health](http://localhost:8080/api/health)

### 4. Menghentikan Layanan
```bash
docker compose down
```
*(Tambahkan `-v` jika ingin menghapus volume database).*

---

## 💻 Menjalankan Secara Manual (Development Lokal)

### Backend (Terminal 1):
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend (Terminal 2):
```bash
npm install
npm run dev
```
Buka browser pada `http://localhost:3000`. Request ke `/api/*` secara otomatis diarahkan ke `localhost:8000` melalui proxy Vite.
