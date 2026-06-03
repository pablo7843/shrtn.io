// ── AUTH ───────────────────────────────────────────
function getToken() { return localStorage.getItem('token'); }
function getUserDisplay() { return localStorage.getItem('user_display') || ''; }

// Wrapper fetch: añade Authorization header y maneja 401 automáticamente
async function apiCall(url, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    localStorage.clear();
    showAuthModal();
    throw new Error(t('session.expired'));
  }
  return res;
}

