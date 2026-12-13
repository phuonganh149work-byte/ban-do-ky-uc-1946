/* =========================================================
   main.js – Khởi động trang và các thao tác chung:
   App.select(id) : chọn một địa điểm (mở hồ sơ + bay tới + vẽ đường mực)
   App.step(±1)   : nút Trước / Tiếp theo
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  /* Chọn một địa điểm */
  App.select = function (id, opts) {
    opts = opts || {};
    const loc = App.locById[id];
    if (!loc) return;
    if (App.journey.isRunning()) App.journey.stop();
    App.panel.open(loc);
    App.map.setActive(id);
    App.catalog.highlight(id);
    if (loc._coords) App.map.flyTo(loc, { panel: true });
    else U.toast(t('noCoordsToast'));
    const h = '#/dd/' + encodeURIComponent(id);
    if (location.hash !== h) history.replaceState(null, '', h);
  };

  /* Đi tới địa điểm trước/sau theo thứ tự trong mục lục */
  App.step = function (dir) {
    const list = App.locations;
    if (!list.length) return;
    const cur = App.panel.current();
    const i = cur ? cur._order : -1;
    const next = list[(i + dir + list.length) % list.length];
    App.select(next.id, { from: 'step' });
  };

  /* Hiện thông báo lỗi lớn (mở bằng file:// hoặc JSON sai cú pháp) */
  function fatal(err) {
    const box = U.$('#fatal');
    const isFile = err.kind === 'file' || location.protocol === 'file:';
    box.innerHTML = isFile
      ? `<h1>${t('fileProtocolTitle')}</h1><p>${t('fileProtocolBody')}</p>`
      : `<h1>${t('dataErrorTitle')}</h1><p>${t('dataErrorBody')}</p><pre>${U.esc(err.message)}</pre>`;
    box.hidden = false;
    console.error(err);
  }

  function bindLang() {
    const btn = U.$('#btn-lang');
    btn.addEventListener('click', () => App.i18n.setLang(App.lang === 'vi' ? 'en' : 'vi'));
  }

  /* Đo chiều cao thật của thanh dưới để nút bản đồ & thông báo không bị che */
  function watchBottom() {
    const bottom = U.$('.bottom');
    const set = () => document.documentElement.style.setProperty('--bottom-h', bottom.offsetHeight + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(bottom);
    else window.addEventListener('resize', set);
  }

  async function boot() {
    App.i18n.init();
    watchBottom();
    if (typeof L === 'undefined') {
      fatal({ kind: 'network', message: 'Leaflet' });
      return;
    }
    try {
      await App.loadData();
    } catch (err) {
      fatal(err);
      return;
    }
    document.title = U.tx(App.data.meta.title);

    App.map.init();
    App.passport.init();
    App.panel.init();
    App.catalog.init();
    App.timeline.init();
    App.journey.init();
    App.tours.init();
    App.audio.init();
    App.pages.init();
    bindLang();

    // Mở bằng đường link sâu (ví dụ mã QR riêng của 1 địa điểm) thì bỏ qua màn mở đầu
    const deep = /^#\/(dd|tour|ho-chieu|tri-an|nhan-gui|podcast|ve-du-an|nguon)/.test(location.hash);
    if (!deep) App.intro.show(() => App.map.invalidate());
    App.pages.route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.App);
