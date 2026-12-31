<div align="center">
<a href="https://pcliment.is-a.dev/es/"><img src=".github/banner.svg" alt="shrtn.io: una URL larga se acorta sobre un grafico de trafico animado" width="100%"></a>
</div>

[English](README.md) · **Español**

# 🔗 SHRTN.io

### `> URL_SHORTENER_SYSTEM_INITIALIZED`

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Self-hosted](https://img.shields.io/badge/Deploy-Self--hosted-00FF41?style=for-the-badge)](https://github.com/pablo7843/shrtn.io)

**Acortador de URLs full-stack con sistema de usuarios, autenticación JWT, gráficos de tráfico en tiempo real y soporte bilingüe ES/EN. Construido con FastAPI y Vanilla JS.**

[🐛 Reportar Bug](https://github.com/pablo7843/shrtn.io/issues) · [💡 Solicitar Feature](https://github.com/pablo7843/shrtn.io/issues)

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura](#-arquitectura)
- [Seguridad](#-seguridad)
- [Instalación](#-instalación)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Endpoints de la API](#-endpoints-de-la-api)
- [Roadmap](#-roadmap)
- [Autor](#-autor)

---

## 📖 Descripción

SHRTN.io es una aplicación web full-stack que permite acortar URLs con gestión de usuarios completamente aislada. Cada usuario ve y gestiona únicamente sus propios links, con estadísticas de clics detalladas por visita.

El proyecto destaca por su enfoque en seguridad (rate limiting, bcrypt + pre-hash SHA-256, JWT, security headers), su gráfico de tráfico interactivo con animaciones CSS puras, y una interfaz glassmorphic bilingüe construida sin frameworks de frontend.

---

## ✨ Características

- **Autenticación completa** — Registro con username + email + contraseña, login con JWT, sesión persistente.
- **Links privados por usuario** — Cada cuenta gestiona su propio espacio aislado de URLs.
- **Dashboard en tiempo real** — Gráfico de barras animado con eje Y, líneas de referencia y glow en el top link.
- **Estadísticas por link** — Clics totales, fecha de creación, estado activo/inactivo, historial de las últimas 10 visitas con user agent.
- **Códigos personalizados** — El usuario puede definir su propio alias al crear un link.
- **Página de perfil** — Edición de username, cambio de contraseña con validación doble.
- **Bilingüe ES / EN** — Empieza en el idioma del navegador y se cambia sin recargar la página. Los errores de la API también salen en el idioma de la cabecera `Accept-Language`.
- **Redirect público** — Los links acortados funcionan sin autenticación para cualquier visitante.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Uso |
|------|-----------|-----|
| **Backend** | FastAPI (Python) | API REST + documentación Swagger/ReDoc automática |
| **ORM** | SQLAlchemy 2.0 | Modelos y consultas a base de datos |
| **Base de datos** | SQLite | Persistencia local de usuarios, URLs y clics |
| **Autenticación** | python-jose (JWT) | Tokens firmados con expiración de 7 días |
| **Hashing** | bcrypt + SHA-256 | Pre-hash para evitar el límite de 72 bytes de bcrypt |
| **Rate limiting** | slowapi | Límites por IP en endpoints críticos |
| **Frontend** | Vanilla JS + Tailwind CSS | SPA sin frameworks, 3 vistas con sistema i18n |
| **Iconos** | Material Symbols | Iconografía de Google |
| **Fuentes** | Geist + JetBrains Mono | Tipografía técnica y de código |

---

## 🏗️ Arquitectura

```
Browser — Vanilla JS (SPA, 3 vistas)
        │
        ├── Dashboard ──► Gráfico de tráfico + Actividad reciente
        ├── My Links  ──► Tabla con búsqueda + Stats modal
        └── Profile   ──► Editar cuenta + Cambiar contraseña
                │
         Authorization: Bearer <JWT>
                │
           FastAPI App
                │
    ┌───────────┴────────────────┐
    │                            │
SQLAlchemy ORM              slowapi
    │                      (Rate Limiter)
    │
SQLite (urls.db)
    │
    ├── users   (id, username, email, hashed_password)
    ├── urls    (id, original_url, short_code, user_id)
    └── clicks  (id, url_id, clicked_at, user_agent)
```

---

## 🔒 Seguridad

| Medida | Implementación |
|--------|---------------|
| **Hashing de contraseñas** | bcrypt con pre-hash SHA-256 (evita límite de 72 bytes) |
| **Autenticación** | JWT firmado con HS256, con la clave de `SECRET_KEY` |
| **Rate limiting** | Login: 10/min · Registro: 5/min · Crear URL: 30/min · Redirect: 60/min |
| **SQL Injection** | SQLAlchemy ORM — nunca SQL directo con input de usuario |
| **XSS** | `escHtml()` en todo el contenido dinámico del frontend |
| **Security headers** | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy` |
| **Validación** | Pydantic en backend + validación cliente en frontend (doble capa) |
| **Datos externos** | `user_agent` y `referer` truncados a 512/2048 chars al guardar |

---

## 🚀 Instalación

### Prerrequisitos

- Python 3.11+

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/pablo7843/shrtn.io.git
cd shrtn.io

# 2. Crear entorno virtual e instalar dependencias
python -m venv venv
source venv/bin/activate      # Linux / macOS
venv\Scripts\activate         # Windows

pip install -r requirements.txt

# 3. (Opcional) Configurar la clave secreta para JWT
# Por defecto usa una clave de desarrollo. En producción:
export SECRET_KEY="tu_clave_secreta_aqui"   # Linux / macOS
$env:SECRET_KEY="tu_clave_secreta_aqui"     # Windows PowerShell

# 4. Lanzar el servidor
uvicorn main:app --reload --port 8000
```

La app estará disponible en `http://127.0.0.1:8000`

La documentación interactiva de la API en:
- Swagger UI → `http://127.0.0.1:8000/docs`
- ReDoc → `http://127.0.0.1:8000/redoc`

Las pruebas de los idiomas se lanzan con `python -m unittest` (necesitan además `httpx`).

---

## 📂 Estructura del Proyecto

```
shrtn.io/
├── main.py              # Punto de entrada FastAPI, middlewares, lifespan
├── router.py            # Endpoints: /auth/* y /urls/*
├── models.py            # Modelos SQLAlchemy (User, URL, Click)
├── schemas.py           # Schemas Pydantic con validaciones
├── crud.py              # Lógica de acceso a datos
├── auth.py              # JWT: creación, verificación, get_current_user
├── i18n.py              # Errores de la API en español o inglés
├── test_i18n.py         # Pruebas del idioma de los errores
├── security.py          # Instancia de slowapi rate limiter
├── database.py          # Configuración de SQLAlchemy y sesión
├── requirements.txt
├── static/
│   ├── index.html       # Estructura HTML de la SPA
│   ├── css/
│   │   └── styles.css   # Estilos personalizados (glassmorphism, animaciones)
│   └── js/
│       ├── tailwind.config.js  # Tema y tokens del design system
│       ├── config.js    # Constantes globales y estado compartido
│       ├── i18n.js      # Traducciones ES/EN + t(), applyI18n(), setLanguage()
│       ├── api.js       # apiCall() con Bearer token + getToken()
│       ├── auth.js      # Login, registro, logout, validaciones de formulario
│       ├── dashboard.js # Carga de datos, gráfico de tráfico, actividad reciente
│       ├── mylinks.js   # Tabla de links, búsqueda, eliminar
│       ├── profile.js   # Perfil, editar username, cambiar contraseña
│       ├── modal.js     # Modal de estadísticas por link
│       └── app.js       # Navegación entre vistas, acortar URL, init
└── .gitignore
```

---

## 📡 Endpoints de la API

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Crear cuenta | ❌ |
| `POST` | `/auth/login` | Iniciar sesión, devuelve JWT | ❌ |
| `GET` | `/auth/me` | Datos del usuario actual | ✅ |
| `PATCH` | `/auth/me` | Actualizar username o contraseña | ✅ |

### URLs

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/urls` | Crear URL acortada | ✅ |
| `GET` | `/urls` | Listar mis URLs | ✅ |
| `GET` | `/urls/{code}/stats` | Estadísticas de un link | ✅ |
| `DELETE` | `/urls/{code}` | Desactivar un link | ✅ |
| `GET` | `/{code}` | Redirigir (público) | ❌ |

---

## 📡 Roadmap

- ✅ Autenticación JWT con registro y login
- ✅ Acortado de URLs con código personalizado
- ✅ Dashboard con gráfico de tráfico animado
- ✅ Estadísticas por link con historial de clics
- ✅ Perfil de usuario con edición de cuenta
- ✅ Rate limiting y security headers
- ✅ Internacionalización ES / EN
- ⬜ Expiración configurable de links
- ⬜ QR code generado para cada link
- ⬜ Exportar estadísticas a CSV
- ⬜ Deploy en producción (Railway / Fly.io)

---

## 👤 Autor

**Pablo Climent**

[![Portfolio](https://img.shields.io/badge/Portfolio-0d1117?style=flat-square&logo=vercel&logoColor=00ff41)](https://pcliment.is-a.dev/es/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pabloclimentsanfelix)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/pablo7843)

---

`SHRTN_SYSTEM: ONLINE` · `AUTH: JWT + BCRYPT` · `RATE_LIMIT: ACTIVE` · `i18n: ES | EN`
