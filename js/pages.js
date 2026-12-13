/* =========================================================
   pages.js – Các trang phủ lên bản đồ và bộ định tuyến theo #:
     #/            bản đồ
     #/dd/<id>     mở hồ sơ một địa điểm (dùng được cho mã QR riêng từng điểm)
     #/tour        gợi ý tour
     #/ho-chieu    sổ hộ chiếu ký ức
     #/nhan-gui    nhắn gửi các bác cựu chiến binh (Padlet); #/tri-an cũ cũng mở trang này
     #/podcast     3 tập podcast + giới thiệu diễn giả
     #/ve-du-an    về đội thi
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
        ${U.isReal(U.tx(team.school)) ? `<p class="muted">${t('entryOf')} ${U.esc(U.tx(team.school))}</p>` : ''}
        <div class="story">${U.paragraphs(U.tx(team.intro))}</div>
        ${(team.members || []).filter(m => U.isReal(m.name)).length ? `<ul class="members">${team.members.filter(m => U.isReal(m.name)).map(m => `<li><b>${U.esc(m.name)}</b> <span>${U.isReal(U.tx(m.role)) ? U.esc(U.tx(m.role)) : ''}</span></li>`).join('')}</ul>` : ''}
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('contestVideo')}</h2>
        ${contestVideo(p.contestVideo || {}, link)}
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('witnesses')}</h2>
        <ul class="witnesses">${(p.witnesses || []).map(w => `
          <li class="witness">
            ${U.isReal(w.photo) ? `<figure><img src="${U.esc(w.photo)}" alt="${U.esc(w.name)}" loading="lazy">${U.isReal(w.photoSource) ? `<figcaption class="credit">${t('sourceLabel')}: ${U.esc(w.photoSource)}</figcaption>` : ''}</figure>` : `<div class="witness__ph" aria-hidden="true">${App.icons.ui('book')}</div>`}
            <div><b class="${ph(w.name)}">${U.esc(w.name)}</b>
            <p class="${ph(U.tx(w.bio))}">${U.esc(U.tx(w.bio))}</p>
            ${U.isReal(w.video) ? link(w.video, t('watch')) : ''}</div>
          </li>`).join('')}</ul>
      </section>

      <section class="paper-card">
        <h2 class="sub">${t('podcasts')}</h2>
        <a class="btn-stamp" href="#/podcast">${App.icons.ui('headphones')} ${t('seePodcasts')}</a>
      </section>`;
    // ảnh bìa YouTube trong podcast: bấm để phát
    U.$$('.yt', body).forEach(btn => btn.addEventListener('click', () => {
      const wrap = document.createElement('div');
      wrap.className = 'yt-frame';
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.yt)}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
      btn.replaceWith(wrap);
    }));
  }

  /* ---- Video dự thi: nhận link YouTube hoặc Google Drive (file phải để "Bất kỳ ai có đường liên kết") ---- */
  function driveId(url) {
    const m = String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{10,})/);
    return m ? m[1] : '';
  }
  function contestVideo(v, link) {
    const title = U.esc(U.tx(v.title) || t('contestVideo'));
    let player;
    if (U.youtubeId(v.url)) {
      player = `<div class="yt-frame"><iframe src="https://www.youtube-nocookie.com/embed/${U.youtubeId(v.url)}?rel=0" title="${title}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
    } else if (driveId(v.url)) {
      const id = encodeURIComponent(driveId(v.url));
      player = `<div class="drive-frame"><iframe src="https://drive.google.com/file/d/${id}/preview" title="${title}" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe></div>
        <a class="btn-mini" href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener">${App.icons.ui('external')} ${t('openDrive')}</a>`;
    } else {
      player = link(v.url, t('watch'));
    }
    const intro = U.hasText(U.tx(v.description))
      ? `<details class="video-intro" open><summary>${t('videoIntro')}</summary><div class="story">${U.paragraphs(U.tx(v.description))}</div></details>` : '';
    return `<p><b>${title}</b></p>${player}${intro}`;
  }

  /* ---- Trang Nhắn gửi các bác cựu chiến binh (mở từ nút trên màn hình chính) ---- */
  function message(body) {
    const card = padlet();
    body.innerHTML = `
      <div class="thanks-hero">
        <svg viewBox="0 0 24 24" aria-hidden="true">${App.icons.glyph('flower', '#a8261b')}</svg>
        <p class="page__intro">${t('thanksIntro')}</p>
      </div>${card || `<p class="muted">${t('updating')}</p>`}`;
  }

  /* ---- Trang Podcast: 3 tập, mỗi tập có giới thiệu diễn giả ---- */
  function podcastPage(body) {
    const ph = s => (String(s).indexOf('[ĐIỀN') !== -1 ? 'placeholder' : '');
    const eps = App.data.project.podcasts || [];
    const people = App.data.project.witnesses || [];
    // "speaker" có thể là tên một nhân vật trong video (lấy ảnh + giới thiệu từ mục witnesses) hoặc một object riêng
    const findSpeaker = s => (typeof s === 'string' ? (people.find(w => w.name === s) || { name: s }) : (s || {}));
    // tập podcast trên Google Drive: phát ngay trong trang (file phải để "Bất kỳ ai có đường liên kết")
    const player = (url, title) => {
      const id = driveId(url);
      if (!id) return App.panel.podcastPlayer(url, title);
      const e = encodeURIComponent(id);
      return `<div class="drive-frame"><iframe src="https://drive.google.com/file/d/${e}/preview" title="${U.esc(title)}" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe></div>
        <a class="btn-mini" href="https://drive.google.com/file/d/${e}/view" target="_blank" rel="noopener">${App.icons.ui('external')} ${t('openDrive')}</a>`;
    };
    body.innerHTML = `<p class="page__intro">${t('podcastIntro')}</p>` + eps.map((ep, i) => {
      const sp = findSpeaker(ep.speaker);
      const photo = U.isReal(sp.photo)
        ? `<figure><img src="${U.esc(sp.photo)}" alt="${U.esc(sp.name)}" loading="lazy">${U.isReal(sp.photoSource) ? `<figcaption class="credit">${t('sourceLabel')}: ${U.esc(sp.photoSource)}</figcaption>` : ''}</figure>`
        : `<div class="witness__ph" aria-hidden="true">${App.icons.ui('headphones')}</div>`;
      const speaker = U.hasText(sp.name) ? `
        <div class="ep__speaker">${photo}
          <div><span class="ep__label">${t('speaker')}</span><br><b class="${ph(sp.name)}">${U.esc(sp.name)}</b>
            ${U.hasText(U.tx(sp.bio)) ? `<p class="${ph(U.tx(sp.bio))}">${U.esc(U.tx(sp.bio))}</p>` : ''}</div>
        </div>` : '';
      return `
        <section class="paper-card ep">
          <h2 class="ep__title ${ph(U.tx(ep.title))}">${U.esc(U.tx(ep.title))}</h2>
          ${U.hasText(U.tx(ep.description)) ? `<p>${U.esc(U.tx(ep.description))}</p>` : ''}
          ${speaker}
          ${U.isReal(ep.url) ? player(ep.url, U.tx(ep.title)) : `<span class="muted">${t('updating')}</span>`}
        </section>`;
    }).join('');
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
    // "Góc tri ân" đã gộp vào "Nhắn gửi các bác": link #/tri-an cũ vẫn mở trang Nhắn gửi
    'tri-an': { title: 'messageTitle', render: message },
    'nhan-gui': { title: 'messageTitle', render: message },
    'podcast': { title: 'podcastTitle', render: podcastPage },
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
    // vẽ icon cho hai nút nhanh trên màn hình chính
    U.$$('.quick [data-icon]').forEach(s => { s.innerHTML = App.icons.ui(s.dataset.icon); });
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
