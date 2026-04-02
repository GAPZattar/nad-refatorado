/**
 * router.js — Navegação SPA e sidebar adaptativa por perfil
 */
const Router = (() => {

  function _getSidebarNav(role) {
    const pend = State.pendentesValidacao().length;
    const maps = {
      CORREGEDOR: [
        { id:'dashboard',    label:'Painel Executivo',       icon:'▦' },
        { id:'por-unidade',  label:'Por Unidade (MP)',        icon:'🏛' },
        { id:'por-situacao', label:'Por Situação',            icon:'📊' },
        { id:'membros-aux',  label:'Membros Auxiliares',      icon:'👥' },
        { id:'proposicoes',  label:'Proposições',             icon:'≡' },
        { id:'correicoes',   label:'Correições',              icon:'📁' },
        { id:'relatorios',   label:'Relatórios',              icon:'◈' },
      ],
      COCI: [
        { id:'dashboard',    label:'Painel NAD',              icon:'▦' },
        { id:'correicoes',   label:'Correições',              icon:'📁' },
        { id:'importar-sci', label:'Importar SCI/XML',        icon:'⬆', divider:false },
        { id:'proposicoes',  label:'Proposições',             icon:'≡' },
        { id:'validacao',    label:'Fila de Validação',       icon:'◉', badge:pend, badgeAlert:pend>0 },
        { id:'avaliacao',    label:'Avaliação',               icon:'⭐' },
        { id:'comprovacao',  label:'Comprovação',             icon:'📎' },
        { id:'publicacao',   label:'Publicação',              icon:'📤', divider:true },
        { id:'membros-aux',  label:'Membros Auxiliares',      icon:'👥' },
        { id:'usuarios',     label:'Usuários externos',       icon:'🔑' },
        { id:'relatorios',   label:'Relatórios / Exportação', icon:'◈' },
      ],
      CN_READONLY: [
        { id:'dashboard',    label:'Painel de Visão',         icon:'▦' },
        { id:'correicoes',   label:'Correições',              icon:'📁' },
        { id:'proposicoes',  label:'Proposições',             icon:'≡' },
        { id:'membros-aux',  label:'Membros Auxiliares',      icon:'👥' },
        { id:'relatorios',   label:'Relatórios',              icon:'◈' },
      ],
      PGJ: [
        { id:'dashboard',    label:'Painel do MP',            icon:'▦' },
        { id:'proposicoes',  label:'Proposições',             icon:'≡' },
        { id:'correicoes',   label:'Correições',              icon:'📁' },
        { id:'usuarios',     label:'Gestão de Usuários',      icon:'🔑' },
        { id:'relatorios',   label:'Relatórios',              icon:'◈' },
      ],
      CGJ: [
        { id:'dashboard',    label:'Painel do MP',            icon:'▦' },
        { id:'proposicoes',  label:'Proposições',             icon:'≡' },
        { id:'correicoes',   label:'Correições',              icon:'📁' },
        { id:'usuarios',     label:'Gestão de Usuários',      icon:'🔑' },
        { id:'relatorios',   label:'Relatórios',              icon:'◈' },
      ],
      MEMBRO: [
        { id:'meu-painel',   label:'Meu Painel',              icon:'▦' },
        { id:'minhas-props', label:'Minhas Proposições',      icon:'≡' },
        { id:'informar-mov', label:'Informar Movimentação',   icon:'↺' },
        { id:'historico',    label:'Histórico Completo',      icon:'📋' },
      ],
    };
    return maps[role] || [];
  }

  function renderSidebar() {
    const u = State.get().currentUser;
    const r = ROLES[u.role];
    const nav = _getSidebarNav(u.role);
    document.getElementById('sidebar').innerHTML = `
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <div class="sidebar-logo-icon">⚖</div>
          <div class="sidebar-logo-text">
            <strong>Sistema NAD</strong>
            <small>COCI · Corregedoria Nacional</small>
          </div>
        </div>
      </div>
      <div class="sidebar-user">
        <div class="user-avatar-sm" style="background:${r.color}">${u.avatar}</div>
        <div style="flex:1;min-width:0">
          <div class="sidebar-user-name">${u.nome.split(' ')[0]} ${u.nome.split(' ').slice(-1)[0]}</div>
          <div class="sidebar-user-role" style="color:${r.color}">${r.short} · ${u.orgao}</div>
        </div>
      </div>
      <nav class="sidebar-nav">
        ${nav.map(n => {
          const badge = n.badge > 0
            ? `<span class="nav-badge ${n.badgeAlert?'':'neutral'}">${n.badge}</span>`
            : '';
          const divider = n.divider
            ? '<div style="height:1px;background:rgba(255,255,255,.06);margin:8px 0 4px"></div>'
            : '';
          return `${divider}<button class="nav-item" id="nav_${n.id}" onclick="Router.navigate('${n.id}')">
            <span class="nav-item-icon">${n.icon}</span>
            <span class="nav-item-label">${n.label}</span>
            ${badge}
          </button>`;
        }).join('')}
      </nav>
      <div class="sidebar-footer">
        <div style="font-size:10px;color:#334155;text-align:center;margin-bottom:8px">
          v2.1 · ${new Date().toLocaleDateString('pt-BR')}
          ${ROLES[u.role].canWrite?'':' · <span style="color:#475569">Leitura</span>'}
        </div>
        <button onclick="Auth.logout()">← Trocar perfil</button>
        <button onclick="State.reset()" style="margin-top:4px;color:#7f1d1d">↺ Resetar demo</button>
      </div>`;
  }

  function setActiveNav(pageId) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const el = document.getElementById('nav_' + pageId);
    if (el) el.classList.add('active');
  }

  const PAGES = {
    'dashboard':    () => Pages.Dashboard.render(),
    'por-unidade':  () => Pages.Dashboard.renderPorUnidade(),
    'por-situacao': () => Pages.Dashboard.renderPorSituacao(),
    'membros-aux':  () => Pages.Dashboard.renderMembrosAux(),
    'correicoes':   () => Pages.Correicoes.render(),
    'importar-sci': () => SCIImport.renderPage(),
    'proposicoes':  () => Pages.Proposicoes.render(),
    'validacao':    () => Pages.Workflow.renderValidacao(),
    'avaliacao':    () => Pages.Workflow.renderAvaliacao(),
    'comprovacao':  () => Pages.Workflow.renderComprovacao(),
    'publicacao':   () => Pages.Workflow.renderPublicacao(),
    'usuarios':     () => Pages.Usuarios.render(),
    'relatorios':   () => Pages.Relatorios.render(),
    'meu-painel':   () => Pages.Membro.renderPainel(),
    'minhas-props': () => Pages.Membro.renderMinhasProps(),
    'informar-mov': () => Pages.Membro.renderInformarMov(),
    'historico':    () => Pages.Membro.renderHistorico(),
  };

  function navigate(pageId, extra) {
    const S = State.get();
    if (extra !== undefined) State.setSelectedP(extra);
    State.setPage(pageId);
    renderSidebar();
    setActiveNav(pageId);
    const mc = document.getElementById('mainContent');
    mc.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-3)">Carregando…</div>';
    setTimeout(() => {
      const fn = PAGES[pageId];
      if (fn) fn();
      else mc.innerHTML = '<div class="permission-wall"><div class="icon">🚧</div><h3>Página em desenvolvimento</h3></div>';
    }, 40);
  }

  return { renderSidebar, setActiveNav, navigate };
})();
