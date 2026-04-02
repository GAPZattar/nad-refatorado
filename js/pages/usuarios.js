/** pages/usuarios.js */
Pages.Usuarios = (() => {
  function render() {
    const u = State.get().currentUser;
    const isNAD = ['COCI','CORREGEDOR','CN_READONLY'].includes(u.role);
    const canManage = ROLES[u.role].canManageUsers || u.role==='COCI';
    const mpFiltro = isNAD ? null : u.mpOrgao;
    const allUsers = [...DEMO_USERS, ...State.get().usuarios].filter(x => isNAD || x.mpOrgao===mpFiltro);
    document.getElementById('mainContent').innerHTML = `
      <div class="page-header-row page-header">
        <div><h1>Gestão de Usuários</h1><p>${isNAD?'Todos os perfis':'Usuários do '+mpFiltro}</p></div>
        ${canManage?`<button class="btn btn-primary" onclick="Pages.Usuarios.openForm()">＋ Novo Usuário</button>`:''}
      </div>
      <div class="card">
        <table>
          <thead><tr><th>Nome</th><th>Cargo</th><th>Órgão</th><th>Perfil</th><th>Escrita</th><th>Unidade</th>${canManage?'<th></th>':''}</tr></thead>
          <tbody>
            ${allUsers.map(uu => {
              const r = ROLES[uu.role]; const demo = DEMO_USERS.some(d=>d.id===uu.id);
              return `<tr>
                <td><div style="display:flex;align-items:center;gap:8px">
                  <div style="width:28px;height:28px;border-radius:7px;background:${r.color};color:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700">${uu.avatar||'?'}</div>
                  <div><div style="font-size:13px;font-weight:600">${uu.nome}</div>${demo?'<span style="font-size:10px;color:#94a3b8">demo</span>':''}</div>
                </div></td>
                <td class="text-muted">${uu.cargo}</td>
                <td>${uu.orgao}</td>
                <td><span class="badge" style="background:${r.bg};color:${r.color}">${r.short}</span></td>
                <td>${uu.canWrite||ROLES[uu.role].canWrite?'<span class="badge badge-green">✅ Sim</span>':'<span class="badge badge-gray">🔒 Não</span>'}</td>
                <td class="text-muted">${uu.unidade||'—'}</td>
                ${canManage?`<td>${!demo?`<button class="btn btn-ghost btn-sm" onclick="Pages.Usuarios.remover('${uu.id}')">🗑️</button>`:'—'}</td>`:''}
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function openForm() {
    const u = State.get().currentUser;
    UI.openModal('Novo Usuário', `
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Nome <span class="req">*</span></label><input class="form-input" id="nu_nome"></div>
        <div><label class="form-label">Cargo</label><input class="form-input" id="nu_cargo" placeholder="Ex: Promotor de Justiça"></div>
      </div>
      <div class="form-grid form-grid-2 mb-14">
        <div><label class="form-label">Órgão MP</label>
          <select class="form-select" id="nu_orgao"><option value="">Selecione...</option>${UI.selectRamosMP(u.mpOrgao)}</select></div>
        <div><label class="form-label">Perfil</label>
          <select class="form-select" id="nu_role">
            <option value="MEMBRO">Membro (portal próprio)</option>
            <option value="CGJ">Corregedoria-Geral</option>
          </select></div>
      </div>
      <div class="mb-14"><label class="form-label">Unidade</label>
        <input class="form-input" id="nu_und" placeholder="Ex: Promotoria Criminal de Joinville"></div>
      <div class="mb-20">
        <label class="form-label">Permissão de escrita</label>
        <div style="display:flex;gap:14px;margin-top:6px">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="radio" name="nu_wr" value="true" checked> Escrita</label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="radio" name="nu_wr" value="false"> Somente leitura</label>
        </div>
      </div>
      <div style="display:flex;gap:10px">
        <button class="btn btn-primary" style="flex:1" onclick="Pages.Usuarios.salvar()">✅ Criar</button>
        <button class="btn btn-ghost" onclick="UI.closeModal()">Cancelar</button>
      </div>`);
  }

  function salvar() {
    const nome = document.getElementById('nu_nome')?.value?.trim();
    if (!nome) { UI.toast('Insira o nome','warn'); return; }
    const orgao = document.getElementById('nu_orgao').value;
    State.addUsuario({
      nome, cargo:document.getElementById('nu_cargo').value,
      orgao, mpOrgao:orgao, role:document.getElementById('nu_role').value,
      canWrite:document.querySelector('input[name="nu_wr"]:checked').value==='true',
      unidade:document.getElementById('nu_und').value,
      avatar:nome.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),
      createdBy:State.get().currentUser.id,
    });
    UI.closeModal(); UI.toast('Usuário criado!'); render();
  }

  function remover(id) {
    if (!confirm('Remover este usuário?')) return;
    State.removeUsuario(id); UI.toast('Usuário removido','warn'); render();
  }

  return { render, openForm, salvar, remover };
})();
