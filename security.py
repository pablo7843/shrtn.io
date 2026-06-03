"""
security.py — instancia compartida del rate limiter y utilidades de seguridad.

Separar esto evita imports circulares entre main.py y router.py.
"""

from slowapi import Limiter
from slowapi.util import get_remote_address

# La key_func determina qué identifica al cliente: aquí usamos su IP.
limiter = Limiter(key_func=get_remote_address)
