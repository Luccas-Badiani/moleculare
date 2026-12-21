/* ==========================================================================
   i18n.js — gerenciador CENTRAL de idioma (esqueleto).
   Responsabilidades desta etapa:
     1. Guardar o idioma escolhido (pt-BR ou en) no localStorage.
     2. Atualizar o atributo lang do <html>.
     3. Avisar o resto do site por um evento ("moleculare:language-changed").
   Futuramente: carregar os JSON de cada seção/jogo e fornecer t(chave).
   Nenhuma página de destino é criada aqui.
   ========================================================================== */
(function () {
  'use strict';

  const SUPPORTED = ['pt-BR', 'en'];
  const STORAGE_KEY = 'moleculare:lang';

  // Namespace global único do projeto, para não poluir o window.
  const Moleculare = (window.Moleculare = window.Moleculare || {});

  function getStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  const i18n = {
    supported: SUPPORTED,
    lang: SUPPORTED.includes(getStored()) ? getStored() : null, // null = ainda não escolhido

    /** Define o idioma, salva e avisa os interessados. */
    setLang(code) {
      if (!SUPPORTED.includes(code)) return;
      this.lang = code;
      try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* ignora */ }
      document.documentElement.lang = code;
      document.dispatchEvent(new CustomEvent('moleculare:language-changed', { detail: { lang: code } }));
    },
  };

  Moleculare.i18n = i18n;

  /* ---- Ligação com os botões da tela inicial ---- */
  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('[data-lang]');

    function reflect() {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === i18n.lang)));
    }

    buttons.forEach((b) => b.addEventListener('click', () => i18n.setLang(b.dataset.lang)));
    document.addEventListener('moleculare:language-changed', reflect);
    if (i18n.lang) document.documentElement.lang = i18n.lang;
    reflect();
  });
})();