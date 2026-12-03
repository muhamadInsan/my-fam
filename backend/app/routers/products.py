import json
import uuid
import re
import io
import os
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from PIL import Image, ImageOps, UnidentifiedImageError
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies import admin_required
from ..models import MasterDataOption, Product, User
from ..schemas import ProductCreate, ProductUpdate, ProductOut

router = APIRouter(prefix="/products", tags=["Products"])
DEFAULT_PRODUCT_IMAGE = "/images/product-default.svg"
MAX_IMAGE_BYTES = 5 * 1024 * 1024
COMPRESS_THRESHOLD_BYTES = 3 * 1024 * 1024
UPLOAD_DIR = Path(
    os.getenv("PRODUCT_UPLOAD_DIR", str(Path(__file__).resolve().parents[2] / "uploads" / "products"))
)

def product_to_dict(p: Product) -> dict:
    images = p.images or ([p.img] if p.img and p.img != DEFAULT_PRODUCT_IMAGE else [])
    return {
        "id": p.id,
        "slug": p.slug,
        "title": p.title,
        "short_title": p.short_title or p.title,
        "age_group": p.age_group,
        "age_label": p.age_label or f"Usia {p.age_group} Thn",
        "age_full_label": p.age_full_label or f"Usia {p.age_group} Tahun",
        "product_type": p.product_type or "buku-cerita",
        "product_type_label": p.product_type_label or "Buku Cerita",
        "format": p.format,
        "format_label": p.format_label or "Buku Edukasi",
        "price": p.price,
        "original_price": p.original_price,
        "rating": p.rating,
        "review_count": p.review_count,
        "badge": p.badge,
        "subtitle": p.subtitle,
        "tagline": p.tagline,
        "desc": p.desc,
        "img": images[0] if images else DEFAULT_PRODUCT_IMAGE,
        "images": images,
        "video_label": p.video_label,
        "video_url": p.video_url,
        "video_time": p.video_time,
        "stock": p.stock,
        "status": p.status,
        "benefits": p.benefits,
        "specs": p.specs,
        "created_at": p.created_at,
        "updated_at": p.updated_at
    }

def _process_image(content: bytes) -> tuple[bytes, str, str]:
    try:
        image = Image.open(io.BytesIO(content))
        if image.width * image.height > 40_000_000:
            raise HTTPException(status_code=413, detail="Resolusi gambar terlalu besar.")
        image.verify()
        image = Image.open(io.BytesIO(content))
        image.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(status_code=400, detail="File harus berupa gambar JPEG, PNG, atau WebP yang valid.") from exc

    extension_by_format = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}
    image_format = image.format
    if image_format not in extension_by_format:
        raise HTTPException(status_code=400, detail="Format gambar yang didukung: JPEG, PNG, dan WebP.")

    if len(content) <= COMPRESS_THRESHOLD_BYTES:
        return content, extension_by_format[image_format], f"image/{'jpeg' if image_format == 'JPEG' else image_format.lower()}"

    image = ImageOps.exif_transpose(image).convert("RGB" if image.mode not in ("RGBA", "LA") else "RGBA")
    quality = 85
    while True:
        output = io.BytesIO()
        image.save(output, format="WEBP", quality=quality, method=6)
        compressed = output.getvalue()
        if len(compressed) <= COMPRESS_THRESHOLD_BYTES:
            return compressed, "webp", "image/webp"
        if quality > 45:
            quality -= 10
            continue
        width, height = image.size
        if min(width, height) <= 320:
            raise HTTPException(status_code=413, detail="Gambar tidak dapat dikompres hingga batas 3 MB.")
        image = image.resize((max(1, int(width * 0.8)), max(1, int(height * 0.8))), Image.Resampling.LANCZOS)
        quality = 75


