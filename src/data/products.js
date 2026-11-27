export const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number).replace('Rp', 'Rp ');
};

// High-quality free Unsplash images for children's educational books
export const PRODUCTS = [
  {
    id: 'hewan-nusantara',
    slug: 'hewan-nusantara',
    title: 'Pertama Mengenal Hewan Nusantara',
    shortTitle: 'Hewan Nusantara',
    ageGroup: '1-3',
    ageLabel: 'Usia 1–3 Thn',
    ageFullLabel: 'Usia 1–3 Tahun',
    format: 'board',
    formatLabel: 'Board Book',
    price: 125000,
    originalPrice: 140000,
    rating: 4.9,
    reviewCount: 184,
    badge: 'Terlaris Usia 1–3 Thn',
    subtitle: '1 Buku Board Book (24 hal)',
    tagline: 'Board book tebal tahan gigit untuk kosakata awal balita.',
    desc: 'Ajak Si Kecil berpetualang mengenal orangutan, komodo, gajah Sumatera, hingga burung cenderawasih lewat buku board book tebal yang aman digigit dan tahan sobek.',
    img: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Halaman 1–6: Mengenal Orangutan & Gajah',
    videoTime: '00:12 / 00:45',
    stock: 42,
    status: 'Aktif',
    benefits: [
      'Melatih fokus visual & stimulasi sensorik meraba halaman tebal',
      'Memperkaya kosakata awal bahasa Indonesia & suara hewan',
      'Membangun rutinitas bonding orang tua dan anak bebas layar'
    ],
    specs: [
      { label: 'Material', value: 'Board 350gsm' },
      { label: 'Halaman', value: '24 Halaman' },
      { label: 'Ukuran', value: '18 × 18 cm' },
      { label: 'Keamanan', value: 'Ujung Tumpul' }
    ]
  },
  {
    id: 'pintar-tulis-hapus',
    slug: 'pintar-tulis-hapus',
    title: 'Seri Pintar Menulis & Berhitung (Wipe-Clean)',
    shortTitle: 'Pintar Tulis-Hapus',
    ageGroup: '4-6',
    ageLabel: 'Usia 4–6 Thn',
    ageFullLabel: 'Usia 4–6 Tahun',
    format: 'wipe',
    formatLabel: 'Wipe-Clean',
    price: 145000,
    originalPrice: 160000,
    rating: 4.8,
    reviewCount: 142,
    badge: 'Favorit Prasekolah',
    subtitle: '1 Buku Wipe-Clean + Spidol',
    tagline: 'Aktivitas menulis & berhitung berulang untuk persiapan TK/SD.',
    desc: 'Buku aktivitas tulis-hapus berulang dengan spidol non-toksik untuk melatih motorik halus, koordinasi mata-tangan, dan kesiapan Si Kecil masuk TK atau SD.',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Halaman 1–8: Latihan Garis, Huruf & Angka',
    videoTime: '00:15 / 00:50',
    stock: 28,
    status: 'Aktif',
    benefits: [
      'Dapat ditulis dan dihapus berulang kali tanpa merusak halaman',
      'Melatih pegangan pensil & konsentrasi anak usia prasekolah',
      'Dilengkapi ilustrasi penuh warna yang menyenangkan'
    ],
    specs: [
      { label: 'Material', value: 'Art Carton Laminasi' },
      { label: 'Halaman', value: '32 Halaman' },
      { label: 'Ukuran', value: '21 × 26 cm' },
      { label: 'Keamanan', value: 'Gratis Spidol' }
    ]
  },
  {
    id: 'bumi-antariksa',
    slug: 'bumi-antariksa',
    title: 'Petualangan Bumi & Antariksa',
    shortTitle: 'Bumi & Antariksa',
    ageGroup: '7-9',
    ageLabel: 'Usia 7–9 Thn',
    ageFullLabel: 'Usia 7–9 Tahun',
    format: 'komik',
    formatLabel: 'Komik Sains',
    price: 138000,
    originalPrice: 150000,
    rating: 4.9,
    reviewCount: 96,
    badge: 'Pilihan Anak SD',
    subtitle: '1 Buku Komik Sains (112 hal)',
    tagline: 'Komik edukasi seru tentang tata surya, batuan & cuaca bumi.',
    desc: 'Komik edukasi sains penuh warna dengan dialog ringan dan eksperimen sederhana di rumah untuk menumbuhkan rasa ingin tahu dan logika anak SD.',
    img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Bab 1: Perjalanan ke Tata Surya & Gunung Berapi',
    videoTime: '00:20 / 01:10',
    stock: 35,
    status: 'Aktif',
    benefits: [
      'Menjelaskan fenomena alam & antariksa dengan bahasa visual seru',
      'Memotivasi anak membaca mandiri tanpa paksaan',
      'Dilengkapi mini eksperimen aman bersama orang tua'
    ],
    specs: [
      { label: 'Material', value: 'HVS Premium 100gsm' },
      { label: 'Halaman', value: '112 Halaman' },
      { label: 'Ukuran', value: '17 × 24 cm' },
      { label: 'Keamanan', value: 'Full Color' }
    ]
  },
  {
    id: 'jurnal-eksplorasi',
    slug: 'jurnal-eksplorasi',
    title: 'Jurnal Eksplorasi & Logika Praremaja',
    shortTitle: 'Jurnal Eksplorasi',
    ageGroup: '10-12',
    ageLabel: 'Usia 10–12 Thn',
    ageFullLabel: 'Usia 10–12 Tahun',
    format: 'ensiklopedia',
    formatLabel: 'Ensiklopedia',
    price: 165000,
    originalPrice: 185000,
    rating: 4.8,
    reviewCount: 73,
    badge: 'Best Seller Praremaja',
    subtitle: '1 Buku Hardcover (160 hal)',
    tagline: 'Panduan berpikir kritis, studi kasus sejarah & sains mendalam.',
    desc: 'Ensiklopedia dan jurnal interaktif untuk praremaja, dilengkapi studi kasus nyata, infografis ramah mata, serta lembar refleksi untuk melatih berpikir kritis.',
    img: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Bagian 1: Studi Kasus & Lembar Refleksi',
    videoTime: '00:18 / 00:55',
    stock: 19,
    status: 'Aktif',
    benefits: [
      'Melatih kemandirian berpikir kritis & pemecahan masalah',
      'Membantu praremaja mengenali minat dan kepercayaan diri',
      'Tata letak modern yang nyaman dibaca dalam waktu lama'
    ],
    specs: [
      { label: 'Material', value: 'Hardcover Jahit' },
      { label: 'Halaman', value: '160 Halaman' },
      { label: 'Ukuran', value: '19 × 25 cm' },
      { label: 'Keamanan', value: 'Kertas Matte' }
    ]
  },
  {
    id: 'paket-tumbuh-cerdas',
    slug: 'paket-tumbuh-cerdas',
    title: 'Paket Tumbuh Cerdas (Usia 1–6 Tahun)',
    shortTitle: 'Paket Tumbuh Cerdas',
    ageGroup: '1-3',
    ageLabel: 'Usia 1–6 Thn',
    ageFullLabel: 'Usia 1–6 Tahun',
    format: 'bundling',
    formatLabel: 'Paket Bundling',
    price: 445000,
    originalPrice: 540000,
    rating: 5.0,
    reviewCount: 215,
    badge: 'Hemat Rp 95.000',
    subtitle: '4 Buku + Flashcard + Bungkus Kado',
    tagline: '4 buku terlaris + bonus flashcard edukatif kemasan kado eksklusif.',
    desc: 'Solusi lengkap mendampingi masa emas literasi anak tanpa bingung memilih satuan. Cocok untuk pemakaian pribadi maupun kado kelahiran & ulang tahun.',
    img: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Unboxing: 4 Buku Utama & Flashcard Kayu',
    videoTime: '00:30 / 01:25',
    stock: 14,
    status: 'Aktif',
    benefits: [
      'Hemat Rp 95.000 dibanding pembelian buku satuan',
      'Mencakup stimulasi sensorik, motorik halus, dan kosakata',
      'Gratis kartu ucapan dan kemasan kado eksklusif'
    ],
    specs: [
      { label: 'Isi Paket', value: '4 Buku Utama' },
      { label: 'Bonus', value: 'Flashcard Huruf' },
      { label: 'Packaging', value: 'Box Eksklusif' },
      { label: 'Tambahan', value: 'Kartu Ucapan' }
    ]
  },
  {
    id: 'cerita-emosi',
    slug: 'cerita-emosi',
    title: 'Cerita Emosi Bersama Keluarga',
    shortTitle: 'Cerita Emosi Keluarga',
    ageGroup: '4-6',
    ageLabel: 'Usia 4–6 Thn',
    ageFullLabel: 'Usia 4–6 Tahun',
    format: 'board',
    formatLabel: 'Board Book',
    price: 135000,
    originalPrice: 150000,
    rating: 4.9,
    reviewCount: 118,
    badge: 'Rekomendasi Psikolog',
    subtitle: '1 Buku Board Book (28 hal)',
    tagline: 'Mengenalkan empati & komunikasi hangat sebelum tidur.',
    desc: 'Buku cerita hangat yang membantu anak mengenali perasaan senang, sedih, marah, dan takut dengan cara yang lembut serta membangun empati bersama keluarga.',
    img: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Halaman 1–6: Mengenal Rasa Marah & Senang',
    videoTime: '00:14 / 00:48',
    stock: 22,
    status: 'Aktif',
    benefits: [
      'Membantu anak mengekspresikan emosi secara sehat',
      'Dilengkapi panduan pertanyaan diskusi untuk Ayah & Bunda',
      'Menciptakan momen berkualitas sebelum tidur'
    ],
    specs: [
      { label: 'Material', value: 'Board 350gsm' },
      { label: 'Halaman', value: '28 Halaman' },
      { label: 'Ukuran', value: '20 × 20 cm' },
      { label: 'Keamanan', value: 'Ujung Tumpul' }
    ]
  },
  {
    id: 'dongeng-satwa-langka',
    slug: 'dongeng-satwa-langka',
    title: 'Kumpulan Dongeng Satwa Langka Indonesia',
    shortTitle: 'Dongeng Satwa Langka',
    ageGroup: '4-6',
    ageLabel: 'Usia 4–6 Thn',
    ageFullLabel: 'Usia 4–6 Tahun',
    format: 'board',
    formatLabel: 'Picture Book',
    price: 128000,
    originalPrice: 145000,
    rating: 4.9,
    reviewCount: 89,
    badge: 'Edisi Konservasi',
    subtitle: 'Buku Bergambar Hardcover (36 hal)',
    tagline: 'Kisah inspiratif satwa endemik Nusantara yang dilindungi.',
    desc: 'Buku dongeng berima yang mengajarkan cinta lingkungan dan konservasi hewan langka seperti Badak Jawa, Anoa, dan Jalak Bali dengan pesan moral yang menyentuh.',
    img: 'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Bab 1: Petualangan Si Cula di Ujung Kulon',
    videoTime: '00:18 / 00:45',
    stock: 30,
    status: 'Aktif',
    benefits: [
      'Menumbuhkan kepedulian terhadap satwa dan alam sejak usia dini',
      'Cerita berima yang melatih kecerdasan bahasa',
      'Ilustrasi cat air memukau dan ramah mata'
    ],
    specs: [
      { label: 'Material', value: 'Hardcover Matte' },
      { label: 'Halaman', value: '36 Halaman' },
      { label: 'Ukuran', value: '21 × 21 cm' },
      { label: 'Keamanan', value: 'Tinta Ramah Lingkungan' }
    ]
  },
  {
    id: 'matematika-ajaib',
    slug: 'matematika-ajaib',
    title: 'Eksplorasi Matematika Ajaib & Logika',
    shortTitle: 'Matematika Ajaib',
    ageGroup: '7-9',
    ageLabel: 'Usia 7–9 Thn',
    ageFullLabel: 'Usia 7–9 Tahun',
    format: 'komik',
    formatLabel: 'Aktivitas Sains',
    price: 139000,
    originalPrice: 155000,
    rating: 4.8,
    reviewCount: 64,
    badge: 'Best Seller STEM',
    subtitle: 'Buku Aktivitas & Teka-Teki Logika (96 hal)',
    tagline: 'Belajar matematika tanpa rasa takut lewat petualangan seru.',
    desc: 'Mengubah angka dan bangun ruang menjadi teka-teki misteri yang seru dipecahkan bersama teman atau keluarga tanpa rumus yang membosankan.',
    img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    videoLabel: 'Teka-teki 1: Membuka Peti Rahasia Fibonacci',
    videoTime: '00:22 / 00:50',
    stock: 25,
    status: 'Aktif',
    benefits: [
      'Mengikis ketakutan anak terhadap pelajaran berhitung',
      'Melatih nalar kritis dan pemecahan masalah secara logis',
      'Cocok untuk pendampingan belajar di rumah'
    ],
    specs: [
      { label: 'Material', value: 'HVS 100gsm High White' },
      { label: 'Halaman', value: '96 Halaman' },
      { label: 'Ukuran', value: '18 × 25 cm' },
      { label: 'Bonus', value: 'Kunci Jawaban Interaktif' }
    ]
  }
];

