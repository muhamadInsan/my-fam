import hashlib
import hmac
import json
import secrets
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from ..database import get_db
from ..models import User
from ..dependencies import admin_required, get_current_user
from ..security import make_token
from ..schemas import (
    AdminUserCreate,
    AdminUserOut,
    AdminUserUpdate,
    UserRegisterRequest,
    UserLoginRequest,
    UserUpdateRequest,
    UserOut,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 310_000)
    return f"pbkdf2_sha256${salt.hex()}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    if stored_hash.startswith("pbkdf2_sha256$"):
        try:
            _, salt_hex, digest_hex = stored_hash.split("$", 2)
            salt = bytes.fromhex(salt_hex)
            expected = bytes.fromhex(digest_hex)
        except ValueError:
            return False
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 310_000)
        return hmac.compare_digest(actual, expected)

    legacy_hash = hashlib.sha256((password + "myfam_secure_salt_2026").encode("utf-8")).hexdigest()
    return hmac.compare_digest(stored_hash, legacy_hash)


def _clean_phone(phone: str) -> str:
    return phone.strip().replace(" ", "").replace("-", "")


def _clean_email(email: str | None) -> str | None:
    return email.strip().lower() if email and email.strip() else None


def _assert_unique_contact(db: Session, phone: str, email: str | None, user_id: int | None = None):
    duplicate_phone = db.query(User).filter(User.phone == phone)
    if user_id is not None:
        duplicate_phone = duplicate_phone.filter(User.id != user_id)
    if duplicate_phone.first():
        raise HTTPException(status_code=409, detail="Nomor WhatsApp sudah digunakan akun lain.")

    if email:
        duplicate_email = db.query(User).filter(User.email == email)
        if user_id is not None:
            duplicate_email = duplicate_email.filter(User.id != user_id)
        if duplicate_email.first():
            raise HTTPException(status_code=409, detail="Email sudah digunakan akun lain.")


def _prevent_last_admin_removal(db: Session, target: User, role: str, is_active: bool):
    if target.role == "admin" and target.is_active and (role != "admin" or not is_active):
        admins = (
            db.query(User)
            .filter(User.role == "admin", User.is_active.is_(True))
            .with_for_update()
            .all()
        )
        if len(admins) <= 1:
            raise HTTPException(
                status_code=400,
                detail="Tidak dapat menonaktifkan atau menurunkan role admin aktif terakhir.",
            )

@router.post("/register", response_model=UserOut)
def register(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    clean_phone = payload.phone.strip().replace(" ", "").replace("-", "")

    # Check if user with same phone already exists
    existing = db.query(User).filter(User.phone == clean_phone).first()
    if existing:
        raise HTTPException(status_code=400, detail="Nomor WhatsApp sudah terdaftar. Silakan masuk.")

    if payload.email and payload.email.strip():
        existing_email = db.query(User).filter(User.email == payload.email.strip().lower()).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="Email sudah terdaftar. Silakan masuk.")

    user = User(
        name=payload.name.strip(),
        phone=clean_phone,
        email=payload.email.strip().lower() if payload.email else None,
        password_hash=hash_password(payload.password),
        child_ages_json=json.dumps(payload.child_ages or []),
        role="user"
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = make_token(user.id)
    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=token
    )

@router.post("/login", response_model=UserOut)
def login(payload: UserLoginRequest, db: Session = Depends(get_db)):
    identifier = payload.identifier.strip()
    is_email = "@" in identifier
    lookup_identifier = identifier.lower() if is_email else _clean_phone(identifier)

    user = db.query(User).filter(
        (User.phone == lookup_identifier) | (User.email == lookup_identifier)
    ).first()

    if payload.mode == "otp":
        raise HTTPException(status_code=501, detail="Login OTP belum tersedia. Silakan masuk dengan kata sandi.")
    if not user or not payload.password or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Email/nomor atau kata sandi tidak valid.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Akun dinonaktifkan.")
    if not user.password_hash.startswith("pbkdf2_sha256$"):
        user.password_hash = hash_password(payload.password)
        db.commit()

    token = make_token(user.id)
    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=token
    )

@router.get("/me", response_model=UserOut)
def get_me(user: User = Depends(get_current_user), authorization: str = Header(...)):
    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=authorization.removeprefix("Bearer ").strip()
    )


