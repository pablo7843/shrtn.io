function showAuthModal() {
  document.getElementById('auth-modal').classList.remove('hidden');
  document.getElementById('auth-modal').classList.add('flex');
  document.getElementById('user-info').classList.add('hidden');
  document.getElementById('user-info').classList.remove('flex');
}

function hideAuthModal() {
  document.getElementById('auth-modal').classList.add('hidden');
  document.getElementById('auth-modal').classList.remove('flex');
  document.getElementById('user-info').classList.remove('hidden');
  document.getElementById('user-info').classList.add('flex');
  document.getElementById('user-email-display').textContent = getUserDisplay();
}

function switchAuthTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('form-login').classList.toggle('hidden', !isLogin);
  document.getElementById('form-register').classList.toggle('hidden', isLogin);
  const btnLogin = document.getElementById('tab-login-btn');
  const btnReg   = document.getElementById('tab-register-btn');
  if (isLogin) {
    btnLogin.classList.add('text-primary','font-bold','border-b-2','border-primary');
    btnLogin.classList.remove('text-text-muted');
    btnReg.classList.remove('text-primary','font-bold','border-b-2','border-primary');
    btnReg.classList.add('text-text-muted');
  } else {
    btnReg.classList.add('text-primary','font-bold','border-b-2','border-primary');
    btnReg.classList.remove('text-text-muted');
    btnLogin.classList.remove('text-primary','font-bold','border-b-2','border-primary');
    btnLogin.classList.add('text-text-muted');
  }
}

// ── Validación cliente ──────────────────────────────
function validateUsername(v) {
  if (!v) return t('val.username.required');
  if (v.length < 3 || v.length > 20) return t('val.username.length');
  if (!/^[a-zA-Z0-9_]+$/.test(v)) return t('val.username.chars');
  return null;
}

function validateEmail(v) {
  if (!v) return t('val.email.required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return t('val.email.invalid');
  return null;
}

function validatePassword(v) {
  if (!v) return t('val.password.required');
  if (v.length < 8) return t('val.password.length');
  if (!/[A-Za-z]/.test(v)) return t('val.password.letter');
  if (!/[0-9]/.test(v)) return t('val.password.number');
  return null;
}

// Indicador de fuerza de contraseña
function updatePasswordStrength(pwd) {
  const bar = document.getElementById('pwd-strength-bar');
  const label = document.getElementById('pwd-strength-label');
  if (!pwd) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');

  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  // Normalize to 1-4
  const level = Math.min(4, Math.max(1, Math.ceil(score / 5 * 4)));

  const colors = ['bg-red-500','bg-orange-400','bg-yellow-400','bg-green-400'];
  const labelKeys = ['pwd.strength.1','pwd.strength.2','pwd.strength.3','pwd.strength.4'];
  ['ps1','ps2','ps3','ps4'].forEach((id, i) => {
    const el = document.getElementById(id);
    el.className = `h-1 flex-1 rounded-full transition-all ${i < level ? colors[level-1] : 'bg-border-subtle'}`;
  });
  label.textContent = t(labelKeys[level - 1]);
  label.style.color = ['#f87171','#fb923c','#facc15','#4ade80'][level - 1];
}

document.getElementById('register-password').addEventListener('input', e => {
  updatePasswordStrength(e.target.value);
});

async function doLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl    = document.getElementById('login-error');
  const btn      = document.getElementById('login-btn');

  errEl.classList.add('hidden');
  const emailErr = validateEmail(email);
  if (emailErr) { errEl.textContent = emailErr; errEl.classList.remove('hidden'); return; }

  btn.disabled = true;
  btn.textContent = t('auth.btn.login.loading');
  try {
    const res  = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': currentLang },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(errorText(res, data, t('error.login')));
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user_display', email);
    hideAuthModal();
    loadDashboardData();
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = t('auth.btn.login');
  }
}

async function doRegister() {
  const username = document.getElementById('register-username').value.trim();
  const email    = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const confirm  = document.getElementById('register-confirm').value;
  const errEl    = document.getElementById('register-error');
  const btn      = document.getElementById('register-btn');

  errEl.classList.add('hidden');

  const usernameErr = validateUsername(username);
  if (usernameErr) { errEl.textContent = usernameErr; errEl.classList.remove('hidden'); return; }
  const emailErr = validateEmail(email);
  if (emailErr) { errEl.textContent = emailErr; errEl.classList.remove('hidden'); return; }
  const pwdErr = validatePassword(password);
  if (pwdErr) { errEl.textContent = pwdErr; errEl.classList.remove('hidden'); return; }
  if (password !== confirm) { errEl.textContent = t('val.password.match'); errEl.classList.remove('hidden'); return; }

  btn.disabled = true;
  btn.textContent = t('auth.btn.register.loading');
  try {
    const res  = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': currentLang },
      body: JSON.stringify({ username, email, password, confirm_password: confirm })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(errorText(res, data, t('error.register')));
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user_display', `@${username}`);
    hideAuthModal();
    loadDashboardData();
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = t('auth.btn.register');
  }
}

function logout() {
  localStorage.clear();
  // Restore lang preference (was cleared by localStorage.clear())
  localStorage.setItem('lang', currentLang);
  allUrls = [];
  showAuthModal();
  switchAuthTab('login');
}

// Enter key en forms de auth
document.getElementById('login-password').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.getElementById('register-confirm').addEventListener('keydown', e => { if (e.key === 'Enter') doRegister(); });
