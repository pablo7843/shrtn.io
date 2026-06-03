import random
import string

from sqlalchemy.orm import Session

from models import URL, Click, User

_SHORT_CODE_CHARS = string.ascii_lowercase + string.digits


# ── USUARIOS ──────────────────────────────────────────────

def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str) -> User | None:
    return db.query(User).filter(User.username == username).first()


def create_user(db: Session, username: str, email: str, hashed_password: str) -> User:
    user = User(username=username, email=email, hashed_password=hashed_password)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def update_user(
    db: Session,
    user: User,
    username: str | None = None,
    new_hashed_password: str | None = None,
) -> User:
    if username is not None:
        user.username = username
    if new_hashed_password is not None:
        user.hashed_password = new_hashed_password
    db.commit()
    db.refresh(user)
    return user


# ── URLS ──────────────────────────────────────────────────

def _generate_short_code(length: int = 6) -> str:
    return "".join(random.choices(_SHORT_CODE_CHARS, k=length))


def get_url_by_code(db: Session, short_code: str) -> URL | None:
    """Pública: usada por el redirect. No filtra por usuario."""
    return (
        db.query(URL)
        .filter(URL.short_code == short_code, URL.is_active == True)
        .first()
    )


def get_all_urls(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> list[URL]:
    return (
        db.query(URL)
        .filter(URL.user_id == user_id, URL.is_active == True)
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_short_url(
    db: Session, original_url: str, user_id: int, custom_code: str | None = None
) -> URL:
    if custom_code:
        if db.query(URL).filter(URL.short_code == custom_code).first():
            raise ValueError(f"El código '{custom_code}' ya está en uso")
        short_code = custom_code
    else:
        for _ in range(10):
            short_code = _generate_short_code()
            if not db.query(URL).filter(URL.short_code == short_code).first():
                break
        else:
            raise RuntimeError("No se pudo generar un código único. Intenta de nuevo.")

    url = URL(original_url=original_url, short_code=short_code, user_id=user_id)
    db.add(url)
    db.commit()
    db.refresh(url)
    return url


def register_click(
    db: Session, url: URL, user_agent: str | None, referer: str | None
) -> None:
    # Truncar al límite definido en el modelo para prevenir payloads enormes
    click = Click(
        url_id=url.id,
        user_agent=(user_agent or "")[:512] or None,
        referer=(referer or "")[:2048] or None,
    )
    db.add(click)
    db.commit()


def get_url_stats(db: Session, short_code: str, user_id: int) -> dict | None:
    url = db.query(URL).filter(URL.short_code == short_code, URL.user_id == user_id).first()
    if not url:
        return None
    recent = sorted(url.clicks, key=lambda c: c.clicked_at, reverse=True)[:10]
    return {
        "short_code": url.short_code,
        "original_url": url.original_url,
        "created_at": url.created_at,
        "is_active": url.is_active,
        "total_clicks": len(url.clicks),
        "recent_clicks": recent,
    }


def deactivate_url(db: Session, short_code: str, user_id: int) -> URL | None:
    url = db.query(URL).filter(URL.short_code == short_code, URL.user_id == user_id).first()
    if not url:
        return None
    url.is_active = False
    db.commit()
    db.refresh(url)
    return url
