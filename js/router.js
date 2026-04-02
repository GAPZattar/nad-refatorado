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
        { id:'avaliar-decidir', label:'Avaliar e Decidir',     icon:'⚖', badge:pend, badgeAlert:pend>0 },
        { id:'comprovacao',  label:'Informes Recebidos',       icon:'📎' },
        { id:'publicacao',   label:'Publicar Proposições',    icon:'📤', divider:true },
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
      <div class="sidebar-header" style="display:flex;align-items:center;justify-content:space-between">
        <div class="sidebar-logo">
          <div class="sidebar-logo-icon">⚖</div>
          <div class="sidebar-logo-text">
            <strong>Sistema NAD</strong>
            <small>COCI · Corregedoria Nacional</small>
          </div>
        </div>
        <button onclick="Router.showGlossary()" title="Glossário"
          style="width:28px;height:28px;border-radius:50%;border:1.5px solid rgba(255,255,255,.15);background:rgba(255,255,255,.08);color:#94a3b8;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:var(--transition)"
          onmouseenter="this.style.background='rgba(255,255,255,.15)';this.style.color='#fff'" onmouseleave="this.style.background='rgba(255,255,255,.08)';this.style.color='#94a3b8'">?</button>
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
          v2.2 · ${new Date().toLocaleDateString('pt-BR')}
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
    'avaliar-decidir': () => Pages.Workflow.renderAvaliarDecidir(),
    'validacao':    () => Pages.Workflow.renderAvaliarDecidir(),
    'avaliacao':    () => Pages.Workflow.renderAvaliarDecidir(),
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
      try {
        const fn = PAGES[pageId];
        if (fn) fn();
        else mc.innerHTML = '<div class="permission-wall"><div class="icon">🚧</div><h3>Página em desenvolvimento</h3></div>';
      } catch (err) {
        console.error('[NAD] Erro ao renderizar página:', err);
        mc.innerHTML = `<div style="padding:40px;color:red"><strong>Erro:</strong> ${err.message}<br><pre>${err.stack}</pre></div>`;
      }
    }, 40);
  }

  function showGlossary() {
    UI.openModal('📖 Glossário do Sistema NAD', `
      <div style="font-size:13px;color:var(--text-2);margin-bottom:14px">Termos utilizados no sistema e na documentação negocial v2.2.</div>
      <table style="width:100%;font-size:13px">
        <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Termo</th><th style="text-align:left;padding:8px;border-bottom:2px solid var(--border)">Definição</th></tr></thead>
        <tbody>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Correição</td><td style="padding:8px;border-bottom:1px solid var(--border)">Ato fiscalizatório formal realizado pela Corregedoria Nacional junto a um MP.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Proposição</td><td style="padding:8px;border-bottom:1px solid var(--border)">Determinação ou recomendação emanada de um ato correcional.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Determinação</td><td style="padding:8px;border-bottom:1px solid var(--border)">Proposição de caráter obrigatório; descumprimento pode ensejar medidas administrativas.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Recomendação</td><td style="padding:8px;border-bottom:1px solid var(--border)">Proposição de caráter orientativo; descumprimento não gera sanção direta, mas é monitorado.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Movimentação</td><td style="padding:8px;border-bottom:1px solid var(--border)">Informe de cumprimento enviado pelo Membro do MP, sujeito a validação do NAD.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Avaliar e Decidir</td><td style="padding:8px;border-bottom:1px solid var(--border)">Ato unificado do NAD que valida movimentações e decide sobre o cumprimento das proposições.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Membro do MP</td><td style="padding:8px;border-bottom:1px solid var(--border)">MP ou membro do MP que é objeto da correição e destinatário das proposições.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">Membro Auxiliar</td><td style="padding:8px;border-bottom:1px solid var(--border)">Membro do MP cedido à Corregedoria Nacional para atuar na COCI.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">NAD</td><td style="padding:8px;border-bottom:1px solid var(--border)">Núcleo de Acompanhamento de Decisões — unidade de gestão dentro da COCI.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">COCI</td><td style="padding:8px;border-bottom:1px solid var(--border)">Coordenadoria de Atividades de Controle Interno — setor da Corregedoria Nacional.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">COI</td><td style="padding:8px;border-bottom:1px solid var(--border)">Coordenadoria de Inovações, Inteligência e Estágio Probatório.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">SCI</td><td style="padding:8px;border-bottom:1px solid var(--border)">Sistema de Correições e Inspeções do CNMP — sistema de origem das proposições.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">ELO</td><td style="padding:8px;border-bottom:1px solid var(--border)">Sistema de processo eletrônico do CNMP; o número ELO é a chave processual.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">OCD</td><td style="padding:8px;border-bottom:1px solid var(--border)">Organização e Controle Documental — modalidade de ato correcional.</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid var(--border);font-weight:700">PCA</td><td style="padding:8px;border-bottom:1px solid var(--border)">Procedimento de Controle Administrativo.</td></tr>
          <tr><td style="padding:8px;font-weight:700">Não se Aplica Mais</td><td style="padding:8px">Status atribuído quando fato superveniente torna a proposição sem efeito (anteriormente "Prejudicada").</td></tr>
        </tbody>
      </table>`, 680);
  }

  return { renderSidebar, setActiveNav, navigate, showGlossary };
})();
