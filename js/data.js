/* =========================================================
   data.js – Tải data/locations.json, kiểm tra và chuẩn hóa.
   Sau khi tải xong:
     App.data        : toàn bộ dữ liệu gốc
     App.layers      : danh sách lớp (đã sắp theo order)
     App.layerById   : tra lớp theo id
     App.locations   : danh sách địa điểm theo thứ tự xem (Trước/Tiếp theo)
     App.locById     : tra địa điểm theo id
     App.featured    : 3 điểm Hành trình chính, theo journeyOrder
   Các trường phụ do code tự thêm đều bắt đầu bằng dấu gạch dưới (_coords, _start…).
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const DATA_URL = 'data/locations.json';

  async function load() {
    let res;
    try {
      res = await fetch(DATA_URL, { cache: 'no-cache' });
    } catch (e) {
      // Mở bằng file:// sẽ rơi vào đây
      const err = new Error('fetch');
      err.kind = location.protocol === 'file:' ? 'file' : 'network';
      throw err;
    }
    if (!res.ok) { const err = new Error('HTTP ' + res.status); err.kind = 'network'; throw err; }
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); }
    catch (e) { const err = new Error(e.message); err.kind = 'syntax'; throw err; }
    return prepare(json);
  }

  /* Chuẩn hóa dữ liệu và in cảnh báo (mở F12 → Console để xem) */
  function prepare(data) {
    data.meta = data.meta || {};
    data.layers = (data.layers || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    data.tours = data.tours || [];
    data.project = data.project || {};

    const layerById = {};
    data.layers.forEach(l => { layerById[l.id] = l; });

    const seen = {};
    const locs = [];
    (data.locations || []).forEach((loc, i) => {
      if (!loc || !loc.id) { console.warn('[Dữ liệu] Địa điểm thứ', i + 1, 'thiếu "id" – bỏ qua.'); return; }
      if (seen[loc.id]) { console.warn('[Dữ liệu] Trùng id:', loc.id, '– bỏ qua mục sau.'); return; }
      seen[loc.id] = true;
      if (!layerById[loc.layer]) {
        console.warn('[Dữ liệu]', loc.id, ': lớp "' + loc.layer + '" không tồn tại – tạm xếp vào lớp đầu tiên.');
        loc.layer = data.layers[0] && data.layers[0].id;
      }
      loc._index = i;
      loc._coords = U.parseCoords(loc.coords);
      loc._start = U.parseDate(loc.dateStart);
      loc._end = U.parseDate(loc.dateEnd) || loc._start;
      // Ngày kết thúc chỉ ghi tháng ("1947-02") → tính đến cuối tháng đó
      if (U.isReal(loc.dateEnd) && /^\d{4}-\d{1,2}$/.test(loc.dateEnd.trim()) && loc._end) {
        loc._end = new Date(loc._end.getFullYear(), loc._end.getMonth() + 1, 0, 23, 59);
      }
      loc._layer = layerById[loc.layer];
      loc.images = (loc.images || []).filter(img => img && U.isReal(img.src));
      loc.pano360 = (loc.pano360 || []).filter(p => p && U.isReal(p.src));
      locs.push(loc);
    });

    // Thứ tự xem: theo lớp → điểm Hành trình chính trước → thứ tự trong file
    locs.sort((a, b) =>
      ((a._layer && a._layer.order) || 0) - ((b._layer && b._layer.order) || 0) ||
      (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
      (a.journeyOrder || 99) - (b.journeyOrder || 99) ||
      a._index - b._index);

    const locById = {};
    locs.forEach((l, i) => { l._order = i; locById[l.id] = l; });

    const featured = locs.filter(l => l.featured)
      .sort((a, b) => (a.journeyOrder || 99) - (b.journeyOrder || 99));

    const missing = locs.filter(l => !l._coords).map(l => l.id);
    if (missing.length) console.info('[Dữ liệu] Chưa có tọa độ:', missing.join(', '));

    App.data = data;
    App.layers = data.layers;
    App.layerById = layerById;
    App.locations = locs;
    App.locById = locById;
    App.featured = featured;
    return data;
  }

  App.loadData = load;
})(window.App);
