/* =========================================================
   map.js – Bản đồ Leaflet + OpenStreetMap, lớp, ghim, gom ghim.
   - Điểm thường nằm trong nhóm gom ghim (markercluster).
   - 3 điểm Hành trình chính nằm riêng, luôn hiện, không bị gom.
   - Một ghim chỉ hiện khi: lớp của nó đang bật VÀ (dòng thời gian
     đã tới ngày bắt đầu của nó, hoặc nó không có ngày).
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const M = {};
  let map, cluster, featuredGroup;
  const markers = {};                 // id → L.marker
  const state = {
    layerOn: {},                      // id lớp → true/false
    time: null,                       // Date đang chọn trên dòng thời gian (null = không lọc)
    active: null,                     // id địa điểm đang mở
    lastCoords: null                  // tọa độ điểm vừa xem (để vẽ đường mực)
  };

  M.init = function () {
    const meta = App.data.meta;
    map = L.map('map', {
      zoomControl: false,
      minZoom: 9,
      maxZoom: 19,
      zoomSnap: .5
    });
    L.control.zoom({ position: 'topright' }).addTo(map);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');

    // Nền bản đồ OpenStreetMap (miễn phí, cần giữ dòng ghi công)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);

    cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 46,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 17,
      iconCreateFunction: App.icons.clusterIcon
    });
    featuredGroup = L.featureGroup();
    map.addLayer(cluster);
    map.addLayer(featuredGroup);

    App.layers.forEach(l => { state.layerOn[l.id] = true; });

    // Tạo ghim cho các địa điểm đã có tọa độ
    const canHover = window.matchMedia('(hover: hover)').matches;
    App.locations.forEach(loc => {
      if (!loc._coords) return;
      const m = L.marker(loc._coords, {
        icon: App.icons.markerIcon(loc),
        alt: U.tx(loc.name),
        riseOnHover: true,
        zIndexOffset: loc.featured ? 1000 : 0
      });
      if (canHover) m.bindTooltip(() => U.tx(loc.name), { direction: 'top', className: 'pin-tip', offset: [0, -4] });
      m.on('click', () => App.select(loc.id, { from: 'map' }));
      m.on('add', () => applyClasses(loc));
      markers[loc.id] = m;
    });

    App.ink.init(map);
    M.refresh(false);
    M.fitAll(false);

    // Chạm vào chỗ trống trên bản đồ: thu nhỏ bảng hồ sơ trên điện thoại
    map.on('click', () => { if (App.panel) App.panel.collapse(); });
  };

  /* Ghim có được hiện không */
  function isVisible(loc) {
    if (!state.layerOn[loc.layer]) return false;
    if (!state.time || !loc._start) return true;
    return loc._start <= state.time;
  }

  /* Sự kiện của địa điểm có đang diễn ra tại thời điểm chọn không */
  function isNow(loc) {
    if (!state.time || !loc._start) return false;
    const end = loc._end || loc._start;
    // sự kiện 1 ngày: tính trọn ngày đó
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59);
    return loc._start <= state.time && state.time <= endDay;
  }

  /* Gắn lớp CSS cho ghim: đang chọn / đang diễn ra / hiệu ứng đóng dấu */
  function applyClasses(loc) {
    const m = markers[loc.id];
    const el = m && m.getElement() && m.getElement().querySelector('.pin');
    if (!el) return;
    el.classList.toggle('is-active', state.active === loc.id);
    el.classList.toggle('is-now', isNow(loc));
    if (m._stamp) {
      m._stamp = false;
      el.classList.remove('pin--stamp');
      void el.offsetWidth; // khởi động lại animation
      el.classList.add('pin--stamp');
    }
  }

  /* Cập nhật ghim nào hiện, ghim nào ẩn. animate = hiệu ứng dấu đóng cho ghim mới hiện */
  M.refresh = function (animate) {
    App.locations.forEach(loc => {
      const m = markers[loc.id];
      if (!m) return;
      const group = loc.featured ? featuredGroup : cluster;
      const vis = isVisible(loc);
      const has = group.hasLayer(m);
      if (vis && !has) { m._stamp = !!animate; group.addLayer(m); }
      else if (!vis && has) group.removeLayer(m);
      else if (vis) applyClasses(loc);
    });
  };

  M.setLayer = function (id, on) { state.layerOn[id] = !!on; M.refresh(true); };
  M.isLayerOn = id => !!state.layerOn[id];
  M.setTime = function (date, animate) { state.time = date; M.refresh(animate); };
  M.isVisible = loc => isVisible(loc);

  M.setActive = function (id) {
    const prev = state.active;
    state.active = id;
    if (prev && App.locById[prev]) applyClasses(App.locById[prev]);
    if (id && App.locById[id]) applyClasses(App.locById[id]);
  };

  /* Tính tâm bản đồ lệch đi để điểm không bị bảng hồ sơ che */
  function offsetTarget(ll, zoom, panelOpen) {
    const size = map.getSize();
    let dx = 0, dy = 0;
    if (panelOpen) {
      if (U.isMobile()) dy = size.y * 0.22;
      else dx = Math.min(460, size.x * .42) / 2;
    }
    if (U.isMobile()) dy += 30; // chừa chỗ cho thanh dòng thời gian
    return map.unproject(map.project(L.latLng(ll), zoom).add([dx, dy]), zoom);
  }

  /* Bay tới một địa điểm và vẽ đường mực từ điểm trước đó.
     opts: { panel: bảng hồ sơ có mở không, zoom, duration (giây), ink } */
  M.flyTo = function (loc, opts) {
    opts = opts || {};
    if (!loc || !loc._coords) return Promise.resolve(false);
    // bật lại lớp nếu đang bị tắt để người xem thấy ghim
    if (!state.layerOn[loc.layer]) { M.setLayer(loc.layer, true); if (App.catalog) App.catalog.renderLegend(); }

    const zoom = opts.zoom || (loc.featured ? 15 : 17);
    const duration = opts.duration || 1.8;
    const target = offsetTarget(loc._coords, zoom, opts.panel);
    if (U.reducedMotion()) map.setView(target, zoom, { animate: false });
    else map.flyTo(target, zoom, { duration: duration, easeLinearity: .2 });

    const prev = state.lastCoords;
    state.lastCoords = loc._coords;
    const inkDone = (opts.ink !== false && prev) ? App.ink.draw(prev, loc._coords, duration * 1000) : Promise.resolve();
    const flyDone = new Promise(r => {
      if (U.reducedMotion()) return r();
      map.once('moveend', () => r());
      setTimeout(r, duration * 1000 + 600); // phòng khi không có sự kiện moveend
    });
    return Promise.all([inkDone, flyDone]).then(() => true);
  };

  /* Thu bản đồ vừa khung tất cả các ghim (hoặc một danh sách tọa độ) */
  M.fitAll = function (animate, coordsList) {
    const pts = coordsList || App.locations.filter(l => l._coords).map(l => l._coords);
    const meta = App.data.meta;
    const pad = U.isMobile() ? [30, 140] : [60, 60];
    if (pts.length === 0) {
      map.setView(U.parseCoords(meta.mapCenter) || [21.0285, 105.8542], meta.mapZoom || 12, { animate: !!animate });
    } else if (pts.length === 1) {
      map.setView(pts[0], 15, { animate: !!animate });
    } else {
      map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [pad[0], 70], paddingBottomRight: [pad[0], pad[1]], maxZoom: 16, animate: !!animate });
    }
  };

  M.resetTrail = function () { state.lastCoords = null; App.ink.clear(); };
  M.get = () => map;
  M.invalidate = () => map && map.invalidateSize();

  App.map = M;
})(window.App);
