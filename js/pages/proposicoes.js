/** pages/proposicoes.js */
Pages.Proposicoes = (() => {

  function render() {
    const S = State.get();
    if (S.selectedProposicaoId) {
      const p = S.proposicoes.find(x => x.id === S.selectedProposicaoId);
      if (p) { _renderDetail(p); return; }
      State.setSelectedP(null);
    }
    const u = S.currentUser;
    const canWrite = ROLES[u.role].canWrite;
    const props = State.getProposicoesForUser();
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Proposições</h1><p id="propCount">${props.length} proposição(ões)</p></div>
        ${canWrite ? `<button class="btn btn-primary" onclick="Pages.Proposicoes.openForm()">＋ Nova Proposição</button>` : ''}
      </div>
      ${!ROLES[u.role].seeAllMPs ? UI.readonlyNotice(`Você visualiza apenas as proposições do ${u.mpOrgao||u.orgao}.`) : ''}
      <div class="card">
        <div class="filter-bar">
          <input class="form-input" placeholder="Buscar..." id="fProp" oninput="Pages.Proposicoes.filter()" style="flex:1;max-width:300px">
          <select class="form-select" id="fPropSt" onchange="Pages.Proposicoes.filter()" style="width:170px">
            <option value="">Todos os status</option>
            ${UI.selectStatusProcessual('')}
          </select>
          <select class="form-select" id="fPropTp" onchange="Pages.Proposicoes.filter()" style="width:160px">
            <option value="">Todos os tipos</option>
            ${UI.selectTiposProposicao('')}
          </select>
          ${ROLES[u.role].seeAllMPs ? `<select class="form-select" id="fPropMP" onchange="Pages.Proposicoes.filter()" style="width:100px">
            <option value="">Todos MPs</option>
            ${[...new Set(S.proposicoes.map(p=>p.orgaoResponsavel))].map(mp=>`<option>${mp}</option>`).join('')}
          </select>` : ''}
        </div>
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Número</th><th>Órgão</th><th>Tipo</th><th>Unidade / Descrição</th><th>Prazo</th><th>Status</th><th>Movimentações</th><th></th></tr></thead>
            <tbody id="propTbody"></tbody>
          </table>
        </div>
      </div>`;
    _renderRows(props);
  }

  function filter() {
    const q  = document.getElementById('fProp')?.value?.toLowerCase()||'';
    const st = document.getElementById('fPropSt')?.value||'';
    const tp = document.getElementById('fPropTp')?.value||'';
    const mp = document.getElementById('fPropMP')?.value||'';
    let props = State.getProposicoesForUser();
    if (q)  props = props.filter(p => (p.numero+p.descricao+(p.unidade||'')).toLowerCase().includes(q));
    if (st) props = props.filter(p => p.status.includes(st));
    if (tp) props = props.filter(p => p.tipo === tp);
    if (mp) props = props.filter(p => p.orgaoResponsavel === mp);
    const el = document.getElementById('propCount');
    if (el) el.textContent = `${props.length} proposição(ões)`;
    _renderRows(props);
  }

  function _renderRows(props) {
    const u = State.get().currentUser;
    const canWrite = ROLES[u.role].canWrite;
    const tbody = document.getElementById('propTbody');
    if (!tbody) return;
    if (!props.length) { tbody.innerHTML = UI.renderEmptyRow(8,'🔍','Nenhuma proposição encontrada'); return; }
    tbody.innerHTML = props.map(p => {
      const pendMov = (p.movimentacoes||[]).filter(m=>m.validacao==='pendente').length;
      const prio    = UI.getPrioridadeColor(p.prioridade);
      const sciTag  = p.correicaoId ? (State.get().correicoes.find(c=>c.id===p.correicaoId)?.origemSCI ?
        '<span class="badge badge-teal" style="font-size:10px">SCI</span>' : '') : '';
      return `<tr style="cursor:pointer" onclick="Pages.Proposicoes.viewById(${p.id})">
        <td>
          <span class="chip chip-blue">${p.numero}</span>
          <div style="width:4px;height:4px;border-radius:50%;background:${prio};display:inline-block;margin-left:5px"></div>
          ${sciTag}
        </td>
        <td><strong style="font-size:12px">${p.orgaoResponsavel}</strong></td>
        <td><span class="badge badge-gray" style="font-size:11px">${p.tipo}</span></td>
        <td style="max-width:260px">
          <div class="ellipsis" style="font-weight:600;font-size:13px">${p.descricao}</div>
          <div class="text-muted">${p.unidade}</div>
        </td>
        <td>${UI.getPrazoBadge(p)||`<span class="text-muted">${UI.fmt(p.prazoComprovacao)}</span>`}</td>
        <td>${UI.getStatusBadge(p.status)}</td>
        <td>
          ${pendMov?`<span class="badge badge-amber">⏳ ${pendMov} pend.</span>`:''}
          <span class="text-muted">${(p.movimentacoes||[]).length} mov.</span>
        </td>
        <td onclick="event.stopPropagation()" style="white-space:nowrap">
          <button class="btn btn-ghost btn-sm" onclick="Pages.Proposicoes.viewById(${p.id})">Ver</button>
          ${canWrite?`<button class="btn btn-outline btn-sm" style="margin-left:4px" onclick="Pages.Proposicoes.openForm(${p.id})">✏️</button>`:''}
        </td>
      </tr>`;
    }).join('');
  }

  function viewById(id) {
    State.setSelectedP(id);
    Router.navigate('proposicoes');
  }

  function _renderDetail(p) {
    const u = State.get().currentUser;
    const canWrite = ROLES[u.role].canWrite;
    const isNAD = u.role === 'COCI';
    const corr = State.get().correicoes.find(x => x.id === p.correicaoId);
    document.getElementById('mainContent').innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="State.setSelectedP(null);Router.navigate('proposicoes')" style="margin-bottom:18px">← Voltar</button>
      <div class="card mb-14">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
              <span class="chip chip-blue">${p.numero}</span>
              ${UI.getStatusBadge(p.status)}
              ${UI.getPrazoBadge(p)}
              ${corr?.origemSCI?'<span class="badge badge-teal" style="font-size:10px">SCI</span>':''}
            </div>
            <h2 style="font-size:18px;font-weight:800;margin-bottom:6px">${p.descricao}</h2>
            <div class="text-muted">${p.orgaoResponsavel} · ${p.unidade}</div>
            ${p.tags?.length?`<div style="margin-top:8px">${p.tags.map(t=>`<span class="tag">${t}</span>`).join(' ')}</div>`:''}
          </div>
          <div style="display:flex;gap:8px;margin-left:16px">
            ${canWrite?`<button class="btn btn-outline btn-sm" onclick="Pages.Proposicoes.openForm(${p.id})">✏️</button>`:''}
            ${isNAD?`<button class="btn btn-primary btn-sm" onclick="Pages.Workflow.openModalMovNAD(${p.id})">＋ Movimentação NAD</button>`:''}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding-top:14px;border-top:1px solid #f1f5f9">
          ${[['Tipo',`${UI.getTipoIcon(p.tipo)} ${p.tipo}`],['Origem',p.origem||'—'],['Prazo',UI.fmt(p.prazoComprovacao)],['Correição',corr?corr.numero:'—']].map(([l,v])=>
          `<div><div class="text-muted" style="font-size:10px;text-transform:uppercase;letter-spacing:.05em;margin-bottom:3px">${l}</div>
          <div style="font-size:13px;font-weight:600">${v}</div></div>`).join('')}
        </div>
        ${p.matriculaMembro?`<div style="margin-top:10px;font-size:12px;color:var(--text-3)">Matrícula SCI: <span class="mono chip chip-blue">${p.matriculaMembro}</span></div>`:''}
      </div>

      ${(p.movimentacoes||[]).length ? `
      <div class="card mb-14">
        <div class="chart-title" style="margin-bottom:14px">Movimentações do Correicionado
          ${isNAD?`<span class="text-muted" style="font-weight:400;font-size:12px"> · ${(p.movimentacoes||[]).filter(m=>m.validacao==='pendente').length} aguardando validação</span>`:''}
        </div>
        ${(p.movimentacoes||[]).map(m=>`
        <div style="border:1.5px solid ${m.validacao==='devolvida'?'#fecaca':m.validacao==='pendente'?'#fde68a':'#e2e8f0'};border-radius:10px;padding:14px;margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;flex-wrap:wrap;gap:6px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span class="badge badge-${m.status==='Cumprida'?'green':m.status==='Não Cumprida'?'red':'blue'}">${m.status}</span>
              <span class="validacao-badge ${m.validacao==='aprovada'?'val-aprovada':m.validacao==='pendente'?'val-pendente':m.validacao==='devolvida'?'val-devolvida':'val-nad'}">
                ${m.validacao==='aprovada'?'✅ Validada':m.validacao==='pendente'?'⏳ Aguard. validação':m.validacao==='devolvida'?'↩️ Devolvida':'🏛️ NAD'}
              </span>
            </div>
            <span class="text-muted mono" style="font-size:11px">${UI.fmt(m.data)} · ${m.responsavel}</span>
          </div>
          <div class="long-text">${m.descricao}</div>
          ${m.notaNAD?`<div style="margin-top:10px;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:10px 12px">
            <div style="font-size:11px;font-weight:700;color:#991b1b;margin-bottom:3px">↩️ Nota de devolução — NAD</div>
            <div style="font-size:12px;color:#7f1d1d;line-height:1.6">${m.notaNAD}</div>
          </div>`:''}
          ${isNAD&&m.validacao==='pendente'?`<div style="display:flex;gap:8px;margin-top:12px">
            <button class="btn btn-success btn-sm" onclick="Pages.Workflow.aprovar(${p.id},${m.id})">✅ Aprovar</button>
            <button class="btn btn-danger btn-sm" onclick="Pages.Workflow.openDevolucao(${p.id},${m.id})">↩️ Devolver</button>
          </div>`:''}
        </div>`).join('')}
      </div>` : ''}

      <div class="card">
        <div class="chart-title" style="margin-bottom:14px">Histórico Oficial</div>
        ${UI.renderTimeline(p.historico)}
      </div>`;
  }

  function openForm(editId) {
    const p = editId ? State.get().proposicoes.find(x=>x.id===editId) : null;
    const corrOpts = State.get().correicoes.map(c =>
      `<option value="${c.id}" ${p?.correicaoId===c.id?'selected':''}>${c.numero} — ${c.ramoMP}</option>`).join('');
    UI.openModal(p?`Editar ${p.numero}`:'Nova Proposição', `
      ${UI.secDiv('Identificação')}
      <div class="form-grid form-grid-3 mb-14">
        <div><label class="form-label">Número <span class="req">*</span></label>
          <input class="form-input" id="pn_num" value="${p?p.numero:''}" placeholder="PROP-2025-0001"></div>
        <div><label class="form-label">Tipo <span class="req">*</span></label>
          <select class="form-select" id="pn_tipo">${UI.selectTiposProposicao(p?.tipo)}</select></div>
        <div><label class="form-label">Prioridade</label>
          <select class="form-select" id="pn_prio">
            ${['urgente','alta','normal'].map(v=>`<option value="${v}" ${p?.prioridade===v?'selected':''}>${v.charAt(0).toUpperCase()+v.slice(1)}</option>`).join('')}
          </select></div>
      </div>
      <div class="mb-14"><label class="form-label">Correição vinculada <span class="req">*</span></label>
        <select class="form-select" id="pn_corr"><option value="">Selecione...</option>${corrOpts}</select></div>
      <div class="mb-14"><label class="form-label">Órgão Responsável <span class="req">*</span></label>
        <select class="form-select" id="pn_orgao"><option value="">Selecione...</option>${UI.selectRamosMP(p?.orgaoResponsavel)}</select></div>
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Unidade</label>
          <input class="form-input" id="pn_und" value="${p?p.unidade||'':''}"></div>
        <div><label class="form-label">Membro responsável</label>
          <input class="form-input" id="pn_mem" value="${p?p.membro||'':''}"></div>
      </div>
      ${UI.secDiv('Descrição')}
      <div class="mb-14"><label class="form-label">Descrição / Ementa <span class="req">*</span></label>
        <textarea class="form-textarea" id="pn_desc" rows="4">${p?p.descricao:''}</textarea></div>
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Origem do ato</label>
          <select class="form-select" id="pn_ori">${ORIGENS.map(o=>`<option ${p?.origem===o?'selected':''}>${o}</option>`).join('')}</select></div>
        <div><label class="form-label">Prazo comprovação</label>
          <input type="date" class="form-input" id="pn_prazo" value="${p?p.prazoComprovacao||'':''}"></div>
      </div>
      ${UI.secDiv('Status')}
      <div class="form-grid form-grid-2 mb-20">
        <div><label class="form-label">Status Processual</label>
          <select class="form-select" id="pn_proc">${UI.selectStatusProcessual(p?.status?.[0])}</select></div>
        <div><label class="form-label">Valoração</label>
          <select class="form-select" id="pn_val">${UI.selectStatusValoracao(p?.status?.[1])}</select></div>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Proposicoes.save(${editId||'null'})">💾 Salvar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`, 620);
  }

  function save(editId) {
    const g = id => document.getElementById(id)?.value?.trim();
    const num = g('pn_num'); const corr = g('pn_corr'); const desc = g('pn_desc');
    if (!num||!corr||!desc) { UI.toast('Preencha os campos obrigatórios','warn'); return; }
    if (!editId && State.get().proposicoes.find(p=>p.numero===num)) { UI.toast('Número já existe','warn'); return; }
    const data = {
      numero:num, correicaoId:Number(corr), tipo:g('pn_tipo'),
      orgaoResponsavel:g('pn_orgao'), unidade:g('pn_und'), membro:g('pn_mem'),
      descricao:desc, prazoComprovacao:g('pn_prazo')||null,
      origem:g('pn_ori'), prioridade:g('pn_prio'),
      status:[g('pn_proc'), g('pn_val')],
    };
    if (editId) { State.updateProposicao(editId, data); UI.toast('Proposição atualizada!'); }
    else {
      State.addProposicao({ ...data, tags:[], rascunhos:[], movimentacoes:[], historico:[], correicionadoId:null });
      UI.toast('Proposição cadastrada!');
    }
    UI.closeModal(); State.setSelectedP(null); render();
  }

  return { render, filter, viewById, openForm, save };
})();
