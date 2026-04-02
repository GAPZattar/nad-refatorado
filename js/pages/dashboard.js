/**
 * pages/dashboard.js — Painel executivo, Por Unidade, Por Situação, Membros Auxiliares
 */
Pages.Dashboard = (() => {

  function render() {
    const u = State.get().currentUser;
    if (u.role === 'MEMBRO') { Router.navigate('meu-painel'); return; }
    const props    = State.getProposicoesForUser();
    const vencidas = props.filter(UI.isVencida);
    const pendVal  = State.pendentesValidacao();
    const total    = props.length;
    const finalizadas = props.filter(p => p.status.includes('finalizada')).length;
    const encerradas  = props.filter(p => p.status.includes('encerrada')).length;
    const emAndamento = props.filter(p => !p.status.includes('encerrada')).length;
    const taxa        = total ? Math.round(finalizadas / total * 100) : 0;
    const isReadOnly  = !ROLES[u.role].canWrite && u.role !== 'CORREGEDOR';
    const byMP = {};
    props.forEach(p => {
      if (!byMP[p.orgaoResponsavel]) byMP[p.orgaoResponsavel] = { total:0, finalizadas:0 };
      byMP[p.orgaoResponsavel].total++;
      if (p.status.includes('finalizada')) byMP[p.orgaoResponsavel].finalizadas++;
    });
    const mc = document.getElementById('mainContent');
    mc.innerHTML = `
      <div class="page-header">
        <h1>${u.role==='CORREGEDOR'?'Painel Executivo':'Painel NAD'}</h1>
        <p>${u.cargo} · ${u.orgao}</p>
      </div>
      ${isReadOnly ? UI.readonlyNotice('Você tem acesso somente de leitura.') : ''}
      ${vencidas.length ? `<div class="alert-banner alert-danger" onclick="Router.navigate('proposicoes')">
        <span class="alert-icon">🚨</span>
        <span class="alert-text">${vencidas.length} proposição(ões) com prazo vencido — MP Precisa Agir.</span>
        <span class="alert-link">Ver →</span></div>` : ''}
      ${pendVal.length && u.role==='COCI' ? `<div class="alert-banner alert-warning" onclick="Router.navigate('avaliar-decidir')">
        <span class="alert-icon">⏳</span>
        <span class="alert-text">${pendVal.length} movimentação(ões) aguardando validação do NAD.</span>
        <span class="alert-link">Fila →</span></div>` : ''}
      <div class="stats-grid stats-grid-5 mb-14">
        <div class="stat-card" style="border-left-color:#6366f1"><div class="stat-label">Total</div><div class="stat-value">${total}</div><div class="stat-sub">${State.get().correicoes.length} correições</div></div>
        <div class="stat-card" style="border-left-color:#10b981"><div class="stat-label">Finalizadas</div><div class="stat-value">${finalizadas}</div><div class="stat-sub">${taxa}% cumprimento</div></div>
        <div class="stat-card" style="border-left-color:#3b82f6"><div class="stat-label">Em Andamento</div><div class="stat-value">${emAndamento}</div></div>
        <div class="stat-card" style="border-left-color:#ef4444"><div class="stat-label">⚠ Prazo Vencido</div><div class="stat-value">${vencidas.length}</div></div>
        ${u.role==='COCI'
          ? `<div class="stat-card clickable" style="border-left-color:#f59e0b" onclick="Router.navigate('avaliar-decidir')">
              <div class="stat-label">Aguard. Validação</div><div class="stat-value">${pendVal.length}</div>
              ${pendVal.length?`<div class="stat-alert-dot">${pendVal.length}</div>`:''}
             </div>`
          : `<div class="stat-card" style="border-left-color:#8b5cf6"><div class="stat-label">Encerradas</div><div class="stat-value">${encerradas}</div></div>`}
      </div>
      <div class="charts-grid charts-grid-2">
        <div class="chart-card"><div class="chart-title">Status das Proposições</div><canvas id="pieChart" height="180"></canvas></div>
        <div class="chart-card"><div class="chart-title">Proposições por MP</div><canvas id="barChart" height="180"></canvas></div>
      </div>
      ${vencidas.length ? `
      <div class="card mt-14">
        <div class="chart-title" style="margin-bottom:12px">⚠ Prazo Vencido — MP Precisa Agir</div>
        <table><thead><tr><th>Número</th><th>Órgão</th><th>Assunto</th><th>Prazo</th></tr></thead>
        <tbody>${vencidas.map(p=>`<tr onclick="Pages.Proposicoes.viewById(${p.id})" style="cursor:pointer">
          <td><span class="chip chip-red">${p.numero}</span></td>
          <td>${p.orgaoResponsavel}</td>
          <td class="ellipsis" style="max-width:280px">${p.descricao}</td>
          <td>${UI.getPrazoBadge(p)}</td>
        </tr>`).join('')}</tbody></table>
      </div>` : ''}`;

    const stCounts = {
      '✅ Cumprida':            props.filter(p=>p.status.includes('finalizada')).length,
      '⏳ NAD Avaliando':       props.filter(p=>p.status.includes('em_andamento')).length,
      '🎯 MP Precisa Agir':    props.filter(p=>p.status.includes('pendente')).length,
      '🎯 Aguard. Comprovação': props.filter(p=>p.status.includes('aguardando_comprovacao')).length,
      '⊘ Não se Aplica Mais':  props.filter(p=>p.status.includes('prejudicada')).length,
    };
    new Chart(document.getElementById('pieChart'), {
      type:'doughnut',
      data:{ labels:Object.keys(stCounts), datasets:[{ data:Object.values(stCounts),
        backgroundColor:['#10b981','#3b82f6','#f59e0b','#6366f1','#94a3b8'], borderWidth:0 }] },
      options:{ plugins:{ legend:{ position:'right', labels:{ font:{size:11}, padding:8 } } }, cutout:'60%' }
    });
    const mpKeys = Object.keys(byMP).slice(0,8);
    new Chart(document.getElementById('barChart'), {
      type:'bar',
      data:{ labels:mpKeys, datasets:[
        { label:'Total',      data:mpKeys.map(k=>byMP[k].total),      backgroundColor:'#e0e7ff', borderRadius:4 },
        { label:'Finalizadas',data:mpKeys.map(k=>byMP[k].finalizadas),backgroundColor:'#6366f1', borderRadius:4 },
      ]},
      options:{ plugins:{ legend:{ labels:{ font:{size:11} } } }, scales:{ x:{ ticks:{ font:{size:10} } }, y:{ beginAtZero:true } } }
    });
  }

  function renderPorUnidade() {
    const byMP = {};
    State.get().proposicoes.forEach(p => {
      if (!byMP[p.orgaoResponsavel]) byMP[p.orgaoResponsavel] = { total:0, f:0, v:0, u:0 };
      byMP[p.orgaoResponsavel].total++;
      if (p.status.includes('finalizada')) byMP[p.orgaoResponsavel].f++;
      if (UI.isVencida(p)) byMP[p.orgaoResponsavel].v++;
      if (p.prioridade==='urgente'&&!p.status.includes('encerrada')) byMP[p.orgaoResponsavel].u++;
    });
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Por Unidade</h1><p>Visão por ramo do MP</p></div>
      <div class="card"><table>
        <thead><tr><th>Órgão</th><th>Total</th><th>Finalizadas</th><th>Vencidas</th><th>Urgentes</th><th>% Cumprimento</th></tr></thead>
        <tbody>${Object.entries(byMP).map(([mp,s])=>{
          const taxa=s.total?Math.round(s.f/s.total*100):0;
          const cor=taxa>=80?'#10b981':taxa>=50?'#f59e0b':'#ef4444';
          return `<tr>
            <td><strong>${mp}</strong><br><span class="text-muted" style="font-size:11px">${UI.mpNomeAbrev(mp)}</span></td>
            <td class="mono">${s.total}</td><td class="mono">${s.f}</td>
            <td>${s.v?`<span class="prazo-badge prazo-vencido">${s.v}</span>`:'—'}</td>
            <td>${s.u?`<span class="badge badge-red">${s.u}</span>`:'—'}</td>
            <td><div style="display:flex;align-items:center;gap:8px">
              <div style="flex:1;height:6px;background:#f1f5f9;border-radius:3px;overflow:hidden">
                <div style="height:100%;width:${taxa}%;background:${cor};border-radius:3px"></div>
              </div>
              <span class="mono" style="font-size:12px;color:${cor}">${taxa}%</span>
            </div></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
  }

  function renderPorSituacao() {
    const props = State.get().proposicoes;
    const groups = [
      { t:'⚠ Prazo Vencido — MP Precisa Agir', b:'#fecaca', items:props.filter(UI.isVencida) },
      { t:'⚡ Urgentes',      b:'#fecaca', items:props.filter(p=>p.prioridade==='urgente'&&!p.status.includes('encerrada')) },
      { t:'⏳ Aguard. Comprovação', b:'#fde68a', items:props.filter(p=>p.status.includes('aguardando_comprovacao')) },
      { t:'🔍 Em Análise',   b:'#bfdbfe', items:props.filter(p=>p.status.includes('em_analise')) },
      { t:'✅ Finalizadas',  b:'#bbf7d0', items:props.filter(p=>p.status.includes('finalizada')).slice(-5) },
    ];
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Por Situação</h1></div>
      ${groups.map(g=>!g.items.length?'':
      `<div class="card mb-14" style="border-left:4px solid ${g.b}">
        <div class="chart-title" style="margin-bottom:12px">${g.t} <span class="chip chip-blue">${g.items.length}</span></div>
        ${g.items.map(p=>`<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f1f5f9;cursor:pointer" onclick="Pages.Proposicoes.viewById(${p.id})">
          <span class="chip chip-blue">${p.numero}</span>
          <div style="flex:1;min-width:0"><div class="ellipsis" style="font-weight:600">${p.descricao}</div>
          <div class="text-muted">${p.orgaoResponsavel}</div></div>
          ${UI.getPrazoBadge(p)}${UI.getStatusBadge(p.status)}
        </div>`).join('')}
      </div>`).join('')}`;
  }

  function renderMembrosAux() {
    const stats = {};
    MEMBROS_AUXILIARES.forEach(m => stats[m.id] = { m, c:0, p:0, f:0 });
    State.get().correicoes.forEach(c => { if (stats[c.membroAuxiliar]) stats[c.membroAuxiliar].c++; });
    State.get().proposicoes.forEach(p => {
      const c = State.get().correicoes.find(x=>x.id===p.correicaoId);
      if (c && stats[c.membroAuxiliar]) {
        stats[c.membroAuxiliar].p++;
        if (p.status.includes('finalizada')) stats[c.membroAuxiliar].f++;
      }
    });
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header"><h1>Membros Auxiliares</h1></div>
      <div class="stats-grid stats-grid-3">
        ${Object.values(stats).map(({m,c,p,f})=>{
          const taxa=p?Math.round(f/p*100):0;
          const cor=taxa>=80?'#10b981':taxa>=50?'#f59e0b':'#ef4444';
          return `<div class="card">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
              <div style="width:44px;height:44px;border-radius:12px;background:var(--blue);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">${m.iniciais}</div>
              <div><div style="font-size:14px;font-weight:700">${m.nome}</div><div class="text-muted">${m.area}</div></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px">
              ${[['Correições',c],['Proposições',p],['Finalizadas',f]].map(([l,v])=>
              `<div style="text-align:center"><div class="text-muted">${l}</div><div style="font-size:22px;font-weight:800;font-family:var(--font-mono)">${v}</div></div>`).join('')}
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <div style="flex:1;height:7px;background:#f1f5f9;border-radius:4px;overflow:hidden">
                <div style="height:100%;width:${taxa}%;background:${cor}"></div>
              </div>
              <span style="font-size:12px;font-weight:700;color:${cor};font-family:var(--font-mono)">${taxa}%</span>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  }

  return { render, renderPorUnidade, renderPorSituacao, renderMembrosAux };
})();
