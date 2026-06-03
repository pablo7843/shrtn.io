import re
from datetime import datetime

from pydantic import BaseModel, HttpUrl, field_validator, model_validator


# ── AUTH ──────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    confirm_password: str

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3 or len(v) > 20:
            raise ValueError("El username debe tener entre 3 y 20 caracteres")
        if not re.fullmatch(r"[a-zA-Z0-9_]+", v):
            raise ValueError("El username solo puede contener letras, números y guiones bajos")
        return v.lower()

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if len(v) > 254:
            raise ValueError("Email demasiado largo")
        # RFC 5322 simplificado: local@domain.tld
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]{2,}", v):
            raise ValueError("Email inválido")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres")
        if len(v) > 128:
            raise ValueError("Contraseña demasiado larga")
        if not re.search(r"[A-Za-z]", v):
            raise ValueError("La contraseña debe contener al menos una letra")
        if not re.search(r"[0-9]", v):
            raise ValueError("La contraseña debe contener al menos un número")
        return v

    @model_validator(mode="after")
    def passwords_match(self) -> "UserCreate":
        if self.password != self.confirm_password:
            raise ValueError("Las contraseñas no coinciden")
        return self


class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def sanitize_email(cls, v: str) -> str:
        return v.strip().lower()[:254]

    @field_validator("password")
    @classmethod
    def sanitize_password(cls, v: str) -> str:
        # No transformamos la contraseña, solo limitamos tamaño para evitar bcrypt DoS
        if len(v) > 128:
            raise ValueError("Contraseña inválida")
        return v


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    username: str | None
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    username: str | None = None
    current_password: str | None = None
    new_password: str | None = None
    confirm_new_password: str | None = None

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 3 or len(v) > 20:
            raise ValueError("El username debe tener entre 3 y 20 caracteres")
        if not re.fullmatch(r"[a-zA-Z0-9_]+", v):
            raise ValueError("Solo letras, números y guiones bajos")
        return v.lower()

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str | None) -> str | None:
        if v is None:
            return v
        if len(v) < 8:
            raise ValueError("Mínimo 8 caracteres")
        if len(v) > 128:
            raise ValueError("Contraseña demasiado larga")
        if not re.search(r"[A-Za-z]", v):
            raise ValueError("Debe contener al menos una letra")
        if not re.search(r"[0-9]", v):
            raise ValueError("Debe contener al menos un número")
        return v

    @model_validator(mode="after")
    def validate_password_change(self) -> "UserUpdate":
        if self.new_password:
            if not self.current_password:
                raise ValueError("Debes indicar tu contraseña actual")
            if self.new_password != self.confirm_new_password:
                raise ValueError("Las contraseñas nuevas no coinciden")
        return self


# ── URLS ──────────────────────────────────────────────────

class URLCreate(BaseModel):
    original_url: HttpUrl
    custom_code: str | None = None

    @field_validator("original_url", mode="before")
    @classmethod
    def validate_url_length(cls, v: str) -> str:
        if len(str(v)) > 2048:
            raise ValueError("La URL es demasiado larga (máx. 2048 caracteres)")
        return v

    @field_validator("custom_code")
    @classmethod
    def validate_custom_code(cls, v: str | None) -> str | None:
        if v is None:
            return v
        v = v.strip()
        if len(v) < 3 or len(v) > 20:
            raise ValueError("El código debe tener entre 3 y 20 caracteres")
        if not re.fullmatch(r"[a-zA-Z0-9_-]+", v):
            raise ValueError("El código solo puede contener letras, números, - y _")
        return v.lower()


class URLResponse(BaseModel):
    id: int
    original_url: str
    short_code: str
    created_at: datetime
    is_active: bool
    total_clicks: int = 0

    model_config = {"from_attributes": True}


class ClickInfo(BaseModel):
    clicked_at: datetime
    user_agent: str | None
    referer: str | None

    model_config = {"from_attributes": True}


class URLStats(BaseModel):
    short_code: str
    original_url: str
    created_at: datetime
    is_active: bool
    total_clicks: int
    recent_clicks: list[ClickInfo]

    model_config = {"from_attributes": True}
