// ── STATS MODAL ────────────────────────────────────
async function openStatsModal(code) {
  document.getElementById('modal-code-title').textContent = `/${code}`;
  document.getElementById('modal-body').innerHTML = `<div class="flex items-center justify-center py-8 text-text-muted font-label-sm">${t('loading')}</div>`;
  const modal = document.getElementById('stats-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  try {
    const res = await apiCall(`${API}/urls/${code}/stats`);
    const s   = await res.json();
    const locale = currentLang === 'es' ? 'es-ES' : 'en-US';
    const createdAt = new Date(s.created_at).toLocaleString(locale);
    const clicksHtml = !s.recent_clicks.length
      ? `<p class="text-text-muted text-label-sm font-label-sm text-center py-4">${t('modal.stats.noclicks')}</p>`
      : s.recent_clicks.map(c => `
          <div class="flex items-center gap-3 py-3 border-b border-border-subtle/40 last:border-0">
            <span class="material-symbols-outlined text-primary text-[16px]">mouse</span>
            <span class="text-primary font-label-sm flex-shrink-0">${new Date(c.clicked_at).toLocaleString(locale)}</span>
            <span class="text-text-muted text-[11px] truncate">${c.user_agent || '—'}</span>
          </div>`).join('');
    document.getElementById('modal-body').innerHTML = `
      <div class="grid grid-cols-3 gap-3 mb-6">
        <div class="bg-surface-container-low rounded-xl p-4 border border-border-subtle">
          <p class="text-text-muted text-label-sm font-label-sm uppercase mb-2">${t('modal.stats.clicks')}</p>
          <p class="text-headline-lg font-bold text-primary">${s.total_clicks}</p>
        </div>
        <div class="bg-surface-container-low rounded-xl p-4 border border-border-subtle">
          <p class="text-text-muted text-label-sm font-label-sm uppercase mb-2">${t('modal.stats.created')}</p>
          <p class="text-[11px] font-label-sm text-on-surface leading-tight">${createdAt}</p>
        </div>
        <div class="bg-surface-container-low rounded-xl p-4 border border-border-subtle">
          <p class="text-text-muted text-label-sm font-label-sm uppercase mb-2">${t('modal.stats.status')}</p>
          <p class="font-bold text-label-md font-label-md" style="color:${s.is_active ? '#4ade80' : '#f87171'}">${s.is_active ? t('modal.stats.active') : t('modal.stats.inactive')}</p>
        </div>
      </div>
      <div class="bg-surface-container-low rounded-xl p-4 border border-border-subtle mb-6">
        <p class="text-text-muted text-label-sm font-label-sm uppercase mb-2">${t('modal.stats.original')}</p>
        <a href="${escHtml(s.original_url)}" target="_blank" class="text-primary hover:underline text-label-md font-label-md break-all">${escHtml(s.original_url)}</a>
      </div>
      <p class="text-text-muted text-label-sm font-label-sm uppercase mb-3">${t('modal.stats.recent', s.recent_clicks.length)}</p>
      ${clicksHtml}`;
  } catch(e) {
    if (e.message !== t('session.expired'))
      document.getElementById('modal-body').innerHTML = `<p class="text-error text-center py-4 font-label-sm">${t('modal.stats.error')}</p>`;
  }
}

function closeStatsModal() {
  const m = document.getElementById('stats-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

document.getElementById('stats-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('stats-modal')) closeStatsModal();
});

// ── HELPERS ────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return '—';
  const locale = currentLang === 'es' ? 'es-ES' : 'en-US';
  return new Date(iso).toLocaleDateString(locale, {day:'numeric', month:'short', year:'numeric'});
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
