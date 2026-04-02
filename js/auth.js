/**
 * auth.js — Autenticação e gestão de sessão
 */
const Auth = (() => {
  let _selectedUserId = null;

  function renderLoginProfiles() {
    const container = document.getElementById('loginProfiles');
    container.innerHTML = DEMO_USERS.map(u => {
      const r = ROLES[u.role];
      return `<button class="profile-btn" onclick="Auth.selectProfile('${u.id}')" id="pb_${u.id}">
        <div class="profile-avatar" style="background:${r.color}">${u.avatar}</div>
        <div class="profile-info">
          <strong>${u.nome}</strong>
          <span>${u.cargo} · ${u.orgao}</span>
        </div>
        <span class="profile-role-badge" style="background:${r.bg};color:${r.color}">${r.short}</span>
      </button>`;
    }).join('');
  }

  function selectProfile(uid) {
    _selectedUserId = uid;
    document.querySelectorAll('.profile-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('pb_' + uid).classList.add('selected');
    const u = DEMO_USERS.find(x => x.id === uid);
    const btn = document.getElementById('loginBtn');
    btn.disabled = false;
    btn.textContent = `Entrar como ${u.nome.split(' ')[0]}`;
  }

  function login() {
    if (!_selectedUserId) return;
    const u = DEMO_USERS.find(x => x.id === _selectedUserId);
    State.setUser(u);
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appLayout').classList.remove('hidden');
    document.body.setAttribute('data-role', u.role);
    Router.renderSidebar();
    const defaults = {
      CORREGEDOR:'dashboard', COCI:'dashboard', CN_READONLY:'dashboard',
      PGJ:'dashboard', CGJ:'dashboard', MEMBRO:'meu-painel',
    };
    Router.navigate(defaults[u.role] || 'dashboard');
  }

  function logout() {
    State.setUser(null);
    State.setPage(null);
    document.body.removeAttribute('data-role');
    document.getElementById('appLayout').classList.add('hidden');
    document.getElementById('loginScreen').style.display = 'flex';
    _selectedUserId = null;
    document.querySelectorAll('.profile-btn').forEach(b => b.classList.remove('selected'));
    const btn = document.getElementById('loginBtn');
    btn.disabled = true;
    btn.textContent = 'Selecione um perfil para continuar';
  }

  return { renderLoginProfiles, selectProfile, login, logout };
})();
