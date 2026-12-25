// ── DASHBOARD DATA ─────────────────────────────────
async function loadDashboardData() {
  try {
    const res = await apiCall(`${API}/urls?limit=50`);
    allUrls = await res.json();
    const total  = allUrls.length;
    const clicks = allUrls.reduce((s,u) => s + u.total_clicks, 0);
    const top    = allUrls.reduce((b,u) => u.total_clicks > (b?.total_clicks ?? -1) ? u : b, null);
    document.getElementById('stat-total').textContent  = total;
    document.getElementById('stat-clicks').textContent = clicks.toLocaleString(currentLang);
    document.getElementById('stat-top').textContent    = top ? `/${top.short_code}` : '—';
    renderTrafficChart(allUrls);
    renderRecentActivity(allUrls);
  } catch {
    ['stat-total','stat-clicks','stat-top'].forEach(id => document.getElementById(id).textContent = '—');
  }
}

function renderTrafficChart(urls) {
  const container = document.getElementById('traffic-chart');

  if (!urls.length) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full gap-3 text-text-muted">
        <span class="material-symbols-outlined text-[40px] opacity-20">bar_chart</span>
        <span class="text-label-sm font-label-sm">${t('chart.empty')}</span>
      </div>`;
    return;
  }

  // Ordenar por clics desc, tomar top 6
  const top6 = [...urls].sort((a,b) => b.total_clicks - a.total_clicks).slice(0, 6);
  const max  = Math.max(...top6.map(u => u.total_clicks), 1);

  // ── Eje Y: 4 niveles ─────────────────────────────
  const ySteps = [1, 0.75, 0.5, 0.25];
  const yAxis  = document.getElementById('chart-yaxis');
  yAxis.innerHTML = ySteps.map(s => {
    const val = Math.round(max * s);
    return `<span class="text-[9px] text-text-muted font-label-sm leading-none">${val >= 1000 ? (val/1000).toFixed(1)+'k' : val}</span>`;
  }).join('') + `<span class="text-[9px] text-text-muted font-label-sm leading-none">0</span>`;

  // Etiqueta del top link en el header
  const topEl = document.getElementById('chart-top-label');
  topEl.textContent = `🏆 /${top6[0].short_code} — ${top6[0].total_clicks} ${t('stat.totalclicks').toLowerCase()}`;
  topEl.classList.remove('hidden');

  // ── Líneas de referencia horizontales ────────────
  const gridLines = [0.25, 0.5, 0.75, 1].map(s =>
    `<div class="absolute w-full border-t pointer-events-none"
          style="bottom: calc(${s * 100}% + 28px); border-color: rgba(51,65,85,0.4); border-style: dashed;"></div>`
  ).join('');

  // ── Barras ────────────────────────────────────────
  const bars = top6.map((u, i) => {
    const rawPct = u.total_clicks / max;
    const pct    = Math.max(0.03, rawPct);
    const isTop  = i === 0;

    const opacity  = isTop ? 1 : Math.max(0.18, 0.7 - i * 0.1);
    const opacityT = isTop ? 0.75 : Math.max(0.08, 0.45 - i * 0.07);
    const grad = `linear-gradient(to top, rgba(139,92,246,${opacity}), rgba(168,139,255,${opacityT}))`;
    const glow = isTop
      ? 'box-shadow: 0 0 22px rgba(139,92,246,0.8), 0 -4px 16px rgba(139,92,246,0.4);'
      : '';
    const delay = i * 80;

    return `
      <div class="chart-bar-wrap flex-1 flex flex-col items-center justify-end cursor-pointer select-none"
           style="height: calc(100% - 28px); padding-bottom: 0"
           onclick="openStatsModal('${u.short_code}')"
           title="/${u.short_code}: ${u.total_clicks} ${t('stat.totalclicks').toLowerCase()}">

        <!-- Count label -->
        <span class="chart-count text-[10px] font-bold mb-1 font-label-sm transition-colors duration-200
                      ${isTop ? 'text-primary' : 'text-text-muted'}">
          ${u.total_clicks}
        </span>

        <!-- Bar container (grows from bottom) -->
        <div class="w-full flex items-end" style="flex:1; min-height:0">
          <div class="chart-bar-inner w-full rounded-t-lg relative overflow-hidden"
               style="transition-delay: ${delay}ms; width:100%"
               data-target="${(pct * 100).toFixed(1)}%">
            <!-- Relleno con gradiente -->
            <div class="absolute inset-0 rounded-t-lg"
                 style="background:${grad}; ${glow}"></div>
            <!-- Highlight superior -->
            ${isTop ? `<div class="absolute top-0 left-0 right-0 h-[3px] rounded-t-lg"
                            style="background: rgba(210,185,255,0.6)"></div>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  // ── Etiquetas eje X ───────────────────────────────
  const xLabels = top6.map((u, i) =>
    `<div class="flex-1 text-center pt-1">
       <span class="text-[9px] font-label-sm truncate block
                     ${i === 0 ? 'text-primary font-bold' : 'text-text-muted'}">
         /${u.short_code}
       </span>
     </div>`
  ).join('');

  // ── Montar HTML ────────────────────────────────────
  container.innerHTML = `
    <div class="relative h-full flex flex-col">
      <!-- Líneas de referencia -->
      <div class="absolute inset-0 pointer-events-none" style="bottom:28px; top:0">${gridLines}</div>
      <!-- Barras -->
      <div class="flex gap-2 flex-1 items-end px-1" style="padding-bottom:0">
        ${bars}
      </div>
      <!-- Eje X -->
      <div class="flex gap-2 px-1" style="height:28px">
        ${xLabels}
      </div>
    </div>`;

  // ── Animar al siguiente frame ──
  requestAnimationFrame(() => requestAnimationFrame(() => {
    container.querySelectorAll('.chart-bar-inner').forEach(bar => {
      bar.style.height = bar.dataset.target;
    });
  }));
}

function renderRecentActivity(urls) {
  const el = document.getElementById('recent-activity');
  if (!urls.length) {
    el.innerHTML = `<div class="text-text-muted text-label-sm font-label-sm text-center py-4">${t('activity.empty')}</div>`;
    return;
  }
  el.innerHTML = [...urls].slice(0,4).map((u,i) => {
    const isClick = i % 2 === 0;
    return `
      <div class="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-border-subtle/50 hover:border-primary/30 transition-colors cursor-pointer" onclick="openStatsModal('${u.short_code}')">
        <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isClick ? 'bg-primary/10 text-primary' : 'bg-tertiary/10 text-tertiary'}">
          <span class="material-symbols-outlined text-[18px]">${isClick ? 'ads_click' : 'add_link'}</span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-label-md font-bold truncate font-label-md">/${u.short_code}</p>
          <p class="text-[11px] text-text-muted">${u.total_clicks} ${t('stat.totalclicks').toLowerCase()}</p>
        </div>
        <span class="text-[10px] text-text-muted font-label-sm flex-shrink-0">${u.total_clicks > 0 ? t('activity.active') : t('activity.new')}</span>
      </div>`;
  }).join('');
}

