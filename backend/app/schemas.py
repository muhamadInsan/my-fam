from typing import List, Optional, Any, Literal
from pydantic import BaseModel, Field
from datetime import datetime

class SpecItem(BaseModel):
    label: str
    value: str

class ProductBase(BaseModel):
    title: str
    short_title: Optional[str] = None
    age_group: str
    age_label: Optional[str] = None
    age_full_label: Optional[str] = None
    format: str
    format_label: Optional[str] = None
    price: int
    original_price: Optional[int] = None
    rating: Optional[float] = 5.0
    review_count: Optional[int] = 0
    badge: Optional[str] = None
    subtitle: Optional[str] = None
    tagline: Optional[str] = None
    desc: str
    img: Optional[str] = None
    images: List[str] = Field(default_factory=list, max_length=5)
    video_label: Optional[str] = None
    video_url: Optional[str] = None
    video_time: Optional[str] = "00:15 / 00:45"
    stock: Optional[int] = 50
    status: Optional[str] = "Aktif"
    benefits: Optional[List[str]] = []
    specs: Optional[List[SpecItem]] = []

class ProductCreate(ProductBase):
    slug: Optional[str] = None

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    short_title: Optional[str] = None
    age_group: Optional[str] = None
    age_label: Optional[str] = None
    age_full_label: Optional[str] = None
    format: Optional[str] = None
    format_label: Optional[str] = None
    price: Optional[int] = None
    original_price: Optional[int] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    badge: Optional[str] = None
    subtitle: Optional[str] = None
    tagline: Optional[str] = None
    stock: Optional[int] = None
    status: Optional[str] = None
    desc: Optional[str] = None
    img: Optional[str] = None
    images: Optional[List[str]] = Field(default=None, max_length=5)
    video_label: Optional[str] = None
    video_url: Optional[str] = None
    video_time: Optional[str] = None
    benefits: Optional[List[str]] = None
    specs: Optional[List[SpecItem]] = None

class ProductOut(ProductBase):
    id: str
    slug: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class VoucherOut(BaseModel):
    code: str
    title: str
    desc: str
    amount: int
    min_spend: int
    free_shipping: bool

    class Config:
        from_attributes = True

class VoucherValidateRequest(BaseModel):
    code: str
    subtotal: int

class OrderItem(BaseModel):
    product_id: str
    title: str
    price: int
    quantity: int
    img: Optional[str] = None

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_address: str
    city: str
    postal_code: Optional[str] = ""
    notes: Optional[str] = ""
    shipping_destination: str = "jawa"
    courier: str = "jne"
    payment_method: str = "qris"
    subtotal: int
    shipping_cost: int = 0
    discount_amount: int = 0
    grand_total: int
    items: List[OrderItem]

class OrderOut(BaseModel):
    id: int
    order_number: str
    customer_name: str
    customer_phone: str
    grand_total: int
    status: str
    payment_method: str
    created_at: datetime

    class Config:
        from_attributes = True


# Auth Schemas
class UserRegisterRequest(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    password: str
    child_ages: Optional[List[str]] = []

class UserLoginRequest(BaseModel):
    identifier: str
    password: Optional[str] = None
    mode: Optional[str] = "password" # "password" or "otp"

class UserUpdateRequest(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    child_ages: Optional[List[str]] = None
    password: Optional[str] = None

class UserOut(BaseModel):
    id: int
    name: str
    phone: str
    email: Optional[str] = None
    child_ages: List[str] = []
    role: str
    token: Optional[str] = None

    class Config:
        from_attributes = True


class AdminUserCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    password: str = Field(min_length=8)
    role: Literal["user", "admin"] = "user"

class AdminUserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = Field(default=None, min_length=8)
    role: Optional[Literal["user", "admin"]] = None
    is_active: Optional[bool] = None

class AdminUserOut(BaseModel):
    id: int
    name: str
    phone: str
    email: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# CMS Content Schemas: Testimonials, FAQs, Site Settings
class TestimonialCreate(BaseModel):
    name: str
    role: str
    comment: str
    rating: Optional[int] = 5
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class TestimonialUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    comment: Optional[str] = None
    rating: Optional[int] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class TestimonialOut(TestimonialCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class FAQCreate(BaseModel):
    question: str
    answer: str
    is_active: Optional[bool] = True
    sort_order: Optional[int] = 0

class FAQUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class FAQOut(FAQCreate):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SiteSettingUpdate(BaseModel):
    announcement_text: Optional[str] = None
    whatsapp_cs: Optional[str] = None
    whatsapp_url: Optional[str] = None
    cs_operational_hours: Optional[str] = None
    instagram_url: Optional[str] = None
    youtube_url: Optional[str] = None
    tiktok_url: Optional[str] = None
    facebook_url: Optional[str] = None
    hero_title: Optional[str] = None
    hero_subtitle: Optional[str] = None

class SiteSettingOut(SiteSettingUpdate):
    id: int
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
