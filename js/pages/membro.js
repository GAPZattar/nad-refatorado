/** pages/membro.js — Portal do Membro do MP (role MEMBRO) */
Pages.Membro = (() => {

  function renderPainel() {
    const u = State.get().currentUser;
    const minhas   = State.getProposicoesForUser();
    const devolvidas = minhas.flatMap(p=>p.movimentacoes||[]).filter(m=>m.validacao==='devolvida');
    const emVal    = minhas.flatMap(p=>p.movimentacoes||[]).filter(m=>m.validacao==='pendente');
    const vencidas = minhas.filter(UI.isVencida);
    const pendentes= minhas.filter(p=>!p.status.includes('encerrada'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header">
        <h1>Olá, ${u.nome.split(' ')[0]}</h1>
        <p>${u.cargo} · ${u.orgao}${u.unidade?' · '+u.unidade:''}</p>
      </div>
      ${devolvidas.length?`<div class="alert-banner alert-danger" onclick="Router.navigate('minhas-props')">
        <span class="alert-icon">↩️</span>
        <span class="alert-text">${devolvidas.length} movimentação(ões) devolvida(s) pelo NAD.</span>
        <span class="alert-link">Ver →</span></div>`:''}
      ${emVal.length?`<div class="alert-banner alert-warning">
        <span class="alert-icon">⏳</span><span class="alert-text">${emVal.length} movimentação(ões) aguardando análise do NAD.</span></div>`:''}
      ${vencidas.length?`<div class="alert-banner alert-danger" onclick="Router.navigate('minhas-props')">
        <span class="alert-icon">🚨</span><span class="alert-text">${vencidas.length} proposição(ões) com prazo vencido — MP Precisa Agir!</span>
        <span class="alert-link">Verificar →</span></div>`:''}
      <div class="stats-grid stats-grid-4 mb-14">
        <div class="stat-card" style="border-left-color:#6366f1"><div class="stat-label">Total</div><div class="stat-value">${minhas.length}</div></div>
        <div class="stat-card" style="border-left-color:#10b981"><div class="stat-label">Finalizadas</div><div class="stat-value">${minhas.filter(p=>p.status.includes('finalizada')).length}</div></div>
        <div class="stat-card" style="border-left-color:#3b82f6"><div class="stat-label">Pendentes</div><div class="stat-value">${pendentes.length}</div></div>
        <div class="stat-card" style="border-left-color:#ef4444"><div class="stat-label">Vencidas</div><div class="stat-value">${vencidas.length}</div></div>
      </div>
      <div class="chart-title mb-8">Proposições pendentes</div>
      ${!pendentes.length
        ? `<div style="background:#f0fdf4;border-radius:12px;padding:20px;text-align:center;color:#065f46">✅ Todas as proposições estão cumpridas.</div>`
        : `<div style="display:flex;flex-direction:column;gap:8px">
          ${pendentes.map(p=>`
          <div style="background:#fff;border-radius:12px;padding:14px 16px;box-shadow:var(--shadow);cursor:pointer;border:1.5px solid transparent;transition:var(--transition)"
            onmouseenter="this.style.borderColor='#bfdbfe'" onmouseleave="this.style.borderColor='transparent'"
            onclick="State.setSelectedP(${p.id});Router.navigate('minhas-props')">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap">
                  <span class="chip chip-teal">${p.numero}</span>
                  <span class="text-muted" style="font-size:11px">${p.tipo}</span>
                </div>
                <div class="ellipsis" style="font-size:13px;font-weight:600">${p.descricao}</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;margin-left:12px;flex-shrink:0">
                ${UI.getStatusBadge(p.status)}${UI.getPrazoBadge(p)}
              </div>
            </div>
          </div>`).join('')}
        </div>`}`;
  }

  function renderMinhasProps() {
    const S = State.get();
    if (S.selectedProposicaoId) {
      const minhas = State.getProposicoesForUser();
      const p = minhas.find(x => x.id === S.selectedProposicaoId);
      if (p) { _renderDetailMembro(p); return; }
      State.setSelectedP(null);
    }
    const minhas = State.getProposicoesForUser();
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Minhas Proposições</h1><p>${minhas.length} proposição(ões)</p></div>
        <button class="btn btn-primary" onclick="Router.navigate('informar-mov')">↺ Informar Movimentação</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${minhas.map(p=>{
          const dev = (p.movimentacoes||[]).some(m=>m.validacao==='devolvida');
          const emV = (p.movimentacoes||[]).some(m=>m.validacao==='pendente');
          return `<div style="background:#fff;border-radius:12px;padding:14px 16px;box-shadow:var(--shadow);cursor:pointer;border:1.5px solid ${dev?'#fecaca':emV?'#fde68a':'transparent'}"
            onclick="State.setSelectedP(${p.id});Router.navigate('minhas-props')">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="width:36px;height:36px;border-radius:9px;background:#f0f9ff;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">${UI.getTipoIcon(p.tipo)}</div>
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;flex-wrap:wrap">
                  <span class="chip chip-teal">${p.numero}</span>
                  ${dev?`<span class="badge badge-red" style="font-size:10px">↩️ Devolvida</span>`:''}
                  ${emV&&!dev?`<span class="badge badge-amber" style="font-size:10px">⏳ Em validação</span>`:''}
                </div>
                <div class="ellipsis" style="font-size:13px;font-weight:600">${p.descricao}</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0">
                ${UI.getStatusBadge(p.status)}${UI.getPrazoBadge(p)}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }

  function _renderDetailMembro(p) {
    const devolvida = (p.movimentacoes||[]).filter(m=>m.validacao==='devolvida');
    document.getElementById('mainContent').innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="State.setSelectedP(null);Router.navigate('minhas-props')" style="margin-bottom:18px">← Voltar</button>
      <div class="card mb-14">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
          <span class="chip chip-teal">${p.numero}</span>
          ${UI.getStatusBadge(p.status)}${UI.getPrazoBadge(p)}
        </div>
        <h2 style="font-size:18px;font-weight:800;margin-bottom:6px">${p.descricao}</h2>
        <div class="text-muted">${p.orgaoResponsavel} · ${p.unidade}</div>
      </div>
      ${devolvida.length?`
      <div style="background:#fef2f2;border:2px solid #dc2626;border-radius:12px;padding:18px 20px;margin-bottom:14px">
        <div style="font-size:14px;font-weight:800;color:#991b1b;margin-bottom:10px">↩️ Complementação Solicitada pelo NAD</div>
        <div style="background:#fff;border:1px solid #fecaca;border-radius:8px;padding:12px;margin-bottom:12px">
          <div style="font-size:11px;font-weight:700;color:#b91c1c;margin-bottom:4px;text-transform:uppercase">Nota do NAD:</div>
          <div style="font-size:13px;color:#7f1d1d;line-height:1.6">${devolvida.slice(-1)[0].notaNAD}</div>
        </div>
        <div style="font-size:12px;color:#991b1b;font-style:italic;margin-bottom:12px">Esta é uma solicitação de complementação. Complemente as informações solicitadas acima e reenvie — não é necessário criar um informe novo do zero.</div>
        <button class="btn btn-primary btn-sm" onclick="Router.navigate('informar-mov')">↩️ Reenviar Complementação</button>
      </div>`:''}
      <div class="card mb-14">
        <div class="chart-title" style="margin-bottom:14px">Minhas Movimentações</div>
        ${(p.movimentacoes||[]).map(m=>`
        <div style="border:1.5px solid ${m.validacao==='devolvida'?'#fecaca':m.validacao==='pendente'?'#fde68a':'#e2e8f0'};border-radius:10px;padding:14px;margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span class="badge badge-${m.status==='Cumprida'?'green':'blue'}">${m.status}</span>
              <span class="validacao-badge ${m.validacao==='aprovada'?'val-aprovada':m.validacao==='pendente'?'val-pendente':'val-devolvida'}">
                ${m.validacao==='aprovada'?'✅ Aprovada':m.validacao==='pendente'?'⏳ Aguardando':'↩️ Devolvida'}
              </span>
            </div>
            <span class="text-muted mono" style="font-size:11px">${UI.fmt(m.data)}</span>
          </div>
          <div>${m.descricao}</div>
          ${m.notaNAD?`<div style="margin-top:8px;background:#fef2f2;border:1px solid #fecaca;border-radius:7px;padding:8px">
            <div style="font-size:11px;font-weight:700;color:#991b1b">Nota NAD:</div>
            <div style="font-size:12px;color:#7f1d1d">${m.notaNAD}</div>
          </div>`:''}
        </div>`).join('')||`<div class="empty-state" style="padding:20px"><p>Nenhuma movimentação enviada.</p></div>`}
      </div>
      <div class="card"><div class="chart-title" style="margin-bottom:14px">Histórico Oficial</div>
        ${UI.renderTimeline(p.historico)}
      </div>`;
  }

  let _movStatus = 'Em Andamento';
  function renderInformarMov() {
    const u = State.get().currentUser;
    const minhas = State.getProposicoesForUser().filter(p=>!p.status.includes('encerrada'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Informar Movimentação</h1></div>
      <div class="card">
        <div class="mb-14"><label class="form-label">Proposição <span class="req">*</span></label>
          ${!minhas.length
            ? `<div style="padding:12px;background:#f0fdf4;border-radius:8px;font-size:13px;color:#065f46">✅ Não há proposições pendentes.</div>`
            : `<select class="form-select" id="mov_pid" onchange="Pages.Membro.onSelectProp()">
              <option value="">Selecione...</option>
              ${minhas.map(p=>`<option value="${p.id}">${p.numero} — ${p.descricao.substring(0,60)}${p.descricao.length>60?'…':''}</option>`).join('')}
            </select>`}
        </div>
        <div id="mov_prop_info"></div>
        <div class="form-grid form-grid-2 mb-14">
          <div><label class="form-label">Data <span class="req">*</span></label>
            <input type="date" class="form-input" id="mov_data" value="${TODAY()}"></div>
          <div><label class="form-label">Status</label>
            <div style="display:flex;gap:6px;margin-top:2px">
              ${['Em Andamento','Cumprida'].map(s=>`<button id="mst_${s.replace(' ','_')}"
                onclick="Pages.Membro.setStatus('${s}')"
                style="flex:1;padding:8px;border-radius:8px;border:1.5px solid #e2e8f0;background:#fff;font-size:11px;font-weight:600;cursor:pointer;color:#94a3b8;transition:var(--transition)">${s}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="mb-14"><label class="form-label">Descrição <span class="req">*</span></label>
          <textarea class="form-textarea" id="mov_desc" rows="5" placeholder="Descreva detalhadamente as providências adotadas..."></textarea></div>
        <div class="form-grid form-grid-2 mb-14">
          <div><label class="form-label">Responsável</label><input class="form-input" id="mov_resp" value="${u.nome}"></div>
          <div><label class="form-label">Unidade</label><input class="form-input" id="mov_und" value="${u.unidade||u.orgao}"></div>
        </div>
        <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:10px 14px;font-size:12px;color:#0369a1;margin-bottom:20px">
          ℹ️ Sua movimentação será enviada ao NAD/COCI para validação antes de ser registrada no histórico oficial.
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn btn-primary" style="flex:1" onclick="Pages.Membro.submitMov()">📤 Enviar para Validação</button>
          <button class="btn btn-ghost" onclick="Router.navigate('meu-painel')">Cancelar</button>
        </div>
      </div>`;
    _movStatus = 'Em Andamento'; setStatus('Em Andamento');
  }

  function setStatus(s) {
    _movStatus = s;
    document.querySelectorAll('[id^="mst_"]').forEach(b => {
      const bs = b.id.replace('mst_','').replace('_',' ');
      const on = bs===s;
      b.style.borderColor = on?(s==='Cumprida'?'#10b981':'#3b82f6'):'#e2e8f0';
      b.style.background  = on?(s==='Cumprida'?'#d1fae5':'#dbeafe'):'#fff';
      b.style.color       = on?(s==='Cumprida'?'#065f46':'#1e40af'):'#94a3b8';
    });
  }

  function onSelectProp() {
    const id = Number(document.getElementById('mov_pid')?.value||0);
    const p = State.get().proposicoes.find(x=>x.id===id);
    const info = document.getElementById('mov_prop_info');
    if (!p) { info.innerHTML=''; return; }
    const dev = (p.movimentacoes||[]).filter(m=>m.validacao==='devolvida');
    info.innerHTML = `<div style="background:#f8fafc;border-radius:8px;padding:10px 12px;margin-bottom:14px;font-size:13px">
      <div style="font-weight:600;margin-bottom:4px">${p.descricao}</div>
      <div class="text-muted">Prazo: ${UI.fmt(p.prazoComprovacao)||'não definido'}</div>
      ${dev.length?`<div style="margin-top:8px;background:#fef2f2;border:2px solid #dc2626;border-radius:8px;padding:12px">
        <div style="font-size:12px;font-weight:800;color:#991b1b;margin-bottom:4px">↩️ Complementação Solicitada pelo NAD:</div>
        <div style="font-size:12px;color:#7f1d1d;line-height:1.5">${dev.slice(-1)[0].notaNAD}</div>
        <div style="font-size:11px;color:#991b1b;font-style:italic;margin-top:6px">Complemente as informações acima — não é necessário repetir o que já foi enviado.</div>
      </div>`:''}
    </div>`;
  }

  function submitMov() {
    const propId = Number(document.getElementById('mov_pid')?.value||0);
    const desc   = document.getElementById('mov_desc')?.value?.trim();
    if (!propId) { UI.toast('Selecione uma proposição','warn'); return; }
    if (!desc)   { UI.toast('Preencha a descrição','warn'); return; }
    State.addMovimentacao(propId, {
      data:document.getElementById('mov_data').value,
      descricao:desc, status:_movStatus,
      responsavel:document.getElementById('mov_resp').value,
      unidade:document.getElementById('mov_und').value,
      origem:'correicionado', validacao:'pendente', notaNAD:'', arquivos:[],
    });
    UI.toast('Movimentação enviada para validação!');
    Router.navigate('meu-painel');
  }

  function renderHistorico() {
    const minhas = State.getProposicoesForUser();
    const todas  = minhas.flatMap(p=>(p.movimentacoes||[]).map(m=>({...m,prop:p}))).sort((a,b)=>b.data.localeCompare(a.data));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Histórico Completo</h1></div>
      ${!todas.length?`<div class="card">${UI.emptyState('📋','Nenhuma movimentação','Você ainda não enviou movimentações.')}</div>`:''}
      ${todas.map(m=>`
      <div style="background:#fff;border-radius:12px;padding:14px 18px;margin-bottom:8px;box-shadow:var(--shadow);border:1.5px solid ${m.validacao==='devolvida'?'#fecaca':m.validacao==='pendente'?'#fde68a':'transparent'}">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="chip chip-teal">${m.prop.numero}</span>
            <span class="badge badge-${m.status==='Cumprida'?'green':'blue'}">${m.status}</span>
            <span class="validacao-badge ${m.validacao==='aprovada'?'val-aprovada':m.validacao==='pendente'?'val-pendente':m.validacao==='devolvida'?'val-devolvida':'val-nad'}">
              ${m.validacao==='aprovada'?'✅ Aprovada':m.validacao==='pendente'?'⏳ Aguardando':m.validacao==='devolvida'?'↩️ Devolvida':'🏛️ NAD'}
            </span>
          </div>
          <span class="text-muted mono" style="font-size:11px">${UI.fmt(m.data)}</span>
        </div>
        <div class="text-muted" style="margin-bottom:4px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.prop.descricao}</div>
        <div>${m.descricao.substring(0,200)}${m.descricao.length>200?'…':''}</div>
      </div>`).join('')}`;
  }

  return { renderPainel, renderMinhasProps, renderInformarMov, setStatus, onSelectProp, submitMov, renderHistorico };
})();
