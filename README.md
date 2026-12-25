<div align="center">
<a href="https://pcliment.is-a.dev/"><img src=".github/banner.svg" alt="shrtn.io: a long URL gets shorter over an animated traffic chart" width="100%"></a>
</div>

**English** · [Español](README.es.md)

# 🔗 SHRTN.io

### `> URL_SHORTENER_SYSTEM_INITIALIZED`

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Self-hosted](https://img.shields.io/badge/Deploy-Self--hosted-00FF41?style=for-the-badge)](https://github.com/pablo7843/shrtn.io)

**Full-stack URL shortener with user accounts, JWT authentication, live traffic charts and English/Spanish support. Built with FastAPI and vanilla JS.**

[🐛 Report a bug](https://github.com/pablo7843/shrtn.io/issues) · [💡 Request a feature](https://github.com/pablo7843/shrtn.io/issues)

---

## 📋 Table of contents

- [Description](#-description)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Security](#-security)
- [Installation](#-installation)
- [Project structure](#-project-structure)
- [API endpoints](#-api-endpoints)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 📖 Description

SHRTN.io is a full-stack web application for shortening URLs, with fully isolated user accounts. Each user sees and manages only their own links, with detailed click statistics for every visit.

The project stands out for its focus on security (rate limiting, bcrypt + SHA-256 pre-hash, JWT, security headers), its interactive traffic chart with pure CSS animations, and a bilingual glassmorphic interface built without frontend frameworks.

---

## ✨ Features

- **Full authentication** — Sign-up with username + email + password, JWT login, persistent session.
- **Private links per user** — Each account manages its own isolated space of URLs.
- **Live dashboard** — Animated bar chart with a Y axis, reference lines and a glow on the top link.
- **Statistics per link** — Total clicks, creation date, active/inactive status, and the last 10 visits with their user agent.
- **Custom codes** — Users can choose their own alias when creating a link.
- **Profile page** — Change your username, and your password with double validation.
- **Bilingual EN / ES** — Starts in the browser's language and switches without reloading the page. API errors also come in the language of the `Accept-Language` header.
- **Public redirect** — Shortened links work without authentication for any visitor.

---

## 🛠️ Tech stack

| Layer | Technology | Use |
|-------|-----------|-----|
| **Backend** | FastAPI (Python) | REST API + automatic Swagger/ReDoc documentation |
| **ORM** | SQLAlchemy 2.0 | Models and database queries |
| **Database** | SQLite | Local storage of users, URLs and clicks |
| **Authentication** | python-jose (JWT) | Signed tokens that expire after 7 days |
| **Hashing** | bcrypt + SHA-256 | Pre-hash to avoid bcrypt's 72-byte limit |
| **Rate limiting** | slowapi | Limits per IP on critical endpoints |
| **Frontend** | Vanilla JS + Tailwind CSS | SPA without frameworks, 3 views with an i18n system |
| **Icons** | Material Symbols | Google's icon set |
| **Fonts** | Geist + JetBrains Mono | Technical and code typography |

---

## 🏗️ Architecture

```
Browser — Vanilla JS (SPA, 3 views)
        │
        ├── Dashboard ──► Traffic chart + recent activity
        ├── My Links  ──► Table with search + stats modal
        └── Profile   ──► Edit account + change password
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

## 🔒 Security

| Measure | Implementation |
|---------|---------------|
| **Password hashing** | bcrypt with a SHA-256 pre-hash (avoids the 72-byte limit) |
| **Authentication** | JWT signed with HS256, with the key set through `SECRET_KEY` |
| **Rate limiting** | Login: 10/min · Sign-up: 5/min · Create URL: 30/min · Redirect: 60/min |
| **SQL Injection** | SQLAlchemy ORM — never direct SQL with user input |
| **XSS** | `escHtml()` on all dynamic frontend content |
| **Security headers** | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `X-XSS-Protection`, `Referrer-Policy`, `Permissions-Policy` |
| **Validation** | Pydantic on the backend + client-side validation on the frontend (two layers) |
| **External data** | `user_agent` and `referer` trimmed to 512/2048 characters when stored |

---

## 🚀 Installation

### Requirements

- Python 3.11+

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/pablo7843/shrtn.io.git
cd shrtn.io

# 2. Create a virtual environment and install the dependencies
python -m venv venv
source venv/bin/activate      # Linux / macOS
venv\Scripts\activate         # Windows

pip install -r requirements.txt

# 3. (Optional) Set the secret key for JWT
# It uses a development key by default. In production:
export SECRET_KEY="your_secret_key_here"   # Linux / macOS
$env:SECRET_KEY="your_secret_key_here"     # Windows PowerShell

# 4. Start the server
uvicorn main:app --reload --port 8000
```

The app will be available at `http://127.0.0.1:8000`

The interactive API documentation is at:
- Swagger UI → `http://127.0.0.1:8000/docs`
- ReDoc → `http://127.0.0.1:8000/redoc`

The language tests run with `python -m unittest` (they also need `httpx`).

---

## 📂 Project structure

```
shrtn.io/
├── main.py              # FastAPI entry point, middlewares, lifespan
├── router.py            # Endpoints: /auth/* and /urls/*
├── models.py            # SQLAlchemy models (User, URL, Click)
├── schemas.py           # Pydantic schemas with validation
├── crud.py              # Data access logic
├── auth.py              # JWT: creation, verification, get_current_user
├── i18n.py              # API errors in English or Spanish
├── test_i18n.py         # Tests for the language of the errors
├── security.py          # slowapi rate limiter instance
├── database.py          # SQLAlchemy and session setup
├── requirements.txt
├── static/
│   ├── index.html       # HTML structure of the SPA
│   ├── css/
│   │   └── styles.css   # Custom styles (glassmorphism, animations)
│   └── js/
│       ├── tailwind.config.js  # Theme and design system tokens
│       ├── config.js    # Global constants and shared state
│       ├── i18n.js      # ES/EN translations + t(), applyI18n(), setLanguage()
│       ├── api.js       # apiCall() with Bearer token + getToken()
│       ├── auth.js      # Login, sign-up, logout, form validation
│       ├── dashboard.js # Data loading, traffic chart, recent activity
│       ├── mylinks.js   # Link table, search, delete
│       ├── profile.js   # Profile, change username and password
│       ├── modal.js     # Statistics modal for each link
│       └── app.js       # Navigation between views, shorten URL, init
└── .gitignore
```

---

## 📡 API endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register` | Create an account | ❌ |
| `POST` | `/auth/login` | Log in, returns a JWT | ❌ |
| `GET` | `/auth/me` | Data of the current user | ✅ |
| `PATCH` | `/auth/me` | Update username or password | ✅ |

### URLs

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/urls` | Create a short URL | ✅ |
| `GET` | `/urls` | List my URLs | ✅ |
| `GET` | `/urls/{code}/stats` | Statistics of a link | ✅ |
| `DELETE` | `/urls/{code}` | Deactivate a link | ✅ |
| `GET` | `/{code}` | Redirect (public) | ❌ |

---

## 📡 Roadmap

- ✅ JWT authentication with sign-up and login
- ✅ URL shortening with custom codes
- ✅ Dashboard with an animated traffic chart
- ✅ Statistics per link with click history
- ✅ User profile with account editing
- ✅ Rate limiting and security headers
- ✅ Internationalization EN / ES
- ⬜ Configurable link expiry
- ⬜ QR code generated for each link
- ⬜ Export statistics to CSV
- ⬜ Production deployment (Railway / Fly.io)

---

## 👤 Author

**Pablo Climent**

[![Portfolio](https://img.shields.io/badge/Portfolio-0d1117?style=flat-square&logo=vercel&logoColor=00ff41)](https://pcliment.is-a.dev/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pabloclimentsanfelix)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/pablo7843)

---

`SHRTN_SYSTEM: ONLINE` · `AUTH: JWT + BCRYPT` · `RATE_LIMIT: ACTIVE` · `i18n: ES | EN`
