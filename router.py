from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

import crud
from auth import create_access_token, get_current_user, hash_password, verify_password
from database import get_db
from models import User
from schemas import Token, URLCreate, URLResponse, URLStats, UserCreate, UserLogin, UserResponse, UserUpdate
from security import limiter

router = APIRouter()


# ── AUTH ──────────────────────────────────────────────────

@router.post(
    "/auth/register",
    response_model=Token,
    status_code=status.HTTP_201_CREATED,
    tags=["auth"],
)
@limiter.limit("5/minute")
def register(request: Request, payload: UserCreate, db: Session = Depends(get_db)):
    if crud.get_user_by_email(db, payload.email):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe una cuenta con ese email")
    if crud.get_user_by_username(db, payload.username):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ese username ya está en uso")
    user = crud.create_user(db, payload.username, payload.email, hash_password(payload.password))
    return Token(access_token=create_access_token(user.id))


@router.post(
    "/auth/login",
    response_model=Token,
    tags=["auth"],
)
@limiter.limit("10/minute")
def login(request: Request, payload: UserLogin, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email o contraseña incorrectos")
    return Token(access_token=create_access_token(user.id))


@router.get("/auth/me", response_model=UserResponse, tags=["auth"])
def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/auth/me", response_model=UserResponse, tags=["auth"])
def update_me(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.username and payload.username != current_user.username:
        if crud.get_user_by_username(db, payload.username):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ese username ya está en uso")

    new_hash = None
    if payload.new_password:
        if not verify_password(payload.current_password, current_user.hashed_password):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="La contraseña actual es incorrecta")
        new_hash = hash_password(payload.new_password)

    return crud.update_user(db, current_user, username=payload.username, new_hashed_password=new_hash)


# ── URLS (protegidas) ─────────────────────────────────────

@router.post(
    "/urls",
    response_model=URLResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["urls"],
)
@limiter.limit("30/minute")
def create_url(
    request: Request,
    payload: URLCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        url = crud.create_short_url(
            db=db,
            original_url=str(payload.original_url),
            user_id=current_user.id,
            custom_code=payload.custom_code,
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    return URLResponse(
        id=url.id,
        original_url=url.original_url,
        short_code=url.short_code,
        created_at=url.created_at,
        is_active=url.is_active,
        total_clicks=0,
    )


@router.get("/urls", response_model=list[URLResponse], tags=["urls"])
def list_urls(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    urls = crud.get_all_urls(db, user_id=current_user.id, skip=skip, limit=limit)
    return [
        URLResponse(
            id=u.id,
            original_url=u.original_url,
            short_code=u.short_code,
            created_at=u.created_at,
            is_active=u.is_active,
            total_clicks=len(u.clicks),
        )
        for u in urls
    ]


@router.get("/urls/{short_code}/stats", response_model=URLStats, tags=["urls"])
def get_stats(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stats = crud.get_url_stats(db, short_code, user_id=current_user.id)
    if not stats:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"No se encontró /{short_code}")
    return stats


@router.delete("/urls/{short_code}", status_code=status.HTTP_204_NO_CONTENT, tags=["urls"])
def delete_url(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    url = crud.deactivate_url(db, short_code, user_id=current_user.id)
    if not url:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"No se encontró /{short_code}")


# ── REDIRECT (público) ────────────────────────────────────

@router.get("/{short_code}", response_class=RedirectResponse, tags=["redirect"])
@limiter.limit("60/minute")
def redirect_to_url(short_code: str, request: Request, db: Session = Depends(get_db)):
    url = crud.get_url_by_code(db, short_code)
    if not url:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"El código '{short_code}' no existe")
    crud.register_click(db, url, request.headers.get("user-agent"), request.headers.get("referer"))
    return RedirectResponse(url=url.original_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
