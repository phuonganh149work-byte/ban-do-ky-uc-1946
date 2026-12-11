/* =========================================================
   ink-route.js – Đường cong nét đứt màu mực đỏ, tự vẽ dần
   như nét bút chì đỏ trên bản đồ quân sự cũ.
   Cách làm: tính đường cong Bézier bậc hai giữa 2 điểm, rồi thêm dần
   từng điểm vào polyline theo thời gian (requestAnimationFrame).
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const STYLE = {
    color: '#a8261b',
    weight: 3,
    opacity: .9,
    dashArray: '9 7',
    lineCap: 'round',
    interactive: false,
    className: 'ink-route'
  };
  const MAX_KEEP = 2; // giữ lại tối đa 2 nét cũ (mờ dần) để thấy được lộ trình đã đi

  let map = null;
  let group = null;
  const history = [];

  /* Tính các điểm trên đường cong giữa a và b.
     bend: độ cong (tỉ lệ so với khoảng cách); n: số điểm */
  function curvePoints(a, b, bend, n) {
    const k = Math.cos(((a[0] + b[0]) / 2) * Math.PI / 180); // bù tỉ lệ kinh độ
    const ax = a[1] * k, ay = a[0], bx = b[1] * k, by = b[0];
    const mx = (ax + bx) / 2, my = (ay + by) / 2;
    const dx = bx - ax, dy = by - ay;
    // điểm điều khiển lệch vuông góc với đoạn thẳng nối 2 điểm
    const cx = mx - dy * bend, cy = my + dx * bend;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * ax + 2 * u * t * cx + t * t * bx;
      const y = u * u * ay + 2 * u * t * cy + t * t * by;
      pts.push([y, x / k]);
    }
    return pts;
  }

  /* Thêm dần các điểm vào polyline trong `duration` ms */
  function animate(line, pts, duration) {
    return new Promise(resolve => {
      if (U.reducedMotion() || duration <= 0) { line.setLatLngs(pts); return resolve(); }
      const t0 = performance.now();
      function frame(now) {
        const p = Math.min(1, (now - t0) / duration);
        // làm chậm ở đầu và cuối như tay người kéo bút
        const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const count = Math.max(2, Math.ceil(e * pts.length));
        line.setLatLngs(pts.slice(0, count));
        if (p < 1) requestAnimationFrame(frame); else resolve();
      }
      requestAnimationFrame(frame);
    });
  }

  const ink = {};

  ink.init = function (leafletMap) {
    map = leafletMap;
    group = L.layerGroup().addTo(map);
  };

  /* Vẽ một nét từ điểm cũ sang điểm mới */
  ink.draw = function (from, to, duration) {
    if (!map || !from || !to) return Promise.resolve();
    if (from[0] === to[0] && from[1] === to[1]) return Promise.resolve();
    // làm mờ các nét cũ
    history.forEach(l => l.setStyle({ opacity: .35 }));
    while (history.length >= MAX_KEEP) group.removeLayer(history.shift());

    const line = L.polyline([from], STYLE).addTo(group);
    history.push(line);
    return animate(line, curvePoints(from, to, .22, 70), duration || 1600);
  };

  /* Vẽ cả một lộ trình nhiều điểm (dùng cho tour). Trả về layer để xóa sau. */
  ink.drawPath = function (latlngs, duration) {
    const layer = L.layerGroup().addTo(map);
    if (latlngs.length < 2) return { layer, done: Promise.resolve() };
    let pts = [];
    for (let i = 0; i < latlngs.length - 1; i++) {
      const seg = curvePoints(latlngs[i], latlngs[i + 1], i % 2 ? -.15 : .15, 30);
      pts = pts.concat(i ? seg.slice(1) : seg);
    }
    const line = L.polyline([pts[0]], Object.assign({}, STYLE, { className: 'ink-route ink-route--tour' })).addTo(layer);
    return { layer, done: animate(line, pts, duration || 2400) };
  };

  ink.clear = function () {
    if (group) group.clearLayers();
    history.length = 0;
  };

  App.ink = ink;
})(window.App);
