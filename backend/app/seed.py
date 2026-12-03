import json
from sqlalchemy.orm import Session
from .config import settings
from .models import MasterDataOption, Product, Voucher, User, Testimonial, FAQ, SiteSetting
from .passwords import hash_password

DUMMY_PRODUCTS = [
    {
        "id": "hewan-nusantara",
        "slug": "hewan-nusantara",
        "title": "Pertama Mengenal Hewan Nusantara",
        "short_title": "Hewan Nusantara",
        "age_group": "1-3",
        "age_label": "Usia 1–3 Thn",
        "age_full_label": "Usia 1–3 Tahun",
        "format": "board",
        "format_label": "Board Book",
        "price": 125000,
        "original_price": 140000,
        "rating": 4.9,
        "review_count": 184,
        "badge": "Terlaris Usia 1–3 Thn",
        "subtitle": "1 Buku Board Book (24 hal)",
        "tagline": "Board book tebal tahan gigit untuk kosakata awal balita.",
        "desc": "Ajak Si Kecil berpetualang mengenal orangutan, komodo, gajah Sumatera, hingga burung cenderawasih lewat buku board book tebal yang aman digigit dan tahan sobek.",
        "img": "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
        "video_label": "Halaman 1–6: Mengenal Orangutan & Gajah",
        "video_time": "00:12 / 00:45",
        "stock": 42,
        "status": "Aktif",
        "benefits": [
            "Melatih fokus visual & stimulasi sensorik meraba halaman tebal",
            "Memperkaya kosakata awal bahasa Indonesia & suara hewan",
            "Membangun rutinitas bonding orang tua dan anak bebas layar"
        ],
        "specs": [
            {"label": "Material", "value": "Board 350gsm"},
            {"label": "Halaman", "value": "24 Halaman"},
            {"label": "Ukuran", "value": "18 × 18 cm"},
            {"label": "Keamanan", "value": "Ujung Tumpul"}
        ]
    },
    {
        "id": "pintar-tulis-hapus",
        "slug": "pintar-tulis-hapus",
        "title": "Seri Pintar Menulis & Berhitung (Wipe-Clean)",
        "short_title": "Pintar Tulis-Hapus",
        "age_group": "4-6",
        "age_label": "Usia 4–6 Thn",
        "age_full_label": "Usia 4–6 Tahun",
        "format": "wipe",
        "format_label": "Wipe-Clean",
        "price": 145000,
        "original_price": 160000,
        "rating": 4.8,
        "review_count": 142,
        "badge": "Favorit Prasekolah",
        "subtitle": "1 Buku Wipe-Clean + Spidol",
        "tagline": "Aktivitas menulis & berhitung berulang untuk persiapan TK/SD.",
        "desc": "Buku aktivitas tulis-hapus berulang dengan spidol non-toksik untuk melatih motorik halus, koordinasi mata-tangan, dan kesiapan Si Kecil masuk TK atau SD.",
        "img": "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80",
        "video_label": "Halaman 1–8: Latihan Garis, Huruf & Angka",
        "video_time": "00:15 / 00:50",
        "stock": 28,
        "status": "Aktif",
        "benefits": [
            "Dapat ditulis dan dihapus berulang kali tanpa merusak halaman",
            "Melatih pegangan pensil & konsentrasi anak usia prasekolah",
            "Dilengkapi ilustrasi penuh warna yang menyenangkan"
        ],
        "specs": [
            {"label": "Material", "value": "Art Carton Laminasi"},
            {"label": "Halaman", "value": "32 Halaman"},
            {"label": "Ukuran", "value": "21 × 26 cm"},
            {"label": "Keamanan", "value": "Gratis Spidol"}
        ]
    },
    {
        "id": "bumi-antariksa",
        "slug": "bumi-antariksa",
        "title": "Petualangan Bumi & Antariksa",
        "short_title": "Bumi & Antariksa",
        "age_group": "7-9",
        "age_label": "Usia 7–9 Thn",
        "age_full_label": "Usia 7–9 Tahun",
        "format": "komik",
        "format_label": "Komik Sains",
        "price": 138000,
        "original_price": 150000,
        "rating": 4.9,
        "review_count": 96,
        "badge": "Pilihan Anak SD",
        "subtitle": "1 Buku Komik Sains (112 hal)",
        "tagline": "Komik edukasi seru tentang tata surya, batuan & cuaca bumi.",
        "desc": "Komik edukasi sains penuh warna dengan dialog ringan dan eksperimen sederhana di rumah untuk menumbuhkan rasa ingin tahu dan logika anak SD.",
        "img": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        "video_label": "Bab 1: Perjalanan ke Tata Surya & Gunung Berapi",
        "video_time": "00:20 / 01:10",
        "stock": 35,
        "status": "Aktif",
        "benefits": [
            "Menjelaskan fenomena alam & antariksa dengan bahasa visual seru",
            "Memotivasi anak membaca mandiri tanpa paksaan",
            "Dilengkapi mini eksperimen aman bersama orang tua"
        ],
        "specs": [
            {"label": "Material", "value": "HVS Premium 100gsm"},
            {"label": "Halaman", "value": "112 Halaman"},
            {"label": "Ukuran", "value": "17 × 24 cm"},
            {"label": "Keamanan", "value": "Full Color"}
        ]
    },
    {
        "id": "jurnal-eksplorasi",
        "slug": "jurnal-eksplorasi",
        "title": "Jurnal Eksplorasi & Logika Praremaja",
        "short_title": "Jurnal Eksplorasi",
        "age_group": "10-12",
        "age_label": "Usia 10–12 Thn",
        "age_full_label": "Usia 10–12 Tahun",
        "format": "ensiklopedia",
        "format_label": "Ensiklopedia",
        "price": 165000,
        "original_price": 185000,
        "rating": 4.8,
        "review_count": 73,
        "badge": "Best Seller Praremaja",
        "subtitle": "1 Buku Hardcover (160 hal)",
        "tagline": "Panduan berpikir kritis, studi kasus sejarah & sains mendalam.",
        "desc": "Ensiklopedia dan jurnal interaktif untuk praremaja, dilengkapi studi kasus nyata, infografis ramah mata, serta lembar refleksi untuk melatih berpikir kritis.",
        "img": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        "video_label": "Bagian 1: Studi Kasus & Lembar Refleksi",
        "video_time": "00:18 / 00:55",
        "stock": 19,
        "status": "Aktif",
        "benefits": [
            "Melatih kemandirian berpikir kritis & pemecahan masalah",
            "Membantu praremaja mengenali minat dan kepercayaan diri",
            "Tata letak modern yang nyaman dibaca dalam waktu lama"
        ],
        "specs": [
            {"label": "Material", "value": "Hardcover Jahit"},
            {"label": "Halaman", "value": "160 Halaman"},
            {"label": "Ukuran", "value": "19 × 25 cm"},
            {"label": "Keamanan", "value": "Kertas Matte"}
        ]
    },
    {
        "id": "paket-tumbuh-cerdas",
        "slug": "paket-tumbuh-cerdas",
        "title": "Paket Tumbuh Cerdas (Usia 1–6 Tahun)",
        "short_title": "Paket Tumbuh Cerdas",
        "age_group": "1-3",
        "age_label": "Usia 1–6 Thn",
        "age_full_label": "Usia 1–6 Tahun",
        "format": "bundling",
        "format_label": "Paket Bundling",
        "price": 445000,
        "original_price": 540000,
        "rating": 5.0,
        "review_count": 215,
        "badge": "Hemat Rp 95.000",
        "subtitle": "4 Buku + Flashcard + Bungkus Kado",
        "tagline": "4 buku terlaris + bonus flashcard edukatif kemasan kado eksklusif.",
        "desc": "Solusi lengkap mendampingi masa emas literasi anak tanpa bingung memilih satuan. Cocok untuk pemakaian pribadi maupun kado kelahiran & ulang tahun.",
        "img": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
        "video_label": "Unboxing: 4 Buku Utama & Flashcard Kayu",
        "video_time": "00:30 / 01:25",
        "stock": 14,
        "status": "Aktif",
        "benefits": [
            "Hemat Rp 95.000 dibanding pembelian buku satuan",
            "Mencakup stimulasi sensorik, motorik halus, dan kosakata",
            "Gratis kartu ucapan dan kemasan kado eksklusif"
        ],
        "specs": [
            {"label": "Isi Paket", "value": "4 Buku Utama"},
            {"label": "Bonus", "value": "Flashcard Huruf"},
            {"label": "Packaging", "value": "Box Eksklusif"},
            {"label": "Tambahan", "value": "Kartu Ucapan"}
        ]
    },
    {
        "id": "cerita-emosi",
        "slug": "cerita-emosi",
        "title": "Cerita Emosi Bersama Keluarga",
        "short_title": "Cerita Emosi Keluarga",
        "age_group": "4-6",
        "age_label": "Usia 4–6 Thn",
        "age_full_label": "Usia 4–6 Tahun",
        "format": "board",
        "format_label": "Board Book",
        "price": 135000,
        "original_price": 150000,
        "rating": 4.9,
        "review_count": 118,
        "badge": "Rekomendasi Psikolog",
        "subtitle": "1 Buku Board Book (28 hal)",
        "tagline": "Mengenalkan empati & komunikasi hangat sebelum tidur.",
        "desc": "Buku cerita hangat yang membantu anak mengenali perasaan senang, sedih, marah, dan takut dengan cara yang lembut serta membangun empati bersama keluarga.",
        "img": "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=80",
        "video_label": "Halaman 1–6: Mengenal Rasa Marah & Senang",
        "video_time": "00:14 / 00:48",
        "stock": 22,
        "status": "Aktif",
        "benefits": [
            "Membantu anak mengekspresikan emosi secara sehat",
            "Dilengkapi panduan pertanyaan diskusi untuk Ayah & Bunda",
            "Menciptakan momen berkualitas sebelum tidur"
        ],
        "specs": [
            {"label": "Material", "value": "Board 350gsm"},
            {"label": "Halaman", "value": "28 Halaman"},
            {"label": "Ukuran", "value": "20 × 20 cm"},
            {"label": "Keamanan", "value": "Ujung Tumpul"}
        ]
    }
]

