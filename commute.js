/* ═════════════════════════════════════════════════════════════
   MalPop Korean — 🚇 Commute 10 · Offline pack · Story card  (2027-01-02 · server cost ₩0)
   · ① 10-minute hands-free commute playlist — existing B2 / sample / core MP3 lines (20 per theme,
        Survival · Real-Life 600), per line: Korean 1.0x → pause to say it → Korean 0.8x → next.
        Media Session API (lock-screen play / pause / prev / next) + a 10-minute countdown timer
        + a cream / deep-navy mini player.
   · ② Offline pack — Cache API 'malpop-ko-offline-v1' stores ONLY audio files (no Service Worker,
        nothing touches the app's own cache-busting). Cached clips play back as blob URLs, so they
        work with no signal. Saved packs are listed with size and a Remove button.
   · ③ Story card — a clean share icon on every card renders a 1080 × 1920 canvas (Korean line +
        phonetic + meaning + ko.malpop.com · by ONVIA) locally → Save image / Share (Web Share API).
   Daily allowance (localStorage malpop_ko_commute_daily_v1): 600 seconds of listening a day,
   unlimited with MalPop Pro. Nothing is sent anywhere.
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var CACHE_NAME = 'malpop-ko-offline-v1';
  var LS_META = 'malpop_ko_offline_meta_v1';
  var LS_DAILY = 'malpop_ko_commute_daily_v1';
  var LS_THEME = 'malpop_ko_commute_theme_v1';
  var LS_BM = 'malpop_kr_bookmarks_v1';
  var SESSION_SEC = 600;
  var GAP_MS = 2600;   /* follow-along pause after 1.0x */
  var NEXT_MS = 900;   /* breath before the next line */
  var STORY_FILE = 'malpop-korean-story.png';

  var CM_FONT = "'Noto Sans KR','Noto Sans CJK KR','Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
  var SHARE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M8 7.5 12 3.5l4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';

  /* ───────── Theme definitions (20 lines each · every clip already exists on B2 / sample / core) ───────── */
  var THEMES = [
    { id: 'airport', icon: '✈️', kind: 'survival', picks: [['airport', 5], ['travel', 4], ['hotel', 4], ['emergency', 4], ['hospital', 3]] },
    { id: 'cafe', icon: '☕', kind: 'survival', picks: [['cafe', 8], ['store', 6], ['shopping', 6]] },
    { id: 'daily', icon: '🏠', kind: 'reallife', picks: [['home', 4], ['bank', 4], ['order', 3], ['call', 3], ['repair', 3], ['neighbor', 3]] },
    { id: 'fav', icon: '🔖', kind: 'fav' }
  ];
  var FAV_SRC = {
    rl: { file: 'data-real-life-600.js', g: 'MALPOP_KR_REALLIFE' },
    biz: { file: 'data-business-200.js', g: 'MALPOP_KR_BUSINESS' },
    hum: { file: 'data-humor-300.js', g: 'MALPOP_KR_HUMOR' },
    lit: { file: 'data-literal-200.js', g: 'MALPOP_KR_LITERAL' },
    love: { file: 'data-love-200.js', g: 'MALPOP_KR_LOVE' },
    conn: { file: 'data-connectors-100.js', g: 'MALPOP_KR_CONNECTORS' }
  };

  /* ───────── 10 learner languages ───────── */
  var L10N = {
    en: {
      entryTitle: 'Commute 10', entrySub: '10-minute audio · offline pack · story card',
      sheetTitle: 'Commute 10', sheetSub: 'Twenty lines in a loop for ten minutes — hear each line at 1.0x, say it aloud in the pause, then again at 0.8x.',
      play: 'Play 10 min', linesWord: 'lines', save: 'Save offline', saving: 'Saving {n} / {m}', saveDone: 'Saved · {n} clips · {size}', remove: 'Remove',
      removeDone: 'Offline pack removed', saveFail: 'Some clips could not be saved. Check your connection.',
      offUnsupported: 'Offline saving is not available in this browser.',
      offNote: 'Audio is kept on this device only — it plays with no signal. Nothing is uploaded.',
      favEmpty: 'No bookmarked lines yet. Tap a bookmark on any card, then come back.',
      playerKicker: 'Commute 10', share: 'Share', shareAria: 'Share this line as a story card',
      shareTitle: 'Story card', shareSub: '1080 × 1920 — save the image and post it to your story.',
      saveImg: 'Save image', shareImg: 'Share', imgSaved: 'Image saved', shared: 'Shared',
      shareErr: 'Could not create the image.', shareFallback: 'Image saved — share it from your gallery.',
      pause: 'Pause', resume: 'Play', next: 'Next', prev: 'Prev',
      phaseListen: 'Listen · 1.0x', phaseGap: 'Your turn · say it', phaseSlow: 'Slow · 0.8x', phasePaused: 'Paused',
      done: 'Ten minutes complete', doneToast: 'Commute 10 · ten minutes complete', limitShort: 'Today’s ten minutes are done',
      limitToast: 'Today’s ten minutes are done. Go unlimited with MalPop Pro.',
      gatePro: 'Commute 10 is unlimited with MalPop Pro. Your ten minutes today are complete.',
      noPlay: 'Nothing to play in this theme.', noSignal: 'No connection, and this theme is not saved offline.', offlineOn: 'Offline',
      tAirport: 'Airport & Survival', tAirportSub: 'Passport, subway, hotel, pharmacy',
      tCafe: 'Food & Café', tCafeSub: 'Order, pay, customize',
      tDaily: 'Home & Errands', tDailySub: 'Housing, bank, delivery, calls',
      tFav: 'Favorites', tFavSub: 'Your bookmarked lines'
    },
    ja: {
      entryTitle: '通勤10', entrySub: '10分連続オーディオ · オフライン保存 · ストーリーカード',
      sheetTitle: '通勤10', sheetSub: '20文を10分間ループ — 1.0倍で聞き、間で声に出し、0.8倍でもう一度。',
      play: '10分再生', linesWord: '文', save: 'オフライン保存', saving: '保存中 {n} / {m}', saveDone: '保存済み · {n}本 · {size}', remove: '削除',
      removeDone: 'オフラインパックを削除しました', saveFail: '一部の音声を保存できませんでした。接続を確認してください。',
      offUnsupported: 'このブラウザではオフライン保存を利用できません。',
      offNote: '音声はこの端末だけに保存され、電波がなくても再生できます。',
      favEmpty: 'ブックマークした文がまだありません。カードのブックマークを押してから戻ってください。',
      playerKicker: '通勤10', share: '共有', shareAria: 'この一文をストーリーカードとして共有',
      shareTitle: 'ストーリーカード', shareSub: '1080 × 1920 — 画像を保存してストーリーズへ。',
      saveImg: '画像を保存', shareImg: '共有', imgSaved: '画像を保存しました', shared: '共有しました',
      shareErr: '画像を作成できませんでした。', shareFallback: '画像を保存しました。ギャラリーから共有してください。',
      pause: '一時停止', resume: '再生', next: '次へ', prev: '前へ',
      phaseListen: '聞く · 1.0倍', phaseGap: '声に出して · リピート', phaseSlow: 'ゆっくり · 0.8倍', phasePaused: '一時停止中',
      done: '10分完了', doneToast: '通勤10 · 10分完了', limitShort: '本日の分は完了',
      limitToast: '今日の10分が終わりました。MalPop Proで無制限に。',
      gatePro: '通勤10はMalPop Proで無制限。今日の10分は完了しています。',
      noPlay: 'このテーマに再生できる文がありません。', noSignal: '接続がなく、このテーマはオフライン保存されていません。', offlineOn: 'オフライン',
      tAirport: '空港・サバイバル', tAirportSub: 'パスポート・地下鉄・ホテル・薬局',
      tCafe: '食事・カフェ', tCafeSub: '注文・支払い・カスタマイズ',
      tDaily: '家・暮らし', tDailySub: '住まい・銀行・配達・電話',
      tFav: 'お気に入り', tFavSub: 'ブックマークした文'
    },
    zh: {
      entryTitle: '通勤10', entrySub: '10分钟连听 · 离线保存 · 故事卡',
      sheetTitle: '通勤10', sheetSub: '20句循环10分钟——1.0倍听一遍，停顿里跟着说，再听0.8倍。',
      play: '播放10分钟', linesWord: '句', save: '离线保存', saving: '保存中 {n} / {m}', saveDone: '已保存 · {n}段 · {size}', remove: '删除',
      removeDone: '已删除离线包', saveFail: '部分音频保存失败，请检查网络。',
      offUnsupported: '此浏览器不支持离线保存。',
      offNote: '音频只保存在本设备，没有信号也能播放。',
      favEmpty: '还没有收藏的句子。点任意卡片上的收藏，再回来看看。',
      playerKicker: '通勤10', share: '分享', shareAria: '把这句话分享成故事卡',
      shareTitle: '故事卡', shareSub: '1080 × 1920 — 保存图片并发布到限时动态。',
      saveImg: '保存图片', shareImg: '分享', imgSaved: '图片已保存', shared: '已分享',
      shareErr: '无法生成图片。', shareFallback: '图片已保存，请从相册分享。',
      pause: '暂停', resume: '播放', next: '下一句', prev: '上一句',
      phaseListen: '听 · 1.0倍', phaseGap: '跟读 · 开口说', phaseSlow: '慢速 · 0.8倍', phasePaused: '已暂停',
      done: '10分钟完成', doneToast: '通勤10 · 10分钟完成', limitShort: '今日已完成',
      limitToast: '今天的10分钟已听完。升级 MalPop Pro 无限畅听。',
      gatePro: '通勤10 在 MalPop Pro 无限畅听。今天的10分钟已完成。',
      noPlay: '这个主题没有可播放的句子。', noSignal: '没有网络，且该主题尚未离线保存。', offlineOn: '离线',
      tAirport: '机场 · 生存', tAirportSub: '护照、地铁、酒店、药店',
      tCafe: '餐饮 · 咖啡', tCafeSub: '点单、付款、定制',
      tDaily: '居家 · 办事', tDailySub: '住房、银行、快递、电话',
      tFav: '收藏', tFavSub: '你收藏的句子'
    },
    es: {
      entryTitle: 'Commute 10', entrySub: 'Audio de 10 min · pack sin conexión · tarjeta de historia',
      sheetTitle: 'Commute 10', sheetSub: 'Veinte frases en bucle durante diez minutos: escucha a 1.0x, repite en voz alta en la pausa y oye otra vez a 0.8x.',
      play: 'Reproducir 10 min', linesWord: 'frases', save: 'Guardar sin conexión', saving: 'Guardando {n} / {m}', saveDone: 'Guardado · {n} clips · {size}', remove: 'Eliminar',
      removeDone: 'Pack sin conexión eliminado', saveFail: 'Algunos clips no se pudieron guardar. Revisa tu conexión.',
      offUnsupported: 'Este navegador no permite guardar sin conexión.',
      offNote: 'El audio se guarda solo en este dispositivo: suena sin señal.',
      favEmpty: 'Aún no hay frases guardadas. Toca el marcador en cualquier tarjeta y vuelve.',
      playerKicker: 'Commute 10', share: 'Compartir', shareAria: 'Compartir esta frase como tarjeta de historia',
      shareTitle: 'Tarjeta de historia', shareSub: '1080 × 1920 — guarda la imagen y publícala en tu historia.',
      saveImg: 'Guardar imagen', shareImg: 'Compartir', imgSaved: 'Imagen guardada', shared: 'Compartido',
      shareErr: 'No se pudo crear la imagen.', shareFallback: 'Imagen guardada: compártela desde tu galería.',
      pause: 'Pausa', resume: 'Reproducir', next: 'Siguiente', prev: 'Anterior',
      phaseListen: 'Escucha · 1.0x', phaseGap: 'Tu turno · dilo', phaseSlow: 'Lento · 0.8x', phasePaused: 'En pausa',
      done: 'Diez minutos completos', doneToast: 'Commute 10 · diez minutos completos', limitShort: 'Sesión de hoy completada',
      limitToast: 'Tus diez minutos de hoy están completos. Sin límite con MalPop Pro.',
      gatePro: 'Commute 10 es ilimitado con MalPop Pro. Tus diez minutos de hoy ya están completos.',
      noPlay: 'No hay nada que reproducir en este tema.', noSignal: 'Sin conexión y este tema no está guardado sin conexión.', offlineOn: 'Sin conexión',
      tAirport: 'Aeropuerto y supervivencia', tAirportSub: 'Pasaporte, metro, hotel, farmacia',
      tCafe: 'Comida y café', tCafeSub: 'Pedir, pagar, personalizar',
      tDaily: 'Casa y trámites', tDailySub: 'Vivienda, banco, envíos, llamadas',
      tFav: 'Favoritos', tFavSub: 'Tus frases marcadas'
    },
    id: {
      entryTitle: 'Commute 10', entrySub: 'Audio 10 menit · paket offline · kartu cerita',
      sheetTitle: 'Commute 10', sheetSub: 'Dua puluh kalimat berulang sepuluh menit — dengar 1.0x, ucapkan di jeda, lalu dengar lagi 0.8x.',
      play: 'Putar 10 mnt', linesWord: 'kalimat', save: 'Simpan offline', saving: 'Menyimpan {n} / {m}', saveDone: 'Tersimpan · {n} klip · {size}', remove: 'Hapus',
      removeDone: 'Paket offline dihapus', saveFail: 'Beberapa klip gagal disimpan. Periksa koneksi.',
      offUnsupported: 'Penyimpanan offline tidak tersedia di browser ini.',
      offNote: 'Audio hanya disimpan di perangkat ini — tetap bisa diputar tanpa sinyal.',
      favEmpty: 'Belum ada kalimat yang ditandai. Tekan bookmark di kartu mana pun, lalu kembali.',
      playerKicker: 'Commute 10', share: 'Bagikan', shareAria: 'Bagikan kalimat ini sebagai kartu cerita',
      shareTitle: 'Kartu cerita', shareSub: '1080 × 1920 — simpan gambar dan unggah ke cerita Anda.',
      saveImg: 'Simpan gambar', shareImg: 'Bagikan', imgSaved: 'Gambar tersimpan', shared: 'Dibagikan',
      shareErr: 'Gambar tidak dapat dibuat.', shareFallback: 'Gambar tersimpan — bagikan dari galeri.',
      pause: 'Jeda', resume: 'Putar', next: 'Berikutnya', prev: 'Sebelumnya',
      phaseListen: 'Dengar · 1.0x', phaseGap: 'Giliranmu · ucapkan', phaseSlow: 'Lambat · 0.8x', phasePaused: 'Dijeda',
      done: 'Sepuluh menit selesai', doneToast: 'Commute 10 · sepuluh menit selesai', limitShort: 'Sesi hari ini selesai',
      limitToast: 'Sepuluh menit hari ini sudah habis. Tanpa batas dengan MalPop Pro.',
      gatePro: 'Commute 10 tanpa batas dengan MalPop Pro. Sepuluh menit hari ini sudah selesai.',
      noPlay: 'Tidak ada yang bisa diputar di tema ini.', noSignal: 'Tidak ada koneksi dan tema ini belum disimpan offline.', offlineOn: 'Offline',
      tAirport: 'Bandara & Bertahan', tAirportSub: 'Paspor, kereta, hotel, apotek',
      tCafe: 'Makan & Kafe', tCafeSub: 'Pesan, bayar, sesuaikan',
      tDaily: 'Rumah & Urusan', tDailySub: 'Tempat tinggal, bank, kiriman, telepon',
      tFav: 'Favorit', tFavSub: 'Kalimat yang Anda tandai'
    },
    vi: {
      entryTitle: 'Commute 10', entrySub: 'Âm thanh 10 phút · gói ngoại tuyến · thẻ story',
      sheetTitle: 'Commute 10', sheetSub: 'Hai mươi câu lặp lại trong mười phút — nghe 1.0x, nhắc lại khi dừng, rồi nghe lại 0.8x.',
      play: 'Phát 10 phút', linesWord: 'câu', save: 'Lưu ngoại tuyến', saving: 'Đang lưu {n} / {m}', saveDone: 'Đã lưu · {n} clip · {size}', remove: 'Xóa',
      removeDone: 'Đã xóa gói ngoại tuyến', saveFail: 'Một số clip chưa lưu được. Kiểm tra kết nối.',
      offUnsupported: 'Trình duyệt này không hỗ trợ lưu ngoại tuyến.',
      offNote: 'Âm thanh chỉ lưu trên thiết bị này — phát được khi không có mạng.',
      favEmpty: 'Chưa có câu nào được đánh dấu. Nhấn dấu trang trên thẻ bất kỳ rồi quay lại.',
      playerKicker: 'Commute 10', share: 'Chia sẻ', shareAria: 'Chia sẻ câu này dưới dạng thẻ story',
      shareTitle: 'Thẻ story', shareSub: '1080 × 1920 — lưu ảnh và đăng lên story của bạn.',
      saveImg: 'Lưu ảnh', shareImg: 'Chia sẻ', imgSaved: 'Đã lưu ảnh', shared: 'Đã chia sẻ',
      shareErr: 'Không tạo được ảnh.', shareFallback: 'Đã lưu ảnh — hãy chia sẻ từ thư viện.',
      pause: 'Tạm dừng', resume: 'Phát', next: 'Tiếp', prev: 'Trước',
      phaseListen: 'Nghe · 1.0x', phaseGap: 'Đến lượt bạn · nói theo', phaseSlow: 'Chậm · 0.8x', phasePaused: 'Đang dừng',
      done: 'Hoàn thành mười phút', doneToast: 'Commute 10 · hoàn thành mười phút', limitShort: 'Hết lượt hôm nay',
      limitToast: 'Mười phút hôm nay đã xong. Không giới hạn với MalPop Pro.',
      gatePro: 'Commute 10 không giới hạn với MalPop Pro. Mười phút hôm nay đã hoàn thành.',
      noPlay: 'Chủ đề này không có câu nào để phát.', noSignal: 'Không có kết nối và chủ đề này chưa được lưu ngoại tuyến.', offlineOn: 'Ngoại tuyến',
      tAirport: 'Sân bay & Sinh tồn', tAirportSub: 'Hộ chiếu, tàu điện, khách sạn, nhà thuốc',
      tCafe: 'Ẩm thực & Cà phê', tCafeSub: 'Gọi món, trả tiền, tùy chỉnh',
      tDaily: 'Nhà cửa & Việc thường ngày', tDailySub: 'Nhà ở, ngân hàng, giao hàng, điện thoại',
      tFav: 'Yêu thích', tFavSub: 'Những câu bạn đã đánh dấu'
    },
    th: {
      entryTitle: 'Commute 10', entrySub: 'เสียง 10 นาที · แพ็กออฟไลน์ · การ์ดสตอรี่',
      sheetTitle: 'Commute 10', sheetSub: 'ยี่สิบประโยควนซ้ำเป็นเวลาสิบนาที — ฟังที่ 1.0x พูดตามตอนหยุด แล้วฟังซ้ำที่ 0.8x',
      play: 'เล่น 10 นาที', linesWord: 'ประโยค', save: 'บันทึกออฟไลน์', saving: 'กำลังบันทึก {n} / {m}', saveDone: 'บันทึกแล้ว · {n} คลิป · {size}', remove: 'ลบ',
      removeDone: 'ลบแพ็กออฟไลน์แล้ว', saveFail: 'บันทึกบางคลิปไม่สำเร็จ ตรวจสอบการเชื่อมต่อ',
      offUnsupported: 'เบราว์เซอร์นี้ไม่รองรับการบันทึกออฟไลน์',
      offNote: 'เสียงเก็บไว้ในอุปกรณ์นี้เท่านั้น เล่นได้แม้ไม่มีสัญญาณ',
      favEmpty: 'ยังไม่มีประโยคที่บุ๊กมาร์ก แตะบุ๊กมาร์กบนการ์ดใดก็ได้แล้วกลับมา',
      playerKicker: 'Commute 10', share: 'แชร์', shareAria: 'แชร์ประโยคนี้เป็นการ์ดสตอรี่',
      shareTitle: 'การ์ดสตอรี่', shareSub: '1080 × 1920 — บันทึกภาพแล้วโพสต์ลงสตอรี่',
      saveImg: 'บันทึกภาพ', shareImg: 'แชร์', imgSaved: 'บันทึกภาพแล้ว', shared: 'แชร์แล้ว',
      shareErr: 'สร้างภาพไม่สำเร็จ', shareFallback: 'บันทึกภาพแล้ว — แชร์จากแกลเลอรี',
      pause: 'หยุดชั่วคราว', resume: 'เล่น', next: 'ถัดไป', prev: 'ก่อนหน้า',
      phaseListen: 'ฟัง · 1.0x', phaseGap: 'ตาของคุณ · พูดตาม', phaseSlow: 'ช้า · 0.8x', phasePaused: 'หยุดชั่วคราว',
      done: 'ครบ 10 นาที', doneToast: 'Commute 10 · ครบ 10 นาที', limitShort: 'ครบสำหรับวันนี้',
      limitToast: '10 นาทีของวันนี้ครบแล้ว ไม่จำกัดด้วย MalPop Pro',
      gatePro: 'Commute 10 ไม่จำกัดด้วย MalPop Pro — 10 นาทีของวันนี้ครบแล้ว',
      noPlay: 'ธีมนี้ไม่มีประโยคให้เล่น', noSignal: 'ไม่มีการเชื่อมต่อ และธีมนี้ยังไม่ได้บันทึกออฟไลน์', offlineOn: 'ออฟไลน์',
      tAirport: 'สนามบิน & เอาตัวรอด', tAirportSub: 'พาสปอร์ต รถไฟ โรงแรม ร้านยา',
      tCafe: 'อาหาร & คาเฟ่', tCafeSub: 'สั่ง จ่าย ปรับแต่ง',
      tDaily: 'บ้าน & ธุระ', tDailySub: 'ที่พัก ธนาคาร พัสดุ โทรศัพท์',
      tFav: 'รายการโปรด', tFavSub: 'ประโยคที่คุณบุ๊กมาร์ก'
    },
    pt: {
      entryTitle: 'Commute 10', entrySub: 'Áudio de 10 min · pacote offline · cartão de story',
      sheetTitle: 'Commute 10', sheetSub: 'Vinte frases em loop por dez minutos — ouça a 1.0x, repita em voz alta na pausa e ouça de novo a 0.8x.',
      play: 'Tocar 10 min', linesWord: 'frases', save: 'Salvar offline', saving: 'Salvando {n} / {m}', saveDone: 'Salvo · {n} clipes · {size}', remove: 'Remover',
      removeDone: 'Pacote offline removido', saveFail: 'Alguns clipes não foram salvos. Verifique a conexão.',
      offUnsupported: 'Este navegador não permite salvar offline.',
      offNote: 'O áudio fica só neste aparelho — toca sem sinal.',
      favEmpty: 'Ainda não há frases marcadas. Toque no marcador de qualquer cartão e volte.',
      playerKicker: 'Commute 10', share: 'Compartilhar', shareAria: 'Compartilhar esta frase como cartão de story',
      shareTitle: 'Cartão de story', shareSub: '1080 × 1920 — salve a imagem e publique no seu story.',
      saveImg: 'Salvar imagem', shareImg: 'Compartilhar', imgSaved: 'Imagem salva', shared: 'Compartilhado',
      shareErr: 'Não foi possível criar a imagem.', shareFallback: 'Imagem salva — compartilhe pela galeria.',
      pause: 'Pausar', resume: 'Tocar', next: 'Próxima', prev: 'Anterior',
      phaseListen: 'Ouça · 1.0x', phaseGap: 'Sua vez · repita', phaseSlow: 'Devagar · 0.8x', phasePaused: 'Pausado',
      done: 'Dez minutos completos', doneToast: 'Commute 10 · dez minutos completos', limitShort: 'Sessão de hoje concluída',
      limitToast: 'Seus dez minutos de hoje acabaram. Sem limite com MalPop Pro.',
      gatePro: 'Commute 10 é ilimitado com MalPop Pro. Seus dez minutos de hoje já foram concluídos.',
      noPlay: 'Nada para tocar neste tema.', noSignal: 'Sem conexão e este tema não está salvo offline.', offlineOn: 'Offline',
      tAirport: 'Aeroporto e sobrevivência', tAirportSub: 'Passaporte, metrô, hotel, farmácia',
      tCafe: 'Comida e café', tCafeSub: 'Pedir, pagar, personalizar',
      tDaily: 'Casa e tarefas', tDailySub: 'Moradia, banco, entregas, ligações',
      tFav: 'Favoritos', tFavSub: 'Suas frases marcadas'
    },
    fr: {
      entryTitle: 'Commute 10', entrySub: 'Audio 10 min · pack hors ligne · carte story',
      sheetTitle: 'Commute 10', sheetSub: 'Vingt phrases en boucle pendant dix minutes — écoutez à 1.0x, répétez dans la pause, puis réécoutez à 0.8x.',
      play: 'Lire 10 min', linesWord: 'phrases', save: 'Enregistrer hors ligne', saving: 'Enregistrement {n} / {m}', saveDone: 'Enregistré · {n} clips · {size}', remove: 'Supprimer',
      removeDone: 'Pack hors ligne supprimé', saveFail: 'Certains clips n’ont pas pu être enregistrés. Vérifiez la connexion.',
      offUnsupported: 'Ce navigateur ne permet pas l’enregistrement hors ligne.',
      offNote: 'L’audio reste sur cet appareil — il se lit sans réseau.',
      favEmpty: 'Aucune phrase enregistrée. Touchez le marque-page d’une carte, puis revenez.',
      playerKicker: 'Commute 10', share: 'Partager', shareAria: 'Partager cette phrase en carte story',
      shareTitle: 'Carte story', shareSub: '1080 × 1920 — enregistrez l’image et publiez-la en story.',
      saveImg: 'Enregistrer l’image', shareImg: 'Partager', imgSaved: 'Image enregistrée', shared: 'Partagé',
      shareErr: 'Impossible de créer l’image.', shareFallback: 'Image enregistrée — partagez-la depuis la galerie.',
      pause: 'Pause', resume: 'Lire', next: 'Suivante', prev: 'Précédente',
      phaseListen: 'Écoutez · 1.0x', phaseGap: 'À vous · répétez', phaseSlow: 'Lent · 0.8x', phasePaused: 'En pause',
      done: 'Dix minutes terminées', doneToast: 'Commute 10 · dix minutes terminées', limitShort: 'Session du jour terminée',
      limitToast: 'Vos dix minutes du jour sont terminées. Illimité avec MalPop Pro.',
      gatePro: 'Commute 10 est illimité avec MalPop Pro. Vos dix minutes du jour sont déjà terminées.',
      noPlay: 'Rien à lire dans ce thème.', noSignal: 'Pas de connexion et ce thème n’est pas enregistré hors ligne.', offlineOn: 'Hors ligne',
      tAirport: 'Aéroport et survie', tAirportSub: 'Passeport, métro, hôtel, pharmacie',
      tCafe: 'Repas et café', tCafeSub: 'Commander, payer, personnaliser',
      tDaily: 'Maison et démarches', tDailySub: 'Logement, banque, livraisons, appels',
      tFav: 'Favoris', tFavSub: 'Vos phrases enregistrées'
    },
    de: {
      entryTitle: 'Commute 10', entrySub: '10-Minuten-Audio · Offline-Paket · Story-Karte',
      sheetTitle: 'Commute 10', sheetSub: 'Zwanzig Sätze in Schleife für zehn Minuten — bei 1.0x hören, in der Pause laut nachsprechen, dann bei 0.8x noch einmal.',
      play: '10 Min. abspielen', linesWord: 'Sätze', save: 'Offline speichern', saving: 'Speichern {n} / {m}', saveDone: 'Gespeichert · {n} Clips · {size}', remove: 'Entfernen',
      removeDone: 'Offline-Paket entfernt', saveFail: 'Einige Clips konnten nicht gespeichert werden. Verbindung prüfen.',
      offUnsupported: 'Offline-Speichern ist in diesem Browser nicht verfügbar.',
      offNote: 'Audio bleibt nur auf diesem Gerät — spielt auch ohne Signal.',
      favEmpty: 'Noch keine gespeicherten Sätze. Tippen Sie auf einer Karte auf das Lesezeichen und kommen Sie zurück.',
      playerKicker: 'Commute 10', share: 'Teilen', shareAria: 'Diesen Satz als Story-Karte teilen',
      shareTitle: 'Story-Karte', shareSub: '1080 × 1920 — Bild speichern und in die Story stellen.',
      saveImg: 'Bild speichern', shareImg: 'Teilen', imgSaved: 'Bild gespeichert', shared: 'Geteilt',
      shareErr: 'Bild konnte nicht erstellt werden.', shareFallback: 'Bild gespeichert — teilen Sie es aus der Galerie.',
      pause: 'Pause', resume: 'Abspielen', next: 'Weiter', prev: 'Zurück',
      phaseListen: 'Hören · 1.0x', phaseGap: 'Sie sind dran · nachsprechen', phaseSlow: 'Langsam · 0.8x', phasePaused: 'Pausiert',
      done: 'Zehn Minuten geschafft', doneToast: 'Commute 10 · zehn Minuten geschafft', limitShort: 'Heutige Zeit vorbei',
      limitToast: 'Ihre zehn Minuten für heute sind vorbei. Mit MalPop Pro unbegrenzt.',
      gatePro: 'Commute 10 ist mit MalPop Pro unbegrenzt. Ihre zehn Minuten für heute sind bereits vorbei.',
      noPlay: 'In diesem Thema gibt es nichts abzuspielen.', noSignal: 'Keine Verbindung und dieses Thema ist nicht offline gespeichert.', offlineOn: 'Offline',
      tAirport: 'Flughafen & Überleben', tAirportSub: 'Pass, U-Bahn, Hotel, Apotheke',
      tCafe: 'Essen & Café', tCafeSub: 'Bestellen, zahlen, anpassen',
      tDaily: 'Zuhause & Alltag', tDailySub: 'Wohnen, Bank, Pakete, Anrufe',
      tFav: 'Favoriten', tFavSub: 'Ihre gespeicherten Sätze'
    }
  };
  var THEME_KEY = { airport: 'Airport', cafe: 'Cafe', daily: 'Daily', fav: 'Fav' };

  /* ───────── small helpers ───────── */
  function kr() { return window.__malpopKr || null; }
  function lang() {
    try { var k = kr(); if (k && k.getLang) return k.getLang() || 'en'; } catch (e) {}
    return String(document.documentElement.lang || 'en').toLowerCase().slice(0, 2) || 'en';
  }
  function L() { return L10N[lang()] || L10N.en; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(s, o) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
  function $(id) { return document.getElementById(id); }
  function setText(id, v) { var el = $(id); if (el) el.textContent = v == null ? '' : v; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60); }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
  }
  function isPro() { try { var k = kr(); return !!(k && k.isPro && k.isPro()); } catch (e) { return false; } }
  function toast(msg) { try { var k = kr(); if (k && k.toast) { k.toast(msg); return; } } catch (e) {} }

  function clipUrl(text) {
    var k = kr(); if (!k || !k._sampleClipFor) return null;
    try { return k._sampleClipFor(text) || null; } catch (e) { return null; }
  }
  function absUrl(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }

  /* ───────── daily allowance (600 s a day · unlimited with Pro) ───────── */
  function readSec() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_DAILY) || 'null');
      if (o && o.date === todayStr()) return Math.max(0, Number(o.sec) || 0);
    } catch (e) {}
    return 0;
  }
  function writeSec(sec) {
    try { localStorage.setItem(LS_DAILY, JSON.stringify({ date: todayStr(), sec: Math.max(0, Math.round(sec)) })); } catch (e) {}
  }
  function dailyLeft() { return isPro() ? SESSION_SEC : Math.max(0, SESSION_SEC - readSec()); }

  /* ───────── offline pack store (Cache API · audio files only) ───────── */
  function cacheSupported() {
    try { return typeof caches !== 'undefined' && !!caches && typeof caches.open === 'function' && window.isSecureContext !== false; } catch (e) { return false; }
  }
  function readMeta() { try { return JSON.parse(localStorage.getItem(LS_META) || '{}') || {}; } catch (e) { return {}; } }
  function writeMeta(m) { try { localStorage.setItem(LS_META, JSON.stringify(m)); } catch (e) {} }

  /* ───────── playlist builders (all clips are existing MP3s — nothing new uploaded) ───────── */
  function survPhon(it) {
    var l = lang();
    if (l === 'ja') return it.kana || it.easy_phonetic || '';
    if (l === 'zh') return it.zh_phon || it.easy_phonetic || '';
    return it.easy_phonetic || '';
  }
  function buildSurvival(theme) {
    var S = window.MALPOP_KR_SURVIVAL;
    if (!S || !S.items) return [];
    var out = [], used = {}, l = lang();
    theme.picks.forEach(function (pk) {
      var cat = pk[0], need = pk[1], got = 0;
      for (var i = 0; i < S.items.length && got < need; i++) {
        var it = S.items[i];
        if (it.category !== cat || used[it.id]) continue;
        var url = clipUrl(it.hangul);
        if (!url) continue;
        used[it.id] = 1;
        out.push({ ko: it.hangul, mean: it['meaning_' + l] || it.meaning_en || '', phon: survPhon(it), url: absUrl(url) });
        got++;
      }
    });
    return out;
  }
  function buildReal(theme) {
    var R = window.MALPOP_KR_REALLIFE;
    if (!R || !R.items) return [];
    var out = [], used = {};
    theme.picks.forEach(function (pk) {
      var cat = pk[0], need = pk[1], got = 0;
      for (var i = 0; i < R.items.length && got < need; i++) {
        var it = R.items[i];
        if (it.cat !== cat || used[it.id]) continue;
        var url = clipUrl(it.ko);
        if (!url) continue;
        used[it.id] = 1;
        out.push({ ko: it.ko, mean: it.en || '', phon: it.rom || '', url: absUrl(url) });
        got++;
      }
    });
    return out;
  }
  function readBookmarks() {
    try { var a = JSON.parse(localStorage.getItem(LS_BM) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function loadData(file, g, cb) {
    if (window[g]) { cb(true); return; }
    var sc = document.createElement('script');
    sc.src = file; sc.async = true;
    sc.onload = function () { cb(!!window[g]); };
    sc.onerror = function () { cb(false); };
    document.head.appendChild(sc);
  }
  function resolveFav(keys) {
    var out = [], seen = {};
    keys.forEach(function (k) {
      var parts = String(k).split(':'), p = parts[0], id = parts[1];
      var src = FAV_SRC[p]; if (!src) return;
      var D = window[src.g]; if (!D || !D.items) return;
      var it = null;
      for (var i = 0; i < D.items.length; i++) { if (D.items[i].id === id) { it = D.items[i]; break; } }
      if (!it) return;
      var ko = (p === 'conn' && it.cat === 'pair' && it.polite) ? it.polite : it.ko;
      if (!ko || seen[ko]) return;
      var url = clipUrl(ko); if (!url) return;
      seen[ko] = 1;
      out.push({ ko: ko, mean: it.en || '', phon: it.rom || '', url: absUrl(url) });
    });
    return out.slice(0, 20);
  }
  function buildFav(cb) {
    var keys = readBookmarks();
    if (!keys.length) { cb([]); return; }
    var pre = {};
    keys.forEach(function (k) { var p = String(k).split(':')[0]; if (FAV_SRC[p]) pre[p] = true; });
    var list = Object.keys(pre);
    (function next(i) {
      if (i >= list.length) { cb(resolveFav(keys)); return; }
      var src = FAV_SRC[list[i]];
      loadData(src.file, src.g, function () { next(i + 1); });
    })(0);
  }

  var themesCache = {};
  var loadingTheme = {};
  var themeWaiters = {};
  function ensureTheme(id, cb) {
    if (themesCache[id]) { cb(themesCache[id]); return; }
    if (loadingTheme[id]) { (themeWaiters[id] = themeWaiters[id] || []).push(cb); return; }
    loadingTheme[id] = true; themeWaiters[id] = [cb];
    function done(items) {
      themesCache[id] = items || [];
      loadingTheme[id] = false;
      var ws = themeWaiters[id] || []; themeWaiters[id] = [];
      ws.forEach(function (fn) { try { fn(themesCache[id]); } catch (e) { console.warn('[commute]', e); } });
    }
    var th = null;
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) th = THEMES[i];
    if (!th) { done([]); return; }
    if (th.kind === 'survival') { done(buildSurvival(th)); return; }
    if (th.kind === 'reallife') {
      loadData('data-real-life-600.js', 'MALPOP_KR_REALLIFE', function () { done(buildReal(th)); });
      return;
    }
    buildFav(done);
  }
  function getTheme(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[0]; }

  /* ───────── player state ───────── */
  var cm = {
    open: false, themeId: '', items: [], idx: 0, phase: 0,
    playing: false, elapsed: 0, dur: SESSION_SEC, done: false, limited: false,
    tick: null, gapT: null, token: 0, audio: null, blobUrl: null,
    srcOffline: false, failStreak: 0, suppressed: false
  };
  var progress = {};     /* themeId → { done, total } while saving */
  var busy = {};         /* themeId → true while saving */

  function themeTitle(id) { var T = L(); var th = getTheme(id); return T['t' + THEME_KEY[th.id]] || th.id; }

  /* ───────── Media Session API (lock screen · background controls) ───────── */
  function mediaAvailable() { try { return 'mediaSession' in navigator; } catch (e) { return false; } }
  function setMediaState() {
    if (!mediaAvailable()) return;
    try { navigator.mediaSession.playbackState = cm.playing ? 'playing' : (cm.open ? 'paused' : 'none'); } catch (e) {}
  }
  function updateMedia(item) {
    if (!mediaAvailable()) return;
    try {
      if (!item) { navigator.mediaSession.metadata = null; return; }
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: item.ko,
        artist: 'MalPop Korean · ' + themeTitle(cm.themeId),
        album: 'Commute 10',
        artwork: (navigator.onLine === false) ? [] : [{ src: absUrl('icon-192.png'), sizes: '192x192', type: 'image/png' }]
      });
    } catch (e) {}
  }
  function updateMediaPos() {
    if (!mediaAvailable()) return;
    try {
      if (navigator.mediaSession.setPositionState && cm.dur > 0) {
        navigator.mediaSession.setPositionState({ duration: cm.dur, playbackRate: 1, position: Math.min(cm.dur, Math.max(0, cm.elapsed)) });
      }
    } catch (e) {}
  }
  function bindMediaHandlers() {
    if (!mediaAvailable()) return;
    try {
      navigator.mediaSession.setActionHandler('play', function () { if (cm.open) cmPlay(); });
      navigator.mediaSession.setActionHandler('pause', function () { cmPause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { cmStep(-1); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { cmStep(1); });
      navigator.mediaSession.setActionHandler('stop', function () { cmCloseBar(); });
    } catch (e) {}
  }

  /* ───────── stopping other audio ───────── */
  function stopOtherMedia() {
    cm.suppressed = true;
    try { var k = kr(); if (k && k._stopMedia) k._stopMedia(); } catch (e) {}
    cm.suppressed = false;
  }
  function onOtherAudio() {
    if (cm.suppressed) return;
    if (cm.playing) cmPause();
  }

  /* ───────── offline cache read for playback ───────── */
  function resolveSrc(item, cb) {
    var url = item && item.url;
    if (!url) { cb(null, false); return; }
    if (!cacheSupported()) { cb(url, false); return; }
    var p;
    try { p = caches.open(CACHE_NAME).then(function (c) { return c.match(url); }); }
    catch (e) { cb(url, false); return; }
    p.then(function (res) {
      if (!res) { cb(url, false); return; }
      return res.blob().then(function (b) { cb(URL.createObjectURL(b), true); });
    }).catch(function () { cb(url, false); });
  }
  function revokeBlob() {
    if (cm.blobUrl) { try { URL.revokeObjectURL(cm.blobUrl); } catch (e) {} cm.blobUrl = null; }
  }
  function revokeUrl(u) { try { URL.revokeObjectURL(u); } catch (e) {} }

  /* ───────── player ───────── */
  function clearGap() { if (cm.gapT) { clearTimeout(cm.gapT); cm.gapT = null; } }
  function stopTick() { if (cm.tick) { clearInterval(cm.tick); cm.tick = null; } }
  function startTick() { stopTick(); cm.tick = setInterval(onTick, 1000); }
  function advanceIdx(d) {
    var n = cm.items.length; if (!n) return;
    cm.idx = (cm.idx + d + n) % n;
    updateMedia(cm.items[cm.idx]);
  }
  function onTick() {
    if (!cm.playing) return;
    cm.elapsed++;
    writeSec(readSec() + 1);
    if (cm.elapsed >= cm.dur) { renderBar(); cmFinish(); return; }
    renderBar();
    updateMediaPos();
  }
  function cmPlay() {
    if (!cm.open || cm.playing || !cm.items.length) return;
    var left = dailyLeft();
    if (left <= 0) { cmGate(); return; }
    if (cm.done) { cm.done = false; cm.elapsed = 0; cm.phase = 0; }
    if (cm.limited) { cm.limited = false; cm.elapsed = 0; cm.phase = 0; }
    if (cm.dur <= 0 || cm.elapsed >= cm.dur) { cm.elapsed = 0; cm.phase = 0; }
    if (cm.elapsed === 0) cm.dur = isPro() ? SESSION_SEC : Math.min(SESSION_SEC, left);
    cm.playing = true;
    stopOtherMedia();
    updateMedia(cm.items[cm.idx]);
    setMediaState();
    startTick();
    renderBar();
    runPhase();
  }
  function cmPause() {
    if (!cm.playing) return;
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    setMediaState();
    renderBar();
  }
  function cmToggle() { if (cm.playing) cmPause(); else cmPlay(); }

  function onClipError() {
    cm.failStreak = (cm.failStreak || 0) + 1;
    if (cm.failStreak >= 3) { cmPause(); toast(L().noSignal); return; }
    cm.phase = 0;
    advanceIdx(1);
    cm.token++;
    var my = cm.token;
    clearGap();
    cm.gapT = setTimeout(function () {
      cm.gapT = null;
      if (my !== cm.token || !cm.playing) return;
      runPhase();
    }, 250);
  }

  function runPhase() {
    if (!cm.playing) return;
    if (cm.elapsed >= cm.dur) { cmFinish(); return; }
    var my = ++cm.token;
    var item = cm.items[cm.idx];
    if (!item) { cmCloseBar(); return; }
    if (cm.phase === 1 || cm.phase === 3) {
      renderBar();
      cm.gapT = setTimeout(function () {
        cm.gapT = null;
        if (my !== cm.token || !cm.playing) return;
        if (cm.phase === 3) { cm.phase = 0; advanceIdx(1); }
        else cm.phase = 2;
        runPhase();
      }, cm.phase === 1 ? GAP_MS : NEXT_MS);
      return;
    }
    var rate = cm.phase === 2 ? 0.8 : 1;
    renderBar();
    resolveSrc(item, function (src, cached) {
      if (my !== cm.token || !cm.playing) { if (cached && src) revokeUrl(src); return; }
      if (!src) { onClipError(); return; }
      cm.srcOffline = !!cached;
      var a = new Audio();
      a.preload = 'auto';
      try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
      a.src = src;
      try { a.defaultPlaybackRate = rate; a.playbackRate = rate; } catch (e) {}
      cm.audio = a;
      if (cached) cm.blobUrl = src;
      var fin = false, guard = null;
      function end(ok) {
        if (fin) return; fin = true;
        if (guard) { clearTimeout(guard); guard = null; }
        if (cm.audio === a) cm.audio = null;
        if (cm.blobUrl === src) revokeBlob();
        if (my !== cm.token || !cm.playing) return;
        if (!ok) { onClipError(); return; }
        cm.failStreak = 0;
        cm.phase = cm.phase === 0 ? 1 : 3;
        runPhase();
      }
      a.addEventListener('ended', function () { end(true); });
      a.addEventListener('error', function () { end(false); });
      a.addEventListener('loadedmetadata', function () { try { a.playbackRate = rate; } catch (e) {} });
      guard = setTimeout(function () { end(false); }, 9000);
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () { end(false); });
      renderBar();
    });
  }

  function cmStep(d) {
    if (!cm.open || !cm.items.length) return;
    var was = cm.playing;
    if (cm.playing) cmPause();
    cm.phase = 0; cm.failStreak = 0;
    advanceIdx(d);
    renderBar();
    if (was) cmPlay();
  }

  function cmFinish() {
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.elapsed = cm.dur; cm.done = true; cm.phase = 0;
    setMediaState();
    renderBar();
    toast(L().doneToast);
  }

  function cmGate() {
    var wasOpen = cm.open;
    cm.playing = false;
    cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.limited = true;
    if (!cm.open) cm.open = true;
    setMediaState();
    renderBar();
    var T = L();
    if (wasOpen || true) toast(T.limitToast);
    try {
      var k = kr();
      if (k && k.openPro) {
        k.openPro();
        var n = document.querySelector('#proNote');
        if (n) { n.textContent = T.gatePro; n.hidden = false; }
      }
    } catch (e) {}
  }

  function cmStartTheme(id) {
    ensureTheme(id, function (items) {
      var T = L();
      if (!items || !items.length) { toast(T.noPlay); return; }
      cm.playing = false; cm.token++;
      clearGap(); stopTick();
      if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
      revokeBlob();
      cm.themeId = id; cm.items = items; cm.idx = 0; cm.phase = 0; cm.elapsed = 0;
      cm.done = false; cm.limited = false; cm.failStreak = 0; cm.srcOffline = false;
      cm.dur = isPro() ? SESSION_SEC : Math.min(SESSION_SEC, dailyLeft());
      cm.open = true;
      try { localStorage.setItem(LS_THEME, id); } catch (e) {}
      closeSheet();
      updateMedia(cm.items[0]);
      if (dailyLeft() <= 0 && !isPro()) { cmGate(); return; }
      renderBar();
      cmPlay();
    });
  }

  function cmCloseBar() {
    cm.playing = false; cm.token++;
    clearGap(); stopTick();
    if (cm.audio) { try { cm.audio.pause(); } catch (e) {} cm.audio = null; }
    revokeBlob();
    cm.open = false; cm.done = false; cm.limited = false; cm.elapsed = 0; cm.phase = 0;
    setMediaState();
    renderBar();
  }

  /* ───────── mini player render ───────── */
  function renderBar() {
    var bar = $('cmBar'); if (!bar) return;
    bar.hidden = !cm.open;
    document.body.classList.toggle('cm-open', !!cm.open);
    if (!cm.open) return;
    var T = L();
    var th = getTheme(cm.themeId);
    var item = cm.items[cm.idx] || null;
    setText('cmBarKicker', th.icon + ' ' + (T['t' + THEME_KEY[th.id]] || th.id));
    bar.setAttribute('aria-label', T.playerKicker + ' · ' + (T['t' + THEME_KEY[th.id]] || th.id));
    setText('cmCount', cm.items.length ? (cm.idx + 1) + ' / ' + cm.items.length : '0 / 0');
    setText('cmKo', item ? item.ko : '');
    setText('cmMean', item ? (item.mean || '') : '');
    var off = $('cmOffBadge'); if (off) { off.hidden = !cm.srcOffline; off.textContent = T.offlineOn; }
    var pr = $('cmProg'); if (pr) pr.style.width = (cm.dur ? Math.min(100, cm.elapsed / cm.dur * 100) : 0).toFixed(2) + '%';
    var ph = $('cmPhase');
    if (ph) {
      var txt;
      if (cm.done) txt = '✓ ' + T.done;
      else if (cm.limited) txt = '🔒 ' + T.limitShort;
      else if (!cm.playing) txt = cm.phase === 1 ? T.phasePaused : T.phasePaused;
      else if (cm.phase === 1) txt = T.phaseGap;
      else if (cm.phase === 2) txt = T.phaseSlow;
      else txt = T.phaseListen;
      ph.textContent = txt;
      ph.classList.toggle('is-live', cm.playing && !cm.done);
    }
    setText('cmTime', fmtTime(Math.max(0, cm.dur - cm.elapsed)));
    var pb = $('cmPlay');
    if (pb) {
      pb.textContent = (cm.playing ? '⏸ ' : '▶ ') + (cm.playing ? T.pause : T.resume);
      pb.setAttribute('aria-label', cm.playing ? T.pause : T.resume);
    }
    setText('cmPrevTxt', T.prev); setText('cmNextTxt', T.next);
    var sc = $('cmShareCur'); if (sc) sc.setAttribute('aria-label', T.shareAria);
    setText('cmShareCurTxt', T.share);
    var cl = $('cmClose'); if (cl) cl.setAttribute('aria-label', 'Close');
  }

  /* ───────── sheet: themes + offline pack ───────── */
  function openSheet() {
    var sh = $('cmSheet'); if (!sh) return;
    sh.hidden = false;
    document.body.classList.add('modal-open');
    cmApplyLang();
    renderThemes();
    THEMES.forEach(function (th) {
      ensureTheme(th.id, function () { var s = $('cmSheet'); if (s && !s.hidden) renderThemes(); });
    });
  }
  function closeSheet() {
    var sh = $('cmSheet'); if (!sh) return;
    sh.hidden = true;
    var anyOpen = false;
    ['proModal', 'searchModal', 'repeatModal', 'srsModal', 'toneQuizModal', 'rpModal', 'cmShareModal'].forEach(function (id) { var m = $(id); if (m && !m.hidden) anyOpen = true; });
    if (!anyOpen) document.body.classList.remove('modal-open');
  }

  function themeKey(id) { var th = getTheme(id); return 't' + THEME_KEY[th.id]; }

  function renderThemes() {
    var host = $('cmThemes'); if (!host) return;
    var T = L();
    var meta = readMeta();
    var html = '';
    THEMES.forEach(function (th) {
      var items = themesCache[th.id];
      var n = items ? items.length : null;
      var m = meta[th.id];
      var pg = progress[th.id];
      html += '<section class="cm-theme" data-cm-theme="' + th.id + '">' +
        '<div class="cm-theme-head">' +
          '<span class="cm-theme-ico" aria-hidden="true">' + th.icon + '</span>' +
          '<div class="cm-theme-txt"><b>' + esc(T[themeKey(th.id)]) + '</b><small>' + esc(T[themeKey(th.id) + 'Sub']) + '</small></div>' +
          '<span class="cm-theme-n">' + (n == null ? '…' : (n + ' ' + esc(T.linesWord))) + '</span>' +
        '</div>';
      if (th.id === 'fav' && items && !items.length) {
        html += '<p class="cm-save-txt" style="margin-top:8px">' + esc(T.favEmpty) + '</p>';
      } else {
        html += '<div class="cm-theme-acts">' +
          '<button class="cm-btn cm-btn-play" type="button" data-cm-play="' + th.id + '"' + (items && !items.length ? ' disabled' : '') + '>' + esc(T.play) + '</button>' +
          (cacheSupported() ? '<button class="cm-btn cm-btn-save" type="button" data-cm-save="' + th.id + '"' + ((m || pg || busy[th.id]) ? ' disabled' : '') + '>' + esc(T.save) + '</button>' : '') +
        '</div>';
        if (pg) {
          var pct = Math.round(pg.done / Math.max(1, pg.total) * 100);
          html += '<div class="cm-save" data-cm-savebox="' + th.id + '"><div class="cm-save-bar"><i style="width:' + pct + '%"></i></div>' +
            '<div class="cm-save-row"><span class="cm-save-txt">' + esc(fmt(T.saving, { n: pg.done, m: pg.total })) + '</span></div></div>';
        } else if (m) {
          html += '<div class="cm-save" data-cm-savebox="' + th.id + '"><div class="cm-save-row"><span class="cm-save-txt is-ok">' + esc(fmt(T.saveDone, { n: m.count, size: fmtSize(m.bytes) })) + '</span>' +
            '<button class="cm-save-del" type="button" data-cm-remove="' + th.id + '">' + esc(T.remove) + '</button></div></div>';
        }
      }
      html += '</section>';
    });
    html += cacheSupported() ? '' : '<p class="cm-offline-note">' + esc(T.offUnsupported) + '</p>';
    host.innerHTML = html;
  }

  function updateSaveBox(id) {
    var host = $('cmThemes'); if (!host) return;
    var box = host.querySelector('[data-cm-savebox="' + id + '"]');
    var T = L(), pg = progress[id], m = readMeta()[id];
    if (!box) { renderThemes(); return; }
    if (pg) {
      var pct = Math.round(pg.done / Math.max(1, pg.total) * 100);
      box.innerHTML = '<div class="cm-save-bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="cm-save-row"><span class="cm-save-txt">' + esc(fmt(T.saving, { n: pg.done, m: pg.total })) + '</span></div>';
    } else if (m) {
      box.innerHTML = '<div class="cm-save-row"><span class="cm-save-txt is-ok">' + esc(fmt(T.saveDone, { n: m.count, size: fmtSize(m.bytes) })) + '</span>' +
        '<button class="cm-save-del" type="button" data-cm-remove="' + id + '">' + esc(T.remove) + '</button></div>';
    }
  }

  function cmSaveTheme(id) {
    if (busy[id]) return;
    if (!cacheSupported()) { toast(L().offUnsupported); return; }
    var T = L();
    ensureTheme(id, function (items) {
      if (!items || !items.length) { toast(L().noPlay); return; }
      var urls = [], seen = {};
      items.forEach(function (it) { if (it.url && !seen[it.url]) { seen[it.url] = 1; urls.push(it.url); } });
      busy[id] = true;
      progress[id] = { done: 0, total: urls.length };
      renderThemes();
      var saved = [], bytes = 0, fails = 0;
      caches.open(CACHE_NAME).then(function (cache) {
        return (function step(i) {
          if (i >= urls.length) return Promise.resolve();
          var u = urls[i];
          return cache.match(u).then(function (hit) {
            if (hit) {
              return hit.blob().then(function (b) { bytes += b.size; saved.push(u); });
            }
            return fetch(u, { mode: 'cors', credentials: 'omit' }).then(function (res) {
              if (!res || !res.ok) throw new Error('http');
              return res.clone().blob().then(function (b) {
                return cache.put(u, res).then(function () { bytes += b.size; saved.push(u); });
              });
            });
          }).catch(function () { fails++; }).then(function () {
            progress[id].done = i + 1;
            updateSaveBox(id);
            return step(i + 1);
          });
        })(0);
      }).then(function () {
        delete progress[id]; delete busy[id];
        if (saved.length) {
          var meta = readMeta();
          meta[id] = { savedAt: Date.now(), count: saved.length, bytes: bytes, urls: saved };
          writeMeta(meta);
          if (fails === 0) toast(fmt(T.saveDone, { n: saved.length, size: fmtSize(bytes) }));
          else toast(T.saveFail);
        } else {
          toast(T.saveFail);
        }
        renderThemes();
      }).catch(function () {
        delete progress[id]; delete busy[id];
        toast(T.saveFail);
        renderThemes();
      });
    });
  }

  function cmRemoveTheme(id) {
    var meta = readMeta();
    var m = meta[id];
    if (!m) { renderThemes(); return; }
    var T = L();
    var urls = m.urls || [];
    var done = function () { delete meta[id]; writeMeta(meta); renderThemes(); toast(T.removeDone); };
    if (!cacheSupported()) { done(); return; }
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(urls.map(function (u) { return cache.delete(u).catch(function () {}); }));
    }).then(done).catch(done);
  }

  /* ───────── story card (canvas 1080 × 1920 · 9:16) ───────── */
  var CM_FONT_B = CM_FONT;
  var shareFull = null, shareBlob = null, shareInfo = null, shareImg = null, shareImgTried = false, shareGen = 0;
  var CM_STORY_FILE = STORY_FILE;

  function loadShareLogo() {
    if (shareImg || shareImgTried) return;
    shareImgTried = true;
    var im = new Image();
    im.onload = function () { shareImg = im; if (shareInfo) { drawShare(shareInfo); } };
    im.onerror = function () { shareImg = null; shareImgTried = false; };
    im.src = 'assets/malpop-3d-handflag-korean-256.webp';
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function wrapLines(c, text, maxW) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s) return [];
    var lines = [], cur = '';
    var words = s.split(' ');
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      var trial = cur ? cur + ' ' + word : word;
      if (c.measureText(trial).width <= maxW) { cur = trial; continue; }
      if (cur) { lines.push(cur); cur = ''; }
      if (c.measureText(word).width <= maxW) { cur = word; continue; }
      var part = '';
      for (var i = 0; i < word.length; i++) {
        var ch = word.charAt(i);
        var tr = part + ch;
        if (c.measureText(tr).width <= maxW || !part) part = tr;
        else { lines.push(part); part = ch; }
      }
      cur = part;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function fitBlock(c, text, maxW, maxLines, weight, sizes, maxH) {
    for (var i = 0; i < sizes.length; i++) {
      var sz = sizes[i];
      c.font = weight + ' ' + sz + 'px ' + CM_FONT_B;
      var lines = wrapLines(c, text, maxW);
      var lh = Math.round(sz * 1.24);
      if (lines.length <= maxLines && lines.length * lh <= maxH) return { size: sz, lh: lh, lines: lines };
    }
    var last = sizes[sizes.length - 1];
    c.font = weight + ' ' + last + 'px ' + CM_FONT_B;
    var ls = wrapLines(c, text, maxW).slice(0, maxLines);
    return { size: last, lh: Math.round(last * 1.24), lines: ls };
  }

  function drawShare(info) {
    if (!info || !info.ko) return;
    var W = 1080, H = 1920;
    if (!shareFull) { shareFull = document.createElement('canvas'); shareFull.width = W; shareFull.height = H; }
    var c = shareFull.getContext('2d');
    var cx = W / 2;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';

    /* cream ground + soft coral glow */
    c.fillStyle = '#FAF7F2'; c.fillRect(0, 0, W, H);
    try {
      var g = c.createRadialGradient(W - 40, 40, 20, W - 40, 40, 620);
      g.addColorStop(0, 'rgba(201,65,43,0.10)'); g.addColorStop(1, 'rgba(201,65,43,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, 760);
    } catch (e) {}

    /* mascot seal */
    var my0 = 150, mr = 92;
    c.save();
    c.beginPath(); c.arc(cx, my0 + mr, mr, 0, Math.PI * 2); c.closePath();
    c.fillStyle = '#FFFFFF'; c.fill();
    c.strokeStyle = '#EADFCB'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(cx, my0 + mr, mr - 10, 0, Math.PI * 2); c.clip();
    if (shareImg) { try { c.drawImage(shareImg, cx - 96, my0 + mr - 96, 192, 192); } catch (e) {} }
    c.restore();

    /* brand wordmark: MalPop Korean */
    var by = 452;
    c.font = '900 58px ' + CM_FONT_B;
    var segs = [{ t: 'Mal', col: '#15243F' }, { t: 'Pop', col: '#C9412B' }, { t: ' Korean', col: '#15243F' }];
    var tw = 0, i;
    for (i = 0; i < segs.length; i++) tw += c.measureText(segs[i].t).width;
    var bx = cx - tw / 2;
    c.textAlign = 'left';
    for (i = 0; i < segs.length; i++) { c.fillStyle = segs[i].col; c.fillText(segs[i].t, bx, by); bx += c.measureText(segs[i].t).width; }
    c.textAlign = 'center';

    /* eyebrow */
    var eyebrow = 'S T O R Y   C A R D';
    c.fillStyle = '#C9412B'; c.font = '800 26px ' + CM_FONT_B;
    c.fillText(eyebrow, cx, 508);

    /* white card */
    var cardX = 72, cardY = 566, cardW = 936, cardH = 928;
    roundRect(c, cardX, cardY, cardW, cardH, 54);
    c.fillStyle = '#FFFFFF'; c.fill();
    c.strokeStyle = '#EFE5D3'; c.lineWidth = 4; c.stroke();

    var innerW = cardW - 136;
    var kb = fitBlock(c, info.ko, innerW, 4, '900', [104, 96, 88, 80, 72, 64, 56, 48], 520);
    var pb = info.phon ? fitBlock(c, info.phon, innerW, 2, '600', [38, 34, 30, 26], 140) : null;
    var mb = info.mean ? fitBlock(c, info.mean, innerW, 3, '700', [46, 42, 38, 34, 30], 330) : null;
    var totalH = 7 + 54 + kb.lines.length * kb.lh;
    if (pb) totalH += 52 + pb.lines.length * pb.lh;
    if (mb) totalH += (pb ? 46 : 52) + 3 + 56 + mb.lines.length * mb.lh;
    var y = cardY + Math.max(88, Math.round((cardH - totalH) / 2));
    /* coral rule */
    c.fillStyle = '#C9412B';
    roundRect(c, cx - 42, y, 84, 7, 3.5); c.fill();
    y += 7 + 54;

    /* Korean line */
    c.fillStyle = '#15243F'; c.font = '900 ' + kb.size + 'px ' + CM_FONT_B;
    for (i = 0; i < kb.lines.length; i++) c.fillText(kb.lines[i], cx, y + kb.size * 0.86 + i * kb.lh);
    y += kb.lines.length * kb.lh + 52;

    /* phonetic */
    if (pb) {
      c.fillStyle = '#4E5B73'; c.font = '600 ' + pb.size + 'px ' + CM_FONT_B;
      for (i = 0; i < pb.lines.length; i++) c.fillText(pb.lines[i], cx, y + pb.size * 0.84 + i * pb.lh);
      y += pb.lines.length * pb.lh + 46;
    }

    /* divider + meaning */
    if (mb) {
      if (!pb) y += 6;
      c.fillStyle = '#E7DBC7'; c.fillRect(cx - 70, y, 140, 3);
      y += 3 + 56;
      c.fillStyle = '#15243F'; c.font = '700 ' + mb.size + 'px ' + CM_FONT_B;
      for (i = 0; i < mb.lines.length; i++) c.fillText(mb.lines[i], cx, y + mb.size * 0.84 + i * mb.lh);
    }

    /* navy footer band */
    c.fillStyle = '#15243F'; c.fillRect(0, 1622, W, H - 1622);
    c.fillStyle = '#C9412B'; roundRect(c, cx - 30, 1622 - 4, 60, 8, 4); c.fill();
    c.textAlign = 'center';
    c.fillStyle = '#FAF7F2'; c.font = '800 50px ' + CM_FONT_B;
    c.fillText('ko.malpop.com', cx, 1742);
    c.fillStyle = 'rgba(250,247,242,0.72)'; c.font = '600 30px ' + CM_FONT_B;
    c.fillText('by ONVIA · MalPop Korean', cx, 1798);

    /* preview */
    var pv = $('cmShareCanvas');
    if (pv) {
      var pc = pv.getContext('2d');
      pc.clearRect(0, 0, pv.width, pv.height);
      pc.drawImage(shareFull, 0, 0, pv.width, pv.height);
    }
    shareBlob = null;
    var myGen = ++shareGen;
    try { shareFull.toBlob(function (b) { if (myGen === shareGen) shareBlob = b; }, 'image/png'); } catch (e) { shareBlob = null; }
  }

  function openShare(info) {
    if (!info || !info.ko) return;
    shareInfo = { ko: info.ko, phon: info.phon || '', mean: info.mean || '' };
    var m = $('cmShareModal'); if (!m) return;
    cmApplyLang();
    setText('cmShareStatus', '');
    drawShare(shareInfo);
    loadShareLogo();
    m.hidden = false;
    document.body.classList.add('modal-open');
  }
  function closeShare() {
    var m = $('cmShareModal'); if (!m) return;
    m.hidden = true;
    var anyOpen = false;
    ['proModal', 'searchModal', 'repeatModal', 'srsModal', 'toneQuizModal', 'rpModal', 'cmSheet'].forEach(function (id) { var e = $(id); if (e && !e.hidden) anyOpen = true; });
    if (!anyOpen) document.body.classList.remove('modal-open');
  }
  function shareFileName() { return 'malpop-korean-story-' + todayStr() + '.png'; }
  function triggerDownload(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name || CM_STORY_FILE; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 3000);
  }
  function cmShareSave() {
    var T = L();
    if (!shareFull || !shareInfo) return;
    var go = function (blob) {
      if (!blob) { setText('cmShareStatus', T.shareErr); return; }
      shareBlob = blob;
      triggerDownload(blob, shareFileName());
      setText('cmShareStatus', T.imgSaved);
    };
    /* always encode the current canvas (never a stale blob from before the mascot image loaded) */
    try { shareFull.toBlob(function (b) { go(b); }, 'image/png'); } catch (e) { setText('cmShareStatus', T.shareErr); }
  }
  function cmShareSend() {
    var T = L();
    if (!shareFull || !shareInfo) return;
    var send = function (blob) {
      if (!blob) { setText('cmShareStatus', T.shareErr); return; }
      shareBlob = blob;
      var file = null;
      try { file = new File([blob], shareFileName(), { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          var p = navigator.share({ files: [file], title: 'MalPop Korean', text: shareInfo.ko + ' — ko.malpop.com' });
          if (p && p.then) p.then(function () { setText('cmShareStatus', T.shared); }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            triggerDownload(blob, shareFileName()); setText('cmShareStatus', T.shareFallback);
          });
          return;
        } catch (e) {}
      }
      triggerDownload(blob, shareFileName()); setText('cmShareStatus', T.shareFallback);
    };
    try { shareFull.toBlob(function (b) { send(b); }, 'image/png'); } catch (e) { setText('cmShareStatus', T.shareErr); }
  }

  /* ───────── extract { ko, phon, mean } from a rendered card ───────── */
  function tx(el) { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function cmExtract(el) {
    if (!el) return null;
    if (el.classList && el.classList.contains('is-locked')) return null;
    var ko = '', phon = '', mean = '';
    if (el.classList && el.classList.contains('cmp-row')) {
      ko = tx(el.querySelector('.cmp-ko'));
      phon = tx(el.querySelector('.phonetic'));
      var cc = el.closest ? el.closest('.cmp-card') : null;
      mean = cc ? tx(cc.querySelector('.cmp-title')) : '';
    } else if (el.classList && el.classList.contains('place-card')) {
      ko = tx(el.querySelector('.pc-ko-line'));
      phon = tx(el.querySelector('.pc-rom'));
      mean = tx(el.querySelector('.pc-transit-en'));
    } else {
      ko = tx(el.querySelector('.hangul'));
      phon = tx(el.querySelector('.phonetic'));
      mean = tx(el.querySelector('.meaning')) || tx(el.querySelector('.parity-en')) || tx(el.querySelector('.tone-en')) || tx(el.querySelector('.ex-mean'));
    }
    if (!ko) return null;
    return { ko: ko, phon: phon, mean: mean };
  }

  /* ───────── share icon on every card (zero layout cost: sits in .card-top / action row) ───────── */
  function makeShareIco(extra) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cm-sh-ico' + (extra ? ' ' + extra : '');
    b.setAttribute('data-cm-share', '1');
    b.innerHTML = SHARE_SVG;
    return b;
  }
  function decorateCard(card) {
    if (!card || !card.classList) return;
    if (card.getAttribute('data-cm-deco') === '1') return;
    if (card.classList.contains('is-locked')) return;
    var info = cmExtract(card);
    if (!info) return;
    if (card.classList.contains('cmp-row')) {
      if (!card.parentNode) return;
      var lb = card.querySelector('.cmp-listen');
      if (!lb) return;
      card.setAttribute('data-cm-deco', '1');
      card.classList.add('cm-sh-row');
      var b0 = makeShareIco();
      b0.setAttribute('aria-label', L().shareAria);
      b0.title = L().share;
      lb.parentNode.insertBefore(b0, lb.nextSibling);
      return;
    }
    var top = card.querySelector('.card-top');
    if (top) {
      card.setAttribute('data-cm-deco', '1');
      var b1 = makeShareIco();
      b1.setAttribute('aria-label', L().shareAria);
      b1.title = L().share;
      top.appendChild(b1);
      return;
    }
    var acts = card.querySelector('.actions');
    if (acts) {
      card.setAttribute('data-cm-deco', '1');
      var b2 = document.createElement('button');
      b2.type = 'button';
      b2.className = 'act cm-sh-ico cm-sh-act';
      b2.style.width = 'auto'; b2.style.borderRadius = '13px'; b2.style.padding = '8px 10px';
      b2.setAttribute('data-cm-share', '1');
      b2.setAttribute('aria-label', L().shareAria);
      b2.title = L().share;
      b2.innerHTML = SHARE_SVG;
      acts.appendChild(b2);
    }
  }
  function scanRoot(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('article.card, .cmp-row')) decorateCard(root);
    if (!root.querySelectorAll) return;
    var list = root.querySelectorAll('article.card, .cmp-row');
    for (var i = 0; i < list.length; i++) decorateCard(list[i]);
  }
  function initDecorator() {
    var main = document.querySelector('main') || document.body;
    scanRoot(main);
    if (!window.MutationObserver) return;
    var pend = false, queue = [];
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var add = muts[i].addedNodes;
        for (var j = 0; j < add.length; j++) { if (add[j].nodeType === 1) queue.push(add[j]); }
      }
      if (pend || !queue.length) return;
      pend = true;
      setTimeout(function () {
        pend = false;
        var q = queue; queue = [];
        for (var k = 0; k < q.length; k++) { try { scanRoot(q[k]); } catch (e) {} }
      }, 40);
    });
    try { mo.observe(main, { childList: true, subtree: true }); } catch (e) {}
  }

  /* ───────── static UI injection ───────── */
  function injectUI() {
    var mount = $('cmEntryMount');
    if (mount) {
      mount.innerHTML = '<button class="cm-entry-btn" id="cmEntryBtn" type="button">' +
        '<span class="cm-entry-ico" aria-hidden="true">🚇</span>' +
        '<span class="cm-entry-txt"><b id="cmEntryTitle"></b><small id="cmEntrySub"></small></span>' +
        '<span class="cm-entry-go" aria-hidden="true">›</span></button>';
    }
    if (!document.body) return;
    document.body.insertAdjacentHTML('beforeend',
      /* theme sheet */
      '<div class="modal" id="cmSheet" hidden>' +
        '<div class="modal-backdrop" data-close="cmSheet"></div>' +
        '<div class="sheet cm-sheet" role="dialog" aria-modal="true" aria-labelledby="cmSheetTitle">' +
          '<div class="sheet-grip"></div>' +
          '<button class="sheet-close" type="button" data-close="cmSheet" aria-label="Close">✕</button>' +
          '<span class="cm-kicker">MALPOP KOREAN · COMMUTE 10</span>' +
          '<h2 class="cm-title" id="cmSheetTitle"></h2>' +
          '<p class="cm-sub" id="cmSheetSub"></p>' +
          '<div class="cm-themes" id="cmThemes"></div>' +
          '<p class="cm-offline-note" id="cmOfflineNote"></p>' +
        '</div>' +
      '</div>' +
      /* mini player */
      '<div class="cm-bar" id="cmBar" hidden role="region" aria-label="Commute 10">' +
        '<div class="cm-inner">' +
          '<div class="cm-head">' +
            '<span class="cm-bar-kicker" id="cmBarKicker"></span>' +
            '<span class="cm-off" id="cmOffBadge" hidden></span>' +
            '<span class="cm-count" id="cmCount">0 / 0</span>' +
            '<button class="cm-x" id="cmClose" type="button" aria-label="Close">✕</button>' +
          '</div>' +
          '<div class="cm-now">' +
            '<p class="cm-ko notranslate" id="cmKo" lang="ko" translate="no"></p>' +
            '<p class="cm-mean notranslate" id="cmMean" translate="no"></p>' +
          '</div>' +
          '<div class="cm-progress" aria-hidden="true"><i id="cmProg"></i></div>' +
          '<div class="cm-meta"><span class="cm-phase" id="cmPhase"></span><span class="cm-time" id="cmTime">10:00</span></div>' +
          '<div class="cm-ctrls">' +
            '<button class="cm-btn2" id="cmPrev" type="button"><span aria-hidden="true">◀</span> <span id="cmPrevTxt"></span></button>' +
            '<button class="cm-btn2 cm-play" id="cmPlay" type="button"></button>' +
            '<button class="cm-btn2" id="cmNext" type="button"><span id="cmNextTxt"></span> <span aria-hidden="true">▶</span></button>' +
            '<button class="cm-btn2 cm-share-cur" id="cmShareCur" type="button">' + SHARE_SVG + '<span id="cmShareCurTxt"></span></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      /* story card modal */
      '<div class="modal" id="cmShareModal" hidden>' +
        '<div class="modal-backdrop" data-close="cmShareModal"></div>' +
        '<div class="sheet cm-share-sheet" role="dialog" aria-modal="true" aria-labelledby="cmShareTitle">' +
          '<div class="sheet-grip"></div>' +
          '<button class="sheet-close" type="button" data-close="cmShareModal" aria-label="Close">✕</button>' +
          '<span class="cm-kicker" id="cmShareKicker">9:16 · 1080 × 1920</span>' +
          '<h2 class="cm-title" id="cmShareTitle"></h2>' +
          '<p class="cm-sub" id="cmShareSub"></p>' +
          '<div class="cm-share-prev"><canvas id="cmShareCanvas" width="270" height="480" role="img"></canvas></div>' +
          '<div class="cm-share-acts">' +
            '<button class="cm-btn cm-btn-play" id="cmShareSave" type="button"></button>' +
            '<button class="cm-btn cm-btn-save" id="cmShareSend" type="button"></button>' +
          '</div>' +
          '<p class="cm-share-status" id="cmShareStatus" role="status" aria-live="polite"></p>' +
        '</div>' +
      '</div>');
  }

  /* ───────── language sync ───────── */
  function cmApplyLang() {
    var T = L();
    if ($('cmEntryTitle')) {
      setText('cmEntryTitle', T.entryTitle);
      setText('cmEntrySub', T.entrySub);
      var eb = $('cmEntryBtn'); if (eb) eb.setAttribute('aria-label', T.entryTitle + ' — ' + T.entrySub);
    }
    setText('cmSheetTitle', T.sheetTitle);
    setText('cmSheetSub', T.sheetSub);
    setText('cmOfflineNote', T.offNote);
    setText('cmShareTitle', T.shareTitle);
    setText('cmShareSub', T.shareSub);
    setText('cmShareSave', T.saveImg);
    setText('cmShareSend', T.shareImg);
    var cv = $('cmShareCanvas'); if (cv) cv.setAttribute('aria-label', T.shareTitle);
    var sh = $('cmSheet'); if (sh && !sh.hidden) renderThemes();
    if (cm.open) renderBar();
    /* refresh title/aria of injected share icons */
    var Ls = T;
    var icos = document.querySelectorAll('[data-cm-share][aria-label]');
    for (var i = 0; i < icos.length; i++) { icos[i].setAttribute('aria-label', Ls.shareAria); icos[i].title = Ls.share; }
  }

  /* ───────── events ───────── */
  function onDocClick(ev) {
    var tgt = ev.target instanceof Element ? ev.target : null;
    if (!tgt) return;
    var el;
    if (tgt.closest('#cmEntryBtn')) { openSheet(); return; }
    if ((el = tgt.closest('[data-cm-play]'))) { ev.preventDefault(); cmStartTheme(el.getAttribute('data-cm-play')); return; }
    if ((el = tgt.closest('[data-cm-save]'))) { ev.preventDefault(); cmSaveTheme(el.getAttribute('data-cm-save')); return; }
    if ((el = tgt.closest('[data-cm-remove]'))) { ev.preventDefault(); cmRemoveTheme(el.getAttribute('data-cm-remove')); return; }
    if ((el = tgt.closest('[data-cm-share]'))) {
      ev.preventDefault(); ev.stopPropagation();
      var host = el.closest('article.card, .cmp-row');
      if (host) openShare(cmExtract(host));
      return;
    }
    if (tgt.closest('#cmPlay')) { cmToggle(); return; }
    if (tgt.closest('#cmNext')) { cmStep(1); return; }
    if (tgt.closest('#cmPrev')) { cmStep(-1); return; }
    if (tgt.closest('#cmClose')) { cmCloseBar(); return; }
    if (tgt.closest('#cmShareCur')) { if (cm.items[cm.idx]) openShare(cm.items[cm.idx]); return; }
    if (tgt.closest('#cmShareSave')) { cmShareSave(); return; }
    if (tgt.closest('#cmShareSend')) { cmShareSend(); return; }
    var langBtn = tgt.closest('.lang-btn[data-lang]');
    if (langBtn) { setTimeout(cmApplyLang, 60); return; }
  }

  /* language sync — the picker calls setLang() from its own sheet, so watch for a change too */
  var lastLang = '';
  function langWatch() {
    var l = lang();
    if (l !== lastLang) { lastLang = l; cmApplyLang(); }
  }

  /* ───────── init ───────── */
  function init() {
    injectUI();
    bindMediaHandlers();
    cmApplyLang();
    lastLang = lang();
    initDecorator();
    try { loadShareLogo(); } catch (e) {}
    document.addEventListener('click', onDocClick, false);
    setInterval(langWatch, 700);
  }

  window.MalPopCommute = {
    onOtherAudio: onOtherAudio,
    openSheet: openSheet,
    closeSheet: closeSheet,
    startTheme: cmStartTheme,
    saveTheme: cmSaveTheme,
    removeTheme: cmRemoveTheme,
    openShare: openShare,
    shareSave: cmShareSave,
    shareSend: cmShareSend,
    play: cmPlay, pause: cmPause, toggle: cmToggle, step: cmStep, close: cmCloseBar,
    extract: cmExtract,
    _draw: drawShare,
    state: function () {
      var meta = readMeta();
      return {
        open: cm.open, themeId: cm.themeId, idx: cm.idx, total: cm.items.length, phase: cm.phase,
        playing: cm.playing, elapsed: cm.elapsed, dur: cm.dur, done: cm.done, limited: cm.limited,
        srcOffline: cm.srcOffline, failStreak: cm.failStreak,
        dailyUsed: readSec(), dailyLeft: dailyLeft(), pro: isPro(),
        cur: cm.items[cm.idx] ? { ko: cm.items[cm.idx].ko, mean: cm.items[cm.idx].mean, phon: cm.items[cm.idx].phon, url: cm.items[cm.idx].url } : null,
        barHidden: $('cmBar') ? $('cmBar').hidden : true,
        barText: ($('cmBar') && !$('cmBar').hidden) ? $('cmBar').innerText : '',
        sheetHidden: $('cmSheet') ? $('cmSheet').hidden : true,
        shareHidden: $('cmShareModal') ? $('cmShareModal').hidden : true,
        shareInfo: shareInfo, shareCanvas: shareFull ? [shareFull.width, shareFull.height] : null,
        shareBlob: !!shareBlob,
        media: (function () {
          try {
            if (!('mediaSession' in navigator)) return null;
            var m = navigator.mediaSession.metadata;
            return { state: navigator.mediaSession.playbackState, title: m ? m.title : '', artist: m ? m.artist : '', album: m ? m.album : '' };
          } catch (e) { return null; }
        })(),
        meta: meta, themes: Object.keys(themesCache).reduce(function (o, k) { o[k] = themesCache[k].length; return o; }, {}),
        shareIcons: document.querySelectorAll('[data-cm-share]').length
      };
    },
    _cacheCount: function () {
      if (!cacheSupported()) return Promise.resolve(-1);
      return caches.open(CACHE_NAME).then(function (c) { return c.keys(); }).then(function (ks) { return ks.length; }).catch(function () { return -2; });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
