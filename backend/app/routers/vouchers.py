from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Voucher
from ..schemas import VoucherOut, VoucherValidateRequest

router = APIRouter(prefix="/vouchers", tags=["Vouchers"])

@router.get("", response_model=List[VoucherOut])
def list_vouchers(db: Session = Depends(get_db)):
    return db.query(Voucher).filter(Voucher.is_active == True).all()

@router.post("/validate")
def validate_voucher(req: VoucherValidateRequest, db: Session = Depends(get_db)):
    code = req.code.strip().upper()
    voucher = db.query(Voucher).filter(Voucher.code == code, Voucher.is_active == True).first()

    if not voucher:
        raise HTTPException(status_code=400, detail="Kode voucher tidak valid atau sudah kedaluwarsa.")

    if req.subtotal < voucher.min_spend:
        raise HTTPException(
            status_code=400,
            detail=f"Minimum belanja untuk voucher ini adalah Rp {voucher.min_spend:,}."
        )

    return {
        "valid": True,
        "code": voucher.code,
        "title": voucher.title,
        "amount": voucher.amount,
        "free_shipping": voucher.free_shipping,
        "message": f"Voucher {voucher.code} berhasil digunakan!"
    }
