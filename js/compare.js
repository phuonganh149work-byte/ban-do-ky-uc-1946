/* =========================================================
   compare.js – Thanh trượt so sánh ảnh xưa và nay.
   Ảnh "nay" nằm dưới, ảnh "xưa" nằm trên và bị cắt bớt (clip-path)
   theo vị trí thanh trượt. Dùng <input type="range"> nên kéo được
   bằng ngón tay, chuột và cả bàn phím.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const C = {};

  /* Có đủ 2 ảnh để so sánh không */
  C.has = tn => !!(tn && tn.then && tn.now && U.isReal(tn.then.src) && U.isReal(tn.now.src));

  function credit(img, label) {
    const cap = U.tx(img.caption);
    const src = U.isReal(img.source) ? `<span class="credit">${t('sourceLabel')}: ${U.esc(img.source)}</span>` : '';
    const ai = img.aiGenerated ? `<span class="ai-label">${t('aiLabel')}</span>` : '';
    return `<li><b>${label}:</b> ${U.esc(cap)} ${src} ${ai}</li>`;
  }

  C.render = function (container, tn) {
    container.innerHTML = `
      <figure class="compare" style="--pos:50%">
        <img class="compare__now" src="${U.esc(tn.now.src)}" alt="${U.esc(U.tx(tn.now.caption) || t('now'))}" loading="lazy" decoding="async">
        <img class="compare__then" src="${U.esc(tn.then.src)}" alt="${U.esc(U.tx(tn.then.caption) || t('then'))}" loading="lazy" decoding="async">
        <span class="compare__tag compare__tag--then">${t('then')}</span>
        <span class="compare__tag compare__tag--now">${t('now')}</span>
        <span class="compare__line" aria-hidden="true"><span class="compare__knob"></span></span>
        <input class="compare__range" type="range" min="0" max="100" value="50" aria-label="${t('compareHint')}">
      </figure>
      <p class="hint">${t('compareHint')}</p>
      <ul class="credits">${credit(tn.then, t('then'))}${credit(tn.now, t('now'))}</ul>`;
    const fig = U.$('.compare', container);
    const range = U.$('.compare__range', container);
    range.addEventListener('input', () => fig.style.setProperty('--pos', range.value + '%'));
  };

  App.compare = C;
})(window.App);
