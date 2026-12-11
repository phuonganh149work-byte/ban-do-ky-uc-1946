/* =========================================================
   panel.js – Bảng thông tin dạng "trang hồ sơ cũ".
   - Điện thoại: trượt lên từ dưới, kéo tay cầm để đổi 3 độ cao (hé / nửa / đầy).
   - Máy tính: nằm cố định bên phải.
   - Các tab: Câu chuyện / Ảnh & Video / VR 360 / Podcast / Xưa & Nay / Tham quan.
     Tab nào không có dữ liệu thật thì tự ẩn (xem hàm has của từng tab).
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const I = () => App.icons;
  const t = (...a) => App.t(...a);

  const PANNELLUM_JS = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js';
  const PANNELLUM_CSS = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css';

  const P = {};
  let el, current = null, activeTab = 'story', snap = 'closed', vrViewer = null;

  /* ---------- Định nghĩa các tab ---------- */
  const TABS = [
    { key: 'story', label: 'tabStory', has: () => true, render: renderStory },
    { key: 'media', label: 'tabMedia', has: l => l.images.length > 0 || !!U.youtubeId(l.youtube), render: renderMedia },
    { key: 'vr', label: 'tabVr', has: l => l.pano360.length > 0, render: renderVr },
    { key: 'podcast', label: 'tabPodcast', has: l => U.isReal(l.podcast), render: renderPodcast },
    { key: 'thennow', label: 'tabThenNow', has: l => App.compare.has(l.thenNow), render: (l, box) => App.compare.render(box, l.thenNow) },
    { key: 'visit', label: 'tabVisit', has: () => true, render: renderVisit }
  ];

  /* ---------- Nội dung từng tab ---------- */
  function renderStory(loc, box) {
    const refs = (loc.sources || []).filter(s => s && (U.isReal(s.title) || U.isReal(s.url)));
    box.innerHTML = `
      <p class="lead">${U.esc(U.tx(loc.summary))}</p>
      <div class="story">${U.paragraphs(U.tx(loc.story))}</div>
      <div class="quiz-slot"></div>
      ${refs.length ? `<h3 class="sub">${t('refs')}</h3><ol class="refs">${refs.map(refItem).join('')}</ol>` : ''}`;
    App.passport.renderQuiz(loc, U.$('.quiz-slot', box));
  }

  function refItem(s) {
    const title = U.isReal(s.title) ? s.title : s.url;
    return U.isReal(s.url)
      ? `<li><a href="${U.esc(s.url)}" target="_blank" rel="noopener">${U.esc(title)}</a></li>`
      : `<li>${U.esc(title)}</li>`;
  }

  /* Ảnh có dòng nguồn; ảnh AI có nhãn riêng */
  function figure(img) {
    const ai = img.aiGenerated ? `<span class="ai-badge">${t('aiLabel')}</span>` : '';
    const src = U.isReal(img.source) ? `<span class="credit">${t('sourceLabel')}: ${U.esc(img.source)}</span>` : '';
    return `<figure class="photo">
      <div class="photo__frame">${ai}<img src="${U.esc(img.src)}" alt="${U.esc(U.tx(img.caption))}" loading="lazy" decoding="async"></div>
      <figcaption>${U.esc(U.tx(img.caption))} ${src}</figcaption>
    </figure>`;
  }

  /* Video YouTube: chỉ hiện ảnh bìa, bấm mới tải trình phát (nhẹ hơn nhiều trên điện thoại) */
  function ytFacade(id, label) {
    return `<button class="yt" type="button" data-yt="${U.esc(id)}" style="background-image:url('https://i.ytimg.com/vi/${U.esc(id)}/hqdefault.jpg')">
      <span class="yt__play">${I().ui('play')}</span><span class="yt__label">${U.esc(label)}</span></button>`;
  }
  function bindYt(box) {
    U.$$('.yt', box).forEach(btn => btn.addEventListener('click', () => {
      const id = btn.dataset.yt;
      const wrap = document.createElement('div');
      wrap.className = 'yt-frame';
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      btn.replaceWith(wrap);
    }));
  }

  function renderMedia(loc, box) {
    const id = U.youtubeId(loc.youtube);
    box.innerHTML = (id ? ytFacade(id, t('playVideo')) : '') + loc.images.map(figure).join('');
    bindYt(box);
  }

  /* Ảnh 360: tải thư viện Pannellum khi cần */
  function renderVr(loc, box) {
    const list = loc.pano360;
    box.innerHTML = `
      ${list.length > 1 ? `<div class="chips">${list.map((p, i) => `<button type="button" class="chip ${i ? '' : 'is-on'}" data-i="${i}">${U.esc(U.tx(p.caption) || ('360 #' + (i + 1)))}</button>`).join('')}</div>` : ''}
      <div class="vr" id="vr-view"><p class="vr__msg">${t('vrLoading')}</p></div>
      <p class="hint">${t('vrHint')}</p>
      <p class="vr-credit"></p>`;
    const show = i => {
      const p = list[i];
      U.$('.vr-credit', box).innerHTML = `${U.esc(U.tx(p.caption))}${U.isReal(p.source) ? ` <span class="credit">${t('sourceLabel')}: ${U.esc(p.source)}</span>` : ''}${p.aiGenerated ? ` <span class="ai-label">${t('aiLabel')}</span>` : ''}`;
      Promise.all([U.loadAsset(PANNELLUM_CSS), U.loadAsset(PANNELLUM_JS)]).then(() => {
        destroyVr();
        const view = U.$('#vr-view', box);
        if (!view) return;
        view.innerHTML = '';
        vrViewer = window.pannellum.viewer(view, {
          type: 'equirectangular',
          panorama: p.src,
          autoLoad: true,
          autoRotate: U.reducedMotion() ? 0 : -2,
          showFullscreenCtrl: true,
          hfov: 100,
          strings: { loadingLabel: t('vrLoading'), genericWebGLError: t('vrError'), fileAccessError: t('vrError'), malformedURLError: t('vrError') }
        });
      }).catch(() => { const v = U.$('#vr-view', box); if (v) v.innerHTML = `<p class="vr__msg">${t('vrError')}</p>`; });
    };
    U.$$('.chip', box).forEach(c => c.addEventListener('click', () => {
      U.$$('.chip', box).forEach(x => x.classList.toggle('is-on', x === c));
      show(+c.dataset.i);
    }));
    show(0);
  }
  function destroyVr() {
    if (vrViewer) { try { vrViewer.destroy(); } catch (e) { /* bỏ qua */ } vrViewer = null; }
  }

  /* Podcast: tự nhận dạng file âm thanh, Spotify, SoundCloud, YouTube; còn lại hiện nút mở link */
  function renderPodcast(loc, box) {
    box.innerHTML = P.podcastPlayer(loc.podcast, U.tx(loc.name));
    bindYt(box);
  }
  P.podcastPlayer = function (url, label) {
    const u = String(url);
    let m;
    if (/\.(mp3|m4a|ogg|wav|aac)(\?|$)/i.test(u)) {
      return `<audio class="audio" controls preload="none" src="${U.esc(u)}"></audio>`;
    }
    if ((m = u.match(/open\.spotify\.com\/(episode|show)\/([\w]+)/))) {
      return `<iframe class="embed embed--spotify" src="https://open.spotify.com/embed/${m[1]}/${m[2]}" loading="lazy" allow="encrypted-media" title="Spotify"></iframe>`;
    }
    if (/soundcloud\.com\//.test(u)) {
      return `<iframe class="embed embed--sc" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&color=%23a8261b" loading="lazy" title="SoundCloud"></iframe>`;
    }
    const yid = U.youtubeId(u);
    if (yid) return ytFacade(yid, label || t('openPodcast'));
    return `<a class="btn-stamp" href="${U.esc(u)}" target="_blank" rel="noopener">${I().ui('external')} ${t('openPodcast')}</a>`;
  };

  function renderVisit(loc, box) {
    const hours = U.tx(loc.visit && loc.visit.hours);
    const note = U.tx(loc.visit && loc.visit.note);
    box.innerHTML = `
      <dl class="facts">
        <dt>${t('address')}</dt><dd class="${U.tx(loc.address).indexOf('[ĐIỀN') !== -1 ? 'placeholder' : ''}">${U.esc(U.tx(loc.address))}</dd>
        ${U.hasText(hours) ? `<dt>${t('hours')}</dt><dd class="${hours.indexOf('[ĐIỀN') !== -1 ? 'placeholder' : ''}">${U.esc(hours)}</dd>` : ''}
        ${U.hasText(note) ? `<dd>${U.esc(note)}</dd>` : ''}
      </dl>
      <div class="btn-row">
        <a class="btn-stamp btn-stamp--red" href="${U.esc(U.directionsUrl(loc))}" target="_blank" rel="noopener">${I().ui('route')} ${t('directions')}</a>
        <button class="btn-stamp" type="button" data-share>${I().ui('share')} ${t('share')}</button>
      </div>`;
    U.$('[data-share]', box).addEventListener('click', () => share(loc));
  }

  function share(loc) {
    const url = location.href.split('#')[0] + '#/dd/' + encodeURIComponent(loc.id);
    if (navigator.share) {
      navigator.share({ title: U.tx(loc.name), url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => U.toast(t('copied')), () => U.toast(url, 6000));
    } else {
      U.toast(url, 6000);
    }
  }

  /* ---------- Khung bảng ---------- */
  function render(loc, keepTab) {
    destroyVr();
    const layer = loc._layer || {};
    const tabs = TABS.filter(tb => tb.has(loc));
    if (!keepTab || !tabs.some(tb => tb.key === activeTab)) activeTab = 'story';
    const pos = loc._order + 1, total = App.locations.length;

    el.innerHTML = `
      <div class="panel__grab" aria-hidden="true"><span class="panel__handle"></span></div>
      <header class="panel__head">
        <div class="panel__meta">
          <span class="layer-chip" style="--c:${U.esc(layer.color)}">${I().glyph(layer.icon, 'currentColor') ? `<svg viewBox="0 0 24 24" aria-hidden="true">${I().glyph(layer.icon, 'currentColor')}</svg>` : ''}${U.esc(U.tx(layer.name))}</span>
          <span class="dossier-no">${t('dossier')} ${String(pos).padStart(2, '0')}</span>
        </div>
        ${loc.featured ? `<p class="featured-tag">${t('featuredStop', loc.journeyOrder)}</p>` : ''}
        <h2 class="panel__title" id="panel-title" tabindex="-1">${U.esc(U.tx(loc.name))}</h2>
        <p class="panel__time typewriter">${U.esc(U.tx(loc.timeLabel))}</p>
        <button class="btn-close panel__close" type="button" aria-label="${t('close')}">×</button>
      </header>
      <nav class="tabs" role="tablist">
        ${tabs.map(tb => `<button role="tab" type="button" class="tab ${tb.key === activeTab ? 'is-on' : ''}" aria-selected="${tb.key === activeTab}" data-tab="${tb.key}">${t(tb.label)}</button>`).join('')}
      </nav>
      <div class="panel__body" role="tabpanel"></div>
      <footer class="panel__foot">
        <button class="btn-stamp" type="button" data-step="-1">${I().ui('prev')}<span>${t('prev')}</span></button>
        <span class="panel__count">${pos} / ${total}</span>
        <button class="btn-stamp" type="button" data-step="1"><span>${t('next')}</span>${I().ui('next')}</button>
      </footer>`;

    U.$('.panel__close', el).addEventListener('click', () => P.close());
    U.$$('[data-step]', el).forEach(b => b.addEventListener('click', () => App.step(+b.dataset.step)));
    U.$$('.tab', el).forEach(b => b.addEventListener('click', () => {
      activeTab = b.dataset.tab;
      U.$$('.tab', el).forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
      renderTab(loc);
      if (snap === 'peek') setSnap('half');
    }));
    renderTab(loc);
    bindDrag();

    // chữ mốc thời gian gõ như máy chữ
    const time = U.$('.panel__time', el);
    if (time && U.hasText(time.textContent) && time.textContent.indexOf('[ĐIỀN') === -1) U.typewriter(time, time.textContent, null, 40);
    else if (time && time.textContent.indexOf('[ĐIỀN') !== -1) time.classList.add('placeholder');
  }

  function renderTab(loc) {
    destroyVr();
    const box = U.$('.panel__body', el);
    const tab = TABS.find(tb => tb.key === activeTab) || TABS[0];
    box.scrollTop = 0;
    tab.render(loc, box);
    box.classList.remove('ink-in'); void box.offsetWidth; box.classList.add('ink-in');
  }

  /* ---------- Kéo bảng trên điện thoại ---------- */
  function setSnap(s) {
    snap = s;
    el.dataset.snap = s;
    el.style.removeProperty('height');
  }

  function bindDrag() {
    const zones = [U.$('.panel__grab', el), U.$('.panel__head', el)];
    zones.forEach(zone => zone && zone.addEventListener('pointerdown', onDown));
  }
  let drag = null;
  function onDown(e) {
    if (!U.isMobile() || e.target.closest('button, a')) return;
    drag = { y0: e.clientY, top0: el.getBoundingClientRect().top, moved: false };
    el.classList.add('is-dragging');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, { once: true });
    window.addEventListener('pointercancel', onUp, { once: true });
  }
  function onMove(e) {
    if (!drag) return;
    const dy = e.clientY - drag.y0;
    if (Math.abs(dy) > 4) drag.moved = true;
    // kéo lên/xuống = đổi chiều cao bảng (giữ chân bảng luôn ở đáy màn hình)
    const top = Math.max(window.innerHeight * .07, drag.top0 + dy);
    el.style.height = Math.max(120, window.innerHeight - top) + 'px';
  }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove);
    el.classList.remove('is-dragging');
    if (!drag) return;
    const h = window.innerHeight;
    const top = drag.top0 + (e.clientY - drag.y0);
    const moved = drag.moved;
    drag = null;
    if (!moved) { // chạm (không kéo) vào tay cầm: chuyển nấc
      setSnap(snap === 'peek' ? 'half' : snap === 'half' ? 'full' : 'half');
      return;
    }
    const visible = h - top;
    if (visible < h * .16) return P.close();
    if (visible < h * .4) setSnap('peek');
    else if (visible < h * .75) setSnap('half');
    else setSnap('full');
  }

  /* ---------- API ---------- */
  P.init = function () {
    el = U.$('#panel');
    document.addEventListener('app:lang', () => { if (current) render(current, true); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && P.isOpen()) P.close(); });
  };

  P.open = function (loc) {
    const wasOpen = P.isOpen();
    current = loc;
    render(loc, false);
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
    if (!wasOpen || snap === 'closed') setSnap('half');
    // hiệu ứng lật trang giấy khi chuyển hồ sơ
    el.classList.remove('is-flip'); void el.offsetWidth; el.classList.add('is-flip');
    if (!U.isMobile()) setTimeout(() => { const h = U.$('#panel-title'); if (h) h.focus({ preventScroll: true }); }, 50);
  };

  P.close = function () {
    destroyVr();
    current = null;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
    setSnap('closed');
    App.map.setActive(null);
    if (App.catalog) App.catalog.highlight(null);
    if (/^#\/dd\//.test(location.hash)) history.replaceState(null, '', '#/');
  };

  P.collapse = function () { if (P.isOpen() && U.isMobile() && snap !== 'peek') setSnap('peek'); };
  P.isOpen = () => el.classList.contains('is-open');
  P.current = () => current;
  P.refresh = function () { if (current) render(current, true); };

  App.panel = P;
})(window.App);