export const VOUCHERS = [
  { code: 'MYFAMHEMAT', title: 'Voucher Pembaca Cilik', desc: 'Diskon Rp 20.000 min. belanja Rp 100.000', amount: 20000, minSpend: 100000, freeShipping: false },
  { code: 'BUKUANAK25', title: 'Diskon Spesial Ayah Bunda', desc: 'Potongan Rp 25.000 untuk paket buku pilihan', amount: 25000, minSpend: 200000, freeShipping: false },
  { code: 'GRATISONGKIR', title: 'Bebas Ongkir Reguler', desc: 'Gratis ongkos kirim seluruh pulau Jawa', amount: 0, minSpend: 0, freeShipping: true }
];

export const TESTIMONIALS = [
  {
    name: 'Bunda Citra',
    role: 'Ibu dari Arka (2 thn) · Surabaya',
    comment: 'Buku Hewan Nusantaranya beneran kokoh banget! Arka suka gigit ujung buku tapi masih aman dan nggak sobek sama sekali. Gambarnya bikin Arka kenal komodo lebih awal.',
    rating: 5
  },
  {
    name: 'Ayah Dimas',
    role: 'Ayah dari Kania (5 thn) · Bandung',
    comment: 'Buku Wipe-Clean melatih motorik Kania sebelum masuk TK. Spidolnya gampang dihapus pakai tisu basah, hemat buku karena bisa dipakai latihan tiap hari.',
    rating: 5
  },
  {
    name: 'Ibu Nindy',
    role: 'Ibu dari Rayhan (8 thn) · Jakarta Selatan',
    comment: 'Komik sainsnya jadi pengganti gadget paling ampuh waktu akhir pekan. Rayhan langsung minta coba eksperimen gunung berapi di dapur!',
    rating: 5
  }
];

