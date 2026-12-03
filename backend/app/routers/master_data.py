import re
import unicodedata
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies import admin_required
from ..models import MasterDataOption, Product, User
from ..schemas import (
    MasterDataCategory,
    MasterDataOptionCreate,
    MasterDataOptionOut,
    MasterDataOptionUpdate,
)

router = APIRouter(prefix="/master-data", tags=["Master Data"])

PRODUCT_FIELD_BY_CATEGORY = {
    "product_type": Product.product_type,
    "age_group": Product.age_group,
    "format": Product.format,
}


def _slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")


@router.get("/options", response_model=List[MasterDataOptionOut])
def list_options(
    category: Optional[MasterDataCategory] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    query = db.query(MasterDataOption)
    if category:
        query = query.filter(MasterDataOption.category == category)
    return query.order_by(
        MasterDataOption.category.asc(),
        MasterDataOption.sort_order.asc(),
        MasterDataOption.id.asc(),
    ).all()


@router.post("/options", response_model=MasterDataOptionOut, status_code=201)
def create_option(
    payload: MasterDataOptionCreate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    label = payload.label.strip()
    value = (payload.value or _slugify(label)).strip().lower()
    if not label or not value:
        raise HTTPException(status_code=422, detail="Nama dan kode pilihan wajib diisi.")
    if db.query(MasterDataOption).filter(
        MasterDataOption.category == payload.category,
        MasterDataOption.value == value,
    ).first():
        raise HTTPException(status_code=409, detail="Pilihan dengan kode tersebut sudah ada.")

    option = MasterDataOption(
        category=payload.category,
        value=value,
        label=label,
        sort_order=(db.query(MasterDataOption).filter(
            MasterDataOption.category == payload.category
        ).count()),
        is_active=True,
    )
    db.add(option)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Pilihan dengan kode tersebut sudah ada.") from exc
    db.refresh(option)
    return option


@router.put("/options/{option_id}", response_model=MasterDataOptionOut)
def update_option(
    option_id: int,
    payload: MasterDataOptionUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    option = db.query(MasterDataOption).filter(MasterDataOption.id == option_id).first()
    if not option:
        raise HTTPException(status_code=404, detail="Pilihan master data tidak ditemukan.")

    data = payload.model_dump(exclude_unset=True)
    if "label" in data:
        label = data["label"].strip()
        if not label:
            raise HTTPException(status_code=422, detail="Nama pilihan tidak boleh kosong.")
        option.label = label
        if option.category == "product_type":
            db.query(Product).filter(Product.product_type == option.value).update(
                {Product.product_type_label: option.label},
                synchronize_session=False,
            )
        elif option.category == "age_group":
            db.query(Product).filter(Product.age_group == option.value).update(
                {
                    Product.age_label: option.label,
                    Product.age_full_label: option.label,
                },
                synchronize_session=False,
            )
        elif option.category == "format":
            db.query(Product).filter(Product.format == option.value).update(
                {Product.format_label: option.label},
                synchronize_session=False,
            )
    if "is_active" in data:
        option.is_active = data["is_active"]

    db.commit()
    db.refresh(option)
    return option


@router.delete("/options/{option_id}", status_code=204)
def delete_option(
    option_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    option = db.query(MasterDataOption).filter(MasterDataOption.id == option_id).first()
    if not option:
        raise HTTPException(status_code=404, detail="Pilihan master data tidak ditemukan.")
    field = PRODUCT_FIELD_BY_CATEGORY[option.category]
    product_count = db.query(Product).filter(field == option.value).count()
    if product_count:
        raise HTTPException(
            status_code=409,
            detail=f"Pilihan masih digunakan oleh {product_count} produk. Nonaktifkan pilihan jika tidak ingin dipakai lagi.",
        )
    db.delete(option)
    db.commit()
