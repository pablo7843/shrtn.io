"""
auth.py — lógica de autenticación: hashing de contraseñas y JWT tokens.

JWT (JSON Web Token): un token firmado que el servidor genera al hacer login.
El cliente lo guarda y lo envía en cada petición para demostrar su identidad.
El servidor verifica la firma sin necesidad de consultar la BD en cada request.
"""

import hashlib
import os
from datetime import datetime, timedelta, timezone

import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from database import get_db
from models import User

# En producción, carga esto desde una variable de entorno:  SECRET_KEY=xxx uvicorn main:app
SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-key-cambia-esto-en-produccion")
ALGORITHM = "HS256"
TOKEN_EXPIRE_DAYS = 7

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def _prehash(password: str) -> bytes:
    """
    bcrypt tiene un límite de 72 bytes. Hacemos un SHA-256 previo para que
    cualquier contraseña (larga o con caracteres multibyte) quede en 64 bytes.
    """
    return hashlib.sha256(password.encode("utf-8")).digest()


def hash_password(password: str) -> str:
    hashed = bcrypt.hashpw(_prehash(password), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(_prehash(plain), hashed.encode("utf-8"))


def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=TOKEN_EXPIRE_DAYS)
    payload = {"sub": str(user_id), "exp": expire}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Dependencia inyectable: FastAPI llama esto automáticamente en cada endpoint
    que la use. Extrae y valida el token, devuelve el usuario o lanza 401.
    """
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido o expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise exc
    except JWTError:
        raise exc

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise exc
    return user