DUMMY_VOUCHERS = [
    {
        "code": "MYFAMHEMAT",
        "title": "Voucher Pembaca Cilik",
        "desc": "Diskon Rp 20.000 min. belanja Rp 100.000",
        "amount": 20000,
        "min_spend": 100000,
        "free_shipping": False
    },
    {
        "code": "BUKUANAK25",
        "title": "Diskon Spesial Ayah Bunda",
        "desc": "Potongan Rp 25.000 untuk paket buku pilihan",
        "amount": 25000,
        "min_spend": 200000,
        "free_shipping": False
    },
    {
        "code": "GRATISONGKIR",
        "title": "Bebas Ongkir Reguler",
        "desc": "Gratis ongkos kirim seluruh pulau Jawa",
        "amount": 0,
        "min_spend": 0,
        "free_shipping": True
    }
]

DUMMY_TESTIMONIALS = [
    {
        "name": "Bunda Citra",
        "role": "Ibu dari Arka (2 thn) · Surabaya",
        "comment": "Buku Hewan Nusantarannya beneran kokoh banget! Arka suka gigit ujung buku tapi masih aman dan nggak sobek sama sekali. Gambarnya bikin Arka kenal komodo lebih awal.",
        "rating": 5,
        "is_active": True,
        "sort_order": 1
    },
    {
        "name": "Ayah Dimas",
        "role": "Ayah dari Kania (5 thn) · Bandung",
        "comment": "Buku Wipe-Clean melatih motorik Kania sebelum masuk TK. Spidolnya gampang dihapus pakai tisu basah, hemat buku karena bisa dipakai latihan tiap hari.",
        "rating": 5,
        "is_active": True,
        "sort_order": 2
    },
    {
        "name": "Ibu Nindy",
        "role": "Ibu dari Rayhan (8 thn) · Jakarta Selatan",
        "comment": "Komik sainsnya jadi pengganti gadget paling ampuh waktu akhir pekan. Rayhan langsung minta coba eksperimen gunung berapi di dapur!",
        "rating": 5,
        "is_active": True,
        "sort_order": 3
    }
]

