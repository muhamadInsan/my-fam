import random
import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Order
from ..schemas import OrderCreate, OrderOut

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    # Generate unique Indonesian friendly Order Number #MYFAM-XXXXX
    random_suffix = random.randint(10000, 99999)
    order_number = f"MYFAM-{random_suffix}"

    items_dict_list = [i.dict() if hasattr(i, 'dict') else i for i in payload.items]

    order = Order(
        order_number=order_number,
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        customer_address=payload.customer_address,
        city=payload.city,
        postal_code=payload.postal_code,
        notes=payload.notes,
        shipping_destination=payload.shipping_destination,
        courier=payload.courier,
        payment_method=payload.payment_method,
        subtotal=payload.subtotal,
        shipping_cost=payload.shipping_cost,
        discount_amount=payload.discount_amount,
        grand_total=payload.grand_total,
        status="Sedang Dikemas",
        items_json=json.dumps(items_dict_list)
    )

    db.add(order)
    db.commit()
    db.refresh(order)
    return order

@router.get("", response_model=List[OrderOut])
def list_orders(db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.created_at.desc()).limit(20).all()

@router.get("/{order_number}")
def get_order_by_number(order_number: str, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan.")
    return {
        "id": order.id,
        "order_number": order.order_number,
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "customer_address": order.customer_address,
        "city": order.city,
        "grand_total": order.grand_total,
        "status": order.status,
        "items": order.items,
        "payment_method": order.payment_method,
        "created_at": order.created_at
    }
