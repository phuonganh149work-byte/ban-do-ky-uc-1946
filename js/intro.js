/* =========================================================
   intro.js – Màn mở đầu: đồng hồ cổ chạy từ 19:58 tới 20:03,
   tiếng tích tắc (tạo bằng Web Audio, không cần file âm thanh),
   dòng chữ "Hà Nội, 19 tháng 12 năm 1946", rồi lật giấy mở bản đồ.
   Trình duyệt chỉ cho phát âm thanh sau khi người xem chạm nút,
   nên màn này có nút "Bắt đầu hành trình".
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const IN = {};
  let el, ctx = null, running = false, done = null, ctrl = null;

  /* ---------- Âm thanh ---------- */
  function audio() {
    if (ctx) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    return ctx;
  }
  // Tiếng "tích"/"tắc": một tiếng ồn rất ngắn lọc qua băng tần cao
  function tick(hi) {
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * .04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hi ? 3400 : 2300; f.Q.value = 5;
    const g = ctx.createGain(); g.gain.value = 1.2;
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start();
  }
  // Tiếng chuông trầm khi kim chỉ 20:03
  function gong() {
    if (!ctx) return;
    const now = ctx.currentTime;
    [98, 196, 293.7, 392].forEach((fr, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
      const g = ctx.createGain();
      g.gain.setValueAtTime(.0001, now);
      g.gain.exponentialRampToValueAtTime(.22 / (i + 1), now + .02);
      g.gain.exponentialRampToValueAtTime(.0001, now + 3);
      o.connect(g); g.connect(ctx.destination);
      o.start(now); o.stop(now + 3.1);
    });
  }

  /* ---------- Đồng hồ ---------- */
  function clockSVG() {
    const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    let marks = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, big = i % 5 === 0;
      const r1 = big ? 80 : 84, r2 = 88;
      marks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}" stroke-width="${big ? 2.4 : 1}"/>`;
    }
    const nums = roman.map((r, i) => {
      const a = i * 30 * Math.PI / 180;
      return `<text x="${100 + 67 * Math.sin(a)}" y="${100 - 67 * Math.cos(a) + 5}">${r}</text>`;
    }).join('');
    return `<svg class="clock__svg" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" class="clock__rim"/>
      <circle cx="100" cy="100" r="92" class="clock__face"/>
      <g class="clock__marks">${marks}</g>
      <g class="clock__nums">${nums}</g>
      <text x="100" y="136" class="clock__brand">HÀ NỘI · 1946</text>
      <g class="hand hand--hour"><path d="M100 104 L96 100 L100 52 L104 100 Z"/></g>
      <g class="hand hand--min"><path d="M100 106 L97.5 100 L100 22 L102.5 100 Z"/></g>
      <g class="hand hand--sec"><line x1="100" y1="118" x2="100" y2="20"/><circle cx="100" cy="100" r="3.2"/></g>
      <circle cx="100" cy="100" r="5" class="clock__pin"/>
    </svg>`;
  }

  function setTime(el, h, m, s) {
    // xoay bằng CSS transform để có hiệu ứng kim "nảy" nhẹ mỗi nhịp (xem intro.css)
    const rot = (sel, deg) => { const g = U.$(sel, el); if (g) g.style.transform = `rotate(${deg}deg)`; };
    rot('.hand--hour', ((h % 12) + m / 60) * 30);
    rot('.hand--min', m * 6);
    rot('.hand--sec', s * 6);
  }

  function render() {
    el.innerHTML = `
      <div class="intro__inner">
        <button class="intro__lang btn-icon" type="button">${App.lang === 'vi' ? 'EN' : 'VI'}</button>
        <p class="intro__kicker">${t('introKicker')}</p>
        <div class="clock">${clockSVG()}<div class="intro__stamp" aria-hidden="true">20:03</div></div>
        <p class="intro__place typewriter" aria-live="polite"></p>
        <p class="intro__time typewriter"></p>
        <div class="intro__actions">
          <button class="btn-stamp btn-stamp--red btn-big" type="button" data-start>${App.icons.ui('play')} ${t('introStart')}</button>
          <p class="intro__note">♪ ${t('introSoundNote')}</p>
        </div>
        <button class="intro__skip" type="button" data-skip>${t('introSkip')} ›</button>
      </div>
      <div class="dongson-band intro__band" aria-hidden="true"></div>`;
    setTime(el, 19, 58, 0);
    U.$('[data-start]', el).addEventListener('click', play);
    U.$('[data-skip]', el).addEventListener('click', () => finish(true));
    U.$('.intro__lang', el).addEventListener('click', () => {
      App.i18n.setLang(App.lang === 'vi' ? 'en' : 'vi');
      if (!running) render();
    });
  }

  /* Chạy đồng hồ: 10 nhịp, mỗi nhịp kim phút nhích 0,5 phút → 19:58 tới 20:03 */
  async function play() {
    if (running) return;
    running = true;
    ctrl = { paused: false, cancelled: false };
    audio();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    el.classList.add('is-playing');
    const actions = U.$('.intro__actions', el);
    if (actions) actions.classList.add('is-hidden');
    try {
      const steps = 10, interval = U.reducedMotion() ? 120 : 480;
      for (let i = 1; i <= steps; i++) {
        await U.wait(interval, ctrl);
        // không lấy phần dư 60 để kim không quay ngược khi qua mốc 20:00 (63 phút = 20:03)
        setTime(el, 19, 58 + i * .5, i * 6);
        tick(i % 2 === 0);
      }
      gong();
      el.classList.add('is-struck');
      if (navigator.vibrate) navigator.vibrate(60);
      await U.typewriter(U.$('.intro__place', el), t('introPlace'), ctrl, 55);
      await U.typewriter(U.$('.intro__time', el), t('introTime'), ctrl, 70);
      await U.wait(1800, ctrl);
      finish(false);
    } catch (e) { /* đã bỏ qua */ }
  }

  /* Kết thúc: lật tờ giấy lên để lộ bản đồ */
  function finish(skipped) {
    if (!el || el.hidden) return;
    if (ctrl) ctrl.cancelled = true;
    running = false;
    el.classList.add('is-leaving');
    U.store.set('bdky1946.introSeen', true);
    setTimeout(() => {
      el.hidden = true;
      el.classList.remove('is-leaving', 'is-playing', 'is-struck');
      document.body.classList.remove('intro-open');
      if (done) done(skipped);
    }, U.reducedMotion() ? 50 : 900);
  }

  IN.show = function (onDone) {
    el = U.$('#intro');
    done = onDone;
    running = false;
    el.hidden = false;
    document.body.classList.add('intro-open');
    render();
    setTimeout(() => { const b = U.$('[data-start]', el); if (b) b.focus(); }, 50);
  };

  IN.skip = () => finish(true);
  App.intro = IN;
})(window.App);
