/* =========================================================
   journey.js – Chế độ "Hành trình chính": tự động đi qua các điểm
   featured: true theo journeyOrder (Vạn Phúc → Hang Trầm → Pháo đài Láng).
   Mỗi điểm: bay tới + vẽ đường mực, hiện mốc thời gian và câu dẫn
   (trường journeyLead trong JSON) bằng hiệu ứng chữ đánh máy, dừng vài giây.
   Có Tạm dừng / Tiếp tục, Điểm tiếp, Thoát.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const DWELL = 6500; // thời gian dừng ở mỗi điểm sau khi gõ xong (ms)

  const J = {};
  let card, ctrl = null, index = 0;

  function renderCard(loc, i, total) {
    card.innerHTML = `
      <div class="jc__top">
        <span class="jc__kicker">${t('journeyTitle')} · ${i + 1}/${total}</span>
        <button class="btn-close" type="button" data-exit aria-label="${t('exit')}">×</button>
      </div>
      <div class="jc__row">
        <span class="jc__num">${i + 1}</span>
        <div>
          <h2 class="jc__title">${U.esc(U.tx(loc.name))}</h2>
          <p class="jc__time typewriter"></p>
        </div>
      </div>
      <p class="jc__lead typewriter"></p>
      <div class="jc__progress"><span></span></div>
      <div class="jc__ctrl">
        <button class="btn-stamp" type="button" data-pause>${App.icons.ui(ctrl.paused ? 'play' : 'pause')}<span>${ctrl.paused ? t('resume') : t('pause')}</span></button>
        <button class="btn-stamp" type="button" data-skip>${App.icons.ui('skip')}<span>${t('skipStep')}</span></button>
        <button class="btn-stamp" type="button" data-open>${t('openDossier')}</button>
      </div>`;
    U.$('[data-exit]', card).addEventListener('click', J.stop);
    U.$('[data-pause]', card).addEventListener('click', togglePause);
    U.$('[data-skip]', card).addEventListener('click', () => { ctrl.skip = true; ctrl.paused = false; });
    U.$('[data-open]', card).addEventListener('click', () => { const l = loc; J.stop(); App.select(l.id); });
    card.classList.remove('is-flip'); void card.offsetWidth; card.classList.add('is-flip');
  }

  function togglePause() {
    if (!ctrl) return;
    ctrl.paused = !ctrl.paused;
    const b = U.$('[data-pause]', card);
    if (b) b.innerHTML = `${App.icons.ui(ctrl.paused ? 'play' : 'pause')}<span>${ctrl.paused ? t('resume') : t('pause')}</span>`;
    card.classList.toggle('is-paused', ctrl.paused);
  }

  /* Chờ có thể bị "Điểm tiếp" cắt ngang; cập nhật thanh tiến độ */
  async function dwell(ms) {
    const bar = U.$('.jc__progress span', card);
    const start = performance.now();
    let elapsed = 0, last = start;
    while (elapsed < ms) {
      if (ctrl.cancelled) throw new Error('cancelled');
      if (ctrl.skip) return;
      await new Promise(r => setTimeout(r, 50));
      const now = performance.now();
      if (!ctrl.paused) elapsed += now - last;
      last = now;
      if (bar) bar.style.width = Math.min(100, elapsed / ms * 100) + '%';
    }
  }

  async function run() {
    const stops = App.featured;
    for (index = 0; index < stops.length; index++) {
      const loc = stops[index];
      ctrl.skip = false;
      renderCard(loc, index, stops.length);
      App.map.setActive(loc.id);
      if (App.catalog) App.catalog.highlight(loc.id);
      const fly = App.map.flyTo(loc, { panel: false, zoom: 14, duration: 2.2 });
      if (!loc._coords) U.toast(t('noCoordsToast'));
      await Promise.race([fly, U.wait(2600, ctrl)]);
      if (ctrl.cancelled) return;
      if (!ctrl.skip) await U.typewriter(U.$('.jc__time', card), U.tx(loc.timeLabel), ctrl, 45);
      if (!ctrl.skip) await U.typewriter(U.$('.jc__lead', card), U.tx(loc.journeyLead || loc.summary), ctrl, 32);
      if (ctrl.skip) {
        U.$('.jc__time', card).textContent = U.tx(loc.timeLabel);
        U.$('.jc__lead', card).textContent = U.tx(loc.journeyLead || loc.summary);
      }
      ctrl.skip = false;
      await dwell(DWELL);
    }
    // Kết thúc hành trình
    card.innerHTML = `
      <div class="jc__top"><span class="jc__kicker">${t('journeyTitle')}</span>
        <button class="btn-close" type="button" data-exit aria-label="${t('exit')}">×</button></div>
      <p class="jc__lead">${t('journeyDone')}</p>
      <div class="jc__ctrl">
        <a class="btn-stamp btn-stamp--red" href="#/ho-chieu" data-exit>${t('openPassport')}</a>
        <button class="btn-stamp" type="button" data-first>${t('openDossier')} 1</button>
      </div>`;
    U.$$('[data-exit]', card).forEach(b => b.addEventListener('click', J.stop));
    U.$('[data-first]', card).addEventListener('click', () => { J.stop(); if (stops[0]) App.select(stops[0].id); });
    const pts = stops.filter(l => l._coords).map(l => l._coords);
    if (pts.length > 1) App.map.fitAll(true, pts);
  }

  J.start = function () {
    if (J.isRunning()) return;
    if (!App.featured.length) return;
    if (App.panel.isOpen()) App.panel.close();
    if (App.tours) App.tours.hide();
    App.catalog.close();
    App.map.resetTrail();
    card = U.$('#journey-card');
    ctrl = { paused: false, cancelled: false };
    card.hidden = false;
    document.body.classList.add('journey-on');
    run().catch(() => { /* đã thoát */ });
  };

  J.stop = function () {
    if (ctrl) ctrl.cancelled = true;
    ctrl = null;
    if (card) { card.hidden = true; card.innerHTML = ''; }
    document.body.classList.remove('journey-on');
  };

  J.isRunning = () => !!ctrl && !ctrl.cancelled;

  J.init = function () {
    U.$('#btn-journey').addEventListener('click', J.start);
    document.addEventListener('keydown', e => {
      if (!J.isRunning()) return;
      if (e.key === 'Escape') J.stop();
      if (e.key === ' ') { e.preventDefault(); togglePause(); }
    });
  };

  App.journey = J;
})(window.App);
