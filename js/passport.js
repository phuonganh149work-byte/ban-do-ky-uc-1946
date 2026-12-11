/* =========================================================
   passport.js – "Sổ hộ chiếu ký ức".
   - Mỗi địa điểm có 1 câu hỏi nhanh (trường quiz). Trả lời đúng → nhận dấu.
   - Đủ dấu của 3 điểm Hành trình chính → nhập tên, tải Giấy chứng nhận PNG.
   - Đủ tất cả các dấu → mở khóa danh hiệu "Người giữ lửa Thủ đô".
   - Tiến độ lưu trong localStorage (bọc try/catch trong U.store).
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const KEY = 'bdky1946.passport.v1';
  const PP = {};
  let state = { stamps: {}, name: '' };

  function save() {
    if (!U.store.set(KEY, state)) U.toast(t('storageWarn'), 4000);
  }

  /* Địa điểm nào có câu hỏi hợp lệ thì mới tính vào sổ */
  const hasQuiz = loc => !!(loc.quiz && U.hasText(U.tx(loc.quiz.question)) &&
    Array.isArray(loc.quiz.options) && loc.quiz.options.length >= 2);
  PP.eligible = () => App.locations.filter(hasQuiz);
  PP.has = id => !!state.stamps[id];
  PP.count = () => PP.eligible().filter(l => PP.has(l.id)).length;
  PP.featuredDone = () => App.featured.length > 0 && App.featured.every(l => PP.has(l.id));
  PP.allDone = () => PP.eligible().length > 0 && PP.eligible().every(l => PP.has(l.id));

  function updateBadge() {
    const b = U.$('#passport-count');
    if (b) b.textContent = `${PP.count()}/${PP.eligible().length}`;
  }

  function award(loc) {
    const hadFeatured = PP.featuredDone(), hadAll = PP.allDone();
    state.stamps[loc.id] = Date.now();
    save();
    updateBadge();
    document.dispatchEvent(new CustomEvent('app:stamps'));
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    if (!hadAll && PP.allDone()) setTimeout(() => U.toast('★ ' + t('keeperTitle') + ' – ' + t('keeperUnlocked'), 5000), 900);
    else if (!hadFeatured && PP.featuredDone()) setTimeout(() => U.toast('★ ' + t('certTitle') + '!', 4000), 900);
  }

  /* Ô câu hỏi trong tab Câu chuyện */
  PP.renderQuiz = function (loc, box) {
    if (!box || !hasQuiz(loc)) return;
    const q = loc.quiz;
    if (PP.has(loc.id)) {
      box.innerHTML = `<div class="quiz is-done">
        <div class="quiz__stamp">${App.icons.stampSVG(loc, true)}</div>
        <p class="quiz__msg"><b>${t('stamped')}</b> · <a href="#/ho-chieu">${t('passportTitle')}</a></p></div>`;
      return;
    }
    box.innerHTML = `<div class="quiz">
      <h3 class="quiz__title">${t('quizTitle')}</h3>
      <p class="quiz__q">${U.esc(U.tx(q.question))}</p>
      <div class="quiz__opts">${q.options.map((o, i) => `<button type="button" class="quiz__opt" data-i="${i}"><span class="quiz__letter">${'ABCDEF'[i] || i + 1}</span>${U.esc(U.tx(o))}</button>`).join('')}</div>
      <p class="quiz__msg" aria-live="polite"></p>
    </div>`;
    const msg = U.$('.quiz__msg', box);
    U.$$('.quiz__opt', box).forEach(b => b.addEventListener('click', () => {
      const right = +b.dataset.i === +q.answer;
      if (right) {
        b.classList.add('is-right');
        award(loc);
        msg.textContent = t('quizRight');
        // hiệu ứng đóng dấu rồi vẽ lại ô thành trạng thái "đã đóng dấu"
        const stamp = document.createElement('div');
        stamp.className = 'quiz__stamp quiz__stamp--drop';
        stamp.innerHTML = App.icons.stampSVG(loc, true);
        U.$('.quiz', box).appendChild(stamp);
        setTimeout(() => PP.renderQuiz(loc, box), 1800);
      } else {
        b.classList.remove('is-wrong'); void b.offsetWidth; b.classList.add('is-wrong');
        msg.textContent = t('quizWrong');
      }
    }));
  };

  /* Trang Sổ hộ chiếu (#/ho-chieu) */
  PP.renderPage = function (body) {
    const all = PP.eligible();
    const featured = App.featured.filter(hasQuiz);
    const others = all.filter(l => !l.featured);
    const slot = l => `<li><button type="button" class="stamp-slot ${PP.has(l.id) ? 'is-collected' : ''}" data-id="${U.esc(l.id)}">
        ${App.icons.stampSVG(l, PP.has(l.id))}
        <span class="stamp-slot__name">${l.featured ? `<b>${U.esc(l.journeyOrder)}.</b> ` : ''}${U.esc(U.tx(l.shortName) || U.tx(l.name))}</span>
      </button></li>`;

    body.innerHTML = `
      <p class="page__intro">${t('passportIntro')}</p>
      <p class="passport__count"><span class="typewriter">${t('stampsCount', PP.count(), all.length)}</span></p>

      <h2 class="sub">${t('featuredStamps')}</h2>
      <ul class="stamp-grid stamp-grid--featured">${featured.map(slot).join('')}</ul>

      <section class="cert-box ${PP.featuredDone() ? '' : 'is-locked'}">
        <h2 class="sub">${t('certTitle')}</h2>
        ${PP.featuredDone() ? `
          <label class="field"><span>${t('certName')}</span>
            <input type="text" id="cert-name" maxlength="40" autocomplete="name" value="${U.esc(state.name || '')}"></label>
          <button type="button" class="btn-stamp btn-stamp--red" id="cert-btn">${t('certDownload')}</button>
          <canvas id="cert-preview" class="cert-preview" aria-hidden="true"></canvas>`
        : `<p class="locked">🔒 ${t('certLocked')}</p>`}
      </section>

      <section class="keeper ${PP.allDone() ? 'is-unlocked' : ''}">
        <div class="keeper__medal" aria-hidden="true"><svg viewBox="0 0 24 24">${App.icons.glyph('flame', PP.allDone() ? '#e0b23a' : '#b9a983')}</svg></div>
        <div><h2 class="sub">${t('keeperTitle')}</h2>
        <p>${PP.allDone() ? t('keeperUnlocked') : t('keeperLocked')}</p></div>
      </section>

      <h2 class="sub">${t('otherStamps')}</h2>
      <ul class="stamp-grid">${others.map(slot).join('')}</ul>

      <p class="passport__reset"><button type="button" class="link-btn" id="pp-reset">${t('resetPassport')}</button></p>`;

    U.$$('.stamp-slot', body).forEach(b => b.addEventListener('click', () => {
      location.hash = '#/dd/' + encodeURIComponent(b.dataset.id);
    }));
    U.$('#pp-reset', body).addEventListener('click', () => {
      if (!window.confirm(t('resetConfirm'))) return;
      state = { stamps: {}, name: '' };
      save(); updateBadge();
      document.dispatchEvent(new CustomEvent('app:stamps'));
      PP.renderPage(body);
    });
    const btn = U.$('#cert-btn', body);
    if (btn) {
      const input = U.$('#cert-name', body);
      const preview = U.$('#cert-preview', body);
      const draw = () => App.certificate.draw(preview, input.value.trim() || '…', PP.allDone());
      input.addEventListener('input', () => { state.name = input.value.trim(); save(); draw(); });
      draw();
      btn.addEventListener('click', () => {
        const name = input.value.trim();
        if (!name) { U.toast(t('certNeedName')); input.focus(); return; }
        App.certificate.download(name, PP.allDone()).then(() => U.toast(t('certDone')));
      });
    }
  };

  PP.init = function () {
    const saved = U.store.get(KEY, null);
    if (saved && typeof saved === 'object' && saved.stamps) state = { stamps: saved.stamps || {}, name: saved.name || '' };
    updateBadge();
  };

  App.passport = PP;
})(window.App);
