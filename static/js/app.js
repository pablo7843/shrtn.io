// ── VIEW SWITCHING ─────────────────────────────────
const NAV_IDS = ['nav-dashboard', 'nav-mylinks', 'nav-profile'];
const VIEW_IDS = ['view-dashboard', 'view-mylinks', 'view-profile'];

function showView(name) {
  currentView = name;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  VIEW_IDS.forEach(id => document.getElementById(id).classList.add('hidden'));
  document.getElementById(`view-${name}`).classList.remove('hidden');

  NAV_IDS.forEach(id => {
    document.getElementById(id).classList.remove('text-primary','font-bold','border-b-2','border-primary');
    document.getElementById(id).classList.add('text-text-muted');
  });
  const active = document.getElementById(`nav-${name}`);
  if (active) {
    active.classList.add('text-primary','font-bold','border-b-2','border-primary');
    active.classList.remove('text-text-muted');
  }

  if (name === 'mylinks') loadMyLinks();
  if (name === 'profile') loadProfile();
}

function focusShortener() {
  if (currentView !== 'dashboard') showView('dashboard');
  setTimeout(() => document.getElementById('long-url').focus(), 80);
}

// ── API STATUS ─────────────────────────────────────
async function checkStatus() {
  const wrap = document.getElementById('status-dot-wrap');
  const text = document.getElementById('status-text');
  try {
    await fetch(`${API}/`);
    wrap.innerHTML = `<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>`;
    text.textContent = t('nav.api.live');
  } catch {
    wrap.innerHTML = `<span class="relative inline-flex rounded-full h-2 w-2 bg-red-400"></span>`;
    text.textContent = t('nav.api.offline');
  }
}

// ── SHORTEN URL ────────────────────────────────────
async function shortenUrl() {
  const urlInput  = document.getElementById('long-url');
  const codeInput = document.getElementById('custom-code');
  const btn       = document.getElementById('shorten-btn');
  const resultBox = document.getElementById('result-container');
  const errorBox  = document.getElementById('error-container');

  if (!urlInput.value.trim()) {
    urlInput.classList.add('ring-2','ring-error','border-error');
    setTimeout(() => urlInput.classList.remove('ring-2','ring-error','border-error'), 1500);
    return;
  }
  resultBox.classList.add('hidden');
  errorBox.classList.add('hidden');
  btn.disabled = true;
  btn.innerHTML = `<span class="material-symbols-outlined text-[16px] mr-1" style="animation:spin 0.6s linear infinite;display:inline-block">progress_activity</span>${t('dash.btn.shorten.loading')}`;

  const body = { original_url: urlInput.value.trim() };
  if (codeInput.value.trim()) body.custom_code = codeInput.value.trim();

  try {
    const res  = await apiCall(`${API}/urls`, { method: 'POST', body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || `Error ${res.status}`);

    const shortUrl = `${API}/${data.short_code}`;
    const link = document.getElementById('short-url-text');
    link.href = shortUrl;
    link.textContent = shortUrl;
    link.dataset.url = shortUrl;
    document.getElementById('view-stats-btn').onclick = () => openStatsModal(data.short_code);

    // Mostrar con animación de entrada
    resultBox.classList.remove('hidden');
    const card = document.getElementById('result-card');
    card.classList.remove('result-appear');
    void card.offsetWidth; // forzar reflow para reiniciar animación
    card.classList.add('result-appear');

    urlInput.value = '';
    codeInput.value = '';
    loadDashboardData();
  } catch (err) {
    document.getElementById('error-text').textContent = `✗ ${err.message}`;
    errorBox.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = t('dash.btn.shorten');
  }
}

function copyToClipboard() {
  const url   = document.getElementById('short-url-text').dataset.url || document.getElementById('short-url-text').textContent;
  const btn   = document.getElementById('copy-btn');
  const icon  = document.getElementById('copy-icon');
  const label = document.getElementById('copy-text');
  navigator.clipboard.writeText(url);
  btn.classList.add('bg-green-500/20','border-green-500','text-green-400');
  icon.innerText  = 'check_circle';
  label.innerText = t('result.copied');
  setTimeout(() => {
    btn.classList.remove('bg-green-500/20','border-green-500','text-green-400');
    icon.innerText  = 'content_copy';
    label.innerText = t('result.copy');
  }, 2000);
}


document.getElementById('long-url').addEventListener('keydown', e => { if (e.key === 'Enter') shortenUrl(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeStatsModal(); });

document.addEventListener('mousemove', e => {
  const mesh = document.querySelector('.bg-mesh');
  if (!mesh) return;
  const x = e.clientX / window.innerWidth;
  const y = e.clientY / window.innerHeight;
  mesh.style.background = `
    radial-gradient(circle at ${20+x*10}% ${30+y*10}%, rgba(139,92,246,0.05) 0%, transparent 40%),
    radial-gradient(circle at ${80-x*10}% ${70-y*10}%, rgba(139,92,246,0.03) 0%, transparent 40%)`;
});
// ── INIT ───────────────────────────────────────────
checkStatus();
setInterval(checkStatus, 15000);
if (getToken()) {
  hideAuthModal();
  loadDashboardData();
} else {
  showAuthModal();
}
if (getUserDisplay()) {
  document.getElementById('user-email-display').textContent = getUserDisplay();
}
applyI18n();
