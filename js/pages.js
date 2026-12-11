/* =========================================================
   pages.js – Các trang phủ lên bản đồ và bộ định tuyến theo #:
     #/            bản đồ
     #/dd/<id>     mở hồ sơ một địa điểm (dùng được cho mã QR riêng từng điểm)
     #/tour        gợi ý tour
     #/ho-chieu    sổ hộ chiếu ký ức
     #/tri-an      góc tri ân (Google Form)
     #/ve-du-an    về dự án
     #/nguon       nguồn tư liệu
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const PG = {};
  let pageEl, titleEl, bodyEl, currentRoute = '';

  /* ---- Về dự án ---- */
  function about(body) {
    const p = App.data.project;
    const team = p.team || {};
    const link = (url, label) => U.isReal(url)
      ? `<a class="btn-mini" href="${U.esc(url)}" target="_blank" rel="noopener">${App.icons.ui('external')} ${label}</a>`
      : `<span class="muted">${t('updating')}</span>`;
    const ph = s => (String(s).indexOf('[ĐIỀN') !== -1 ? 'placeholder' : '');

    body.innerHTML = `
      <section class="paper-card">
        <h2 class="sub">${t('team')}</h2>
        <p class="team-name ${ph(U.tx(team.name))}">${U.esc(U.tx(team.name))}</p>
        <p class="muted ${ph(U.tx(team.school))}">${U.esc(U.tx(team.school))}</p>
        <div class="story">${U.paragraphs(U.tx(team.intro))}</div>
        <ul class="members">${(team.members || []).map(m => `<li><b class="${ph(m.name)}">${U.esc(m.name)}</b> <span class="${ph(U.tx(m.role))}">${U.esc(U.tx(m.role))}</span></li>`).join('')}</ul>
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('contestVideo')}</h2>
        ${U.youtubeId(p.contestVideo && p.contestVideo.url)
          ? `<div class="yt-frame"><iframe src="https://www.youtube-nocookie.com/embed/${U.youtubeId(p.contestVideo.url)}?rel=0" title="${U.esc(U.tx(p.contestVideo.title))}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
          : link(p.contestVideo && p.contestVideo.url, t('watch'))}
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('witnesses')}</h2>
        <ul class="witnesses">${(p.witnesses || []).map(w => `
          <li class="witness">
            ${U.isReal(w.photo) ? `<figure><img src="${U.esc(w.photo)}" alt="${U.esc(w.name)}" loading="lazy">${U.isReal(w.photoSource) ? `<figcaption class="credit">${t('sourceLabel')}: ${U.esc(w.photoSource)}</figcaption>` : ''}</figure>` : `<div class="witness__ph" aria-hidden="true">${App.icons.ui('book')}</div>`}
            <div><b class="${ph(w.name)}">${U.esc(w.name)}</b>
            <p class="${ph(U.tx(w.bio))}">${U.esc(U.tx(w.bio))}</p>
            ${link(w.video, t('watch'))}</div>
          </li>`).join('')}</ul>
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('podcasts')}</h2>
        <ol class="podcasts">${(p.podcasts || []).map(ep => `
          <li><b class="${ph(U.tx(ep.title))}">${U.esc(U.tx(ep.title))}</b>
            ${U.hasText(U.tx(ep.description)) ? `<p>${U.esc(U.tx(ep.description))}</p>` : ''}
            ${U.isReal(ep.url) ? App.panel.podcastPlayer(ep.url, U.tx(ep.title)) : `<span class="muted">${t('updating')}</span>`}
          </li>`).join('')}</ol>
      </section>`;
    // ảnh bìa YouTube trong podcast: bấm để phát
    U.$$('.yt', body).forEach(btn => btn.addEventListener('click', () => {
      const wrap = document.createElement('div');
      wrap.className = 'yt-frame';
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.yt)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
      btn.replaceWith(wrap);
    }));
  }

  /* ---- Nguồn tư liệu: gom từ từng địa điểm + nguồn chung ---- */
  function sources(body) {
    const item = s => U.isReal(s.url)
      ? `<li><a href="${U.esc(s.url)}" target="_blank" rel="noopener">${U.esc(U.isReal(s.title) ? s.title : s.url)}</a></li>`
      : `<li>${U.esc(s.title)}</li>`;
    const real = s => s && (U.isReal(s.title) || U.isReal(s.url));
    const general = (App.data.project.sources || []).filter(real);
    let html = `<p class="page__intro">${t('sourcesIntro')}</p>`;
    if (general.length) html += `<section class="paper-card"><h2 class="sub">${t('general')}</h2><ol class="refs">${general.map(item).join('')}</ol></section>`;
    let count = general.length;
    App.locations.forEach(loc => {
      const list = (loc.sources || []).filter(real);
      // ảnh, ảnh 360, xưa-nay cũng có nguồn
      const media = [].concat(loc.images, loc.pano360, loc.thenNow && loc.thenNow.then ? [loc.thenNow.then] : [], loc.thenNow && loc.thenNow.now ? [loc.thenNow.now] : [])
        .filter(m => m && U.isReal(m.src) && U.isReal(m.source))
        .map(m => ({ title: `${U.tx(m.caption) || m.src} – ${m.source}` }));
      const all = list.concat(media);
      if (!all.length) return;
      count += all.length;
      html += `<section class="paper-card"><h2 class="sub"><a href="#/dd/${encodeURIComponent(loc.id)}">${U.esc(U.tx(loc.name))}</a></h2><ol class="refs">${all.map(item).join('')}</ol></section>`;
    });
    if (!count) html += `<p class="muted">${t('updating')}</p>`;
    body.innerHTML = html;
  }

  /* ---- Góc tri ân: nhúng Google Form ---- */
  function thanks(body) {
    const url = App.data.project.feedbackForm;
    let embed = '';
    if (U.isReal(url)) {
      // Google Form cần tham số embedded=true để nhúng
      const src = /docs\.google\.com\/forms/.test(url) && url.indexOf('embedded=true') === -1
        ? url + (url.indexOf('?') === -1 ? '?' : '&') + 'embedded=true' : url;
      embed = `<div class="form-frame"><iframe src="${U.esc(src)}" loading="lazy" title="${t('thanksTitle')}">…</iframe></div>
        <p><a class="btn-mini" href="${U.esc(url)}" target="_blank" rel="noopener">${App.icons.ui('external')} ${t('openForm')}</a></p>`;
    } else {
      embed = `<p class="muted">${t('formMissing')}</p>`;
    }
    body.innerHTML = `
      <div class="thanks-hero">
        <svg viewBox="0 0 24 24" aria-hidden="true">${App.icons.glyph('flower', '#a8261b')}</svg>
        <p class="page__intro">${t('thanksIntro')}</p>
      </div>${padlet()}${embed}`;
  }

  /* ---- Bảng Padlet: lời nhắn gửi các bác cựu chiến binh (mã QR + nút mở) ---- */
  function padlet() {
    const p = App.data.project.padlet || {};
    if (!U.isReal(p.url) && !U.isReal(p.qr)) return '';
    const qr = U.isReal(p.qr)
      ? `<img class="padlet-card__qr" src="${U.esc(p.qr)}" alt="${t('padletQrAlt')}" loading="lazy" width="220" height="220">` : '';
    const btn = U.isReal(p.url)
      ? `<a class="btn-stamp" href="${U.esc(p.url)}" target="_blank" rel="noopener">${App.icons.ui('external')} ${t('padletOpen')}</a>` : '';
    return `
      <section class="padlet-card paper">
        <h3 class="padlet-card__title">${t('padletTitle')}</h3>
        <p>${t('padletIntro')}</p>
        <div class="padlet-card__body">${qr}
          <div class="padlet-card__side">
            ${qr ? `<p class="muted">${t('padletScan')}</p>` : ''}
            ${btn}
          </div>
        </div>
      </section>`;
  }

  const PAGES = {
    'tour': { title: 'tourTitle', render: b => App.tours.renderPage(b) },
    'ho-chieu': { title: 'passportTitle', render: b => App.passport.renderPage(b) },
    'tri-an': { title: 'thanksTitle', render: thanks },
    've-du-an': { title: 'aboutTitle', render: about },
    'nguon': { title: 'sourcesTitle', render: sources }
  };

  function showPage(key) {
    const pg = PAGES[key];
    titleEl.textContent = t(pg.title);
    pg.render(bodyEl);
    const wasHidden = pageEl.hidden;
    pageEl.hidden = false;
    document.body.classList.add('page-open');
    if (wasHidden) { pageEl.classList.remove('is-in'); void pageEl.offsetWidth; pageEl.classList.add('is-in'); bodyEl.scrollTop = 0; }
  }

  function hidePage() {
    pageEl.hidden = true;
    document.body.classList.remove('page-open');
  }

  /* Đọc # trên địa chỉ và hiển thị đúng phần */
  PG.route = function () {
    const hash = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    currentRoute = hash;
    PG.closeMenu();
    const m = hash.match(/^dd\/(.+)$/);
    if (m) {
      hidePage();
      if (App.locById[m[1]]) App.select(m[1], { from: 'route' });
      return;
    }
    if (PAGES[hash]) {
      if (App.journey.isRunning()) App.journey.stop();
      showPage(hash);
      return;
    }
    hidePage();
  };

  /* ---- Menu ---- */
  PG.openMenu = function () {
    const menu = U.$('#menu');
    menu.hidden = false;
    U.$('#btn-menu').setAttribute('aria-expanded', 'true');
  };
  PG.closeMenu = function () {
    const menu = U.$('#menu');
    if (!menu) return;
    menu.hidden = true;
    U.$('#btn-menu').setAttribute('aria-expanded', 'false');
  };

  PG.init = function () {
    pageEl = U.$('#page');
    titleEl = U.$('#page-title');
    bodyEl = U.$('#page-body');
    const btnMenu = U.$('#btn-menu');
    btnMenu.innerHTML = App.icons.ui('menu');
    btnMenu.addEventListener('click', e => {
      e.stopPropagation();
      U.$('#menu').hidden ? PG.openMenu() : PG.closeMenu();
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('#menu') && !e.target.closest('#btn-menu')) PG.closeMenu();
    });
    U.$('#btn-replay-intro').addEventListener('click', () => {
      PG.closeMenu();
      App.intro.show(() => {});
    });
    window.addEventListener('hashchange', PG.route);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !pageEl.hidden) location.hash = '#/';
    });
    document.addEventListener('app:lang', () => { if (PAGES[currentRoute]) showPage(currentRoute); });
    document.addEventListener('app:stamps', () => { if (currentRoute === 'ho-chieu') showPage('ho-chieu'); });
  };

  App.pages = PG;
})(window.App);
