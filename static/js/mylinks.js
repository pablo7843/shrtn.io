// ── MY LINKS ───────────────────────────────────────
async function loadMyLinks() {
  const tbody = document.getElementById('links-tbody');
  tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-10 text-center text-text-muted font-label-sm">${t('mylinks.loading')}</td></tr>`;
  try {
    const res = await apiCall(`${API}/urls?limit=100`);
    allUrls = await res.json();
    renderTable(allUrls);
    const total  = allUrls.length;
    const clicks = allUrls.reduce((s,u) => s + u.total_clicks, 0);
    document.getElementById('table-count').textContent = t('mylinks.count', total);
    document.getElementById('perf-text').textContent   = t('mylinks.perf.stat', clicks);
  } catch {
    tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-error font-label-sm">${t('mylinks.error')}</td></tr>`;
  }
}

function renderTable(urls) {
  const tbody = document.getElementById('links-tbody');
  if (!urls.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-6 py-12 text-center text-text-muted font-label-sm">
      <span class="material-symbols-outlined text-[40px] block mb-2 opacity-20">link_off</span>
      ${t('mylinks.empty')}
    </td></tr>`;
    return;
  }
  tbody.innerHTML = urls.map((u,i) => `
    <tr class="animate-row table-row-hover transition-all duration-300" style="animation-delay:${i*0.05}s">
      <td class="px-6 py-5">
        <span class="text-on-surface font-medium truncate max-w-[280px] text-body-md block">${escHtml(u.original_url)}</span>
      </td>
      <td class="px-6 py-5">
        <div class="flex items-center gap-2 font-label-md text-label-md text-primary cursor-pointer hover:underline" onclick="copyShortLink('${u.short_code}', this)">
          <span class="material-symbols-outlined text-[16px]">link</span>/${u.short_code}
        </div>
      </td>
      <td class="px-6 py-5 text-text-muted font-label-sm">${formatDate(u.created_at)}</td>
      <td class="px-6 py-5">
        <span class="bg-primary/10 text-primary px-3 py-1 rounded-full font-label-sm border border-primary/20">${u.total_clicks.toLocaleString(currentLang)}</span>
      </td>
      <td class="px-6 py-5 text-right">
        <div class="flex items-center justify-end gap-2">
          <button class="p-2 text-text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-all" title="${t('result.viewstats')}" onclick="openStatsModal('${u.short_code}')">
            <span class="material-symbols-outlined">analytics</span>
          </button>
          <button class="p-2 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-all" title="${t('profile.danger.btn')}" onclick="deleteUrl('${u.short_code}')">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      </td>
    </tr>`).join('');
}

function copyShortLink(code, el) {
  navigator.clipboard.writeText(`${API}/${code}`);
  const orig = el.innerHTML;
  el.innerHTML = `<span class="material-symbols-outlined text-[16px]" style="color:#4ade80">check_circle</span><span style="color:#4ade80">${t('table.copied')}</span>`;
  setTimeout(() => el.innerHTML = orig, 1500);
}

async function deleteUrl(code) {
  if (!confirm(t('confirm.delete', code))) return;
  try {
    await apiCall(`${API}/urls/${code}`, { method: 'DELETE' });
    loadMyLinks();
    loadDashboardData();
  } catch(e) {
    if (e.message !== t('session.expired')) alert(t('confirm.delete.error') + e.message);
  }
}

document.getElementById('search-input').addEventListener('input', e => {
  const term = e.target.value.toLowerCase();
  renderTable(allUrls.filter(u =>
    u.short_code.toLowerCase().includes(term) ||
    u.original_url.toLowerCase().includes(term)
  ));
});