export const FAQS = [
  {
    q: 'Apakah buku My Fam aman untuk bayi dan balita yang masih fase oral?',
    a: 'Sangat aman! Seluruh seri board book kami menggunakan kertas food-grade board 350gsm berlaminasi non-toksik dengan pinggiran bundar tumpul (rounded corners), bebas ujung tajam.'
  },
  {
    q: 'Berapa lama estimasi pengiriman pesanan?',
    a: 'Untuk area Jabodetabek dan kota besar di Jawa, estimasi sampai 1–2 hari kerja. Luar Jawa berkisar 3–5 hari kerja. Kami menyediakan gratis ongkir untuk paket bundling.'
  },
  {
    q: 'Metode pembayaran apa saja yang didukung?',
    a: 'Kami menerima pembayaran instan via QRIS (BCA, Mandiri, GoPay, OVO, ShopeePay, DANA) serta Virtual Account seluruh bank besar di Indonesia tanpa biaya admin tersembunyi.'
  },
  {
    q: 'Apakah ada panduan usia jika anak saya belum terbiasa membaca?',
    a: 'Tentu. Anda dapat memilih filter sesuai usia Si Kecil. Seri kami dilengkapi panduan dialog interaktif agar orang tua tidak bingung memulai obrolan literasi.'
  }
];