def _get_product_type(db: Session, value: str) -> MasterDataOption:
    option = db.query(MasterDataOption).filter(
        MasterDataOption.category == "product_type",
        MasterDataOption.value == value,
        MasterDataOption.is_active.is_(True),
    ).first()
    if not option:
        raise HTTPException(status_code=422, detail="Jenis produk tidak valid atau sudah dinonaktifkan.")
    return option

@router.post("/admin/images", status_code=201)
async def upload_product_images(
    files: List[UploadFile] = File(...),
    _: User = Depends(admin_required),
):
    if not files or len(files) > 5:
        raise HTTPException(status_code=400, detail="Unggah antara 1 sampai 5 gambar dalam satu permintaan.")

    prepared = []
    for uploaded in files:
        content = await uploaded.read(MAX_IMAGE_BYTES + 1)
        if len(content) > MAX_IMAGE_BYTES:
            raise HTTPException(status_code=413, detail=f"Ukuran {uploaded.filename or 'gambar'} melebihi 5 MB.")
        processed, extension, media_type = _process_image(content)
        prepared.append((processed, extension, media_type))

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    saved = []
    try:
        for processed, extension, media_type in prepared:
            filename = f"{uuid.uuid4().hex}.{extension}"
            (UPLOAD_DIR / filename).write_bytes(processed)
            saved.append({"url": f"/api/products/images/{filename}", "content_type": media_type, "size": len(processed)})
    except OSError as exc:
        for uploaded_image in saved:
            (UPLOAD_DIR / uploaded_image["url"].rsplit("/", 1)[-1]).unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail="Gagal menyimpan gambar produk.") from exc
    return {"images": saved}

@router.get("/images/{filename}", include_in_schema=False)
def get_uploaded_product_image(filename: str):
    if not re.fullmatch(r"[a-f0-9]{32}\.(?:jpg|png|webp)", filename):
        raise HTTPException(status_code=404, detail="Gambar tidak ditemukan.")
    path = UPLOAD_DIR / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Gambar tidak ditemukan.")
    media_type = {
        ".jpg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
    }[path.suffix]
    return FileResponse(path, media_type=media_type)

@router.get("", response_model=List[ProductOut])
def list_products(
    age: Optional[str] = Query(None, description="Age group filter e.g. 1-3, 4-6"),
    format: Optional[str] = Query(None, description="Format e.g. board, wipe, komik"),
    q: Optional[str] = Query(None, description="Search keyword in title or tagline"),
    min_price: Optional[int] = Query(None),
    max_price: Optional[int] = Query(None),
    sort: Optional[str] = Query("popular", description="popular, low, high, az"),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Product)

    if status and status != "Aktif":
        raise HTTPException(status_code=403, detail="Akses admin diperlukan untuk melihat produk nonaktif.")
    query = query.filter(Product.status == "Aktif")

    if age and age != "all":
        query = query.filter(Product.age_group.contains(age))

    if format:
        query = query.filter(Product.format == format)

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    if q and q.strip():
        search_term = f"%{q.strip().lower()}%"
        query = query.filter(
            (Product.title.ilike(search_term)) |
            (Product.tagline.ilike(search_term)) |
            (Product.desc.ilike(search_term))
        )

    products = query.all()

    # In-memory sorting for flexible modes
    if sort == "low":
        products.sort(key=lambda x: x.price)
    elif sort == "high":
        products.sort(key=lambda x: x.price, reverse=True)
    elif sort == "az":
        products.sort(key=lambda x: (x.short_title or x.title).lower())
    else: # popular
        products.sort(key=lambda x: x.review_count, reverse=True)

    return [product_to_dict(p) for p in products]

@router.get("/admin", response_model=List[ProductOut])
def list_admin_products(db: Session = Depends(get_db), _: User = Depends(admin_required)):
    products = db.query(Product).order_by(Product.created_at.desc(), Product.id.asc()).all()
    return [product_to_dict(p) for p in products]

@router.get("/admin/{id_or_slug}", response_model=ProductOut)
def get_admin_product(id_or_slug: str, db: Session = Depends(get_db), _: User = Depends(admin_required)):
    product = db.query(Product).filter(
        (Product.id == id_or_slug) | (Product.slug == id_or_slug)
    ).first()
    if not product:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return product_to_dict(product)

