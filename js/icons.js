/* =========================================================
   icons.js – Toàn bộ biểu tượng vẽ bằng SVG (không cần file ảnh):
   - Hình vẽ cho từng lớp: dấu mộc, ngọn lửa, ngôi sao, lá cờ, bông sen
   - Ghim bản đồ kiểu huy hiệu cổ, ghim lớn đánh số cho Hành trình chính
   - Con dấu hộ chiếu
   - Icon nút bấm giao diện
   Thêm lớp mới: đặt "icon" trong locations.json là một trong các khóa của GLYPH.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const CREAM = '#f3e6c4';
  const INK = '#2b2420';

  /* Hình vẽ trong khung 24×24, tô bằng màu c */
  const GLYPH = {
    // Dấu mộc đỏ: khung vuông đôi với nét chữ triện
    seal: c => `<rect x="3.5" y="3.5" width="17" height="17" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/>
      <rect x="6.5" y="6.5" width="11" height="11" fill="none" stroke="${c}" stroke-width="1"/>
      <path d="M9 9.5h6M12 9.5v5.5M9 12.2h6M9.4 15h5.2" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="square"/>`,
    // Ngọn lửa
    flame: c => `<path fill="${c}" d="M12.2 2.2c.6 3.3 4.9 5.6 4.9 10.6a5.1 5.1 0 0 1-10.2.1c0-2.3 1.2-3.9 2.5-5.1.1 1.7.8 2.8 1.9 3.3-.4-3 .1-6.2.9-8.9z"/>
      <path fill="${INK}" opacity=".35" d="M12 13.2c.4 1.4 2 2 2 3.6a2 2 0 0 1-4 0c0-1.2.9-1.8 1.4-2.4.2.5.4.8.6.9z"/>`,
    // Ngôi sao năm cánh
    star: c => `<path fill="${c}" d="M12 2.6l2.75 6.05 6.6.68-4.95 4.45 1.4 6.5L12 16.95l-5.8 3.33 1.4-6.5-4.95-4.45 6.6-.68z"/>`,
    // Lá cờ trên cán
    flag: c => `<path d="M5.5 2.5v19" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>
      <path fill="${c}" d="M6.6 3.6c3.6-1.8 6.6 1.6 12.4-.2v9.4c-5.8 1.8-8.8-1.6-12.4.2z"/>`,
    // Bông sen tưởng niệm
    flower: c => `<path fill="${c}" d="M12 3.2c2.1 2.8 2.3 7 0 10.6-2.3-3.6-2.1-7.8 0-10.6z"/>
      <path fill="${c}" d="M11.4 14.2C8 13.6 5.2 11 4.4 6.9c3.3.2 6.2 2.6 7 7.3zM12.6 14.2c3.4-.6 6.2-3.2 7-7.3-3.3.2-6.2 2.6-7 7.3z"/>
      <path d="M4 16.4c3.8 2.9 12.2 2.9 16 0" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M8 19.8c2.6 1.1 5.4 1.1 8 0" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`
  };

  function glyph(name, color) {
    return (GLYPH[name] || GLYPH.star)(color);
  }

  /* SVG ghim: huy hiệu tròn viền kép, có chuôi nhọn ở dưới */
  function pinSVG(layer, big) {
    const color = (layer && layer.color) || '#a8261b';
    const icon = (layer && layer.icon) || 'star';
    const g = icon === 'star' ? '#e0b23a' : CREAM;
    return `<svg class="pin__svg" viewBox="0 0 40 50" aria-hidden="true">
      <path class="pin__shadow" d="M20 49c-2-4-5-7-5-7h10s-3 3-5 7z" fill="${INK}" opacity=".25"/>
      <path d="M20 48 13.4 35.5h13.2z" fill="${INK}"/>
      <circle cx="20" cy="19" r="17.5" fill="${INK}"/>
      <circle cx="20" cy="19" r="16" fill="${color}"/>
      <circle cx="20" cy="19" r="13.2" fill="none" stroke="${CREAM}" stroke-width="${big ? 1.1 : .9}" stroke-dasharray="${big ? '2 1.6' : '1.6 1.4'}" opacity=".85"/>
      <g transform="translate(9.2 8.2) scale(.9)">${glyph(icon, g)}</g>
    </svg>`;
  }

  /* Icon Leaflet cho một địa điểm */
  function markerIcon(loc) {
    const big = !!loc.featured;
    const num = big && loc.journeyOrder ? `<span class="pin__num">${U.esc(loc.journeyOrder)}</span>` : '';
    const size = big ? [52, 65] : [36, 45];
    return L.divIcon({
      className: 'pin-wrap',
      html: `<div class="pin ${big ? 'pin--featured' : ''}" data-id="${U.esc(loc.id)}">${pinSVG(loc._layer, big)}${num}</div>`,
      iconSize: size,
      iconAnchor: [size[0] / 2, size[1] - 1],
      tooltipAnchor: [0, -size[1] + 6]
    });
  }

  /* Icon cụm ghim: con dấu sáp đỏ có số */
  function clusterIcon(cluster) {
    const n = cluster.getChildCount();
    return L.divIcon({
      className: 'cluster-wrap',
      html: `<div class="cluster"><svg viewBox="0 0 44 44" aria-hidden="true">
        <path fill="#8e1f16" d="M22 1.5l4 3.2 5-.9 2.4 4.5 4.9 1.4.2 5.1 3.7 3.5-2.2 4.6 2.2 4.6-3.7 3.5-.2 5.1-4.9 1.4-2.4 4.5-5-.9-4 3.2-4-3.2-5 .9-2.4-4.5-4.9-1.4-.2-5.1-3.7-3.5 2.2-4.6-2.2-4.6 3.7-3.5.2-5.1 4.9-1.4 2.4-4.5 5 .9z"/>
        <circle cx="22" cy="22" r="13.5" fill="#a8261b" stroke="${CREAM}" stroke-width="1" stroke-dasharray="2 1.5"/>
        </svg><span>${n}</span></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });
  }

  /* Số nhỏ đánh dấu điểm dừng của tour */
  function tourStopIcon(n) {
    return L.divIcon({
      className: 'tour-stop-wrap',
      html: `<span class="tour-stop">${n}</span>`,
      iconSize: [22, 22],
      iconAnchor: [-6, 40]
    });
  }

  /* Băm chuỗi thành số để mỗi con dấu nghiêng một góc khác nhau nhưng cố định */
  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  /* Con dấu hộ chiếu (dạng tròn, chữ chạy quanh vành) */
  function stampSVG(loc, collected) {
    const layer = loc._layer || {};
    const color = collected ? '#a8261b' : '#8b7a5c';
    const rot = (hash(loc.id) % 24) - 12;
    const label = U.esc((U.tx(loc.shortName) || U.tx(loc.name)).toUpperCase());
    const pid = 'arc-' + loc.id;
    return `<svg class="stamp ${collected ? 'is-collected' : ''}" viewBox="0 0 120 120" style="--rot:${rot}deg" aria-hidden="true">
      <defs><path id="${pid}" d="M60 60m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0"/></defs>
      <g fill="none" stroke="${color}" ${collected ? '' : 'stroke-dasharray="4 4"'}>
        <circle cx="60" cy="60" r="55" stroke-width="3"/>
        <circle cx="60" cy="60" r="50" stroke-width="1.2"/>
        <circle cx="60" cy="60" r="30" stroke-width="1.2"/>
      </g>
      <text font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="${color}" letter-spacing="1.2">
        <textPath href="#${pid}" startOffset="50%" text-anchor="middle">${label} • 1946</textPath>
      </text>
      <g transform="translate(44 44) scale(1.333)">${glyph(layer.icon, color)}</g>
    </svg>`;
  }

  /* Icon nút giao diện (nét mực đơn giản) */
  const UI = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    soundOn: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
    soundOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
    book: '<path d="M5 4.5h9.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9.5M9 8h5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    pause: '<path d="M8 5.5v13M16 5.5v13" stroke-width="3"/>',
    prev: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17c6-1 2-8 8-10" stroke-dasharray="2.5 2.5"/>',
    share: '<circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="18" cy="18" r="2.3"/><path d="M8 11l8-4M8 13l8 4"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
    skip: '<path d="M6 5.5v13l9-6.5z" fill="currentColor"/><path d="M18 5.5v13"/>',
    // phong thư (nút Nhắn gửi) và tai nghe (nút Podcast)
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M4 6.5l8 6.5 8-6.5"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13.5" width="4" height="6.5" rx="1.2"/><rect x="16.5" y="13.5" width="4" height="6.5" rx="1.2"/>'
  };
  function ui(name) {
    return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI[name] || ''}</svg>`;
  }

  App.icons = { glyph, pinSVG, markerIcon, clusterIcon, tourStopIcon, stampSVG, ui };
})(window.App);
