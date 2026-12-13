/* =========================================================
   i18n.js – Chữ trên giao diện (nút bấm, nhãn) bằng 2 ngôn ngữ.
   Nội dung lịch sử KHÔNG nằm ở đây mà nằm trong data/locations.json.
   Muốn sửa chữ trên nút: sửa trong bảng STR bên dưới.
   ========================================================= */
(function (App) {
  'use strict';
  const U = App.U;

  const STR = {
    vi: {
      brandTitle: 'Bản đồ số 1946',
      brandSub: 'Hành trình Ký ức',
      sound: 'Bật/tắt âm thanh nền',
      menu: 'Mở menu',
      close: 'Đóng',
      navMap: 'Bản đồ',
      navTour: 'Gợi ý tour',
      navPassport: 'Sổ hộ chiếu ký ức',
      navThanks: 'Góc tri ân',
      navAbout: 'Về đội thi',
      navSources: 'Nguồn tư liệu',
      navIntro: 'Xem lại màn mở đầu',
      catalog: 'Mục lục',
      catalogTitle: 'Mục lục hồ sơ',
      legend: 'Chú giải lớp – chạm để bật/tắt',
      search: 'Tìm địa điểm',
      searchPh: 'Tìm địa điểm, ví dụ: ho guom…',
      noResult: 'Không tìm thấy hồ sơ nào.',
      noCoords: 'chưa có tọa độ',
      noCoordsToast: 'Địa điểm này chưa có tọa độ trên bản đồ.',
      missingCoords: n => `${n} địa điểm chưa có tọa độ nên chưa cắm ghim trên bản đồ.`,
      journey: 'Hành trình chính',
      tour: 'Tour',
      passport: 'Hộ chiếu',
      // Bảng hồ sơ
      tabStory: 'Câu chuyện',
      tabMedia: 'Ảnh & Video',
      tabVr: 'VR 360',
      tabPodcast: 'Podcast',
      tabThenNow: 'Xưa & Nay',
      tabVisit: 'Tham quan',
      prev: 'Trước',
      next: 'Tiếp theo',
      dossier: 'Hồ sơ số',
      featuredStop: n => `Điểm ${n} – Hành trình chính`,
      sourceLabel: 'Nguồn',
      aiLabel: 'Hình ảnh minh họa tái hiện bằng AI',
      refs: 'Nguồn tham khảo',
      playVideo: 'Xem video',
      openPodcast: 'Nghe podcast',
      then: 'Xưa',
      now: 'Nay',
      compareHint: 'Kéo thanh trượt để so sánh',
      address: 'Địa chỉ hiện nay',
      hours: 'Giờ mở cửa',
      directions: 'Chỉ đường',
      share: 'Chia sẻ hồ sơ',
      copied: 'Đã chép đường link hồ sơ.',
      vrLoading: 'Đang tải ảnh 360…',
      vrError: 'Không tải được ảnh 360. Hãy kiểm tra đường dẫn ảnh.',
      vrHint: 'Kéo để nhìn xung quanh',
      sheetHandle: 'Kéo để mở rộng hoặc thu nhỏ',
      // Câu hỏi
      quizTitle: 'Câu hỏi nhanh – nhận dấu hộ chiếu',
      quizRight: 'Chính xác! Bạn nhận được một con dấu.',
      quizWrong: 'Chưa đúng, thử lại nhé.',
      stamped: 'Đã đóng dấu',
      // Màn mở đầu
      introKicker: 'Kỷ niệm 80 năm Toàn quốc kháng chiến',
      introStart: 'Bắt đầu hành trình',
      introSkip: 'Bỏ qua',
      introSoundNote: 'Có tiếng tích tắc của đồng hồ',
      introPlace: 'Hà Nội, 19 tháng 12 năm 1946',
      introTime: '20 giờ 03 phút',
      // Hành trình
      journeyTitle: 'Hành trình chính',
      pause: 'Tạm dừng',
      resume: 'Tiếp tục',
      exit: 'Thoát',
      skipStep: 'Điểm tiếp',
      openDossier: 'Xem hồ sơ',
      journeyDone: 'Bạn đã đi hết Hành trình chính. Trả lời câu hỏi ở mỗi điểm để nhận đủ 3 con dấu!',
      openPassport: 'Mở sổ hộ chiếu',
      // Dòng thời gian
      tlTitle: '60 ngày đêm',
      tlPlay: 'Phát dòng thời gian',
      tlPause: 'Dừng dòng thời gian',
      tlAll: 'Toàn bộ 60 ngày đêm',
      tlSlider: 'Chọn ngày trên dòng thời gian',
      // Hộ chiếu
      passportTitle: 'Sổ hộ chiếu ký ức',
      passportIntro: 'Mỗi địa điểm có một câu hỏi nhanh. Trả lời đúng để nhận con dấu. Đủ 3 dấu của Hành trình chính sẽ nhận Giấy chứng nhận “Người tiếp lửa”; đủ tất cả các dấu sẽ mở khóa danh hiệu “Người giữ lửa Thủ đô”.',
      stampsCount: (a, b) => `${a}/${b} con dấu`,
      featuredStamps: 'Dấu Hành trình chính',
      otherStamps: 'Các địa chỉ đỏ khác',
      certTitle: 'Giấy chứng nhận Người tiếp lửa',
      certLocked: 'Cần đủ 3 dấu Hành trình chính để nhận giấy chứng nhận.',
      certName: 'Họ và tên của bạn',
      certDownload: 'Tải giấy chứng nhận (PNG)',
      certNeedName: 'Hãy nhập tên của bạn.',
      certDone: 'Đã tạo giấy chứng nhận!',
      keeperTitle: 'Người giữ lửa Thủ đô',
      keeperLocked: 'Thu thập đủ tất cả các dấu để mở khóa danh hiệu này.',
      keeperUnlocked: 'Bạn đã thu thập đủ tất cả các dấu. Danh hiệu đã được mở khóa!',
      resetPassport: 'Xóa tiến độ',
      resetConfirm: 'Xóa toàn bộ con dấu đã thu thập?',
      storageWarn: 'Trình duyệt không cho lưu tiến độ (có thể do chế độ ẩn danh).',
      // Tour
      tourTitle: 'Gợi ý tour',
      tourIntro: 'Hai lộ trình gợi ý để đến tận nơi. Nút “Chỉ đường” mở Google Maps cho từng điểm.',
      showRoute: 'Xem tuyến trên bản đồ',
      hideRoute: 'Tắt tuyến',
      routeNeedsCoords: 'Tuyến sẽ hiện khi nhóm điền đủ tọa độ cho các điểm.',
      // Trang khác
      aboutTitle: 'Về đội thi',
      entryOf: 'Bài dự thi của',
      team: 'Nhóm thực hiện',
      witnesses: 'Nhân vật trong video',
      contestVideo: 'Video dự thi',
      podcasts: 'Ba tập podcast',
      openDrive: 'Mở video trên Google Drive',
      videoIntro: 'Giới thiệu video',
      // Màn hình chính: nút Nhắn gửi và Podcast
      navMessage: 'Nhắn gửi các bác',
      navPodcast: 'Podcast',
      fabMessage: 'Nhắn gửi',
      fabPodcast: 'Podcast',
      messageTitle: 'Nhắn gửi các bác cựu chiến binh',
      podcastTitle: 'Podcast – 3 tập',
      podcastIntro: 'Ba tập podcast trò chuyện cùng các diễn giả về ký ức Toàn quốc kháng chiến.',
      speaker: 'Diễn giả',
      seePodcasts: 'Nghe 3 tập podcast',
      watch: 'Xem',
      listen: 'Nghe',
      updating: 'Đang cập nhật',
      sourcesTitle: 'Nguồn tư liệu',
      sourcesIntro: 'Tổng hợp các nguồn tham khảo của từng địa điểm và của toàn dự án.',
      general: 'Nguồn chung',
      thanksTitle: 'Góc tri ân',
      thanksIntro: 'Gửi lời tri ân tới các thế hệ đã “quyết tử để Tổ quốc quyết sinh”.',
      padletTitle: 'Gửi lời nhắn tới các bác cựu chiến binh',
      padletIntro: 'Viết đôi dòng cảm ơn, hỏi thăm các bác trên bảng Padlet chung. Nhóm sẽ đọc và chuyển lời nhắn tới các bác.',
      padletScan: 'Quét mã QR bằng camera điện thoại để mở bảng Padlet.',
      padletOpen: 'Mở bảng Padlet',
      padletQrAlt: 'Mã QR mở bảng Padlet gửi lời nhắn tới các bác cựu chiến binh',
      formMissing: 'Biểu mẫu tri ân đang được chuẩn bị.',
      openForm: 'Mở biểu mẫu trong tab mới',
      // Âm thanh
      soundOn: 'Đã bật âm thanh nền',
      soundOff: 'Đã tắt âm thanh nền',
      soundMissing: 'Chưa có file âm thanh nền.',
      // Lỗi
      fileProtocolTitle: 'Cần mở trang qua máy chủ',
      fileProtocolBody: 'Trình duyệt không cho đọc file dữ liệu khi mở trực tiếp index.html. Hãy mở bằng tiện ích Live Server của VS Code, hoặc xem trang đã đưa lên GitHub Pages. Chi tiết trong HUONG_DAN.md.',
      dataErrorTitle: 'Không đọc được dữ liệu',
      dataErrorBody: 'File data/locations.json có lỗi cú pháp. Chi tiết lỗi:'
    },
    en: {
      brandTitle: 'Digital Map 1946',
      brandSub: 'Memory Journey',
      sound: 'Toggle background sound',
      menu: 'Open menu',
      close: 'Close',
      navMap: 'Map',
      navTour: 'Suggested tours',
      navPassport: 'Memory passport',
      navThanks: 'Tribute corner',
      navAbout: 'About the team',
      navSources: 'Sources',
      navIntro: 'Replay the opening',
      catalog: 'Index',
      catalogTitle: 'Index of dossiers',
      legend: 'Layers – tap to show/hide',
      search: 'Search places',
      searchPh: 'Search places…',
      noResult: 'No dossier found.',
      noCoords: 'no coordinates yet',
      noCoordsToast: 'This place has no map coordinates yet.',
      missingCoords: n => `${n} places have no coordinates yet, so they are not pinned on the map.`,
      journey: 'Main journey',
      tour: 'Tours',
      passport: 'Passport',
      tabStory: 'Story',
      tabMedia: 'Photos & Video',
      tabVr: 'VR 360',
      tabPodcast: 'Podcast',
      tabThenNow: 'Then & Now',
      tabVisit: 'Visit',
      prev: 'Previous',
      next: 'Next',
      dossier: 'Dossier no.',
      featuredStop: n => `Stop ${n} – Main journey`,
      sourceLabel: 'Source',
      aiLabel: 'AI-generated illustrative reconstruction',
      refs: 'References',
      playVideo: 'Watch video',
      openPodcast: 'Listen to the podcast',
      then: 'Then',
      now: 'Now',
      compareHint: 'Drag the slider to compare',
      address: 'Current address',
      hours: 'Opening hours',
      directions: 'Directions',
      share: 'Share this dossier',
      copied: 'Dossier link copied.',
      vrLoading: 'Loading 360° image…',
      vrError: 'Could not load the 360° image. Please check the image path.',
      vrHint: 'Drag to look around',
      sheetHandle: 'Drag to expand or collapse',
      quizTitle: 'Quick question – earn a passport stamp',
      quizRight: 'Correct! You earned a stamp.',
      quizWrong: 'Not quite, try again.',
      stamped: 'Stamped',
      introKicker: '80 years of the National Resistance',
      introStart: 'Begin the journey',
      introSkip: 'Skip',
      introSoundNote: 'With a ticking clock sound',
      introPlace: 'Hanoi, 19 December 1946',
      introTime: '8:03 pm',
      journeyTitle: 'Main journey',
      pause: 'Pause',
      resume: 'Resume',
      exit: 'Exit',
      skipStep: 'Next stop',
      openDossier: 'Open dossier',
      journeyDone: 'You have completed the main journey. Answer the question at each stop to collect all 3 stamps!',
      openPassport: 'Open passport',
      tlTitle: '60 days and nights',
      tlPlay: 'Play the timeline',
      tlPause: 'Pause the timeline',
      tlAll: 'All 60 days and nights',
      tlSlider: 'Pick a date on the timeline',
      passportTitle: 'Memory passport',
      passportIntro: 'Each place has a quick question. Answer correctly to earn a stamp. Collect the 3 main-journey stamps for a “Torch Bearer” certificate; collect every stamp to unlock the title “Keeper of the Capital’s Flame”.',
      stampsCount: (a, b) => `${a}/${b} stamps`,
      featuredStamps: 'Main journey stamps',
      otherStamps: 'Other red addresses',
      certTitle: 'Torch Bearer certificate',
      certLocked: 'Collect the 3 main-journey stamps to get your certificate.',
      certName: 'Your full name',
      certDownload: 'Download certificate (PNG)',
      certNeedName: 'Please enter your name.',
      certDone: 'Certificate created!',
      keeperTitle: 'Keeper of the Capital’s Flame',
      keeperLocked: 'Collect every stamp to unlock this title.',
      keeperUnlocked: 'You have collected every stamp. Title unlocked!',
      resetPassport: 'Reset progress',
      resetConfirm: 'Delete all collected stamps?',
      storageWarn: 'Your browser does not allow saving progress (maybe private mode).',
      tourTitle: 'Suggested tours',
      tourIntro: 'Two suggested routes to visit in person. “Directions” opens Google Maps for each stop.',
      showRoute: 'Show route on map',
      hideRoute: 'Hide route',
      routeNeedsCoords: 'The route will appear once coordinates are filled in.',
      aboutTitle: 'About the team',
      entryOf: 'Contest entry by the',
      team: 'Our team',
      witnesses: 'People in the video',
      contestVideo: 'Contest video',
      podcasts: 'Three podcast episodes',
      openDrive: 'Open the video on Google Drive',
      videoIntro: 'About the video',
      navMessage: 'Messages to the veterans',
      navPodcast: 'Podcast',
      fabMessage: 'Messages',
      fabPodcast: 'Podcast',
      messageTitle: 'Messages to the veterans',
      podcastTitle: 'Podcast – 3 episodes',
      podcastIntro: 'Three podcast episodes talking with our speakers about memories of the National Resistance.',
      speaker: 'Speaker',
      seePodcasts: 'Listen to the 3 episodes',
      watch: 'Watch',
      listen: 'Listen',
      updating: 'Coming soon',
      sourcesTitle: 'Sources',
      sourcesIntro: 'All references, by place and for the whole project.',
      general: 'General sources',
      thanksTitle: 'Tribute corner',
      thanksIntro: 'Send your gratitude to the generations who were “determined to die so the Fatherland may live”.',
      padletTitle: 'Send a message to the veterans',
      padletIntro: 'Write a few words of thanks to the veterans on our shared Padlet board. The team will read them and pass them on.',
      padletScan: 'Scan the QR code with your phone camera to open the Padlet board.',
      padletOpen: 'Open the Padlet board',
      padletQrAlt: 'QR code opening the Padlet board for messages to the veterans',
      formMissing: 'The tribute form is being prepared.',
      openForm: 'Open the form in a new tab',
      soundOn: 'Background sound on',
      soundOff: 'Background sound off',
      soundMissing: 'No background audio file yet.',
      fileProtocolTitle: 'Please open through a web server',
      fileProtocolBody: 'Browsers block reading the data file when index.html is opened directly. Use VS Code Live Server, or view the published GitHub Pages site. See HUONG_DAN.md.',
      dataErrorTitle: 'Could not read data',
      dataErrorBody: 'data/locations.json has a syntax error. Details:'
    }
  };

  const i18n = {};

  /* Lấy chữ giao diện theo khóa. Nếu là hàm (chữ có số) thì truyền tham số. */
  i18n.t = function (key, ...args) {
    const table = STR[App.lang] || STR.vi;
    let v = table[key];
    if (v === undefined) v = STR.vi[key];
    if (v === undefined) return key;
    return typeof v === 'function' ? v(...args) : v;
  };

  /* Cập nhật các phần tử có thuộc tính data-i18n trong HTML tĩnh */
  i18n.apply = function () {
    document.documentElement.lang = App.lang;
    U.$$('[data-i18n]').forEach(el => { el.textContent = i18n.t(el.dataset.i18n); });
    U.$$('[data-i18n-aria]').forEach(el => {
      el.setAttribute('aria-label', i18n.t(el.dataset.i18nAria));
      el.title = i18n.t(el.dataset.i18nAria);
    });
    U.$$('[data-i18n-placeholder]').forEach(el => { el.placeholder = i18n.t(el.dataset.i18nPlaceholder); });
    document.body.classList.toggle('lang-is-en', App.lang === 'en');
  };

  /* Đổi ngôn ngữ, lưu lại lựa chọn và báo cho các module vẽ lại */
  i18n.setLang = function (lang) {
    App.lang = lang === 'en' ? 'en' : 'vi';
    U.store.set('bdky1946.lang', App.lang);
    i18n.apply();
    if (App.data) document.title = U.tx(App.data.meta.title);
    document.dispatchEvent(new CustomEvent('app:lang'));
  };

  i18n.init = function () {
    App.lang = U.store.get('bdky1946.lang', 'vi') === 'en' ? 'en' : 'vi';
    i18n.apply();
  };

  App.i18n = i18n;
  App.t = i18n.t;
})(window.App);
