/**
 * sci-import.js — Módulo de importação de XML gerado pelo SCI/CNMP
 *
 * Responsabilidades:
 *  1. Receber arquivo XML via upload
 *  2. Parsear com DOMParser
 *  3. Mapear campos conforme SCI_SCHEMA
 *  4. Exibir prévia para revisão (deduplicação)
 *  5. Confirmar importação → State.importarSCI()
 *  6. Log de importação
 */

const SCIImport = (() => {

  let _preview = null; // { correicoes:[], proposicoes:[], fonte:'' }

  // ── Página de importação ──────────────────────────────────────────
  function renderPage() {
    const u = State.get().currentUser;
    if (!['COCI'].includes(u.role)) {
      document.getElementById('mainContent').innerHTML = UI.permissionWall('Apenas membros COCI podem importar dados do SCI.');
      return;
    }
    const log = State.get().importLog;
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header">
        <h1>Importação SCI / XML</h1>
        <p>Importe o relatório de correição exportado pelo Sistema de Correições e Inspeções (SCI/CNMP)</p>
      </div>

      <!-- Upload zone -->
      <div class="card mb-14">
        <div class="chart-title" style="margin-bottom:14px">📂 Selecionar arquivo XML</div>
        <div id="dropzone" class="sci-dropzone" onclick="document.getElementById('sciFile').click()"
             ondragover="SCIImport.onDragOver(event)" ondrop="SCIImport.onDrop(event)">
          <div class="sci-dropzone-icon">📄</div>
          <div class="sci-dropzone-label">Arraste o arquivo XML ou clique para selecionar</div>
          <div style="font-size:12px;color:var(--text-3);margin-top:4px">
            Formato aceito: <span class="chip chip-blue">.xml</span> — exportado pelo SCI/CNMP
          </div>
          <input type="file" id="sciFile" accept=".xml" style="display:none" onchange="SCIImport.onFileSelect(event)">
        </div>

        <div style="margin-top:14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:12px 14px">
          <div style="font-size:12px;font-weight:700;color:#0369a1;margin-bottom:6px">
            📋 Schema esperado do XML (SCI/CNMP)
          </div>
          <pre style="font-size:11px;color:#0c4a6e;line-height:1.7;overflow-x:auto">&lt;RelatorioSCI&gt;
  &lt;Correicao&gt;
    &lt;NumeroProcesso&gt;1234567-89.2024.1.01.0001&lt;/NumeroProcesso&gt;
    &lt;NumeroCorreicao&gt;COR-2024-01&lt;/NumeroCorreicao&gt;
    &lt;TipoCorreicao&gt;Ordinária&lt;/TipoCorreicao&gt;
    &lt;OrgaoCorreicionado&gt;MPSC&lt;/OrgaoCorreicionado&gt;
    &lt;DataInicio&gt;2024-01-15&lt;/DataInicio&gt;
    &lt;DataFim&gt;2024-01-30&lt;/DataFim&gt;
    &lt;Tematica&gt;...&lt;/Tematica&gt;
    &lt;Proposicoes&gt;
      &lt;Proposicao&gt;
        &lt;NumeroProposicao&gt;PROP-2024-0001&lt;/NumeroProposicao&gt;
        &lt;TipoAto&gt;Determinação&lt;/TipoAto&gt;
        &lt;TextoIntegral&gt;...&lt;/TextoIntegral&gt;
        &lt;Unidade&gt;Procuradoria-Geral de Justiça&lt;/Unidade&gt;
        &lt;NomeMembro&gt;Dr. Nome Sobrenome&lt;/NomeMembro&gt;
        &lt;MatriculaMembro&gt;MPSC-0001&lt;/MatriculaMembro&gt;
        &lt;Prioridade&gt;alta&lt;/Prioridade&gt;
      &lt;/Proposicao&gt;
    &lt;/Proposicoes&gt;
  &lt;/Correicao&gt;
&lt;/RelatorioSCI&gt;</pre>
        </div>
      </div>

      <!-- Preview (será preenchida após parse) -->
      <div id="sciPreview"></div>

      <!-- Log de importações anteriores -->
      <div class="card">
        <div class="chart-title" style="margin-bottom:12px">📋 Histórico de Importações</div>
        ${!log.length ? UI.emptyState('📭','Nenhuma importação registrada') : `
        <table>
          <thead><tr><th>Data/Hora</th><th>Arquivo / Fonte</th><th>Usuário</th><th>Novas</th><th>Atualizadas</th></tr></thead>
          <tbody>${log.map(l => `<tr>
            <td class="mono text-muted" style="font-size:11px">${UI.fmtDT(l.data)}</td>
            <td>${l.arquivo||l.fonte}</td>
            <td>${l.usuario||'—'}</td>
            <td class="mono">${l.correicoes||0}</td>
            <td class="mono">${l.atualizadas||0}</td>
          </tr>`).join('')}</tbody>
        </table>`}
      </div>`;
  }

  // ── Drag & Drop ───────────────────────────────────────────────────
  function onDragOver(e) {
    e.preventDefault();
    document.getElementById('dropzone').style.borderColor = 'var(--blue)';
  }
  function onDrop(e) {
    e.preventDefault();
    document.getElementById('dropzone').style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }
  function onFileSelect(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
  }

  // ── Parser ────────────────────────────────────────────────────────
  function processFile(file) {
    if (!file.name.endsWith('.xml')) { UI.toast('Selecione um arquivo .xml','warn'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      try {
        _preview = parseXML(e.target.result, file.name);
        renderPreview(_preview);
      } catch(err) {
        UI.toast('Erro ao parsear XML: ' + err.message, 'warn');
        console.error(err);
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  function _txt(node, tag) {
    const el = node.querySelector(tag);
    return el ? el.textContent.trim() : '';
  }

  function parseXML(xmlText, fileName) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');

    const parseError = doc.querySelector('parsererror');
    if (parseError) throw new Error('XML inválido: ' + parseError.textContent.substring(0, 120));

    const result = { correicoes:[], proposicoes:[], fonte: fileName };
    const S = State.get();

    doc.querySelectorAll('Correicao').forEach(cNode => {
      const ramoMP   = _txt(cNode, 'OrgaoCorreicionado');
      const ramoInfo = RAMOS_MP.find(r => r.id === ramoMP) || { nome: ramoMP };
      const correicao = {
        numero:     _txt(cNode, 'NumeroCorreicao'),
        numeroElo:  _txt(cNode, 'NumeroProcesso'),
        tipo:       _txt(cNode, 'TipoCorreicao') || 'Ordinária',
        ramoMP,
        ramoMPNome: ramoInfo.nome,
        tematica:   _txt(cNode, 'Tematica'),
        dataInicio: _txt(cNode, 'DataInicio'),
        dataFim:    _txt(cNode, 'DataFim'),
        uf:         [ramoInfo.uf || ''],
        status:     'ativo',
        membroAuxiliar: null,
        observacoes:'',
        origemSCI:  true,
        dataImportacaoSCI: TODAY(),
        _jaExiste:  S.correicoes.some(x => x.numeroElo === _txt(cNode, 'NumeroProcesso')),
      };
      result.correicoes.push(correicao);

      cNode.querySelectorAll('Proposicao').forEach(pNode => {
        const numero = _txt(pNode, 'NumeroProposicao');
        result.proposicoes.push({
          numero,
          correicaoNumero: correicao.numero, // para vinculação após importação
          tipo:       _txt(pNode, 'TipoAto') || 'Determinação',
          orgaoResponsavel: ramoMP,
          unidade:    _txt(pNode, 'Unidade'),
          membro:     _txt(pNode, 'NomeMembro'),
          matriculaMembro: _txt(pNode, 'MatriculaMembro') || null,
          descricao:  _txt(pNode, 'TextoIntegral'),
          prioridade: _txt(pNode, 'Prioridade') || 'normal',
          prazoComprovacao: null, dataPublicacao: null,
          status:     ['pendente','nova'],
          tags:[], rascunhos:[], movimentacoes:[], historico:[],
          origem: 'Correição ' + (correicao.tipo || ''),
          correicionadoId: null,
          _jaExiste: S.proposicoes.some(x => x.numero === numero),
        });
      });
    });
    return result;
  }

  // ── Preview antes de confirmar ────────────────────────────────────
  function renderPreview(data) {
    const novas   = data.proposicoes.filter(p => !p._jaExiste);
    const existentes = data.proposicoes.filter(p => p._jaExiste);
    const corrNovas  = data.correicoes.filter(c => !c._jaExiste);
    const corrExist  = data.correicoes.filter(c => c._jaExiste);

    document.getElementById('sciPreview').innerHTML = `
      <div class="card mb-14" style="border:1.5px solid #bbf7d0">
        <div class="chart-title" style="color:#065f46;margin-bottom:14px">
          ✅ Arquivo processado: <span class="chip chip-teal">${data.fonte}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px">
          ${[
            ['Correições novas',`${corrNovas.length}`,'#10b981'],
            ['Correições a atualizar',`${corrExist.length}`,'#f59e0b'],
            ['Proposições novas',`${novas.length}`,'#6366f1'],
            ['Proposições a atualizar',`${existentes.length}`,'#f59e0b'],
          ].map(([l,v,c])=>`<div style="text-align:center;padding:10px;background:#f8fafc;border-radius:8px">
            <div style="font-size:24px;font-weight:800;color:${c};font-family:var(--font-mono)">${v}</div>
            <div style="font-size:11px;color:var(--text-3)">${l}</div>
          </div>`).join('')}
        </div>

        ${novas.length||corrNovas.length?`
        <details style="margin-bottom:10px" open>
          <summary style="cursor:pointer;font-size:13px;font-weight:700;color:#065f46;margin-bottom:8px">
            Novos registros a importar (${corrNovas.length} correições + ${novas.length} proposições)
          </summary>
          <table style="font-size:12px"><thead><tr><th>Número</th><th>Tipo</th><th>Órgão</th><th>Descrição</th></tr></thead>
          <tbody>${[...corrNovas.map(c=>`<tr><td class="chip chip-blue">${c.numero}</td><td>Correição · ${c.tipo}</td><td>${c.ramoMP}</td><td>${c.tematica}</td></tr>`),
            ...novas.map(p=>`<tr><td class="chip chip-teal">${p.numero}</td><td>${p.tipo}</td><td>${p.orgaoResponsavel}</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.descricao}</td></tr>`)
          ].join('')}</tbody></table>
        </details>`:''}

        ${existentes.length?`
        <details>
          <summary style="cursor:pointer;font-size:13px;font-weight:700;color:#92400e;margin-bottom:8px">
            Registros já existentes que serão atualizados (${existentes.length})
          </summary>
          <div style="font-size:12px;color:#92400e;background:#fffbeb;border-radius:6px;padding:8px 12px">
            Somente os campos origem SCI (descrição, unidade, membro) serão atualizados. Histórico, movimentações e status do NAD são preservados.
          </div>
          <table style="font-size:12px;margin-top:8px"><thead><tr><th>Número</th><th>Órgão</th></tr></thead>
          <tbody>${existentes.map(p=>`<tr><td>${p.numero}</td><td>${p.orgaoResponsavel}</td></tr>`).join('')}</tbody></table>
        </details>`:''}

        <div style="display:flex;gap:10px;margin-top:18px">
          <button class="btn btn-success" style="flex:1" onclick="SCIImport.confirmarImportacao()">
            ✅ Confirmar Importação (${corrNovas.length+novas.length} novos + ${corrExist.length+existentes.length} atualizações)
          </button>
          <button class="btn btn-ghost" onclick="SCIImport.cancelar()">Cancelar</button>
        </div>
      </div>`;
  }

  function confirmarImportacao() {
    if (!_preview) return;
    // Resolver IDs de correição para proposições
    const corrMap = {};
    _preview.correicoes.forEach(c => {
      const existente = State.get().correicoes.find(x => x.numeroElo === c.numeroElo);
      corrMap[c.numero] = existente ? existente.id : null;
    });
    const payload = {
      correicoes: _preview.correicoes.map(({ _jaExiste, ...c }) => c),
      proposicoes: _preview.proposicoes.map(({ _jaExiste, correicaoNumero, ...p }) => ({
        ...p,
        correicaoId: corrMap[correicaoNumero] || null,
      })),
      fonte: _preview.fonte,
    };
    const result = State.importarSCI(payload);
    _preview = null;
    UI.toast(`Importação concluída! ${result.novas} novos, ${result.atualizadas} atualizados.`);
    Router.navigate('importar-sci');
  }

  function cancelar() {
    _preview = null;
    document.getElementById('sciPreview').innerHTML = '';
    document.getElementById('sciFile').value = '';
  }

  return { renderPage, onDragOver, onDrop, onFileSelect, confirmarImportacao, cancelar };
})();
