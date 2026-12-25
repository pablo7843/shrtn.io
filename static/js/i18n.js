// ── I18N ───────────────────────────────────────────
// El último elegido o, si no, el del navegador.
let currentLang = localStorage.getItem('lang') || (navigator.language.startsWith('es') ? 'es' : 'en');

const TR = {
  es: {
    // Nav
    'nav.dashboard': 'Dashboard',
    'nav.mylinks': 'Mis links',
    'nav.profile': 'Perfil',
    'nav.logout': 'Salir',
    'nav.newlink': 'Nuevo link',
    'nav.api.live': 'API EN LÍNEA',
    'nav.api.offline': 'API CAÍDA',
    'nav.api.connecting': 'CONECTANDO...',

    // Auth modal
    'auth.tagline': 'Inicia sesión para gestionar tus links',
    'auth.tab.login': 'Iniciar sesión',
    'auth.tab.register': 'Crear cuenta',
    'auth.placeholder.email': 'tu@email.com',
    'auth.placeholder.password': 'Contraseña',
    'auth.placeholder.username': 'username (3-20 chars, sin espacios)',
    'auth.placeholder.newpassword': 'Contraseña (mín. 8 chars + 1 número)',
    'auth.placeholder.confirm': 'Confirmar contraseña',
    'auth.btn.login': 'Iniciar sesión',
    'auth.btn.register': 'Crear cuenta',
    'auth.btn.login.loading': 'Entrando...',
    'auth.btn.register.loading': 'Creando cuenta...',

    // Password strength
    'pwd.strength.1': 'Muy débil',
    'pwd.strength.2': 'Débil',
    'pwd.strength.3': 'Aceptable',
    'pwd.strength.4': 'Fuerte',

    // Dashboard hero
    'dash.hero.title': 'Optimiza tus links con',
    'dash.hero.accent': 'precisión',
    'dash.hero.subtitle': 'El acortador de URLs más avanzado para desarrolladores y equipos de alto rendimiento.',
    'dash.input.url': 'Pega tu URL larga aquí...',
    'dash.input.customcode': 'Código personalizado (opcional)',
    'dash.label.hashing': 'Hashing seguro',
    'dash.btn.shorten': 'Acortar',
    'dash.btn.shorten.loading': 'Acortando...',

    // Result card
    'result.created': 'Link creado',
    'result.active': 'Activo',
    'result.copy': 'Copiar link',
    'result.copied': '¡Copiado!',
    'result.viewstats': 'Ver estadísticas',

    // Stat cards
    'stat.activeurls': 'URLs activas',
    'stat.totalclicks': 'Clics totales',
    'stat.toplink': 'Top link',

    // Chart
    'chart.title': 'Tráfico de links',
    'chart.subtitle': 'Top 6 links por clics',
    'chart.live': 'Live',
    'chart.empty': 'Crea tu primer link para ver estadísticas',

    // Activity
    'activity.title': 'Actividad reciente',
    'activity.viewhistory': 'Ver historial completo',
    'activity.empty': 'Sin actividad aún',
    'activity.active': '↑ activo',
    'activity.new': 'nuevo',

    // My Links
    'mylinks.title': 'Mis links',
    'mylinks.subtitle': 'Gestiona y analiza tus URLs acortadas de alto rendimiento.',
    'mylinks.search': 'Filtrar por nombre o keyword...',
    'mylinks.th.original': 'URL original',
    'mylinks.th.code': 'Código',
    'mylinks.th.created': 'Creada',
    'mylinks.th.clicks': 'Clics',
    'mylinks.th.actions': 'Acciones',
    'mylinks.empty': 'Aún no hay URLs. ¡Crea la primera en el Dashboard!',
    'mylinks.loading': 'Cargando...',
    'mylinks.error': '✗ No se pudo conectar con la API',
    'mylinks.count': (n) => `${n} links activos`,
    'mylinks.perf.stat': (n) => `Tus links acumulan ${n.toLocaleString(currentLang)} clics en total.`,
    'mylinks.refresh': 'Actualizar',
    'mylinks.api.title': 'Developer API',
    'mylinks.api.desc': 'Integra el servicio directamente en tus aplicaciones con nuestra API REST.',
    'mylinks.api.swagger': 'Swagger UI →',
    'mylinks.api.redoc': 'ReDoc',
    'mylinks.perf.title': 'Rendimiento global',
    'mylinks.perf.loading': 'Cargando estadísticas...',
    'mylinks.perf.cta': 'Ver Dashboard',

    // Profile
    'profile.title': 'Mi Perfil',
    'profile.subtitle': 'Gestiona tu cuenta y preferencias.',
    'profile.since': 'Miembro desde',
    'profile.accountid': 'ID de cuenta',
    'profile.yourstats': 'Tus estadísticas',
    'profile.stat.links': 'Links',
    'profile.stat.clicks': 'Clics',
    'profile.stat.toplink': 'Top link',
    'profile.edit.title': 'Editar perfil',
    'profile.edit.username': 'Username',
    'profile.edit.save': 'Guardar cambios',
    'profile.edit.save.loading': 'Guardando...',
    'profile.edit.success': '✓ Perfil actualizado correctamente',
    'profile.pwd.title': 'Cambiar contraseña',
    'profile.pwd.current': 'Contraseña actual',
    'profile.pwd.confirm': 'Confirmar nueva contraseña',
    'profile.pwd.btn': 'Cambiar contraseña',
    'profile.pwd.btn.loading': 'Cambiando...',
    'profile.pwd.success': '✓ Contraseña cambiada correctamente',
    'profile.danger.title': 'Zona de peligro',
    'profile.danger.desc': 'Cerrar sesión eliminará tu token local. Tus links seguirán activos.',
    'profile.danger.btn': 'Cerrar sesión',

    // Stats modal
    'modal.stats.title': 'Estadísticas',
    'modal.stats.clicks': 'Clics',
    'modal.stats.created': 'Creada',
    'modal.stats.status': 'Estado',
    'modal.stats.active': 'ACTIVA',
    'modal.stats.inactive': 'INACTIVA',
    'modal.stats.original': 'URL original',
    'modal.stats.recent': (n) => `Últimos ${n} clics`,
    'modal.stats.noclicks': 'Sin clics todavía',
    'modal.stats.error': '✗ Error cargando estadísticas',

    // Footer
    'footer.copy': '© 2024 SHRTN.io. Precision Link Management.',
    'footer.apidocs': 'API Docs',
    'footer.privacy': 'Privacidad',
    'footer.terms': 'Términos',

    // Validation
    'val.username.required': 'El username es obligatorio',
    'val.username.length': 'El username debe tener entre 3 y 20 caracteres',
    'val.username.chars': 'Solo letras, números y guiones bajos',
    'val.email.required': 'El email es obligatorio',
    'val.email.invalid': 'Email inválido',
    'val.password.required': 'La contraseña es obligatoria',
    'val.password.length': 'Mínimo 8 caracteres',
    'val.password.letter': 'Debe contener al menos una letra',
    'val.password.number': 'Debe contener al menos un número',
    'val.password.match': 'Las contraseñas no coinciden',
    'val.username.empty': 'El username no puede estar vacío',
    'val.username.format': 'Username: 3-20 chars, solo letras, números y _',
    'val.password.current': 'Introduce tu contraseña actual',

    // Confirm dialogs
    'confirm.delete': (code) => `¿Eliminar /${code}?`,
    'confirm.delete.error': 'Error al eliminar: ',

    // Session expired
    'session.expired': 'Sesión expirada. Inicia sesión de nuevo.',

    // Copied in table
    'table.copied': '¡Copiado!',

    // Generic
    'loading': 'Cargando...',
    'error.login': 'Error al iniciar sesión',
    'error.register': 'Error al crear cuenta',
    'error.save': 'Error al guardar',
    'error.password': 'Error al cambiar contraseña',
    'error.rate': 'Demasiadas peticiones. Espera un momento.',
  },
  en: {
    // Nav
    'nav.dashboard': 'Dashboard',
    'nav.mylinks': 'My Links',
    'nav.profile': 'Profile',
    'nav.logout': 'Sign out',
    'nav.newlink': 'New Link',
    'nav.api.live': 'API LIVE',
    'nav.api.offline': 'API OFFLINE',
    'nav.api.connecting': 'CONNECTING...',

    // Auth modal
    'auth.tagline': 'Sign in to manage your links',
    'auth.tab.login': 'Sign in',
    'auth.tab.register': 'Create account',
    'auth.placeholder.email': 'you@email.com',
    'auth.placeholder.password': 'Password',
    'auth.placeholder.username': 'username (3-20 chars, no spaces)',
    'auth.placeholder.newpassword': 'Password (min. 8 chars + 1 number)',
    'auth.placeholder.confirm': 'Confirm password',
    'auth.btn.login': 'Sign in',
    'auth.btn.register': 'Create account',
    'auth.btn.login.loading': 'Signing in...',
    'auth.btn.register.loading': 'Creating account...',

    // Password strength
    'pwd.strength.1': 'Very weak',
    'pwd.strength.2': 'Weak',
    'pwd.strength.3': 'Fair',
    'pwd.strength.4': 'Strong',

    // Dashboard hero
    'dash.hero.title': 'Optimize your links with',
    'dash.hero.accent': 'precision',
    'dash.hero.subtitle': 'The most advanced URL shortener for developers and high-performance teams.',
    'dash.input.url': 'Paste your long URL here...',
    'dash.input.customcode': 'Custom code (optional)',
    'dash.label.hashing': 'Secure hashing',
    'dash.btn.shorten': 'Shorten',
    'dash.btn.shorten.loading': 'Shortening...',

    // Result card
    'result.created': 'Link created',
    'result.active': 'Active',
    'result.copy': 'Copy link',
    'result.copied': 'Copied!',
    'result.viewstats': 'View stats',

    // Stat cards
    'stat.activeurls': 'Active URLs',
    'stat.totalclicks': 'Total clicks',
    'stat.toplink': 'Top link',

    // Chart
    'chart.title': 'Link traffic',
    'chart.subtitle': 'Top 6 links by clicks',
    'chart.live': 'Live',
    'chart.empty': 'Create your first link to see stats',

    // Activity
    'activity.title': 'Recent activity',
    'activity.viewhistory': 'View full history',
    'activity.empty': 'No activity yet',
    'activity.active': '↑ active',
    'activity.new': 'new',

    // My Links
    'mylinks.title': 'My Links',
    'mylinks.subtitle': 'Manage and analyze your shortened URLs.',
    'mylinks.search': 'Filter by name or keyword...',
    'mylinks.th.original': 'Original URL',
    'mylinks.th.code': 'Short Code',
    'mylinks.th.created': 'Created',
    'mylinks.th.clicks': 'Clicks',
    'mylinks.th.actions': 'Actions',
    'mylinks.empty': 'No URLs yet. Create the first one in the Dashboard!',
    'mylinks.loading': 'Loading...',
    'mylinks.error': '✗ Could not connect to the API',
    'mylinks.count': (n) => `${n} active links`,
    'mylinks.perf.stat': (n) => `Your links have accumulated ${n.toLocaleString(currentLang)} clicks in total.`,
    'mylinks.refresh': 'Refresh',
    'mylinks.api.title': 'Developer API',
    'mylinks.api.desc': 'Integrate the service directly into your applications with our REST API.',
    'mylinks.api.swagger': 'Swagger UI →',
    'mylinks.api.redoc': 'ReDoc',
    'mylinks.perf.title': 'Global performance',
    'mylinks.perf.loading': 'Loading stats...',
    'mylinks.perf.cta': 'View Dashboard',

    // Profile
    'profile.title': 'My Profile',
    'profile.subtitle': 'Manage your account and preferences.',
    'profile.since': 'Member since',
    'profile.accountid': 'Account ID',
    'profile.yourstats': 'Your stats',
    'profile.stat.links': 'Links',
    'profile.stat.clicks': 'Clicks',
    'profile.stat.toplink': 'Top link',
    'profile.edit.title': 'Edit profile',
    'profile.edit.username': 'Username',
    'profile.edit.save': 'Save changes',
    'profile.edit.save.loading': 'Saving...',
    'profile.edit.success': '✓ Profile updated successfully',
    'profile.pwd.title': 'Change password',
    'profile.pwd.current': 'Current password',
    'profile.pwd.confirm': 'Confirm new password',
    'profile.pwd.btn': 'Change password',
    'profile.pwd.btn.loading': 'Changing...',
    'profile.pwd.success': '✓ Password changed successfully',
    'profile.danger.title': 'Danger zone',
    'profile.danger.desc': 'Signing out will remove your local token. Your links will remain active.',
    'profile.danger.btn': 'Sign out',

    // Stats modal
    'modal.stats.title': 'Statistics',
    'modal.stats.clicks': 'Clicks',
    'modal.stats.created': 'Created',
    'modal.stats.status': 'Status',
    'modal.stats.active': 'ACTIVE',
    'modal.stats.inactive': 'INACTIVE',
    'modal.stats.original': 'Original URL',
    'modal.stats.recent': (n) => `Last ${n} clicks`,
    'modal.stats.noclicks': 'No clicks yet',
    'modal.stats.error': '✗ Error loading statistics',

    // Footer
    'footer.copy': '© 2024 SHRTN.io. Precision Link Management.',
    'footer.apidocs': 'API Docs',
    'footer.privacy': 'Privacy',
    'footer.terms': 'Terms',

    // Validation
    'val.username.required': 'Username is required',
    'val.username.length': 'Username must be between 3 and 20 characters',
    'val.username.chars': 'Only letters, numbers and underscores',
    'val.email.required': 'Email is required',
    'val.email.invalid': 'Invalid email',
    'val.password.required': 'Password is required',
    'val.password.length': 'Minimum 8 characters',
    'val.password.letter': 'Must contain at least one letter',
    'val.password.number': 'Must contain at least one number',
    'val.password.match': 'Passwords do not match',
    'val.username.empty': 'Username cannot be empty',
    'val.username.format': 'Username: 3-20 chars, letters, numbers and _ only',
    'val.password.current': 'Enter your current password',

    // Confirm dialogs
    'confirm.delete': (code) => `Delete /${code}?`,
    'confirm.delete.error': 'Error deleting: ',

    // Session expired
    'session.expired': 'Session expired. Please sign in again.',

    // Copied in table
    'table.copied': 'Copied!',

    // Generic
    'loading': 'Loading...',
    'error.login': 'Could not sign in',
    'error.register': 'Could not create the account',
    'error.save': 'Could not save',
    'error.password': 'Could not change the password',
    'error.rate': 'Too many requests. Wait a moment.',
  }
};

function t(key, ...args) {
  const dict = TR[currentLang] || TR.es;
  const fallback = TR.es;
  let val = dict[key];
  if (val === undefined) val = fallback[key];
  if (val === undefined) return key;
  if (typeof val === 'function') return val(...args);
  return val;
}

function applyI18n() {
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });

  // Update language toggle buttons
  const btnEs = document.getElementById('lang-es');
  const btnEn = document.getElementById('lang-en');
  if (btnEs && btnEn) {
    if (currentLang === 'es') {
      btnEs.className = 'px-2.5 py-1 transition-all lang-btn-active';
      btnEn.className = 'px-2.5 py-1 transition-all lang-btn-inactive';
    } else {
      btnEn.className = 'px-2.5 py-1 transition-all lang-btn-active';
      btnEs.className = 'px-2.5 py-1 transition-all lang-btn-inactive';
    }
  }
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyI18n();

  // Re-render dynamic content for the current view
  if (currentView === 'dashboard' && allUrls.length > 0) {
    renderTrafficChart(allUrls);
    renderRecentActivity(allUrls);
  }
  if (currentView === 'mylinks') {
    loadMyLinks();
  }
  if (currentView === 'profile') {
    loadProfile();
  }

  // Update status text based on last known state
  checkStatus();
}

