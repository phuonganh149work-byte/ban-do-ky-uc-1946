/* =========================================================
   certificate.js – Vẽ "Giấy chứng nhận Người tiếp lửa" bằng <canvas>
   theo phong cách giấy khen cổ: nền giấy ngả vàng, viền kép đỏ son,
   dải hoa văn trống đồng, ngôi sao vàng, dấu mộc đỏ. Xuất ra file PNG.
   Đây là giấy chứng nhận lưu niệm, có ghi rõ "không có giá trị pháp lý".
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const W = 2000, H = 1414;
  const RED = '#a8261b', DARK_RED = '#7a2418', GOLD = '#e0b23a', INK = '#2b2420', BROWN = '#5b3a1e';

  const TXT = {
    vi: {
      kicker: 'BẢN ĐỒ SỐ · HÀNH TRÌNH KÝ ỨC TOÀN QUỐC KHÁNG CHIẾN',
      title: 'GIẤY CHỨNG NHẬN',
      fire: 'Người tiếp lửa',
      keeper: 'Người giữ lửa Thủ đô',
      certify: 'Trân trọng chứng nhận',
      bodyFire: stops => `đã hoàn thành Hành trình chính: ${stops}, cùng ôn lại ký ức 60 ngày đêm Toàn quốc kháng chiến (19/12/1946 – 17/2/1947).`,
      bodyKeeper: n => `đã thu thập đủ ${n} con dấu tại các địa chỉ đỏ của Thủ đô, cùng gìn giữ ký ức 60 ngày đêm Toàn quốc kháng chiến (19/12/1946 – 17/2/1947).`,
      date: d => `Hà Nội, ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`,
      anniversary: 'Kỷ niệm 80 năm Ngày Toàn quốc kháng chiến',
      seal: 'HÀNH TRÌNH KÝ ỨC ★ 1946 – 2026 ★ ',
      footer: 'Giấy chứng nhận lưu niệm · không có giá trị pháp lý',
      file: 'giay-chung-nhan-nguoi-tiep-lua.png'
    },
    en: {
      kicker: 'DIGITAL MAP · MEMORY JOURNEY OF THE NATIONAL RESISTANCE',
      title: 'CERTIFICATE',
      fire: 'Torch Bearer',
      keeper: 'Keeper of the Capital’s Flame',
      certify: 'This is to certify that',
      bodyFire: stops => `has completed the main journey: ${stops}, remembering the 60 days and nights of the National Resistance (19 Dec 1946 – 17 Feb 1947).`,
      bodyKeeper: n => `has collected all ${n} stamps at the capital’s red addresses, keeping alive the memory of the 60 days and nights (19 Dec 1946 – 17 Feb 1947).`,
      date: d => `Hanoi, ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`,
      anniversary: '80th anniversary of the National Resistance Day',
      seal: 'MEMORY JOURNEY ★ 1946 – 2026 ★ ',
      footer: 'Commemorative certificate · not an official document',
      file: 'torch-bearer-certificate.png'
    }
  };

  const F_TITLE = '"Playfair Display", Georgia, serif';
  const F_BODY = '"Noto Serif", Georgia, serif';
  const F_MONO = '"IBM Plex Mono", "Courier New", monospace';

  /* Chờ font tải xong để chữ tiếng Việt trên canvas hiển thị đúng */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const s = 'Toàn quốc kháng chiến Phụng Châu Hồ Gươm';
    return Promise.all([
      document.fonts.load(`800 40px ${F_TITLE}`, s),
      document.fonts.load(`italic 600 40px ${F_TITLE}`, s),
      document.fonts.load(`400 40px ${F_BODY}`, s),
      document.fonts.load(`italic 400 40px ${F_BODY}`, s),
      document.fonts.load(`600 40px ${F_MONO}`, s)
    ]).catch(() => {});
  }

  /* Bộ sinh số ngẫu nhiên có hạt giống, để vân giấy giống nhau mỗi lần vẽ */
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function star(ctx, cx, cy, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * .4 : r;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function paper(ctx) {
    ctx.fillStyle = '#ead9b0';
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * .75);
    g.addColorStop(0, 'rgba(250,240,214,.85)');
    g.addColorStop(.6, 'rgba(232,214,170,0)');
    g.addColorStop(1, 'rgba(120,80,35,.45)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const r = rng(1946);
    for (let i = 0; i < 9000; i++) { // đốm giấy
      ctx.fillStyle = `rgba(90,60,25,${r() * .07})`;
      ctx.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < 420; i++) { // sợi giấy dó
      ctx.strokeStyle = `rgba(110,80,40,${r() * .08})`;
      const x = r() * W, y = r() * H, a = r() * Math.PI, l = 10 + r() * 40;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
  }

  /* Dải hoa văn kiểu trống đồng: vòng tròn đồng tâm nối tiếp tuyến + răng cưa */
  function dongsonBand(ctx, len, thick) {
    const unit = 64, cy = thick / 2, r = 13;
    ctx.strokeStyle = BROWN; ctx.fillStyle = BROWN; ctx.lineWidth = 2.2;
    for (let x = unit / 2; x < len; x += unit) {
      ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, cy, r * .5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, cy, 2.6, 0, Math.PI * 2); ctx.fill();
      if (x + unit < len) {
        ctx.beginPath(); ctx.moveTo(x, cy - r); ctx.lineTo(x + unit, cy + r); ctx.stroke(); // tiếp tuyến chéo
      }
    }
    for (let x = 0; x < len; x += 16) { // răng cưa mép trong
      ctx.beginPath(); ctx.moveTo(x, thick); ctx.lineTo(x + 8, thick - 9); ctx.lineTo(x + 16, thick); ctx.fill();
    }
  }

  function frame(ctx) {
    ctx.strokeStyle = DARK_RED;
    ctx.lineWidth = 14; ctx.strokeRect(40, 40, W - 80, H - 80);
    ctx.lineWidth = 2.5; ctx.strokeRect(64, 64, W - 128, H - 128);
    const o = 74, th = 46;
    // trên, dưới
    ctx.save(); ctx.translate(o + th, o); dongsonBand(ctx, W - 2 * (o + th), th); ctx.restore();
    ctx.save(); ctx.translate(W - o - th, H - o); ctx.rotate(Math.PI); dongsonBand(ctx, W - 2 * (o + th), th); ctx.restore();
    // trái, phải
    ctx.save(); ctx.translate(o, H - o - th); ctx.rotate(-Math.PI / 2); dongsonBand(ctx, H - 2 * (o + th), th); ctx.restore();
    ctx.save(); ctx.translate(W - o, o + th); ctx.rotate(Math.PI / 2); dongsonBand(ctx, H - 2 * (o + th), th); ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = DARK_RED;
    ctx.strokeRect(o + th + 6, o + th + 6, W - 2 * (o + th + 6), H - 2 * (o + th + 6));
    // ngôi sao ở 4 góc
    [[o + th / 2, o + th / 2], [W - o - th / 2, o + th / 2], [o + th / 2, H - o - th / 2], [W - o - th / 2, H - o - th / 2]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fillStyle = RED; ctx.fill();
      star(ctx, x, y, 16, GOLD);
    });
  }

  function wrap(ctx, text, x, y, maxW, lh) {
    const words = text.split(' ');
    let line = '', lines = [];
    words.forEach(w => {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    });
    lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length;
  }

  /* Chữ chạy theo vòng tròn (cho dấu mộc) */
  function circleText(ctx, text, cx, cy, r) {
    const chars = Array.from(text);
    const total = chars.reduce((s, c) => s + ctx.measureText(c).width, 0);
    let a = -Math.PI / 2 - (total / r) / 2;
    chars.forEach(c => {
      const w = ctx.measureText(c).width;
      a += (w / 2) / r;
      ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a + Math.PI / 2);
      ctx.fillText(c, 0, 0); ctx.restore();
      a += (w / 2) / r;
    });
  }

  function seal(ctx, cx, cy, text) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-.2);
    ctx.globalAlpha = .86;
    ctx.strokeStyle = RED; ctx.fillStyle = RED;
    ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.stroke();
    ctx.font = `600 25px ${F_MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // lặp chữ cho kín vòng
    circleText(ctx, text + text.slice(0, Math.max(0, 40 - text.length)), 0, 0, 94);
    star(ctx, 0, 0, 52, RED);
    // vết mực loang lổ: xóa ngẫu nhiên vài đốm nhỏ
    ctx.globalCompositeOperation = 'destination-out';
    const r = rng(2026);
    for (let i = 0; i < 260; i++) {
      ctx.globalAlpha = r() * .5;
      ctx.beginPath(); ctx.arc((r() - .5) * 280, (r() - .5) * 280, r() * 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function render(canvas, name, keeper) {
    const L = TXT[App.lang] || TXT.vi;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    paper(ctx);
    frame(ctx);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // biểu tượng sao vàng nền đỏ
    ctx.beginPath(); ctx.arc(W / 2, 228, 62, 0, Math.PI * 2); ctx.fillStyle = RED; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.arc(W / 2, 228, 54, 0, Math.PI * 2); ctx.stroke();
    star(ctx, W / 2, 230, 42, GOLD);

    ctx.fillStyle = BROWN; ctx.font = `600 28px ${F_MONO}`;
    ctx.fillText(L.kicker, W / 2, 340);

    ctx.fillStyle = DARK_RED; ctx.font = `800 120px ${F_TITLE}`;
    ctx.fillText(L.title, W / 2, 476);

    const sub = keeper ? L.keeper : L.fire;
    ctx.fillStyle = RED; ctx.font = `italic 600 66px ${F_TITLE}`;
    ctx.fillText(sub, W / 2, 566);
    const sw = ctx.measureText(sub).width / 2 + 40;
    ctx.strokeStyle = RED; ctx.lineWidth = 3;
    [[-1], [1]].forEach(([s]) => {
      ctx.beginPath(); ctx.moveTo(W / 2 + s * sw, 546); ctx.lineTo(W / 2 + s * (sw + 160), 546); ctx.stroke();
      star(ctx, W / 2 + s * (sw + 178), 546, 12, RED);
    });

    ctx.fillStyle = INK; ctx.font = `italic 400 40px ${F_BODY}`;
    ctx.fillText(L.certify, W / 2, 668);

    // tên người nhận, tự thu nhỏ nếu quá dài
    let size = 108;
    ctx.font = `italic 600 ${size}px ${F_TITLE}`;
    while (ctx.measureText(name).width > 1300 && size > 50) { size -= 4; ctx.font = `italic 600 ${size}px ${F_TITLE}`; }
    ctx.fillStyle = RED;
    ctx.fillText(name, W / 2, 800);
    ctx.setLineDash([4, 10]); ctx.strokeStyle = BROWN; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 620, 836); ctx.lineTo(W / 2 + 620, 836); ctx.stroke();
    ctx.setLineDash([]);

    const stops = App.featured.map(l => U.tx(l.shortName) || U.tx(l.name)).join(' – ');
    ctx.fillStyle = INK; ctx.font = `400 38px ${F_BODY}`;
    wrap(ctx, keeper ? L.bodyKeeper(App.passport.eligible().length) : L.bodyFire(stops), W / 2, 920, 1340, 58);

    ctx.textAlign = 'left';
    ctx.fillStyle = INK; ctx.font = `italic 400 36px ${F_BODY}`;
    ctx.fillText(L.date(new Date()), 250, 1170);
    ctx.fillStyle = BROWN; ctx.font = `600 24px ${F_MONO}`;
    ctx.fillText(L.anniversary, 250, 1214);

    seal(ctx, W - 380, 1150, L.seal);

    ctx.textAlign = 'center';
    ctx.globalAlpha = .6; ctx.fillStyle = BROWN; ctx.font = `400 20px ${F_MONO}`;
    ctx.fillText(L.footer, W / 2, H - 150);
    ctx.globalAlpha = 1;
    return canvas;
  }

  const CERT = {};

  /* Vẽ bản xem trước vào canvas có sẵn */
  CERT.draw = function (canvas, name, keeper) {
    return fontsReady().then(() => render(canvas, name, keeper));
  };

  /* Tạo file PNG và tải xuống */
  CERT.download = function (name, keeper) {
    return fontsReady().then(() => new Promise(resolve => {
      const canvas = render(document.createElement('canvas'), name, keeper);
      const L = TXT[App.lang] || TXT.vi;
      const finish = url => {
        const a = document.createElement('a');
        a.href = url; a.download = L.file;
        document.body.appendChild(a); a.click(); a.remove();
        resolve();
      };
      if (canvas.toBlob) {
        canvas.toBlob(blob => {
          const url = URL.createObjectURL(blob);
          finish(url);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        }, 'image/png');
      } else finish(canvas.toDataURL('image/png'));
    }));
  };

  App.certificate = CERT;
})(window.App);
