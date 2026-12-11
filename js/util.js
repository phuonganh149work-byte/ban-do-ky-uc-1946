/* =========================================================
   util.js – Các hàm tiện ích dùng chung cho toàn bộ trang.
   Mọi module đều gắn vào biến toàn cục App (không dùng ES module
   để trang vẫn chạy được trên mọi máy chủ tĩnh).
   ========================================================= */
window.App = window.App || {};

(function (App) {
  'use strict';

  const U = {};

  /* ---- DOM ---- */
  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* Thoát ký tự HTML để chèn chữ an toàn vào innerHTML */
  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  };

  /* ---- Kiểm tra dữ liệu ----
     hasText: chuỗi có chữ (kể cả chữ giữ chỗ [ĐIỀN ...]) → dùng cho đoạn văn.
     isReal : có dữ liệu thật, KHÔNG chứa [ĐIỀN ...] → dùng cho link, ảnh, ngày, tọa độ.
     Nhờ vậy link chưa điền sẽ tự ẩn, không hiện nút hỏng cho người xem. */
  U.hasText = v => typeof v === 'string' && v.trim() !== '';
  U.isReal = v => U.hasText(v) && v.indexOf('[ĐIỀN') === -1;

  /* Lấy chữ theo ngôn ngữ hiện tại; thiếu bản tiếng Anh thì dùng tiếng Việt */
  U.tx = function (obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    const lang = App.lang || 'vi';
    if (U.hasText(obj[lang])) return obj[lang];
    return obj.vi || '';
  };

  /* Bỏ dấu tiếng Việt để tìm kiếm ("ho guom" vẫn tìm ra "Hồ Gươm") */
  U.norm = s => String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().trim();

  /* Đổi xuống dòng kép thành các đoạn <p> */
  U.paragraphs = function (text) {
    return String(text || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
      .map(p => `<p class="${p.indexOf('[ĐIỀN') !== -1 ? 'placeholder' : ''}">${U.esc(p).replace(/\n/g, '<br>')}</p>`)
      .join('');
  };

  /* ---- Ngày giờ ----
     Hỗ trợ "1946-12", "1946-12-19", "1946-12-19T20:03".
     Trả về null nếu để trống hoặc còn [ĐIỀN NGÀY]. */
  U.parseDate = function (s) {
    if (!U.isReal(s)) return null;
    const m = String(s).trim().match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?(?:[T ](\d{1,2}):(\d{2}))?$/);
    if (!m) { console.warn('[Ngày không hợp lệ]', s); return null; }
    return new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1, m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
  };

  const pad = n => String(n).padStart(2, '0');
  const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Định dạng ngày cho dòng thời gian */
  U.fmtDate = function (d, withTime) {
    if (!d) return '';
    const t = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    if (App.lang === 'en') {
      return `${d.getDate()} ${MONTH_EN[d.getMonth()]} ${d.getFullYear()}${withTime ? ' · ' + t : ''}`;
    }
    return `${withTime ? t + ' · ' : ''}${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  /* ---- Tọa độ ---- */
  U.parseCoords = function (c) {
    // Chấp nhận cả mảng [lat, lng] lẫn chuỗi "lat, lng" (dán thẳng từ Google Maps)
    if (typeof c === 'string' && /^\s*-?[\d.]+\s*,\s*-?[\d.]+\s*$/.test(c)) c = c.split(',');
    if (!Array.isArray(c) || c.length < 2) return null;
    const lat = Number(c[0]), lng = Number(c[1]);
    if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return [lat, lng];
  };

  /* ---- Link ---- */
  U.youtubeId = function (url) {
    if (!U.isReal(url)) return null;
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  };

  /* Link Google Maps chỉ đường: có tọa độ thì dùng tọa độ, chưa có thì tìm theo tên + địa chỉ */
  U.directionsUrl = function (loc) {
    if (loc._coords) {
      return `https://www.google.com/maps/dir/?api=1&destination=${loc._coords[0]},${loc._coords[1]}`;
    }
    const addr = U.tx(loc.address).replace(/\s*–?\s*\[ĐIỀN[^\]]*\]/g, '');
    return 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(`${U.tx(loc.name)}, ${addr}`);
  };

  /* ---- Lưu trữ an toàn (localStorage có thể bị chặn ở chế độ ẩn danh) ---- */
  U.store = {
    get(key, fallback) {
      try {
        const v = window.localStorage.getItem(key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove(key) {
      try { window.localStorage.removeItem(key); } catch (e) { /* bỏ qua */ }
    }
  };

  /* ---- Chuyển động ---- */
  U.reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  U.isMobile = () => window.matchMedia('(max-width: 899px)').matches;

  /* Thông báo nhỏ dạng mẩu giấy */
  let toastTimer = null;
  U.toast = function (msg, ms) {
    const el = U.$('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), ms || 2800);
  };

  /* Bộ hẹn giờ có thể tạm dừng và hủy (dùng cho chế độ Hành trình chính).
     ctrl = { paused: bool, cancelled: bool } */
  U.wait = function (ms, ctrl) {
    return new Promise((resolve, reject) => {
      // dùng setTimeout (không dùng requestAnimationFrame vì nó bị dừng khi tab ẩn)
      let elapsed = 0, last = performance.now();
      function step() {
        if (ctrl && ctrl.cancelled) return reject(new Error('cancelled'));
        const now = performance.now();
        if (!ctrl || !ctrl.paused) elapsed += now - last;
        last = now;
        if (elapsed >= ms) return resolve();
        setTimeout(step, Math.min(30, ms - elapsed));
      }
      setTimeout(step, Math.min(30, ms));
    });
  };

  /* Hiệu ứng chữ đánh máy. Trả về Promise; tôn trọng tạm dừng/hủy qua ctrl. */
  U.typewriter = async function (el, text, ctrl, speed) {
    el.textContent = '';
    el.classList.add('is-typing');
    if (U.reducedMotion()) { el.textContent = text; el.classList.remove('is-typing'); return; }
    const chars = Array.from(text);
    for (let i = 0; i < chars.length; i++) {
      // ctrl.skip = true: hiện ngay toàn bộ chữ (nút "Điểm tiếp")
      if (ctrl && ctrl.skip) { el.textContent = text; break; }
      el.textContent += chars[i];
      // dừng lâu hơn một chút sau dấu câu cho giống gõ máy thật
      const extra = /[.,;:–]/.test(chars[i]) ? 120 : 0;
      await U.wait((speed || 34) + extra, ctrl);
    }
    el.classList.remove('is-typing');
  };

  /* Tải một file script/css một lần (dùng cho Pannellum) */
  const loaded = {};
  U.loadAsset = function (url) {
    if (loaded[url]) return loaded[url];
    loaded[url] = new Promise((resolve, reject) => {
      let node;
      if (url.endsWith('.css')) {
        node = document.createElement('link');
        node.rel = 'stylesheet'; node.href = url;
      } else {
        node = document.createElement('script');
        node.src = url; node.async = true;
      }
      node.onload = () => resolve();
      node.onerror = () => { delete loaded[url]; reject(new Error('Không tải được ' + url)); };
      document.head.appendChild(node);
    });
    return loaded[url];
  };

  App.U = U;
})(window.App);
