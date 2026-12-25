# MalPop Korean — standalone web app (korean.malpop.com)

MalPop Korean의 독립 웹 사이트 저장소입니다. GitHub Pages(`main` 브랜치 루트)에서 **https://korean.malpop.com/** 로 서비스됩니다.

- 앱 버전: **MalPop Korean v1.8** — 10개 학습 언어(EN·日本語·中文·ES·ID·VI·TH·PT·FR·DE)
- 콘텐츠: 지역 방언 100 · 여행 생존 회화 150 · 핵심 패턴 300(예문 600) · **지역 비교 50세트(250문장)** · 🔤 3분 한글 읽기 · 🎮 오늘의 1분 퀴즈(120문제) · 바이럴 슬랭 100 · K-시네마 150
- 오디오: 방언 클립 15개(`audio/`) + 슬랭·시네마 클립 250개(`assets/audio/`) — 모두 저장소에 포함된 자체 완결 구성
- 데이터: `catalog-data.js`(슬랭·시네마, 11개 언어 뜻), `data-dialects.js`(방언 100 + `compareItems` 150), `data-survival.js`, `data-patterns.js`, `data-hangul.js`, `quiz-data.json` + `quiz-engine.js`/`quiz.css`
- 상단 바: `← MalPop Korean` → https://korean.malpop.com/ (자체 홈) · 푸터에 상위 허브 https://malpop.com/ 링크 · 문의 onviatrading365@gmail.com
- PC 와이드 레이아웃: `≥900px`에서 `max-width: 1080px` · 모드 탭 7열 1줄 · 카드 목록 2열 그리드. 모바일(≤899px)은 탭 4+3 2줄 그리드
- 개인정보처리방침: https://korean.malpop.com/privacy.html

## 구조

| 파일 | 설명 |
|---|---|
| `index.html` | 메인 페이지 (7개 탭: 방언·생존·패턴·비교·한글·슬랭·시네마 + 상단 퀴즈 배너) |
| `app.js` / `styles.css` / `quiz.css` | 앱 로직·스타일 (앱 v1.8 + 웹 전용 슬랭/시네마 팩) |
| `catalog-data.js` | 슬랭 100 + K-시네마 150 (11개 언어) — 웹 전용 |
| `data-*.js` · `quiz-data.json` · `quiz-engine.js` | 방언(비교 50 포함)·생활 회화·패턴·한글·퀴즈 데이터 |
| `assets/` | 로고·마스코트 이미지, 슬랭·시네마 MP3 250개 |
| `audio/` | 방언 비교 음성 클립 15개 (set1–set3 × 5지역) |
| `privacy.html` | 개인정보처리방침 |

## 도메인

`CNAME` 파일에 `korean.malpop.com`이 설정되어 있고, 가비아 DNS의 CNAME 레코드가 `yguyakorea-netizen.github.io.`를 가리킵니다. HTTPS는 GitHub Pages 무료 인증서(Enforce HTTPS)로 제공됩니다.
