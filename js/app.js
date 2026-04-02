/**
 * app.js — Ponto de entrada da aplicação NAD
 * Inicializa o estado e renderiza o login.
 */
document.addEventListener('DOMContentLoaded', () => {
  if (!State.load()) initSampleData();
  Auth.renderLoginProfiles();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') UI.closeModal();
});

// Namespace de páginas (cada módulo se registra aqui)
window.Pages = window.Pages || {};