DUMMY_FAQS = [
    {
        "question": "Apakah buku My Fam aman untuk bayi dan balita yang masih fase oral?",
        "answer": "Sangat aman! Seluruh seri board book kami menggunakan kertas food-grade board 350gsm berlaminasi non-toksik dengan pinggiran bundar tumpul (rounded corners), bebas ujung tajam.",
        "is_active": True,
        "sort_order": 1
    },
    {
        "question": "Berapa lama estimasi pengiriman pesanan?",
        "answer": "Untuk area Jabodetabek dan kota besar di Jawa, estimasi sampai 1–2 hari kerja. Luar Jawa berkisar 3–5 hari kerja. Kami menyediakan gratis ongkir untuk paket bundling.",
        "is_active": True,
        "sort_order": 2
    },
    {
        "question": "Metode pembayaran apa saja yang didukung?",
        "answer": "Kami menerima pembayaran instan via QRIS (BCA, Mandiri, GoPay, OVO, ShopeePay, DANA) serta Virtual Account seluruh bank besar di Indonesia tanpa biaya admin tersembunyi.",
        "is_active": True,
        "sort_order": 3
    },
    {
        "question": "Apakah ada panduan usia jika anak saya belum terbiasa membaca?",
        "answer": "Tentu. Anda dapat memilih filter sesuai usia Si Kecil. Seri kami dilengkapi panduan dialog interaktif agar orang tua tidak bingung memulai obrolan literasi.",
        "is_active": True,
        "sort_order": 4
    }
]

