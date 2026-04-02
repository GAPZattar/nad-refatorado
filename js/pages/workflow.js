/** pages/workflow.js — Validação, Avaliação, Comprovação, Publicação */
Pages.Workflow = (() => {

  // ── FILA DE VALIDAÇÃO ──────────────────────────────────────────
  function renderValidacao() {
    const u = State.get().currentUser;
    if (u.role !== 'COCI') { document.getElementById('mainContent').innerHTML = UI.permissionWall('Exclusivo membros COCI.'); return; }
    const pendentes = State.pendentesValidacao();
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Fila de Validação</h1><p>Movimentações aguardando análise do NAD</p></div>
      ${!pendentes.length
        ? `<div class="card">${UI.emptyState('✅','Fila limpa','Nenhuma movimentação pendente.')}</div>`
        : `<div style="display:flex;flex-direction:column;gap:10px">
          ${pendentes.map(m => `
          <div style="background:#fff;border-radius:12px;padding:18px;box-shadow:var(--shadow);border:1.5px solid #fde68a">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;flex-wrap:wrap;gap:8px">
              <div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap">
                  <span class="chip chip-blue">${m.prop.numero}</span>
                  <span class="badge badge-${m.status==='Cumprida'?'green':'blue'}">${m.status}</span>
                </div>
                <div style="font-size:14px;font-weight:600;margin-bottom:3px">${m.prop.descricao}</div>
                <div class="text-muted">${m.prop.orgaoResponsavel} · ${m.responsavel} · ${UI.fmt(m.data)}</div>
              </div>
              <span class="validacao-badge val-pendente">⏳ Aguard. NAD</span>
            </div>
            <div style="background:#f8fafc;border-radius:8px;padding:12px;font-size:13px;line-height:1.7;margin-bottom:14px">${m.descricao}</div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-success btn-sm" onclick="Pages.Workflow.aprovar(${m.prop.id},${m.id})">✅ Aprovar</button>
              <button class="btn btn-danger btn-sm" onclick="Pages.Workflow.openDevolucao(${m.prop.id},${m.id})">↩️ Devolver</button>
              <button class="btn btn-ghost btn-sm" onclick="Pages.Proposicoes.viewById(${m.prop.id})">Ver proposição</button>
            </div>
          </div>`).join('')}
        </div>`}`;
  }

  function aprovar(propId, movId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    const m = p?.movimentacoes?.find(x=>x.id===movId);
    if (!m) return;
    State.updateMovimentacao(propId, movId, { validacao:'aprovada' });
    if (m.status === 'Cumprida') State.updateProposicao(propId, { status:['em_analise', p.status[1]] });
    UI.toast('Movimentação aprovada!');
    Router.navigate('avaliar-decidir');
  }

  function openDevolucao(propId, movId) {
    UI.openModal('↩️ Devolver para Complementação', `
      <p style="font-size:13px;color:var(--text-2);margin-bottom:14px">Informe o que precisa ser complementado:</p>
      <label class="form-label">Nota de devolução <span class="req">*</span></label>
      <textarea class="form-textarea" id="notaDev" rows="4"></textarea>
      <div style="display:flex;gap:10px;margin-top:18px">
        <button class="btn btn-danger" style="flex:1" onclick="Pages.Workflow.devolver(${propId},${movId})">↩️ Devolver</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`);
  }

  function devolver(propId, movId) {
    const nota = document.getElementById('notaDev')?.value?.trim();
    if (!nota) { UI.toast('Insira a nota de devolução','warn'); return; }
    State.updateMovimentacao(propId, movId, { validacao:'devolvida', notaNAD:nota });
    UI.closeModal(); UI.toast('Movimentação devolvida.','warn');
    Router.navigate('avaliar-decidir');
  }

  function openModalMovNAD(propId) {
    UI.openModal('＋ Movimentação NAD', `
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Data <span class="req">*</span></label>
          <input type="date" class="form-input" id="mn_data" value="${TODAY()}"></div>
        <div><label class="form-label">Novo Status</label>
          <div id="mn_st_btns" style="display:flex;gap:6px;margin-top:2px">
            ${['Em Andamento','Cumprida'].map(s=>`<button id="mst_${s.replace(' ','_')}" onclick="Pages.Workflow.setMovStatus('${s}')"
              style="flex:1;padding:8px 4px;border-radius:8px;border:1.5px solid #e2e8f0;background:#fff;font-size:11px;font-weight:600;cursor:pointer;color:#94a3b8;transition:var(--transition)">${s}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="mb-14"><label class="form-label">Descrição <span class="req">*</span></label>
        <textarea class="form-textarea" id="mn_desc" rows="4"></textarea></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Workflow.saveMovNAD(${propId})">💾 Salvar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`);
    _movStatus = 'Em Andamento'; setMovStatus('Em Andamento');
  }

  let _movStatus = 'Em Andamento';
  function setMovStatus(s) {
    _movStatus = s;
    document.querySelectorAll('[id^="mst_"]').forEach(b => {
      const bs = b.id.replace('mst_','').replace('_',' ');
      const on = bs === s;
      b.style.borderColor = on ? (s==='Cumprida'?'#10b981':'#3b82f6') : '#e2e8f0';
      b.style.background  = on ? (s==='Cumprida'?'#d1fae5':'#dbeafe') : '#fff';
      b.style.color       = on ? (s==='Cumprida'?'#065f46':'#1e40af') : '#94a3b8';
    });
  }

  function saveMovNAD(propId) {
    const desc = document.getElementById('mn_desc')?.value?.trim();
    if (!desc) { UI.toast('Preencha a descrição','warn'); return; }
    const p = State.get().proposicoes.find(x=>x.id===propId);
    const mov = {
      data:document.getElementById('mn_data').value, descricao:desc,
      status:_movStatus, responsavel:State.get().currentUser.nome,
      unidade:'NAD/COCI/CNMP', origem:'nad', validacao:'aprovada', notaNAD:'', arquivos:[],
    };
    State.addMovimentacao(propId, mov);
    if (_movStatus==='Cumprida') State.updateProposicao(propId, { status:['em_analise', p.status[1]] });
    UI.closeModal(); UI.toast('Movimentação registrada!');
    Pages.Proposicoes.viewById(propId);
  }

  // ── AVALIAÇÃO ──────────────────────────────────────────────────
  function renderAvaliacao() {
    const u = State.get().currentUser;
    if (!ROLES[u.role].canWrite) { document.getElementById('mainContent').innerHTML = UI.permissionWall('Somente membros COCI podem avaliar.'); return; }
    const props = State.get().proposicoes.filter(p =>
      p.historico.some(h=>h.tipo==='comprovacao') ||
      (p.movimentacoes||[]).some(m=>m.validacao==='aprovada'&&m.status==='Cumprida'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Avaliação</h1><p>Proposições com comprovações recebidas</p></div>
      <div class="card">
        <table>
          <thead><tr><th>Número</th><th>Órgão</th><th>Descrição</th><th>Status Atual</th><th>Comprovações</th><th></th></tr></thead>
          <tbody>
            ${State.get().proposicoes.map(p=>`<tr>
              <td><span class="chip chip-blue">${p.numero}</span></td>
              <td>${p.orgaoResponsavel}</td>
              <td class="ellipsis" style="max-width:220px">${p.descricao}</td>
              <td>${UI.getStatusBadge(p.status)}</td>
              <td class="mono">${p.historico.filter(h=>h.tipo==='comprovacao').length + (p.movimentacoes||[]).filter(m=>m.validacao==='aprovada').length}</td>
              <td><button class="btn btn-primary btn-sm" onclick="Pages.Workflow.openAvaliacaoModal(${p.id})">Avaliar</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function openAvaliacaoModal(propId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    UI.openModal(`Avaliar — ${p.numero}`, `
      <div style="margin-bottom:14px"><div class="text-muted" style="font-size:11px">Proposição</div>
        <div style="font-size:14px;font-weight:600">${p.descricao}</div>
        <div class="text-muted">${p.orgaoResponsavel} · ${p.unidade}</div>
      </div>
      ${UI.secDiv('Decisão')}
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Status Processual</label>
          <select class="form-select" id="av_proc">${UI.selectStatusProcessual(p.status[0])}</select></div>
        <div><label class="form-label">Valoração</label>
          <select class="form-select" id="av_val">${UI.selectStatusValoracao(p.status[1])}</select></div>
      </div>
      <div class="mb-20"><label class="form-label">Fundamentação <span class="req">*</span></label>
        <textarea class="form-textarea" id="av_desc" rows="5"></textarea></div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Workflow.saveAvaliacao(${propId})">✅ Registrar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`, 600);
  }

  function saveAvaliacao(propId) {
    const desc = document.getElementById('av_desc')?.value?.trim();
    if (!desc) { UI.toast('Preencha a fundamentação','warn'); return; }
    const p = State.get().proposicoes.find(x=>x.id===propId);
    const prev = [...p.status];
    const novo  = [document.getElementById('av_proc').value, document.getElementById('av_val').value];
    State.updateProposicao(propId, { status:novo });
    State.addHistorico(propId, {
      tipo:'avaliacao', data:new Date().toISOString(),
      usuario:State.get().currentUser.nome, descricao:desc,
      statusAnterior:prev, statusNovo:novo,
    });
    UI.closeModal(); UI.toast('Avaliação registrada!'); renderAvaliacao();
  }

  // ── AVALIAR E DECIDIR (consolidação de Validação + Avaliação) ──
  function renderAvaliarDecidir() {
    const u = State.get().currentUser;
    if (u.role !== 'COCI') { document.getElementById('mainContent').innerHTML = UI.permissionWall('Exclusivo membros COCI.'); return; }
    const pendentes = State.pendentesValidacao();
    const propsDecisao = State.get().proposicoes.filter(p =>
      p.historico.some(h=>h.tipo==='comprovacao') ||
      (p.movimentacoes||[]).some(m=>m.validacao==='aprovada'&&m.status==='Cumprida'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Avaliar e Decidir</h1><p>Validação de movimentações e decisão sobre proposições</p></div>

      ${UI.secDiv('Movimentações Pendentes de Validação')}
      ${!pendentes.length
        ? `<div class="card mb-14">${UI.emptyState('✅','Fila limpa','Nenhuma movimentação pendente de validação.')}</div>`
        : `<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px">
          ${pendentes.map(m => `
          <div style="background:#fff;border-radius:12px;padding:18px;box-shadow:var(--shadow);border:1.5px solid #fde68a">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;flex-wrap:wrap;gap:8px">
              <div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap">
                  <span class="chip chip-blue">${m.prop.numero}</span>
                  <span class="badge badge-${m.status==='Cumprida'?'green':'blue'}">${m.status}</span>
                </div>
                <div style="font-size:14px;font-weight:600;margin-bottom:3px">${m.prop.descricao}</div>
                <div class="text-muted">${m.prop.orgaoResponsavel} · ${m.responsavel} · ${UI.fmt(m.data)}</div>
              </div>
              <span class="validacao-badge val-pendente">⏳ Aguard. NAD</span>
            </div>
            <div style="background:#f8fafc;border-radius:8px;padding:12px;font-size:13px;line-height:1.7;margin-bottom:14px">${m.descricao}</div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-success btn-sm" onclick="Pages.Workflow.aprovar(${m.prop.id},${m.id})">✅ Aprovar</button>
              <button class="btn btn-danger btn-sm" onclick="Pages.Workflow.openDevolucao(${m.prop.id},${m.id})">↩️ Devolver</button>
              <button class="btn btn-ghost btn-sm" onclick="Pages.Proposicoes.viewById(${m.prop.id})">Ver proposição</button>
            </div>
          </div>`).join('')}
        </div>`}

      ${UI.secDiv('Proposições para Decisão Final')}
      ${!propsDecisao.length
        ? `<div class="card">${UI.emptyState('📋','Nenhuma proposição','Nenhuma proposição aguardando decisão final.')}</div>`
        : `<div class="card">
        <table>
          <thead><tr><th>Número</th><th>Órgão</th><th>Descrição</th><th>Status</th><th>Informes</th><th></th></tr></thead>
          <tbody>
            ${propsDecisao.map(p=>`<tr>
              <td><span class="chip chip-blue">${p.numero}</span></td>
              <td>${p.orgaoResponsavel}</td>
              <td class="ellipsis" style="max-width:220px">${p.descricao}</td>
              <td>${UI.getStatusBadge(p.status)}</td>
              <td class="mono">${p.historico.filter(h=>h.tipo==='comprovacao').length + (p.movimentacoes||[]).filter(m=>m.validacao==='aprovada').length}</td>
              <td><button class="btn btn-primary btn-sm" onclick="Pages.Workflow.openDecisaoModal(${p.id})">⚖ Decidir</button></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`}`;
  }

  let _decisao = 'encerrar';
  function openDecisaoModal(propId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    _decisao = 'encerrar';
    UI.openModal(`⚖ Decidir — ${p.numero}`, `
      <div style="margin-bottom:14px">
        <div class="text-muted" style="font-size:11px">Proposição</div>
        <div style="font-size:14px;font-weight:600">${p.descricao}</div>
        <div class="text-muted">${p.orgaoResponsavel} · ${p.unidade||''}</div>
      </div>
      ${UI.secDiv('Decisão')}
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
        ${[
          {val:'encerrar',    icon:'✅', label:'Encerrar (cumprimento aceito)',       color:'#059669', bg:'#f0fdf4', border:'#bbf7d0'},
          {val:'devolver',    icon:'↩️', label:'Devolver com nota (pede complementação)', color:'#dc2626', bg:'#fef2f2', border:'#fecaca'},
          {val:'republicar',  icon:'🔄', label:'Republicar (cumprimento parcial, novo prazo)', color:'#7c3aed', bg:'#f5f3ff', border:'#ddd6fe'},
          {val:'prejudicada', icon:'⊘',  label:'Prejudicada (fato superveniente)',    color:'#64748b', bg:'#f8fafc', border:'#e2e8f0'},
        ].map(d=>`
          <label id="dec_${d.val}" onclick="Pages.Workflow._setDecisao('${d.val}')"
            style="display:flex;align-items:center;gap:10px;padding:12px;border-radius:10px;border:2px solid ${d.border};background:${d.bg};cursor:pointer;transition:var(--transition)">
            <input type="radio" name="decisao" value="${d.val}" ${d.val==='encerrar'?'checked':''} style="accent-color:${d.color}">
            <span style="font-size:16px">${d.icon}</span>
            <span style="font-size:13px;font-weight:600;color:${d.color}">${d.label}</span>
          </label>`).join('')}
      </div>
      <div class="mb-20">
        <label class="form-label">Justificativa <span class="req">*</span></label>
        <textarea class="form-textarea" id="dec_just" rows="5" placeholder="Fundamente a decisão..."></textarea>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Workflow.saveDecisao(${propId})">⚖ Registrar Decisão</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`, 620);
  }

  function _setDecisao(val) {
    _decisao = val;
    ['encerrar','devolver','republicar','prejudicada'].forEach(v => {
      const el = document.getElementById('dec_'+v);
      if (el) el.style.boxShadow = v===val ? '0 0 0 2px #3b82f6' : 'none';
    });
  }

  function saveDecisao(propId) {
    const just = document.getElementById('dec_just')?.value?.trim();
    if (!just) { UI.toast('Preencha a justificativa','warn'); return; }
    const p = State.get().proposicoes.find(x=>x.id===propId);
    const prev = [...p.status];
    let novo;

    switch (_decisao) {
      case 'encerrar':
        novo = ['encerrada','finalizada'];
        State.updateProposicao(propId, { status:novo });
        break;
      case 'devolver': {
        novo = [...p.status];
        const lastApproved = (p.movimentacoes||[]).filter(m=>m.validacao==='aprovada').slice(-1)[0];
        if (lastApproved) {
          State.updateMovimentacao(propId, lastApproved.id, { validacao:'devolvida', notaNAD:just });
        }
        break;
      }
      case 'republicar':
        novo = ['aguardando_comprovacao', p.status[1]];
        State.updateProposicao(propId, { status:novo });
        break;
      case 'prejudicada':
        novo = ['encerrada','prejudicada'];
        State.updateProposicao(propId, { status:novo });
        break;
    }

    State.addHistorico(propId, {
      tipo:'avaliacao', data:new Date().toISOString(),
      usuario:State.get().currentUser.nome, descricao:just,
      statusAnterior:prev, statusNovo:novo||prev,
    });
    UI.closeModal();
    UI.toast(_decisao==='devolver'?'Movimentação devolvida para complementação.':'Decisão registrada!');
    renderAvaliarDecidir();
  }

  // ── COMPROVAÇÃO ────────────────────────────────────────────────
  function renderComprovacao() {
    const props = State.get().proposicoes.filter(p =>
      p.status.includes('aguardando_comprovacao') || (p.rascunhos||[]).length > 0);
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Informes Recebidos</h1></div>
      <div class="card">
        <table>
          <thead><tr><th>Nº</th><th>Órgão</th><th>Descrição</th><th>Prazo</th><th>Status</th><th>Rascunhos</th><th></th></tr></thead>
          <tbody>
            ${props.map(p=>`<tr>
              <td><span class="chip chip-blue">${p.numero}</span></td>
              <td>${p.orgaoResponsavel}</td>
              <td class="ellipsis" style="max-width:240px">${p.descricao}</td>
              <td>${UI.getPrazoBadge(p)||UI.fmt(p.prazoComprovacao)}</td>
              <td>${UI.getStatusBadge(p.status)}</td>
              <td class="mono">${(p.rascunhos||[]).length}</td>
              <td style="white-space:nowrap">
                ${ROLES[State.get().currentUser.role].canWrite?`<button class="btn btn-primary btn-sm" onclick="Pages.Workflow.openRascunho(${p.id})">＋ Rascunho</button>`:''}
                ${(p.rascunhos||[]).length?`<button class="btn btn-success btn-sm" style="margin-left:4px" onclick="Pages.Workflow.openRevisao(${p.id})">Revisar</button>`:''}
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function openRascunho(propId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    UI.openModal(`📎 Rascunho — ${p.numero}`, `
      <div class="mb-14;font-size:13px;color:var(--text-2)">${p.descricao}</div>
      <div class="mb-14"><label class="form-label">Descrição <span class="req">*</span></label>
        <textarea class="form-textarea" id="rasc_desc" rows="6"></textarea></div>
      <div class="mb-14"><label class="form-label">Observações</label>
        <textarea class="form-textarea" id="rasc_obs" rows="2"></textarea></div>
      <div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;padding:12px;text-align:center;color:var(--text-3);font-size:12px;margin-bottom:20px">
        📎 Upload de anexos disponível na versão integrada ao SCI
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Workflow.saveRascunho(${propId})">💾 Salvar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`, 600);
  }

  function saveRascunho(propId) {
    const desc = document.getElementById('rasc_desc')?.value?.trim();
    if (!desc) { UI.toast('Preencha a descrição','warn'); return; }
    const p = State.get().proposicoes.find(x=>x.id===propId);
    if (!p.rascunhos) p.rascunhos = [];
    p.rascunhos.push({ descricao:desc, observacoes:document.getElementById('rasc_obs').value, arquivos:[], dataCriacao:new Date().toISOString() });
    State.save(); UI.closeModal(); UI.toast('Rascunho salvo!'); renderComprovacao();
  }

  function openRevisao(propId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    UI.openModal(`Revisar e Enviar — ${p.numero}`, `
      ${(p.rascunhos||[]).map((r,i)=>`
      <div style="border:1px solid var(--border);border-radius:10px;padding:14px;margin-bottom:10px">
        <div style="font-size:12px;font-weight:700;color:var(--text-3)">RASCUNHO ${i+1} — ${UI.fmtDT(r.dataCriacao||'')}</div>
        <div style="font-size:13px;margin-top:6px;max-height:80px;overflow:hidden">${r.descricao.replace(/\n/g,'<br>')}</div>
      </div>`).join('')}
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px;font-size:13px;color:#065f46;margin-bottom:14px">
        ℹ️ Ao enviar, a comprovação será registrada e enviada para análise do NAD.
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-success" style="flex:1" onclick="Pages.Workflow.assinarEnviar(${propId})">✅ Assinar e Enviar ao NAD</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Fechar</button>
      </div>`, 600);
  }

  function assinarEnviar(propId) {
    const p = State.get().proposicoes.find(x=>x.id===propId);
    const ultimo = (p.rascunhos||[]).slice(-1)[0];
    State.addHistorico(propId, {
      tipo:'comprovacao', data:new Date().toISOString(),
      usuario:State.get().currentUser.orgao,
      descricao:ultimo.descricao, observacoes:ultimo.observacoes, arquivos:ultimo.arquivos||[]
    });
    State.updateProposicao(propId, { status:['em_analise', p.status[1]], rascunhos:[] });
    UI.closeModal(); UI.toast('Comprovação enviada ao NAD!'); renderComprovacao();
  }

  // ── PUBLICAÇÃO ─────────────────────────────────────────────────
  function renderPublicacao() {
    const u = State.get().currentUser;
    if (!ROLES[u.role].canWrite) { document.getElementById('mainContent').innerHTML = UI.permissionWall('Somente membros COCI podem publicar.'); return; }
    const disp = State.get().proposicoes.filter(p => !p.dataPublicacao && !p.status.includes('encerrada'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Publicar Proposições</h1><p>${disp.length} disponível(eis)</p></div>
        <button class="btn btn-success" onclick="Pages.Workflow.publicarSel()">📤 Publicar Selecionadas</button>
      </div>
      <div class="card">
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <button class="btn btn-ghost btn-sm" onclick="document.querySelectorAll('.pub-chk').forEach(c=>c.checked=true)">Selecionar todos</button>
          <button class="btn btn-ghost btn-sm" onclick="document.querySelectorAll('.pub-chk').forEach(c=>c.checked=false)">Desmarcar</button>
        </div>
        <table>
          <thead><tr><th><input type="checkbox" onchange="document.querySelectorAll('.pub-chk').forEach(c=>c.checked=this.checked)"></th><th>Número</th><th>Órgão</th><th>Descrição</th><th>Prazo proposto</th></tr></thead>
          <tbody>
            ${disp.map(p=>`<tr>
              <td><input type="checkbox" class="pub-chk" value="${p.id}"></td>
              <td><span class="chip chip-blue">${p.numero}</span></td>
              <td>${p.orgaoResponsavel}</td>
              <td class="ellipsis" style="max-width:260px">${p.descricao}</td>
              <td><input type="date" class="form-input" id="pub_prazo_${p.id}" value="${TODAY()}" style="width:150px"></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function publicarSel() {
    const sel = [...document.querySelectorAll('.pub-chk:checked')].map(c=>Number(c.value));
    if (!sel.length) { UI.toast('Selecione ao menos uma proposição','warn'); return; }
    sel.forEach(id => {
      const p = State.get().proposicoes.find(x=>x.id===id);
      const prazo = document.getElementById('pub_prazo_'+id)?.value||null;
      State.updateProposicao(id, { dataPublicacao:new Date().toISOString(), prazoComprovacao:prazo, status:['aguardando_comprovacao',p.status[1]] });
      State.addHistorico(id, {
        tipo:'publicacao', data:new Date().toISOString(), usuario:'Corregedoria Nacional',
        descricao:`Proposição publicada para ${p.orgaoResponsavel}. Prazo: ${UI.fmt(prazo)||'não definido'}.`,
        prazoComprovacao:prazo, statusAnterior:[...p.status], statusNovo:['aguardando_comprovacao',p.status[1]]
      });
    });
    UI.toast(`${sel.length} proposição(ões) publicada(s)!`); renderPublicacao();
  }

  return {
    renderValidacao, aprovar, openDevolucao, devolver, openModalMovNAD, setMovStatus, saveMovNAD,
    renderAvaliacao, openAvaliacaoModal, saveAvaliacao,
    renderAvaliarDecidir, openDecisaoModal, _setDecisao, saveDecisao,
    renderComprovacao, openRascunho, saveRascunho, openRevisao, assinarEnviar,
    renderPublicacao, publicarSel,
  };
})();
