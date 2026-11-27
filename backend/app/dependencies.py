from fastapi import Depends, HTTPException, Header
from sqlalchemy.orm import Session
from .database import get_db
from .models import User
from typing import Optional
from .security import get_token_user_id

def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Sesi tidak valid. Silakan masuk kembali.")

    user_id = get_token_user_id(authorization.removeprefix("Bearer ").strip())
    if user_id is None:
        raise HTTPException(status_code=401, detail="Sesi tidak valid. Silakan masuk kembali.")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="Sesi tidak valid. Silakan masuk kembali.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Akun dinonaktifkan.")
    return user


def admin_required(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Akses admin diperlukan.")
    return user
