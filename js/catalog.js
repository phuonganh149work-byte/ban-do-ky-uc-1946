/* =========================================================
   catalog.js – "Mục lục hồ sơ": chú giải lớp (bật/tắt) + danh sách
   tất cả địa điểm, có ô tìm kiếm không phân biệt dấu.
   Bấm tên địa điểm → bản đồ bay tới và mở hồ sơ.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const C = {};
  let root, list, legend, input, btn;
  let query = '';

  /* Chú giải lớp: mỗi lớp là một nút bật/tắt */
  C.renderLegend = function () {
    legend.innerHTML = App.layers.map(l => {
      const on = App.map.isLayerOn(l.id);
      const count = App.locations.filter(x => x.layer === l.id).length;
      return `<li><button type="button" class="legend__item ${on ? 'is-on' : ''}" aria-pressed="${on}" data-layer="${U.esc(l.id)}" style="--c:${U.esc(l.color)}">
        <span class="legend__pin">${App.icons.pinSVG(l, false)}</span>
        <span class="legend__name">${U.esc(U.tx(l.name))}</span>
        <span class="legend__count">${count}</span>
      </button></li>`;
    }).join('');
    U.$$('.legend__item', legend).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.layer;
      App.map.setLayer(id, !App.map.isLayerOn(id));
      C.renderLegend();
    }));
  };

  /* Danh sách địa điểm, nhóm theo lớp */
  C.renderList = function () {
    const q = U.norm(query);
    const match = loc => !q || U.norm([U.tx(loc.name), loc.name.vi, loc.name.en, U.tx(loc.address), U.tx(loc.summary), U.tx(loc.timeLabel)].join(' ')).indexOf(q) !== -1;
    const missing = App.locations.filter(l => !l._coords).length;
    let html = '';
    App.layers.forEach(layer => {
      const items = App.locations.filter(l => l.layer === layer.id && match(l));
      if (!items.length) return;
      html += `<h3 class="catalog__group" style="--c:${U.esc(layer.color)}">${U.esc(U.tx(layer.name))}</h3><ol class="files">`;
      items.forEach(loc => {
        const stamped = App.passport && App.passport.has(loc.id);
        html += `<li><button type="button" class="file ${loc.featured ? 'file--featured' : ''}" data-id="${U.esc(loc.id)}">
          <span class="file__no">${loc.featured ? U.esc(loc.journeyOrder) : String(loc._order + 1).padStart(2, '0')}</span>
          <span class="file__body">
            <span class="file__name">${U.esc(U.tx(loc.name))}</span>
            <span class="file__time">${U.tx(loc.timeLabel).indexOf('[ĐIỀN') === -1 ? U.esc(U.tx(loc.timeLabel)) : ''}${loc._coords ? '' : ` <em class="tag-nocoords">· ${t('noCoords')}</em>`}</span>
          </span>
          ${stamped ? '<span class="file__stamp" title="✓">✓</span>' : ''}
        </button></li>`;
      });
      html += '</ol>';
    });
    if (!html) html = `<p class="empty">${t('noResult')}</p>`;
    if (missing && !q) html = `<p class="note-missing">${t('missingCoords', missing)}</p>` + html;
    list.innerHTML = html;
    U.$$('.file', list).forEach(b => b.addEventListener('click', () => {
      App.select(b.dataset.id, { from: 'catalog' });
      if (U.isMobile()) C.close();
    }));
    C.highlight(App.panel && App.panel.current() && App.panel.current().id);
  };

  C.highlight = function (id) {
    U.$$('.file', list).forEach(b => b.classList.toggle('is-active', b.dataset.id === id));
  };

  C.open = function () {
    root.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('catalog-open');
  };
  C.close = function () {
    root.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('catalog-open');
  };
  C.toggle = () => (root.classList.contains('is-open') ? C.close() : C.open());

  C.init = function () {
    root = U.$('#catalog');
    list = U.$('#catalog-list');
    legend = U.$('#legend');
    input = U.$('#search');
    btn = U.$('#btn-catalog');
    U.$('.fab__icon', btn).innerHTML = App.icons.ui('book');
    btn.addEventListener('click', C.toggle);
    U.$('#btn-catalog-close').addEventListener('click', C.close);
    input.addEventListener('input', () => { query = input.value; C.renderList(); });
    document.addEventListener('app:lang', () => { C.renderLegend(); C.renderList(); });
    document.addEventListener('app:stamps', () => C.renderList());
    C.renderLegend();
    C.renderList();
    // Máy tính màn hình rộng: mở sẵn mục lục ở cột trái
    if (window.matchMedia('(min-width: 1200px)').matches) C.open();
  };

  App.catalog = C;
})(window.App);
