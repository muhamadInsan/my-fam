import datetime
import json
from sqlalchemy import Column, ForeignKey, Integer, String, Float, Boolean, Text, DateTime, UniqueConstraint
from .database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True)
    title = Column(String, index=True)
    short_title = Column(String)
    age_group = Column(String, index=True) # "1-3", "4-6", "7-9", "10-12"
    age_label = Column(String)
    age_full_label = Column(String)
    product_type = Column(String, default="buku-cerita", index=True, nullable=False)
    product_type_label = Column(String, default="Buku Cerita", nullable=False)
    format = Column(String, index=True) # "board", "wipe", "komik", "ensiklopedia", "bundling"
    format_label = Column(String)
    price = Column(Integer)
    original_price = Column(Integer, nullable=True)
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    badge = Column(String, nullable=True)
    subtitle = Column(String, nullable=True)
    tagline = Column(String, nullable=True)
    desc = Column(Text)
    img = Column(String)
    images_json = Column(Text, default="[]")
    video_label = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    video_time = Column(String, default="00:15 / 00:45")
    stock = Column(Integer, default=50)
    status = Column(String, default="Aktif") # "Aktif", "Draf"
    benefits_json = Column(Text, default="[]")
    specs_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    @property
    def images(self):
        try:
            return json.loads(self.images_json or "[]")
        except (TypeError, json.JSONDecodeError):
            return []

    @images.setter
    def images(self, val):
        self.images_json = json.dumps(val or [])

    @property
    def benefits(self):
        try:
            return json.loads(self.benefits_json or "[]")
        except:
            return []

    @benefits.setter
    def benefits(self, val):
        self.benefits_json = json.dumps(val or [])

    @property
    def specs(self):
        try:
            return json.loads(self.specs_json or "[]")
        except:
            return []

    @specs.setter
    def specs(self, val):
        self.specs_json = json.dumps(val or [])


class MasterDataOption(Base):
    __tablename__ = "master_data_options"
    __table_args__ = (
        UniqueConstraint("category", "value", name="uq_master_data_category_value"),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(String, index=True, nullable=False)
    value = Column(String, nullable=False)
    label = Column(String, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class Voucher(Base):
    __tablename__ = "vouchers"

    id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String, unique=True, index=True)
    title = Column(String)
    desc = Column(String)
    amount = Column(Integer)
    min_spend = Column(Integer, default=0)
    free_shipping = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, autoincrement=True)
    order_number = Column(String, unique=True, index=True)
    customer_name = Column(String)
    customer_phone = Column(String)
    customer_address = Column(Text)
    city = Column(String)
    postal_code = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    shipping_destination = Column(String, default="jawa")
    courier = Column(String, default="jne")
    payment_method = Column(String, default="qris")
    subtotal = Column(Integer)
    shipping_cost = Column(Integer, default=0)
    discount_amount = Column(Integer, default=0)
    grand_total = Column(Integer)
    status = Column(String, default="Menunggu Pembayaran")
    payment_status = Column(String, default="pending", index=True)
    midtrans_transaction_id = Column(String, nullable=True)
    midtrans_snap_token = Column(String, nullable=True)
    payment_redirect_url = Column(Text, nullable=True)
    payment_type = Column(String, nullable=True)
    payment_expires_at = Column(DateTime, nullable=True)
    payment_updated_at = Column(DateTime, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    items_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    @property
    def items(self):
        try:
            return json.loads(self.items_json or "[]")
        except:
            return []

    @items.setter
    def items(self, val):
        self.items_json = json.dumps(val or [])


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, index=True)
    phone = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True, nullable=True)
    password_hash = Column(String)
    child_ages_json = Column(Text, default="[]")
    role = Column(String, default="user") # "user" or "admin"
    is_active = Column(Boolean, default=True)  # new field for deactivation
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    @property
    def child_ages(self):
        try:
            return json.loads(self.child_ages_json or "[]")
        except:
            return []

    @child_ages.setter
    def child_ages(self, val):
        self.child_ages_json = json.dumps(val or [])

class Testimonial(Base):
    __tablename__ = "testimonials"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String)
    role = Column(String)
    comment = Column(Text)
    rating = Column(Integer, default=5)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class FAQ(Base):
    __tablename__ = "faqs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    question = Column(String)
    answer = Column(Text)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class SiteSetting(Base):
    __tablename__ = "site_settings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    announcement_text = Column(Text, default="Gratis ongkir seluruh Jawa & subsidi ongkir luar pulau untuk pembelian Paket Bundling · Pembayaran QRIS, E-Wallet, & VA Bank")
    whatsapp_cs = Column(String, default="0812-3456-7890")
    whatsapp_url = Column(String, default="https://wa.me/6281234567890")
    cs_operational_hours = Column(String, default="Senin–Sabtu, 08.00–20.00 WIB")
    instagram_url = Column(String, default="https://instagram.com/myfam.id")
    youtube_url = Column(String, default="https://youtube.com/@myfam_id")
    tiktok_url = Column(String, default="https://tiktok.com/@myfam.id")
    facebook_url = Column(String, default="https://facebook.com/myfam.id")
    hero_title = Column(String, default="Bantu Si Kecil Jatuh Cinta pada Membaca Tanpa Gadget.")
    hero_subtitle = Column(Text, default="Koleksi buku edukatif berstandar editorial dunia yang dirancang pas dengan tahapan motorik, sensorik, dan kognitif anak Indonesia. Tahan sobek, ramah balita, dan penuh kehangatan keluarga.")
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
