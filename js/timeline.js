/* =========================================================
   timeline.js – Dòng thời gian "60 ngày đêm" (19/12/1946 – 17/2/1947).
   Thanh trượt tính theo phút kể từ mốc bắt đầu. Kéo tới đâu thì
   các ghim có ngày bắt đầu ≤ thời điểm đó hiện ra kèm hiệu ứng dấu đóng.
   Ghim không có ngày (ví dụ tượng đài tưởng niệm) luôn hiện.
   Các mốc chính lấy từ meta.timeline.milestones trong JSON.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const STEP_MIN = 360;       // khi phát tự động: mỗi nhịp tiến 6 giờ
  const TICK_MS = 90;         // mỗi nhịp cách nhau 90 ms (≈ 22 giây cho cả 60 ngày)
  const MILESTONE_PAUSE = 1300;

  const T = {};
  let root, range, label, caption, playBtn;
  let start, end, totalMin, milestones = [];
  let playing = false, timer = null;

  const toDate = min => new Date(start.getTime() + min * 60000);
  const toMin = d => Math.round((d.getTime() - start.getTime()) / 60000);

  function render() {
    root.innerHTML = `
      <div class="tl__row">
        <button class="tl__play btn-round" type="button" aria-label="${t('tlPlay')}">${App.icons.ui('play')}</button>
        <div class="tl__track">
          <div class="tl__ticks">${milestones.map((m, i) => `<button type="button" class="tl__tick" style="left:${m.pct}%" data-i="${i}" title="${U.esc(U.tx(m.label))}" aria-label="${U.esc(U.tx(m.label))}"></button>`).join('')}</div>
          <input class="tl__range" type="range" min="0" max="${totalMin}" step="1" value="${totalMin}" aria-label="${t('tlSlider')}">
          <div class="tl__ends"><span>${U.fmtDate(start)}</span><span>${U.fmtDate(end)}</span></div>
        </div>
      </div>
      <div class="tl__info">
        <span class="tl__title">${t('tlTitle')}</span>
        <span class="tl__date typewriter"></span>
        <span class="tl__caption"></span>
      </div>`;
    range = U.$('.tl__range', root);
    label = U.$('.tl__date', root);
    caption = U.$('.tl__caption', root);
    playBtn = U.$('.tl__play', root);
    range.addEventListener('input', () => { stop(); update(true); });
    playBtn.addEventListener('click', () => (playing ? stop() : play()));
    U.$$('.tl__tick', root).forEach(b => b.addEventListener('click', () => {
      stop();
      range.value = milestones[+b.dataset.i].min;
      update(true);
    }));
  }

  /* Cập nhật nhãn ngày, chú thích mốc và lọc ghim trên bản đồ */
  function update(animate) {
    const min = +range.value;
    const d = toDate(min);
    const atEnd = min >= totalMin;
    range.style.setProperty('--fill', (min / totalMin * 100) + '%');
    label.textContent = atEnd ? t('tlAll') : U.fmtDate(d, true);
    // mốc gần nhất đã qua
    let last = null;
    milestones.forEach((m, i) => {
      const passed = m.min <= min;
      if (passed) last = m;
      const tick = U.$$('.tl__tick', root)[i];
      if (tick) tick.classList.toggle('is-passed', passed);
    });
    caption.textContent = last ? U.tx(last.label) : '';
    App.map.setTime(atEnd ? null : d, animate);
  }

  function play() {
    if (+range.value >= totalMin) range.value = 0;
    playing = true;
    playBtn.innerHTML = App.icons.ui('pause');
    playBtn.setAttribute('aria-label', t('tlPause'));
    root.classList.add('is-playing');
    step();
  }

  function step() {
    if (!playing) return;
    const prev = +range.value;
    let next = Math.min(totalMin, prev + STEP_MIN);
    // dừng đúng tại mốc chính nếu nhịp này đi ngang qua nó
    const hit = milestones.find(m => m.min > prev && m.min <= next);
    if (hit) next = hit.min;
    range.value = next;
    update(true);
    if (next >= totalMin) return stop();
    if (hit) {
      const tick = U.$$('.tl__tick', root)[milestones.indexOf(hit)];
      if (tick) { tick.classList.remove('is-pulse'); void tick.offsetWidth; tick.classList.add('is-pulse'); }
    }
    timer = setTimeout(step, hit ? MILESTONE_PAUSE : TICK_MS);
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
    if (!playBtn) return;
    playBtn.innerHTML = App.icons.ui('play');
    playBtn.setAttribute('aria-label', t('tlPlay'));
    root.classList.remove('is-playing');
  }

  T.init = function () {
    root = U.$('#timeline');
    const cfg = App.data.meta.timeline || {};
    start = U.parseDate(cfg.start) || new Date(1946, 11, 19, 0, 0);
    end = U.parseDate(cfg.end) || new Date(1947, 1, 17, 23, 59);
    totalMin = toMin(end);
    milestones = (cfg.milestones || []).map(m => {
      const d = U.parseDate(m.at);
      if (!d) return null;
      const min = Math.max(0, Math.min(totalMin, toMin(d)));
      return { min, pct: min / totalMin * 100, label: m.label };
    }).filter(Boolean).sort((a, b) => a.min - b.min);
    render();
    update(false);
    document.addEventListener('app:lang', () => {
      const v = range.value; const was = playing; stop(); render(); range.value = v; update(false); if (was) play();
    });
  };

  T.stop = stop;
  App.timeline = T;
})(window.App);
