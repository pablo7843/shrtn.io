from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text

import models
from database import engine
from i18n import http_error, validation_error
from router import router
from security import limiter

STATIC_DIR = Path(__file__).parent / "static"


def _run_migrations() -> None:
    """Añade columnas nuevas sin borrar datos. En producción: usar Alembic."""
    with engine.connect() as conn:
        url_cols = {r[1] for r in conn.execute(text("PRAGMA table_info(urls)")).fetchall()}
        if "user_id" not in url_cols:
            conn.execute(text("ALTER TABLE urls ADD COLUMN user_id INTEGER REFERENCES users(id)"))

        user_cols = {r[1] for r in conn.execute(text("PRAGMA table_info(users)")).fetchall()}
        if "username" not in user_cols:
            conn.execute(text("ALTER TABLE users ADD COLUMN username VARCHAR(30)"))

        conn.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    models.Base.metadata.create_all(bind=engine)
    _run_migrations()
    yield


app = FastAPI(
    title="SHRTN.io",
    description="URL shortener with user accounts · Acortador de URLs con autenticación por usuarios.",
    version="2.1.0",
    lifespan=lifespan,
)

# ── RATE LIMITER ──────────────────────────────────────────
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── IDIOMA DE LOS ERRORES ─────────────────────────────────
app.add_exception_handler(HTTPException, http_error)
app.add_exception_handler(RequestValidationError, validation_error)

# ── CORS ──────────────────────────────────────────────────
# En producción: reemplaza ["*"] con el dominio real de tu frontend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# ── SECURITY HEADERS ──────────────────────────────────────
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    # Elimina el header que revela el servidor
    try:
        del response.headers["server"]
    except KeyError:
        pass
    return response

app.include_router(router)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/", tags=["ui"], include_in_schema=False)
def serve_ui():
    return FileResponse(STATIC_DIR / "index.html")
