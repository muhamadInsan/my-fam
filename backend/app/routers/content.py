from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Testimonial, FAQ, SiteSetting, User
from ..dependencies import admin_required
from ..schemas import (
    TestimonialCreate, TestimonialUpdate, TestimonialOut,
    FAQCreate, FAQUpdate, FAQOut,
    SiteSettingUpdate, SiteSettingOut
)

router = APIRouter(prefix="/content", tags=["Landing Page CMS"])

# --- Testimonials Endpoints ---
@router.get("/testimonials", response_model=List[TestimonialOut])
def list_testimonials(db: Session = Depends(get_db)):
    return db.query(Testimonial).filter(Testimonial.is_active == True).order_by(Testimonial.sort_order.asc(), Testimonial.id.asc()).all()

@router.get("/admin/testimonials", response_model=List[TestimonialOut])
def list_all_testimonials(db: Session = Depends(get_db), admin: User = Depends(admin_required)):
    return db.query(Testimonial).order_by(Testimonial.sort_order.asc(), Testimonial.id.asc()).all()

@router.post("/testimonials", response_model=TestimonialOut, status_code=201)
def create_testimonial(payload: TestimonialCreate, db: Session = Depends(get_db), admin: User = Depends(admin_required)):
    item = Testimonial(
        name=payload.name,
        role=payload.role,
        comment=payload.comment,
        rating=payload.rating or 5,
        is_active=payload.is_active if payload.is_active is not None else True,
        sort_order=payload.sort_order or 0
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/testimonials/{item_id}", response_model=TestimonialOut)
def update_testimonial(item_id: int, payload: TestimonialUpdate, db: Session = Depends(get_db)):
    item = db.query(Testimonial).filter(Testimonial.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Testimoni tidak ditemukan")

    data = payload.dict(exclude_unset=True)
    for k, v in data.items():
        setattr(item, k, v)

    db.commit()
    db.refresh(item)
    return item

@router.delete("/testimonials/{item_id}", status_code=204)
def delete_testimonial(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Testimonial).filter(Testimonial.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Testimoni tidak ditemukan")
    db.delete(item)
    db.commit()
    return None


# --- FAQ Endpoints ---
@router.get("/faqs", response_model=List[FAQOut])
def list_faqs(db: Session = Depends(get_db)):
    return db.query(FAQ).filter(FAQ.is_active == True).order_by(FAQ.sort_order.asc(), FAQ.id.asc()).all()

@router.get("/admin/faqs", response_model=List[FAQOut])
def list_all_faqs(db: Session = Depends(get_db), admin: User = Depends(admin_required)):
    return db.query(FAQ).order_by(FAQ.sort_order.asc(), FAQ.id.asc()).all()

@router.post("/faqs", response_model=FAQOut, status_code=201)
def create_faq(payload: FAQCreate, db: Session = Depends(get_db), admin: User = Depends(admin_required)):
    item = FAQ(
        question=payload.question,
        answer=payload.answer,
        is_active=payload.is_active if payload.is_active is not None else True,
        sort_order=payload.sort_order or 0
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/faqs/{item_id}", response_model=FAQOut)
def update_faq(item_id: int, payload: FAQUpdate, db: Session = Depends(get_db)):
    item = db.query(FAQ).filter(FAQ.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="FAQ tidak ditemukan")

    data = payload.dict(exclude_unset=True)
    for k, v in data.items():
        setattr(item, k, v)

    db.commit()
    db.refresh(item)
    return item

@router.delete("/faqs/{item_id}", status_code=204)
def delete_faq(item_id: int, db: Session = Depends(get_db)):
    item = db.query(FAQ).filter(FAQ.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="FAQ tidak ditemukan")
    db.delete(item)
    db.commit()
    return None


# --- Site & Social Media Settings Endpoints ---
@router.get("/settings", response_model=SiteSettingOut)
def get_site_settings(db: Session = Depends(get_db)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting

@router.put("/settings", response_model=SiteSettingOut)
def update_site_settings(
    payload: SiteSettingUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)

    data = payload.dict(exclude_unset=True)
    for k, v in data.items():
        setattr(setting, k, v)

    db.commit()
    db.refresh(setting)
    return setting
