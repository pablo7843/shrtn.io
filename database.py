"""
database.py — configura la conexión con SQLite usando SQLAlchemy.

Conceptos FastAPI aquí:
- Session como dependencia inyectable (ver get_db)
- El patrón yield en dependencias para manejar recursos
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DATABASE_URL = "sqlite:///./urls.db"

# check_same_thread=False es necesario solo para SQLite en FastAPI
# (FastAPI puede atender requests en distintos threads)
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """
    Dependencia que provee una sesión de BD por request.
    El bloque finally garantiza que la sesión siempre se cierre,
    incluso si ocurre un error. FastAPI llama esto automáticamente.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