def seed_master_data(db: Session):
    defaults = {
        "product_type": [
            ("buku-cerita", "Buku Cerita"),
            ("buku-aktivitas", "Buku Aktivitas"),
            ("buku-pengetahuan", "Buku Pengetahuan"),
            ("paket-bundling", "Paket Bundling"),
        ],
        "age_group": [
            ("1-3", "Usia 1–3 Tahun (Balita)"),
            ("4-6", "Usia 4–6 Tahun (Prasekolah/TK)"),
            ("7-9", "Usia 7–9 Tahun (SD Awal)"),
            ("10-12", "Usia 10–12 Tahun (Praremaja)"),
        ],
        "format": [
            ("board", "Board Book Tebal"),
            ("wipe", "Wipe-Clean (Tulis-Hapus)"),
            ("komik", "Komik Sains"),
            ("ensiklopedia", "Ensiklopedia / Hardcover"),
            ("bundling", "Paket Bundling"),
        ],
    }
    for category, options in defaults.items():
        for sort_order, (value, label) in enumerate(options):
            exists = db.query(MasterDataOption).filter(
                MasterDataOption.category == category,
                MasterDataOption.value == value,
            ).first()
            if not exists:
                db.add(MasterDataOption(
                    category=category,
                    value=value,
                    label=label,
                    sort_order=sort_order,
                    is_active=True,
                ))
    db.commit()


