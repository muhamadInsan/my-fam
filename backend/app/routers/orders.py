import hashlib
import hmac
import base64
import json
import logging
import uuid
from datetime import datetime, timedelta
from decimal import Decimal, InvalidOperation
from typing import List
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import APIRouter, Depends, HTTPException, Request as FastAPIRequest
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..dependencies import admin_required, get_current_user
from ..models import Order, Product, User, Voucher
from ..schemas import (
    OrderCreate,
    OrderOut,
    OrderPaymentStatusOut,
    PaymentCheckoutOut,
    UserOrderOut,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/orders", tags=["Orders"])

SNAP_SANDBOX_URL = "https://app.sandbox.midtrans.com/snap/v1/transactions"
SNAP_PRODUCTION_URL = "https://app.midtrans.com/snap/v1/transactions"
PAYMENT_OPTIONS = {
    "qris": ["qris"],
    "virtual_account": ["bca_va", "bni_va", "bri_va", "permata_va", "other_va"],
    "ewallet": ["gopay", "shopeepay", "dana", "ovo"],
}


def _create_midtrans_transaction(order_number: str, amount: int, customer: dict, payment_method: str) -> dict:
    if not settings.MIDTRANS_SERVER_KEY:
        raise HTTPException(status_code=503, detail="Pembayaran belum dikonfigurasi.")

    url = SNAP_PRODUCTION_URL if settings.MIDTRANS_IS_PRODUCTION else SNAP_SANDBOX_URL
    credentials = f"{settings.MIDTRANS_SERVER_KEY}:".encode()
    request = Request(
        url,
        data=json.dumps({
            "transaction_details": {
                "order_id": order_number,
                "gross_amount": amount,
            },
            "customer_details": customer,
            "enabled_payments": PAYMENT_OPTIONS[payment_method],
            "expiry": {"unit": "day", "duration": 1},
        }).encode(),
        headers={
            "Authorization": f"Basic {base64.b64encode(credentials).decode()}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=15) as response:
            result = json.loads(response.read())
    except HTTPError as exc:
        response_body = exc.read().decode("utf-8", errors="replace")
        try:
            provider_error = json.loads(response_body)
        except json.JSONDecodeError:
            provider_error = {}
        logger.warning(
            "Midtrans Snap rejected checkout with HTTP %s: %s",
            exc.code,
            provider_error.get("error", "provider error"),
        )
        if exc.code == 403 and provider_error.get("error") == "Access denied":
            detail = (
                "Endpoint Midtrans Snap Sandbox menolak request (HTTP 403 Access denied), "
                "meskipun Server Key diterima oleh Core API. Pastikan Server Key dan Client "
                "Key berasal dari merchant Sandbox yang sama dan akses API Snap tersedia. "
                "Jika sudah sesuai, minta dukungan Midtrans memeriksa akses endpoint Snap."
            )
        elif exc.code == 401:
            detail = "Midtrans menolak autentikasi. Periksa Server Key Sandbox di file .env."
        elif exc.code == 402:
            detail = "Akun Midtrans belum memiliki akses ke metode pembayaran yang dipilih."
        else:
            detail = f"Midtrans menolak pembuatan transaksi (HTTP {exc.code})."
        raise HTTPException(status_code=502, detail=detail) from exc
    except (URLError, TimeoutError, json.JSONDecodeError) as exc:
        logger.exception("Could not create Midtrans transaction")
        raise HTTPException(status_code=502, detail="Penyedia pembayaran tidak dapat dijangkau.") from exc

    if not isinstance(result, dict) or not result.get("token") or not result.get("redirect_url"):
        logger.error("Midtrans response did not contain a Snap token and redirect URL")
        raise HTTPException(status_code=502, detail="Respons penyedia pembayaran tidak valid.")
    return result


def _server_price(db: Session, payload: OrderCreate) -> tuple[list[dict], int]:
    items = []
    subtotal = 0
    quantities: dict[str, int] = {}
    for requested_item in payload.items:
        quantities[requested_item.product_id] = (
            quantities.get(requested_item.product_id, 0) + requested_item.quantity
        )
    if any(quantity > 50 for quantity in quantities.values()):
        raise HTTPException(status_code=400, detail="Jumlah produk melebihi batas pesanan.")

    for product_id, quantity in quantities.items():
        product = db.query(Product).filter(
            Product.id == product_id,
            Product.status == "Aktif",
        ).first()
        if not product:
            raise HTTPException(status_code=400, detail="Salah satu produk tidak tersedia.")
        if product.stock is not None and product.stock < quantity:
            raise HTTPException(status_code=400, detail=f"Stok {product.title} tidak mencukupi.")
        if product.price is None or product.price <= 0:
            raise HTTPException(status_code=400, detail=f"Harga {product.title} tidak valid.")

        subtotal += product.price * quantity
        items.append({
            "product_id": product.id,
            "title": product.title,
            "price": product.price,
            "quantity": quantity,
            "img": product.img,
            "product_type": product.product_type,
            "product_type_label": product.product_type_label,
        })
    return items, subtotal


def _payment_status(transaction: dict) -> str:
    transaction_status = transaction.get("transaction_status")
    if transaction_status == "settlement":
        return "paid"
    if transaction_status == "capture":
        return "paid" if transaction.get("fraud_status") == "accept" else "pending"
    if transaction_status == "expire":
        return "expired"
    if transaction_status in {"cancel", "deny"}:
        return "failed"
    return "pending"


@router.post("", response_model=PaymentCheckoutOut, status_code=201)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not settings.MIDTRANS_SERVER_KEY or not settings.MIDTRANS_CLIENT_KEY:
        raise HTTPException(status_code=503, detail="Pembayaran belum dikonfigurasi.")

    items, subtotal = _server_price(db, payload)
    shipping_cost = 0 if payload.shipping_destination == "jawa" else 35000
    discount_amount = 0
    if payload.promo_code:
        voucher = db.query(Voucher).filter(
            func.upper(Voucher.code) == payload.promo_code.strip().upper(),
            Voucher.is_active.is_(True),
        ).first()
        if not voucher or subtotal < (voucher.min_spend or 0):
            raise HTTPException(status_code=400, detail="Kode voucher tidak valid untuk pesanan ini.")
        discount_amount = min(max(voucher.amount or 0, 0), subtotal)
        if voucher.free_shipping:
            shipping_cost = 0

    grand_total = subtotal + shipping_cost - discount_amount
    if grand_total <= 0:
        raise HTTPException(status_code=400, detail="Total pembayaran harus lebih dari Rp 0.")
    order_number = f"MYFAM-{uuid.uuid4().hex.upper()}"
    payment_expires_at = datetime.utcnow() + timedelta(days=1)
    order = Order(
        order_number=order_number,
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        customer_address=payload.customer_address.strip(),
        city=payload.city.strip(),
        postal_code=payload.postal_code,
        notes=payload.notes,
        shipping_destination=payload.shipping_destination,
        courier=payload.courier,
        payment_method=payload.payment_method,
        subtotal=subtotal,
        shipping_cost=shipping_cost,
        discount_amount=discount_amount,
        grand_total=grand_total,
        status="Menunggu Pembayaran",
        payment_status="pending",
        payment_expires_at=payment_expires_at,
        user_id=current_user.id,
        items_json=json.dumps(items),
    )
    db.add(order)
    try:
        db.flush()
        first_name, _, last_name = order.customer_name.partition(" ")
        transaction = _create_midtrans_transaction(
            order_number,
            grand_total,
            {
                "first_name": first_name,
                "last_name": last_name,
                "phone": order.customer_phone,
            },
            payload.payment_method,
        )
        order.midtrans_snap_token = transaction["token"]
        order.payment_redirect_url = transaction["redirect_url"]
        order.payment_updated_at = datetime.utcnow()
        db.commit()
        db.refresh(order)
    except Exception:
        db.rollback()
        raise

    return PaymentCheckoutOut(
        order_number=order.order_number,
        subtotal=order.subtotal,
        shipping_cost=order.shipping_cost,
        discount_amount=order.discount_amount,
        grand_total=order.grand_total,
        status=order.status,
        payment_status=order.payment_status,
        payment_method=order.payment_method,
        snap_token=order.midtrans_snap_token,
        redirect_url=order.payment_redirect_url,
        client_key=settings.MIDTRANS_CLIENT_KEY,
        is_production=settings.MIDTRANS_IS_PRODUCTION,
        payment_expires_at=order.payment_expires_at,
    )


@router.get("/payment-config")
def get_payment_config():
    if not settings.MIDTRANS_SERVER_KEY or not settings.MIDTRANS_CLIENT_KEY:
        raise HTTPException(status_code=503, detail="Pembayaran belum dikonfigurasi.")
    return {
        "client_key": settings.MIDTRANS_CLIENT_KEY,
        "is_production": settings.MIDTRANS_IS_PRODUCTION,
    }


@router.post("/midtrans/notification")
async def midtrans_notification(request: FastAPIRequest, db: Session = Depends(get_db)):
    transaction = await request.json()
    required_fields = ("order_id", "status_code", "gross_amount", "signature_key")
    if any(not transaction.get(field) for field in required_fields):
        raise HTTPException(status_code=400, detail="Notifikasi pembayaran tidak lengkap.")
    if not settings.MIDTRANS_SERVER_KEY:
        raise HTTPException(status_code=503, detail="Verifikasi pembayaran belum dikonfigurasi.")

    expected_signature = hashlib.sha512(
        f"{transaction['order_id']}{transaction['status_code']}"
        f"{transaction['gross_amount']}{settings.MIDTRANS_SERVER_KEY}".encode()
    ).hexdigest()
    if not hmac.compare_digest(expected_signature, transaction["signature_key"]):
        raise HTTPException(status_code=403, detail="Signature pembayaran tidak valid.")

    order = db.query(Order).filter(
        Order.order_number == transaction["order_id"]
    ).with_for_update().first()
    if not order:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan.")
    try:
        reported_amount = Decimal(str(transaction["gross_amount"]))
    except InvalidOperation as exc:
        raise HTTPException(status_code=400, detail="Nominal pembayaran tidak valid.") from exc
    if reported_amount != Decimal(order.grand_total):
        raise HTTPException(status_code=400, detail="Nominal pembayaran tidak sesuai.")

    incoming_status = _payment_status(transaction)
    current_status = order.payment_status or "pending"
    if current_status != "paid" and not (
        current_status in {"expired", "failed"} and incoming_status == "pending"
    ):
        order.payment_status = incoming_status
        order.status = {
            "paid": "Sedang Dikemas",
            "pending": "Menunggu Pembayaran",
            "expired": "Pembayaran Kedaluwarsa",
            "failed": "Pembayaran Gagal",
        }[incoming_status]
        order.payment_updated_at = datetime.utcnow()
    order.midtrans_transaction_id = transaction.get("transaction_id") or order.midtrans_transaction_id
    order.payment_type = transaction.get("payment_type") or order.payment_type
    db.commit()
    return {"received": True}


@router.get("/mine", response_model=List[UserOrderOut])
def list_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "order_number": order.order_number,
            "subtotal": order.subtotal,
            "shipping_cost": order.shipping_cost,
            "discount_amount": order.discount_amount,
            "grand_total": order.grand_total,
            "status": order.status,
            "payment_status": order.payment_status,
            "payment_method": order.payment_method,
            "payment_type": order.payment_type,
            "payment_expires_at": order.payment_expires_at,
            "snap_token": order.midtrans_snap_token if order.payment_status == "pending" else None,
            "items": order.items,
            "created_at": order.created_at,
        }
        for order in orders
    ]


@router.get("", response_model=List[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    _admin: User = Depends(admin_required),
):
    return db.query(Order).order_by(Order.created_at.desc()).limit(20).all()


@router.get("/{order_number}/payment-status", response_model=OrderPaymentStatusOut)
def get_payment_status(
    order_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order or (order.user_id != current_user.id and current_user.role != "admin"):
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan.")
    return order


@router.get("/{order_number}")
def get_order_by_number(
    order_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order or (order.user_id != current_user.id and current_user.role != "admin"):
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
        "payment_status": order.payment_status,
        "created_at": order.created_at,
    }