@router.get("/admin/users", response_model=list[AdminUserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(admin_required)):
    return db.query(User).order_by(User.created_at.desc(), User.id.desc()).all()


@router.post("/admin/users", response_model=AdminUserOut, status_code=201)
def create_managed_user(
    payload: AdminUserCreate,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    clean_phone = _clean_phone(payload.phone)
    clean_email = _clean_email(payload.email)
    if not clean_phone:
        raise HTTPException(status_code=400, detail="Nomor WhatsApp wajib diisi.")
    if not payload.name.strip():
        raise HTTPException(status_code=400, detail="Nama wajib diisi.")
    if len(payload.password.strip()) < 8:
        raise HTTPException(status_code=400, detail="Kata sandi minimal 8 karakter.")
    _assert_unique_contact(db, clean_phone, clean_email)

    user = User(
        name=payload.name.strip(),
        phone=clean_phone,
        email=clean_email,
        password_hash=hash_password(payload.password.strip()),
        child_ages_json="[]",
        role=payload.role,
        is_active=True,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Nomor WhatsApp atau email sudah digunakan.")
    db.refresh(user)
    return user


@router.patch("/admin/users/{user_id}", response_model=AdminUserOut)
def update_managed_user(
    user_id: int,
    payload: AdminUserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User tidak ditemukan")

    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=400, detail="Tidak ada perubahan yang dikirim.")
    if any(
        updates.get(field) is None
        for field in ("name", "phone", "password", "role", "is_active")
        if field in updates
    ):
        raise HTTPException(status_code=400, detail="Nilai perubahan akun tidak boleh kosong.")
    next_role = updates.get("role", user.role)
    next_active = updates.get("is_active", user.is_active)
    if user.id == current_user.id and (next_role != "admin" or not next_active):
        raise HTTPException(status_code=400, detail="Anda tidak dapat mengubah role atau menonaktifkan akun sendiri.")
    _prevent_last_admin_removal(db, user, next_role, next_active)

    if "name" in updates:
        name = updates["name"].strip()
        if not name:
            raise HTTPException(status_code=400, detail="Nama tidak boleh kosong.")
        user.name = name
    if "phone" in updates:
        phone = _clean_phone(updates["phone"])
        if not phone:
            raise HTTPException(status_code=400, detail="Nomor WhatsApp tidak boleh kosong.")
        _assert_unique_contact(db, phone, None, user.id)
        user.phone = phone
    if "email" in updates:
        email = _clean_email(updates["email"])
        _assert_unique_contact(db, user.phone, email, user.id)
        user.email = email
    if "password" in updates:
        password = updates["password"].strip()
        if len(password) < 8:
            raise HTTPException(status_code=400, detail="Kata sandi minimal 8 karakter.")
        user.password_hash = hash_password(password)
    user.role = next_role
    user.is_active = next_active
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Nomor WhatsApp atau email sudah digunakan.")
    db.refresh(user)
    return user


@router.post("/admin/create", response_model=UserOut)
def create_admin(
    payload: UserRegisterRequest,
    db: Session = Depends(get_db),
    _: User = Depends(admin_required),
):
    clean_phone = _clean_phone(payload.phone)
    clean_email = _clean_email(payload.email)
    if not payload.name.strip() or not clean_phone:
        raise HTTPException(status_code=400, detail="Nama dan nomor WhatsApp wajib diisi.")
    _assert_unique_contact(db, clean_phone, clean_email)
    user = User(
        name=payload.name.strip(),
        phone=clean_phone,
        email=clean_email,
        password_hash=hash_password(payload.password),
        child_ages_json=json.dumps(payload.child_ages or []),
        role="admin",
        is_active=True,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Nomor WhatsApp atau email sudah digunakan.")
    db.refresh(user)
    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=make_token(user.id),
    )


@router.put("/admin/deactivate/{user_id}", response_model=UserOut)
def deactivate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User tidak ditemukan")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Anda tidak dapat menonaktifkan akun sendiri.")
    _prevent_last_admin_removal(db, user, user.role, False)
    user.is_active = False
    db.commit()
    db.refresh(user)
    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=None,
    )

@router.put("/me", response_model=UserOut)
def update_profile(
    payload: UserUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if payload.name is not None and payload.name.strip():
        user.name = payload.name.strip()

    if payload.phone is not None and payload.phone.strip():
        clean_phone = payload.phone.strip().replace(" ", "").replace("-", "")
        if clean_phone != user.phone:
            existing = db.query(User).filter(User.phone == clean_phone).first()
            if existing and existing.id != user.id:
                raise HTTPException(status_code=400, detail="Nomor WhatsApp sudah digunakan akun lain.")
            user.phone = clean_phone

    if payload.email is not None:
        clean_email = payload.email.strip().lower() if payload.email.strip() else None
        if clean_email and clean_email != user.email:
            existing_email = db.query(User).filter(User.email == clean_email).first()
            if existing_email and existing_email.id != user.id:
                raise HTTPException(status_code=400, detail="Email sudah digunakan akun lain.")
            user.email = clean_email
        elif clean_email is None:
            user.email = None

    if payload.child_ages is not None:
        user.child_ages = payload.child_ages

    if payload.password is not None and payload.password.strip():
        user.password_hash = hash_password(payload.password.strip())

    db.commit()
    db.refresh(user)

    return UserOut(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        child_ages=user.child_ages,
        role=user.role,
        token=None
    )