@router.get("/{id_or_slug}", response_model=ProductOut)
def get_product(id_or_slug: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(
        ((Product.id == id_or_slug) | (Product.slug == id_or_slug))
        & (Product.status == "Aktif")
    ).first()

    if not product:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    return product_to_dict(product)

@router.post("", response_model=ProductOut, status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db), admin: User = Depends(admin_required)) -> ProductOut:
    product_type = _get_product_type(db, payload.product_type)
    slug = payload.slug
    if not slug:
        slug = re.sub(r'[^a-zA-Z0-9]+', '-', payload.title.lower()).strip('-')
        # Ensure unique
        existing = db.query(Product).filter(Product.slug == slug).first()
        if existing:
            slug = f"{slug}-{uuid.uuid4().hex[:6]}"

    new_id = slug

    prod = Product(
        id=new_id,
        slug=slug,
        title=payload.title,
        short_title=payload.short_title or payload.title,
        age_group=payload.age_group,
        age_label=payload.age_label or f"Usia {payload.age_group} Thn",
        age_full_label=payload.age_full_label or f"Usia {payload.age_group} Tahun",
        product_type=product_type.value,
        product_type_label=product_type.label,
        format=payload.format,
        format_label=payload.format_label or "Buku Edukasi",
        price=payload.price,
        original_price=payload.original_price,
        rating=payload.rating or 5.0,
        review_count=payload.review_count or 0,
        badge=payload.badge,
        subtitle=payload.subtitle,
        tagline=payload.tagline,
        desc=payload.desc,
        img=(payload.images[0] if payload.images else payload.img) or DEFAULT_PRODUCT_IMAGE,
        images=payload.images or (
            [payload.img] if payload.img and payload.img != DEFAULT_PRODUCT_IMAGE else []
        ),
        video_label=payload.video_label,
        video_url=payload.video_url,
        video_time=payload.video_time or "00:15 / 00:45",
        stock=payload.stock or 50,
        status=payload.status or "Aktif",
        benefits_json=json.dumps(payload.benefits or []),
        specs_json=json.dumps([s.dict() if hasattr(s, 'dict') else s for s in (payload.specs or [])])
    )

    db.add(prod)
    db.commit()
    db.refresh(prod)
    return product_to_dict(prod)

@router.put("/{id_or_slug}", response_model=ProductOut)
def update_product(id_or_slug: str, payload: ProductUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_required)) -> ProductOut:
    prod = db.query(Product).filter(
        (Product.id == id_or_slug) | (Product.slug == id_or_slug)
    ).first()

    if not prod:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    data = payload.dict(exclude_unset=True)
    if "product_type" in data:
        product_type = _get_product_type(db, data["product_type"])
        data["product_type_label"] = product_type.label
    if "images" in data:
        images = data.pop("images") or []
        prod.images = images
        prod.img = images[0] if images else DEFAULT_PRODUCT_IMAGE
        data.pop("img", None)
    elif "img" in data:
        prod.img = data.pop("img") or DEFAULT_PRODUCT_IMAGE
        prod.images = [prod.img] if prod.img != DEFAULT_PRODUCT_IMAGE else []
    if "benefits" in data:
        prod.benefits = data.pop("benefits")
    if "specs" in data:
        prod.specs = data.pop("specs")

    for key, value in data.items():
        setattr(prod, key, value)

    db.commit()
    db.refresh(prod)
    return product_to_dict(prod)

@router.delete("/{id_or_slug}", status_code=204)
def delete_product(id_or_slug: str, db: Session = Depends(get_db), admin: User = Depends(admin_required)) -> None:
    prod = db.query(Product).filter(
        (Product.id == id_or_slug) | (Product.slug == id_or_slug)
    ).first()

    if not prod:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    db.delete(prod)
    db.commit()
    return None
