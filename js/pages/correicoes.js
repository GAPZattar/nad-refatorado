/** pages/correicoes.js */
Pages.Correicoes = (() => {
  function render() {
    const u = State.get().currentUser;
    const canWrite = ROLES[u.role].canWrite;
    const corrs = ROLES[u.role].seeAllMPs
      ? State.get().correicoes
      : State.get().correicoes.filter(c => c.ramoMP === u.mpOrgao);

    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Correições</h1><p>${corrs.length} correições cadastradas</p></div>
        ${canWrite ? `<div style="display:flex;gap:8px">
          <button class="btn btn-outline" onclick="Router.navigate('importar-sci')">⬆ Importar SCI/XML</button>
          <button class="btn btn-primary" onclick="Pages.Correicoes.openForm()">＋ Nova Correição</button>
        </div>` : ''}
      </div>
      <div class="card">
        <div class="filter-bar">
          <input class="form-input" placeholder="Buscar..." id="fCorr" oninput="Pages.Correicoes.filter()" style="max-width:280px">
          <select class="form-select" id="fCorrTipo" onchange="Pages.Correicoes.filter()" style="width:160px">
            <option value="">Todos os tipos</option>
            ${TIPOS_CORREICAO.map(t=>`<option>${t}</option>`).join('')}
          </select>
        </div>
        <div class="table-wrapper">
          <table>
            <thead><tr><th>Número</th><th>Órgão MP</th><th>Tipo</th><th>Temática</th><th>Período</th><th>Membro Aux.</th><th>Origem</th><th>Props</th><th></th></tr></thead>
            <tbody id="corrTbody"></tbody>
          </table>
        </div>
      </div>`;
    _renderRows(corrs);
  }

  function filter() {
    const q  = (document.getElementById('fCorr')||{value:''}).value.toLowerCase();
    const tp = (document.getElementById('fCorrTipo')||{value:''}).value;
    const u  = State.get().currentUser;
    let c    = ROLES[u.role].seeAllMPs ? State.get().correicoes : State.get().correicoes.filter(x=>x.ramoMP===u.mpOrgao);
    if (q)  c = c.filter(x => (x.numero+x.ramoMP+(x.tematica||'')).toLowerCase().includes(q));
    if (tp) c = c.filter(x => x.tipo===tp);
    _renderRows(c);
  }

  function _renderRows(corrs) {
    const u = State.get().currentUser;
    const canWrite = ROLES[u.role].canWrite;
    const tbody = document.getElementById('corrTbody');
    if (!tbody) return;
    if (!corrs.length) { tbody.innerHTML = UI.renderEmptyRow(9,'📁','Nenhuma correição encontrada'); return; }
    tbody.innerHTML = corrs.map(c => {
      const nP = State.get().proposicoes.filter(p=>p.correicaoId===c.id).length;
      const ma = UI.membroAux(c.membroAuxiliar);
      return `<tr>
        <td><span class="chip chip-blue">${c.numero}</span></td>
        <td><strong>${c.ramoMP}</strong><br><span class="text-muted" style="font-size:11px">${UI.mpNomeAbrev(c.ramoMP)}</span></td>
        <td><span class="badge badge-gray">${c.tipo}</span></td>
        <td class="ellipsis" style="max-width:200px">${c.tematica||'—'}</td>
        <td class="text-muted">${UI.fmt(c.dataInicio)}<br>${UI.fmt(c.dataFim)}</td>
        <td>${ma.iniciais?`<span class="chip chip-blue">${ma.iniciais}</span>`:'—'}</td>
        <td>${c.origemSCI?`<span class="badge badge-teal" style="font-size:10px">SCI</span>`:'<span class="badge badge-gray" style="font-size:10px">Manual</span>'}</td>
        <td class="mono">${nP}</td>
        <td style="white-space:nowrap">
          <button class="btn btn-ghost btn-sm" onclick="Pages.Correicoes.view(${c.id})">Ver</button>
          ${canWrite?`<button class="btn btn-outline btn-sm" style="margin-left:4px" onclick="Pages.Correicoes.openForm(${c.id})">✏️</button>`:''}
        </td>
      </tr>`;
    }).join('');
  }

  function view(id) {
    const c = State.get().correicoes.find(x=>x.id===id);
    if (!c) return;
    const props = State.get().proposicoes.filter(p=>p.correicaoId===id);
    UI.openModal(`Correição ${c.numero}`, `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:20px">
        ${[['Órgão',c.ramoMP],['Tipo',c.tipo],['Início',UI.fmt(c.dataInicio)],['Fim',UI.fmt(c.dataFim)],
           ['Membro Aux.',UI.membroAux(c.membroAuxiliar).nome],['Nº ELO',c.numeroElo||'—']].map(([l,v])=>
        `<div><div class="text-muted" style="font-size:11px">${l}</div><div style="font-size:13px;font-weight:600">${v||'—'}</div></div>`).join('')}
      </div>
      <div class="mb-14"><div class="text-muted" style="font-size:11px;margin-bottom:4px">Temática</div><div>${c.tematica||'—'}</div></div>
      ${c.origemSCI?`<div class="mb-14"><span class="badge badge-teal">Importado do SCI</span> <span class="text-muted">${UI.fmt(c.dataImportacaoSCI)}</span></div>`:''}
      ${UI.secDiv('Proposições')}
      ${props.map(p=>`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f1f5f9;cursor:pointer" onclick="UI.closeModal();Pages.Proposicoes.viewById(${p.id})">
        <span class="chip chip-blue">${p.numero}</span>
        <div style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.descricao}</div>
        ${UI.getStatusBadge(p.status)}
      </div>`).join('') || UI.emptyState('📭','Sem proposições')}
      <button class="btn btn-ghost" style="width:100%;margin-top:14px" onclick="UI.closeModal()">Fechar</button>`, 600);
  }

  function openForm(editId) {
    const c = editId ? State.get().correicoes.find(x=>x.id===editId) : null;
    UI.openModal(c?`Editar ${c.numero}`:'Nova Correição', `
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Número <span class="req">*</span></label>
          <input class="form-input" id="cn_num" value="${c?c.numero:''}" placeholder="COR-2025-01"></div>
        <div><label class="form-label">Tipo <span class="req">*</span></label>
          <select class="form-select" id="cn_tipo">${UI.selectTiposCorreicao(c?.tipo)}</select></div>
      </div>
      <div class="mb-14"><label class="form-label">Órgão MP <span class="req">*</span></label>
        <select class="form-select" id="cn_ramo"><option value="">Selecione...</option>${UI.selectRamosMP(c?.ramoMP)}</select></div>
      <div class="mb-14"><label class="form-label">Temática</label>
        <input class="form-input" id="cn_tematica" value="${c?c.tematica||'':''}"></div>
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Início</label><input type="date" class="form-input" id="cn_ini" value="${c?c.dataInicio:''}"></div>
        <div><label class="form-label">Fim</label><input type="date" class="form-input" id="cn_fim" value="${c?c.dataFim:''}"></div>
      </div>
      <div class="mb-14"><label class="form-label">Nº ELO</label>
        <input class="form-input" id="cn_elo" value="${c?c.numeroElo||'':''}" placeholder="1234567-89.2024.1.01.0001"></div>
      <div class="form-grid form-grid-2 mb-20">
        <div><label class="form-label">Membro Auxiliar</label>
          <select class="form-select" id="cn_ma">${UI.selectMembrosAux(c?.membroAuxiliar)}</select></div>
        <div><label class="form-label">Status</label>
          <select class="form-select" id="cn_st">
            <option value="ativo" ${!c||c.status==='ativo'?'selected':''}>Ativo</option>
            <option value="inativo" ${c?.status==='inativo'?'selected':''}>Inativo</option>
          </select></div>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Correicoes.save(${editId||'null'})">💾 Salvar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`, 580);
  }

  function save(editId) {
    const g = id => document.getElementById(id)?.value;
    const numero = g('cn_num')?.trim();
    const ramo   = g('cn_ramo');
    if (!numero || !ramo) { UI.toast('Preencha os campos obrigatórios','warn'); return; }
    const ramoInfo = RAMOS_MP.find(r=>r.id===ramo);
    const data = {
      numero, tipo:g('cn_tipo'), ramoMP:ramo,
      ramoMPNome: ramoInfo?.nome||ramo,
      tematica:g('cn_tematica'), dataInicio:g('cn_ini'), dataFim:g('cn_fim'),
      numeroElo:g('cn_elo'), membroAuxiliar:Number(g('cn_ma')),
      status:g('cn_st'), uf:[ramoInfo?.uf||''], observacoes:'',
    };
    if (editId) { State.updateCorreicao(editId, data); UI.toast('Correição atualizada!'); }
    else { State.addCorreicao(data); UI.toast('Correição cadastrada!'); }
    UI.closeModal(); render();
  }

  return { render, filter, view, openForm, save };
})();
