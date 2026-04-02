/** pages/relatorios.js */
Pages.Relatorios = (() => {
  function render() {
    const props = State.getProposicoesForUser();
    const vencidas = props.filter(UI.isVencida);
    const semMov = props.filter(p=>!p.movimentacoes?.length&&!p.historico?.length&&!p.status.includes('encerrada'));
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Relatórios e Exportação</h1></div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline" onclick="Pages.Relatorios.exportarJSON()">⬇ JSON</button>
          <button class="btn btn-primary" onclick="Pages.Relatorios.exportarPDF()">🖨 PDF</button>
        </div>
      </div>
      <div class="stats-grid stats-grid-3 mb-20">
        <div class="stat-card" style="border-left-color:#ef4444"><div class="stat-label">⚠ Prazo Vencido</div><div class="stat-value">${vencidas.length}</div></div>
        <div class="stat-card" style="border-left-color:#f59e0b"><div class="stat-label">Sem Movimentação</div><div class="stat-value">${semMov.length}</div></div>
        <div class="stat-card" style="border-left-color:#6366f1"><div class="stat-label">Total</div><div class="stat-value">${props.length}</div></div>
      </div>
      ${vencidas.length?`<div class="card mb-14" style="border-left:4px solid #fecaca">
        <div class="chart-title" style="margin-bottom:12px;color:#991b1b">⚠ Prazo Vencido — MP Precisa Agir (${vencidas.length})</div>
        <table><thead><tr><th>Número</th><th>Órgão</th><th>Descrição</th><th>Prazo</th></tr></thead>
        <tbody>${vencidas.map(p=>`<tr><td><span class="chip chip-red">${p.numero}</span></td><td>${p.orgaoResponsavel}</td><td class="ellipsis" style="max-width:280px">${p.descricao}</td><td>${UI.getPrazoBadge(p)}</td></tr>`).join('')}</tbody></table>
      </div>`:''}
      <div class="card">
        <div class="chart-title" style="margin-bottom:12px">📋 Resumo por Órgão</div>
        <table>
          <thead><tr><th>MP</th><th>Total</th><th>Finalizadas</th><th>Pendentes</th><th>Vencidas</th><th>Taxa</th></tr></thead>
          <tbody>${_byMpRows(props)}</tbody>
        </table>
      </div>`;
  }

  function _byMpRows(props) {
    const m = {};
    props.forEach(p=>{
      if(!m[p.orgaoResponsavel])m[p.orgaoResponsavel]={t:0,f:0,p:0,v:0};
      m[p.orgaoResponsavel].t++;
      if(p.status.includes('finalizada'))m[p.orgaoResponsavel].f++;
      if(!p.status.includes('encerrada'))m[p.orgaoResponsavel].p++;
      if(UI.isVencida(p))m[p.orgaoResponsavel].v++;
    });
    return Object.entries(m).map(([mp,s])=>`<tr>
      <td><strong>${mp}</strong></td><td class="mono">${s.t}</td><td class="mono">${s.f}</td>
      <td class="mono">${s.p}</td>
      <td class="mono">${s.v>0?`<span style="color:#ef4444;font-weight:700">${s.v}</span>`:0}</td>
      <td><span style="font-weight:700;color:${s.t&&Math.round(s.f/s.t*100)>=80?'#10b981':'#f59e0b'}">${s.t?Math.round(s.f/s.t*100):0}%</span></td>
    </tr>`).join('');
  }

  function exportarJSON() {
    const data = { exportadoEm:new Date().toISOString(), exportadoPor:State.get().currentUser.nome,
      correicoes:State.get().correicoes, proposicoes:State.getProposicoesForUser() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    Object.assign(document.createElement('a'),{href:url,download:`nad_export_${TODAY()}.json`}).click();
    URL.revokeObjectURL(url); UI.toast('Exportação JSON concluída!');
  }

  function exportarPDF() {
    const props = State.getProposicoesForUser();
    const w = window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Relatório NAD</title>
    <style>body{font-family:Arial,sans-serif;margin:20px}h1{color:#1d4ed8}table{width:100%;border-collapse:collapse}
    th{background:#1d4ed8;color:#fff;padding:8px}td{padding:7px;border-bottom:1px solid #e2e8f0}
    tr:nth-child(even)td{background:#f8fafc}@media print{body{margin:0}}</style></head><body>
    <h1>⚖ Sistema NAD — Relatório</h1>
    <p>Gerado em ${new Date().toLocaleDateString('pt-BR',{dateStyle:'full'})} por ${State.get().currentUser.nome}</p>
    <table><tr><th>Número</th><th>Órgão</th><th>Tipo</th><th>Descrição</th><th>Prazo</th><th>Status</th></tr>
    ${props.map(p=>`<tr><td>${p.numero}</td><td>${p.orgaoResponsavel}</td><td>${p.tipo}</td>
    <td>${p.descricao.substring(0,80)}</td><td>${UI.fmt(p.prazoComprovacao)}</td>
    <td>${p.status.map(s=>(STATUS_PROCESSUAL[s]||STATUS_VALORACAO[s]||{label:s}).label).join(' / ')}</td></tr>`).join('')}
    </table><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }

  return { render, exportarJSON, exportarPDF };
})();
