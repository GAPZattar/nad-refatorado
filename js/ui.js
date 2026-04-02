/**
 * ui.js — Componentes e helpers de interface compartilhados
 */

const UI = (() => {

  // ── Formatadores ─────────────────────────────────────────────────
  const fmt = d => {
    if (!d) return '—';
    const s = (typeof d === 'string' ? d.split('T')[0] : d.toISOString().split('T')[0]).split('-');
    return `${s[2]}/${s[1]}/${s[0]}`;
  };
  const fmtDT = d => {
    if (!d) return '—';
    const dt = new Date(d);
    return `${fmt(d)} às ${String(dt.getHours()).padStart(2,'0')}:${String(dt.getMinutes()).padStart(2,'0')}`;
  };
  const isVencida = p =>
    p.prazoComprovacao &&
    p.prazoComprovacao < TODAY() &&
    !p.status.includes('encerrada');

  const diasRestantes = prazo => Math.ceil((new Date(prazo) - new Date(TODAY())) / 86400000);

  // ── Badges ───────────────────────────────────────────────────────
  function getStatusBadge(statusArr) {
    if (!statusArr || !statusArr.length) return '';
    const [proc, val] = statusArr;
    const p = STATUS_PROCESSUAL[proc] || { label:proc, cls:'badge-gray' };
    const v = STATUS_VALORACAO[val]   || { label:val,  cls:'badge-gray' };
    return `<span class="badge ${p.cls}"><span class="badge-dot"></span>${p.label}</span>
            <span class="badge ${v.cls}" style="margin-left:4px">${v.label}</span>`;
  }

  function getPrazoBadge(p) {
    if (!p.prazoComprovacao || p.status.includes('encerrada')) return '';
    const d = diasRestantes(p.prazoComprovacao);
    if (d < 0)   return `<span class="prazo-badge prazo-vencido">⚠ Prazo Vencido — MP Precisa Agir (${Math.abs(d)}d)</span>`;
    if (d <= 15) return `<span class="prazo-badge prazo-urgente">⚠ ${d}d restantes</span>`;
    return `<span class="prazo-badge prazo-ok">${d}d restantes</span>`;
  }

  function getTipoIcon(tipo) {
    return { 'Determinação':'⚡','Recomendação':'💡','Recomendação Correcional':'📋','Determinação Cautelar':'🔴' }[tipo] || '📄';
  }

  function getPrioridadeColor(p) {
    return { urgente:'#ef4444', alta:'#f59e0b', normal:'#94a3b8' }[p] || '#94a3b8';
  }

  // ── Helpers ──────────────────────────────────────────────────────
  function secDiv(label) {
    return `<div class="sec-div"><span class="sec-div-label">${label}</span><div class="sec-div-line"></div></div>`;
  }

  function emptyState(icon, title, sub) {
    return `<div class="empty-state"><div class="empty-icon">${icon}</div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div>`;
  }

  function permissionWall(msg) {
    return `<div class="permission-wall"><div class="icon">🔒</div><h3>Acesso Restrito</h3><p>${msg}</p></div>`;
  }

  function readonlyNotice(msg) {
    return `<div class="readonly-notice">🔒 ${msg}</div>`;
  }

  function mpNomeAbrev(id) {
    const r = RAMOS_MP.find(x => x.id === id);
    return r ? r.nome.split('—')[1]?.trim() || id : id;
  }

  function membroAux(id) {
    return MEMBROS_AUXILIARES.find(m => m.id === id) || { nome:'—', iniciais:'?' };
  }

  // ── Toast ────────────────────────────────────────────────────────
  function toast(msg, type = 'ok') {
    const c = document.getElementById('toastContainer');
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.innerHTML = `${type==='ok'?'✅':'⚠️'} ${msg}
      <button class="toast-x" onclick="this.parentElement.remove()">×</button>`;
    c.appendChild(t);
    setTimeout(() => t.remove(), 4500);
  }

  // ── Modal ────────────────────────────────────────────────────────
  function openModal(title, contentHTML, maxWidth = 520) {
    const overlay = document.getElementById('modalOverlay');
    const box     = document.getElementById('modalBox');
    box.style.maxWidth = maxWidth + 'px';
    box.innerHTML = `
      <div class="modal-header">
        <div class="modal-title">${title}</div>
        <button class="modal-close" onclick="UI.closeModal()">×</button>
      </div>
      ${contentHTML}`;
    overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
  }

  function handleOverlayClick(e) {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  }

  // ── Tabelas ───────────────────────────────────────────────────────
  function renderEmptyRow(colspan, icon, msg) {
    return `<tr><td colspan="${colspan}">${emptyState(icon, msg)}</td></tr>`;
  }

  // ── Histórico Timeline ────────────────────────────────────────────
  function renderTimeline(historico) {
    if (!historico || !historico.length)
      return `<div class="empty-state" style="padding:24px"><p>Nenhum registro no histórico oficial.</p></div>`;

    return `<div class="timeline">${historico.map((h, i) => {
      const dot  = { comprovacao:'#3b82f6', avaliacao:'#8b5cf6', publicacao:'#10b981' }[h.tipo] || '#94a3b8';
      const icon = { comprovacao:'📎', avaliacao:'⭐', publicacao:'📤' }[h.tipo] || '📄';
      const connector = i < historico.length - 1 ? '<div class="timeline-connector"></div>' : '';
      const id = `ht_${i}_${Date.now()}`;
      return `<div class="timeline-item">
        <div class="timeline-line">
          <div class="timeline-dot" style="background:${dot}"></div>
          ${connector}
        </div>
        <div class="timeline-body">
          <div style="background:#fff;border-radius:10px;padding:14px;box-shadow:var(--shadow)">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px">
              <div style="font-size:12px;font-weight:700;color:var(--text-3);text-transform:uppercase">${icon} ${h.tipo}</div>
              <span class="text-muted mono" style="font-size:11px">${fmtDT(h.data)}</span>
            </div>
            <div class="text-muted" style="margin-bottom:6px">Por: ${h.usuario}</div>
            <div id="${id}" class="long-text" style="${h.descricao.length>300?'max-height:80px;overflow:hidden':''}">
              ${h.descricao.replace(/\n/g,'<br>')}
            </div>
            ${h.descricao.length>300?`<button class="collapse-btn" onclick="UI.toggleText('${id}',this)">Ler mais ↓</button>`:''}
            ${h.arquivos?.length?`<div style="margin-top:8px">${h.arquivos.map(f=>`<span class="tag" style="margin-right:4px">📎 ${f}</span>`).join('')}</div>`:''}
            ${h.statusNovo?`<div style="margin-top:8px">${getStatusBadge(h.statusNovo)}</div>`:''}
          </div>
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  function toggleText(id, btn) {
    const el = document.getElementById(id);
    if (el.style.maxHeight) { el.style.maxHeight=''; el.style.overflow=''; btn.textContent='Recolher ↑'; }
    else { el.style.maxHeight='80px'; el.style.overflow='hidden'; btn.textContent='Ler mais ↓'; }
  }

  // ── Selects reutilizáveis ─────────────────────────────────────────
  function selectRamosMP(selected) {
    return RAMOS_MP.map(r =>
      `<option value="${r.id}" ${selected===r.id?'selected':''}>${r.nome}</option>`).join('');
  }
  function selectTiposProposicao(selected) {
    return TIPOS_PROPOSICAO.map(t =>
      `<option ${selected===t?'selected':''}>${t}</option>`).join('');
  }
  function selectTiposCorreicao(selected) {
    return TIPOS_CORREICAO.map(t =>
      `<option ${selected===t?'selected':''}>${t}</option>`).join('');
  }
  function selectMembrosAux(selected) {
    return MEMBROS_AUXILIARES.map(m =>
      `<option value="${m.id}" ${selected===m.id?'selected':''}>${m.nome}</option>`).join('');
  }
  function selectStatusProcessual(selected) {
    return Object.entries(STATUS_PROCESSUAL).map(([k,v]) =>
      `<option value="${k}" ${selected===k?'selected':''}>${v.label}</option>`).join('');
  }
  function selectStatusValoracao(selected) {
    return Object.entries(STATUS_VALORACAO).map(([k,v]) =>
      `<option value="${k}" ${selected===k?'selected':''}>${v.label}</option>`).join('');
  }

  return {
    fmt, fmtDT, isVencida, diasRestantes,
    getStatusBadge, getPrazoBadge, getTipoIcon, getPrioridadeColor,
    secDiv, emptyState, permissionWall, readonlyNotice,
    mpNomeAbrev, membroAux,
    toast, openModal, closeModal, handleOverlayClick,
    renderEmptyRow, renderTimeline, toggleText,
    selectRamosMP, selectTiposProposicao, selectTiposCorreicao,
    selectMembrosAux, selectStatusProcessual, selectStatusValoracao,
  };
})();
