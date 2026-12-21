/* ==========================================================================
   tv-fit.js — ajusta a tela à abertura transparente do PNG.
   1. Lê a proporção real de television.png.
   2. Tenta MEDIR a abertura transparente (alpha ≈ 0) com um <canvas>
      e escreve os valores nas variáveis CSS --hole-*.
   Se a medição falhar (ex.: abrindo o arquivo direto com file://, o
   navegador bloqueia ler pixels), o CSS usa os valores padrão.
   ========================================================================== */
(function () {
  'use strict';

  const tv = document.getElementById('tv');
  const frame = document.getElementById('tv-frame');
  if (!tv || !frame) return;

  const ALPHA_LIMIT = 10; // abaixo disso o pixel conta como transparente

  function fit() {
    const w = frame.naturalWidth, h = frame.naturalHeight;
    if (!w || !h) return;

    // 1) proporção real da imagem
    tv.style.setProperty('--tv-ratio', (w / h).toFixed(5));

    // 2) medir a abertura
    try {
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(frame, 0, 0);

      const alphaAt = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
      const cx = Math.floor(w / 2), cy = Math.floor(h / 2);
      // Procura a abertura a partir do centro da imagem; se o centro não for
      // transparente, tenta no centro da região esquerda (onde fica a tela).
      let sx = cx, sy = cy;
      if (alphaAt(sx, sy) > ALPHA_LIMIT) { sx = Math.floor(w * 0.35); sy = cy; }
      if (alphaAt(sx, sy) > ALPHA_LIMIT) return; // não achou abertura: usa o CSS

      // Caminha em cada direção até encontrar a moldura (pixel opaco)
      let l = sx, r = sx, t = sy, b = sy;
      while (l > 0 && alphaAt(l - 1, sy) <= ALPHA_LIMIT) l--;
      while (r < w - 1 && alphaAt(r + 1, sy) <= ALPHA_LIMIT) r++;
      while (t > 0 && alphaAt(sx, t - 1) <= ALPHA_LIMIT) t--;
      while (b < h - 1 && alphaAt(sx, b + 1) <= ALPHA_LIMIT) b++;

      // Sanidade: a abertura deve ter tamanho razoável e não tocar as bordas
      if (r - l < w * 0.2 || b - t < h * 0.2 || l === 0 || t === 0 || r === w - 1 || b === h - 1) return;

      const pct = (v) => (v * 100).toFixed(3) + '%';
      tv.style.setProperty('--hole-left',   pct(l / w));
      tv.style.setProperty('--hole-right',  pct((w - 1 - r) / w));
      tv.style.setProperty('--hole-top',    pct(t / h));
      tv.style.setProperty('--hole-bottom', pct((h - 1 - b) / h));
    } catch (err) {
      console.info('[Moleculare] Medição automática indisponível; usando valores do CSS.', err.name);
    }
  }

  if (frame.complete) fit(); else frame.addEventListener('load', fit);
})();