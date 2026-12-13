/* =========================================================
   audio.js – Âm thanh nền. MẶC ĐỊNH TẮT.
   Đường dẫn file đặt ở meta.backgroundAudio trong locations.json,
   ví dụ "assets/audio/nen.mp3". Chỉ dùng nhạc nhóm có quyền sử dụng.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;
  const t = (...a) => App.t(...a);

  const A = {};
  let player = null, on = false, btn;

  function paint() {
    btn.innerHTML = App.icons.ui(on ? 'soundOn' : 'soundOff');
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-on', on);
  }

  A.toggle = function () {
    const src = App.data.meta.backgroundAudio;
    if (!U.isReal(src)) { U.toast(t('soundMissing')); return; }
    if (!player) {
      player = new Audio(src);
      player.loop = true;
      player.volume = .35;
      player.preload = 'none';
    }
    on = !on;
    if (on) {
      player.play().catch(() => { on = false; paint(); U.toast(t('soundMissing')); });
      // ghi nguồn nhạc nền (giấy phép CC BY 4.0 yêu cầu ghi tên tác giả)
      const credit = App.data.meta.backgroundAudioCredit;
      U.toast(t('soundOn') + (U.isReal(credit) ? ' ♪ ' + credit : ''));
    } else {
      player.pause();
      U.toast(t('soundOff'));
    }
    paint();
  };

  A.init = function () {
    btn = U.$('#btn-sound');
    btn.addEventListener('click', A.toggle);
    paint();
  };

  App.audio = A;
})(window.App);
