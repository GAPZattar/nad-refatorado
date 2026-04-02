/**
 * state.js — Gerenciamento de estado global e persistência (localStorage)
 *
 * Padrão: objeto singleton STATE com funções de leitura/escrita.
 * Nenhum módulo altera STATE diretamente — sempre via State.set*().
 */

const State = (() => {
  let _state = {
    currentUser:          null,
    currentPage:          null,
    correicoes:           [],
    proposicoes:          [],
    usuarios:             [],      // usuários gerenciados por PGJ/CGJ
    importLog:            [],      // log de importações SCI
    selectedProposicaoId: null,
    selectedCorreicaoId:  null,
  };

  // ── Persistência ────────────────────────────────────────────────
  function save() {
    try {
      localStorage.setItem('nad_correicoes',  JSON.stringify(_state.correicoes));
      localStorage.setItem('nad_proposicoes', JSON.stringify(_state.proposicoes));
      localStorage.setItem('nad_usuarios',    JSON.stringify(_state.usuarios));
      localStorage.setItem('nad_importlog',   JSON.stringify(_state.importLog));
    } catch(e) { console.error('[NAD] Erro ao salvar estado:', e); }
  }

  function load() {
    try {
      const c = localStorage.getItem('nad_correicoes');
      const p = localStorage.getItem('nad_proposicoes');
      if (c && p) {
        _state.correicoes  = JSON.parse(c);
        _state.proposicoes = JSON.parse(p);
        _state.usuarios    = JSON.parse(localStorage.getItem('nad_usuarios')  || '[]');
        _state.importLog   = JSON.parse(localStorage.getItem('nad_importlog') || '[]');
        return true;
      }
    } catch(e) { console.error('[NAD] Erro ao carregar estado:', e); }
    return false;
  }

  function reset() {
    if (!confirm('⚠️ Apagar todos os dados e restaurar demonstração?')) return;
    ['nad_correicoes','nad_proposicoes','nad_usuarios','nad_importlog'].forEach(k => localStorage.removeItem(k));
    location.reload();
  }

  // ── Getters ──────────────────────────────────────────────────────
  const get = () => _state;

  function getProposicoesForUser() {
    const u = _state.currentUser;
    if (!u) return [];
    const r = ROLES[u.role];
    if (r.seeAllMPs) return _state.proposicoes;
    if (u.role === 'MEMBRO') return _state.proposicoes.filter(p => p.correicionadoId === u.correicionadoId);
    if (u.mpOrgao) return _state.proposicoes.filter(p => p.orgaoResponsavel === u.mpOrgao);
    return [];
  }

  function pendentesValidacao() {
    return _state.proposicoes
      .flatMap(p => (p.movimentacoes || []).map(m => ({ ...m, prop: p })))
      .filter(m => m.validacao === 'pendente');
  }

  function nextId(arr) {
    return Math.max(0, ...arr.map(x => x.id)) + 1;
  }

  // ── Setters / Mutações ───────────────────────────────────────────
  function setUser(u)    { _state.currentUser = u; }
  function setPage(p)    { _state.currentPage = p; }
  function setSelectedP(id) { _state.selectedProposicaoId = id; }
  function setSelectedC(id) { _state.selectedCorreicaoId  = id; }

  function addCorreicao(c) {
    c.id = nextId(_state.correicoes);
    _state.correicoes.push(c);
    save();
    return c;
  }

  function updateCorreicao(id, patch) {
    const idx = _state.correicoes.findIndex(x => x.id === id);
    if (idx < 0) return null;
    _state.correicoes[idx] = { ..._state.correicoes[idx], ...patch };
    save();
    return _state.correicoes[idx];
  }

  function addProposicao(p) {
    p.id = nextId(_state.proposicoes);
    _state.proposicoes.push(p);
    save();
    return p;
  }

  function updateProposicao(id, patch) {
    const idx = _state.proposicoes.findIndex(x => x.id === id);
    if (idx < 0) return null;
    _state.proposicoes[idx] = { ..._state.proposicoes[idx], ...patch };
    save();
    return _state.proposicoes[idx];
  }

  function addMovimentacao(propId, mov) {
    const p = _state.proposicoes.find(x => x.id === propId);
    if (!p) return null;
    if (!p.movimentacoes) p.movimentacoes = [];
    mov.id = nextId(p.movimentacoes);
    p.movimentacoes.push(mov);
    save();
    return mov;
  }

  function updateMovimentacao(propId, movId, patch) {
    const p = _state.proposicoes.find(x => x.id === propId);
    if (!p) return null;
    const m = p.movimentacoes.find(x => x.id === movId);
    if (!m) return null;
    Object.assign(m, patch);
    save();
    return m;
  }

  function addHistorico(propId, entry) {
    const p = _state.proposicoes.find(x => x.id === propId);
    if (!p) return;
    p.historico.push(entry);
    save();
  }

  function addUsuario(u) {
    u.id = 'u_' + Date.now();
    _state.usuarios.push(u);
    save();
    return u;
  }

  function removeUsuario(id) {
    _state.usuarios = _state.usuarios.filter(u => u.id !== id);
    save();
  }

  function addImportLog(entry) {
    _state.importLog.unshift({ ...entry, data: new Date().toISOString() });
    if (_state.importLog.length > 50) _state.importLog = _state.importLog.slice(0, 50);
    save();
  }

  // ── Importação SCI em lote ────────────────────────────────────────
  /**
   * Processa resultado do parser SCI.
   * Retorna { novas, atualizadas, ignoradas, erros }
   */
  function importarSCI(payload) {
    const result = { novas:0, atualizadas:0, ignoradas:0, erros:[] };

    // Correições
    (payload.correicoes || []).forEach(c => {
      const existente = _state.correicoes.find(x => x.numeroElo === c.numeroElo);
      if (existente) {
        Object.assign(existente, c, { id: existente.id });
        result.atualizadas++;
      } else {
        c.id = nextId(_state.correicoes);
        _state.correicoes.push(c);
        result.novas++;
      }
    });

    // Proposições
    (payload.proposicoes || []).forEach(p => {
      const existente = _state.proposicoes.find(x => x.numero === p.numero);
      if (existente) {
        // Só atualiza campos não-editados pelo NAD (descrição, unidade, membro)
        existente.descricao = p.descricao;
        existente.unidade   = p.unidade;
        existente.membro    = p.membro;
        result.atualizadas++;
      } else {
        p.id = nextId(_state.proposicoes);
        _state.proposicoes.push(p);
        result.novas++;
      }
    });

    save();
    addImportLog({
      fonte: payload.fonte || 'SCI/XML',
      usuario: _state.currentUser?.nome,
      correicoes: result.novas,
      atualizadas: result.atualizadas,
    });
    return result;
  }

  return {
    get, save, load, reset,
    getProposicoesForUser, pendentesValidacao, nextId,
    setUser, setPage, setSelectedP, setSelectedC,
    addCorreicao, updateCorreicao,
    addProposicao, updateProposicao,
    addMovimentacao, updateMovimentacao,
    addHistorico, addUsuario, removeUsuario,
    importarSCI, addImportLog,
  };
})();
