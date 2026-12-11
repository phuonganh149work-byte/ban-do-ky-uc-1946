/* =========================================================
   tours.js – Gợi ý tour (mảng "tours" trong JSON).
   Mỗi tour: danh sách id điểm dừng theo thứ tự. Trang #/tour liệt kê
   các tour, nút "Chỉ đường" mở Google Maps cho từng điểm, nút
   "Xem tuyến trên bản đồ" vẽ tuyến bằng nét mực đỏ.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const TR = {};
  let routeLayer = null, stopLayer = null, bar;

  const stopsOf = tour => (tour.stops || []).map(id => App.locById[id]).filter(Boolean);

  TR.renderPage = function (body) {
    const tours = App.data.tours;
    body.innerHTML = `<p class="page__intro">${t('tourIntro')}</p>` + tours.map(tour => {
      const stops = stopsOf(tour);
      return `<article class="tour-card paper-card">
        <header>
          <h2 class="tour-card__title">${U.esc(U.tx(tour.name))}</h2>
          <p class="tour-card__meta typewriter">${U.esc(U.tx(tour.duration))} · ${stops.length} ${App.lang === 'en' ? 'stops' : 'điểm dừng'}</p>
        </header>
        <p class="${U.tx(tour.description).indexOf('[ĐIỀN') !== -1 ? 'has-placeholder' : ''}">${U.esc(U.tx(tour.description))}</p>
        <ol class="tour-stops">${stops.map((l, i) => `
          <li>
            <span class="tour-stops__n">${i + 1}</span>
            <a class="tour-stops__name" href="#/dd/${encodeURIComponent(l.id)}">${U.esc(U.tx(l.name))}</a>
            <a class="btn-mini" href="${U.esc(U.directionsUrl(l))}" target="_blank" rel="noopener">${App.icons.ui('route')} ${t('directions')}</a>
          </li>`).join('')}</ol>
        <button type="button" class="btn-stamp btn-stamp--red" data-tour="${U.esc(tour.id)}">${App.icons.ui('route')} ${t('showRoute')}</button>
      </article>`;
    }).join('');
    U.$$('[data-tour]', body).forEach(b => b.addEventListener('click', () => {
      location.hash = '#/';
      setTimeout(() => TR.show(b.dataset.tour), 60);
    }));
  };

  /* Vẽ tuyến của một tour lên bản đồ */
  TR.show = function (id) {
    const tour = App.data.tours.find(x => x.id === id);
    if (!tour) return;
    TR.hide();
    if (App.journey.isRunning()) App.journey.stop();
    if (App.panel.isOpen()) App.panel.close();
    const stops = stopsOf(tour);
    const pts = stops.filter(l => l._coords).map(l => l._coords);
    const map = App.map.get();

    bar.hidden = false;
    bar.innerHTML = `
      <div class="tour-bar__head">
        <strong>${U.esc(U.tx(tour.name))}</strong>
        <button type="button" class="btn-mini" data-hide>${App.icons.ui('close')} ${t('hideRoute')}</button>
      </div>
      <ol class="tour-bar__stops">${stops.map((l, i) => `<li><button type="button" data-id="${U.esc(l.id)}"><span>${i + 1}</span>${U.esc(U.tx(l.shortName) || U.tx(l.name))}</button></li>`).join('')}</ol>`;
    U.$('[data-hide]', bar).addEventListener('click', TR.hide);
    U.$$('[data-id]', bar).forEach(b => b.addEventListener('click', () => App.select(b.dataset.id)));
    document.body.classList.add('tour-on');

    if (pts.length < 2) { U.toast(t('routeNeedsCoords'), 4000); return; }
    App.map.resetTrail();
    App.map.fitAll(true, pts);
    stopLayer = L.layerGroup().addTo(map);
    stops.forEach((l, i) => { if (l._coords) L.marker(l._coords, { icon: App.icons.tourStopIcon(i + 1), interactive: false, keyboard: false }).addTo(stopLayer); });
    setTimeout(() => { routeLayer = App.ink.drawPath(pts, 2600).layer; }, 500);
  };

  TR.hide = function () {
    const map = App.map.get();
    if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
    if (stopLayer) { map.removeLayer(stopLayer); stopLayer = null; }
    if (bar) { bar.hidden = true; bar.innerHTML = ''; }
    document.body.classList.remove('tour-on');
  };

  TR.init = function () { bar = U.$('#tour-bar'); };

  App.tours = TR;
})(window.App);
