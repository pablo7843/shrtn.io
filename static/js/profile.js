// ── PERFIL ─────────────────────────────────────────
let profileData = null;

async function loadProfile() {
  try {
    const [meRes, urlsRes] = await Promise.all([
      apiCall(`${API}/auth/me`),
      apiCall(`${API}/urls?limit=100`),
    ]);
    profileData = await meRes.json();
    const urls  = await urlsRes.json();

    const locale = currentLang === 'es' ? 'es-ES' : 'en-US';

    // Avatar: iniciales del username o email
    const display = profileData.username || profileData.email;
    const initials = display.slice(0, 2).toUpperCase();
    document.getElementById('profile-avatar').textContent = initials;
    document.getElementById('profile-username-display').textContent =
      profileData.username ? `@${profileData.username}` : '(sin username)';
    document.getElementById('profile-email-display').textContent = profileData.email;
    document.getElementById('profile-since').textContent =
      new Date(profileData.created_at).toLocaleDateString(locale, {day:'numeric', month:'long', year:'numeric'});
    document.getElementById('profile-id').textContent = `#${profileData.id}`;

    // Rellenar campo editable con username actual
    document.getElementById('edit-username').value = profileData.username || '';

    // Stats
    const totalClicks = urls.reduce((s,u) => s + u.total_clicks, 0);
    document.getElementById('profile-stat-links').textContent = urls.length;
    document.getElementById('profile-stat-clicks').textContent = totalClicks.toLocaleString(currentLang);

    const topLink = urls.reduce((b,u) => u.total_clicks > (b?.total_clicks ?? -1) ? u : b, null);
    if (topLink && topLink.total_clicks > 0) {
      document.getElementById('profile-top-link-wrap').classList.remove('hidden');
      document.getElementById('profile-top-link').textContent = `/${topLink.short_code} — ${topLink.total_clicks} ${t('stat.totalclicks').toLowerCase()}`;
    }
  } catch(e) {
    if (e.message !== t('session.expired')) console.error('Error cargando perfil:', e);
  }
}

async function updateProfile() {
  const username = document.getElementById('edit-username').value.trim();
  const errEl  = document.getElementById('profile-edit-error');
  const okEl   = document.getElementById('profile-edit-success');
  const btn    = document.getElementById('profile-edit-btn');
  errEl.classList.add('hidden'); okEl.classList.add('hidden');

  if (!username) { errEl.textContent = t('val.username.empty'); errEl.classList.remove('hidden'); return; }
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    errEl.textContent = t('val.username.format');
    errEl.classList.remove('hidden'); return;
  }

  btn.disabled = true; btn.textContent = t('profile.edit.save.loading');
  try {
    const res  = await apiCall(`${API}/auth/me`, { method: 'PATCH', body: JSON.stringify({ username }) });
    const data = await res.json();
    if (!res.ok) throw new Error(errorText(res, data, t('error.save')));
    profileData = data;
    localStorage.setItem('user_display', `@${data.username}`);
    document.getElementById('user-email-display').textContent = `@${data.username}`;
    okEl.textContent = t('profile.edit.success');
    okEl.classList.remove('hidden');
    loadProfile();
  } catch(e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false; btn.textContent = t('profile.edit.save');
  }
}

async function changePassword() {
  const current = document.getElementById('pwd-current').value;
  const newPwd  = document.getElementById('pwd-new').value;
  const confirm = document.getElementById('pwd-confirm').value;
  const errEl   = document.getElementById('pwd-change-error');
  const okEl    = document.getElementById('pwd-change-success');
  const btn     = document.getElementById('pwd-change-btn');
  errEl.classList.add('hidden'); okEl.classList.add('hidden');

  if (!current) { errEl.textContent = t('val.password.current'); errEl.classList.remove('hidden'); return; }
  const pwdErr = validatePassword(newPwd);
  if (pwdErr) { errEl.textContent = pwdErr; errEl.classList.remove('hidden'); return; }
  if (newPwd !== confirm) { errEl.textContent = t('val.password.match'); errEl.classList.remove('hidden'); return; }

  btn.disabled = true; btn.textContent = t('profile.pwd.btn.loading');
  try {
    const res  = await apiCall(`${API}/auth/me`, {
      method: 'PATCH',
      body: JSON.stringify({ current_password: current, new_password: newPwd, confirm_new_password: confirm })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(errorText(res, data, t('error.password')));
    okEl.textContent = t('profile.pwd.success');
    okEl.classList.remove('hidden');
    document.getElementById('pwd-current').value = '';
    document.getElementById('pwd-new').value = '';
    document.getElementById('pwd-confirm').value = '';
  } catch(e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false; btn.textContent = t('profile.pwd.btn');
  }
}
