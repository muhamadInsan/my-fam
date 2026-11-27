import hashlib
import hmac
import os
import secrets


_TOKEN_SECRET = os.getenv("MYFAM_TOKEN_SECRET")
if _TOKEN_SECRET and len(_TOKEN_SECRET) < 32:
    raise RuntimeError("MYFAM_TOKEN_SECRET must contain at least 32 characters.")
if not _TOKEN_SECRET:
    _TOKEN_SECRET = secrets.token_hex(32)

_TOKEN_SECRET_BYTES = _TOKEN_SECRET.encode("utf-8")


def make_token(user_id: int) -> str:
    nonce = secrets.token_hex(16)
    message = f"{user_id}_{nonce}"
    signature = hmac.new(_TOKEN_SECRET_BYTES, message.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"myfam_token_{message}_{signature}"


def get_token_user_id(token: str) -> int | None:
    parts = token.split("_")
    if len(parts) != 5 or parts[:2] != ["myfam", "token"]:
        return None

    _, _, raw_user_id, nonce, signature = parts
    try:
        user_id = int(raw_user_id)
    except ValueError:
        return None
    if user_id < 1 or len(nonce) != 32:
        return None

    message = f"{raw_user_id}_{nonce}"
    expected_signature = hmac.new(
        _TOKEN_SECRET_BYTES, message.encode("utf-8"), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(signature, expected_signature):
        return None
    return user_id