def seed_database(db: Session):
    seed_master_data(db)

    # Seed Products
    if db.query(Product).count() == 0:
        print("[Database] Seeding initial products...")
        for p in DUMMY_PRODUCTS:
            product_type = p.get(
                "product_type",
                "paket-bundling" if p["format"] == "bundling"
                else "buku-aktivitas" if p["format"] == "wipe"
                else "buku-pengetahuan" if p["format"] in ("komik", "ensiklopedia")
                else "buku-cerita",
            )
            type_option = db.query(MasterDataOption).filter(
                MasterDataOption.category == "product_type",
                MasterDataOption.value == product_type,
            ).first()
            prod = Product(
                id=p["id"],
                slug=p["slug"],
                title=p["title"],
                short_title=p.get("short_title", p["title"]),
                age_group=p["age_group"],
                age_label=p.get("age_label", f"Usia {p['age_group']} Thn"),
                age_full_label=p.get("age_full_label", f"Usia {p['age_group']} Tahun"),
                product_type=product_type,
                product_type_label=type_option.label if type_option else "Buku Edukasi",
                format=p["format"],
                format_label=p.get("format_label", "Buku Edukasi"),
                price=p["price"],
                original_price=p.get("original_price"),
                rating=p.get("rating", 5.0),
                review_count=p.get("review_count", 0),
                badge=p.get("badge"),
                subtitle=p.get("subtitle"),
                tagline=p.get("tagline"),
                desc=p["desc"],
                img=p["img"],
                video_label=p.get("video_label"),
                video_url=p.get("video_url"),
                video_time=p.get("video_time", "00:15 / 00:45"),
                stock=p.get("stock", 50),
                status=p.get("status", "Aktif"),
                benefits_json=json.dumps(p.get("benefits", [])),
                specs_json=json.dumps(p.get("specs", []))
            )
            db.add(prod)
        db.commit()

    # Seed Vouchers
    if db.query(Voucher).count() == 0:
        for v in DUMMY_VOUCHERS:
            db.add(Voucher(**v, is_active=True))
        db.commit()

    # Seed Default User (Bunda Sarah)
    if db.query(User).count() == 0:
        if not settings.MYFAM_ADMIN_PASSWORD or len(settings.MYFAM_ADMIN_PASSWORD) < 8:
            raise RuntimeError(
                "MYFAM_ADMIN_PASSWORD must be set to at least 8 characters "
                "to create the initial admin account."
            )
        sarah = User(
            name="Bunda Sarah Andini",
            phone="081298765432",
            email="bunda.sarah@example.com",
            password_hash=hash_password(settings.MYFAM_ADMIN_PASSWORD),
            child_ages_json=json.dumps(["1-3", "4-6"]),
            role="admin"
        )
        db.add(sarah)
        db.commit()

    # Seed Testimonials
    if db.query(Testimonial).count() == 0:
        for t in DUMMY_TESTIMONIALS:
            db.add(Testimonial(**t))
        db.commit()

    # Seed FAQs
    if db.query(FAQ).count() == 0:
        for f in DUMMY_FAQS:
            db.add(FAQ(**f))
        db.commit()

    # Seed Site Settings
    if db.query(SiteSetting).count() == 0:
        db.add(SiteSetting(
            announcement_text="Gratis ongkir seluruh Jawa & subsidi ongkir luar pulau untuk pembelian Paket Bundling · Pembayaran QRIS, E-Wallet, & VA Bank",
            whatsapp_cs="0812-3456-7890",
            whatsapp_url="https://wa.me/6281234567890",
            cs_operational_hours="Senin–Sabtu, 08.00–20.00 WIB",
            instagram_url="https://instagram.com/myfam.id",
            youtube_url="https://youtube.com/@myfam_id",
            tiktok_url="https://tiktok.com/@myfam.id",
            facebook_url="https://facebook.com/myfam.id",
            hero_title="Bantu Si Kecil Jatuh Cinta pada Membaca Tanpa Gadget.",
            hero_subtitle="Koleksi buku edukatif berstandar editorial dunia yang dirancang pas dengan tahapan motorik, sensorik, dan kognitif anak Indonesia. Tahan sobek, ramah balita, dan penuh kehangatan keluarga."
        ))
        db.commit()
