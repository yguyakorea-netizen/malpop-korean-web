/* ═════════════════════════════════════════════════════════════
   MalPop Korean — 🧳 Survival v3.0 (2027-01-02 · korean · Wave 3) · 검색창 + 1줄 카테고리 아코디언 UX
   · 화면: 상단 검색(#sitSearchInput) → 1줄 카테고리 아코디언(#sitAccordion · 기본 전체 접힘) → 하위 상황 칩 → 문장 카드
          → 검색 결과(#sitSearchPanel) · ⭐ 저장됨 행 · 🎧 핸즈프리 · 🚨 긴급번호 · 🖼️ 비상 배경화면은 그대로
   · 데이터: window.__malpopKr.survival() 그대로 (26상황 1,800문장 삭제 0 · audio/ · B2_AUDIO_MAP 무변경)
   · 카드: window.__malpopKr._survCard(it) 재사용 — 🔊 듣기 · 🐢 · 🔁 3회 · ⭐ 저장 · 🔁 복습 · PRO 잠금 그대로
   · 상태: sitQuery(검색어) · sitOpen(그룹) · sitSub(하위 상황) → 🎧 핸즈프리 currentItems() 그대로 동작
   · 11개 UI 언어(ko·ja·zh·es·vi·th·fr·de·id·pt·en): 그룹명 · 1줄 요약 · 검색 결과 · 빈 결과 · 칩 라벨 모두 API.getLang() 으로 전환
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function boot() {
  var API = window.__malpopKr;
  if (!API || typeof API.survival !== 'function') return false;
  var SITE = 'korean';
  var PAGE = 12;

  /* ── 카테고리 묶음 (사이트별 · 상황 100% 한 번씩 · 중복 0 · 누락 0) ── */
  var SITE_GROUPS = {"korean": [{"key": "arrive", "icon": "✈️", "tint": "sky", "cats": ["airport", "cityhall"]}, {"key": "stay", "icon": "🏨", "tint": "coral", "cats": ["hotel", "housing", "camping"]}, {"key": "food", "icon": "☕", "tint": "gold", "cats": ["cafe", "store"]}, {"key": "move", "icon": "🚇", "tint": "sky", "cats": ["travel", "car"]}, {"key": "shop", "icon": "🛍️", "tint": "pink", "cats": ["shopping", "beauty", "phone", "telecom"]}, {"key": "help", "icon": "🏥", "tint": "mint", "cats": ["emergency", "hospital"]}, {"key": "fun", "icon": "🎬", "tint": "violet", "cats": ["drama", "flirting", "nightlife", "sightseeing", "gym"]}, {"key": "daily", "icon": "🏢", "tint": "sand", "cats": ["polite", "work", "bank", "parcels", "campus", "pets"]}]};

  /* ── 그룹명 · 1줄 요약 서브타이틀 (11 UI 언어 · 사이트별) ── */
  var GROUP_TEXT_ALL = {"korean": {"ko": {"arrive": ["출발·입국·첫 절차", "공항, 입국심사, 시청·출입국, 체류 서류…"], "stay": ["호텔·집·캠핑", "체크인, 객실 문제, 임대·이사, 등산·캠핑…"], "food": ["카페·편의점", "커피 주문, 간식, 배달, 편의점 택배…"], "move": ["지하철·택시·자동차", "지하철·버스, 길 찾기, 택시, 주차, 교통 규칙…"], "shop": ["쇼핑·뷰티·SIM", "가격·택스리펀드, 미용실·네일, 전화, SIM·요금…"], "help": ["약국·병원·119", "증상, 약국, 병원, 응급 상황, 도움 요청…"], "fun": ["K드라마·연애·관광", "K드라마 리액션, 플러팅, 나이트라이프, 사진, 관광, 헬스장…"], "daily": ["직장·학교·일상", "높임말·반말, 직장·학교, 은행, 택배, 캠퍼스, 반려동물…"]}, "ja": {"arrive": ["到着・最初の手続き", "空港、入国審査、市役所、外国人登録の手続き…"], "stay": ["ホテル・住まい・キャンプ", "チェックイン、部屋のトラブル、賃貸・引っ越し、登山・キャンプ…"], "food": ["カフェ・コンビニ", "コーヒーの注文、おやつ、配送、コンビニでの荷物…"], "move": ["地下鉄・タクシー・車", "地下鉄・バス、道案内、タクシー、駐車、交通ルール…"], "shop": ["ショッピング・美容・SIM", "値段・免税還付、美容室・ネイル、電話、SIM・料金…"], "help": ["薬局・病院・119", "症状、薬局、病院、緊急時、助けを呼ぶ…"], "fun": ["Kドラマ・デート・観光", "Kドラマ風リアクション、デート、夜遊び、撮影、観光、ジム…"], "daily": ["仕事・学校・日常生活", "敬語とタメ語、仕事・学校、銀行、宅配、キャンパス、ペット…"]}, "zh": {"arrive": ["抵达与入境手续", "机场、入境审查、区公所、居留手续…"], "stay": ["酒店·住房·露营", "入住、房间问题、租房搬家、登山露营…"], "food": ["咖啡·便利店", "点咖啡、零食、外卖、便利店寄收件…"], "move": ["地铁·出租车·汽车", "地铁公交、问路、打车、停车、交通规则…"], "shop": ["购物·美妆·SIM", "价格与退税、美发美甲、打电话、SIM卡与账单…"], "help": ["药店·医院·119", "症状、药店、医院、紧急情况、呼救…"], "fun": ["韩剧·约会·观光", "韩剧反应、心动约会、夜生活、拍照、观光、健身…"], "daily": ["工作·学校·日常生活", "敬语与半语、工作与学校、银行、快递、校园、宠物…"]}, "es": {"arrive": ["Llegada y primeros trámites", "Aeropuerto, inmigración, ayuntamiento, papeles de residencia…"], "stay": ["Hotel, vivienda y camping", "Check-in, problemas de habitación, alquiler, mudanza, camping…"], "food": ["Café y tienda 24h", "Pedir café, snacks, delivery, paquetes en la tienda…"], "move": ["Metro, taxi y coche", "Metro y bus, direcciones, taxi, aparcamiento, normas de tráfico…"], "shop": ["Compras, belleza y SIM", "Precios y devolución de IVA, salón y uñas, llamadas, SIM y facturas…"], "help": ["Farmacia, hospital y 119", "Síntomas, farmacia, hospital, urgencias, pedir ayuda…"], "fun": ["K-drama, citas y turismo", "Reacciones de K-drama, flirtear, ocio nocturno, fotos, turismo, gimnasio…"], "daily": ["Trabajo, escuela y día a día", "Cortesía vs informal, trabajo y escuela, banco, paquetes, campus, mascotas…"]}, "vi": {"arrive": ["Đến nơi & thủ tục đầu tiên", "Sân bay, nhập cảnh, ủy ban, giấy tờ cư trú…"], "stay": ["Khách sạn, nhà & cắm trại", "Nhận phòng, sự cố phòng, thuê nhà, chuyển nhà, leo núi & cắm trại…"], "food": ["Cà phê & cửa hàng tiện lợi", "Gọi cà phê, đồ ăn vặt, giao hàng, gửi nhận bưu kiện…"], "move": ["Tàu điện, taxi & ô tô", "Tàu điện & xe buýt, chỉ đường, taxi, đỗ xe, luật giao thông…"], "shop": ["Mua sắm, làm đẹp & SIM", "Giá cả & hoàn thuế, salon & móng, gọi điện, SIM & hóa đơn…"], "help": ["Nhà thuốc, bệnh viện & 119", "Triệu chứng, nhà thuốc, bệnh viện, khẩn cấp, gọi cứu trợ…"], "fun": ["Phim Hàn, hẹn hò & du lịch", "Phản ứng kiểu phim Hàn, thả thính, đi chơi đêm, chụp ảnh, tham quan, gym…"], "daily": ["Công việc, trường & đời sống", "Kính ngữ vs thân mật, việc làm & trường học, ngân hàng, bưu kiện, ký túc, thú cưng…"]}, "th": {"arrive": ["ถึงสนามบิน-ขั้นแรก", "สนามบิน ตรวจคนเข้าเมือง ศาลาว่าการ เอกสารพำนัก…"], "stay": ["โรงแรม-บ้าน-แคมป์ปิ้ง", "เช็กอิน ปัญหาห้องพัก เช่าบ้าน ย้ายบ้าน เดินป่า-แคมป์ปิ้ง…"], "food": ["คาเฟ่-ร้านสะดวกซื้อ", "สั่งกาแฟ ขนม ส่งของ ฝาก-รับพัสดุที่ร้านสะดวกซื้อ…"], "move": ["รถไฟใต้ดิน-แท็กซี่-รถยนต์", "รถไฟ-รถเมล์ ถามทาง แท็กซี่ ที่จอดรถ กฎจราจร…"], "shop": ["ช้อปปิ้ง-ความงาม-SIM", "ราคา-คืนภาษี ร้านทำผม-ทำเล็บ โทรศัพท์ SIM-ค่าโทร…"], "help": ["ร้านยา-โรงพยาบาล-119", "อาการ ร้านยา โรงพยาบาล ฉุกเฉิน เรียกความช่วยเหลือ…"], "fun": ["ซีรีส์เกาหลี-เดต-เที่ยว", "รีแอ็กชันแบบซีรีส์เกาหลี จีบกัน ไนต์ไลฟ์ ถ่ายรูป เที่ยวชม ฟิตเนส…"], "daily": ["งาน-โรงเรียน-ชีวิตประจำวัน", "สุภาพกับกันเอง งาน-โรงเรียน ธนาคาร พัสดุ มหาวิทยาลัย สัตว์เลี้ยง…"]}, "fr": {"arrive": ["Arrivée et premières démarches", "Aéroport, immigration, mairie, papiers de séjour…"], "stay": ["Hôtel, logement et camping", "Arrivée, problèmes de chambre, location, déménagement, randonnée…"], "food": ["Café et supérette", "Commander un café, des snacks, une livraison, un colis…"], "move": ["Métro, taxi et voiture", "Métro et bus, itinéraire, taxi, stationnement, code de la route…"], "shop": ["Achats, beauté et SIM", "Prix et détaxe, salon et ongles, appels, SIM et factures…"], "help": ["Pharmacie, hôpital et 119", "Symptômes, pharmacie, hôpital, urgence, appeler à l’aide…"], "fun": ["K-drama, rendez-vous et visite", "Réactions K-drama, drague, sorties, photos, visite, salle de sport…"], "daily": ["Travail, école et quotidien", "Poli vs familier, travail et école, banque, colis, campus, animaux…"]}, "de": {"arrive": ["Ankunft & erste Schritte", "Flughafen, Einreise, Rathaus, Aufenthaltspapiere…"], "stay": ["Hotel, Wohnen & Camping", "Check-in, Zimmerprobleme, Miete, Umzug, Wandern & Camping…"], "food": ["Café & Convenience Store", "Kaffee bestellen, Snacks, Lieferung, Pakete im Laden…"], "move": ["U-Bahn, Taxi & Auto", "U-Bahn & Bus, Wegbeschreibung, Taxi, Parken, Verkehrsregeln…"], "shop": ["Einkaufen, Beauty & SIM", "Preise & Steuererstattung, Salon & Nägel, Telefonate, SIM & Rechnungen…"], "help": ["Apotheke, Krankenhaus & 119", "Symptome, Apotheke, Krankenhaus, Notfall, um Hilfe rufen…"], "fun": ["K-Drama, Dating & Sightseeing", "K-Drama-Reaktionen, Flirten, Nightlife, Fotos, Sightseeing, Gym…"], "daily": ["Arbeit, Schule & Alltag", "Höflich vs locker, Arbeit & Schule, Bank, Pakete, Campus, Haustiere…"]}, "id": {"arrive": ["Kedatangan & langkah pertama", "Bandara, imigrasi, kantor kota, urusan izin tinggal…"], "stay": ["Hotel, rumah & kemah", "Check-in, masalah kamar, sewa, pindahan, mendaki & kemah…"], "food": ["Kafe & minimarket", "Pesan kopi, camilan, pesan-antar, paket di minimarket…"], "move": ["Subway, taksi & mobil", "Kereta & bus, arah, taksi, parkir, aturan jalan…"], "shop": ["Belanja, kecantikan & SIM", "Harga & refund pajak, salon & kuku, telepon, SIM & tagihan…"], "help": ["Apotek, rumah sakit & 119", "Gejala, apotek, rumah sakit, darurat, minta tolong…"], "fun": ["K-Drama, kencan & wisata", "Reaksi K-drama, PDKT, hiburan malam, foto, wisata, gym…"], "daily": ["Kerja, sekolah & sehari-hari", "Sopan vs santai, kerja & sekolah, bank, paket, kampus, hewan peliharaan…"]}, "pt": {"arrive": ["Chegada e primeiros passos", "Aeroporto, imigração, prefeitura, documentos de residência…"], "stay": ["Hotel, moradia e camping", "Check-in, problemas no quarto, aluguel, mudança, trilha e camping…"], "food": ["Café e loja de conveniência", "Pedir café, lanches, delivery, encomendas na loja…"], "move": ["Metrô, táxi e carro", "Metrô e ônibus, direções, táxi, estacionamento, regras de trânsito…"], "shop": ["Compras, beleza e chip", "Preços e reembolso de imposto, salão e unhas, ligações, chip e contas…"], "help": ["Farmácia, hospital e 119", "Sintomas, farmácia, hospital, emergência, pedir ajuda…"], "fun": ["K-drama, paquera e turismo", "Reações de K-drama, paquera, vida noturna, fotos, passeios, academia…"], "daily": ["Trabalho, escola e dia a dia", "Cortesia vs informal, trabalho e escola, banco, encomendas, campus, pets…"]}, "en": {"arrive": ["Arrival & first steps", "Airport, immigration, city hall, residence paperwork…"], "stay": ["Hotel, home & camping", "Check-in, room problems, renting, moving, hiking & camping…"], "food": ["Café & convenience store", "Ordering coffee, snacks, delivery, parcels at the store…"], "move": ["Subway, taxi & car", "Metro & bus, directions, taxi, parking, road rules…"], "shop": ["Shopping, beauty & SIM", "Prices & tax refunds, salon & nails, phone calls, SIM & bills…"], "help": ["Pharmacy, hospital & 119", "Symptoms, pharmacy, hospital, emergency, calling for help…"], "fun": ["K-Drama, dating & sightseeing", "K-drama reactions, flirting, nightlife, photos, sightseeing, gym…"], "daily": ["Work, school & daily life", "Polite vs casual, work & school, bank, parcels, campus, pets…"]}}};
  var GROUP_TEXT = GROUP_TEXT_ALL[SITE] || GROUP_TEXT_ALL.en || {};
  var CAT_NAME_EXTRA = {};

  /* ── 검색 결과 · 빈 결과 · 칩 라벨 (11 UI 언어) ── */
  var UI = {"ko": {"all": "전체", "catAria": "상황 카테고리", "searchAria": "상황·표현 검색", "chipsAria": "{name} 하위 상황", "panelAria": "{name} 문장", "resTitle": "‘{q}’ 검색 결과", "resCount": "상황 {c} · 문장 {n}", "resCatsAria": "일치하는 상황", "emptyTitle": "‘{q}’와 일치하는 표현이 없어요", "emptyBody": "다른 표현이나 상황 이름으로 검색해 보세요. × 를 누르면 카테고리 목록으로 돌아가요.", "resNone": "일치하는 문장은 없지만, 위 상황을 눌러 바로 열어 볼 수 있어요.", "savedName": "저장됨", "savedSub": "⭐ 누른 문장을 한곳에 모아 봐요…", "moreBtn": "더 보기 · {n}개 남음", "emptySaved": "저장한 문장이 아직 없어요 — 문장의 ☆를 누르면 여기 모여요.", "emptyCat": "이 상황에는 아직 문장이 없어요.", "searchPh": "상황·문장 검색…", "clearAria": "검색어 지우기", "starAria": "저장", "starAriaOn": "저장 취소", "starToastOn": "저장했어요 — ⭐ 저장됨에서 모아 볼 수 있어요.", "starToastOff": "저장을 취소했어요."}, "ja": {"all": "すべて", "catAria": "状況カテゴリー", "searchAria": "状況・表現を検索", "chipsAria": "{name}の下位カテゴリー", "panelAria": "{name}のフレーズ", "resTitle": "「{q}」の検索結果", "resCount": "状況 {c} · フレーズ {n}", "resCatsAria": "一致する状況", "emptyTitle": "「{q}」に一致する表現がありません", "emptyBody": "別の表現や状況名で検索してみてください。× を押すとカテゴリー一覧に戻ります。", "resNone": "一致するフレーズはありませんが、上の状況を押せばすぐに開けます。", "savedName": "保存済み", "savedSub": "⭐を付けたフレーズをまとめて見る…", "moreBtn": "もっと見る · 残り {n}", "emptySaved": "保存したフレーズはまだありません — フレーズの☆を押すとここに集まります。", "emptyCat": "このカテゴリーにはまだフレーズがありません。", "searchPh": "状況・フレーズを検索…", "clearAria": "検索をクリア", "starAria": "保存", "starAriaOn": "保存を解除", "starToastOn": "保存しました — ⭐保存済みでまとめて見られます。", "starToastOff": "保存を解除しました。"}, "zh": {"all": "全部", "catAria": "情境分类", "searchAria": "搜索情境与表达", "chipsAria": "{name} 子分类", "panelAria": "{name} 句子", "resTitle": "“{q}” 搜索结果", "resCount": "分类 {c} · 句子 {n}", "resCatsAria": "匹配的分类", "emptyTitle": "没有与“{q}”匹配的表达", "emptyBody": "换一个表达或分类名称试试。按 × 即可返回分类列表。", "resNone": "没有匹配的句子，但可以点上方分类直接打开。", "savedName": "已收藏", "savedSub": "集中查看 ⭐ 收藏的句子…", "moreBtn": "显示更多 · 还剩 {n}", "emptySaved": "还没有收藏的句子 — 点任意句子的 ☆ 就会留在这里。", "emptyCat": "这个分类还没有句子。", "searchPh": "搜索情境与句子…", "clearAria": "清除搜索", "starAria": "收藏", "starAriaOn": "取消收藏", "starToastOn": "已收藏 — 可在 ⭐ 已收藏 中查看。", "starToastOff": "已取消收藏。"}, "es": {"all": "Todo", "catAria": "Categorías de situaciones", "searchAria": "Buscar situaciones y frases", "chipsAria": "Subtemas de {name}", "panelAria": "Frases de {name}", "resTitle": "Resultados para «{q}»", "resCount": "{c} categorías · {n} frases", "resCatsAria": "Categorías coincidentes", "emptyTitle": "No hay frases que coincidan con «{q}»", "emptyBody": "Prueba con otra frase o con el nombre de una situación. Pulsa × para volver a la lista de categorías.", "resNone": "No hay frases coincidentes, pero puedes tocar una situación de arriba para abrirla.", "savedName": "Guardados", "savedSub": "Todas las frases que marcaste con ⭐…", "moreBtn": "Ver más · quedan {n}", "emptySaved": "Aún no hay frases guardadas — toca ☆ en cualquier frase para verla aquí.", "emptyCat": "Aún no hay frases en esta categoría.", "searchPh": "Buscar situaciones y frases…", "clearAria": "Borrar búsqueda", "starAria": "Guardar", "starAriaOn": "Quitar de guardados", "starToastOn": "Guardado — lo verás en ⭐ Guardados.", "starToastOff": "Quitado de guardados."}, "vi": {"all": "Tất cả", "catAria": "Danh mục tình huống", "searchAria": "Tìm tình huống và câu nói", "chipsAria": "Tình huống con của {name}", "panelAria": "Câu của {name}", "resTitle": "Kết quả cho “{q}”", "resCount": "{c} tình huống · {n} câu", "resCatsAria": "Tình huống khớp", "emptyTitle": "Không có câu nào khớp với “{q}”", "emptyBody": "Hãy thử một cách nói khác hoặc tên tình huống. Bấm × để quay lại danh mục.", "resNone": "Không có câu khớp, nhưng bạn có thể bấm vào tình huống ở trên để mở ngay.", "savedName": "Đã lưu", "savedSub": "Tất cả câu bạn đã gắn ⭐…", "moreBtn": "Xem thêm · còn {n}", "emptySaved": "Chưa có câu nào được lưu — nhấn ☆ ở bất kỳ câu nào để gom vào đây.", "emptyCat": "Danh mục này chưa có câu nào.", "searchPh": "Tìm tình huống và câu…", "clearAria": "Xóa tìm kiếm", "starAria": "Lưu", "starAriaOn": "Bỏ lưu", "starToastOn": "Đã lưu — xem trong ⭐ Đã lưu.", "starToastOff": "Đã bỏ lưu."}, "th": {"all": "ทั้งหมด", "catAria": "หมวดหมู่สถานการณ์", "searchAria": "ค้นหาสถานการณ์และวลี", "chipsAria": "สถานการณ์ย่อยของ {name}", "panelAria": "วลีใน {name}", "resTitle": "ผลการค้นหา “{q}”", "resCount": "{c} หมวด · {n} วลี", "resCatsAria": "หมวดที่ตรงกัน", "emptyTitle": "ไม่มีวลีที่ตรงกับ “{q}”", "emptyBody": "ลองค้นหาด้วยคำอื่นหรือชื่อสถานการณ์ แตะ × เพื่อกลับไปยังรายการหมวดหมู่", "resNone": "ไม่มีวลีที่ตรงกัน แต่กดหมวดด้านบนเพื่อเปิดดูได้ทันที", "savedName": "บันทึกไว้", "savedSub": "รวมวลีที่คุณกด ⭐ ไว้…", "moreBtn": "แสดงเพิ่ม · เหลือ {n}", "emptySaved": "ยังไม่มีวลีที่บันทึกไว้ — กด ☆ ที่วลีใดก็ได้เพื่อเก็บไว้ที่นี่", "emptyCat": "หมวดนี้ยังไม่มีวลี", "searchPh": "ค้นหาสถานการณ์และวลี…", "clearAria": "ล้างการค้นหา", "starAria": "บันทึก", "starAriaOn": "ยกเลิกการบันทึก", "starToastOn": "บันทึกแล้ว — ดูได้ที่ ⭐ บันทึกไว้", "starToastOff": "ยกเลิกการบันทึกแล้ว"}, "fr": {"all": "Tout", "catAria": "Catégories de situations", "searchAria": "Rechercher situations et phrases", "chipsAria": "Sous-situations de {name}", "panelAria": "Phrases de {name}", "resTitle": "Résultats pour « {q} »", "resCount": "{c} catégories · {n} phrases", "resCatsAria": "Catégories correspondantes", "emptyTitle": "Aucune phrase ne correspond à « {q} »", "emptyBody": "Essayez une autre expression ou un nom de situation. Appuyez sur × pour revenir aux catégories.", "resNone": "Aucune phrase ne correspond, mais touchez une situation ci-dessus pour l’ouvrir.", "savedName": "Enregistrés", "savedSub": "Toutes les phrases marquées ⭐…", "moreBtn": "Voir plus · {n} restants", "emptySaved": "Aucune phrase enregistrée — touchez ☆ sur une phrase pour la retrouver ici.", "emptyCat": "Aucune phrase dans cette catégorie pour l’instant.", "searchPh": "Rechercher situations et phrases…", "clearAria": "Effacer la recherche", "starAria": "Enregistrer", "starAriaOn": "Retirer des enregistrés", "starToastOn": "Enregistré — retrouvez-le dans ⭐ Enregistrés.", "starToastOff": "Retiré des enregistrés."}, "de": {"all": "Alle", "catAria": "Situationskategorien", "searchAria": "Situationen und Sätze suchen", "chipsAria": "Unterthemen von {name}", "panelAria": "Sätze für {name}", "resTitle": "Ergebnisse für „{q}“", "resCount": "{c} Kategorien · {n} Sätze", "resCatsAria": "Passende Kategorien", "emptyTitle": "Keine Phrase passt zu „{q}“", "emptyBody": "Versuche eine andere Phrase oder einen Situationsnamen. Mit × zurück zur Kategorienliste.", "resNone": "Keine passende Phrase – tippe oben auf eine Kategorie, um sie zu öffnen.", "savedName": "Gespeichert", "savedSub": "Alle mit ⭐ markierten Sätze…", "moreBtn": "Mehr anzeigen · {n} übrig", "emptySaved": "Noch keine gespeicherten Sätze — tippe ☆ auf einen Satz, um ihn hier zu sammeln.", "emptyCat": "In dieser Kategorie gibt es noch keine Sätze.", "searchPh": "Situationen und Sätze suchen…", "clearAria": "Suche löschen", "starAria": "Speichern", "starAriaOn": "Aus Gespeichert entfernen", "starToastOn": "Gespeichert — zu finden unter ⭐ Gespeichert.", "starToastOff": "Aus Gespeichert entfernt."}, "id": {"all": "Semua", "catAria": "Kategori situasi", "searchAria": "Cari situasi dan frasa", "chipsAria": "Subtema {name}", "panelAria": "Frasa {name}", "resTitle": "Hasil untuk “{q}”", "resCount": "{c} kategori · {n} frasa", "resCatsAria": "Kategori cocok", "emptyTitle": "Tidak ada frasa yang cocok dengan “{q}”", "emptyBody": "Coba frasa lain atau nama situasi. Tekan × untuk kembali ke daftar kategori.", "resNone": "Tidak ada frasa yang cocok, tetapi ketuk situasi di atas untuk membukanya.", "savedName": "Tersimpan", "savedSub": "Semua frasa yang kamu beri ⭐…", "moreBtn": "Lihat lebih · tersisa {n}", "emptySaved": "Belum ada frasa tersimpan — ketuk ☆ pada frasa mana pun untuk mengumpulkannya di sini.", "emptyCat": "Belum ada frasa di kategori ini.", "searchPh": "Cari situasi dan frasa…", "clearAria": "Hapus pencarian", "starAria": "Simpan", "starAriaOn": "Hapus dari tersimpan", "starToastOn": "Tersimpan — lihat di ⭐ Tersimpan.", "starToastOff": "Dihapus dari tersimpan."}, "pt": {"all": "Tudo", "catAria": "Categorias de situações", "searchAria": "Buscar situações e frases", "chipsAria": "Subtemas de {name}", "panelAria": "Frases de {name}", "resTitle": "Resultados para “{q}”", "resCount": "{c} categorias · {n} frases", "resCatsAria": "Categorias correspondentes", "emptyTitle": "Nenhuma frase corresponde a “{q}”", "emptyBody": "Tente outra frase ou o nome de uma situação. Toque em × para voltar às categorias.", "resNone": "Não há frases correspondentes, mas toque em uma situação acima para abri-la.", "savedName": "Salvos", "savedSub": "Todas as frases que você marcou com ⭐…", "moreBtn": "Ver mais · faltam {n}", "emptySaved": "Nenhuma frase salva ainda — toque em ☆ em qualquer frase para reuni-la aqui.", "emptyCat": "Ainda não há frases nesta categoria.", "searchPh": "Buscar situações e frases…", "clearAria": "Limpar busca", "starAria": "Salvar", "starAriaOn": "Remover dos salvos", "starToastOn": "Salvo — veja em ⭐ Salvos.", "starToastOff": "Removido dos salvos."}, "en": {"all": "All", "catAria": "Situation categories", "searchAria": "Search situations and phrases", "chipsAria": "{name} sub-topics", "panelAria": "{name} phrases", "resTitle": "Results for “{q}”", "resCount": "{c} categories · {n} phrases", "resCatsAria": "Matching categories", "emptyTitle": "No phrases match “{q}”", "emptyBody": "Try another phrase or situation name. Tap × to go back to the categories.", "resNone": "No matching phrases — tap a category above to open it.", "savedName": "Saved", "savedSub": "All the phrases you starred…", "moreBtn": "Show more · {n} left", "emptySaved": "No saved phrases yet — tap ☆ on any phrase to collect it here.", "emptyCat": "No phrases in this category yet.", "searchPh": "Search situations & phrases…", "clearAria": "Clear search", "starAria": "Save", "starAriaOn": "Remove from saved", "starToastOn": "Saved — find it in ⭐ Saved.", "starToastOff": "Removed from saved."}};

  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5.5 9l6.5 6.5L18.5 9"/></svg>';
  var GROUPS_DEF = SITE_GROUPS[SITE] || [];

  /* ── 모듈 상태 ── */
  var sitOpen = null;       /* 열린 카테고리 key | '__saved' | null(전체 접힘) */
  var sitSub = 'all';       /* 열린 카테고리 안 선택된 하위 상황(cat id) 또는 'all' */
  var sitPages = 1;         /* 열린 카테고리에서 몇 페이지까지 그렸나 */
  var sitSearchPages = 1;   /* 검색 결과에서 몇 페이지까지 그렸나 */
  var sitQuery = '';        /* 검색어 (이 모듈이 단독 보관) */

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function reduceMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function lang() {
    var l = '';
    try { l = String((API.getLang && API.getLang()) || document.documentElement.lang || 'en').toLowerCase().split('-')[0]; } catch (e) { l = 'en'; }
    if (GROUP_TEXT[l]) return l;
    if (GROUP_TEXT.en) return 'en';
    return 'en';
  }
  function ui(key) {
    var l = lang(), d = UI[l] || {}, v = d[key];
    if (v == null) v = (UI.en && UI.en[key] != null) ? UI.en[key] : ((UI.ko && UI.ko[key] != null) ? UI.ko[key] : key);
    return v;
  }
  function uiFmt(key, vars) {
    var s = String(ui(key));
    for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
    return s;
  }
  function gtext(key, idx) {
    var l = lang();
    var row = (GROUP_TEXT[l] && GROUP_TEXT[l][key]) || (GROUP_TEXT.en && GROUP_TEXT.en[key]) || (GROUP_TEXT.ko && GROUP_TEXT.ko[key]) || ['', ''];
    return row[idx] || '';
  }
  function fmtNum(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function apiT(key) { try { var v = API.t(key); return v == null ? '' : String(v); } catch (e) { return ''; } }
  function moreTxt(left) {
    var s = apiT('survMore');
    if (!s || s === 'survMore') s = apiT('moreBtn');
    if (!s || s === 'moreBtn' || !/\{n\}/.test(s)) s = ui('moreBtn');
    return s.replace('{n}', fmtNum(left));
  }
  function emptyTxt(saved) {
    var v = apiT(saved ? 'survEmptySaved' : 'survEmptyCat');
    if (!v || v === 'survEmptySaved' || v === 'survEmptyCat') v = ui(saved ? 'emptySaved' : 'emptyCat');
    return v;
  }
  function fold(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
    s = s.replace(/đ/g, 'd');
    return s.replace(/\s+/g, '');
  }
  function tokensOf(q) {
    var raw = String(q == null ? '' : q).split(/\s+/), out = [], i, t;
    for (i = 0; i < raw.length; i++) { t = fold(raw[i]); if (t) out.push(t); }
    return out;
  }
  /* 카테고리 이름 · 검색용 haystack — MalPop Korean 데이터: name_{lang} (10 learner languages) */
  function catName(c) {
    if (!c) return '';
    var l = lang();
    var v = c['name_' + l] || (c.name && c.name[l]);
    if (v) return v;
    if (c.name_en) return c.name_en;
    if (c.name && c.name.en) return c.name.en;
    return c.id || '';
  }
  /* 카테고리 이름 검색용 haystack — 모든 언어 이름 + id */
  function catHay(c) {
    if (!c) return '';
    var arr = [c.id || '', catName(c)], k;
    for (k in c) if (typeof c[k] === 'string' && (k.indexOf('name_') === 0 || k.indexOf('tagline_') === 0)) arr.push(c[k]);
    return fold(arr.join(' '));
  }
  /* 문장 검색용 haystack — 한글 원문 + 발음 + 뜻·팁(모든 언어) + 카테고리 이름 */
  function itemHay(it, ch) {
    var parts = [it.hangul || '', ch || ''], k;
    for (k in it) {
      if (typeof it[k] !== 'string') continue;
      if (k === 'id' || k === 'category' || k === 'polite_level' || k === 'cat_icon') continue;
      parts.push(it[k]);
    }
    return fold(parts.join(' '));
  }
  var _cm = null, _cmData = null;
  function catMap() {
    var d = API.survival();
    if (_cm && _cmData === d) return _cm;
    var m = {}, cs = d.categories || [], i;
    for (i = 0; i < cs.length; i++) m[cs[i].id] = cs[i];
    _cm = m; _cmData = d;
    return m;
  }
  function buildGroups() {
    var d = API.survival(), items = d.items || [], counts = {}, out = [], i, j;
    for (i = 0; i < items.length; i++) counts[items[i].category] = (counts[items[i].category] || 0) + 1;
    for (i = 0; i < GROUPS_DEF.length; i++) {
      var def = GROUPS_DEF[i], cats = [], total = 0;
      for (j = 0; j < def.cats.length; j++) {
        if (counts[def.cats[j]]) { cats.push(def.cats[j]); total += counts[def.cats[j]]; }
      }
      if (!cats.length) continue;
      out.push({ key: def.key, icon: def.icon, tint: def.tint, cats: cats, counts: counts, total: total });
    }
    return out;
  }
  function savedCount() { try { return API._survSavedCount ? API._survSavedCount() : 0; } catch (e) { return 0; } }
  function savedGroup() {
    return { key: '__saved', icon: '⭐', tint: 'sand', cats: [], counts: {}, total: savedCount(), saved: true };
  }
  function groupList(g, sub) {
    var items = API.survival().items || [], out = [], i, it;
    if (g.saved) {
      var sv = (API._survSaved && API._survSaved()) || {};
      for (i = 0; i < items.length; i++) if (sv[items[i].id]) out.push(items[i]);
      return out;
    }
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (g.cats.indexOf(it.category) < 0) continue;
      if (sub && sub !== 'all' && it.category !== sub) continue;
      out.push(it);
    }
    return out;
  }
  function makeCards(list, from, to) {
    var frag = document.createDocumentFragment();
    if (from >= to) return frag;
    var html = [], i;
    for (i = from; i < to; i++) {
      try { html.push(API._survCard ? API._survCard(list[i]) : ''); } catch (e) { html.push(''); }
    }
    var tmp = document.createElement('div');
    tmp.innerHTML = html.join('');
    while (tmp.firstChild) frag.appendChild(tmp.firstChild);
    return frag;
  }

  /* ═════════ 아코디언 ═════════ */
  function buildItem(g, isOpen) {
    var item = document.createElement('section');
    item.className = 'sit-item' + (isOpen ? ' open' : '');
    item.setAttribute('data-group', g.key);
    var pid = 'sitPanel_' + g.key;
    var name = g.saved ? ui('savedName') : gtext(g.key, 0);
    var sub = g.saved ? ui('savedSub') : gtext(g.key, 1);
    var row = document.createElement('button');
    row.type = 'button'; row.className = 'sit-row'; row.setAttribute('data-group', g.key);
    row.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    row.setAttribute('aria-controls', pid);
    row.innerHTML =
      '<span class="sit-ico tint-' + esc(g.tint || 'sand') + '" aria-hidden="true">' + esc(g.icon) + '</span>' +
      '<span class="sit-row-txt">' +
        '<b class="sit-name">' + esc(name) + '</b>' +
        '<small class="sit-sub">' + esc(sub) + '</small>' +
      '</span>' +
      '<span class="sit-n" aria-hidden="true">' + fmtNum(g.total) + '</span>' +
      '<span class="sit-chev" aria-hidden="true">' + CHEV + '</span>';
    row.addEventListener('click', function () { onRow(g); });
    var panel = document.createElement('div');
    panel.className = 'sit-panel'; panel.id = pid;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', uiFmt('panelAria', { name: name }));
    if (!isOpen) { panel.inert = true; panel.setAttribute('aria-hidden', 'true'); }
    var pin = document.createElement('div'); pin.className = 'sit-panel-in';
    var body = document.createElement('div'); body.className = 'sit-panel-body';
    pin.appendChild(body); panel.appendChild(pin);
    item.appendChild(row); item.appendChild(panel);
    item._sitBody = body;
    item._sitG = g;
    return item;
  }

  function closeItem(item) {
    if (!item) return;
    item.classList.remove('open');
    var panel = item.querySelector('.sit-panel');
    var row = item.querySelector('.sit-row');
    if (panel) { panel.inert = true; panel.setAttribute('aria-hidden', 'true'); }
    if (row) row.setAttribute('aria-expanded', 'false');
    if (item._sitBody) item._sitBody.innerHTML = '';
  }

  function onRow(g) {
    var acc = document.getElementById('sitAccordion');
    if (!acc) return;
    if (sitOpen === g.key) { closeAll(); return; }
    var openEls = acc.querySelectorAll('.sit-item.open'), i;
    for (i = 0; i < openEls.length; i++) closeItem(openEls[i]);
    sitOpen = g.key; sitSub = 'all'; sitPages = 1;
    var item = acc.querySelector('.sit-item[data-group="' + g.key + '"]');
    if (!item) return;
    item.classList.add('open');
    var panel = item.querySelector('.sit-panel');
    var row = item.querySelector('.sit-row');
    if (panel) { panel.inert = false; panel.removeAttribute('aria-hidden'); }
    if (row) row.setAttribute('aria-expanded', 'true');
    renderPanel(item);
    ensureVisible(item);
  }

  function closeAll() {
    var acc = document.getElementById('sitAccordion');
    if (acc) {
      var openEls = acc.querySelectorAll('.sit-item.open'), i;
      for (i = 0; i < openEls.length; i++) closeItem(openEls[i]);
    }
    sitOpen = null; sitSub = 'all'; sitPages = 1;
  }

  function renderPanel(item) {
    var g = item._sitG, body = item._sitBody;
    if (!g || !body) return;
    body.innerHTML = '';
    var sub = sitSub || 'all';
    if (!g.saved && sub !== 'all' && g.cats.indexOf(sub) < 0) sub = 'all';
    sitSub = sub;
    if (g.cats.length > 1) {
      var chips = document.createElement('div');
      chips.className = 'sit-tags';
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', uiFmt('chipsAria', { name: gtext(g.key, 0) }));
      addChip(chips, 'all', ui('all'), g.total, sub === 'all', item);
      var cmap = catMap();
      for (var i = 0; i < g.cats.length; i++) {
        var id = g.cats[i], c = cmap[id];
        addChip(chips, id, (c && c.icon ? c.icon + ' ' : '') + catName(c), g.counts[id], sub === id, item);
      }
      body.appendChild(chips);
    }
    var list = groupList(g, sub);
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'sit-empty';
      empty.innerHTML = '<span class="sit-empty-ico" aria-hidden="true">' + (g.saved ? '⭐' : '🔍') + '</span>' +
        '<b>' + esc(g.saved ? emptyTxt(true) : emptyTxt(false)) + '</b>';
      body.appendChild(empty);
      return;
    }
    var cards = document.createElement('div');
    cards.className = 'sit-cards';
    body.appendChild(cards);
    var shown = Math.min(list.length, sitPages * PAGE);
    cards.appendChild(makeCards(list, 0, shown));
    if (shown < list.length) {
      var more = document.createElement('button');
      more.type = 'button'; more.className = 'more-btn sit-more';
      more.textContent = moreTxt(list.length - shown);
      more.addEventListener('click', function () {
        var hadFocus = document.activeElement === more;
        sitPages++;
        renderPanel(item);
        if (hadFocus) { var m2 = item.querySelector('.sit-more'); if (m2) try { m2.focus(); } catch (e) {} }
      });
      cards.appendChild(more);
    }
  }

  function addChip(chips, id, label, n, on, item) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sit-tag' + (on ? ' on' : '');
    b.setAttribute('data-tag', id);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = esc(label) + ' <span class="sit-tag-n">' + fmtNum(n) + '</span>';
    b.addEventListener('click', function () {
      sitSub = id; sitPages = 1;
      var hadFocus = document.activeElement === b;
      renderPanel(item);
      if (hadFocus) {
        var nb = item.querySelector('.sit-tag[data-tag="' + id + '"]');
        if (nb) try { nb.focus(); } catch (e) {}
      }
    });
    chips.appendChild(b);
  }

  /* ═════════ 검색 ═════════ */
  function searchCats(groups, cmap, q) {
    var tk = tokensOf(q), out = [];
    if (!tk.length) return out;
    function allHit(hay) {
      for (var k = 0; k < tk.length; k++) if (hay.indexOf(tk[k]) < 0) return false;
      return true;
    }
    for (var gi = 0; gi < groups.length; gi++) {
      var g = groups[gi];
      var gHay = fold(gtext(g.key, 0) + ' ' + gtext(g.key, 1));
      var gHit = allHit(gHay);
      for (var ci = 0; ci < g.cats.length; ci++) {
        var id = g.cats[ci], c = cmap[id];
        if (!c) continue;
        var nHay = catHay(c);
        if (gHit || allHit(nHay)) {
          out.push({ group: g.key, cat: id, name: catName(c), icon: c.icon || '', n: g.counts[id] });
        }
      }
    }
    return out;
  }
  function searchHits(cmap, q) {
    var tk = tokensOf(q), items = API.survival().items || [], out = [], i, k;
    if (!tk.length) return out;
    var chay = {};
    function catHayOf(id) {
      if (chay[id] != null) return chay[id];
      chay[id] = catHay(cmap[id]) || fold(id || '');
      return chay[id];
    }
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      var hay = itemHay(it, catHayOf(it.category));
      var ok = true;
      for (k = 0; k < tk.length; k++) if (hay.indexOf(tk[k]) < 0) { ok = false; break; }
      if (ok) out.push(it);
    }
    return out;
  }

  function renderSearch(q) {
    var panel = document.getElementById('sitSearchPanel');
    if (!panel) return;
    var cmap = catMap();
    var groups = buildGroups();
    var cm = searchCats(groups, cmap, q);
    var hits = searchHits(cmap, q);
    panel.hidden = false;
    panel.innerHTML = '';
    var head = document.createElement('div');
    head.className = 'sit-res-head';
    head.innerHTML = '<b>' + esc(uiFmt('resTitle', { q: q })) + '</b>' +
      '<span class="sit-res-n">' + esc(uiFmt('resCount', { c: fmtNum(cm.length), n: fmtNum(hits.length) })) + '</span>';
    panel.appendChild(head);
    if (cm.length) {
      var ce = document.createElement('div');
      ce.className = 'sit-res-cats';
      ce.setAttribute('role', 'group');
      ce.setAttribute('aria-label', ui('resCatsAria'));
      for (var i = 0; i < cm.length; i++) {
        (function (ct) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'sit-tag sit-tag-cat';
          b.setAttribute('data-group', ct.group); b.setAttribute('data-tag', ct.cat);
          b.innerHTML = esc(ct.icon + ' ' + ct.name) + ' <span class="sit-tag-n">' + fmtNum(ct.n) + '</span>';
          b.addEventListener('click', function () { jumpToCategory(ct.group, ct.cat); });
          ce.appendChild(b);
        })(cm[i]);
      }
      panel.appendChild(ce);
    }
    if (hits.length) {
      var cards = document.createElement('div');
      cards.className = 'sit-res-cards';
      var shown = Math.min(hits.length, sitSearchPages * PAGE);
      cards.appendChild(makeCards(hits, 0, shown));
      if (shown < hits.length) {
        var more = document.createElement('button');
        more.type = 'button'; more.className = 'more-btn sit-more';
        more.textContent = moreTxt(hits.length - shown);
        more.addEventListener('click', function () { sitSearchPages++; render(); });
        cards.appendChild(more);
      }
      panel.appendChild(cards);
    } else if (!cm.length) {
      var empty = document.createElement('div');
      empty.className = 'sit-empty';
      empty.innerHTML = '<span class="sit-empty-ico" aria-hidden="true">🔍</span>' +
        '<b>' + esc(uiFmt('emptyTitle', { q: q })) + '</b>' +
        '<p>' + esc(ui('emptyBody')) + '</p>';
      panel.appendChild(empty);
    } else {
      var none = document.createElement('p');
      none.className = 'sit-res-none';
      none.textContent = ui('resNone');
      panel.appendChild(none);
    }
  }

  function jumpToCategory(groupKey, catId) {
    var inp = document.getElementById('sitSearchInput');
    var clr = document.getElementById('sitSearchClear');
    sitQuery = '';
    if (inp) inp.value = '';
    if (clr) clr.hidden = true;
    sitSearchPages = 1; sitPages = 1;
    sitOpen = groupKey; sitSub = catId;
    render();
    var item = document.querySelector('#sitAccordion .sit-item[data-group="' + groupKey + '"]');
    if (item) scrollToItem(item);
  }

  /* ═════════ 스크롤 ═════════ */
  function stickyBottom() {
    var w = document.querySelector('.tabs-wrap');
    if (!w) return 0;
    try {
      var cs = window.getComputedStyle(w);
      if (cs.position !== 'sticky' && cs.position !== 'fixed') return 0;
      if (w.classList.contains('is-hidden')) return 0;
      var r = w.getBoundingClientRect();
      if (r.bottom <= 0) return 0;
      if (cs.position === 'sticky' && r.top > 0) return 0;
      return Math.round(r.bottom);
    } catch (e) { return 0; }
  }
  function scrollToItem(item) {
    if (!item) return;
    var y = Math.max(0, window.pageYOffset + item.getBoundingClientRect().top - stickyBottom() - 10);
    try { window.scrollTo({ top: y, behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }
  }
  function ensureVisible(item) {
    if (!item) return;
    var r = item.getBoundingClientRect();
    var top = stickyBottom();
    if (r.top < top - 2 || r.bottom > window.innerHeight - 70) scrollToItem(item);
  }

  /* ═════════ 메인 렌더 (app.js renderSurv → 여기로 위임) ═════════ */
  function render() {
    var acc = document.getElementById('sitAccordion');
    var panel = document.getElementById('sitSearchPanel');
    if (!acc || !panel) return;
    var raw = String(sitQuery == null ? '' : sitQuery);
    var q = raw.replace(/\s+/g, ' ').trim();
    var input = document.getElementById('sitSearchInput');
    if (input) {
      if (input.value !== raw) input.value = raw;
      input.setAttribute('placeholder', ui('searchPh'));
      input.setAttribute('aria-label', ui('searchAria'));
    }
    var clr = document.getElementById('sitSearchClear');
    if (clr) { clr.hidden = !raw; clr.setAttribute('aria-label', ui('clearAria')); }
    var box = document.querySelector('#panel-survival .sit-search');
    if (box) box.setAttribute('aria-label', ui('searchAria'));
    acc.setAttribute('aria-label', ui('catAria'));
    if (q) {
      acc.hidden = true;
      renderSearch(q);
      return;
    }
    acc.hidden = false;
    panel.hidden = true; panel.innerHTML = '';
    var groups = buildGroups();
    var found = null, i;
    if (sitOpen === '__saved') found = savedGroup();
    else if (sitOpen) { for (i = 0; i < groups.length; i++) if (groups[i].key === sitOpen) { found = groups[i]; break; } }
    if (sitOpen && !found) { sitOpen = null; sitSub = 'all'; sitPages = 1; }
    if (found && !found.saved && sitSub !== 'all' && found.cats.indexOf(sitSub) < 0) sitSub = 'all';
    acc.innerHTML = '';
    var frag = document.createDocumentFragment();
    for (i = 0; i < groups.length; i++) frag.appendChild(buildItem(groups[i], sitOpen === groups[i].key));
    var sg = savedGroup();
    frag.appendChild(buildItem(sg, sitOpen === sg.key));
    acc.appendChild(frag);
    if (sitOpen) {
      var item = acc.querySelector('.sit-item.open');
      if (item) renderPanel(item);
    }
  }

  /* ═════════ 검색 입력 이벤트 ═════════ */
  function clearInput() {
    var inp = document.getElementById('sitSearchInput');
    var clr = document.getElementById('sitSearchClear');
    if (inp) inp.value = '';
    if (clr) clr.hidden = true;
    sitQuery = '';
    sitSearchPages = 1;
  }
  function initSearchInput() {
    var inp = document.getElementById('sitSearchInput');
    var clr = document.getElementById('sitSearchClear');
    if (!inp) return;
    var tmr = null;
    function run() {
      var q = String(inp.value || '').replace(/\s+/g, ' ').trim();
      var prev = String(sitQuery || '').trim();
      if (clr) clr.hidden = !inp.value;
      if (prev === q) return;
      sitQuery = q;
      if (q) { sitSearchPages = 1; }
      else { sitSub = 'all'; sitPages = 1; }
      render();
    }
    inp.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 110); });
    inp.addEventListener('search', function () { clearTimeout(tmr); run(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && inp.value) { e.preventDefault(); clearInput(); render(); }
    });
    if (clr) clr.addEventListener('click', function () {
      clearInput();
      render();
      try { inp.focus(); } catch (e) {}
    });
  }

  /* 🎧 핸즈프리 등 다른 모듈이 지금 보고 있는 목록(그룹·하위 상황·검색 결과)을 그대로 받아갈 수 있게 공개 */
  function currentItems() {
    var items = (API.survival().items || []).slice();
    var q = String(sitQuery == null ? '' : sitQuery).replace(/\s+/g, ' ').trim();
    if (q) return searchHits(catMap(), q);
    if (!sitOpen) return items;
    if (sitOpen === '__saved') return groupList(savedGroup(), 'all');
    var gs = buildGroups(), g = null, i;
    for (i = 0; i < gs.length; i++) if (gs[i].key === sitOpen) { g = gs[i]; break; }
    if (!g) return items;
    return groupList(g, sitSub);
  }

  window.MalPopSitAcc = {
    site: SITE,
    render: render,
    catName: catName,
    t: function (key) { return ui(key); },
    isSaved: function (id) { return !!(API._survSaved && API._survSaved()[id]); },
    currentItems: currentItems,
    reset: function () {
      sitOpen = null; sitSub = 'all'; sitPages = 1; sitSearchPages = 1; sitQuery = '';
      var inp = document.getElementById('sitSearchInput'); if (inp) inp.value = '';
      var clr = document.getElementById('sitSearchClear'); if (clr) clr.hidden = true;
    },
    getState: function () { return { site: SITE, lang: lang(), open: sitOpen, sub: sitSub, pages: sitPages, searchPages: sitSearchPages, query: sitQuery }; },
    groups: function () { return buildGroups(); },
    text: function () { return { lang: lang(), ui: UI[lang()] || UI.en, group: GROUP_TEXT[lang()] || GROUP_TEXT.en }; },
    _search: function (q) { var cm = catMap(); return { cats: searchCats(buildGroups(), cm, q), hits: searchHits(cm, q).length }; }
  };

  initSearchInput();
  render();
  return true;
  }

  /* app.js defines the API inside its own boot() on DOMContentLoaded — a defer script runs before that.
     Mount as soon as the API is there (immediately on en/de-style builds, after DOMContentLoaded on es). */
  var booted = false;
  function tryBoot() { if (booted) return true; if (boot()) { booted = true; return true; } return false; }
  if (!tryBoot()) {
    var tries = 0;
    var timer = setInterval(function () { tries++; if (tryBoot() || tries > 400) clearInterval(timer); }, 25);
    document.addEventListener('DOMContentLoaded', function () { tryBoot(); });
  }
})();
