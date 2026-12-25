// ── AUTH ───────────────────────────────────────────
function getToken() { return localStorage.getItem('token'); }
function getUserDisplay() { return localStorage.getItem('user_display') || ''; }

// Texto de un error de la API. Los de validación llegan como lista.
function errorText(res, data, fallback) {
  if (res.status === 429) return t('error.rate');
  if (Array.isArray(data.detail)) return data.detail.map(e => e.msg).join('. ');
  return data.detail || fallback || `Error ${res.status}`;
}

// Wrapper fetch: añade Authorization header y maneja 401 automáticamente
async function apiCall(url, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', 'Accept-Language': currentLang, ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    localStorage.clear();
    localStorage.setItem('lang', currentLang);
    showAuthModal();
    throw new Error(t('session.expired'));
  }
  return res;
}

