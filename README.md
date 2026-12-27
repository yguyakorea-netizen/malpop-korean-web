# MalPop Korean — standalone web app (korean.malpop.com)

MalPop Korean의 독립 웹 사이트 저장소입니다. GitHub Pages(`main` 브랜치 루트)에서 **https://korean.malpop.com/** 로 서비스됩니다.

- 앱 버전: **MalPop Korean v2.3** (웹 앱) — 10개 학습 언어(EN·日本語·中文·ES·ID·VI·TH·PT·FR·DE)
- 콘텐츠: **📚 필수 한국어 단어 2,000(10주제 × 200 · 50 free / 1,950 Pro · 카드 리스트 24장 + 더 보기 · 1탭 플래시카드 · 첫 오픈 시 지연 로드 · 🎵 10트랙 필수 단어 송 미니플레이어)** · **지역 방언 1,000(5개 지역 × 200 · 신규 #201–#300 +500)** · **여행 생존 회화 800(16개 상황 × 50 · 첫 3개씩 48 무료 / 752 Pro)** · **핵심 패턴 1,000(예문 2,000)** · **지역 비교 200세트(1,000문장 · #01–#03 무료 / #04–#200 Pro)** · 🔤 3분 한글 읽기 · 🎮 오늘의 1분 퀴즈(120문제) · 바이럴 슬랭 500 · **K-시네마 600** · 🎤 K-Pop 팬·콘서트 100 (+ 4트랙 싱어롱 미니플레이어) · **🎧 K-Pop 미니앨범 100곡(`#05`–`#104` · Vol. 1 `#05`–`#34` 30곡 + Vol. 2 `#35`–`#64` 30곡 + Vol. 3 `#65`–`#104` 40곡 · `All (100)`/`Vol. 1 (30)`/`Vol. 2 (30)`/`Vol. 3 (40)` 필터 · 100트랙 플레이어 · 트랙리스트 접기/펼치기 · 이전/다음/자동재생 · 한국어/로마자/영어 가사 접기/펼치기)** · **🎭 눈치·온도 3단계 슬라이더 100세트(11개 카테고리 · casual 반말 ↔ polite 해요체 ↔ formal 합쇼체 · 온도 슬라이더/3단계 세그먼트 · 3단계 나란히 비교 뷰 · 카테고리 필터 · 첫 10세트 `free_sample` 샘플 / 나머지 90세트 Pro · 첫 오픈 시 지연 로드 · Web Speech TTS ko-KR 전용)** · **👑 Pro 보너스 Korea Survival Kit(한국 필수 앱 12개 × 4그룹 + 긴급번호 1330·119·112 · 티저 무료 / 다운로드 링크·설정 팁은 MalPop Pro · 10개 언어 · 공식 스토어/브랜드 링크, Klook 웹 버튼만 애드픽 제휴 링크 + 10개 언어 제휴 고지)**
- 오디오: 방언 클립 15개(`audio/`) + 슬랭·시네마·K-Pop 클립 620개(슬랭 #001–#200·시네마 #1–#300은 번들 MP3, 신규 슬랭 #201–#500·시네마 #301–#600은 MP3 없이 Web Speech TTS ko-KR로 재생) + K-Pop 싱어롱 곡 4개(`assets/audio/`) + **필수 단어 송 10곡 `vocab-01..10.mp3`(`audio/vocab-songs/`, 각 ~30초, 100% 오리지널)** + **K-Pop 미니앨범 100곡 `kpop-05..104*.mp3`(`audio/kpop-album/`, 50.41MB, 각 ~28초, 100% 오리지널 — Vol. 1 `#05–#34` 30곡 + Vol. 2 `#35–#64` 30곡 + Vol. 3 `#65–#104` 40곡)** — **🎭 눈치·온도 슬라이더는 MP3 없이 Web Speech TTS ko-KR만 사용(오디오 요청 0·404 0)** — 모두 저장소에 포함된 자체 완결 구성
- 데이터: `catalog-data.js`(슬랭 500·시네마 600·K-Pop 100, 11개 언어 뜻), `data-dialects.js`(방언 1,000 + Compare 200세트·`compareItems` 500), `data-survival.js`, `data-patterns.js`(패턴 1,000 — 패턴 탭 첫 오픈 시 지연 로드), `data-vocab.js`(필수 단어 2,000 × 10개 언어 — 📚 Vocab 배너 첫 오픈 시 지연 로드), `data-kpop-album-100.js`(K-Pop 미니앨범 100곡 카탈로그 — Vol. 1·Vol. 2·Vol. 3 · K-Pop 탭 첫 오픈 시 지연 로드 · 기존 `data-kpop-album-60.js`는 60곡 하위 호환용으로 유지), `data-tone-100.js`(🎭 눈치·온도 슬라이더 100세트 — 11개 카테고리 · `casual`/`polite`/`formal` `{ko,rom,en}` + `vibe_note_en` · 첫 10세트 `free_sample: true` · `window.MALPOP_KR_TONE_SLIDER` · Tone 탭 첫 오픈 시 지연 로드), `data-hangul.js`, `quiz-data.json` + `quiz-engine.js`/`quiz.css`
- 상단 바: `← MalPop Korean` → https://korean.malpop.com/ (자체 홈) · 푸터에 상위 허브 https://malpop.com/ 링크 · 문의 onviatrading365@gmail.com
- PC 와이드 레이아웃: `≥900px`에서 `max-width: 1080px` · 모드 탭 9열 1줄 · 카드 목록 2열 그리드. 모바일(≤899px)은 탭 3+3+3 3줄 그리드
- 개인정보처리방침: https://korean.malpop.com/privacy.html
- 📘 **2027 Real Korean Workbook 배너**: 히어로 바로 아래 `wb-entry` 스트립 — `2027 Real Korean Workbook (98p PDF + 50 Flashcards) — $9.99` + `Get the Workbook →` → https://malpopkorean.gumroad.com/l/2027-real-korean-workbook (새 탭 · `rel="noopener"` · 10개 언어 i18n `wbTitle`·`wbSub`·`wbCta`, `WORKBOOK_I18N` in `app.js`). 퀴즈/단어장/생존 키트 화면(`body.quiz-open`·`body.vocab-open`·`body.kit-open`)에서는 숨겨짐.
- 👑 **Korea Survival Kit (Pro Bonus)**: 📚 Vocab 배너 아래 `kit-entry` 배너(금색 · `👑 Korea Survival Kit` · `Pro Bonus` · `12 must-have apps · 1330 · 119 · 112 · Why Google Maps breaks in Korea`) → 전용 패널 `#panel-kit` (뒤로가기 `#kitBackBtn`, Pro pill `#kitProPill`). 티저(Why Google Maps breaks in Korea · 12 apps · 4 categories 칩 · 긴급번호 `1330`/`119`/`112` 무료 항상 표시·`tel:` 탭 발신)는 누구나 보고, 앱 12개의 다운로드 링크·설정 팁은 `isPro()` 기준으로 잠금(`.kit-card.is-locked` → `openPro('kit')`). 그룹: 🗺️ Maps & Transit (NAVER Map · KakaoMap · Subway Korea) · 🚕 Taxi & Ride (Kakao T · Uber) · 🍜 Translation & Food (Papago · CatchTable Global · Shuttle Delivery · Baemin) · 💳 Shopping, Money & Travel (WOWPASS·T-money · Klook · KORAIL+). 10개 언어 i18n `KIT_I18N` + 앱 카드 문구 `KIT_APPS` in `app.js`, 스타일 `.kit-*` in `styles.css`. 링크는 공식 Google Play / App Store / 브랜드 사이트이며, Klook 웹 버튼(`Book on Klook`)만 애드픽 제휴 링크(`https://saleinfo.co.kr/rO5HgH`, `target="_blank" rel="noopener noreferrer sponsored"`, `data-affiliate="klook"`)로 연결되고 `#panel-kit` 하단에 10개 언어 제휴 고지(`kitAffiliate`)가 표시된다.
- 🎭 **눈치·온도 3단계 슬라이더 (🎭 Tone 100)**: 상단 탭 `#tab-tone` → 전용 패널 `#panel-tone`. 같은 상황을 **casual 반말(😎) ↔ polite 해요체(🙂) ↔ formal 합쇼체(🎩)** 3단계 온도로 비교. 상황 카드마다 네이티브 range 입력 3스톱 온도 슬라이더(그라데이션 트랙 + 탭 가능한 3스톱 버튼)로 문장·로마자·영어 뜻·`vibe_note_en`을 애니메이션 전환, 보기 토글로 **3단계 나란히 비교 뷰**(데스크톱 3열 · 모바일 3행, 각 단계 `▶ 1.0x` / `🐢 0.75x` TTS)를 제공. 11개 카테고리 필터 pill + 더 보기(TONE_PAGE 12), 첫 10세트(`kt-001`–`kt-010`, greeting) `free_sample` → `SAMPLE` 칩, 나머지 90세트는 PRO 흐림 카드 + `MalPop Pro` 잠금 행(탭 → `openPro('tone')`, `proNoteTone`·Pro 기능 행 `proF8t`/`proF8s`). 오디오는 MP3 없이 기존 TTS 체인(Web Speech ko-KR)만 사용해 오디오 요청 0·404 0. UI 라벨·탭 이름은 10개 언어 `TONE_I18N`, 카드 스타일 `.tone-*` in `styles.css`. 데이터는 Tone 탭 첫 오픈 시 `ensureTone()`이 `data-tone-100.js`를 지연 로드.

## 구조

| 파일 | 설명 |
|---|---|
| `index.html` | 메인 페이지 (9개 탭: 방언·생존·패턴·비교·한글·슬랭·시네마·K-Pop·🎭 Tone + 📘 워크북 배너 + 상단 퀴즈 배너 + 📚 Vocab 2,000 배너·전용 패널 + 👑 Korea Survival Kit(Pro Bonus) 배너·전용 패널) |
| `app.js` / `styles.css` / `quiz.css` | 앱 로직·스타일 (앱 v2.3 + 웹 전용 슬랭/시네마/K-Pop 팩 + 4트랙 싱어롱 미니플레이어 + 🎧 100곡 K-Pop 미니앨범 플레이어(Vol. 1·2·3) + 🎭 눈치·온도 슬라이더(100세트) + 👑 Korea Survival Kit) |
| `catalog-data.js` | 슬랭 500 + K-시네마 600 + K-Pop 100 (11개 언어) — 웹 전용 |
| `data-*.js` · `quiz-data.json` · `quiz-engine.js` | 방언 1,000(비교 200 포함)·생활 회화 800·패턴·한글·단어 2,000·눈치·온도 100세트(`data-tone-100.js`)·퀴즈 데이터 |
| `assets/` | 로고·마스코트 이미지(WebP), 슬랭·시네마·K-Pop MP3 620개(신규 슬랭 #201–#500·시네마 #301–#600은 TTS 재생) + K-Pop 싱어롱 곡 4개(`kpop-song-01.mp3`·`-02.mp3`·`-03.mp3`·`-04-dialects.mp3`) |
| `audio/` | 방언 비교 음성 클립 15개 (set1–set3 × 5지역) · `vocab-songs/vocab-01..10.mp3` 필수 단어 송 10곡 (주제별 ~30초) · `kpop-album/kpop-05..104*.mp3` K-Pop 미니앨범 100곡 (~28초씩, 50.41MB) |
| `privacy.html` | 개인정보처리방침 |

## 도메인

`CNAME` 파일에 `korean.malpop.com`이 설정되어 있고, 가비아 DNS의 CNAME 레코드가 `yguyakorea-netizen.github.io.`를 가리킵니다. HTTPS는 GitHub Pages 무료 인증서(Enforce HTTPS)로 제공됩니다.
