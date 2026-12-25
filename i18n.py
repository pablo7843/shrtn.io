"""Los errores se escriben en español y salen en el idioma que pide el navegador (Accept-Language)."""
import re

from fastapi import HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

EN = {
    "Token inválido o expirado": "Invalid or expired token",
    "No se pudo generar un código único. Intenta de nuevo.": "Could not generate a unique code. Try again.",
    "Ya existe una cuenta con ese email": "An account with that email already exists",
    "Ese username ya está en uso": "That username is already taken",
    "Email o contraseña incorrectos": "Wrong email or password",
    "La contraseña actual es incorrecta": "The current password is wrong",
    "El username debe tener entre 3 y 20 caracteres": "Username must be between 3 and 20 characters",
    "El username solo puede contener letras, números y guiones bajos": "Username can only contain letters, numbers and underscores",
    "Email demasiado largo": "Email is too long",
    "Email inválido": "Invalid email",
    "La contraseña debe tener al menos 8 caracteres": "Password must have at least 8 characters",
    "La contraseña debe contener al menos una letra": "Password must contain at least one letter",
    "La contraseña debe contener al menos un número": "Password must contain at least one number",
    "Contraseña demasiado larga": "Password is too long",
    "Contraseña inválida": "Invalid password",
    "Las contraseñas no coinciden": "Passwords do not match",
    "Solo letras, números y guiones bajos": "Only letters, numbers and underscores",
    "Mínimo 8 caracteres": "Minimum 8 characters",
    "Debe contener al menos una letra": "Must contain at least one letter",
    "Debe contener al menos un número": "Must contain at least one number",
    "Debes indicar tu contraseña actual": "Enter your current password",
    "Las contraseñas nuevas no coinciden": "The new passwords do not match",
    "La URL es demasiado larga (máx. 2048 caracteres)": "The URL is too long (max. 2048 characters)",
    "El código debe tener entre 3 y 20 caracteres": "The code must be between 3 and 20 characters",
    "El código solo puede contener letras, números, - y _": "The code can only contain letters, numbers, - and _",
}
# Los que llevan dentro el código que se ha pedido.
PATTERNS = [
    (re.compile(r"El código '(.*)' ya está en uso", re.S), r"The code '\1' is already taken"),
    (re.compile(r"El código '(.*)' no existe", re.S), r"The code '\1' does not exist"),
    (re.compile(r"No se encontró /(.*)", re.S), r"/\1 was not found"),
]


def wants_english(request: Request) -> bool:
    """El primer idioma de la cabecera es el preferido. Sin cabecera, español."""
    first = re.split(r"[,;-]", request.headers.get("accept-language", ""))[0].strip().lower()
    return first not in ("", "*", "es")


def translate(message: str) -> str:
    if message in EN:
        return EN[message]
    for pattern, english in PATTERNS:
        if match := pattern.fullmatch(message):
            return match.expand(english)
    return message


async def http_error(request: Request, exc: HTTPException) -> JSONResponse:
    detail = translate(exc.detail) if wants_english(request) and isinstance(exc.detail, str) else exc.detail
    return JSONResponse({"detail": detail}, status_code=exc.status_code, headers=exc.headers)


async def validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = []
    # Sin `input`: devolvería la contraseña que se acaba de escribir. `ctx` lleva la excepción, que no es JSON.
    for error in exc.errors():
        message = error["msg"].removeprefix("Value error, ")
        errors.append({
            "type": error["type"],
            "loc": error["loc"],
            "msg": translate(message) if wants_english(request) else message,
        })
    return JSONResponse({"detail": jsonable_encoder(errors)}, status_code=422)
