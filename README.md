# MalPop Korean — standalone web app (korean.malpop.com)

MalPop Korean의 독립 웹 사이트 저장소입니다. GitHub Pages(`main` 브랜치 루트)에서 **https://korean.malpop.com/** 로 서비스됩니다.

- 앱 버전: **MalPop Korean v2.3** (웹 앱) — 10개 학습 언어(EN·日本語·中文·ES·ID·VI·TH·PT·FR·DE)
- 콘텐츠: **📚 필수 한국어 단어 2,000(10주제 × 200 · 50 free / 1,950 Pro · 카드 리스트 24장 + 더 보기 · 1탭 플래시카드 · 첫 오픈 시 지연 로드 · 🎵 10트랙 필수 단어 송 미니플레이어)** · 지역 방언 500 · **여행 생존 회화 800(16개 상황 × 50 · 첫 3개씩 48 무료 / 752 Pro)** · **핵심 패턴 1,000(예문 2,000)** · **지역 비교 200세트(1,000문장 · #01–#03 무료 / #04–#200 Pro)** · 🔤 3분 한글 읽기 · 🎮 오늘의 1분 퀴즈(120문제) · 바이럴 슬랭 200 · **K-시네마 300** · 🎤 K-Pop 팬·콘서트 100 (+ 4트랙 싱어롱 미니플레이어) · **🎧 K-Pop 미니앨범 60곡(`#05`–`#64` · Vol. 1 `#05`–`#34` 30곡 + Vol. 2 `#35`–`#64` 30곡 · `All (60)`/`Vol. 1 (30)`/`Vol. 2 (30)` 필터 · 60트랙 플레이어 · 트랙리스트 접기/펼치기 · 이전/다음/자동재생 · 한국어/로마자/영어 가사 접기/펼치기)**
- 오디오: 방언 클립 15개(`audio/`) + 슬랭·시네마·K-Pop 클립 620개 + K-Pop 싱어롱 곡 4개(`assets/audio/`) + **필수 단어 송 10곡 `vocab-01..10.mp3`(`audio/vocab-songs/`, 각 ~30초, 100% 오리지널)** + **K-Pop 미니앨범 60곡 `kpop-05..64*.mp3`(`audio/kpop-album/`, 32.95MB, 각 ~28초, 100% 오리지널 — Vol. 1 `#05–#34` 30곡 + Vol. 2 `#35–#64` 30곡)** — 모두 저장소에 포함된 자체 완결 구성
- 데이터: `catalog-data.js`(슬랭 200·시네마 300·K-Pop 100, 11개 언어 뜻), `data-dialects.js`(방언 500 + Compare 200세트·`compareItems` 500), `data-survival.js`, `data-patterns.js`(패턴 1,000 — 패턴 탭 첫 오픈 시 지연 로드), `data-vocab.js`(필수 단어 2,000 × 10개 언어 — 📚 Vocab 배너 첫 오픈 시 지연 로드), `data-kpop-album-60.js`(K-Pop 미니앨범 60곡 카탈로그 — Vol. 1·Vol. 2 · K-Pop 탭 첫 오픈 시 지연 로드), `data-hangul.js`, `quiz-data.json` + `quiz-engine.js`/`quiz.css`
- 상단 바: `← MalPop Korean` → https://korean.malpop.com/ (자체 홈) · 푸터에 상위 허브 https://malpop.com/ 링크 · 문의 onviatrading365@gmail.com
- PC 와이드 레이아웃: `≥900px`에서 `max-width: 1080px` · 모드 탭 8열 1줄 · 카드 목록 2열 그리드. 모바일(≤899px)은 탭 4+4 2줄 그리드
- 개인정보처리방침: https://korean.malpop.com/privacy.html
- 📘 **2027 Real Korean Workbook 배너**: 히어로 바로 아래 `wb-entry` 스트립 — `2027 Real Korean Workbook (98p PDF + 50 Flashcards) — $9.99` + `Get the Workbook →` → https://malpopkorean.gumroad.com/l/2027-real-korean-workbook (새 탭 · `rel="noopener"` · 10개 언어 i18n `wbTitle`·`wbSub`·`wbCta`, `WORKBOOK_I18N` in `app.js`). 퀴즈/단어장 화면(`body.quiz-open`·`body.vocab-open`)에서는 숨겨짐.

## 구조

| 파일 | 설명 |
|---|---|
| `index.html` | 메인 페이지 (8개 탭: 방언·생존·패턴·비교·한글·슬랭·시네마·K-Pop + 📘 워크북 배너 + 상단 퀴즈 배너 + 📚 Vocab 2,000 배너·전용 패널) |
| `app.js` / `styles.css` / `quiz.css` | 앱 로직·스타일 (앱 v2.3 + 웹 전용 슬랭/시네마/K-Pop 팩 + 4트랙 싱어롱 미니플레이어 + 🎧 60곡 K-Pop 미니앨범 플레이어(Vol. 1·2)) |
| `catalog-data.js` | 슬랭 200 + K-시네마 300 + K-Pop 100 (11개 언어) — 웹 전용 |
| `data-*.js` · `quiz-data.json` · `quiz-engine.js` | 방언(비교 200 포함)·생활 회화 800·패턴·한글·단어 2,000·퀴즈 데이터 |
| `assets/` | 로고·마스코트 이미지(WebP), 슬랭·시네마·K-Pop MP3 620개 + K-Pop 싱어롱 곡 4개(`kpop-song-01.mp3`·`-02.mp3`·`-03.mp3`·`-04-dialects.mp3`) |
| `audio/` | 방언 비교 음성 클립 15개 (set1–set3 × 5지역) · `vocab-songs/vocab-01..10.mp3` 필수 단어 송 10곡 (주제별 ~30초) · `kpop-album/kpop-05..64*.mp3` K-Pop 미니앨범 60곡 (~28초씩, 32.95MB) |
| `privacy.html` | 개인정보처리방침 |

## 도메인

`CNAME` 파일에 `korean.malpop.com`이 설정되어 있고, 가비아 DNS의 CNAME 레코드가 `yguyakorea-netizen.github.io.`를 가리킵니다. HTTPS는 GitHub Pages 무료 인증서(Enforce HTTPS)로 제공됩니다.
