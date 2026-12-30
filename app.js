/* MalPop Korean — app logic (EN | 日本語 | 中文 | ES | ID | VI | TH | PT | FR | DE — 10 learner languages)
   Data: data-dialects.js (1,000 expressions, 5 regions, 200 compare sets = 1,000 regional sentences)
         data-survival.js (800 survival expressions, 16 categories, 3 free + 47 pro each)
         data-patterns.js (1,000 core patterns × 2 examples = 2,000, 10 categories, 1 free + 99 pro each) + data-patterns-ext2k.js (+2,000 patterns, categories #101–#300, 1 example each → 3,000 patterns / 4,000 examples total)
         — loaded lazily on first open of the Patterns tab (v1.9) so startup stays instant
         data-vocab.js (3,000 essential words × 1 example = 3,000, 15 topics, 20 free + 180 pro each · card list + flashcard)
         + data-vocab-ext2k.js (+2,000 words · 10 new topics × 200 · 20 free + 180 pro each → 5,000 words / 25 topics / 500 free / 4,500 Pro)
         — loaded lazily on first open of the 📚 Vocab (5,000) banner (v2.1 → v3.0); 3D swipe flashcard + shuffle + auto-play (v3.0)
         data-hangul.js (3-min Hangul reading cheat sheet, v1.6, 100% free)
         catalog-data.js — WEB PREVIEW ONLY (korean.malpop.com): 500 viral slang + 630 original
         K-cinema lines (romance · drama · comfort · K-Noir 30 — 3 SAMPLE / 27 PRO) + 100 K-Pop fan
         & concert lines (11-language meanings + 10-language K-Noir tone tips) with bundled MP3s in
         assets/audio/ for Slang #001–#200 & Cinema #1–#300 (Slang 201–500 · Cinema 301–630 use TTS)
         — adds the Slang (500), Cinema (630) & K-Pop (100) tabs on top of the shared v1.9 app,
         plus a 4-track K-Pop sing-along mini-player.
         data-kpop-album-100.js — 🎧 K-POP MINI-ALBUM · 100 original songs (#05–#104 in three volumes:
         Vol. 1 #05–#34 + Vol. 2 #35–#64 + Vol. 3 #65–#104, audio/kpop-album/), lazy-loaded the first
         time the K-Pop tab opens (ensureKpopAlbum) — never on initial load.
         data-real-life-570.js — 🎯 REAL-LIFE KOREAN 570 (6 categories × 95: housing · bank · orders · calls ·
         repairs · neighbors; first 5 of every category = 30 SAMPLE / 540 Pro), lazy-loaded the first time the
         🎯 Real-Life tab opens (ensureRealLife) — never on initial load.
         data-tone-100.js — 🎭 NUNCHI · TONE SLIDER · 100 sets (casual 반말 / polite 해요체 / formal 합쇼체,
         11 categories, first 10 free_sample · 90 Pro), lazy-loaded the first time the 🎭 Tone tab
         opens (ensureTone) — never on initial load. TTS only (no MP3 → 0 audio requests).
*/
(function () {
  'use strict';

  var D = window.MALPOP_KR_DIALECTS;
  var S = window.MALPOP_KR_SURVIVAL;
  var P = null; /* 3,000 core patterns — lazily loaded from data-patterns.js (v1.9) + data-patterns-ext2k.js (+2,000, v2.6) */
  var H = window.MALPOP_KR_HANGUL || null; /* 🔤 3-Minute Hangul cheat sheet (v1.6, 100% free) */
  var CAT = window.MALPOP_CATALOG || null; /* web preview only — catalog-data.js (Slang 500 · Cinema 630 · K-Pop 100) */
  if (!D || !S) { console.error('MalPop Korean: data files failed to load'); return; }

  var LS_PHON = 'malpop_kr_phon_v1';
  var LS_LANG = 'malpop_kr_lang_v1';
  var LS_REPEAT = 'malpop_kr_repeat_v1';
  var LS_STREAK = 'malpop_kr_streak_v1';
  var LS_PRO = 'malpop_kr_pro_v1';
  var LS_REPEAT_DAY = 'malpop_kr_repeat_day_v1';
  var FREE_SET_COUNT = 3;        /* compare sets #01–#03: free comparison sample + free cultural tips */
  var FREE_REPEATS_PER_DAY = 3;  /* 3× Repeat Loops free per day; unlimited with Pro */

  /* ───────── i18n ───────── */
  var I18N = {
    en: {
      docTitle: 'MalPop Korean — Learn Real Korean & Regional Dialects',
      heroTitle: 'Speak real Korean,<br>one pop at a time.',
      heroSub: '4,000 core patterns · 1,000 dialects · 1,800 survival · 3-min Hangul',
      phonTitle: 'Easy Phonetic',
      phonSample: '“bop moot-nah?” style',
      tabDialects: 'Dialects (1,000)',
      tabSurvival: 'Survival (1,800)',
      tabPatterns: 'Patterns (4,000)',
      tabCompare: 'Compare (200)',
      metaHintDialect: 'Tap 🔊 to hear it',
      metaHintSurvival: 'First 3 free in every category',
      metaHintPatterns: '1st pattern in every category is free',
      catFreePatterns: '1 free · 299 pro',
      patternFree: 'FREE',
      examplesLabel: 'Examples',
      countPatterns: function (n) { return n + (n === 1 ? ' pattern' : ' patterns'); },
      showMorePatterns: 'Show more',
      lockPatternRow: '🔒 Unlock this pattern with MalPop Pro',
      emptyDialect: 'No expressions match those filters.',
      compareTitle: 'Same phrase, five flavors',
      compareIntro: 'Tap any phrase to see how <b>Seoul · Busan · Jeolla · Chungcheong · Jeju</b> say the exact same thing.',
      footPrivacy: 'Privacy Policy',
      all: 'All',
      tipTag: 'TIP',
      actListen: '▶ 1.0x Listen',
      actSlow: '🐢 0.75x Slow',
      actRepeat: '🔁 Repeat 3×',
      listen: 'Listen',
      streakOne: '🔥 Day 1 streak',
      streakMany: function (n) { return '🔥 ' + n + '-day streak'; },
      countExpr: function (n) { return n + (n === 1 ? ' expression' : ' expressions'); },
      politeLabel: '🙇 Polite · 존댓말',
      casualLabel: '😎 Casual · 반말',
      lockRow: '🔒 Unlock this phrase with MalPop Pro',
      lockCompareRow: '🔒 Unlock this comparison with Pro',
      tipProBadge: '✨ PRO',
      tipLockHint: 'Unlock cultural tip with Pro',
      catFree: '3 free · 47 pro',
      catFreeFmt: function (f, p) { return f + ' free · ' + p + ' pro'; },
      catFreePatFmt: function (f, p) { return f + ' free · ' + p + ' pro'; },
      toastPhonOn: 'Easy Phonetic ON — say it like it sounds',
      toastPhonOff: 'Easy Phonetic OFF',
      toastNoAudio: '🔇 No speech audio available here — read it out loud!',
      toastNoVoice: '🔇 No matching voice on this device yet — read it aloud for now. You can add voices in your device\'s text-to-speech settings.',
      toastRepeat: function (n) { return '🎉 3× repeat complete! Total: ' + n; },
      soonToast: 'Available after store release — nothing was charged.',
      repKicker: '🔁 3-Step Repeat Loop',
      repStep1: '1.0x Listen',
      repStep2: '0.75x Slow',
      repStep3: 'Say it!',
      repPlay1: '▶ Listen at 1.0x',
      repPlay2: '🐢 Listen slowly at 0.75x',
      repHint1: 'First, hear it at normal speed.',
      repHint2: 'Now hear every sound stretched out.',
      repSkip: 'Skip ›',
      repNext: 'Next ›',
      repTurnTitle: 'Your turn — say it out loud!',
      repMic: '🎤 Try with mic',
      repSaid: 'I said it! ✓',
      repListening: '🎙️ Listening… say it out loud!',
      repHeard: '🎙️ Got it! Nice pronunciation!',
      repError: 'Couldn’t hear you — no problem, say it out loud and tap “I said it! ✓”.',
      repUnsupported: 'Mic isn’t available in this browser — just say it out loud and tap “I said it! ✓”.',
      repDoneTitle: 'Great job — 3× complete!',
      repDoneP: function (ko, n) { return 'You practiced <b>' + ko + '</b> · Total repeats: <b>' + n + '</b>'; },
      repAgain: '↺ Practice again',
      repDoneBtn: 'Done',
      repCount: function (n) { return n + (n === 1 ? ' repeat completed' : ' repeats completed'); },
      repLeft: function (left) { return 'Free repeats left today: ' + left; },
      repAudioNote: '🔇 Audio isn’t available here — read it out loud, then tap Next.',
      proTitle: 'Go <span>Pro</span>',
      proSub: 'Unlock Core Patterns 4,000, every Survival phrase, every region comparison, every cultural tip — and unlimited 3× repeats.',
      proF0t: 'Core Patterns 4,000 (3,980 unlocked)',
      proF0s: '1st pattern in each of the 20 categories free · unlock the other 3,980',
      proF1t: 'All 1,800 Survival Korean phrases',
      proF1s: '3 free in every category · unlock the other 1,702',
      proF2t: 'All 200 region comparisons',
      proF2s: 'Sets #01–#03 are free · unlock the other 197',
      proF3t: 'All 1,500 cultural tips',
      proF3s: 'Free on the first 3 sets · unlock the other 1,485',
      proF4t: 'Unlimited 3× Repeat Loops',
      proF4s: '3 free loops a day · unlimited with Pro',
      priceMonthly: 'Monthly',
      perMo: '/mo',
      priceMonthlySub: 'Cancel anytime',
      priceYearly: 'Yearly',
      perYr: '/yr',
      saveBadge: 'SAVE 40%',
      priceYearlySub: '7-day free trial · $4.17/mo',
      priceLifetime: 'Launch Lifetime',
      once: 'once',
      priceLifetimeSub: 'Launch price · keep forever',
      proCtaTrial: 'Start 7-day free trial',
      proCtaLifetime: 'Unlock Lifetime',
      proFineMonthly: '7 days free, then $6.99/mo · Auto-renews · Cancel anytime in Google Play.',
      proFineYearly: '7 days free, then $49.99/yr · Auto-renews · Cancel anytime in Google Play.',
      proFineLifetime: 'One-time $24.99 · keep it forever · Billed through Google Play.',
      restoreBtn: 'Restore purchases',
      manageBtn: 'Manage subscription',
      proNoteRepeat: 'You’ve used today’s 3 free repeat loops — Pro makes them unlimited.',
      proNoteCompare: 'Sets #04–#200 are included with Pro. Free preview: #01–#03.',
      proNoteTip: 'This cultural tip is included with Pro. Free tip preview: the first 3 sets.',
      proNoteSurvival: 'Survival Korean: the first 3 phrases in each category are free — the other 1,702 are Pro.',
      proNotePatterns: 'Core Patterns: the 1st pattern in every category is free — the other 3,980 are Pro.',
      quizBannerTitle: "Today's 1-Min Quiz",
      quizBannerBadge: 'Daily 5',
      quizBannerSub: '5 new questions every day · 120 slang & dialect Qs · 1 minute',
      quizBannerDone: function (score, total, streak) { return '✓ Today: ' + score + '/' + total + ' · 🔥 ' + streak + '-day streak'; },
      proNoteQuiz: 'Quiz retry: replay fresh 5-question practice rounds as often as you like with Pro.',
      proF5t: 'Unlimited 1-Min Quiz retries',
      proF5s: 'Daily 5-question quiz is always free · Pro adds unlimited fresh practice rounds',
      proLater: 'Maybe later',
      vocabBannerTitle: "Essential Vocab 6,000",
      vocabBannerBadge: "700 free",
      vocabBannerSub: "35 topics · 6,000 words · 10 languages · flashcards",
      vocabBrandSub: "Vocab 6,000",
      vocabTitle: "Essential Korean Vocabulary 6,000",
      vocabIntro: "35 topics · 700 free · 5,300 Pro",
      vocabModeList: "📇 Card list",
      vocabModeFlash: "🃏 Flashcard",
      metaHintVocab: "First 20 words in every topic are free",
      catFreeVocab: "20 free · 180 pro",
      lockVocabRow: "🔒 Unlock this word with MalPop Pro",
      proNoteVocab: "Essential Korean Vocabulary: the first 20 words in each of the 35 topics are free (700 free) — the other 5,300 are Pro.",
      proF6t: "Essential Korean Vocabulary 6,000",
      proF6s: "First 20 words in every topic free (700 free) · unlock the other 5,300",
      countVocab: function (n) { return n + (n === 1 ? ' word' : ' words'); },
      vocabShowMore: "Show more",
      vocabFlipHint: "Tap to flip",
      vocabSavedPill: function (n) { return '🔖 Saved (' + n + ')'; },
      vocabSavedEmpty: "No saved words yet — tap 🔖 on a word to save it.",
      vocabSave: "Save word",
      vocabFlashLocked: "🔒 Unlock this word with Pro",
      vocabBack: "Back",
      posNoun: "noun",
      posVerb: "verb",
      posAdj: "adjective",
      posAdv: "adverb",
      posNum: "number",
      posPron: "pronoun",
      posDet: "determiner",
      posInterj: "interjection",
      posPhrase: "expression"
    },
    ja: {
      docTitle: 'MalPop Korean — 本物の韓国語と方言をひとくちずつ',
      heroTitle: '本物の韓国語を、<br>ひとくちずつ。',
      heroSub: '核心パターン 4,000 · 方言 1,000 · サバイバル 1,800 · 3分ハングル',
      phonTitle: 'かんたん発音',
      phonSample: '「パプ ムンナ？」みたいに',
      tabDialects: '方言 (1,000)',
      tabSurvival: 'サバイバル (1,800)',
      tabPatterns: 'パターン (4,000)',
      tabCompare: '地域くらべ (200)',
      metaHintDialect: '🔊 をタップして聞く',
      metaHintSurvival: '各カテゴリ最初の3つは無料',
      metaHintPatterns: '各カテゴリの1つ目は無料',
      catFreePatterns: '1つ無料 · 299個Pro',
      patternFree: '無料',
      examplesLabel: '例文',
      countPatterns: function (n) { return n + 'パターン'; },
      showMorePatterns: 'もっと見る',
      lockPatternRow: '🔒 MalPop Pro でこのパターンを解放',
      emptyDialect: '条件に合うフレーズがありません。',
      compareTitle: '同じ意味、5つの味',
      compareIntro: 'フレーズをタップすると、<b>ソウル・釜山・全羅道・忠清道・済州島</b>での言い方を並べて比べられます。',
      footPrivacy: 'プライバシーポリシー',
      all: 'すべて',
      tipTag: 'ひとこと',
      actListen: '▶ 1.0倍 聞く',
      actSlow: '🐢 0.75倍 ゆっくり',
      actRepeat: '🔁 3回リピート',
      listen: '聞く',
      streakOne: '🔥 1日連続',
      streakMany: function (n) { return '🔥 ' + n + '日連続'; },
      countExpr: function (n) { return n + 'フレーズ'; },
      politeLabel: '🙇 敬語・존댓말',
      casualLabel: '😎 タメ語・반말',
      lockRow: '🔒 MalPop Pro でこのフレーズを解放',
      lockCompareRow: '🔒 この比較を Pro で解放',
      tipProBadge: '✨ PRO',
      tipLockHint: '文化メモを Pro で解放',
      catFree: '3つ無料・47 Pro',
      catFreeFmt: function (f, p) { return f + 'つ無料 · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + 'つ無料 · ' + p + ' Pro'; },
      toastPhonOn: 'かんたん発音 ON — 響きのまま読んでみよう',
      toastPhonOff: 'かんたん発音 OFF',
      toastNoAudio: '🔇 この環境では音声を再生できません — 声に出して読んでみよう！',
      toastNoVoice: '🔇 この端末に合う音声がまだありません — 今は声に出して読んでみよう。端末の設定で音声を追加できます。',
      toastRepeat: function (n) { return '🎉 3回リピート完了！ 累計 ' + n + '回'; },
      soonToast: 'ストア公開後にご利用いただけます — 請求はありません。',
      repKicker: '🔁 3ステップ・リピート',
      repStep1: '1.0倍 聞く',
      repStep2: '0.75倍 ゆっくり',
      repStep3: '言ってみる！',
      repPlay1: '▶ 1.0倍で聞く',
      repPlay2: '🐢 0.75倍でゆっくり聞く',
      repHint1: 'まずは普通の速さで聞いてみましょう。',
      repHint2: '今度はゆっくり、音を確かめて。',
      repSkip: 'スキップ ›',
      repNext: '次へ ›',
      repTurnTitle: 'あなたの番 — 声に出してみよう！',
      repMic: '🎤 マイクで試す',
      repSaid: '言えた！✓',
      repListening: '🎙️ 聞いています… 声に出してね！',
      repHeard: '🎙️ バッチリ聞こえたよ！',
      repError: '聞き取れませんでした。声に出して「言えた！✓」を押してね。',
      repUnsupported: 'このブラウザではマイクが使えません。声に出して「言えた！✓」を押してね。',
      repDoneTitle: 'お見事 — 3回完了！',
      repDoneP: function (ko, n) { return '<b>' + ko + '</b> を練習しました · 累計リピート <b>' + n + '</b>回'; },
      repAgain: '↺ もう一度',
      repDoneBtn: '完了',
      repCount: function (n) { return 'リピート累計 ' + n + '回'; },
      repLeft: function (left) { return '今日の無料リピート残り ' + left + '回'; },
      repAudioNote: '🔇 この環境では音声を再生できません — 声に出して読んでから「次へ」を押してね！',
      proTitle: '<span>Pro</span> にアップグレード',
      proSub: '核心パターン4,000・サバイバル韓国語・地域くらべ・文化メモのすべてと、3回リピート無制限を解放。',
      proF0t: '核心パターン 4,000（3,980個を解放）',
      proF0s: '20カテゴリ各1つ目は無料 · 残り3,980個を解放',
      proF1t: 'サバイバル韓国語 1,800フレーズすべて',
      proF1s: '各カテゴリ3つは無料 · 残り1,702フレーズを解放',
      proF2t: '地域くらべ 200セットすべて',
      proF2s: 'セット#01〜#03は無料 · 残り197セットを解放',
      proF3t: '文化メモ1,500個すべて',
      proF3s: '最初の3セットは無料 · 残り1,485個を解放',
      proF4t: '3回リピートが無制限',
      proF4s: '1日3回までは無料 · Proで無制限',
      priceMonthly: '月額',
      perMo: '/月',
      priceMonthlySub: 'いつでも解約OK',
      priceYearly: '年額',
      perYr: '/年',
      saveBadge: '40%お得',
      priceYearlySub: '7日間無料 · 月あたり約$4.17',
      priceLifetime: 'ローンチ永久版',
      once: '一括',
      priceLifetimeSub: 'ローンチ記念価格・ずっと使える',
      proCtaTrial: '7日間無料で試す',
      proCtaLifetime: '永久版を購入',
      proFineMonthly: '7日間無料、その後 $6.99/月 · 自動更新 · Google Play でいつでも解約',
      proFineYearly: '7日間無料、その後 $49.99/年 · 自動更新 · Google Play でいつでも解約',
      proFineLifetime: '一回 $24.99 · ずっと使える · Google Play で安全に決済',
      restoreBtn: '購入を復元',
      manageBtn: 'サブスクリプション管理',
      proNoteRepeat: '今日の無料リピート3回を使い切りました — Proなら無制限。',
      proNoteCompare: 'セット#04〜#200はProに含まれます。無料お試しは #01〜#03。',
      proNoteTip: 'この文化メモはProに含まれます。お試しは最初の3セット。',
      proNoteSurvival: 'サバイバル韓国語は各カテゴリ最初の3つが無料、残り1,702フレーズがPro。',
      proNotePatterns: '核心パターンは各カテゴリの1つ目が無料、残り3,980個がProです。',
      quizBannerTitle: '今日の1分韓国語クイズ',
      quizBannerBadge: '毎日5問',
      quizBannerSub: '毎日新しい5問 · スラング・方言120問 · 1分で完了',
      quizBannerDone: function (score, total, streak) { return '✓ 今日: ' + score + '/' + total + ' · 🔥 ' + streak + '日連続'; },
      proNoteQuiz: 'クイズの再挑戦：Proなら新しい5問の練習ラウンドを何度でも。',
      proF5t: '1分クイズの再挑戦が無制限',
      proF5s: '毎日の5問は常に無料 · Proで新しい練習ラウンドが無制限',
      proLater: 'あとで',
      vocabBannerTitle: "必須単語 6,000",
      vocabBannerBadge: "700語無料",
      vocabBannerSub: "35テーマ · 6,000語 · 10言語 · 単語カード",
      vocabBrandSub: "単語6,000",
      vocabTitle: "韓国語 必須単語 6,000",
      vocabIntro: "35テーマの日常単語 · 700語無料 · 5,300語 Pro",
      vocabModeList: "📇 カード一覧",
      vocabModeFlash: "🃏 フラッシュカード",
      metaHintVocab: "各テーマの最初の20語は無料",
      catFreeVocab: "20語無料 · 180語 Pro",
      lockVocabRow: "🔒 この単語は MalPop Pro で解放",
      proNoteVocab: "必須単語6,000：35テーマそれぞれの最初の20語（計700語）は無料、残りの5,300語は Pro です。",
      proF6t: "韓国語 必須単語 6,000",
      proF6s: "各テーマの最初の20語が無料（700語）· 残り5,300語を解放",
      countVocab: function (n) { return n + '語'; },
      vocabShowMore: "もっと見る",
      vocabFlipHint: "タップでめくる",
      vocabSavedPill: function (n) { return '🔖 保存済み (' + n + ')'; },
      vocabSavedEmpty: "保存した単語はまだありません — 単語の 🔖 をタップして保存。",
      vocabSave: "単語を保存",
      vocabFlashLocked: "🔒 Pro でこの単語を解放",
      vocabBack: "戻る",
      posNoun: "名詞",
      posVerb: "動詞",
      posAdj: "形容詞",
      posAdv: "副詞",
      posNum: "数詞",
      posPron: "代名詞",
      posDet: "連体詞",
      posInterj: "感嘆詞",
      posPhrase: "表現"
    },
    zh: {
      docTitle: 'MalPop Korean — 學會真正的韓語與方言',
      heroTitle: '說出真正的韓語，<br>一口一口學會。',
      heroSub: '4,000 個核心句型 · 1,000 句方言 · 1,800 句生存韓語 · 3 分鐘韓文字',
      phonTitle: '注音發音',
      phonSample: '像「帕普 莫勾搜喲？」這樣',
      tabDialects: '方言 (1,000)',
      tabSurvival: '生存 (1,800)',
      tabPatterns: '句型 (4,000)',
      tabCompare: '地區對比 (200)',
      metaHintDialect: '點 🔊 聆聽發音',
      metaHintSurvival: '每類前 3 句免費',
      metaHintPatterns: '每類第 1 個句型免費',
      catFreePatterns: '1 個免費 · 299 個 Pro',
      patternFree: '免費',
      examplesLabel: '例句',
      countPatterns: function (n) { return n + ' 個句型'; },
      showMorePatterns: '載入更多',
      lockPatternRow: '🔒 用 MalPop Pro 解鎖這個句型',
      emptyDialect: '沒有符合條件的句子。',
      compareTitle: '同一句話，五種味道',
      compareIntro: '點選任一句子，看看<b>首爾 · 釜山 · 全羅道 · 忠清道 · 濟州島</b>各自怎麼說。',
      footPrivacy: '隱私權政策',
      all: '全部',
      tipTag: '小知識',
      actListen: '▶ 1.0倍 聆聽',
      actSlow: '🐢 0.75倍 慢速',
      actRepeat: '🔁 重複 3 次',
      listen: '聆聽',
      streakOne: '🔥 連續 1 天',
      streakMany: function (n) { return '🔥 連續 ' + n + ' 天'; },
      countExpr: function (n) { return n + ' 句'; },
      politeLabel: '🙇 敬語 · 존댓말',
      casualLabel: '😎 半語 · 반말',
      lockRow: '🔒 用 MalPop Pro 解鎖這句',
      lockCompareRow: '🔒 用 Pro 解鎖這組對比',
      tipProBadge: '✨ PRO',
      tipLockHint: '用 Pro 解鎖文化小知識',
      catFree: '3 句免費 · 47 句 Pro',
      catFreeFmt: function (f, p) { return f + ' 句免費 · ' + p + ' 句 Pro'; },
      catFreePatFmt: function (f, p) { return f + ' 個免費 · ' + p + ' 個 Pro'; },
      toastPhonOn: '注音發音 ON — 照著唸就對了',
      toastPhonOff: '注音發音 OFF',
      toastNoAudio: '🔇 此環境沒有語音可播放 — 大聲唸出來試試看！',
      toastNoVoice: '🔇 此设备还没有匹配的语音 — 先大声读出来吧。可在系统设置中添加语音。',
      toastRepeat: function (n) { return '🎉 重複 3 次完成！累計 ' + n + ' 次'; },
      soonToast: '商店上架後即可使用 — 不會收取費用。',
      repKicker: '🔁 三步重複練習',
      repStep1: '1.0倍 聆聽',
      repStep2: '0.75倍 慢速',
      repStep3: '開口說！',
      repPlay1: '▶ 用 1.0 倍聆聽',
      repPlay2: '🐢 用 0.75 倍慢慢聽',
      repHint1: '先用正常速度聽一次。',
      repHint2: '再聽一次放慢的每個音。',
      repSkip: '跳過 ›',
      repNext: '下一步 ›',
      repTurnTitle: '換你了 — 大聲說出來！',
      repMic: '🎤 用麥克風試試',
      repSaid: '我說了！✓',
      repListening: '🎙️ 正在聆聽… 大聲說出來！',
      repHeard: '🎙️ 收到了！發音很棒！',
      repError: '沒聽清楚 — 沒關係，大聲說出來再按「我說了！✓」。',
      repUnsupported: '這個瀏覽器無法使用麥克風 — 大聲唸出來再按「我說了！✓」。',
      repDoneTitle: '太棒了 — 完成 3 次！',
      repDoneP: function (ko, n) { return '你練習了 <b>' + ko + '</b> · 累計重複 <b>' + n + '</b> 次'; },
      repAgain: '↺ 再練一次',
      repDoneBtn: '完成',
      repCount: function (n) { return '已重複 ' + n + ' 次'; },
      repLeft: function (left) { return '今日免費重複次數剩 ' + left + ' 次'; },
      repAudioNote: '🔇 此環境無法播放語音 — 大聲唸出來再按「下一步」！',
      proTitle: '升級 <span>Pro</span>',
      proSub: '解鎖核心句型 4,000、全部生存韓語、所有地區對比、所有文化小知識，以及無限次 3 次重複練習。',
      proF0t: '核心句型 4,000（解鎖 3,980 個）',
      proF0s: '20 個類別各第 1 個免費 · 解鎖其餘 3,980 個',
      proF1t: '全部 1,800 句生存韓語',
      proF1s: '每類 3 句免費 · 解鎖其餘 1,702 句',
      proF2t: '全部 200 組地區對比',
      proF2s: '#01–#03 免費 · 解鎖其餘 197 組',
      proF3t: '全部 1,500 則文化小知識',
      proF3s: '前 3 組免費 · 解鎖其餘 1,485 則',
      proF4t: '無限次 3 次重複練習',
      proF4s: '每天 3 次免費 · Pro 無限使用',
      priceMonthly: '月付',
      perMo: '/月',
      priceMonthlySub: '隨時可取消',
      priceYearly: '年付',
      perYr: '/年',
      saveBadge: '省 40%',
      priceYearlySub: '免費試用 7 天 · 每月約 $4.17',
      priceLifetime: '上市終身版',
      once: '一次',
      priceLifetimeSub: '上市價 · 永久使用',
      proCtaTrial: '免費試用 7 天',
      proCtaLifetime: '解鎖終身版',
      proFineMonthly: '免費 7 天，之後 $6.99/月 · 自動續訂 · 可隨時在 Google Play 取消',
      proFineYearly: '免費 7 天，之後 $49.99/年 · 自動續訂 · 可隨時在 Google Play 取消',
      proFineLifetime: '一次付 $24.99 · 永久使用 · 透過 Google Play 安全結帳',
      restoreBtn: '恢復購買',
      manageBtn: '管理訂閱',
      proNoteRepeat: '今天的 3 次免費重複已用完 — 升級 Pro 即可無限使用。',
      proNoteCompare: '#04–#200 組對比包含在 Pro 內。免費體驗：#01–#03。',
      proNoteTip: '這則文化小知識包含在 Pro 內。免費體驗：前 3 組。',
      proNoteSurvival: '生存韓語每類前 3 句免費，其餘 1,702 句為 Pro。',
      proNotePatterns: '核心句型每類第 1 個免費，其餘 3,980 個為 Pro。',
      quizBannerTitle: '今日 1 分鐘韓語小測驗',
      quizBannerBadge: '每日 5 題',
      quizBannerSub: '每天 5 道新題 · 120 道流行語與方言 · 1 分鐘完成',
      quizBannerDone: function (score, total, streak) { return '✓ 今日：' + score + '/' + total + ' · 🔥 連續 ' + streak + ' 天'; },
      proNoteQuiz: '重新挑戰：升級 Pro 後可無限次練習新的 5 題回合。',
      proF5t: '1 分鐘測驗無限重新挑戰',
      proF5s: '每日 5 題永遠免費 · Pro 可無限練習全新回合',
      proLater: '再看看',
      vocabBannerTitle: "必備單字 6,000",
      vocabBannerBadge: "700 個免費",
      vocabBannerSub: "35 主題 · 6,000 字 · 10 語言 · 單字卡",
      vocabBrandSub: "單字 6,000",
      vocabTitle: "韓語必備單字 6,000",
      vocabIntro: "35 主題 · 700 個免費 · 5,300 個 Pro",
      vocabModeList: "📇 卡片清單",
      vocabModeFlash: "🃏 單字卡",
      metaHintVocab: "每個主題前 20 個單字免費",
      catFreeVocab: "20 個免費 · 180 個 Pro",
      lockVocabRow: "🔒 用 MalPop Pro 解鎖這個單字",
      proNoteVocab: "必備單字 6,000：35 個主題各前 20 個字（共 700 個）免費，其餘 5,300 個為 Pro。",
      proF6t: "韓語必備單字 6,000",
      proF6s: "每個主題前 20 個單字免費（700 個）· 解鎖其餘 5,300 個",
      countVocab: function (n) { return n + ' 個單字'; },
      vocabShowMore: "載入更多",
      vocabFlipHint: "點一下翻面",
      vocabSavedPill: function (n) { return '🔖 已收藏 (' + n + ')'; },
      vocabSavedEmpty: "還沒有收藏的單字 — 點單字上的 🔖 收藏。",
      vocabSave: "收藏單字",
      vocabFlashLocked: "🔒 用 Pro 解鎖這個單字",
      vocabBack: "返回",
      posNoun: "名詞",
      posVerb: "動詞",
      posAdj: "形容詞",
      posAdv: "副詞",
      posNum: "數詞",
      posPron: "代名詞",
      posDet: "冠形詞",
      posInterj: "感嘆詞",
      posPhrase: "慣用語"
    },
    /* @langs-new:start */
    es: {
      docTitle: "MalPop Korean — Aprende coreano real y sus dialectos",
      heroTitle: "Habla coreano de verdad,<br>poquito a poco.",
      heroSub: '4.000 patrones clave · 1.000 dialectos · 1.800 de supervivencia · Hangul en 3 min',
      phonTitle: "Fonética fácil",
      phonSample: "“bop moot-nah?” — romanización en inglés",
      tabDialects: "Dialectos (1.000)",
      tabSurvival: 'Supervivencia (1.800)',
      tabPatterns: "Patrones (4.000)",
      tabCompare: 'Comparar (200)',
      metaHintDialect: "Toca 🔊 para escucharlo",
      metaHintSurvival: "Las 3 primeras de cada categoría son gratis",
      metaHintPatterns: "El 1.er patrón de cada categoría es gratis",
      catFreePatterns: "1 gratis · 299 Pro",
      patternFree: "GRATIS",
      examplesLabel: "Ejemplos",
      countPatterns: function (n) { return fmt({one:"{n} patrón",other:"{n} patrones"}, { n: n }); },
      showMorePatterns: "Mostrar más",
      lockPatternRow: "🔒 Desbloquea este patrón con MalPop Pro",
      emptyDialect: "No hay expresiones que coincidan con esos filtros.",
      compareTitle: "La misma frase, cinco acentos",
      compareIntro: "Toca cualquier frase para ver cómo dicen exactamente lo mismo en <b>Seúl · Busan · Jeolla · Chungcheong · Jeju</b>.",
      footPrivacy: "Política de privacidad",
      all: "Todos",
      tipTag: "CONSEJO",
      actListen: "▶ 1.0x Escuchar",
      actSlow: "🐢 0.75x Lento",
      actRepeat: "🔁 Repetir 3×",
      listen: "Escuchar",
      streakOne: "🔥 Racha de 1 día",
      streakMany: function (n) { return fmt("🔥 Racha de {n} días", { n: n }); },
      countExpr: function (n) { return fmt({one:"{n} expresión",other:"{n} expresiones"}, { n: n }); },
      politeLabel: "🙇 Formal · 존댓말",
      casualLabel: "😎 Informal · 반말",
      lockRow: "🔒 Desbloquea esta frase con MalPop Pro",
      lockCompareRow: "🔒 Desbloquea esta comparación con Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "Desbloquea el consejo cultural con Pro",
      catFree: '3 gratis · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      toastPhonOn: "Fonética fácil ACTIVADA — léelo tal como suena",
      toastPhonOff: "Fonética fácil DESACTIVADA",
      toastNoAudio: "🔇 No hay audio disponible aquí — ¡léelo en voz alta!",
      toastNoVoice: '🔇 Aún no hay una voz adecuada en este dispositivo — léelo en voz alta por ahora. Puedes añadir voces en los ajustes del dispositivo.',
      toastRepeat: function (n) { return fmt("🎉 ¡3 repeticiones completas! Total: {n}", { n: n }); },
      soonToast: "Disponible tras el lanzamiento en la tienda — no se ha cobrado nada.",
      repKicker: "🔁 Repetición en 3 pasos",
      repStep1: "1.0x Escuchar",
      repStep2: "0.75x Lento",
      repStep3: "¡Dilo!",
      repPlay1: "▶ Escuchar a 1.0x",
      repPlay2: "🐢 Escuchar despacio a 0.75x",
      repHint1: "Primero, escúchalo a velocidad normal.",
      repHint2: "Ahora escucha cada sonido bien despacio.",
      repSkip: "Saltar ›",
      repNext: "Siguiente ›",
      repTurnTitle: "Tu turno — ¡dilo en voz alta!",
      repMic: "🎤 Probar con micrófono",
      repSaid: "¡Lo dije! ✓",
      repListening: "🎙️ Escuchando… ¡dilo en voz alta!",
      repHeard: "🎙️ ¡Muy bien! ¡Buena pronunciación!",
      repError: "No se pudo oír — sin problema, dilo en voz alta y toca “¡Lo dije! ✓”.",
      repUnsupported: "El micrófono no está disponible en este navegador — dilo en voz alta y toca “¡Lo dije! ✓”.",
      repDoneTitle: "¡Genial — 3 repeticiones completas!",
      repDoneP: function (ko, n) { return fmt("Practicaste <b>{ko}</b> · Repeticiones totales: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Practicar otra vez",
      repDoneBtn: "Listo",
      repCount: function (n) { return fmt({one:"{n} repetición completada",other:"{n} repeticiones completadas"}, { n: n }); },
      repLeft: function (left) { return fmt("Repeticiones gratis que quedan hoy: {left}", { left: left }); },
      repAudioNote: "🔇 Aquí no hay audio — léelo en voz alta y toca Siguiente.",
      proTitle: "Hazte <span>Pro</span>",
      proSub: "Desbloquea los 4.000 patrones clave, todas las frases de supervivencia, todas las comparaciones regionales, todos los consejos culturales y repeticiones 3× ilimitadas.",
      proF0t: "Patrones clave 4.000 (3.980 desbloqueados)",
      proF0s: "1.er patrón de cada una de las 20 categorías gratis · desbloquea los otros 3.980",
      proF1t: 'Las 1.800 frases de coreano de supervivencia',
      proF1s: '3 gratis en cada categoría · desbloquea las otras 1.702',
      proF2t: 'Las 200 comparaciones regionales',
      proF2s: 'Los sets #01–#03 son gratis · desbloquea los otros 197',
      proF3t: 'Los 1.500 consejos culturales',
      proF3s: 'Gratis en los 3 primeros sets · desbloquea los otros 1.485',
      proF4t: "Repeticiones 3× ilimitadas",
      proF4s: "3 repeticiones gratis al día · ilimitadas con Pro",
      priceMonthly: "Mensual",
      perMo: "/mes",
      priceMonthlySub: "Cancela cuando quieras",
      priceYearly: "Anual",
      perYr: "/año",
      saveBadge: "AHORRA 40 %",
      priceYearlySub: "Prueba gratis de 7 días · 4,17 $/mes",
      priceLifetime: "Lifetime de lanzamiento",
      once: "pago único",
      priceLifetimeSub: "Precio de lanzamiento · para siempre",
      proCtaTrial: "Empezar prueba gratis de 7 días",
      proCtaLifetime: "Desbloquear Lifetime",
      proFineMonthly: "7 días gratis y luego 6,99 $/mes · Se renueva automáticamente · Cancela cuando quieras en Google Play.",
      proFineYearly: "7 días gratis y luego 49,99 $/año · Se renueva automáticamente · Cancela cuando quieras en Google Play.",
      proFineLifetime: "Pago único de 24,99 $ · para siempre · Se cobra a través de Google Play.",
      restoreBtn: "Restaurar compras",
      manageBtn: "Gestionar suscripción",
      proNoteRepeat: "Ya usaste tus 3 repeticiones gratis de hoy — con Pro son ilimitadas.",
      proNoteCompare: 'Los sets #04–#200 están incluidos con Pro. Vista previa gratis: #01–#03.',
      proNoteTip: "Este consejo cultural está incluido con Pro. Vista previa gratis: los 3 primeros sets.",
      proNoteSurvival: 'Supervivencia: las 3 primeras frases de cada categoría son gratis — las otras 1.702 son Pro.',
      proNotePatterns: "Patrones clave: el 1.er patrón de cada categoría es gratis — los otros 3.980 son Pro.",
      quizBannerTitle: "Quiz de 1 minuto de hoy",
      quizBannerBadge: "5 al día",
      quizBannerSub: "5 preguntas nuevas cada día · 120 de jerga y dialecto · 1 minuto",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Hoy: {score}/{total} · 🔥 racha de {streak} días", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Reintento del quiz: con Pro, repite rondas de práctica de 5 preguntas nuevas sin límite.",
      proF5t: "Reintentos ilimitados del quiz de 1 minuto",
      proF5s: "El quiz diario de 5 preguntas siempre es gratis · Pro añade rondas de práctica ilimitadas",
      proLater: "Quizás más tarde",
      vocabBannerTitle: "Vocabulario esencial 6,000",
      vocabBannerBadge: "700 gratis",
      vocabBannerSub: "35 temas · 6,000 palabras · 10 idiomas · tarjetas didácticas",
      vocabBrandSub: "vocabulario 6,000",
      vocabTitle: "Vocabulario coreano esencial 6,000",
      vocabIntro: "35 temas · 700 gratis · 5,300 Pro",
      vocabModeList: "📇 Lista de tarjetas",
      vocabModeFlash: "🃏 Tarjeta didáctica",
      metaHintVocab: "Las primeras 20 palabras de cada tema son gratuitas.",
      catFreeVocab: "20 gratis · 180 pro",
      lockVocabRow: "🔒 Desbloquea esta palabra con MalPop Pro",
      proNoteVocab: "Vocabulario coreano esencial: las primeras 20 palabras de cada uno de los 35 temas son gratuitas (700 gratis); las otras 5,300 son Pro.",
      proF6t: "Vocabulario coreano esencial 6,000",
      proF6s: "Las primeras 20 palabras de cada tema gratis (700 gratis) · desbloquea las otras 5,300",
      countVocab: function (n) { return fmt({one:"{n} palabra",other:"{n} palabras"}, { n: n }); },
      vocabShowMore: "Mostrar más",
      vocabFlipHint: "Toque para voltear",
      vocabSavedPill: function (n) { return fmt("🔖 Guardadas ({n})", { n: n }); },
      vocabSavedEmpty: "Aún no hay palabras guardadas: toca 🔖 en una palabra para guardarla.",
      vocabSave: "Guardar palabra",
      vocabFlashLocked: "🔒 Desbloquea esta palabra con Pro",
      vocabBack: "Atrás",
      posNoun: "sustantivo",
      posVerb: "verbo",
      posAdj: "adjetivo",
      posAdv: "adverbio",
      posNum: "número",
      posPron: "pronombre",
      posDet: "determinante",
      posInterj: "interjección",
      posPhrase: "expresión"
    },
    id: {
      docTitle: "MalPop Korean — Belajar Bahasa Korea Asli & Dialeknya",
      heroTitle: "Bicara bahasa Korea asli,<br>sedikit demi sedikit.",
      heroSub: '4.000 pola inti · 1.000 dialek · 1.800 ungkapan darurat · Hangul 3 menit',
      phonTitle: "Ejaan mudah",
      phonSample: "“bop moot-nah?” — cara baca bahasa Inggris",
      tabDialects: "Dialek (1.000)",
      tabSurvival: 'Darurat (1.800)',
      tabPatterns: "Pola (4.000)",
      tabCompare: 'Bandingkan (200)',
      metaHintDialect: "Ketuk 🔊 untuk mendengar",
      metaHintSurvival: "3 pertama di tiap kategori gratis",
      metaHintPatterns: "Pola ke-1 di tiap kategori gratis",
      catFreePatterns: "1 gratis · 299 Pro",
      patternFree: "GRATIS",
      examplesLabel: "Contoh",
      countPatterns: function (n) { return fmt("{n} pola", { n: n }); },
      showMorePatterns: "Tampilkan lagi",
      lockPatternRow: "🔒 Buka pola ini dengan MalPop Pro",
      emptyDialect: "Tidak ada ungkapan yang cocok dengan filter itu.",
      compareTitle: "Kalimat sama, lima cita rasa",
      compareIntro: "Ketuk kalimat mana pun untuk melihat bagaimana <b>Seoul · Busan · Jeolla · Chungcheong · Jeju</b> mengucapkan hal yang sama persis.",
      footPrivacy: "Kebijakan Privasi",
      all: "Semua",
      tipTag: "TIPS",
      actListen: "▶ 1.0x Dengar",
      actSlow: "🐢 0.75x Pelan",
      actRepeat: "🔁 Ulang 3×",
      listen: "Dengar",
      streakOne: "🔥 Streak 1 hari",
      streakMany: function (n) { return fmt("🔥 Streak {n} hari", { n: n }); },
      countExpr: function (n) { return fmt("{n} ungkapan", { n: n }); },
      politeLabel: "🙇 Sopan · 존댓말",
      casualLabel: "😎 Akrab · 반말",
      lockRow: "🔒 Buka ungkapan ini dengan MalPop Pro",
      lockCompareRow: "🔒 Buka perbandingan ini dengan Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "Buka tips budaya dengan Pro",
      catFree: '3 gratis · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      toastPhonOn: "Ejaan mudah AKTIF — baca seperti bunyinya",
      toastPhonOff: "Ejaan mudah NONAKTIF",
      toastNoAudio: "🔇 Tidak ada audio di sini — baca dengan suara keras!",
      toastNoVoice: '🔇 Perangkat ini belum punya suara yang cocok — coba baca dengan suara keras dulu. Kamu bisa menambah suara di pengaturan perangkat.',
      toastRepeat: function (n) { return fmt("🎉 3× ulang selesai! Total: {n}", { n: n }); },
      soonToast: "Tersedia setelah rilis di toko — tidak ada biaya yang ditagihkan.",
      repKicker: "🔁 Ulangi 3 Langkah",
      repStep1: "1.0x Dengar",
      repStep2: "0.75x Pelan",
      repStep3: "Ucapkan!",
      repPlay1: "▶ Dengar 1.0x",
      repPlay2: "🐢 Dengar pelan 0.75x",
      repHint1: "Pertama, dengarkan dengan kecepatan normal.",
      repHint2: "Sekarang dengarkan tiap bunyi diperlambat.",
      repSkip: "Lewati ›",
      repNext: "Lanjut ›",
      repTurnTitle: "Giliranmu — ucapkan dengan suara keras!",
      repMic: "🎤 Coba dengan mikrofon",
      repSaid: "Sudah kuucapkan! ✓",
      repListening: "🎙️ Mendengarkan… ucapkan dengan suara keras!",
      repHeard: "🎙️ Bagus! Pelafalanmu mantap!",
      repError: "Tidak terdengar — tidak masalah, ucapkan dengan suara keras lalu ketuk “Sudah kuucapkan! ✓”.",
      repUnsupported: "Mikrofon tidak tersedia di browser ini — ucapkan dengan suara keras lalu ketuk “Sudah kuucapkan! ✓”.",
      repDoneTitle: "Hebat — 3× selesai!",
      repDoneP: function (ko, n) { return fmt("Kamu berlatih <b>{ko}</b> · Total ulangan: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Latih lagi",
      repDoneBtn: "Selesai",
      repCount: function (n) { return fmt("{n} ulangan selesai", { n: n }); },
      repLeft: function (left) { return fmt("Sisa ulangan gratis hari ini: {left}", { left: left }); },
      repAudioNote: "🔇 Audio tidak tersedia di sini — baca dengan suara keras lalu ketuk Lanjut.",
      proTitle: "Jadi <span>Pro</span>",
      proSub: "Buka 4.000 Pola Inti, semua ungkapan Darurat, semua perbandingan daerah, semua tips budaya — dan ulangan 3× tanpa batas.",
      proF0t: "4.000 Pola Inti (3.980 terbuka)",
      proF0s: "Pola ke-1 di tiap 20 kategori gratis · buka 3.980 lainnya",
      proF1t: 'Semua 1.800 ungkapan Darurat',
      proF1s: '3 gratis di tiap kategori · buka 1.702 lainnya',
      proF2t: 'Semua 200 perbandingan daerah',
      proF2s: 'Set #01–#03 gratis · buka 197 lainnya',
      proF3t: 'Semua 1.500 tips budaya',
      proF3s: 'Gratis di 3 set pertama · buka 1.485 lainnya',
      proF4t: "Ulangan 3× tanpa batas",
      proF4s: "3 ulangan gratis sehari · tanpa batas dengan Pro",
      priceMonthly: "Bulanan",
      perMo: "/bln",
      priceMonthlySub: "Batal kapan saja",
      priceYearly: "Tahunan",
      perYr: "/thn",
      saveBadge: "HEMAT 40%",
      priceYearlySub: "Uji coba gratis 7 hari · $4,17/bln",
      priceLifetime: "Lifetime Peluncuran",
      once: "sekali bayar",
      priceLifetimeSub: "Harga peluncuran · simpan selamanya",
      proCtaTrial: "Mulai uji coba gratis 7 hari",
      proCtaLifetime: "Buka Lifetime",
      proFineMonthly: "Gratis 7 hari, lalu $6,99/bln · Perpanjang otomatis · Batal kapan saja di Google Play.",
      proFineYearly: "Gratis 7 hari, lalu $49,99/thn · Perpanjang otomatis · Batal kapan saja di Google Play.",
      proFineLifetime: "Sekali bayar $24,99 · simpan selamanya · Ditagih melalui Google Play.",
      restoreBtn: "Pulihkan pembelian",
      manageBtn: "Kelola langganan",
      proNoteRepeat: "Kamu sudah memakai 3 ulangan gratis hari ini — dengan Pro jadi tanpa batas.",
      proNoteCompare: 'Set #04–#200 termasuk dalam Pro. Pratinjau gratis: #01–#03.',
      proNoteTip: "Tips budaya ini termasuk dalam Pro. Pratinjau gratis: 3 set pertama.",
      proNoteSurvival: 'Darurat: 3 ungkapan pertama di tiap kategori gratis — 1.702 lainnya Pro.',
      proNotePatterns: "Pola Inti: pola ke-1 di tiap kategori gratis — 3.980 lainnya Pro.",
      quizBannerTitle: "Kuis 1 Menit Hari Ini",
      quizBannerBadge: "5 per hari",
      quizBannerSub: "5 soal baru setiap hari · 120 soal slang & dialek · 1 menit",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Hari ini: {score}/{total} · 🔥 {streak} hari beruntun", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Ulang kuis: dengan Pro, mainkan ulang ronde latihan 5 soal baru sesering yang kamu mau.",
      proF5t: "Ulang kuis 1 menit tanpa batas",
      proF5s: "Kuis harian 5 soal selalu gratis · Pro menambah ronde latihan tanpa batas",
      proLater: "Nanti saja",
      vocabBannerTitle: "Kosakata Penting 6,000",
      vocabBannerBadge: "700 gratis",
      vocabBannerSub: "35 topik · 6,000 kata · 10 bahasa · kartu flash",
      vocabBrandSub: "Kosakata 6,000",
      vocabTitle: "Kosakata Penting Bahasa Korea 6,000",
      vocabIntro: "35 topik · 700 gratis · 5,300 Pro",
      vocabModeList: "📇 Daftar kartu",
      vocabModeFlash: "🃏 Kartu Flash",
      metaHintVocab: "20 kata pertama di setiap topik gratis",
      catFreeVocab: "20 gratis · 180 pro",
      lockVocabRow: "🔒 Buka kunci kata ini dengan MalPop Pro",
      proNoteVocab: "Kosakata Penting Bahasa Korea: 20 kata pertama di masing-masing 35 topik gratis (700 gratis) — 5,300 kata lainnya adalah Pro.",
      proF6t: "Kosakata Penting Bahasa Korea 6,000",
      proF6s: "20 kata pertama di setiap topik gratis (700 gratis) · buka 5,300 kata lainnya",
      countVocab: function (n) { return fmt({one:"{n} kata",other:"{n} kata"}, { n: n }); },
      vocabShowMore: "Tampilkan lebih banyak",
      vocabFlipHint: "Ketuk untuk membalik",
      vocabSavedPill: function (n) { return fmt("🔖 Disimpan ({n})", { n: n }); },
      vocabSavedEmpty: "Belum ada kata yang disimpan — ketuk 🔖 pada kata untuk menyimpannya.",
      vocabSave: "Simpan kata",
      vocabFlashLocked: "🔒 Buka kunci kata ini dengan Pro",
      vocabBack: "Kembali",
      posNoun: "kata benda",
      posVerb: "kata kerja",
      posAdj: "kata sifat",
      posAdv: "kata keterangan",
      posNum: "kata bilangan",
      posPron: "kata ganti",
      posDet: "penentu",
      posInterj: "kata seru",
      posPhrase: "ekspresi"
    },
    vi: {
      docTitle: "MalPop Korean — Học tiếng Hàn thực tế & phương ngữ",
      heroTitle: "Nói tiếng Hàn thật,<br>từng chút một.",
      heroSub: '4.000 mẫu câu cốt lõi · 1.000 phương ngữ · 1.800 câu sinh tồn · Hangul 3 phút',
      phonTitle: "Phiên âm dễ",
      phonSample: "“bop moot-nah?” — phiên âm tiếng Anh",
      tabDialects: "Phương ngữ (1.000)",
      tabSurvival: 'Sinh tồn (1.800)',
      tabPatterns: "Mẫu câu (4.000)",
      tabCompare: 'So sánh (200)',
      metaHintDialect: "Nhấn 🔊 để nghe",
      metaHintSurvival: "3 câu đầu mỗi mục miễn phí",
      metaHintPatterns: "Mẫu câu đầu mỗi mục miễn phí",
      catFreePatterns: "1 miễn phí · 299 Pro",
      patternFree: "MIỄN PHÍ",
      examplesLabel: "Ví dụ",
      countPatterns: function (n) { return fmt("{n} mẫu câu", { n: n }); },
      showMorePatterns: "Xem thêm",
      lockPatternRow: "🔒 Mở khóa mẫu câu này với MalPop Pro",
      emptyDialect: "Không có câu nào khớp với bộ lọc.",
      compareTitle: "Cùng một câu, năm sắc thái",
      compareIntro: "Nhấn vào bất kỳ câu nào để xem <b>Seoul · Busan · Jeolla · Chungcheong · Jeju</b> nói cùng một ý như thế nào.",
      footPrivacy: "Chính sách quyền riêng tư",
      all: "Tất cả",
      tipTag: "MẸO",
      actListen: "▶ 1.0x Nghe",
      actSlow: "🐢 0.75x Chậm",
      actRepeat: "🔁 Lặp 3×",
      listen: "Nghe",
      streakOne: "🔥 Chuỗi 1 ngày",
      streakMany: function (n) { return fmt("🔥 Chuỗi {n} ngày", { n: n }); },
      countExpr: function (n) { return fmt("{n} câu", { n: n }); },
      politeLabel: "🙇 Lịch sự · 존댓말",
      casualLabel: "😎 Thân mật · 반말",
      lockRow: "🔒 Mở khóa câu này với MalPop Pro",
      lockCompareRow: "🔒 Mở khóa so sánh này với Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "Mở khóa mẹo văn hóa với Pro",
      catFree: '3 miễn phí · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' miễn phí · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' miễn phí · ' + p + ' Pro'; },
      toastPhonOn: "Đã BẬT phiên âm dễ — đọc theo âm là được",
      toastPhonOff: "Đã TẮT phiên âm dễ",
      toastNoAudio: "🔇 Ở đây không có âm thanh — hãy đọc to lên nhé!",
      toastNoVoice: '🔇 Thiết bị chưa có giọng đọc phù hợp — hãy đọc to lên nhé. Bạn có thể thêm giọng trong cài đặt thiết bị.',
      toastRepeat: function (n) { return fmt("🎉 Hoàn thành lặp 3×! Tổng cộng: {n}", { n: n }); },
      soonToast: "Có sau khi phát hành trên cửa hàng — chưa có khoản nào bị trừ.",
      repKicker: "🔁 Lặp 3 bước",
      repStep1: "1.0x Nghe",
      repStep2: "0.75x Chậm",
      repStep3: "Nói đi!",
      repPlay1: "▶ Nghe ở tốc độ 1.0x",
      repPlay2: "🐢 Nghe chậm ở tốc độ 0.75x",
      repHint1: "Đầu tiên, nghe ở tốc độ bình thường.",
      repHint2: "Giờ nghe từng âm thật chậm.",
      repSkip: "Bỏ qua ›",
      repNext: "Tiếp ›",
      repTurnTitle: "Đến lượt bạn — hãy nói to lên!",
      repMic: "🎤 Thử với micrô",
      repSaid: "Tôi đã nói! ✓",
      repListening: "🎙️ Đang nghe… hãy nói to lên!",
      repHeard: "🎙️ Tuyệt! Phát âm chuẩn đấy!",
      repError: "Không nghe rõ — không sao, hãy nói to lên rồi nhấn “Tôi đã nói! ✓”.",
      repUnsupported: "Trình duyệt này không dùng được micrô — cứ nói to lên rồi nhấn “Tôi đã nói! ✓”.",
      repDoneTitle: "Giỏi lắm — hoàn thành 3×!",
      repDoneP: function (ko, n) { return fmt("Bạn đã luyện <b>{ko}</b> · Tổng số lần lặp: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Luyện lại",
      repDoneBtn: "Xong",
      repCount: function (n) { return fmt("{n} lần lặp hoàn thành", { n: n }); },
      repLeft: function (left) { return fmt("Lượt lặp miễn phí còn lại hôm nay: {left}", { left: left }); },
      repAudioNote: "🔇 Ở đây không có âm thanh — hãy đọc to rồi nhấn Tiếp.",
      proTitle: "Nâng cấp <span>Pro</span>",
      proSub: "Mở khóa 4.000 mẫu câu cốt lõi, toàn bộ câu sinh tồn, mọi so sánh vùng miền, mọi mẹo văn hóa và lặp 3× không giới hạn.",
      proF0t: "4.000 mẫu câu cốt lõi (mở 3.980)",
      proF0s: "Mẫu câu đầu tiên mỗi mục trong 20 mục miễn phí · mở 3.980 mẫu còn lại",
      proF1t: 'Toàn bộ 1.800 câu tiếng Hàn sinh tồn',
      proF1s: '3 câu miễn phí mỗi mục · mở 1.702 câu còn lại',
      proF2t: 'Toàn bộ 200 bộ so sánh vùng miền',
      proF2s: 'Bộ #01–#03 miễn phí · mở 197 bộ còn lại',
      proF3t: 'Toàn bộ 1.500 mẹo văn hóa',
      proF3s: 'Miễn phí ở 3 bộ đầu · mở 1.485 mẹo còn lại',
      proF4t: "Lặp 3× không giới hạn",
      proF4s: "3 lượt miễn phí mỗi ngày · không giới hạn với Pro",
      priceMonthly: "Theo tháng",
      perMo: "/tháng",
      priceMonthlySub: "Hủy bất cứ lúc nào",
      priceYearly: "Theo năm",
      perYr: "/năm",
      saveBadge: "TIẾT KIỆM 40%",
      priceYearlySub: "Dùng thử 7 ngày miễn phí · $4,17/tháng",
      priceLifetime: "Bản trọn đời ra mắt",
      once: "một lần",
      priceLifetimeSub: "Giá ra mắt · giữ mãi mãi",
      proCtaTrial: "Bắt đầu dùng thử 7 ngày miễn phí",
      proCtaLifetime: "Mở khóa trọn đời",
      proFineMonthly: "Miễn phí 7 ngày, sau đó $6,99/tháng · Tự động gia hạn · Hủy bất cứ lúc nào trong Google Play.",
      proFineYearly: "Miễn phí 7 ngày, sau đó $49,99/năm · Tự động gia hạn · Hủy bất cứ lúc nào trong Google Play.",
      proFineLifetime: "Trả một lần $24,99 · giữ mãi mãi · Thanh toán qua Google Play.",
      restoreBtn: "Khôi phục giao dịch mua",
      manageBtn: "Quản lý gói đăng ký",
      proNoteRepeat: "Bạn đã dùng hết 3 lượt lặp miễn phí hôm nay — có Pro thì không giới hạn.",
      proNoteCompare: 'Các bộ #04–#200 có trong gói Pro. Xem trước miễn phí: #01–#03.',
      proNoteTip: "Mẹo văn hóa này có trong gói Pro. Xem trước miễn phí: 3 bộ đầu.",
      proNoteSurvival: 'Sinh tồn: 3 câu đầu mỗi mục miễn phí — 1.702 câu còn lại thuộc gói Pro.',
      proNotePatterns: "Mẫu câu cốt lõi: mẫu đầu tiên mỗi mục miễn phí — 3.980 mẫu còn lại thuộc gói Pro.",
      quizBannerTitle: "Quiz 1 phút hôm nay",
      quizBannerBadge: "5 câu/ngày",
      quizBannerSub: "5 câu mới mỗi ngày · 120 câu tiếng lóng & phương ngữ · 1 phút",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Hôm nay: {score}/{total} · 🔥 chuỗi {streak} ngày", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Làm lại quiz: với Pro, luyện lại các vòng 5 câu mới không giới hạn.",
      proF5t: "Làm lại quiz 1 phút không giới hạn",
      proF5s: "Quiz 5 câu hằng ngày luôn miễn phí · Pro mở thêm vòng luyện không giới hạn",
      proLater: "Để sau",
      vocabBannerTitle: "Từ Vựng Thiết Yếu 6,000",
      vocabBannerBadge: "700 miễn phí",
      vocabBannerSub: "35 chủ đề · 6,000 từ · 10 ngôn ngữ · flashcards",
      vocabBrandSub: "Từ vựng 6,000",
      vocabTitle: "Từ Vựng Tiếng Hàn Cần Thiết 6,000",
      vocabIntro: "35 chủ đề · 700 miễn phí · 5,300 Pro",
      vocabModeList: "📇 Danh sách thẻ",
      vocabModeFlash: "🃏 Thẻ nhớ",
      metaHintVocab: "20 từ đầu tiên trong mỗi chủ đề là miễn phí",
      catFreeVocab: "20 miễn phí · 180 Pro",
      lockVocabRow: "🔒 Mở khóa từ này với MalPop Pro",
      proNoteVocab: "Từ vựng tiếng Hàn thiết yếu: 20 từ đầu tiên trong mỗi chủ đề trong số 35 chủ đề là miễn phí (700 từ miễn phí) — 5,300 từ còn lại là Pro.",
      proF6t: "Từ Vựng Tiếng Hàn Cần Thiết 6,000",
      proF6s: "20 từ đầu tiên trong mỗi chủ đề miễn phí (700 miễn phí) · mở khóa 5,300 từ còn lại",
      countVocab: function (n) { return fmt({one:"{n} từ",other:"{n} từ"}, { n: n }); },
      vocabShowMore: "Hiển thị thêm",
      vocabFlipHint: "Nhấn để lật",
      vocabSavedPill: function (n) { return fmt("🔖 Đã lưu ({n})", { n: n }); },
      vocabSavedEmpty: "Chưa có từ nào được lưu — hãy nhấn 🔖 vào một từ để lưu.",
      vocabSave: "Lưu từ",
      vocabFlashLocked: "🔒 Mở khóa từ này với Pro",
      vocabBack: "Quay lại",
      posNoun: "danh từ",
      posVerb: "động từ",
      posAdj: "tính từ",
      posAdv: "trạng từ",
      posNum: "số từ",
      posPron: "đại từ",
      posDet: "từ hạn định",
      posInterj: "thán từ",
      posPhrase: "biểu hiện"
    },
    th: {
      docTitle: "MalPop Korean — เรียนภาษาเกาหลีจริง ๆ พร้อมภาษาถิ่น",
      heroTitle: "พูดเกาหลีได้จริง<br>ทีละคำ",
      heroSub: '4,000 สำนวนหลัก · 1,000 ภาษาถิ่น · 1,800 ประโยคเอาตัวรอด · ฮันกึล 3 นาที',
      phonTitle: "คำอ่านง่าย ๆ",
      phonSample: "“bop moot-nah?” — คำอ่านอักษรอังกฤษ",
      tabDialects: "ภาษาถิ่น (1,000)",
      tabSurvival: 'เอาตัวรอด (1,800)',
      tabPatterns: "สำนวน (4,000)",
      tabCompare: 'เทียบถิ่น (200)',
      metaHintDialect: "แตะ 🔊 เพื่อฟังเสียง",
      metaHintSurvival: "3 ประโยคแรกของทุกหมวดฟรี",
      metaHintPatterns: "สำนวนแรกของทุกหมวดฟรี",
      catFreePatterns: "ฟรี 1 · Pro 299",
      patternFree: "ฟรี",
      examplesLabel: "ตัวอย่าง",
      countPatterns: function (n) { return fmt("{n} สำนวน", { n: n }); },
      showMorePatterns: "ดูเพิ่มเติม",
      lockPatternRow: "🔒 ปลดล็อกสำนวนนี้ด้วย MalPop Pro",
      emptyDialect: "ไม่มีประโยคที่ตรงกับตัวกรอง",
      compareTitle: "ประโยคเดียวกัน ห้าสำเนียง",
      compareIntro: "แตะประโยคใดก็ได้ เพื่อดูว่า <b>โซล · ปูซาน · ชอลลา · ชุงชอง · เชจู</b> พูดเรื่องเดียวกันอย่างไร",
      footPrivacy: "นโยบายความเป็นส่วนตัว",
      all: "ทั้งหมด",
      tipTag: "เกร็ด",
      actListen: "▶ 1.0x ฟัง",
      actSlow: "🐢 0.75x ช้า",
      actRepeat: "🔁 ฝึกซ้ำ 3×",
      listen: "ฟัง",
      streakOne: "🔥 ต่อเนื่อง 1 วัน",
      streakMany: function (n) { return fmt("🔥 ต่อเนื่อง {n} วัน", { n: n }); },
      countExpr: function (n) { return fmt("{n} ประโยค", { n: n }); },
      politeLabel: "🙇 สุภาพ · 존댓말",
      casualLabel: "😎 สนิท · 반말",
      lockRow: "🔒 ปลดล็อกประโยคนี้ด้วย MalPop Pro",
      lockCompareRow: "🔒 ปลดล็อกการเทียบนี้ด้วย Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "ปลดล็อกเกร็ดวัฒนธรรมด้วย Pro",
      catFree: 'ฟรี 3 · Pro 47',
      catFreeFmt: function (f, p) { return 'ฟรี ' + f + ' · Pro ' + p; },
      catFreePatFmt: function (f, p) { return 'ฟรี ' + f + ' · Pro ' + p; },
      toastPhonOn: "เปิดคำอ่านง่าย ๆ แล้ว — อ่านตามเสียงได้เลย",
      toastPhonOff: "ปิดคำอ่านง่าย ๆ แล้ว",
      toastNoAudio: "🔇 ที่นี่ไม่มีเสียง — ลองอ่านออกเสียงดูสิ!",
      toastNoVoice: '🔇 อุปกรณ์นี้ยังไม่มีเสียงที่ตรงกัน — ลองอ่านออกเสียงดูก่อน เพิ่มเสียงได้ในการตั้งค่าอุปกรณ์',
      toastRepeat: function (n) { return fmt("🎉 ฝึกซ้ำ 3 รอบครบ! รวมทั้งหมด: {n}", { n: n }); },
      soonToast: "จะใช้ได้หลังวางจำหน่ายบนสโตร์ — ยังไม่มีการเรียกเก็บเงิน",
      repKicker: "🔁 ฝึกซ้ำ 3 ขั้นตอน",
      repStep1: "1.0x ฟัง",
      repStep2: "0.75x ช้า",
      repStep3: "พูดตาม!",
      repPlay1: "▶ ฟังที่ความเร็ว 1.0x",
      repPlay2: "🐢 ฟังช้า ๆ ที่ความเร็ว 0.75x",
      repHint1: "ก่อนอื่น ฟังที่ความเร็วปกติก่อน",
      repHint2: "ต่อไปฟังทีละเสียงแบบช้า ๆ",
      repSkip: "ข้าม ›",
      repNext: "ถัดไป ›",
      repTurnTitle: "ตาคุณแล้ว — ลองพูดออกเสียงดัง ๆ!",
      repMic: "🎤 ลองใช้ไมโครโฟน",
      repSaid: "พูดแล้ว! ✓",
      repListening: "🎙️ กำลังฟัง… พูดออกเสียงดัง ๆ!",
      repHeard: "🎙️ เยี่ยม! สำเนียงดีมาก!",
      repError: "ไม่ได้ยิน — ไม่เป็นไร พูดออกเสียงดัง ๆ แล้วแตะ “พูดแล้ว! ✓”",
      repUnsupported: "เบราว์เซอร์นี้ใช้ไมโครโฟนไม่ได้ — พูดออกเสียงดัง ๆ แล้วแตะ “พูดแล้ว! ✓” ได้เลย",
      repDoneTitle: "เก่งมาก — ครบ 3 รอบ!",
      repDoneP: function (ko, n) { return fmt("คุณฝึก <b>{ko}</b> · ฝึกซ้ำทั้งหมด: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ ฝึกอีกครั้ง",
      repDoneBtn: "เสร็จสิ้น",
      repCount: function (n) { return fmt("ฝึกซ้ำแล้ว {n} รอบ", { n: n }); },
      repLeft: function (left) { return fmt("รอบซ้ำฟรีที่เหลือวันนี้: {left}", { left: left }); },
      repAudioNote: "🔇 ที่นี่ไม่มีเสียง — อ่านออกเสียงดัง ๆ แล้วแตะถัดไป",
      proTitle: "อัปเกรดเป็น <span>Pro</span>",
      proSub: "ปลดล็อก 4,000 สำนวนหลัก ประโยคเอาตัวรอดทุกประโยค การเทียบทุกภูมิภาค เกร็ดวัฒนธรรมทุกข้อ และฝึกซ้ำ 3× แบบไม่จำกัด",
      proF0t: "4,000 สำนวนหลัก (ปลดล็อก 3,980)",
      proF0s: "สำนวนแรกของทั้ง 20 หมวดฟรี · ปลดล็อกอีก 3,980 สำนวน",
      proF1t: '1,800 ประโยคเอาตัวรอดครบชุด',
      proF1s: 'ฟรี 3 ประโยคทุกหมวด · ปลดล็อกอีก 1,702 ประโยค',
      proF2t: 'การเทียบภูมิภาคครบ 200 ชุด',
      proF2s: 'ชุด #01–#03 ฟรี · ปลดล็อกอีก 197 ชุด',
      proF3t: 'เกร็ดวัฒนธรรมครบ 1,500 ข้อ',
      proF3s: 'ฟรี 3 ชุดแรก · ปลดล็อกอีก 1,485 ข้อ',
      proF4t: "ฝึกซ้ำ 3× ไม่จำกัด",
      proF4s: "ฟรีวันละ 3 รอบ · ไม่จำกัดด้วย Pro",
      priceMonthly: "รายเดือน",
      perMo: "/เดือน",
      priceMonthlySub: "ยกเลิกได้ทุกเมื่อ",
      priceYearly: "รายปี",
      perYr: "/ปี",
      saveBadge: "ประหยัด 40%",
      priceYearlySub: "ทดลองฟรี 7 วัน · $4.17/เดือน",
      priceLifetime: "รุ่น Lifetime เปิดตัว",
      once: "จ่ายครั้งเดียว",
      priceLifetimeSub: "ราคาเปิดตัว · ใช้ได้ตลอดไป",
      proCtaTrial: "เริ่มทดลองฟรี 7 วัน",
      proCtaLifetime: "ปลดล็อก Lifetime",
      proFineMonthly: "ฟรี 7 วัน จากนั้น $6.99/เดือน · ต่ออายุอัตโนมัติ · ยกเลิกได้ทุกเมื่อใน Google Play",
      proFineYearly: "ฟรี 7 วัน จากนั้น $49.99/ปี · ต่ออายุอัตโนมัติ · ยกเลิกได้ทุกเมื่อใน Google Play",
      proFineLifetime: "จ่ายครั้งเดียว $24.99 · ใช้ได้ตลอดไป · ชำระผ่าน Google Play",
      restoreBtn: "กู้คืนการซื้อ",
      manageBtn: "จัดการการสมัครสมาชิก",
      proNoteRepeat: "วันนี้คุณใช้รอบซ้ำฟรีครบ 3 รอบแล้ว — Pro ใช้ได้ไม่จำกัด",
      proNoteCompare: 'ชุด #04–#200 รวมอยู่ใน Pro แล้ว ตัวอย่างฟรี: #01–#03',
      proNoteTip: "เกร็ดวัฒนธรรมนี้รวมอยู่ใน Pro ตัวอย่างฟรี: 3 ชุดแรก",
      proNoteSurvival: 'เอาตัวรอด: 3 ประโยคแรกของทุกหมวดฟรี — อีก 1,702 ประโยคเป็น Pro',
      proNotePatterns: "สำนวนหลัก: สำนวนแรกของทุกหมวดฟรี — อีก 3,980 สำนวนเป็น Pro",
      quizBannerTitle: "ควิซ 1 นาทีวันนี้",
      quizBannerBadge: "วันละ 5 ข้อ",
      quizBannerSub: "ข้อใหม่ 5 ข้อทุกวัน · 120 ข้อสแลงและภาษาถิ่น · 1 นาที",
      quizBannerDone: function (score, total, streak) { return fmt("✓ วันนี้: {score}/{total} · 🔥 ต่อเนื่อง {streak} วัน", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "เล่นควิซซ้ำ: Pro เล่นรอบฝึก 5 ข้อใหม่ได้ไม่จำกัด",
      proF5t: "เล่นควิซ 1 นาทีซ้ำได้ไม่จำกัด",
      proF5s: "ควิซวันละ 5 ข้อฟรีเสมอ · Pro เพิ่มรอบฝึกใหม่ไม่จำกัด",
      proLater: "ไว้ทีหลัง",
      vocabBannerTitle: "คำศัพท์สำคัญ 6,000",
      vocabBannerBadge: "ฟรี 700",
      vocabBannerSub: "35 หัวข้อ · 6,000 คำ · 10 ภาษา · บัตรคำศัพท์",
      vocabBrandSub: "คำศัพท์ 6,000",
      vocabTitle: "คำศัพท์ภาษาเกาหลีที่จำเป็น 6,000",
      vocabIntro: "35 หัวข้อ · 700 รายการฟรี · 5,300 Pro",
      vocabModeList: "📇 รายการการ์ด",
      vocabModeFlash: "🃏 แฟลชการ์ด",
      metaHintVocab: "20 คำแรกในทุกหัวข้อฟรี",
      catFreeVocab: "ฟรี 20 รายการ · 180 โปร",
      lockVocabRow: "🔒 ปลดล็อคคำนี้ด้วย MalPop Pro",
      proNoteVocab: "คำศัพท์ภาษาเกาหลีที่จำเป็น: 20 คำแรกในแต่ละหัวข้อจาก 35 หัวข้อนั้นฟรี (ฟรี 700 คำ) — อีก 5,300 คำเป็น Pro",
      proF6t: "คำศัพท์ภาษาเกาหลีที่จำเป็น 6,000",
      proF6s: "20 คำแรกทุกหัวข้อฟรี (ฟรี 700) · ปลดล็อคที่เหลือ 5,300",
      countVocab: function (n) { return fmt({one:"{n} คำ",other:"{n} คำ"}, { n: n }); },
      vocabShowMore: "แสดงเพิ่มเติม",
      vocabFlipHint: "แตะเพื่อพลิก",
      vocabSavedPill: function (n) { return fmt("🔖 บันทึกแล้ว ({n})", { n: n }); },
      vocabSavedEmpty: "ยังไม่มีคำที่บันทึกไว้ — แตะ 🔖 ที่คำเพื่อบันทึก",
      vocabSave: "บันทึกคำ",
      vocabFlashLocked: "🔒 ปลดล็อคคำนี้ด้วย Pro",
      vocabBack: "กลับ",
      posNoun: "คำนาม",
      posVerb: "กริยา",
      posAdj: "คำคุณศัพท์",
      posAdv: "คำวิเศษณ์",
      posNum: "ตัวเลข",
      posPron: "สรรพนาม",
      posDet: "คำกำหนด",
      posInterj: "คำอุทาน",
      posPhrase: "การแสดงออก"
    },
    pt: {
      docTitle: "MalPop Korean — Aprenda coreano de verdade e seus dialetos",
      heroTitle: "Fale coreano de verdade,<br>aos pouquinhos.",
      heroSub: '4.000 padrões essenciais · 1.000 dialetos · 1.800 de sobrevivência · Hangul em 3 min',
      phonTitle: "Fonética fácil",
      phonSample: "“bop moot-nah?” — romanização em inglês",
      tabDialects: "Dialetos (1.000)",
      tabSurvival: 'Sobrevivência (1.800)',
      tabPatterns: "Padrões (4.000)",
      tabCompare: 'Comparar (200)',
      metaHintDialect: "Toque em 🔊 para ouvir",
      metaHintSurvival: "As 3 primeiras de cada categoria são grátis",
      metaHintPatterns: "O 1º padrão de cada categoria é grátis",
      catFreePatterns: "1 grátis · 299 Pro",
      patternFree: "GRÁTIS",
      examplesLabel: "Exemplos",
      countPatterns: function (n) { return fmt({one:"{n} padrão",other:"{n} padrões"}, { n: n }); },
      showMorePatterns: "Mostrar mais",
      lockPatternRow: "🔒 Desbloqueie este padrão com o MalPop Pro",
      emptyDialect: "Nenhuma expressão corresponde a esses filtros.",
      compareTitle: "A mesma frase, cinco sotaques",
      compareIntro: "Toque em qualquer frase para ver como <b>Seul · Busan · Jeolla · Chungcheong · Jeju</b> dizem exatamente a mesma coisa.",
      footPrivacy: "Política de Privacidade",
      all: "Todos",
      tipTag: "DICA",
      actListen: "▶ 1.0x Ouvir",
      actSlow: "🐢 0.75x Devagar",
      actRepeat: "🔁 Repetir 3×",
      listen: "Ouvir",
      streakOne: "🔥 Sequência de 1 dia",
      streakMany: function (n) { return fmt("🔥 Sequência de {n} dias", { n: n }); },
      countExpr: function (n) { return fmt({one:"{n} expressão",other:"{n} expressões"}, { n: n }); },
      politeLabel: "🙇 Formal · 존댓말",
      casualLabel: "😎 Informal · 반말",
      lockRow: "🔒 Desbloqueie esta frase com o MalPop Pro",
      lockCompareRow: "🔒 Desbloqueie esta comparação com o Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "Desbloqueie a dica cultural com o Pro",
      catFree: '3 grátis · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' grátis · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' grátis · ' + p + ' Pro'; },
      toastPhonOn: "Fonética fácil ATIVADA — leia como soa",
      toastPhonOff: "Fonética fácil DESATIVADA",
      toastNoAudio: "🔇 Sem áudio disponível aqui — leia em voz alta!",
      toastNoVoice: '🔇 Ainda não há uma voz compatível neste dispositivo — leia em voz alta por enquanto. Você pode adicionar vozes nas configurações do dispositivo.',
      toastRepeat: function (n) { return fmt("🎉 3 repetições completas! Total: {n}", { n: n }); },
      soonToast: "Disponível após o lançamento na loja — nada foi cobrado.",
      repKicker: "🔁 Repetição em 3 passos",
      repStep1: "1.0x Ouvir",
      repStep2: "0.75x Devagar",
      repStep3: "Fale!",
      repPlay1: "▶ Ouvir a 1.0x",
      repPlay2: "🐢 Ouvir devagar a 0.75x",
      repHint1: "Primeiro, ouça na velocidade normal.",
      repHint2: "Agora ouça cada som bem devagar.",
      repSkip: "Pular ›",
      repNext: "Próximo ›",
      repTurnTitle: "Sua vez — fale em voz alta!",
      repMic: "🎤 Tentar com microfone",
      repSaid: "Eu falei! ✓",
      repListening: "🎙️ Ouvindo… fale em voz alta!",
      repHeard: "🎙️ Muito bem! Ótima pronúncia!",
      repError: "Não deu para ouvir — sem problema, fale em voz alta e toque em “Eu falei! ✓”.",
      repUnsupported: "O microfone não está disponível neste navegador — fale em voz alta e toque em “Eu falei! ✓”.",
      repDoneTitle: "Mandou bem — 3 repetições completas!",
      repDoneP: function (ko, n) { return fmt("Você praticou <b>{ko}</b> · Total de repetições: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Praticar de novo",
      repDoneBtn: "Concluir",
      repCount: function (n) { return fmt({one:"{n} repetição concluída",other:"{n} repetições concluídas"}, { n: n }); },
      repLeft: function (left) { return fmt("Repetições grátis restantes hoje: {left}", { left: left }); },
      repAudioNote: "🔇 Sem áudio aqui — leia em voz alta e toque em Próximo.",
      proTitle: "Vire <span>Pro</span>",
      proSub: "Desbloqueie os 4.000 padrões essenciais, todas as frases de sobrevivência, todas as comparações regionais, todas as dicas culturais — e repetições 3× ilimitadas.",
      proF0t: "Padrões essenciais 4.000 (3.980 desbloqueados)",
      proF0s: "1º padrão de cada uma das 20 categorias grátis · desbloqueie os outros 3.980",
      proF1t: 'Todas as 1.800 frases de sobrevivência',
      proF1s: '3 grátis em cada categoria · desbloqueie as outras 1.702',
      proF2t: 'Todas as 200 comparações regionais',
      proF2s: 'Os conjuntos #01–#03 são grátis · desbloqueie os outros 197',
      proF3t: 'Todas as 1.500 dicas culturais',
      proF3s: 'Grátis nos 3 primeiros conjuntos · desbloqueie as outras 1.485',
      proF4t: "Repetições 3× ilimitadas",
      proF4s: "3 repetições grátis por dia · ilimitadas com o Pro",
      priceMonthly: "Mensal",
      perMo: "/mês",
      priceMonthlySub: "Cancele quando quiser",
      priceYearly: "Anual",
      perYr: "/ano",
      saveBadge: "ECONOMIZE 40%",
      priceYearlySub: "Teste grátis de 7 dias · US$ 4,17/mês",
      priceLifetime: "Vitalício de lançamento",
      once: "pagamento único",
      priceLifetimeSub: "Preço de lançamento · para sempre",
      proCtaTrial: "Começar teste grátis de 7 dias",
      proCtaLifetime: "Desbloquear Vitalício",
      proFineMonthly: "7 dias grátis, depois US$ 6,99/mês · Renova automaticamente · Cancele quando quiser no Google Play.",
      proFineYearly: "7 dias grátis, depois US$ 49,99/ano · Renova automaticamente · Cancele quando quiser no Google Play.",
      proFineLifetime: "Pagamento único de US$ 24,99 · para sempre · Cobrado pelo Google Play.",
      restoreBtn: "Restaurar compras",
      manageBtn: "Gerenciar assinatura",
      proNoteRepeat: "Você já usou as 3 repetições grátis de hoje — com o Pro são ilimitadas.",
      proNoteCompare: 'Os conjuntos #04–#200 estão incluídos no Pro. Prévia grátis: #01–#03.',
      proNoteTip: "Esta dica cultural está incluída no Pro. Prévia grátis: os 3 primeiros conjuntos.",
      proNoteSurvival: 'Sobrevivência: as 3 primeiras frases de cada categoria são grátis — as outras 1.702 são Pro.',
      proNotePatterns: "Padrões essenciais: o 1º padrão de cada categoria é grátis — os outros 3.980 são Pro.",
      quizBannerTitle: "Quiz de 1 minuto de hoje",
      quizBannerBadge: "5 por dia",
      quizBannerSub: "5 perguntas novas por dia · 120 de gíria e dialeto · 1 minuto",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Hoje: {score}/{total} · 🔥 sequência de {streak} dias", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Refazer o quiz: com o Pro, jogue rodadas de prática com 5 perguntas novas quantas vezes quiser.",
      proF5t: "Refazer o quiz de 1 minuto sem limite",
      proF5s: "O quiz diário de 5 perguntas é sempre grátis · Pro adiciona rodadas de prática ilimitadas",
      proLater: "Talvez depois",
      vocabBannerTitle: "Vocabulário Essencial 6,000",
      vocabBannerBadge: "700 grátis",
      vocabBannerSub: "35 tópicos · 6,000 palavras · 10 idiomas · flashcards",
      vocabBrandSub: "Vocabulário 6,000",
      vocabTitle: "Vocabulário Coreano Essencial 6,000",
      vocabIntro: "35 tópicos · 700 grátis · 5,300 Pro",
      vocabModeList: "📇 Lista de cartões",
      vocabModeFlash: "🃏 Cartão Flash",
      metaHintVocab: "As primeiras 20 palavras em cada tópico são gratuitas",
      catFreeVocab: "20 grátis · 180 profissionais",
      lockVocabRow: "🔒 Desbloqueie esta palavra com MalPop Pro",
      proNoteVocab: "Vocabulário Coreano Essencial: as primeiras 20 palavras em cada um dos 35 tópicos são gratuitas (700 gratuitas) — as outras 5,300 são Pro.",
      proF6t: "Vocabulário Coreano Essencial 6,000",
      proF6s: "As primeiras 20 palavras em cada tópico são gratuitas (700 gratuitas) · desbloqueie as outras 5,300",
      countVocab: function (n) { return fmt({one:"{n} palavra",other:"{n} palavras"}, { n: n }); },
      vocabShowMore: "Mostrar mais",
      vocabFlipHint: "Toque para virar",
      vocabSavedPill: function (n) { return fmt("🔖 Salvos ({n})", { n: n }); },
      vocabSavedEmpty: "Nenhuma palavra salva ainda – toque em 🔖 em uma palavra para salvá-la.",
      vocabSave: "Salvar palavra",
      vocabFlashLocked: "🔒 Desbloqueie esta palavra com Pro",
      vocabBack: "Voltar",
      posNoun: "substantivo",
      posVerb: "verbo",
      posAdj: "adjetivo",
      posAdv: "advérbio",
      posNum: "numeral",
      posPron: "pronome",
      posDet: "determinante",
      posInterj: "interjeição",
      posPhrase: "expressão"
    },
    fr: {
      docTitle: "MalPop Korean — Apprenez le vrai coréen et ses dialectes",
      heroTitle: "Parlez un vrai coréen,<br>petit à petit.",
      heroSub: '4 000 schémas clés · 1 000 dialectes · 1 800 formules de survie · Hangul en 3 min',
      phonTitle: "Phonétique facile",
      phonSample: "“bop moot-nah?” — romanisation anglaise",
      tabDialects: "Dialectes (1 000)",
      tabSurvival: 'Survie (1 800)',
      tabPatterns: "Structures (4 000)",
      tabCompare: 'Comparer (200)',
      metaHintDialect: "Touchez 🔊 pour écouter",
      metaHintSurvival: "Les 3 premières de chaque catégorie sont gratuites",
      metaHintPatterns: "Le 1er schéma de chaque catégorie est gratuit",
      catFreePatterns: "1 gratuit · 299 Pro",
      patternFree: "GRATUIT",
      examplesLabel: "Exemples",
      countPatterns: function (n) { return fmt({one:"{n} schéma",other:"{n} schémas"}, { n: n }); },
      showMorePatterns: "Afficher plus",
      lockPatternRow: "🔒 Débloquez ce schéma avec MalPop Pro",
      emptyDialect: "Aucune expression ne correspond à ces filtres.",
      compareTitle: "La même phrase, cinq accents",
      compareIntro: "Touchez une phrase pour voir comment <b>Séoul · Busan · Jeolla · Chungcheong · Jeju</b> disent exactement la même chose.",
      footPrivacy: "Politique de confidentialité",
      all: "Tout",
      tipTag: "ASTUCE",
      actListen: "▶ 1.0x Écouter",
      actSlow: "🐢 0.75x Lent",
      actRepeat: "🔁 Répéter 3×",
      listen: "Écouter",
      streakOne: "🔥 Série de 1 jour",
      streakMany: function (n) { return fmt("🔥 Série de {n} jours", { n: n }); },
      countExpr: function (n) { return fmt({one:"{n} expression",other:"{n} expressions"}, { n: n }); },
      politeLabel: "🙇 Poli · 존댓말",
      casualLabel: "😎 Familier · 반말",
      lockRow: "🔒 Débloquez cette phrase avec MalPop Pro",
      lockCompareRow: "🔒 Débloquez cette comparaison avec Pro",
      tipProBadge: "✨ PRO",
      tipLockHint: "Débloquez l’astuce culturelle avec Pro",
      catFree: '3 gratuites · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' gratuites · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' gratuit · ' + p + ' Pro'; },
      toastPhonOn: "Phonétique facile ACTIVÉE — lisez comme ça sonne",
      toastPhonOff: "Phonétique facile DÉSACTIVÉE",
      toastNoAudio: "🔇 Pas d’audio ici — lisez-la à voix haute !",
      toastNoVoice: '🔇 Aucune voix correspondante sur cet appareil pour l\'instant — lisez-le à voix haute. Vous pouvez ajouter des voix dans les réglages de l\'appareil.',
      toastRepeat: function (n) { return fmt("🎉 3 répétitions terminées ! Total : {n}", { n: n }); },
      soonToast: "Disponible après la sortie en boutique — rien n’a été débité.",
      repKicker: "🔁 Boucle en 3 étapes",
      repStep1: "1.0x Écouter",
      repStep2: "0.75x Lent",
      repStep3: "À vous !",
      repPlay1: "▶ Écouter à 1.0x",
      repPlay2: "🐢 Écouter lentement à 0.75x",
      repHint1: "D’abord, écoutez à vitesse normale.",
      repHint2: "Maintenant, écoutez chaque son bien étiré.",
      repSkip: "Passer ›",
      repNext: "Suivant ›",
      repTurnTitle: "À vous — dites-le à voix haute !",
      repMic: "🎤 Essayer avec le micro",
      repSaid: "Je l’ai dit ! ✓",
      repListening: "🎙️ À l’écoute… dites-le à voix haute !",
      repHeard: "🎙️ Parfait ! Belle prononciation !",
      repError: "Je n’ai pas entendu — pas grave, dites-le à voix haute puis touchez « Je l’ai dit ! ✓ ».",
      repUnsupported: "Le micro n’est pas disponible dans ce navigateur — dites-le à voix haute puis touchez « Je l’ai dit ! ✓ ».",
      repDoneTitle: "Bravo — 3 répétitions terminées !",
      repDoneP: function (ko, n) { return fmt("Vous avez pratiqué <b>{ko}</b> · Total des répétitions : <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Recommencer",
      repDoneBtn: "Terminé",
      repCount: function (n) { return fmt({one:"{n} répétition terminée",other:"{n} répétitions terminées"}, { n: n }); },
      repLeft: function (left) { return fmt("Répétitions gratuites restantes aujourd’hui : {left}", { left: left }); },
      repAudioNote: "🔇 Pas d’audio ici — lisez à voix haute puis touchez Suivant.",
      proTitle: "Passez <span>Pro</span>",
      proSub: "Débloquez les 4 000 schémas clés, toutes les formules de survie, toutes les comparaisons régionales, toutes les astuces culturelles — et des répétitions 3× illimitées.",
      proF0t: "4 000 schémas clés (3 980 débloqués)",
      proF0s: "1er schéma de chacune des 20 catégories gratuit · débloquez les 3 980 autres",
      proF1t: 'Les 1 800 formules de survie',
      proF1s: '3 gratuites par catégorie · débloquez les 1 702 autres',
      proF2t: 'Les 200 comparaisons régionales',
      proF2s: 'Les séries #01–#03 sont gratuites · débloquez les 197 autres',
      proF3t: 'Les 1 700 astuces culturelles',
      proF3s: 'Gratuites sur les 3 premières séries · débloquez les 1 485 autres',
      proF4t: "Répétitions 3× illimitées",
      proF4s: "3 répétitions gratuites par jour · illimitées avec Pro",
      priceMonthly: "Mensuel",
      perMo: "/mois",
      priceMonthlySub: "Résiliez à tout moment",
      priceYearly: "Annuel",
      perYr: "/an",
      saveBadge: "−40 %",
      priceYearlySub: "Essai gratuit de 7 jours · 4,17 $/mois",
      priceLifetime: "À vie (lancement)",
      once: "paiement unique",
      priceLifetimeSub: "Prix de lancement · à vie",
      proCtaTrial: "Commencer l’essai gratuit de 7 jours",
      proCtaLifetime: "Débloquer À vie",
      proFineMonthly: "7 jours gratuits, puis 6,99 $/mois · Renouvellement automatique · Résiliez à tout moment dans Google Play.",
      proFineYearly: "7 jours gratuits, puis 49,99 $/an · Renouvellement automatique · Résiliez à tout moment dans Google Play.",
      proFineLifetime: "Paiement unique de 24,99 $ · à vie · Facturé via Google Play.",
      restoreBtn: "Restaurer les achats",
      manageBtn: "Gérer l’abonnement",
      proNoteRepeat: "Vous avez utilisé vos 3 répétitions gratuites du jour — Pro les rend illimitées.",
      proNoteCompare: 'Les séries #04–#200 sont incluses avec Pro. Aperçu gratuit : #01–#03.',
      proNoteTip: "Cette astuce culturelle est incluse avec Pro. Aperçu gratuit : les 3 premières séries.",
      proNoteSurvival: 'Survie : les 3 premières formules de chaque catégorie sont gratuites — les 1 702 autres sont Pro.',
      proNotePatterns: "Schémas clés : le 1er schéma de chaque catégorie est gratuit — les 3 980 autres sont Pro.",
      quizBannerTitle: "Quiz d'1 minute du jour",
      quizBannerBadge: "5 par jour",
      quizBannerSub: "5 nouvelles questions par jour · 120 d'argot et de dialecte · 1 minute",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Aujourd’hui : {score}/{total} · 🔥 {streak} jours d’affilée", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Rejouer le quiz : avec Pro, enchaînez les manches d’entraînement de 5 nouvelles questions sans limite.",
      proF5t: "Rejouer le quiz d'1 minute sans limite",
      proF5s: "Le quiz quotidien de 5 questions est toujours gratuit · Pro ajoute des manches illimitées",
      proLater: "Plus tard",
      vocabBannerTitle: "Vocabulaire essentiel 6,000",
      vocabBannerBadge: "700 gratuits",
      vocabBannerSub: "35 sujets · 6,000 mots · 10 langues · flashcards",
      vocabBrandSub: "Vocabulaire 6,000",
      vocabTitle: "Vocabulaire coréen essentiel 6,000",
      vocabIntro: "35 sujets · 700 gratuits · 5,300 Pro",
      vocabModeList: "📇 Liste des cartes",
      vocabModeFlash: "🃏 Flashcard",
      metaHintVocab: "Les 20 premiers mots de chaque sujet sont gratuits",
      catFreeVocab: "20 gratuits · 180 pro",
      lockVocabRow: "🔒 Débloquez ce mot avec MalPop Pro",
      proNoteVocab: "Vocabulaire coréen essentiel : les 20 premiers mots de chacun des 35 sujets sont gratuits (700 gratuits) — les 5,300 autres sont Pro.",
      proF6t: "Vocabulaire coréen essentiel 6,000",
      proF6s: "20 premiers mots dans chaque sujet gratuits (700 gratuits) · débloquez les 5,300 autres",
      countVocab: function (n) { return fmt({one:"{n} mot",other:"{n} mots"}, { n: n }); },
      vocabShowMore: "Afficher plus",
      vocabFlipHint: "Appuyez pour retourner",
      vocabSavedPill: function (n) { return fmt("🔖 Enregistrés ({n})", { n: n }); },
      vocabSavedEmpty: "Aucun mot enregistré pour l'instant — appuyez sur 🔖 sur un mot pour l'enregistrer.",
      vocabSave: "Enregistrer le mot",
      vocabFlashLocked: "🔒 Débloquez ce mot avec Pro",
      vocabBack: "Retour",
      posNoun: "nom",
      posVerb: "verbe",
      posAdj: "adjectif",
      posAdv: "adverbe",
      posNum: "numéral",
      posPron: "pronom",
      posDet: "déterminant",
      posInterj: "interjection",
      posPhrase: "expression"
    },
    de: {
      docTitle: "MalPop Korean — Echtes Koreanisch & Dialekte lernen",
      heroTitle: "Sprich echtes Koreanisch,<br>Schluck für Schluck.",
      heroSub: '4.000 Kernmuster · 1.000 Dialekte · 1.800 Survival-Sätze · Hangeul in 3 Min.',
      phonTitle: "Einfache Lautschrift",
      phonSample: "“bop moot-nah?” — englische Umschrift",
      tabDialects: "Dialekte (1.000)",
      tabSurvival: 'Survival (1.800)',
      tabPatterns: "Muster (4.000)",
      tabCompare: 'Vergleichen (200)',
      metaHintDialect: "Tippe auf 🔊 zum Anhören",
      metaHintSurvival: "Die ersten 3 jeder Kategorie sind gratis",
      metaHintPatterns: "Das 1. Muster jeder Kategorie ist gratis",
      catFreePatterns: "1 gratis · 299 Pro",
      patternFree: "GRATIS",
      examplesLabel: "Beispiele",
      countPatterns: function (n) { return fmt("{n} Muster", { n: n }); },
      showMorePatterns: "Mehr anzeigen",
      lockPatternRow: "🔒 Schalte dieses Muster mit MalPop Pro frei",
      emptyDialect: "Keine Ausdrücke passen zu diesen Filtern.",
      compareTitle: "Derselbe Satz, fünf Klangfarben",
      compareIntro: "Tippe auf einen Satz, um zu sehen, wie <b>Seoul · Busan · Jeolla · Chungcheong · Jeju</b> genau dasselbe sagen.",
      footPrivacy: "Datenschutzerklärung",
      all: "Alle",
      tipTag: "TIPP",
      actListen: "▶ 1.0x Hören",
      actSlow: "🐢 0.75x Langsam",
      actRepeat: "🔁 3× Wiederholen",
      listen: "Hören",
      streakOne: "🔥 1 Tag in Folge",
      streakMany: function (n) { return fmt("🔥 {n} Tage in Folge", { n: n }); },
      countExpr: function (n) { return fmt({one:"{n} Ausdruck",other:"{n} Ausdrücke"}, { n: n }); },
      politeLabel: "🙇 Höflich · 존댓말",
      casualLabel: "😎 Locker · 반말",
      lockRow: "🔒 Schalte diesen Satz mit MalPop Pro frei",
      lockCompareRow: "🔒 Schalte diesen Vergleich mit Pro frei",
      tipProBadge: "✨ PRO",
      tipLockHint: "Kultur-Tipp mit Pro freischalten",
      catFree: '3 gratis · 47 Pro',
      catFreeFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      catFreePatFmt: function (f, p) { return f + ' gratis · ' + p + ' Pro'; },
      toastPhonOn: "Einfache Lautschrift AN — lies es, wie es klingt",
      toastPhonOff: "Einfache Lautschrift AUS",
      toastNoAudio: "🔇 Hier gibt es kein Audio — lies es laut vor!",
      toastNoVoice: '🔇 Auf diesem Gerät gibt es noch keine passende Stimme — lies es vorerst laut vor. Stimmen kannst du in den Geräteeinstellungen hinzufügen.',
      toastRepeat: function (n) { return fmt("🎉 3× komplett wiederholt! Gesamt: {n}", { n: n }); },
      soonToast: "Verfügbar nach dem Store-Release — es wurde nichts berechnet.",
      repKicker: "🔁 3-Schritt-Wiederholung",
      repStep1: "1.0x Hören",
      repStep2: "0.75x Langsam",
      repStep3: "Sprich nach!",
      repPlay1: "▶ Bei 1.0x hören",
      repPlay2: "🐢 Langsam bei 0.75x hören",
      repHint1: "Höre es zuerst in normalem Tempo.",
      repHint2: "Jetzt höre jeden Laut gedehnt.",
      repSkip: "Überspringen ›",
      repNext: "Weiter ›",
      repTurnTitle: "Du bist dran — sprich es laut nach!",
      repMic: "🎤 Mit Mikro testen",
      repSaid: "Gesagt! ✓",
      repListening: "🎙️ Ich höre zu… sprich laut!",
      repHeard: "🎙️ Super! Tolle Aussprache!",
      repError: "Nichts gehört — kein Problem, sprich laut und tippe auf „Gesagt! ✓“.",
      repUnsupported: "Mikro ist in diesem Browser nicht verfügbar — sprich laut und tippe auf „Gesagt! ✓“.",
      repDoneTitle: "Stark — 3× geschafft!",
      repDoneP: function (ko, n) { return fmt("Du hast <b>{ko}</b> geübt · Wiederholungen gesamt: <b>{n}</b>", { ko: ko, n: n }); },
      repAgain: "↺ Nochmal üben",
      repDoneBtn: "Fertig",
      repCount: function (n) { return fmt({one:"{n} Wiederholung geschafft",other:"{n} Wiederholungen geschafft"}, { n: n }); },
      repLeft: function (left) { return fmt("Gratis-Wiederholungen heute übrig: {left}", { left: left }); },
      repAudioNote: "🔇 Hier gibt es kein Audio — lies laut vor und tippe auf Weiter.",
      proTitle: "Hol dir <span>Pro</span>",
      proSub: "Schalte alle 4.000 Kernmuster frei, alle Survival-Sätze, alle Regionsvergleiche, alle Kultur-Tipps — und unbegrenzte 3×-Wiederholungen.",
      proF0t: "4.000 Kernmuster (3.980 freigeschaltet)",
      proF0s: "1. Muster jeder der 20 Kategorien gratis · die anderen 3.980 freischalten",
      proF1t: 'Alle 1.800 Survival-Sätze',
      proF1s: '3 gratis in jeder Kategorie · die anderen 1.702 freischalten',
      proF2t: 'Alle 200 Regionsvergleiche',
      proF2s: 'Sets #01–#03 sind gratis · die anderen 197 freischalten',
      proF3t: 'Alle 1.500 Kultur-Tipps',
      proF3s: 'Gratis in den ersten 3 Sets · die anderen 1.485 freischalten',
      proF4t: "Unbegrenzte 3×-Wiederholungen",
      proF4s: "3 Wiederholungen gratis pro Tag · mit Pro unbegrenzt",
      priceMonthly: "Monatlich",
      perMo: "/Mon.",
      priceMonthlySub: "Jederzeit kündbar",
      priceYearly: "Jährlich",
      perYr: "/Jahr",
      saveBadge: "40 % SPAREN",
      priceYearlySub: "7 Tage gratis testen · 4,17 $/Monat",
      priceLifetime: "Launch Lifetime",
      once: "einmalig",
      priceLifetimeSub: "Launch-Preis · für immer",
      proCtaTrial: "7 Tage kostenlos testen",
      proCtaLifetime: "Lifetime freischalten",
      proFineMonthly: "7 Tage gratis, dann 6,99 $/Monat · Verlängert sich automatisch · Jederzeit in Google Play kündbar.",
      proFineYearly: "7 Tage gratis, dann 49,99 $/Jahr · Verlängert sich automatisch · Jederzeit in Google Play kündbar.",
      proFineLifetime: "Einmalig 24,99 $ · für immer · Abrechnung über Google Play.",
      restoreBtn: "Käufe wiederherstellen",
      manageBtn: "Abo verwalten",
      proNoteRepeat: "Du hast heute deine 3 Gratis-Wiederholungen verbraucht — mit Pro sind sie unbegrenzt.",
      proNoteCompare: 'Die Sets #04–#200 sind mit Pro enthalten. Gratis-Vorschau: #01–#03.',
      proNoteTip: "Dieser Kultur-Tipp ist mit Pro enthalten. Gratis-Vorschau: die ersten 3 Sets.",
      proNoteSurvival: 'Survival: Die ersten 3 Sätze jeder Kategorie sind gratis — die anderen 1.702 sind Pro.',
      proNotePatterns: "Kernmuster: Das 1. Muster jeder Kategorie ist gratis — die anderen 3.980 sind Pro.",
      quizBannerTitle: "Das 1-Minuten-Quiz von heute",
      quizBannerBadge: "Täglich 5",
      quizBannerSub: "Jeden Tag 5 neue Fragen · 120 Slang- & Dialektfragen · 1 Minute",
      quizBannerDone: function (score, total, streak) { return fmt("✓ Heute: {score}/{total} · 🔥 {streak} Tage in Folge", { score: score, total: total, streak: streak }); },
      proNoteQuiz: "Quiz wiederholen: Mit Pro spielst du so oft du willst neue 5-Fragen-Übungsrunden.",
      proF5t: "Unbegrenzt 1-Minuten-Quiz wiederholen",
      proF5s: "Das tägliche 5-Fragen-Quiz ist immer gratis · Pro schaltet unbegrenzte Übungsrunden frei",
      proLater: "Vielleicht später",
      vocabBannerTitle: "Grundlegender Wortschatz 6,000",
      vocabBannerBadge: "700 gratis",
      vocabBannerSub: "35 Themen · 6,000 Wörter · 10 Sprachen · Lernkarten",
      vocabBrandSub: "Vokabeln 6,000",
      vocabTitle: "Grundlegender koreanischer Wortschatz 6,000",
      vocabIntro: "35 Themen · 700 kostenlos · 5,300 Pro",
      vocabModeList: "📇 Kartenliste",
      vocabModeFlash: "🃏 Karteikarte",
      metaHintVocab: "Die ersten 20 Wörter in jedem Thema sind kostenlos",
      catFreeVocab: "20 kostenlos · 180 pro",
      lockVocabRow: "🔒 Schalten Sie dieses Wort mit MalPop Pro frei",
      proNoteVocab: "Grundlegender koreanischer Wortschatz: Die ersten 20 Wörter in jedem der 35 Themen sind kostenlos (700 kostenlos) – die anderen 5,300 sind Pro.",
      proF6t: "Grundlegender koreanischer Wortschatz 6,000",
      proF6s: "Die ersten 20 Wörter in jedem Thema kostenlos (700 kostenlos) · die anderen 5,300 freischalten",
      countVocab: function (n) { return fmt({one:"{n} Wort",other:"{n} Wörter"}, { n: n }); },
      vocabShowMore: "Mehr anzeigen",
      vocabFlipHint: "Zum Umdrehen tippen",
      vocabSavedPill: function (n) { return fmt("🔖 Gespeichert ({n})", { n: n }); },
      vocabSavedEmpty: "Noch keine gespeicherten Wörter – tippen Sie auf 🔖 auf ein Wort, um es zu speichern.",
      vocabSave: "Wort speichern",
      vocabFlashLocked: "🔒 Schalten Sie dieses Wort mit Pro frei",
      vocabBack: "Zurück",
      posNoun: "Substantiv",
      posVerb: "Verb",
      posAdj: "Adjektiv",
      posAdv: "Adverb",
      posNum: "Zahlwort",
      posPron: "Pronomen",
      posDet: "Artikelwort",
      posInterj: "Interjektion",
      posPhrase: "Ausdruck"
    }
    /* @langs-new:end */
  };

  /* ───────── Web-exclusive pack tabs (Slang 500 · Cinema 630 incl. K-Noir 30) — i18n for all 10 learner languages ───────── */
  var PACK_I18N = {
    en: {
      tabSlang: 'Slang (500)', tabCinema: 'Cinema (630)',
      metaHintSlang: 'Tap ▶ to hear it · 1.0x / 0.75x', metaHintCinema: 'Tap ▶ to hear it · 1.0x / 0.75x',
      emptySlang: 'No slang matches that filter.', emptyCinema: 'No cinema lines match that mood.',
      slAll: 'All (500)', slOmg: 'OMG', slFood: 'Food & Fun', slMood: 'Mood', slTrend: 'Trend',
      cnAll: 'All (630)', cnRomance: 'Romance', cnDrama: 'Drama', cnComfort: 'Comfort', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Unlock this line with MalPop Pro',
      cinemaNote: 'Original lines — not from any real movie',
      proNoteCinema: 'K-Noir: 3 lines are a free sample — the other 27 unlock with Pro.',
      showMore: 'Show more ({n} left)',
      toastPackFail: 'Audio didn’t play — tap again.'
    },
    ja: {
      tabSlang: 'スラング (500)', tabCinema: 'Kシネマ (630)',
      metaHintSlang: '▶ をタップして聞く · 1.0x / 0.75x', metaHintCinema: '▶ をタップして聞く · 1.0x / 0.75x',
      emptySlang: '条件に合うスラングがありません。', emptyCinema: 'その気分に合うセリフがありません。',
      slAll: 'すべて (500)', slOmg: 'OMG', slFood: 'グルメ・遊び', slMood: '気分', slTrend: 'トレンド',
      cnAll: 'すべて (630)', cnRomance: 'ロマンス', cnDrama: 'ドラマ', cnComfort: '癒し', cnNoir: '🕶️ ノワール',
      cnSample: 'SAMPLE', cnLock: '🔒 MalPop Proでこのセリフを解放',
      cinemaNote: 'オリジナル台詞 — 実際の映画の引用ではありません',
      proNoteCinema: 'Kノワール：3本は無料お試し — 残り27本はProで解放されます。',
      showMore: 'もっと見る（残り {n}）',
      toastPackFail: '音声を再生できませんでした — もう一度タップしてね。'
    },
    zh: {
      tabSlang: '流行語 (500)', tabCinema: 'K-Cinema (630)',
      metaHintSlang: '點 ▶ 聆聽 · 1.0x / 0.75x', metaHintCinema: '點 ▶ 聆聽 · 1.0x / 0.75x',
      emptySlang: '沒有符合條件的流行語。', emptyCinema: '沒有符合這個心情的台詞。',
      slAll: '全部 (500)', slOmg: 'OMG', slFood: '美食・玩樂', slMood: '心情', slTrend: '潮流',
      cnAll: '全部 (630)', cnRomance: '浪漫', cnDrama: '戲劇', cnComfort: '療癒', cnNoir: '🕶️ 黑色電影',
      cnSample: 'SAMPLE', cnLock: '🔒 用 MalPop Pro 解鎖這句台詞',
      cinemaNote: '原創台詞 — 不是任何真實電影的台詞',
      proNoteCinema: 'K-Noir：3 句為免費試看 — 其餘 27 句以 Pro 解鎖。',
      showMore: '顯示更多（剩 {n} 句）',
      toastPackFail: '語音沒有播放 — 再點一次試試。'
    },
    es: {
      tabSlang: 'Jerga (500)', tabCinema: 'Cine (630)',
      metaHintSlang: 'Toca ▶ para oírlo · 1.0x / 0.75x', metaHintCinema: 'Toca ▶ para oírlo · 1.0x / 0.75x',
      emptySlang: 'Ninguna jerga coincide con ese filtro.', emptyCinema: 'Ninguna frase de cine coincide con ese ánimo.',
      slAll: 'Todos (500)', slOmg: 'OMG', slFood: 'Comida y diversión', slMood: 'Ánimo', slTrend: 'Tendencia',
      cnAll: 'Todos (630)', cnRomance: 'Romance', cnDrama: 'Drama', cnComfort: 'Consuelo', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Desbloquea esta frase con MalPop Pro',
      cinemaNote: 'Frases originales — no son de ninguna película real',
      proNoteCinema: 'K-Noir: 3 frases son una muestra gratuita — las otras 27 se desbloquean con Pro.',
      showMore: 'Ver más (quedan {n})',
      toastPackFail: 'El audio no sonó — toca de nuevo.'
    },
    id: {
      tabSlang: 'Bahasa Gaul (500)', tabCinema: 'Sinema (630)',
      metaHintSlang: 'Ketuk ▶ untuk mendengar · 1.0x / 0.75x', metaHintCinema: 'Ketuk ▶ untuk mendengar · 1.0x / 0.75x',
      emptySlang: 'Tidak ada bahasa gaul yang cocok dengan filter itu.', emptyCinema: 'Tidak ada kalimat sinema yang cocok dengan suasana itu.',
      slAll: 'Semua (500)', slOmg: 'OMG', slFood: 'Kuliner & Seru', slMood: 'Suasana hati', slTrend: 'Tren',
      cnAll: 'Semua (630)', cnRomance: 'Romansa', cnDrama: 'Drama', cnComfort: 'Kenyamanan', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Buka kunci kalimat ini dengan MalPop Pro',
      cinemaNote: 'Kalimat orisinal — bukan dari film sungguhan',
      proNoteCinema: 'K-Noir: 3 kalimat adalah contoh gratis — 27 lainnya terbuka dengan Pro.',
      showMore: 'Tampilkan lebih banyak (sisa {n})',
      toastPackFail: 'Audio tidak diputar — ketuk lagi.'
    },
    vi: {
      tabSlang: 'Tiếng lóng (500)', tabCinema: 'Điện ảnh (630)',
      metaHintSlang: 'Nhấn ▶ để nghe · 1.0x / 0.75x', metaHintCinema: 'Nhấn ▶ để nghe · 1.0x / 0.75x',
      emptySlang: 'Không có tiếng lóng nào khớp bộ lọc.', emptyCinema: 'Không có câu điện ảnh nào khớp cảm xúc đó.',
      slAll: 'Tất cả (500)', slOmg: 'OMG', slFood: 'Ăn uống & Giải trí', slMood: 'Cảm xúc', slTrend: 'Xu hướng',
      cnAll: 'Tất cả (630)', cnRomance: 'Lãng mạn', cnDrama: 'Kịch tính', cnComfort: 'Chữa lành', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Mở khóa câu này với MalPop Pro',
      cinemaNote: 'Lời thoại gốc — không trích từ phim thật nào',
      proNoteCinema: 'K-Noir: 3 câu là mẫu miễn phí — 27 câu còn lại mở khóa với Pro.',
      showMore: 'Xem thêm (còn {n})',
      toastPackFail: 'Âm thanh không phát — hãy nhấn lại.'
    },
    th: {
      tabSlang: 'สแลง (500)', tabCinema: 'ซีเนม่า (630)',
      metaHintSlang: 'แตะ ▶ เพื่อฟัง · 1.0x / 0.75x', metaHintCinema: 'แตะ ▶ เพื่อฟัง · 1.0x / 0.75x',
      emptySlang: 'ไม่มีคำสแลงที่ตรงกับตัวกรอง', emptyCinema: 'ไม่มีบทภาพยนตร์ที่ตรงกับอารมณ์นั้น',
      slAll: 'ทั้งหมด (500)', slOmg: 'OMG', slFood: 'อาหาร & ความสนุก', slMood: 'อารมณ์', slTrend: 'เทรนด์',
      cnAll: 'ทั้งหมด (630)', cnRomance: 'โรแมนซ์', cnDrama: 'ดราม่า', cnComfort: 'ปลอบใจ', cnNoir: '🕶️ นัวร์',
      cnSample: 'SAMPLE', cnLock: '🔒 ปลดล็อกบทนี้ด้วย MalPop Pro',
      cinemaNote: 'บทพูดออริจินัล — ไม่ได้มาจากหนังเรื่องจริง',
      proNoteCinema: 'K-Noir: 3 บทเป็นตัวอย่างฟรี — อีก 27 บทปลดล็อกด้วย Pro',
      showMore: 'แสดงเพิ่มเติม (เหลือ {n})',
      toastPackFail: 'เสียงไม่เล่น — แตะอีกครั้ง'
    },
    pt: {
      tabSlang: 'Gíria (500)', tabCinema: 'Cinema (630)',
      metaHintSlang: 'Toque ▶ para ouvir · 1.0x / 0.75x', metaHintCinema: 'Toque ▶ para ouvir · 1.0x / 0.75x',
      emptySlang: 'Nenhuma gíria corresponde a esse filtro.', emptyCinema: 'Nenhuma fala de cinema corresponde a esse clima.',
      slAll: 'Todas (500)', slOmg: 'OMG', slFood: 'Comida e diversão', slMood: 'Humor', slTrend: 'Tendência',
      cnAll: 'Todas (630)', cnRomance: 'Romance', cnDrama: 'Drama', cnComfort: 'Conforto', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Desbloqueie esta fala com MalPop Pro',
      cinemaNote: 'Falas originais — não são de nenhum filme real',
      proNoteCinema: 'K-Noir: 3 falas são uma amostra grátis — as outras 27 são liberadas com Pro.',
      showMore: 'Ver mais (faltam {n})',
      toastPackFail: 'O áudio não tocou — toque de novo.'
    },
    fr: {
      tabSlang: 'Argot (500)', tabCinema: 'Cinéma (630)',
      metaHintSlang: 'Appuyez sur ▶ pour écouter · 1.0x / 0.75x', metaHintCinema: 'Appuyez sur ▶ pour écouter · 1.0x / 0.75x',
      emptySlang: 'Aucun argot ne correspond à ce filtre.', emptyCinema: 'Aucune réplique de cinéma ne correspond à cette humeur.',
      slAll: 'Tout (500)', slOmg: 'OMG', slFood: 'Cuisine & Fun', slMood: 'Humeur', slTrend: 'Tendance',
      cnAll: 'Tout (630)', cnRomance: 'Romance', cnDrama: 'Drame', cnComfort: 'Réconfort', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Débloquez cette réplique avec MalPop Pro',
      cinemaNote: 'Répliques originales — tirées d’aucun vrai film',
      proNoteCinema: 'K-Noir : 3 répliques sont un aperçu gratuit — les 27 autres se débloquent avec Pro.',
      showMore: 'Afficher plus ({n} restants)',
      toastPackFail: 'L’audio n’a pas joué — appuyez à nouveau.'
    },
    de: {
      tabSlang: 'Slang (500)', tabCinema: 'Kino (630)',
      metaHintSlang: 'Tippe ▶ zum Anhören · 1.0x / 0.75x', metaHintCinema: 'Tippe ▶ zum Anhören · 1.0x / 0.75x',
      emptySlang: 'Kein Slang passt zu diesem Filter.', emptyCinema: 'Keine Filmzeile passt zu dieser Stimmung.',
      slAll: 'Alle (500)', slOmg: 'OMG', slFood: 'Essen & Spaß', slMood: 'Stimmung', slTrend: 'Trend',
      cnAll: 'Alle (630)', cnRomance: 'Romanze', cnDrama: 'Drama', cnComfort: 'Trost', cnNoir: '🕶️ Noir',
      cnSample: 'SAMPLE', cnLock: '🔒 Schalte diese Zeile mit MalPop Pro frei',
      cinemaNote: 'Eigene Zeilen — nicht aus einem echten Film',
      proNoteCinema: 'K-Noir: 3 Zeilen sind eine kostenlose Probe — die anderen 27 werden mit Pro freigeschaltet.',
      showMore: 'Mehr anzeigen (noch {n})',
      toastPackFail: 'Audio lief nicht — tippe nochmal.'
    }
  };
  Object.keys(PACK_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(PACK_I18N[code]).forEach(function (key) { I18N[code][key] = PACK_I18N[code][key]; });
  });

  /* ───────── 🎤 K-Pop Fan & Concert Korean (100) + 4-track sing-along — i18n (10 learner languages) ───────── */
  var KPOP_I18N = {
    "en": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Tap ▶ to hear it · 1.0x / 0.75x",
      "emptyKpop": "No K-Pop lines match that filter.",
      "kpAll": "All (100)",
      "kpBias": "Bias & Stan",
      "kpConcert": "Concert",
      "kpStage": "Stage & Fancam",
      "kpTalk": "Fan Talk",
      "kpopNote": "Original fan lines — no artist names or song lyrics",
      "songKicker": "🎤 SING-ALONG · FREE",
      "songTitle": "K-Pop Korean Sing-Along",
      "songSub": "Four short original, copyright-free songs — pick a track and sing along!",
      "songPlay": "Play",
      "songPause": "Pause",
      "songLyrics": "Sing-along lyrics",
      "songNote": "Original songs made for MalPop — 100% copyright-free",
      "songTrackLabel": "Track",
      "songT1": "Say Hi & React!",
      "songT1s": "Greetings · reactions",
      "songT2": "Cafe & Shopping!",
      "songT2s": "Ordering · paying",
      "songT3": "Concert & Love!",
      "songT3s": "Cheering · love",
      "songT4": "5-Region Dialect Rap!",
      "songT4s": "Seoul · Busan · Jeolla · Chungcheong · Jeju"
    },
    "ja": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "▶ をタップして聞く · 1.0x / 0.75x",
      "emptyKpop": "条件に合うK-POPフレーズがありません。",
      "kpAll": "すべて (100)",
      "kpBias": "推し・ファン生活",
      "kpConcert": "コンサート",
      "kpStage": "ステージ・直カム",
      "kpTalk": "ファンからひとこと",
      "kpopNote": "オリジナルのファン表現 — アーティスト名・歌詞の引用はありません",
      "songKicker": "🎤 一緒に歌おう · 無料",
      "songTitle": "K-POP韓国語 歌って覚えるミニプレイリスト",
      "songSub": "著作権フリーのオリジナル曲が4曲。トラックを選んで一緒に歌おう！",
      "songPlay": "再生",
      "songPause": "一時停止",
      "songLyrics": "歌詞（一緒に歌おう）",
      "songNote": "MalPopのためのオリジナル曲 — 著作権フリー",
      "songTrackLabel": "トラック",
      "songT1": "あいさつ＆リアクション！",
      "songT1s": "あいさつ・リアクション",
      "songT2": "カフェ＆ショッピング！",
      "songT2s": "注文・支払い",
      "songT3": "コンサート＆ラブ！",
      "songT3s": "応援・愛",
      "songT4": "5地域方言ラップ！",
      "songT4s": "ソウル・釜山・全羅・忠清・済州"
    },
    "zh": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "點 ▶ 聆聽 · 1.0x / 0.75x",
      "emptyKpop": "沒有符合條件的 K-POP 句子。",
      "kpAll": "全部 (100)",
      "kpBias": "本命・追星",
      "kpConcert": "演唱會",
      "kpStage": "舞台・直拍",
      "kpTalk": "粉絲的話",
      "kpopNote": "原創粉絲表達 — 不含藝人名與歌詞",
      "songKicker": "🎤 跟唱 · 免費",
      "songTitle": "K-POP 韓語跟唱小歌單",
      "songSub": "4 首原創、無版權問題的短歌 — 選一首一起唱！",
      "songPlay": "播放",
      "songPause": "暫停",
      "songLyrics": "跟唱歌詞",
      "songNote": "MalPop 原創歌曲 — 100% 無版權",
      "songTrackLabel": "曲目",
      "songT1": "打招呼＆反應！",
      "songT1s": "問候・反應",
      "songT2": "咖啡廳＆購物！",
      "songT2s": "點餐・付款",
      "songT3": "演唱會＆愛！",
      "songT3s": "應援・愛",
      "songT4": "五地區方言饒舌！",
      "songT4s": "首爾・釜山・全羅・忠清・濟州"
    },
    "es": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Toca ▶ para oírlo · 1.0x / 0.75x",
      "emptyKpop": "Ninguna frase K-Pop coincide con ese filtro.",
      "kpAll": "Todos (100)",
      "kpBias": "Bias y fan",
      "kpConcert": "Concierto",
      "kpStage": "Escenario y fancam",
      "kpTalk": "Palabras de fan",
      "kpopNote": "Frases originales de fan — sin nombres de artistas ni letras de canciones",
      "songKicker": "🎤 CANTA CON NOSOTROS · GRATIS",
      "songTitle": "K-Pop Coreano: canta y aprende",
      "songSub": "Cuatro canciones originales cortas y libres de derechos — ¡elige una y canta!",
      "songPlay": "Reproducir",
      "songPause": "Pausa",
      "songLyrics": "Letra para cantar",
      "songNote": "Canciones originales creadas para MalPop — 100 % libres de derechos",
      "songTrackLabel": "Pista",
      "songT1": "¡Saluda y reacciona!",
      "songT1s": "Saludos · reacciones",
      "songT2": "¡Café y compras!",
      "songT2s": "Pedir · pagar",
      "songT3": "¡Concierto y amor!",
      "songT3s": "Ánimo · amor",
      "songT4": "¡Rap de dialectos de 5 regiones!",
      "songT4s": "Seúl · Busan · Jeolla · Chungcheong · Jeju"
    },
    "id": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Ketuk ▶ untuk mendengar · 1.0x / 0.75x",
      "emptyKpop": "Tidak ada frasa K-Pop yang cocok dengan filter itu.",
      "kpAll": "Semua (100)",
      "kpBias": "Bias & Stan",
      "kpConcert": "Konser",
      "kpStage": "Panggung & Fancam",
      "kpTalk": "Kata Fan",
      "kpopNote": "Ungkapan fan orisinal — tanpa nama artis atau lirik lagu",
      "songKicker": "🎤 NYANYI BARENG · GRATIS",
      "songTitle": "Nyanyi Bareng K-Pop Korea",
      "songSub": "Empat lagu orisinal pendek bebas hak cipta — pilih trek dan nyanyi bareng!",
      "songPlay": "Putar",
      "songPause": "Jeda",
      "songLyrics": "Lirik untuk bernyanyi",
      "songNote": "Lagu orisinal untuk MalPop — 100% bebas hak cipta",
      "songTrackLabel": "Trek",
      "songT1": "Sapa & Reaksi!",
      "songT1s": "Sapaan · reaksi",
      "songT2": "Kafe & Belanja!",
      "songT2s": "Pesan · bayar",
      "songT3": "Konser & Cinta!",
      "songT3s": "Sorak · cinta",
      "songT4": "Rap Dialek 5 Daerah!",
      "songT4s": "Seoul · Busan · Jeolla · Chungcheong · Jeju"
    },
    "vi": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Nhấn ▶ để nghe · 1.0x / 0.75x",
      "emptyKpop": "Không có câu K-Pop nào khớp bộ lọc.",
      "kpAll": "Tất cả (100)",
      "kpBias": "Bias & Fan",
      "kpConcert": "Buổi concert",
      "kpStage": "Sân khấu & Fancam",
      "kpTalk": "Lời fan nói",
      "kpopNote": "Lời fan nguyên bản — không có tên nghệ sĩ hay lời bài hát",
      "songKicker": "🎤 HÁT CÙNG · MIỄN PHÍ",
      "songTitle": "Hát cùng K-Pop tiếng Hàn",
      "songSub": "Bốn bài hát ngắn nguyên bản, không bản quyền — chọn bài và hát cùng nhé!",
      "songPlay": "Phát",
      "songPause": "Tạm dừng",
      "songLyrics": "Lời hát cùng",
      "songNote": "Bài hát nguyên bản làm cho MalPop — 100% không bản quyền",
      "songTrackLabel": "Bài hát",
      "songT1": "Chào & Phản ứng!",
      "songT1s": "Chào hỏi · phản ứng",
      "songT2": "Cà phê & Mua sắm!",
      "songT2s": "Gọi món · thanh toán",
      "songT3": "Concert & Tình yêu!",
      "songT3s": "Cổ vũ · yêu thương",
      "songT4": "Rap phương ngữ 5 vùng!",
      "songT4s": "Seoul · Busan · Jeolla · Chungcheong · Jeju"
    },
    "th": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "แตะ ▶ เพื่อฟัง · 1.0x / 0.75x",
      "emptyKpop": "ไม่มีประโยค K-Pop ที่ตรงกับตัวกรอง",
      "kpAll": "ทั้งหมด (100)",
      "kpBias": "ไบแอส & แฟนคลับ",
      "kpConcert": "คอนเสิร์ต",
      "kpStage": "เวที & แฟนแคม",
      "kpTalk": "คำจากแฟน",
      "kpopNote": "คำสแลงแฟนคลับออริจินัล — ไม่มีชื่อศิลปินหรือเนื้อเพลง",
      "songKicker": "🎤 ร้องตาม · ฟรี",
      "songTitle": "ร้องเพลงเกาหลีสไตล์ K-Pop",
      "songSub": "เพลงสั้นออริจินัล 4 เพลง ไม่มีลิขสิทธิ์ — เลือกแทร็กแล้วร้องตามได้เลย!",
      "songPlay": "เล่น",
      "songPause": "หยุด",
      "songLyrics": "เนื้อเพลงร้องตาม",
      "songNote": "เพลงออริจินัลสำหรับ MalPop — ไม่มีลิขสิทธิ์ 100%",
      "songTrackLabel": "แทร็ก",
      "songT1": "ทักทาย & รีแอ็ก!",
      "songT1s": "ทักทาย · รีแอ็ก",
      "songT2": "คาเฟ่ & ช้อปปิง!",
      "songT2s": "สั่ง · จ่ายเงิน",
      "songT3": "คอนเสิร์ต & ความรัก!",
      "songT3s": "เชียร์ · ความรัก",
      "songT4": "แร็ปภาษาถิ่น 5 ภาค!",
      "songT4s": "โซล · ปูซาน · ชอลลา · ชุงชอง · เชจู"
    },
    "pt": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Toque ▶ para ouvir · 1.0x / 0.75x",
      "emptyKpop": "Nenhuma frase K-Pop corresponde a esse filtro.",
      "kpAll": "Todos (100)",
      "kpBias": "Bias & Fã",
      "kpConcert": "Show",
      "kpStage": "Palco & Fancam",
      "kpTalk": "Recado de fã",
      "kpopNote": "Frases originais de fã — sem nomes de artistas nem letras de músicas",
      "songKicker": "🎤 CANTO JUNTOS · GRÁTIS",
      "songTitle": "K-Pop Coreano para Cantar",
      "songSub": "Quatro músicas originais curtas e livres de direitos — escolha uma e cante junto!",
      "songPlay": "Tocar",
      "songPause": "Pausar",
      "songLyrics": "Letra para cantar junto",
      "songNote": "Músicas originais feitas para o MalPop — 100% livres de direitos",
      "songTrackLabel": "Faixa",
      "songT1": "Oi & Reaja!",
      "songT1s": "Saudações · reações",
      "songT2": "Café & Compras!",
      "songT2s": "Pedir · pagar",
      "songT3": "Show & Amor!",
      "songT3s": "Torcida · amor",
      "songT4": "Rap de dialetos das 5 regiões!",
      "songT4s": "Seul · Busan · Jeolla · Chungcheong · Jeju"
    },
    "fr": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Appuyez sur ▶ pour écouter · 1.0x / 0.75x",
      "emptyKpop": "Aucune phrase K-Pop ne correspond à ce filtre.",
      "kpAll": "Tout (100)",
      "kpBias": "Bias & Fan",
      "kpConcert": "Concert",
      "kpStage": "Scène & Fancam",
      "kpTalk": "Paroles de fan",
      "kpopNote": "Expressions de fan originales — sans noms d'artistes ni paroles de chansons",
      "songKicker": "🎤 CHANTONS ENSEMBLE · GRATUIT",
      "songTitle": "K-Pop coréen à chanter",
      "songSub": "Quatre chansons originales courtes et libres de droits — choisissez une piste et chantez !",
      "songPlay": "Lire",
      "songPause": "Pause",
      "songLyrics": "Paroles à chanter",
      "songNote": "Chansons originales créées pour MalPop — 100 % libres de droits",
      "songTrackLabel": "Piste",
      "songT1": "Salut & Réaction !",
      "songT1s": "Salutations · réactions",
      "songT2": "Café & Shopping !",
      "songT2s": "Commander · payer",
      "songT3": "Concert & Amour !",
      "songT3s": "Encouragement · amour",
      "songT4": "Rap des 5 dialectes régionaux !",
      "songT4s": "Séoul · Busan · Jeolla · Chungcheong · Jeju"
    },
    "de": {
      "tabKpop": "K-Pop (100)",
      "metaHintKpop": "Tippe ▶ zum Anhören · 1.0x / 0.75x",
      "emptyKpop": "Keine K-Pop-Zeile passt zu diesem Filter.",
      "kpAll": "Alle (100)",
      "kpBias": "Bias & Fan",
      "kpConcert": "Konzert",
      "kpStage": "Bühne & Fancam",
      "kpTalk": "Fan-Worte",
      "kpopNote": "Eigene Fan-Zeilen – keine Künstlernamen oder Songtexte",
      "songKicker": "🎤 MITSINGEN · GRATIS",
      "songTitle": "K-Pop-Koreanisch zum Mitsingen",
      "songSub": "Vier kurze eigene, rechtefreie Lieder – wähle einen Track und sing mit!",
      "songPlay": "Abspielen",
      "songPause": "Pause",
      "songLyrics": "Mitsing-Text",
      "songNote": "Eigene Lieder für MalPop – 100 % rechtefrei",
      "songTrackLabel": "Track",
      "songT1": "Hallo & Reaktion!",
      "songT1s": "Begrüßung · Reaktion",
      "songT2": "Café & Shopping!",
      "songT2s": "Bestellen · zahlen",
      "songT3": "Konzert & Liebe!",
      "songT3s": "Anfeuern · Liebe",
      "songT4": "Dialekt-Rap aus 5 Regionen!",
      "songT4s": "Seoul · Busan · Jeolla · Chungcheong · Jeju"
    }
  };
  Object.keys(KPOP_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(KPOP_I18N[code]).forEach(function (key) { I18N[code][key] = KPOP_I18N[code][key]; });
  });

  /* ───────── 🎵 Vocabulary songs · 10-track vocab song playlist (first 10 topics) — i18n (10 learner languages) ───────── */
  var VOCSONG_I18N = {
    "en": {
      "vsKicker": "🎵 VOCAB SONGS · 10 TRACKS",
      "vsTitle": "Vocab Song Playlist",
      "vsSub": "10 short original songs — one for each of the first 10 vocab topics. Sing along while you browse!",
      "vsNote": "10 songs · 100% original · made for MalPop",
      "vsPrev": "Previous song",
      "vsNext": "Next song",
      "vsTrackLabel": "Track switcher (01–10)",
      "vsVerse": "Verse",
      "vsChorus": "Chorus"
    },
    "ja": {
      "vsKicker": "🎵 単語ソング · 10曲",
      "vsTitle": "単語ソング プレイリスト",
      "vsSub": "最初の10テーマの単語で作ったオリジナル短曲10曲。カードを見ながら一緒に歌おう！",
      "vsNote": "10曲 · 100%オリジナル · MalPopのために制作",
      "vsPrev": "前の曲",
      "vsNext": "次の曲",
      "vsTrackLabel": "曲の切り替え (01–10)",
      "vsVerse": "バース",
      "vsChorus": "サビ"
    },
    "zh": {
      "vsKicker": "🎵 單字歌 · 10 首",
      "vsTitle": "單字歌播放清單",
      "vsSub": "10 首原創短歌，前 10 個單字主題各一首。邊看卡片邊唱吧！",
      "vsNote": "10 首歌 · 100% 原創 · 為 MalPop 製作",
      "vsPrev": "上一首",
      "vsNext": "下一首",
      "vsTrackLabel": "切換曲目 (01–10)",
      "vsVerse": "主歌",
      "vsChorus": "副歌"
    },
    "es": {
      "vsKicker": "🎵 CANCIONES DE VOCABULARIO · 10 PISTAS",
      "vsTitle": "Lista de canciones de vocabulario",
      "vsSub": "10 canciones originales cortas, una por cada uno de los 10 primeros temas. ¡Canta mientras estudias!",
      "vsNote": "10 canciones · 100 % originales · hechas para MalPop",
      "vsPrev": "Canción anterior",
      "vsNext": "Canción siguiente",
      "vsTrackLabel": "Selector de pista (01–10)",
      "vsVerse": "Verso",
      "vsChorus": "Estribillo"
    },
    "id": {
      "vsKicker": "🎵 LAGU KOSAKATA · 10 LAGU",
      "vsTitle": "Playlist Lagu Kosakata",
      "vsSub": "10 lagu orisinal pendek — satu untuk setiap 10 topik kosakata pertama. Nyanyi sambil belajar!",
      "vsNote": "10 lagu · 100% orisinal · dibuat untuk MalPop",
      "vsPrev": "Lagu sebelumnya",
      "vsNext": "Lagu berikutnya",
      "vsTrackLabel": "Pilih lagu (01–10)",
      "vsVerse": "Bait",
      "vsChorus": "Reff"
    },
    "vi": {
      "vsKicker": "🎵 BÀI HÁT TỪ VỰNG · 10 BÀI",
      "vsTitle": "Danh sách bài hát từ vựng",
      "vsSub": "10 bài hát ngắn nguyên bản — mỗi chủ đề trong 10 chủ đề đầu một bài. Vừa học vừa hát nhé!",
      "vsNote": "10 bài hát · 100% nguyên bản · làm cho MalPop",
      "vsPrev": "Bài trước",
      "vsNext": "Bài sau",
      "vsTrackLabel": "Chọn bài (01–10)",
      "vsVerse": "Verse",
      "vsChorus": "Điệp khúc"
    },
    "th": {
      "vsKicker": "🎵 เพลงคำศัพท์ · 10 เพลง",
      "vsTitle": "เพลย์ลิสต์เพลงคำศัพท์",
      "vsSub": "เพลงสั้นออริจินัล 10 เพลง หนึ่งเพลงต่อหนึ่งใน 10 หัวข้อแรก ร้องตามได้ระหว่างท่อง!",
      "vsNote": "10 เพลง · ออริจินัล 100% · ทำเพื่อ MalPop",
      "vsPrev": "เพลงก่อนหน้า",
      "vsNext": "เพลงถัดไป",
      "vsTrackLabel": "เลือกเพลง (01–10)",
      "vsVerse": "ท่อนแรก",
      "vsChorus": "ท่อนฮุก"
    },
    "pt": {
      "vsKicker": "🎵 MÚSICAS DE VOCABULÁRIO · 10 FAIXAS",
      "vsTitle": "Playlist de músicas de vocabulário",
      "vsSub": "10 músicas originais e curtas — uma para cada um dos 10 primeiros tópicos. Cante enquanto estuda!",
      "vsNote": "10 músicas · 100% originais · feitas para o MalPop",
      "vsPrev": "Música anterior",
      "vsNext": "Próxima música",
      "vsTrackLabel": "Seletor de faixa (01–10)",
      "vsVerse": "Verso",
      "vsChorus": "Refrão"
    },
    "fr": {
      "vsKicker": "🎵 CHANSONS DE VOCABULAIRE · 10 PISTES",
      "vsTitle": "Playlist des chansons de vocabulaire",
      "vsSub": "10 courtes chansons originales — une pour chacun des 10 premiers thèmes de vocabulaire. Chantez en révisant !",
      "vsNote": "10 chansons · 100 % originales · créées pour MalPop",
      "vsPrev": "Chanson précédente",
      "vsNext": "Chanson suivante",
      "vsTrackLabel": "Sélecteur de piste (01–10)",
      "vsVerse": "Couplet",
      "vsChorus": "Refrain"
    },
    "de": {
      "vsKicker": "🎵 VOKABEL-SONGS · 10 TRACKS",
      "vsTitle": "Vokabel-Song-Playlist",
      "vsSub": "10 kurze Originalsongs — einer für jedes der ersten 10 Vokabelthemen. Singe mit, während du lernst!",
      "vsNote": "10 Songs · 100 % originell · für MalPop gemacht",
      "vsPrev": "Vorheriger Song",
      "vsNext": "Nächster Song",
      "vsTrackLabel": "Titelauswahl (01–10)",
      "vsVerse": "Strophe",
      "vsChorus": "Refrain"
    }
  };
  Object.keys(VOCSONG_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(VOCSONG_I18N[code]).forEach(function (key) { I18N[code][key] = VOCSONG_I18N[code][key]; });
  });

  /* ───────── 🎧 K-Pop Mini-Album · 100 songs (Vol. 1 #05–#34 + Vol. 2 #35–#64 + Vol. 3 #65–#104) player — i18n (10 learner languages) ───────── */
  var KPALBUM_I18N = {
    "en": {
      "kpaKicker": "🎧 K-POP MINI-ALBUM · FREE",
      "kpaTitle": "K-Pop Mini-Album · 100 Songs",
      "kpaSub": "100 short original songs (#05–#104) in three volumes — everyday Korean from the subway to a Seoul night, plus real life in Korea. Pick a track and sing along!",
      "kpaPlaylist": "Tracklist · 100 songs (#05–#104)",
      "kpaLyrics": "Lyrics · KO / Romanization / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanization",
      "kpaEn": "English",
      "kpaNote": "100 original songs · 100% copyright-free · made for MalPop",
      "kpaPrev": "Previous song",
      "kpaNext": "Next song",
      "kpaAuto": "Auto-play",
      "kpaTrackLabel": "Track switcher (#05–#104)",
      "kpaPhrasesLabel": "Key phrases",
      "kpaVolAll": "All (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Album volume filter"
    },
    "ja": {
      "kpaKicker": "🎧 K-POP ミニアルバム · 無料",
      "kpaTitle": "K-POP ミニアルバム · 100曲",
      "kpaSub": "オリジナル短曲100曲（#05〜#104）を3つのボリュームで — 地下鉄からソウルの夜まで、さらに韓国の実生活の韓国語。曲を選んで一緒に歌おう！",
      "kpaPlaylist": "曲リスト · 100曲 (#05–#104)",
      "kpaLyrics": "歌詞 · 韓国語 / ローマ字 / 英語",
      "kpaKo": "한국어",
      "kpaRom": "ローマ字",
      "kpaEn": "英語",
      "kpaNote": "100曲 · 100%オリジナル · MalPopのために制作",
      "kpaPrev": "前の曲",
      "kpaNext": "次の曲",
      "kpaAuto": "自動再生",
      "kpaTrackLabel": "曲の切り替え (#05–#104)",
      "kpaPhrasesLabel": "キーフレーズ",
      "kpaVolAll": "すべて (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "アルバムのボリューム切り替え"
    },
    "zh": {
      "kpaKicker": "🎧 K-POP 迷你專輯 · 免費",
      "kpaTitle": "K-POP 迷你專輯 · 100 首",
      "kpaSub": "100 首原創短歌（#05–#104）分為三輯 — 從地鐵到首爾之夜，還有韓國實戰生活韓語。選一首一起唱吧！",
      "kpaPlaylist": "曲目 · 100 首 (#05–#104)",
      "kpaLyrics": "歌詞 · 韓語 / 羅馬拼音 / 英語",
      "kpaKo": "한국어",
      "kpaRom": "羅馬拼音",
      "kpaEn": "英語",
      "kpaNote": "100 首歌 · 100% 原創 · 為 MalPop 製作",
      "kpaPrev": "上一首",
      "kpaNext": "下一首",
      "kpaAuto": "自動播放",
      "kpaTrackLabel": "切換曲目 (#05–#104)",
      "kpaPhrasesLabel": "重點短語",
      "kpaVolAll": "全部 (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "專輯分輯篩選"
    },
    "es": {
      "kpaKicker": "🎧 MINIÁLBUM K-POP · GRATIS",
      "kpaTitle": "Miniálbum K-Pop · 100 canciones",
      "kpaSub": "100 canciones originales cortas (#05–#104) en tres volúmenes: coreano cotidiano del metro a una noche en Seúl y la vida real en Corea. ¡Elige una pista y canta!",
      "kpaPlaylist": "Lista · 100 canciones (#05–#104)",
      "kpaLyrics": "Letra · KO / Romanización / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanización",
      "kpaEn": "Inglés",
      "kpaNote": "100 canciones · 100 % originales · hechas para MalPop",
      "kpaPrev": "Canción anterior",
      "kpaNext": "Canción siguiente",
      "kpaAuto": "Auto",
      "kpaTrackLabel": "Selector de pista (#05–#104)",
      "kpaPhrasesLabel": "Frases clave",
      "kpaVolAll": "Todas (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Filtro de volumen del álbum"
    },
    "id": {
      "kpaKicker": "🎧 MINI ALBUM K-POP · GRATIS",
      "kpaTitle": "Mini Album K-Pop · 100 Lagu",
      "kpaSub": "100 lagu orisinal pendek (#05–#104) dalam tiga volume — bahasa Korea sehari-hari dari kereta bawah tanah sampai malam di Seoul, plus kehidupan nyata di Korea. Pilih lagu dan nyanyi bersama!",
      "kpaPlaylist": "Daftar lagu · 100 lagu (#05–#104)",
      "kpaLyrics": "Lirik · KO / Romanisasi / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanisasi",
      "kpaEn": "Inggris",
      "kpaNote": "100 lagu · 100% orisinal · dibuat untuk MalPop",
      "kpaPrev": "Lagu sebelumnya",
      "kpaNext": "Lagu berikutnya",
      "kpaAuto": "Otomatis",
      "kpaTrackLabel": "Pilih lagu (#05–#104)",
      "kpaPhrasesLabel": "Frasa kunci",
      "kpaVolAll": "Semua (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Filter volume album"
    },
    "vi": {
      "kpaKicker": "🎧 MINI ALBUM K-POP · MIỄN PHÍ",
      "kpaTitle": "Mini Album K-Pop · 100 Bài",
      "kpaSub": "100 bài hát ngắn nguyên bản (#05–#104) trong ba tập — tiếng Hàn hằng ngày từ tàu điện ngầm đến đêm Seoul, cùng cuộc sống thực tế ở Hàn Quốc. Chọn bài và hát cùng nhé!",
      "kpaPlaylist": "Danh sách bài · 100 bài (#05–#104)",
      "kpaLyrics": "Lời hát · KO / Phiên âm / EN",
      "kpaKo": "한국어",
      "kpaRom": "Phiên âm",
      "kpaEn": "Tiếng Anh",
      "kpaNote": "100 bài hát · 100% nguyên bản · làm cho MalPop",
      "kpaPrev": "Bài trước",
      "kpaNext": "Bài sau",
      "kpaAuto": "Tự động",
      "kpaTrackLabel": "Chọn bài (#05–#104)",
      "kpaPhrasesLabel": "Cụm từ chính",
      "kpaVolAll": "Tất cả (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Lọc tập của album"
    },
    "th": {
      "kpaKicker": "🎧 มินิอัลบั้ม K-POP · ฟรี",
      "kpaTitle": "มินิอัลบั้ม K-Pop · 100 เพลง",
      "kpaSub": "เพลงสั้นออริจินัล 100 เพลง (#05–#104) ในสามเล่ม — เกาหลีในชีวิตประจำวันตั้งแต่รถไฟใต้ดินถึงค่ำคืนในโซล และชีวิตจริงในเกาหลี เลือกเพลงแล้วร้องตามได้เลย!",
      "kpaPlaylist": "รายการเพลง · 100 เพลง (#05–#104)",
      "kpaLyrics": "เนื้อเพลง · เกาหลี / คำอ่าน / อังกฤษ",
      "kpaKo": "한국어",
      "kpaRom": "คำอ่าน",
      "kpaEn": "อังกฤษ",
      "kpaNote": "100 เพลง · ออริจินัล 100% · ทำเพื่อ MalPop",
      "kpaPrev": "เพลงก่อนหน้า",
      "kpaNext": "เพลงถัดไป",
      "kpaAuto": "เล่นต่อ",
      "kpaTrackLabel": "เลือกเพลง (#05–#104)",
      "kpaPhrasesLabel": "วลีสำคัญ",
      "kpaVolAll": "ทั้งหมด (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "ตัวกรองเล่มอัลบั้ม"
    },
    "pt": {
      "kpaKicker": "🎧 MINIÁLBUM K-POP · GRÁTIS",
      "kpaTitle": "Miniálbum K-Pop · 100 Músicas",
      "kpaSub": "100 músicas originais e curtas (#05–#104) em três volumes — coreano do dia a dia do metrô a uma noite em Seul e a vida real na Coreia. Escolha uma faixa e cante junto!",
      "kpaPlaylist": "Lista · 100 músicas (#05–#104)",
      "kpaLyrics": "Letra · KO / Romanização / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanização",
      "kpaEn": "Inglês",
      "kpaNote": "100 músicas · 100% originais · feitas para o MalPop",
      "kpaPrev": "Música anterior",
      "kpaNext": "Próxima música",
      "kpaAuto": "Auto",
      "kpaTrackLabel": "Seletor de faixa (#05–#104)",
      "kpaPhrasesLabel": "Frases-chave",
      "kpaVolAll": "Todas (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Filtro de volume do álbum"
    },
    "fr": {
      "kpaKicker": "🎧 MINI-ALBUM K-POP · GRATUIT",
      "kpaTitle": "Mini-album K-Pop · 100 chansons",
      "kpaSub": "100 courtes chansons originales (#05–#104) en trois volumes — le coréen du quotidien, du métro à une nuit à Séoul, et la vie réelle en Corée. Choisissez une piste et chantez !",
      "kpaPlaylist": "Liste des pistes · 100 chansons (#05–#104)",
      "kpaLyrics": "Paroles · KO / Romanisation / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanisation",
      "kpaEn": "Anglais",
      "kpaNote": "100 chansons · 100 % originales · créées pour MalPop",
      "kpaPrev": "Chanson précédente",
      "kpaNext": "Chanson suivante",
      "kpaAuto": "Auto",
      "kpaTrackLabel": "Sélecteur de piste (#05–#104)",
      "kpaPhrasesLabel": "Phrases clés",
      "kpaVolAll": "Toutes (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Filtre de volume de l'album"
    },
    "de": {
      "kpaKicker": "🎧 K-POP-MINIALBUM · GRATIS",
      "kpaTitle": "K-Pop-Minialbum · 100 Songs",
      "kpaSub": "100 kurze Originalsongs (#05–#104) in drei Volumes — Alltagskoreanisch von der U-Bahn bis zur Nacht in Seoul, plus echtes Leben in Korea. Wähle einen Track und sing mit!",
      "kpaPlaylist": "Titelliste · 100 Songs (#05–#104)",
      "kpaLyrics": "Songtext · KO / Romanisierung / EN",
      "kpaKo": "한국어",
      "kpaRom": "Romanisierung",
      "kpaEn": "Englisch",
      "kpaNote": "100 Songs · 100 % originell · für MalPop gemacht",
      "kpaPrev": "Vorheriger Song",
      "kpaNext": "Nächster Song",
      "kpaAuto": "Auto",
      "kpaTrackLabel": "Titelauswahl (#05–#104)",
      "kpaPhrasesLabel": "Schlüsselphrasen",
      "kpaVolAll": "Alle (100)",
      "kpaVol1": "Vol. 1 (30)",
      "kpaVol2": "Vol. 2 (30)",
      "kpaVol3": "Vol. 3 (40)",
      "kpaVolLabel": "Album-Volume-Filter"
    }
  };
  Object.keys(KPALBUM_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(KPALBUM_I18N[code]).forEach(function (key) { I18N[code][key] = KPALBUM_I18N[code][key]; });
  });


  /* ───────── 👑 Korea Survival Kit — Pro Bonus: 12 must-have apps + emergency numbers (10 learner languages) ─────────
     The teaser (hook, app count, categories, emergency numbers) is always visible; download links + setup tips open with MalPop Pro.
     Store links are official Google Play / App Store links; brand website links are official sites, except the Klook
     "Book on Klook" web button, which uses an Adpick affiliate link (https://saleinfo.co.kr/rO5HgH) marked rel="sponsored"
     and disclosed with the localized kitAffiliate notice at the bottom of #panel-kit. */
  var KIT_I18N = {
    en: {
      kitBannerTitle: 'Korea Survival Kit', kitBannerBadge: 'Pro Bonus',
      kitBannerSub: '12 must-have apps · 1330 · 119 · 112 · Why Google Maps breaks in Korea',
      kitBrandSub: 'Survival Kit', kitKicker: '👑 PRO BONUS · MUST-HAVE APPS', kitTitle: 'Korea Survival Kit',
      kitSub: '12 must-have apps, 4 categories and the 3 emergency numbers that actually work in Korea.',
      kitHookT: 'Why Google Maps breaks in Korea',
      kitHookS: 'Google Maps can’t give walking or driving directions here — Korean map data isn’t exported. These apps fill the gap.',
      kitStats: '12 apps · 4 categories · 3 emergency numbers',
      kitCatCount: function (n) { return n + (n === 1 ? ' app' : ' apps'); },
      kitGroupMaps: 'Maps & Transit', kitGroupMapsSub: 'Google Maps stops working for directions here — these three actually get you there.',
      kitGroupTaxi: 'Taxi & Ride', kitGroupTaxiSub: 'Hail a taxi without speaking Korean and pay by card.',
      kitGroupFood: 'Translation & Food', kitGroupFoodSub: 'Translate signs, book tables and order food — no Korean number needed.',
      kitGroupMoney: 'Shopping, Money & Travel', kitGroupMoneySub: 'Card, cash, trains and tickets sorted before you land.',
      kitEmgTitle: 'Emergency numbers · always on your screen',
      kitEmg1330: 'Korea Travel Hotline · 24h EN/JP/ZH', kitEmg119: 'Fire & Ambulance', kitEmg112: 'Police',
      kitEmgTip: 'Dial 1330 from any phone in Korea — 24/7 in English, Japanese and Chinese, no extra charge. They can connect you to 119 or the tourist police.',
      kitUnlock: 'Unlock all 12 app guides with MalPop Pro',
      kitUnlockSub: 'Free preview: emergency numbers and what each app does. Pro opens every download link and setup tip.',
      kitLockRow: '🔒 Unlock this app with MalPop Pro',
      kitProUnlocked: '✓ Pro unlocked — every download link and setup tip is open',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Website', kitTmoneyGuide: 'T-money guide',
      kitFoot: 'App download links go to the official Google Play, App Store or brand sites. Apps, prices and details can change by provider.',
      kitKlookBook: 'Book on Klook',
      kitAffiliate: 'Some travel links (such as Klook) are affiliate links — we may earn a small commission at no extra cost to you.',
      proNoteKit: 'Korea Survival Kit: all 12 app guides, download links and setup tips are included with MalPop Pro.',
      proF7t: 'Korea Survival Kit (Pro Bonus)',
      proF7s: '12 must-have Korea apps with download links + setup tips · emergency numbers always visible'
    },
    ja: {
      kitBannerTitle: '韓国サバイバルキット', kitBannerBadge: 'Pro 特典',
      kitBannerSub: '厳選アプリ12本 · 1330 · 119 · 112 · なぜGoogleマップは韓国で使えない？',
      kitBrandSub: 'サバイバルキット', kitKicker: '👑 PRO 特典 · 必須アプリ集', kitTitle: '韓国サバイバルキット',
      kitSub: '韓国で本当に使える必須アプリ12本・4カテゴリー・緊急番号3つをまとめました。',
      kitHookT: 'なぜGoogleマップは韓国で使えない？',
      kitHookS: '韓国では地図データの輸出規制で、Googleマップの徒歩・車ルート案内が使えません。その隙間を埋めるのがこれらのアプリです。',
      kitStats: 'アプリ12本 · 4カテゴリー · 緊急番号3つ',
      kitCatCount: function (n) { return n + '本'; },
      kitGroupMaps: '地図・交通', kitGroupMapsSub: '韓国ではGoogleマップのルート案内が使えません — この3本で移動は安心。',
      kitGroupTaxi: 'タクシー・ライド', kitGroupTaxiSub: '韓国語が話せなくてもタクシーを呼べて、カードで支払えます。',
      kitGroupFood: '翻訳・グルメ', kitGroupFoodSub: '看板の翻訳、席の予約、フード注文まで — 韓国の電話番号なしでOK。',
      kitGroupMoney: 'ショッピング・お金・移動', kitGroupMoneySub: 'カード、現金、列車、チケットを出発前に準備。',
      kitEmgTitle: '緊急電話番号 · いつでも画面に表示',
      kitEmg1330: '韓国観光ホットライン · 24時間 英/日/中', kitEmg119: '消防・救急', kitEmg112: '警察',
      kitEmgTip: '韓国国内のどの電話からも1330へ — 英語・日本語・中国語で24時間対応、追加料金なし。119や観光警察にもつないでもらえます。',
      kitUnlock: 'MalPop Pro で12本のアプリガイドをすべて解放',
      kitUnlockSub: '無料プレビュー：緊急番号と各アプリの役割。Pro でダウンロードリンクと設定のコツがすべて開きます。',
      kitLockRow: '🔒 MalPop Pro でこのアプリを解放',
      kitProUnlocked: '✓ Pro 解放済み — すべてのリンクと設定のコツが見られます',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: '公式サイト', kitTmoneyGuide: 'T-money ガイド',
      kitFoot: 'アプリのダウンロードリンクは公式の Google Play・App Store・各ブランドサイトへ移動します。アプリの内容・料金は各提供元により変わります。',
      kitKlookBook: 'Klookで予約',
      kitAffiliate: '一部の旅行リンク（Klook など）はアフィリエイトリンクです — 追加料金なしで、予約時に少額の手数料を受け取ることがあります。',
      proNoteKit: '韓国サバイバルキット：アプリ12本のガイド、ダウンロードリンク、設定のコツは MalPop Pro に含まれます。',
      proF7t: '韓国サバイバルキット（Pro 特典）',
      proF7s: '韓国の必須アプリ12本のリンク＋設定のコツ · 緊急番号はいつでも表示'
    },
    zh: {
      kitBannerTitle: '韓國求生包', kitBannerBadge: 'Pro 獎勵',
      kitBannerSub: '12 個必備 App · 1330 · 119 · 112 · 為什麼 Google 地圖在韓國不能用？',
      kitBrandSub: '求生包', kitKicker: '👑 PRO 獎勵 · 必備 App 精選', kitTitle: '韓國求生包',
      kitSub: '在韓國真正派得上用場的 12 個必備 App、4 大類別，以及 3 個緊急電話。',
      kitHookT: '為什麼 Google 地圖在韓國不能用？',
      kitHookS: '韓國限制地圖資料外流，Google 地圖在這裡無法提供步行或開車路線。這幾款 App 正好補上這個缺口。',
      kitStats: '12 個 App · 4 大類別 · 3 個緊急電話',
      kitCatCount: function (n) { return n + ' 個 App'; },
      kitGroupMaps: '地圖與交通', kitGroupMapsSub: 'Google 地圖在這裡無法規劃路線——這三款才真的帶你到目的地。',
      kitGroupTaxi: '計程車與叫車', kitGroupTaxiSub: '不會說韓語也能叫車，還能用卡片付款。',
      kitGroupFood: '翻譯與美食', kitGroupFoodSub: '翻譯招牌、訂位、點外送——不需要韓國手機號碼。',
      kitGroupMoney: '購物、金錢與旅行', kitGroupMoneySub: '卡片、現金、火車票、景點票，出發前一次搞定。',
      kitEmgTitle: '緊急電話 · 永遠顯示在畫面上',
      kitEmg1330: '韓國旅遊熱線 · 24h 英/日/中', kitEmg119: '消防與救護車', kitEmg112: '警察',
      kitEmgTip: '在韓國任何電話直撥 1330——英文、日文、中文 24 小時服務，不另收費，還能幫你轉接 119 或觀光警察。',
      kitUnlock: '用 MalPop Pro 解鎖全部 12 個 App 指南',
      kitUnlockSub: '免費預覽：緊急電話和各 App 的用途。Pro 開啟所有下載連結與設定訣竅。',
      kitLockRow: '🔒 用 MalPop Pro 解鎖這個 App',
      kitProUnlocked: '✓ 已解鎖 Pro——所有下載連結與設定訣竅都已開放',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: '官方網站', kitTmoneyGuide: 'T-money 指南',
      kitFoot: 'App 下載連結會前往官方 Google Play、App Store 或品牌網站。App 內容與價格依各提供者為準。',
      kitKlookBook: '在 Klook 預訂',
      kitAffiliate: '部分旅遊連結（如 Klook）為聯盟連結——您預訂時不會加收任何費用，我們可能獲得少量佣金。',
      proNoteKit: '韓國求生包：12 個 App 指南、下載連結與設定訣竅都包含在 MalPop Pro 中。',
      proF7t: '韓國求生包（Pro 獎勵）',
      proF7s: '12 個韓國必備 App 的下載連結＋設定訣竅 · 緊急電話永遠顯示'
    },
    es: {
      kitBannerTitle: 'Kit de Supervivencia de Corea', kitBannerBadge: 'Bonus Pro',
      kitBannerSub: '12 apps imprescindibles · 1330 · 119 · 112 · ¿Por qué Google Maps falla en Corea?',
      kitBrandSub: 'Supervivencia', kitKicker: '👑 BONUS PRO · APPS IMPRESCINDIBLES', kitTitle: 'Kit de Supervivencia de Corea',
      kitSub: '12 apps imprescindibles, 4 categorías y los 3 números de emergencia que de verdad funcionan en Corea.',
      kitHookT: '¿Por qué Google Maps falla en Corea?',
      kitHookS: 'Google Maps no da indicaciones a pie ni en coche aquí: Corea no exporta sus datos de mapas. Estas apps cubren ese hueco.',
      kitStats: '12 apps · 4 categorías · 3 números de emergencia',
      kitCatCount: function (n) { return n + (n === 1 ? ' app' : ' apps'); },
      kitGroupMaps: 'Mapas y transporte', kitGroupMapsSub: 'Google Maps no sirve para indicaciones aquí: estas tres sí te llevan.',
      kitGroupTaxi: 'Taxi y traslados', kitGroupTaxiSub: 'Pide un taxi sin hablar coreano y paga con tarjeta.',
      kitGroupFood: 'Traducción y comida', kitGroupFoodSub: 'Traduce letreros, reserva mesa y pide comida sin número coreano.',
      kitGroupMoney: 'Compras, dinero y viajes', kitGroupMoneySub: 'Tarjeta, efectivo, trenes y entradas resueltos antes de aterrizar.',
      kitEmgTitle: 'Números de emergencia · siempre visibles',
      kitEmg1330: 'Línea turística de Corea · 24 h EN/JP/ZH', kitEmg119: 'Bomberos y ambulancia', kitEmg112: 'Policía',
      kitEmgTip: 'Marca 1330 desde cualquier teléfono en Corea: 24/7 en inglés, japonés y chino, sin cargo extra. Te conectan con 119 o la policía turística.',
      kitUnlock: 'Desbloquea las 12 guías de apps con MalPop Pro',
      kitUnlockSub: 'Vista gratis: números de emergencia y para qué sirve cada app. Pro abre todos los enlaces de descarga y consejos.',
      kitLockRow: '🔒 Desbloquea esta app con MalPop Pro',
      kitProUnlocked: '✓ Pro desbloqueado: todos los enlaces y consejos están abiertos',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Sitio web', kitTmoneyGuide: 'Guía de T-money',
      kitFoot: 'Los enlaces de descarga de apps llevan al sitio oficial de Google Play, App Store o de la marca. El contenido y los precios dependen de cada proveedor.',
      kitKlookBook: 'Reservar en Klook',
      kitAffiliate: 'Algunos enlaces de viaje (como Klook) son enlaces de afiliado: podemos ganar una pequeña comisión sin coste adicional para ti.',
      proNoteKit: 'Kit de Supervivencia de Corea: las 12 guías de apps, enlaces de descarga y consejos están incluidos en MalPop Pro.',
      proF7t: 'Kit de Supervivencia de Corea (bonus Pro)',
      proF7s: '12 apps imprescindibles de Corea con enlaces y consejos · números de emergencia siempre visibles'
    },
    id: {
      kitBannerTitle: 'Kit Bertahan Hidup Korea', kitBannerBadge: 'Bonus Pro',
      kitBannerSub: '12 aplikasi wajib · 1330 · 119 · 112 · Kenapa Google Maps tidak jalan di Korea?',
      kitBrandSub: 'Bertahan Hidup', kitKicker: '👑 BONUS PRO · APLIKASI WAJIB', kitTitle: 'Kit Bertahan Hidup Korea',
      kitSub: '12 aplikasi wajib, 4 kategori, dan 3 nomor darurat yang benar-benar berfungsi di Korea.',
      kitHookT: 'Kenapa Google Maps tidak jalan di Korea?',
      kitHookS: 'Google Maps tidak bisa memberi rute jalan kaki atau mobil di sini — Korea tidak mengekspor data petanya. Aplikasi ini mengisi kekurangan itu.',
      kitStats: '12 aplikasi · 4 kategori · 3 nomor darurat',
      kitCatCount: function (n) { return n + ' aplikasi'; },
      kitGroupMaps: 'Peta & Transportasi', kitGroupMapsSub: 'Google Maps tidak memberi rute di sini — tiga aplikasi ini benar-benar mengantarmu.',
      kitGroupTaxi: 'Taksi & Transportasi Online', kitGroupTaxiSub: 'Pesan taksi tanpa bahasa Korea dan bayar dengan kartu.',
      kitGroupFood: 'Terjemahan & Kuliner', kitGroupFoodSub: 'Terjemahkan papan nama, pesan meja, dan pesan makanan — tanpa nomor Korea.',
      kitGroupMoney: 'Belanja, Uang & Perjalanan', kitGroupMoneySub: 'Kartu, uang tunai, kereta, dan tiket beres sebelum mendarat.',
      kitEmgTitle: 'Nomor darurat · selalu tampil di layar',
      kitEmg1330: 'Hotline Wisata Korea · 24 jam EN/JP/ZH', kitEmg119: 'Pemadam Kebakaran & Ambulans', kitEmg112: 'Polisi',
      kitEmgTip: 'Telepon 1330 dari ponsel apa pun di Korea — 24/7 dalam bahasa Inggris, Jepang, dan Mandarin, tanpa biaya tambahan. Mereka bisa menyambungkanmu ke 119 atau polisi wisata.',
      kitUnlock: 'Buka 12 panduan aplikasi dengan MalPop Pro',
      kitUnlockSub: 'Pratinjau gratis: nomor darurat dan fungsi tiap aplikasi. Pro membuka semua tautan unduhan dan tips penyiapan.',
      kitLockRow: '🔒 Buka aplikasi ini dengan MalPop Pro',
      kitProUnlocked: '✓ Pro terbuka — semua tautan unduhan dan tips sudah aktif',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Situs web', kitTmoneyGuide: 'Panduan T-money',
      kitFoot: 'Tautan unduhan aplikasi mengarah ke Google Play, App Store, atau situs resmi merek. Isi dan harga tiap aplikasi bisa berubah sesuai penyedianya.',
      kitKlookBook: 'Pesan di Klook',
      kitAffiliate: 'Beberapa tautan perjalanan (seperti Klook) adalah tautan afiliasi — kami mungkin mendapat komisi kecil tanpa biaya tambahan untuk Anda.',
      proNoteKit: 'Kit Bertahan Hidup Korea: seluruh 12 panduan aplikasi, tautan unduhan, dan tips penyiapan termasuk dalam MalPop Pro.',
      proF7t: 'Kit Bertahan Hidup Korea (Bonus Pro)',
      proF7s: '12 aplikasi wajib Korea dengan tautan + tips · nomor darurat selalu tampil'
    },
    vi: {
      kitBannerTitle: 'Bộ sinh tồn Hàn Quốc', kitBannerBadge: 'Quà Pro',
      kitBannerSub: '12 ứng dụng cần thiết · 1330 · 119 · 112 · Vì sao Google Maps không dùng được ở Hàn Quốc?',
      kitBrandSub: 'Sinh tồn', kitKicker: '👑 QUÀ PRO · ỨNG DỤNG CẦN THIẾT', kitTitle: 'Bộ sinh tồn Hàn Quốc',
      kitSub: '12 ứng dụng cần thiết, 4 nhóm và 3 số khẩn cấp thực sự hoạt động tại Hàn Quốc.',
      kitHookT: 'Vì sao Google Maps không dùng được ở Hàn Quốc?',
      kitHookS: 'Google Maps không chỉ đường đi bộ hay lái xe tại đây — Hàn Quốc không xuất dữ liệu bản đồ. Những ứng dụng này lấp đầy khoảng trống đó.',
      kitStats: '12 ứng dụng · 4 nhóm · 3 số khẩn cấp',
      kitCatCount: function (n) { return n + ' ứng dụng'; },
      kitGroupMaps: 'Bản đồ & Di chuyển', kitGroupMapsSub: 'Google Maps không chỉ đường được ở đây — ba ứng dụng này mới đưa bạn tới nơi.',
      kitGroupTaxi: 'Taxi & Đặt xe', kitGroupTaxiSub: 'Gọi taxi không cần tiếng Hàn và thanh toán bằng thẻ.',
      kitGroupFood: 'Dịch thuật & Ăn uống', kitGroupFoodSub: 'Dịch biển hiệu, đặt bàn và gọi món — không cần số điện thoại Hàn Quốc.',
      kitGroupMoney: 'Mua sắm, Tiền & Du lịch', kitGroupMoneySub: 'Thẻ, tiền mặt, tàu và vé xong trước khi hạ cánh.',
      kitEmgTitle: 'Số khẩn cấp · luôn hiển thị trên màn hình',
      kitEmg1330: 'Đường dây du lịch Hàn Quốc · 24h EN/JP/ZH', kitEmg119: 'Cứu hỏa & Cấp cứu', kitEmg112: 'Cảnh sát',
      kitEmgTip: 'Gọi 1330 từ bất kỳ điện thoại nào ở Hàn Quốc — hoạt động 24/7 bằng tiếng Anh, Nhật, Trung, không phụ phí. Họ có thể kết nối bạn với 119 hoặc cảnh sát du lịch.',
      kitUnlock: 'Mở khóa cả 12 hướng dẫn ứng dụng với MalPop Pro',
      kitUnlockSub: 'Xem trước miễn phí: số khẩn cấp và công dụng từng ứng dụng. Pro mở mọi liên kết tải về và mẹo thiết lập.',
      kitLockRow: '🔒 Mở khóa ứng dụng này với MalPop Pro',
      kitProUnlocked: '✓ Đã mở khóa Pro — mọi liên kết tải về và mẹo đều mở',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Trang web', kitTmoneyGuide: 'Hướng dẫn T-money',
      kitFoot: 'Liên kết tải ứng dụng dẫn đến Google Play, App Store hoặc trang web chính thức của thương hiệu. Nội dung và giá do từng nhà cung cấp quy định.',
      kitKlookBook: 'Đặt trên Klook',
      kitAffiliate: 'Một số liên kết du lịch (như Klook) là liên kết tiếp thị — chúng tôi có thể nhận một khoản hoa hồng nhỏ mà bạn không phải trả thêm.',
      proNoteKit: 'Bộ sinh tồn Hàn Quốc: toàn bộ 12 hướng dẫn ứng dụng, liên kết tải về và mẹo thiết lập nằm trong MalPop Pro.',
      proF7t: 'Bộ sinh tồn Hàn Quốc (Quà Pro)',
      proF7s: '12 ứng dụng cần thiết cho Hàn Quốc kèm liên kết + mẹo · số khẩn cấp luôn hiển thị'
    },
    th: {
      kitBannerTitle: 'ชุดเอาตัวรอดเกาหลี', kitBannerBadge: 'โบนัส Pro',
      kitBannerSub: '12 แอปจำเป็น · 1330 · 119 · 112 · ทำไม Google Maps ใช้ไม่ได้ในเกาหลี?',
      kitBrandSub: 'เอาตัวรอด', kitKicker: '👑 โบนัส PRO · แอปจำเป็น', kitTitle: 'ชุดเอาตัวรอดเกาหลี',
      kitSub: '12 แอปจำเป็น 4 หมวด และ 3 เบอร์ฉุกเฉินที่ใช้ได้จริงในเกาหลี',
      kitHookT: 'ทำไม Google Maps ใช้ไม่ได้ในเกาหลี?',
      kitHookS: 'Google Maps ให้เส้นทางเดินหรือขับรถในเกาหลีไม่ได้ เพราะเกาหลีไม่ส่งออกข้อมูลแผนที่ แอปเหล่านี้จึงมาเติมช่องว่างนั้น',
      kitStats: '12 แอป · 4 หมวด · 3 เบอร์ฉุกเฉิน',
      kitCatCount: function (n) { return n + ' แอป'; },
      kitGroupMaps: 'แผนที่ & เดินทาง', kitGroupMapsSub: 'Google Maps หาเส้นทางไม่ได้ที่นี่ — สามแอปนี้พาไปถึงจริง',
      kitGroupTaxi: 'แท็กซี่ & เรียกรถ', kitGroupTaxiSub: 'เรียกแท็กซี่ได้โดยไม่ต้องพูดเกาหลี และจ่ายด้วยบัตร',
      kitGroupFood: 'แปลภาษา & อาหาร', kitGroupFoodSub: 'แปลป้าย จองโต๊ะ สั่งอาหาร — ไม่ต้องใช้เบอร์เกาหลี',
      kitGroupMoney: 'ช้อปปิ้ง เงิน & ท่องเที่ยว', kitGroupMoneySub: 'บัตร เงินสด รถไฟ ตั๋ว จัดการเสร็จก่อนลงเครื่อง',
      kitEmgTitle: 'เบอร์ฉุกเฉิน · แสดงบนหน้าจอเสมอ',
      kitEmg1330: 'สายด่วนท่องเที่ยวเกาหลี · 24 ชม. EN/JP/ZH', kitEmg119: 'ดับเพลิง & รถพยาบาล', kitEmg112: 'ตำรวจ',
      kitEmgTip: 'โทร 1330 จากโทรศัพท์ใดก็ได้ในเกาหลี — 24 ชม. ภาษาอังกฤษ ญี่ปุ่น จีน ไม่มีค่าใช้จ่ายเพิ่ม และต่อสายถึง 119 หรือตำรวจท่องเที่ยวให้ได้',
      kitUnlock: 'ปลดล็อกคู่มือแอปทั้ง 12 กับ MalPop Pro',
      kitUnlockSub: 'ดูฟรี: เบอร์ฉุกเฉินและประโยชน์ของแต่ละแอป Pro เปิดลิงก์ดาวน์โหลดและเคล็ดลับทั้งหมด',
      kitLockRow: '🔒 ปลดล็อกแอปนี้กับ MalPop Pro',
      kitProUnlocked: '✓ ปลดล็อก Pro แล้ว — ลิงก์และเคล็ดลับทั้งหมดเปิด',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'เว็บไซต์', kitTmoneyGuide: 'คู่มือ T-money',
      kitFoot: 'ลิงก์ดาวน์โหลดแอปจะไปยัง Google Play, App Store หรือเว็บไซต์ทางการของแบรนด์ รายละเอียดและราคาขึ้นกับผู้ให้บริการแต่ละราย',
      kitKlookBook: 'จองบน Klook',
      kitAffiliate: 'ลิงก์การเดินทางบางส่วน (เช่น Klook) เป็นลิงก์ affiliate — เราอาจได้รับค่าคอมมิชชันเล็กน้อยโดยไม่มีค่าใช้จ่ายเพิ่มเติมสำหรับคุณ',
      proNoteKit: 'ชุดเอาตัวรอดเกาหลี: คู่มือแอปทั้ง 12 ลิงก์ดาวน์โหลด และเคล็ดลับรวมอยู่ใน MalPop Pro',
      proF7t: 'ชุดเอาตัวรอดเกาหลี (โบนัส Pro)',
      proF7s: '12 แอปจำเป็นสำหรับเกาหลีพร้อมลิงก์ + เคล็ดลับ · เบอร์ฉุกเฉินแสดงเสมอ'
    },
    pt: {
      kitBannerTitle: 'Kit de Sobrevivência na Coreia', kitBannerBadge: 'Bônus Pro',
      kitBannerSub: '12 apps essenciais · 1330 · 119 · 112 · Por que o Google Maps falha na Coreia?',
      kitBrandSub: 'Sobrevivência', kitKicker: '👑 BÔNUS PRO · APPS ESSENCIAIS', kitTitle: 'Kit de Sobrevivência na Coreia',
      kitSub: '12 apps essenciais, 4 categorias e os 3 números de emergência que realmente funcionam na Coreia.',
      kitHookT: 'Por que o Google Maps falha na Coreia?',
      kitHookS: 'O Google Maps não dá rotas a pé ou de carro aqui — a Coreia não exporta os dados dos mapas. Estes apps preenchem essa lacuna.',
      kitStats: '12 apps · 4 categorias · 3 números de emergência',
      kitCatCount: function (n) { return n + (n === 1 ? ' app' : ' apps'); },
      kitGroupMaps: 'Mapas e transporte', kitGroupMapsSub: 'O Google Maps não calcula rotas aqui — estes três realmente levam você.',
      kitGroupTaxi: 'Táxi e corridas', kitGroupTaxiSub: 'Chame um táxi sem falar coreano e pague com cartão.',
      kitGroupFood: 'Tradução e comida', kitGroupFoodSub: 'Traduza placas, reserve mesas e peça comida — sem número coreano.',
      kitGroupMoney: 'Compras, dinheiro e viagem', kitGroupMoneySub: 'Cartão, dinheiro, trens e ingressos resolvidos antes de desembarcar.',
      kitEmgTitle: 'Números de emergência · sempre na tela',
      kitEmg1330: 'Linha turística da Coreia · 24h EN/JP/ZH', kitEmg119: 'Bombeiros e ambulância', kitEmg112: 'Polícia',
      kitEmgTip: 'Disque 1330 de qualquer telefone na Coreia — 24h em inglês, japonês e chinês, sem taxa extra. Transferem você para o 119 ou a polícia turística.',
      kitUnlock: 'Desbloqueie os 12 guias de apps com o MalPop Pro',
      kitUnlockSub: 'Prévia grátis: números de emergência e o que cada app faz. O Pro abre todos os links de download e dicas de configuração.',
      kitLockRow: '🔒 Desbloqueie este app com o MalPop Pro',
      kitProUnlocked: '✓ Pro desbloqueado — todos os links e dicas estão abertos',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Site oficial', kitTmoneyGuide: 'Guia do T-money',
      kitFoot: 'Os links de download dos apps levam ao Google Play, App Store ou site oficial da marca. Conteúdo e preços variam conforme o fornecedor.',
      kitKlookBook: 'Reservar na Klook',
      kitAffiliate: 'Alguns links de viagem (como a Klook) são links de afiliados — podemos ganhar uma pequena comissão sem custo extra para você.',
      proNoteKit: 'Kit de Sobrevivência na Coreia: todos os 12 guias de apps, links de download e dicas estão incluídos no MalPop Pro.',
      proF7t: 'Kit de Sobrevivência na Coreia (bônus Pro)',
      proF7s: '12 apps essenciais da Coreia com links + dicas · números de emergência sempre visíveis'
    },
    fr: {
      kitBannerTitle: 'Kit de survie en Corée', kitBannerBadge: 'Bonus Pro',
      kitBannerSub: '12 applis indispensables · 1330 · 119 · 112 · Pourquoi Google Maps ne marche pas en Corée',
      kitBrandSub: 'Survie', kitKicker: '👑 BONUS PRO · APPLIS INDISPENSABLES', kitTitle: 'Kit de survie en Corée',
      kitSub: '12 applis indispensables, 4 catégories et les 3 numéros d’urgence qui fonctionnent vraiment en Corée.',
      kitHookT: 'Pourquoi Google Maps ne marche pas en Corée',
      kitHookS: 'Google Maps ne donne ni itinéraires à pied ni en voiture ici : la Corée n’exporte pas ses données cartographiques. Ces applis comblent le vide.',
      kitStats: '12 applis · 4 catégories · 3 numéros d’urgence',
      kitCatCount: function (n) { return n + ' applis'; },
      kitGroupMaps: 'Cartes et transports', kitGroupMapsSub: 'Google Maps ne calcule pas d’itinéraire ici — ces trois applis vous y emmènent vraiment.',
      kitGroupTaxi: 'Taxi et trajets', kitGroupTaxiSub: 'Commandez un taxi sans parler coréen et payez par carte.',
      kitGroupFood: 'Traduction et repas', kitGroupFoodSub: 'Traduisez les enseignes, réservez une table et commandez — sans numéro coréen.',
      kitGroupMoney: 'Shopping, argent et voyage', kitGroupMoneySub: 'Carte, espèces, trains et billets réglés avant d’atterrir.',
      kitEmgTitle: 'Numéros d’urgence · toujours à l’écran',
      kitEmg1330: 'Ligne touristique de Corée · 24 h EN/JP/ZH', kitEmg119: 'Pompiers et ambulance', kitEmg112: 'Police',
      kitEmgTip: 'Composez le 1330 depuis n’importe quel téléphone en Corée — 24 h/24 en anglais, japonais et chinois, sans frais supplémentaires. Ils peuvent vous mettre en relation avec le 119 ou la police touristique.',
      kitUnlock: 'Débloquez les 12 guides d’applis avec MalPop Pro',
      kitUnlockSub: 'Aperçu gratuit : numéros d’urgence et rôle de chaque appli. Pro ouvre tous les liens de téléchargement et astuces de configuration.',
      kitLockRow: '🔒 Débloquer cette appli avec MalPop Pro',
      kitProUnlocked: '✓ Pro débloqué — tous les liens et astuces sont ouverts',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Site officiel', kitTmoneyGuide: 'Guide T-money',
      kitFoot: 'Les liens de téléchargement des applis mènent aux sites officiels Google Play, App Store ou de la marque. Contenu et tarifs selon chaque fournisseur.',
      kitKlookBook: 'Réserver sur Klook',
      kitAffiliate: 'Certains liens de voyage (comme Klook) sont des liens d’affiliation — nous pouvons percevoir une petite commission, sans frais supplémentaires pour vous.',
      proNoteKit: 'Kit de survie en Corée : les 12 guides d’applis, liens de téléchargement et astuces sont inclus avec MalPop Pro.',
      proF7t: 'Kit de survie en Corée (bonus Pro)',
      proF7s: '12 applis indispensables en Corée avec liens + astuces · numéros d’urgence toujours visibles'
    },
    de: {
      kitBannerTitle: 'Korea-Überlebenskit', kitBannerBadge: 'Pro-Bonus',
      kitBannerSub: '12 Must-have-Apps · 1330 · 119 · 112 · Warum Google Maps in Korea nicht funktioniert',
      kitBrandSub: 'Überlebenskit', kitKicker: '👑 PRO-BONUS · MUST-HAVE-APPS', kitTitle: 'Korea-Überlebenskit',
      kitSub: '12 Must-have-Apps, 4 Kategorien und die 3 Notrufnummern, die in Korea wirklich funktionieren.',
      kitHookT: 'Warum Google Maps in Korea nicht funktioniert',
      kitHookS: 'Google Maps liefert hier keine Fußgänger- oder Autorouten — Korea gibt seine Kartendaten nicht heraus. Diese Apps schließen die Lücke.',
      kitStats: '12 Apps · 4 Kategorien · 3 Notrufnummern',
      kitCatCount: function (n) { return n + ' Apps'; },
      kitGroupMaps: 'Karten & Nahverkehr', kitGroupMapsSub: 'Google Maps berechnet hier keine Routen — diese drei bringen dich wirklich hin.',
      kitGroupTaxi: 'Taxi & Fahren', kitGroupTaxiSub: 'Taxi rufen, ohne Koreanisch zu sprechen, und mit Karte zahlen.',
      kitGroupFood: 'Übersetzen & Essen', kitGroupFoodSub: 'Schilder übersetzen, Tische buchen, Essen bestellen — ohne koreanische Nummer.',
      kitGroupMoney: 'Shopping, Geld & Reisen', kitGroupMoneySub: 'Karte, Bargeld, Züge und Tickets schon vor der Landung geklärt.',
      kitEmgTitle: 'Notrufnummern · immer auf dem Bildschirm',
      kitEmg1330: 'Korea-Tourismus-Hotline · 24 h EN/JP/ZH', kitEmg119: 'Feuerwehr & Krankenwagen', kitEmg112: 'Polizei',
      kitEmgTip: 'Wähle 1330 von jedem Telefon in Korea — rund um die Uhr auf Englisch, Japanisch und Chinesisch, ohne Zusatzgebühr. Sie verbinden dich mit 119 oder der Touristenpolizei.',
      kitUnlock: 'Alle 12 App-Guides mit MalPop Pro freischalten',
      kitUnlockSub: 'Gratis-Vorschau: Notrufnummern und was jede App kann. Pro öffnet alle Download-Links und Einrichtungstipps.',
      kitLockRow: '🔒 Diese App mit MalPop Pro freischalten',
      kitProUnlocked: '✓ Pro freigeschaltet — alle Links und Tipps sind offen',
      kitPlay: 'Google Play', kitAppStore: 'App Store', kitWeb: 'Website', kitTmoneyGuide: 'T-money-Guide',
      kitFoot: 'App-Download-Links führen zu den offiziellen Google Play-, App Store- oder Marken-Websites. Inhalte und Preise können je nach Anbieter variieren.',
      kitKlookBook: 'Auf Klook buchen',
      kitAffiliate: 'Einige Reise-Links (wie Klook) sind Affiliate-Links — wir erhalten möglicherweise eine kleine Provision, ohne dass für dich zusätzliche Kosten entstehen.',
      proNoteKit: 'Korea-Überlebenskit: alle 12 App-Guides, Download-Links und Einrichtungstipps sind in MalPop Pro enthalten.',
      proF7t: 'Korea-Überlebenskit (Pro-Bonus)',
      proF7s: '12 Must-have-Apps für Korea mit Links + Tipps · Notrufnummern immer sichtbar'
    }
  };
  Object.keys(KIT_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(KIT_I18N[code]).forEach(function (key) { I18N[code][key] = KIT_I18N[code][key]; });
  });

  /* ───────── 🎭 Nunchi · Tone Slider (100 sets · casual 반말 / polite 해요체 / formal 합쇼체) — i18n (10 learner languages) ─────────
     UI labels are localized for all 10 learner languages; the set lines (ko/rom), English meanings and vibe_note_en in
     data-tone-100.js are English learning content and carry lang="en" / translate="no" in the DOM. */
  var TONE_I18N = {
    "en": {"tabTone": "🎭 Tone (100)", "toneHeroKicker": "🎭 NUNCHI · TONE SLIDER", "toneHeroTitle": "One situation, three temperatures", "toneHeroSub": "Slide between casual 반말, polite 해요체 and formal 합쇼체 — same situation, a whole different social temperature.", "toneViewSlider": "🌡️ Slider", "toneViewCompare": "📋 All 3 side by side", "toneCat_greeting": "Greeting", "toneCat_cafe": "Cafe", "toneCat_restaurant": "Restaurant", "toneCat_taxi": "Taxi", "toneCat_shopping": "Shopping", "toneCat_request": "Requests", "toneCat_refusal": "Refusing", "toneCat_apology": "Apology", "toneCat_praise": "Praise", "toneCat_company": "Work", "toneCat_dating": "Dating", "toneLvCasual": "Casual", "toneLvPolite": "Polite", "toneLvFormal": "Formal", "toneLvCasualSub": "friends · same age", "toneLvPoliteSub": "everyday · shops · strangers", "toneLvFormalSub": "work · elders · official", "toneSliderAria": "Tone temperature — casual, polite or formal", "toneVibeTag": "👀 Vibe note", "toneSample": "Sample", "toneCountTpl": "{n} situations", "toneMetaHint": "First 10 situations open to try · 90 more with Pro", "toneMetaPro": "All 100 sets unlocked with Pro", "toneDataNote": "Meanings and vibe notes are shown in English.", "toneProNoteT": "Unlock the other 90 sets with Pro", "toneProNoteS": "The first 10 situations are open to try — 90 more across 10 categories.", "toneLockRow": "🔒 Unlock this set and 89 more with MalPop Pro", "toneEmpty": "No situations match that filter.", "proNoteTone": "Tone Slider: the first 10 situations are a free sample — the other 90 sets unlock with Pro.", "proF8t": "Nunchi · Tone Slider · 100 sets", "proF8s": "First 10 situations to try · unlock the other 90"},
    "ja": {"tabTone": "🎭 トーン (100)", "toneHeroKicker": "🎭 ヌンチ · トーンスライダー", "toneHeroTitle": "ひとつの場面、3つの温度", "toneHeroSub": "반말（タメ口）・해요체（丁寧）・합쇼체（格式）をスライダーで切り替え — 同じ場面でも、話しかけ方の温度がまるで変わります。", "toneViewSlider": "🌡️ スライダー", "toneViewCompare": "📋 3段階を並べて見る", "toneCat_greeting": "あいさつ", "toneCat_cafe": "カフェ", "toneCat_restaurant": "レストラン", "toneCat_taxi": "タクシー", "toneCat_shopping": "買い物", "toneCat_request": "お願い", "toneCat_refusal": "断る", "toneCat_apology": "謝罪", "toneCat_praise": "ほめ言葉", "toneCat_company": "職場", "toneCat_dating": "恋愛", "toneLvCasual": "カジュアル", "toneLvPolite": "ていねい", "toneLvFormal": "フォーマル", "toneLvCasualSub": "友達・同世代", "toneLvPoliteSub": "日常・お店・初対面", "toneLvFormalSub": "職場・目上の人・公式", "toneSliderAria": "話し方の温度 — カジュアル・ていねい・フォーマル", "toneVibeTag": "👀 ニュアンスメモ", "toneSample": "お試し", "toneCountTpl": "{n} 場面", "toneMetaHint": "最初の10場面はお試し · 残り90はProで解放", "toneMetaPro": "Proですべての100セットが解放済み", "toneDataNote": "意味とニュアンスメモは英語で表示されます。", "toneProNoteT": "残り90セットをProで解放", "toneProNoteS": "最初の10場面だけお試しで開放 — 残り90場面は10カテゴリ。", "toneLockRow": "🔒 このセットと残り89セットをMalPop Proで解放", "toneEmpty": "条件に合う場面がありません。", "proNoteTone": "トーンスライダー：最初の10場面は無料お試し — 残り90セットはProで解放されます。", "proF8t": "ヌンチ・トーンスライダー · 100セット", "proF8s": "最初の10場面がお試し · 残り90セットを解放"},
    "zh": {"tabTone": "🎭 語氣 (100)", "toneHeroKicker": "🎭 讀空氣 · 語氣溫度計", "toneHeroTitle": "一個情境，三種溫度", "toneHeroSub": "在 반말（半語）、해요체（敬語）、합쇼체（正式）之間滑動 — 同一句話，社交溫度完全不同。", "toneViewSlider": "🌡️ 滑桿", "toneViewCompare": "📋 三段並列", "toneCat_greeting": "打招呼", "toneCat_cafe": "咖啡廳", "toneCat_restaurant": "餐廳", "toneCat_taxi": "計程車", "toneCat_shopping": "購物", "toneCat_request": "請求", "toneCat_refusal": "拒絕", "toneCat_apology": "道歉", "toneCat_praise": "稱讚", "toneCat_company": "職場", "toneCat_dating": "戀愛", "toneLvCasual": "半語", "toneLvPolite": "禮貌", "toneLvFormal": "正式", "toneLvCasualSub": "朋友 · 同齡", "toneLvPoliteSub": "日常 · 商店 · 陌生人", "toneLvFormalSub": "職場 · 長輩 · 正式場合", "toneSliderAria": "語氣溫度 — 半語、禮貌、正式", "toneVibeTag": "👀 語感筆記", "toneSample": "試看", "toneCountTpl": "{n} 個情境", "toneMetaHint": "前 10 個情境可試看 · 其餘 90 個以 Pro 解鎖", "toneMetaPro": "Pro 已解鎖全部 100 組", "toneDataNote": "意思與語感筆記以英文顯示。", "toneProNoteT": "以 Pro 解鎖其餘 90 組", "toneProNoteS": "前 10 個情境開放試看 — 其餘 90 個橫跨 10 個分類。", "toneLockRow": "🔒 以 MalPop Pro 解鎖此組與其餘 89 組", "toneEmpty": "沒有符合篩選條件的情境。", "proNoteTone": "語氣溫度計：前 10 個情境為免費試看 — 其餘 90 組以 Pro 解鎖。", "proF8t": "讀空氣 · 語氣溫度計 · 100 組", "proF8s": "前 10 個情境可試看 · 解鎖其餘 90 組"},
    "es": {"tabTone": "🎭 Tono (100)", "toneHeroKicker": "🎭 NUNCHI · DESLIZADOR DE TONO", "toneHeroTitle": "Una situación, tres temperaturas", "toneHeroSub": "Desliza entre 반말 informal, 해요체 cortés y 합쇼체 formal: la misma situación, una temperatura social totalmente distinta.", "toneViewSlider": "🌡️ Deslizador", "toneViewCompare": "📋 Los 3 en paralelo", "toneCat_greeting": "Saludo", "toneCat_cafe": "Cafetería", "toneCat_restaurant": "Restaurante", "toneCat_taxi": "Taxi", "toneCat_shopping": "Compras", "toneCat_request": "Peticiones", "toneCat_refusal": "Negarse", "toneCat_apology": "Disculpa", "toneCat_praise": "Elogio", "toneCat_company": "Trabajo", "toneCat_dating": "Citas", "toneLvCasual": "Informal", "toneLvPolite": "Cortés", "toneLvFormal": "Formal", "toneLvCasualSub": "amigos · misma edad", "toneLvPoliteSub": "día a día · tiendas · desconocidos", "toneLvFormalSub": "trabajo · mayores · oficial", "toneSliderAria": "Temperatura del tono — informal, cortés o formal", "toneVibeTag": "👀 Nota de matiz", "toneSample": "Muestra", "toneCountTpl": "{n} situaciones", "toneMetaHint": "Las 10 primeras situaciones son de prueba · 90 más con Pro", "toneMetaPro": "Las 100 situaciones desbloqueadas con Pro", "toneDataNote": "Los significados y las notas de matiz se muestran en inglés.", "toneProNoteT": "Desbloquea las otras 90 situaciones con Pro", "toneProNoteS": "Las 10 primeras situaciones están abiertas para probar — 90 más en 10 categorías.", "toneLockRow": "🔒 Desbloquea esta situación y 89 más con MalPop Pro", "toneEmpty": "Ninguna situación coincide con ese filtro.", "proNoteTone": "Deslizador de tono: las 10 primeras situaciones son una muestra gratuita — las otras 90 se desbloquean con Pro.", "proF8t": "Nunchi · Deslizador de tono · 100 sets", "proF8s": "10 primeras situaciones para probar · desbloquea las otras 90"},
    "id": {"tabTone": "🎭 Nada (100)", "toneHeroKicker": "🎭 NUNCHI · PENGATUR NADA", "toneHeroTitle": "Satu situasi, tiga suhu", "toneHeroSub": "Geser antara 반말 santai, 해요체 sopan, dan 합쇼체 formal — situasi sama, suhu sosialnya beda jauh.", "toneViewSlider": "🌡️ Penggeser", "toneViewCompare": "📋 Tiga-tiganya berdampingan", "toneCat_greeting": "Sapaan", "toneCat_cafe": "Kafe", "toneCat_restaurant": "Restoran", "toneCat_taxi": "Taksi", "toneCat_shopping": "Belanja", "toneCat_request": "Permintaan", "toneCat_refusal": "Menolak", "toneCat_apology": "Permintaan maaf", "toneCat_praise": "Pujian", "toneCat_company": "Kantor", "toneCat_dating": "Pacaran", "toneLvCasual": "Santai", "toneLvPolite": "Sopan", "toneLvFormal": "Formal", "toneLvCasualSub": "teman · sebaya", "toneLvPoliteSub": "sehari-hari · toko · orang asing", "toneLvFormalSub": "kantor · orang tua · resmi", "toneSliderAria": "Suhu nada — santai, sopan, atau formal", "toneVibeTag": "👀 Catatan nuansa", "toneSample": "Contoh", "toneCountTpl": "{n} situasi", "toneMetaHint": "10 situasi pertama bisa dicoba · 90 lagi dengan Pro", "toneMetaPro": "Semua 100 set terbuka dengan Pro", "toneDataNote": "Arti dan catatan nuansa ditampilkan dalam bahasa Inggris.", "toneProNoteT": "Buka 90 set lainnya dengan Pro", "toneProNoteS": "10 situasi pertama terbuka untuk dicoba — 90 lagi di 10 kategori.", "toneLockRow": "🔒 Buka set ini dan 89 lainnya dengan MalPop Pro", "toneEmpty": "Tidak ada situasi yang cocok dengan filter itu.", "proNoteTone": "Pengatur Nada: 10 situasi pertama adalah contoh gratis — 90 set lainnya terbuka dengan Pro.", "proF8t": "Nunchi · Pengatur Nada · 100 set", "proF8s": "10 situasi pertama untuk dicoba · buka 90 lainnya"},
    "vi": {"tabTone": "🎭 Giọng điệu (100)", "toneHeroKicker": "🎭 NUNCHI · THANH TRƯỢT GIỌNG ĐIỆU", "toneHeroTitle": "Một tình huống, ba nhiệt độ", "toneHeroSub": "Kéo giữa 반말 thân mật, 해요체 lịch sự và 합쇼체 trang trọng — cùng một tình huống, nhiệt độ giao tiếp khác hẳn.", "toneViewSlider": "🌡️ Thanh trượt", "toneViewCompare": "📋 Cả 3 cạnh nhau", "toneCat_greeting": "Chào hỏi", "toneCat_cafe": "Quán cà phê", "toneCat_restaurant": "Nhà hàng", "toneCat_taxi": "Taxi", "toneCat_shopping": "Mua sắm", "toneCat_request": "Nhờ vả", "toneCat_refusal": "Từ chối", "toneCat_apology": "Xin lỗi", "toneCat_praise": "Khen ngợi", "toneCat_company": "Công sở", "toneCat_dating": "Hẹn hò", "toneLvCasual": "Thân mật", "toneLvPolite": "Lịch sự", "toneLvFormal": "Trang trọng", "toneLvCasualSub": "bạn bè · cùng tuổi", "toneLvPoliteSub": "hằng ngày · cửa hàng · người lạ", "toneLvFormalSub": "công sở · người lớn tuổi · trang trọng", "toneSliderAria": "Nhiệt độ giọng điệu — thân mật, lịch sự hoặc trang trọng", "toneVibeTag": "👀 Ghi chú sắc thái", "toneSample": "Xem thử", "toneCountTpl": "{n} tình huống", "toneMetaHint": "10 tình huống đầu xem thử · 90 tình huống còn lại với Pro", "toneMetaPro": "Đã mở khóa toàn bộ 100 bộ với Pro", "toneDataNote": "Nghĩa và ghi chú sắc thái được hiển thị bằng tiếng Anh.", "toneProNoteT": "Mở khóa 90 bộ còn lại với Pro", "toneProNoteS": "10 tình huống đầu đang mở để xem thử — 90 tình huống nữa thuộc 10 danh mục.", "toneLockRow": "🔒 Mở khóa bộ này và 89 bộ nữa với MalPop Pro", "toneEmpty": "Không có tình huống nào khớp bộ lọc.", "proNoteTone": "Thanh trượt giọng điệu: 10 tình huống đầu là mẫu miễn phí — 90 bộ còn lại mở khóa với Pro.", "proF8t": "Nunchi · Thanh trượt giọng điệu · 100 bộ", "proF8s": "10 tình huống đầu xem thử · mở khóa 90 bộ còn lại"},
    "th": {"tabTone": "🎭 โทนเสียง (100)", "toneHeroKicker": "🎭 นุนชิ · สไลเดอร์โทนเสียง", "toneHeroTitle": "หนึ่งสถานการณ์ สามระดับความสุภาพ", "toneHeroSub": "เลื่อนระหว่าง 반말 สนิทสนม, 해요체 สุภาพ และ 합쇼체 เป็นทางการ — สถานการณ์เดียวกัน แต่อุณหภูมิทางสังคมต่างกันคนละเรื่อง", "toneViewSlider": "🌡️ สไลเดอร์", "toneViewCompare": "📋 ทั้ง 3 แบบเทียบกัน", "toneCat_greeting": "ทักทาย", "toneCat_cafe": "คาเฟ่", "toneCat_restaurant": "ร้านอาหาร", "toneCat_taxi": "แท็กซี่", "toneCat_shopping": "ช้อปปิ้ง", "toneCat_request": "ขอร้อง", "toneCat_refusal": "ปฏิเสธ", "toneCat_apology": "ขอโทษ", "toneCat_praise": "คำชม", "toneCat_company": "ที่ทำงาน", "toneCat_dating": "เดต", "toneLvCasual": "กันเอง", "toneLvPolite": "สุภาพ", "toneLvFormal": "เป็นทางการ", "toneLvCasualSub": "เพื่อน · รุ่นเดียวกัน", "toneLvPoliteSub": "ทั่วไป · ร้านค้า · คนแปลกหน้า", "toneLvFormalSub": "ที่ทำงาน · ผู้ใหญ่ · ทางการ", "toneSliderAria": "อุณหภูมิของน้ำเสียง — กันเอง สุภาพ หรือเป็นทางการ", "toneVibeTag": "👀 โน้ตน้ำเสียง", "toneSample": "ตัวอย่าง", "toneCountTpl": "{n} สถานการณ์", "toneMetaHint": "10 สถานการณ์แรกทดลองได้ · อีก 90 ปลดล็อกด้วย Pro", "toneMetaPro": "ปลดล็อกครบทั้ง 100 ชุดด้วย Pro", "toneDataNote": "ความหมายและโน้ตน้ำเสียงแสดงเป็นภาษาอังกฤษ", "toneProNoteT": "ปลดล็อกอีก 90 ชุดด้วย Pro", "toneProNoteS": "10 สถานการณ์แรกเปิดให้ทดลอง — อีก 90 อยู่ใน 10 หมวด", "toneLockRow": "🔒 ปลดล็อกชุดนี้และอีก 89 ชุดด้วย MalPop Pro", "toneEmpty": "ไม่มีสถานการณ์ที่ตรงกับตัวกรองนี้", "proNoteTone": "สไลเดอร์โทนเสียง: 10 สถานการณ์แรกเป็นตัวอย่างฟรี — อีก 90 ชุดปลดล็อกด้วย Pro", "proF8t": "นุนชิ · สไลเดอร์โทนเสียง · 100 ชุด", "proF8s": "10 สถานการณ์แรกทดลองได้ · ปลดล็อกอีก 90 ชุด"},
    "pt": {"tabTone": "🎭 Tom (100)", "toneHeroKicker": "🎭 NUNCHI · DESLIZADOR DE TOM", "toneHeroTitle": "Uma situação, três temperaturas", "toneHeroSub": "Deslize entre 반말 informal, 해요체 cortês e 합쇼체 formal — a mesma situação, uma temperatura social totalmente diferente.", "toneViewSlider": "🌡️ Deslizador", "toneViewCompare": "📋 Os 3 lado a lado", "toneCat_greeting": "Cumprimento", "toneCat_cafe": "Café", "toneCat_restaurant": "Restaurante", "toneCat_taxi": "Táxi", "toneCat_shopping": "Compras", "toneCat_request": "Pedidos", "toneCat_refusal": "Recusar", "toneCat_apology": "Desculpa", "toneCat_praise": "Elogio", "toneCat_company": "Trabalho", "toneCat_dating": "Namoro", "toneLvCasual": "Informal", "toneLvPolite": "Cortês", "toneLvFormal": "Formal", "toneLvCasualSub": "amigos · mesma idade", "toneLvPoliteSub": "dia a dia · lojas · desconhecidos", "toneLvFormalSub": "trabalho · mais velhos · oficial", "toneSliderAria": "Temperatura do tom — informal, cortês ou formal", "toneVibeTag": "👀 Nota de nuance", "toneSample": "Amostra", "toneCountTpl": "{n} situações", "toneMetaHint": "As 10 primeiras situações são de amostra · 90 mais com Pro", "toneMetaPro": "Todas as 100 situações liberadas com Pro", "toneDataNote": "Os significados e notas de nuance são exibidos em inglês.", "toneProNoteT": "Desbloqueie as outras 90 situações com Pro", "toneProNoteS": "As 10 primeiras situações estão abertas para testar — 90 mais em 10 categorias.", "toneLockRow": "🔒 Desbloqueie esta situação e mais 89 com MalPop Pro", "toneEmpty": "Nenhuma situação corresponde a esse filtro.", "proNoteTone": "Deslizador de tom: as 10 primeiras situações são uma amostra gratuita — as outras 90 são liberadas com Pro.", "proF8t": "Nunchi · Deslizador de tom · 100 conjuntos", "proF8s": "10 primeiras situações para testar · libere as outras 90"},
    "fr": {"tabTone": "🎭 Ton (100)", "toneHeroKicker": "🎭 NUNCHI · CURSEUR DE TON", "toneHeroTitle": "Une situation, trois températures", "toneHeroSub": "Glissez entre 반말 familier, 해요체 poli et 합쇼체 formel — même situation, température sociale complètement différente.", "toneViewSlider": "🌡️ Curseur", "toneViewCompare": "📋 Les 3 côte à côte", "toneCat_greeting": "Salutations", "toneCat_cafe": "Café", "toneCat_restaurant": "Restaurant", "toneCat_taxi": "Taxi", "toneCat_shopping": "Achats", "toneCat_request": "Demandes", "toneCat_refusal": "Refuser", "toneCat_apology": "Excuses", "toneCat_praise": "Compliments", "toneCat_company": "Travail", "toneCat_dating": "Rencontres", "toneLvCasual": "Familier", "toneLvPolite": "Poli", "toneLvFormal": "Formel", "toneLvCasualSub": "amis · même âge", "toneLvPoliteSub": "quotidien · commerces · inconnus", "toneLvFormalSub": "travail · aînés · officiel", "toneSliderAria": "Température du ton — familier, poli ou formel", "toneVibeTag": "👀 Note de nuance", "toneSample": "Aperçu", "toneCountTpl": "{n} situations", "toneMetaHint": "Les 10 premières situations sont à essayer · 90 de plus avec Pro", "toneMetaPro": "Les 100 situations débloquées avec Pro", "toneDataNote": "Les sens et notes de nuance sont affichés en anglais.", "toneProNoteT": "Débloquez les 90 autres situations avec Pro", "toneProNoteS": "Les 10 premières situations sont ouvertes à l'essai — 90 de plus dans 10 catégories.", "toneLockRow": "🔒 Débloquez cette situation et 89 autres avec MalPop Pro", "toneEmpty": "Aucune situation ne correspond à ce filtre.", "proNoteTone": "Curseur de ton : les 10 premières situations sont un aperçu gratuit — les 90 autres se débloquent avec Pro.", "proF8t": "Nunchi · Curseur de ton · 100 séries", "proF8s": "10 premières situations à essayer · débloquez les 90 autres"},
    "de": {"tabTone": "🎭 Ton (100)", "toneHeroKicker": "🎭 NUNCHI · TON-SLIDER", "toneHeroTitle": "Eine Situation, drei Temperaturen", "toneHeroSub": "Schiebe zwischen 반말 locker, 해요체 höflich und 합쇼체 formell — dieselbe Situation, ganz andere soziale Temperatur.", "toneViewSlider": "🌡️ Regler", "toneViewCompare": "📋 Alle 3 nebeneinander", "toneCat_greeting": "Begrüßung", "toneCat_cafe": "Café", "toneCat_restaurant": "Restaurant", "toneCat_taxi": "Taxi", "toneCat_shopping": "Einkaufen", "toneCat_request": "Bitten", "toneCat_refusal": "Ablehnen", "toneCat_apology": "Entschuldigung", "toneCat_praise": "Lob", "toneCat_company": "Arbeit", "toneCat_dating": "Dating", "toneLvCasual": "Locker", "toneLvPolite": "Höflich", "toneLvFormal": "Formell", "toneLvCasualSub": "Freunde · gleiches Alter", "toneLvPoliteSub": "Alltag · Läden · Fremde", "toneLvFormalSub": "Arbeit · Ältere · offiziell", "toneSliderAria": "Ton-Temperatur — locker, höflich oder formell", "toneVibeTag": "👀 Nuancen-Notiz", "toneSample": "Probe", "toneCountTpl": "{n} Situationen", "toneMetaHint": "Die ersten 10 Situationen sind zum Ausprobieren · 90 weitere mit Pro", "toneMetaPro": "Alle 100 Sätze mit Pro freigeschaltet", "toneDataNote": "Bedeutungen und Nuancen-Notizen werden auf Englisch angezeigt.", "toneProNoteT": "Die anderen 90 Sätze mit Pro freischalten", "toneProNoteS": "Die ersten 10 Situationen sind offen zum Ausprobieren — 90 weitere in 10 Kategorien.", "toneLockRow": "🔒 Diesen Satz und 89 weitere mit MalPop Pro freischalten", "toneEmpty": "Keine Situation passt zu diesem Filter.", "proNoteTone": "Ton-Slider: Die ersten 10 Situationen sind eine kostenlose Probe — die anderen 90 Sätze werden mit Pro freigeschaltet.", "proF8t": "Nunchi · Ton-Slider · 100 Sätze", "proF8s": "Die ersten 10 Situationen zum Ausprobieren · die anderen 90 freischalten"}
  };
  Object.keys(TONE_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(TONE_I18N[code]).forEach(function (key) { I18N[code][key] = TONE_I18N[code][key]; });
  });

  /* ───────── 🗺️ Korea Top 30 Must-See Places — i18n (10 learner languages) ─────────
     UI labels are localized for all 10 learner languages; place names, taglines, best_time_en, transit_* and
     local_tip_en in data-places-20.js carry lang="ko"/lang="en" + translate="no" in the DOM. */
  var PLACES_I18N = {
    "en": {"tabPlaces": "🗺️ Places (30)", "placesHeroKicker": "🗺️ KOREA TOP 30 · MUST-SEE PLACES", "placesHeroTitle": "Korea's Top 30 must-see places", "placesHeroSub": "30 places across Seoul, Busan, Jeju, Gyeongju and day trips — with the exact Korean to tell a taxi driver, the best time to go and a local tip.", "placesHeroStats": "30 places · 5 regions · 4 free samples", "placesCountTpl": "{n} places", "placesMetaHint": "4 places open to try · 26 more with Pro", "placesMetaPro": "All 30 places unlocked with Pro", "placesDataNote": "Place names, tips and taxi phrases are shown in English.", "placesProNoteT": "Unlock the other 26 places with Pro", "placesProNoteS": "4 must-see places are open to try — 26 more across Busan, Jeju, Gyeongju and day trips.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Unlock with MalPop Pro", "placesLockAria": "Unlock this place and 25 more with MalPop Pro", "placesBestTag": "🗓️ Best time", "placesTransitTag": "🚕 Say this to the driver", "placesTipTag": "💡 Local tip", "placesNaver": "📍 Naver Map", "placesEmpty": "No places match that filter.", "proNotePlaces": "Korea Top 30 Places: 4 places are a free sample — the other 26 unlock with Pro.", "placesRegion_seoul": "Seoul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Day Trips"},
    "ja": {"tabPlaces": "🗺️ 名所 (30)", "placesHeroKicker": "🗺️ 韓国 TOP 30 · 必見スポット", "placesHeroTitle": "韓国 必見トップ30スポット", "placesHeroSub": "ソウル・釜山・済州・慶州・日帰り旅行の30スポット — タクシー運転手にそのまま伝わる韓国語、おすすめの時間、ローカルのコツ付き。", "placesHeroStats": "30スポット · 5地域 · 4つ無料お試し", "placesCountTpl": "{n} スポット", "placesMetaHint": "4スポットお試し可 · 残り26はProで解放", "placesMetaPro": "Proですべての30スポットが解放済み", "placesDataNote": "スポット名・コツ・タクシー表現は英語で表示されます。", "placesProNoteT": "残り26スポットをProで解放", "placesProNoteS": "必見4スポットがお試し開放 — 残り26は釜山・済州・慶州・日帰り。", "placesSample": "SAMPLE", "placesUnlock": "🔒 MalPop Proで解放", "placesLockAria": "このスポットと残り25をMalPop Proで解放", "placesBestTag": "🗓️ おすすめ時間", "placesTransitTag": "🚕 運転手さんにこの一言", "placesTipTag": "💡 ローカルのコツ", "placesNaver": "📍 Naver Map", "placesEmpty": "条件に合うスポットがありません。", "proNotePlaces": "韓国名所トップ30：4スポットは無料お試し — 残り26はProで解放されます。", "placesRegion_seoul": "ソウル", "placesRegion_busan": "釜山", "placesRegion_jeju": "済州", "placesRegion_gyeongju": "慶州", "placesRegion_daytrip": "日帰り旅行"},
    "zh": {"tabPlaces": "🗺️ 景點 (30)", "placesHeroKicker": "🗺️ 韓國 TOP 30 · 必訪景點", "placesHeroTitle": "韓國必訪景點 Top 30", "placesHeroSub": "首爾、釜山、濟州、慶州與一日遊的 30 個景點 — 附上可直接跟計程車司機說的韓語、最佳時間與在地訣竅。", "placesHeroStats": "30 個景點 · 5 個地區 · 4 個免費試看", "placesCountTpl": "{n} 個景點", "placesMetaHint": "4 個景點可試看 · 其餘 26 個以 Pro 解鎖", "placesMetaPro": "Pro 已解鎖全部 30 個景點", "placesDataNote": "景點名稱、訣竅與計程車句子以英文顯示。", "placesProNoteT": "以 Pro 解鎖其餘 26 個景點", "placesProNoteS": "4 個必訪景點開放試看 — 其餘 26 個在釜山、濟州、慶州與一日遊。", "placesSample": "SAMPLE", "placesUnlock": "🔒 以 MalPop Pro 解鎖", "placesLockAria": "以 MalPop Pro 解鎖這個景點與其餘 25 個", "placesBestTag": "🗓️ 最佳時間", "placesTransitTag": "🚕 對司機說這句", "placesTipTag": "💡 在地訣竅", "placesNaver": "📍 Naver Map", "placesEmpty": "沒有符合篩選條件的景點。", "proNotePlaces": "韓國景點 Top 30：4 個景點為免費試看 — 其餘 26 個以 Pro 解鎖。", "placesRegion_seoul": "首爾", "placesRegion_busan": "釜山", "placesRegion_jeju": "濟州", "placesRegion_gyeongju": "慶州", "placesRegion_daytrip": "一日遊"},
    "es": {"tabPlaces": "🗺️ Lugares (30)", "placesHeroKicker": "🗺️ COREA TOP 30 · LUGARES IMPRESCINDIBLES", "placesHeroTitle": "Los 30 lugares imprescindibles de Corea", "placesHeroSub": "30 lugares en Seúl, Busan, Jeju, Gyeongju y excursiones — con el coreano exacto para decirle al taxista, la mejor hora y un consejo local.", "placesHeroStats": "30 lugares · 5 regiones · 4 muestras gratis", "placesCountTpl": "{n} lugares", "placesMetaHint": "4 lugares de prueba · 26 más con Pro", "placesMetaPro": "Los 30 lugares desbloqueados con Pro", "placesDataNote": "Los nombres, consejos y frases de taxi se muestran en inglés.", "placesProNoteT": "Desbloquea los otros 26 lugares con Pro", "placesProNoteS": "4 lugares imprescindibles están abiertos para probar — 26 más en Busan, Jeju, Gyeongju y excursiones.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Desbloquea con MalPop Pro", "placesLockAria": "Desbloquea este lugar y 25 más con MalPop Pro", "placesBestTag": "🗓️ Mejor momento", "placesTransitTag": "🚕 Dile esto al conductor", "placesTipTag": "💡 Consejo local", "placesNaver": "📍 Naver Map", "placesEmpty": "Ningún lugar coincide con ese filtro.", "proNotePlaces": "Top 30 lugares de Corea: 4 lugares son una muestra gratuita — los otros 26 se desbloquean con Pro.", "placesRegion_seoul": "Seúl", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Excursiones de un día"},
    "id": {"tabPlaces": "🗺️ Tempat (30)", "placesHeroKicker": "🗺️ KOREA TOP 30 · TEMPAT WAJIB KUNJUNGI", "placesHeroTitle": "30 tempat wajib dikunjungi di Korea", "placesHeroSub": "30 tempat di Seoul, Busan, Jeju, Gyeongju, dan perjalanan sehari — lengkap dengan bahasa Korea untuk sopir taksi, waktu terbaik, dan tips lokal.", "placesHeroStats": "30 tempat · 5 wilayah · 4 contoh gratis", "placesCountTpl": "{n} tempat", "placesMetaHint": "4 tempat bisa dicoba · 26 lagi dengan Pro", "placesMetaPro": "Semua 30 tempat terbuka dengan Pro", "placesDataNote": "Nama tempat, tips, dan kalimat taksi ditampilkan dalam bahasa Inggris.", "placesProNoteT": "Buka 26 tempat lainnya dengan Pro", "placesProNoteS": "4 tempat wajib terbuka untuk dicoba — 26 lagi di Busan, Jeju, Gyeongju, dan perjalanan sehari.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Buka dengan MalPop Pro", "placesLockAria": "Buka tempat ini dan 25 lainnya dengan MalPop Pro", "placesBestTag": "🗓️ Waktu terbaik", "placesTransitTag": "🚕 Katakan ini ke sopir", "placesTipTag": "💡 Tips lokal", "placesNaver": "📍 Naver Map", "placesEmpty": "Tidak ada tempat yang cocok dengan filter itu.", "proNotePlaces": "Top 30 Tempat Korea: 4 tempat adalah contoh gratis — 26 lainnya terbuka dengan Pro.", "placesRegion_seoul": "Seoul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Perjalanan Sehari"},
    "vi": {"tabPlaces": "🗺️ Địa điểm (30)", "placesHeroKicker": "🗺️ HÀN QUỐC TOP 30 · ĐỊA ĐIỂM PHẢI GHÉ", "placesHeroTitle": "30 địa điểm phải ghé ở Hàn Quốc", "placesHeroSub": "30 địa điểm ở Seoul, Busan, Jeju, Gyeongju và tour trong ngày — kèm câu tiếng Hàn nói với tài xế taxi, thời điểm đẹp nhất và mẹo bản địa.", "placesHeroStats": "30 địa điểm · 5 vùng · 4 mẫu miễn phí", "placesCountTpl": "{n} địa điểm", "placesMetaHint": "4 địa điểm xem thử · 26 địa điểm còn lại với Pro", "placesMetaPro": "Đã mở khóa cả 30 địa điểm với Pro", "placesDataNote": "Tên địa điểm, mẹo và câu taxi được hiển thị bằng tiếng Anh.", "placesProNoteT": "Mở khóa 26 địa điểm còn lại với Pro", "placesProNoteS": "4 địa điểm phải ghé đang mở để xem thử — 26 địa điểm nữa ở Busan, Jeju, Gyeongju và tour trong ngày.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Mở khóa với MalPop Pro", "placesLockAria": "Mở khóa địa điểm này và 25 địa điểm nữa với MalPop Pro", "placesBestTag": "🗓️ Thời điểm đẹp nhất", "placesTransitTag": "🚕 Nói câu này với tài xế", "placesTipTag": "💡 Mẹo bản địa", "placesNaver": "📍 Naver Map", "placesEmpty": "Không có địa điểm nào khớp bộ lọc.", "proNotePlaces": "Top 30 địa điểm Hàn Quốc: 4 địa điểm là mẫu miễn phí — 26 địa điểm còn lại mở khóa với Pro.", "placesRegion_seoul": "Seoul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Tour trong ngày"},
    "th": {"tabPlaces": "🗺️ สถานที่ (30)", "placesHeroKicker": "🗺️ เกาหลี TOP 30 · สถานที่ห้ามพลาด", "placesHeroTitle": "30 สถานที่ห้ามพลาดในเกาหลี", "placesHeroSub": "30 สถานที่ในโซล ปูซาน เชจู คย็องจู และเที่ยววันเดียว — พร้อมประโยคเกาหลีบอกคนขับแท็กซี่ เวลาที่ดีที่สุด และทิปจากคนท้องถิ่น", "placesHeroStats": "30 สถานที่ · 5 ภูมิภาค · 4 ตัวอย่างฟรี", "placesCountTpl": "{n} สถานที่", "placesMetaHint": "4 สถานที่ทดลองได้ · อีก 26 ปลดล็อกด้วย Pro", "placesMetaPro": "ปลดล็อกครบทั้ง 30 สถานที่ด้วย Pro", "placesDataNote": "ชื่อสถานที่ ทิป และประโยคแท็กซี่แสดงเป็นภาษาอังกฤษ", "placesProNoteT": "ปลดล็อกอีก 26 สถานที่ด้วย Pro", "placesProNoteS": "4 สถานที่ห้ามพลาดเปิดให้ทดลอง — อีก 26 แห่งอยู่ในปูซาน เชจู คย็องจู และเที่ยววันเดียว", "placesSample": "SAMPLE", "placesUnlock": "🔒 ปลดล็อกด้วย MalPop Pro", "placesLockAria": "ปลดล็อกสถานที่นี้และอีก 25 แห่งด้วย MalPop Pro", "placesBestTag": "🗓️ เวลาที่ดีที่สุด", "placesTransitTag": "🚕 พูดประโยคนี้กับคนขับ", "placesTipTag": "💡 ทิปจากคนท้องถิ่น", "placesNaver": "📍 Naver Map", "placesEmpty": "ไม่มีสถานที่ที่ตรงกับตัวกรองนี้", "proNotePlaces": "30 สถานที่ห้ามพลาดในเกาหลี: 4 แห่งเป็นตัวอย่างฟรี — อีก 26 แห่งปลดล็อกด้วย Pro", "placesRegion_seoul": "โซล", "placesRegion_busan": "ปูซาน", "placesRegion_jeju": "เชจู", "placesRegion_gyeongju": "คย็องจู", "placesRegion_daytrip": "เที่ยววันเดียว"},
    "pt": {"tabPlaces": "🗺️ Lugares (30)", "placesHeroKicker": "🗺️ COREIA TOP 30 · LUGARES IMPERDÍVEIS", "placesHeroTitle": "Os 30 lugares imperdíveis da Coreia", "placesHeroSub": "30 lugares em Seul, Busan, Jeju, Gyeongju e bate-voltas — com o coreano exato para dizer ao taxista, o melhor horário e uma dica local.", "placesHeroStats": "30 lugares · 5 regiões · 4 amostras grátis", "placesCountTpl": "{n} lugares", "placesMetaHint": "4 lugares abertos para testar · 26 mais com Pro", "placesMetaPro": "Todos os 30 lugares liberados com Pro", "placesDataNote": "Os nomes, dicas e frases de táxi são exibidos em inglês.", "placesProNoteT": "Desbloqueie os outros 26 lugares com Pro", "placesProNoteS": "4 lugares imperdíveis estão abertos para testar — 26 mais em Busan, Jeju, Gyeongju e bate-voltas.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Desbloqueie com MalPop Pro", "placesLockAria": "Desbloqueie este lugar e mais 25 com MalPop Pro", "placesBestTag": "🗓️ Melhor época", "placesTransitTag": "🚕 Diga isto ao motorista", "placesTipTag": "💡 Dica local", "placesNaver": "📍 Naver Map", "placesEmpty": "Nenhum lugar corresponde a esse filtro.", "proNotePlaces": "Top 30 lugares da Coreia: 4 lugares são uma amostra grátis — os outros 26 são liberados com Pro.", "placesRegion_seoul": "Seul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Bate-voltas"},
    "fr": {"tabPlaces": "🗺️ Lieux (30)", "placesHeroKicker": "🗺️ CORÉE TOP 30 · LIEUX INCONTOURNABLES", "placesHeroTitle": "Les 30 lieux incontournables de Corée", "placesHeroSub": "30 lieux à Séoul, Busan, Jeju, Gyeongju et en excursion à la journée — avec la phrase coréenne exacte pour le taxi, le meilleur moment et une astuce locale.", "placesHeroStats": "30 lieux · 5 régions · 4 aperçus gratuits", "placesCountTpl": "{n} lieux", "placesMetaHint": "4 lieux à essayer · 26 de plus avec Pro", "placesMetaPro": "Les 30 lieux débloqués avec Pro", "placesDataNote": "Les noms, astuces et phrases de taxi sont affichés en anglais.", "placesProNoteT": "Débloquez les 26 autres lieux avec Pro", "placesProNoteS": "4 lieux incontournables sont ouverts à l'essai — 26 de plus à Busan, Jeju, Gyeongju et en excursion.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Débloquez avec MalPop Pro", "placesLockAria": "Débloquez ce lieu et 25 autres avec MalPop Pro", "placesBestTag": "🗓️ Meilleur moment", "placesTransitTag": "🚕 Dites ceci au chauffeur", "placesTipTag": "💡 Astuce locale", "placesNaver": "📍 Naver Map", "placesEmpty": "Aucun lieu ne correspond à ce filtre.", "proNotePlaces": "Top 30 des lieux de Corée : 4 lieux sont un aperçu gratuit — les 26 autres se débloquent avec Pro.", "placesRegion_seoul": "Séoul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Excursions à la journée"},
    "de": {"tabPlaces": "🗺️ Orte (30)", "placesHeroKicker": "🗺️ KOREA TOP 30 · SEHENSWÜRDIGKEITEN", "placesHeroTitle": "Koreas Top 30 Sehenswürdigkeiten", "placesHeroSub": "30 Orte in Seoul, Busan, Jeju, Gyeongju und Tagesausflügen — mit dem genauen Koreanisch für den Taxifahrer, der besten Zeit und einem lokalen Tipp.", "placesHeroStats": "30 Orte · 5 Regionen · 4 kostenlose Proben", "placesCountTpl": "{n} Orte", "placesMetaHint": "4 Orte zum Ausprobieren · 26 weitere mit Pro", "placesMetaPro": "Alle 30 Orte mit Pro freigeschaltet", "placesDataNote": "Ortsnamen, Tipps und Taxisätze werden auf Englisch angezeigt.", "placesProNoteT": "Die anderen 26 Orte mit Pro freischalten", "placesProNoteS": "4 Sehenswürdigkeiten sind offen zum Ausprobieren — 26 weitere in Busan, Jeju, Gyeongju und Tagesausflügen.", "placesSample": "SAMPLE", "placesUnlock": "🔒 Mit MalPop Pro freischalten", "placesLockAria": "Diesen Ort und 25 weitere mit MalPop Pro freischalten", "placesBestTag": "🗓️ Beste Zeit", "placesTransitTag": "🚕 Sag das zum Fahrer", "placesTipTag": "💡 Lokaler Tipp", "placesNaver": "📍 Naver Map", "placesEmpty": "Keine Orte passen zu diesem Filter.", "proNotePlaces": "Korea Top 30 Orte: 4 Orte sind eine kostenlose Probe — die anderen 26 werden mit Pro freigeschaltet.", "placesRegion_seoul": "Seoul", "placesRegion_busan": "Busan", "placesRegion_jeju": "Jeju", "placesRegion_gyeongju": "Gyeongju", "placesRegion_daytrip": "Tagesausflüge"}
  };
  Object.keys(PLACES_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(PLACES_I18N[code]).forEach(function (key) { I18N[code][key] = PLACES_I18N[code][key]; });
  });

  /* ───────── 🍜 K-Food 20 — i18n (10 learner languages) ─────────
     UI labels are localized for all 10 learner languages; dish names, taglines, order_*, local_tip_en and
     price_range_en in data-kfood-20.js carry lang="ko"/lang="en" + translate="no" in the DOM. */
  var KFOOD_I18N = {
    "en": {"tabKfood": "🍜 K-Food (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · MUST-EAT KOREAN DISHES", "kfoodHeroTitle": "30 Korean dishes you must eat — and how to order them", "kfoodHeroSub": "From sizzling samgyeopsal to bingsu — the exact Korean to order each dish, how spicy it is, what it costs and a local tip.", "kfoodHeroStats": "30 dishes · 7 categories · 4 SAMPLE dishes", "kfoodCountTpl": "{n} dishes", "kfoodMetaHint": "4 dishes open to try · 26 more with Pro", "kfoodMetaPro": "All 30 dishes unlocked with Pro", "kfoodDataNote": "Dish names, tips and order phrases are shown in English.", "kfoodProNoteT": "Unlock the other 26 dishes with Pro", "kfoodProNoteS": "4 must-eat dishes are open to try — 26 more across BBQ, soup, street food, noodles and dessert.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Unlock with MalPop Pro", "kfoodLockAria": "Unlock this dish and 25 more with MalPop Pro", "kfoodOrderTag": "🗣️ How to order", "kfoodTipTag": "💡 Local tip", "kfoodSpiceTag": "Spice", "kfoodAllergyTag": "⚠️ Allergens", "kfoodEmpty": "No dishes match that filter.", "proNoteKfood": "K-Food 30: 4 dishes are a free sample — the other 26 unlock with Pro.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Soup", "kfoodCat_street": "Street", "kfoodCat_rice": "Rice", "kfoodCat_noodle": "Noodle", "kfoodCat_meat": "Meat", "kfoodCat_dessert": "Dessert"},
    "ja": {"tabKfood": "🍜 Kフード (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · 食べるべき韓国グルメ", "kfoodHeroTitle": "韓国で必ず食べたい30の料理 — 注文の仕方付き", "kfoodHeroSub": "サムギョプサルからピンスまで — 料理ごとにそのまま伝わる韓国語の注文フレーズ、辛さ、値段、ローカルのコツ付き。", "kfoodHeroStats": "30料理 · 7カテゴリ · 4つはお試し", "kfoodCountTpl": "{n} 料理", "kfoodMetaHint": "4料理お試し可 · 残り26はProで解放", "kfoodMetaPro": "Proですべての30料理が解放済み", "kfoodDataNote": "料理名・コツ・注文フレーズは英語で表示されます。", "kfoodProNoteT": "残り26料理をProで解放", "kfoodProNoteS": "必食4料理がお試し開放 — 残り26はBBQ・スープ・屋台・麺・デザート。", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 MalPop Proで解放", "kfoodLockAria": "この料理と残り25をMalPop Proで解放", "kfoodOrderTag": "🗣️ 注文の仕方", "kfoodTipTag": "💡 ローカルのコツ", "kfoodSpiceTag": "辛さ", "kfoodAllergyTag": "⚠️ アレルギー", "kfoodEmpty": "条件に合う料理がありません。", "proNoteKfood": "K-Food 30：4料理は無料お試し — 残り26はProで解放されます。", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "スープ", "kfoodCat_street": "屋台", "kfoodCat_rice": "ごはん", "kfoodCat_noodle": "麺", "kfoodCat_meat": "肉", "kfoodCat_dessert": "デザート"},
    "zh": {"tabKfood": "🍜 韓食 (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · 必吃韓國美食", "kfoodHeroTitle": "30 道必吃韓國料理 — 附點餐說法", "kfoodHeroSub": "從五花肉到刨冰 — 每道料理都有可直接說出口的韓語點餐句、辣度、價格與在地訣竅。", "kfoodHeroStats": "30 道料理 · 7 個分類 · 4 道免費試看", "kfoodCountTpl": "{n} 道料理", "kfoodMetaHint": "4 道料理可試看 · 其餘 26 道以 Pro 解鎖", "kfoodMetaPro": "Pro 已解鎖全部 30 道料理", "kfoodDataNote": "料理名稱、訣竅與點餐句子以英文顯示。", "kfoodProNoteT": "以 Pro 解鎖其餘 26 道料理", "kfoodProNoteS": "4 道必吃料理開放試看 — 其餘 26 道在燒烤、湯品、街頭小吃、麵食與甜點。", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 以 MalPop Pro 解鎖", "kfoodLockAria": "以 MalPop Pro 解鎖這道料理與其餘 25 道", "kfoodOrderTag": "🗣️ 怎麼點餐", "kfoodTipTag": "💡 在地訣竅", "kfoodSpiceTag": "辣度", "kfoodAllergyTag": "⚠️ 過敏原", "kfoodEmpty": "沒有符合篩選條件的料理。", "proNoteKfood": "K-Food 30：4 道料理為免費試看 — 其餘 26 道以 Pro 解鎖。", "kfoodCat_bbq": "燒烤", "kfoodCat_soup": "湯品", "kfoodCat_street": "街頭小吃", "kfoodCat_rice": "飯食", "kfoodCat_noodle": "麵食", "kfoodCat_meat": "肉類", "kfoodCat_dessert": "甜點"},
    "es": {"tabKfood": "🍜 Comida K (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · PLATOS COREANOS IMPRESCINDIBLES", "kfoodHeroTitle": "30 platos coreanos que debes probar — y cómo pedirlos", "kfoodHeroSub": "Del samgyeopsal al bingsu: el coreano exacto para pedir cada plato, cuánto pica, cuánto cuesta y un consejo local.", "kfoodHeroStats": "30 platos · 7 categorías · 4 platos de muestra", "kfoodCountTpl": "{n} platos", "kfoodMetaHint": "4 platos de prueba · 26 más con Pro", "kfoodMetaPro": "Los 30 platos desbloqueados con Pro", "kfoodDataNote": "Los nombres, consejos y frases para pedir se muestran en inglés.", "kfoodProNoteT": "Desbloquea los otros 26 platos con Pro", "kfoodProNoteS": "4 platos imprescindibles están abiertos para probar — 26 más de BBQ, sopas, comida callejera, fideos y postres.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Desbloquea con MalPop Pro", "kfoodLockAria": "Desbloquea este plato y 25 más con MalPop Pro", "kfoodOrderTag": "🗣️ Cómo pedir", "kfoodTipTag": "💡 Consejo local", "kfoodSpiceTag": "Picante", "kfoodAllergyTag": "⚠️ Alérgenos", "kfoodEmpty": "Ningún plato coincide con ese filtro.", "proNoteKfood": "K-Food 30: 4 platos son una muestra gratuita — los otros 26 se desbloquean con Pro.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Sopas", "kfoodCat_street": "Callejera", "kfoodCat_rice": "Arroz", "kfoodCat_noodle": "Fideos", "kfoodCat_meat": "Carne", "kfoodCat_dessert": "Postre"},
    "id": {"tabKfood": "🍜 Kuliner K (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · MAKANAN KOREA WAJIB COBA", "kfoodHeroTitle": "30 hidangan Korea yang wajib dicoba — dan cara memesannya", "kfoodHeroSub": "Dari samgyeopsal hingga bingsu — bahasa Korea untuk memesan tiap hidangan, level pedas, harga, dan tips lokal.", "kfoodHeroStats": "30 hidangan · 7 kategori · 4 contoh gratis", "kfoodCountTpl": "{n} hidangan", "kfoodMetaHint": "4 hidangan bisa dicoba · 26 lagi dengan Pro", "kfoodMetaPro": "Semua 30 hidangan terbuka dengan Pro", "kfoodDataNote": "Nama hidangan, tips, dan kalimat pemesanan ditampilkan dalam bahasa Inggris.", "kfoodProNoteT": "Buka 26 hidangan lainnya dengan Pro", "kfoodProNoteS": "4 hidangan wajib terbuka untuk dicoba — 26 lagi dari BBQ, sup, jajanan jalanan, mi, dan pencuci mulut.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Buka dengan MalPop Pro", "kfoodLockAria": "Buka hidangan ini dan 25 lainnya dengan MalPop Pro", "kfoodOrderTag": "🗣️ Cara memesan", "kfoodTipTag": "💡 Tips lokal", "kfoodSpiceTag": "Pedas", "kfoodAllergyTag": "⚠️ Alergen", "kfoodEmpty": "Tidak ada hidangan yang cocok dengan filter itu.", "proNoteKfood": "K-Food 30: 4 hidangan adalah contoh gratis — 26 lainnya terbuka dengan Pro.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Sup", "kfoodCat_street": "Jajanan", "kfoodCat_rice": "Nasi", "kfoodCat_noodle": "Mi", "kfoodCat_meat": "Daging", "kfoodCat_dessert": "Pencuci Mulut"},
    "vi": {"tabKfood": "🍜 Ẩm thực Hàn (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · MÓN HÀN QUỐC PHẢI THỬ", "kfoodHeroTitle": "30 món Hàn Quốc phải thử — và cách gọi món", "kfoodHeroSub": "Từ samgyeopsal đến bingsu — câu tiếng Hàn để gọi từng món, độ cay, giá cả và mẹo bản địa.", "kfoodHeroStats": "30 món · 7 nhóm · 4 món mẫu miễn phí", "kfoodCountTpl": "{n} món", "kfoodMetaHint": "4 món xem thử · 26 món còn lại với Pro", "kfoodMetaPro": "Đã mở khóa cả 30 món với Pro", "kfoodDataNote": "Tên món, mẹo và câu gọi món được hiển thị bằng tiếng Anh.", "kfoodProNoteT": "Mở khóa 26 món còn lại với Pro", "kfoodProNoteS": "4 món phải thử đang mở để xem thử — 26 món nữa thuộc BBQ, canh, món đường phố, mì và tráng miệng.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Mở khóa với MalPop Pro", "kfoodLockAria": "Mở khóa món này và 25 món nữa với MalPop Pro", "kfoodOrderTag": "🗣️ Cách gọi món", "kfoodTipTag": "💡 Mẹo bản địa", "kfoodSpiceTag": "Độ cay", "kfoodAllergyTag": "⚠️ Dị ứng", "kfoodEmpty": "Không có món nào khớp bộ lọc.", "proNoteKfood": "K-Food 30: 4 món là mẫu miễn phí — 26 món còn lại mở khóa với Pro.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Canh", "kfoodCat_street": "Đường phố", "kfoodCat_rice": "Cơm", "kfoodCat_noodle": "Mì", "kfoodCat_meat": "Thịt", "kfoodCat_dessert": "Tráng miệng"},
    "th": {"tabKfood": "🍜 อาหารเกาหลี (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · อาหารเกาหลีที่ต้องลอง", "kfoodHeroTitle": "30 เมนูเกาหลีที่ต้องลอง — พร้อมวิธีสั่ง", "kfoodHeroSub": "จากซัมกยอซัลถึงบิงซู — ประโยคเกาหลีสำหรับสั่งแต่ละเมนู ระดับความเผ็ด ราคา และทิปจากคนท้องถิ่น", "kfoodHeroStats": "30 เมนู · 7 หมวด · 4 ตัวอย่างฟรี", "kfoodCountTpl": "{n} เมนู", "kfoodMetaHint": "4 เมนูทดลองได้ · อีก 26 ปลดล็อกด้วย Pro", "kfoodMetaPro": "ปลดล็อกครบทั้ง 30 เมนูด้วย Pro", "kfoodDataNote": "ชื่อเมนู ทิป และประโยคสั่งอาหารแสดงเป็นภาษาอังกฤษ", "kfoodProNoteT": "ปลดล็อกอีก 26 เมนูด้วย Pro", "kfoodProNoteS": "4 เมนูที่ต้องลองเปิดให้ทดลอง — อีก 26 เมนูในหมวดปิ้งย่าง ซุป อาหารข้างทาง เส้น และของหวาน", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 ปลดล็อกด้วย MalPop Pro", "kfoodLockAria": "ปลดล็อกเมนูนี้และอีก 25 เมนูด้วย MalPop Pro", "kfoodOrderTag": "🗣️ วิธีสั่ง", "kfoodTipTag": "💡 ทิปจากคนท้องถิ่น", "kfoodSpiceTag": "ความเผ็ด", "kfoodAllergyTag": "⚠️ สารก่อภูมิแพ้", "kfoodEmpty": "ไม่มีเมนูที่ตรงกับตัวกรองนี้", "proNoteKfood": "K-Food 30: 4 เมนูเป็นตัวอย่างฟรี — อีก 26 เมนูปลดล็อกด้วย Pro", "kfoodCat_bbq": "ปิ้งย่าง", "kfoodCat_soup": "ซุป", "kfoodCat_street": "ข้างทาง", "kfoodCat_rice": "ข้าว", "kfoodCat_noodle": "เส้น", "kfoodCat_meat": "เนื้อ", "kfoodCat_dessert": "ของหวาน"},
    "pt": {"tabKfood": "🍜 Comida K (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · PRATOS COREANOS IMPERDÍVEIS", "kfoodHeroTitle": "30 pratos coreanos para provar — e como pedir", "kfoodHeroSub": "Do samgyeopsal ao bingsu — o coreano exato para pedir cada prato, o nível de pimenta, o preço e uma dica local.", "kfoodHeroStats": "30 pratos · 7 categorias · 4 pratos de amostra", "kfoodCountTpl": "{n} pratos", "kfoodMetaHint": "4 pratos abertos para testar · 26 mais com Pro", "kfoodMetaPro": "Todos os 30 pratos liberados com Pro", "kfoodDataNote": "Os nomes, dicas e frases para pedir são exibidos em inglês.", "kfoodProNoteT": "Desbloqueie os outros 26 pratos com Pro", "kfoodProNoteS": "4 pratos imperdíveis estão abertos para testar — 26 mais de churrasco, sopas, comida de rua, macarrão e sobremesa.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Desbloqueie com MalPop Pro", "kfoodLockAria": "Desbloqueie este prato e mais 25 com MalPop Pro", "kfoodOrderTag": "🗣️ Como pedir", "kfoodTipTag": "💡 Dica local", "kfoodSpiceTag": "Picância", "kfoodAllergyTag": "⚠️ Alérgenos", "kfoodEmpty": "Nenhum prato corresponde a esse filtro.", "proNoteKfood": "K-Food 30: 4 pratos são uma amostra grátis — os outros 26 são liberados com Pro.", "kfoodCat_bbq": "Churrasco", "kfoodCat_soup": "Sopas", "kfoodCat_street": "Comida de rua", "kfoodCat_rice": "Arroz", "kfoodCat_noodle": "Macarrão", "kfoodCat_meat": "Carnes", "kfoodCat_dessert": "Sobremesa"},
    "fr": {"tabKfood": "🍜 Cuisine K (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · PLATS CORÉENS INCONTOURNABLES", "kfoodHeroTitle": "30 plats coréens à goûter — et comment commander", "kfoodHeroSub": "Du samgyeopsal au bingsu — la phrase coréenne exacte pour commander chaque plat, le niveau de piquant, le prix et une astuce locale.", "kfoodHeroStats": "30 plats · 7 catégories · 4 aperçus gratuits", "kfoodCountTpl": "{n} plats", "kfoodMetaHint": "4 plats à essayer · 26 de plus avec Pro", "kfoodMetaPro": "Les 30 plats débloqués avec Pro", "kfoodDataNote": "Les noms, astuces et phrases de commande sont affichés en anglais.", "kfoodProNoteT": "Débloquez les 26 autres plats avec Pro", "kfoodProNoteS": "4 plats incontournables sont ouverts à l'essai — 26 de plus en BBQ, soupes, street food, nouilles et dessert.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Débloquez avec MalPop Pro", "kfoodLockAria": "Débloquez ce plat et 25 autres avec MalPop Pro", "kfoodOrderTag": "🗣️ Comment commander", "kfoodTipTag": "💡 Astuce locale", "kfoodSpiceTag": "Piquant", "kfoodAllergyTag": "⚠️ Allergènes", "kfoodEmpty": "Aucun plat ne correspond à ce filtre.", "proNoteKfood": "K-Food 30 : 4 plats sont un aperçu gratuit — les 26 autres se débloquent avec Pro.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Soupes", "kfoodCat_street": "Street food", "kfoodCat_rice": "Riz", "kfoodCat_noodle": "Nouilles", "kfoodCat_meat": "Viandes", "kfoodCat_dessert": "Dessert"},
    "de": {"tabKfood": "🍜 K-Food (30)", "kfoodHeroKicker": "🍜 K-FOOD 30 · KOREAS MUST-EAT-GERICHTE", "kfoodHeroTitle": "30 koreanische Gerichte, die du probieren musst — und wie du sie bestellst", "kfoodHeroSub": "Vom Samgyeopsal bis zum Bingsu — das genaue Koreanisch zum Bestellen, wie scharf es ist, was es kostet und ein lokaler Tipp.", "kfoodHeroStats": "30 Gerichte · 7 Kategorien · 4 kostenlose Proben", "kfoodCountTpl": "{n} Gerichte", "kfoodMetaHint": "4 Gerichte zum Ausprobieren · 26 weitere mit Pro", "kfoodMetaPro": "Alle 30 Gerichte mit Pro freigeschaltet", "kfoodDataNote": "Gerichtnamen, Tipps und Bestellsätze werden auf Englisch angezeigt.", "kfoodProNoteT": "Die anderen 26 Gerichte mit Pro freischalten", "kfoodProNoteS": "4 Must-eat-Gerichte sind offen zum Ausprobieren — 26 weitere aus BBQ, Suppen, Street Food, Nudeln und Dessert.", "kfoodSample": "SAMPLE", "kfoodUnlock": "🔒 Mit MalPop Pro freischalten", "kfoodLockAria": "Dieses Gericht und 25 weitere mit MalPop Pro freischalten", "kfoodOrderTag": "🗣️ So bestellst du", "kfoodTipTag": "💡 Lokaler Tipp", "kfoodSpiceTag": "Schärfe", "kfoodAllergyTag": "⚠️ Allergene", "kfoodEmpty": "Keine Gerichte passen zu diesem Filter.", "proNoteKfood": "K-Food 30: 4 Gerichte sind eine kostenlose Probe — die anderen 26 werden mit Pro freigeschaltet.", "kfoodCat_bbq": "BBQ", "kfoodCat_soup": "Suppen", "kfoodCat_street": "Street Food", "kfoodCat_rice": "Reis", "kfoodCat_noodle": "Nudeln", "kfoodCat_meat": "Fleisch", "kfoodCat_dessert": "Dessert"}
  };
  Object.keys(KFOOD_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(KFOOD_I18N[code]).forEach(function (key) { I18N[code][key] = KFOOD_I18N[code][key]; });
  });

  /* ───────── 🔍 Global Instant Search (top-bar 🔍 Search + overlay) — i18n (10 learner languages) ───────── */
  var SEARCH_I18N = {
    en: {
      searchBtn: 'Search', searchTitle: '🔍 Search everything', searchBtnAria: 'Search all tabs',
      searchPh: 'Korean, romanization or your language…',
      searchHint: 'Type Hangul, romanization or your language — results from every tab, instantly.',
      searchEmpty: 'No matches. Try another word.',
      searchClear: 'Clear search', searchClose: 'Close', searchLoading: 'Loading more tabs…',
      searchCount: function (n) { return n + (n === 1 ? ' match' : ' matches'); },
      searchTop: function (shown, total) { return 'Top ' + shown + ' of ' + total + ' matches'; },
      searchIndexInfo: function (n) { return n.toLocaleString('en-US') + ' items · every tab · instant'; },
      searchOpenIn: function (tab) { return 'Open in ' + tab; },
      seTabDialects: 'Dialects', seTabSurvival: 'Survival', seTabPatterns: 'Patterns', seTabVocab: 'Vocab',
      seTabSlang: 'Slang', seTabCinema: 'Cinema', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'K-Pop Album',
      seTabTone: 'Tone', seTabPlaces: 'Places', seTabKfood: 'K-Food'
    },
    ja: {
      searchBtn: '検索', searchTitle: '🔍 すべて検索', searchBtnAria: 'すべてのタブを検索',
      searchPh: '韓国語・ローマ字・あなたの言語…',
      searchHint: 'ハングル・ローマ字・母語で入力 — すべてのタブから瞬時に検索します。',
      searchEmpty: '一致する結果がありません。別の言葉で試してください。',
      searchClear: '検索をクリア', searchClose: '閉じる', searchLoading: '他のタブを読み込み中…',
      searchCount: function (n) { return n + ' 件'; },
      searchTop: function (shown, total) { return '上位 ' + shown + ' 件 / 全 ' + total + ' 件'; },
      searchIndexInfo: function (n) { return n.toLocaleString('ja-JP') + ' 件 · 全タブ · 即時'; },
      searchOpenIn: function (tab) { return tab + ' で開く'; },
      seTabDialects: '方言', seTabSurvival: 'サバイバル', seTabPatterns: 'パターン', seTabVocab: '単語',
      seTabSlang: 'スラング', seTabCinema: 'Kシネマ', seTabNoir: 'Kノワール', seTabKpop: 'K-POP', seTabAlbum: 'K-POPアルバム',
      seTabTone: 'トーン', seTabPlaces: '名所', seTabKfood: 'Kフード'
    },
    zh: {
      searchBtn: '搜尋', searchTitle: '🔍 搜尋全部', searchBtnAria: '搜尋所有分頁',
      searchPh: '韓語、羅馬拼音或你的語言…',
      searchHint: '輸入韓文、羅馬拼音或你的母語 — 立即搜尋所有分頁。',
      searchEmpty: '沒有符合的結果，換個詞試試。',
      searchClear: '清除搜尋', searchClose: '關閉', searchLoading: '正在載入其他分頁…',
      searchCount: function (n) { return n + ' 筆結果'; },
      searchTop: function (shown, total) { return '前 ' + shown + ' 筆，共 ' + total + ' 筆'; },
      searchIndexInfo: function (n) { return n.toLocaleString('zh-TW') + ' 筆 · 全部分頁 · 即時'; },
      searchOpenIn: function (tab) { return '在「' + tab + '」開啟'; },
      seTabDialects: '方言', seTabSurvival: '生存', seTabPatterns: '句型', seTabVocab: '單字',
      seTabSlang: '流行語', seTabCinema: 'K-Cinema', seTabNoir: 'K-Noir', seTabKpop: 'K-POP', seTabAlbum: 'K-POP專輯',
      seTabTone: '語氣', seTabPlaces: '景點', seTabKfood: '韓食'
    },
    es: {
      searchBtn: 'Buscar', searchTitle: '🔍 Buscar en todo', searchBtnAria: 'Buscar en todas las pestañas',
      searchPh: 'Coreano, romanización o tu idioma…',
      searchHint: 'Escribe en hangul, romanización o tu idioma — resultados de todas las pestañas al instante.',
      searchEmpty: 'Sin coincidencias. Prueba otra palabra.',
      searchClear: 'Borrar búsqueda', searchClose: 'Cerrar', searchLoading: 'Cargando más pestañas…',
      searchCount: function (n) { return n + (n === 1 ? ' coincidencia' : ' coincidencias'); },
      searchTop: function (shown, total) { return 'Top ' + shown + ' de ' + total + ' coincidencias'; },
      searchIndexInfo: function (n) { return n.toLocaleString('es') + ' elementos · todas las pestañas · al instante'; },
      searchOpenIn: function (tab) { return 'Abrir en ' + tab; },
      seTabDialects: 'Dialectos', seTabSurvival: 'Supervivencia', seTabPatterns: 'Patrones', seTabVocab: 'Vocab',
      seTabSlang: 'Jerga', seTabCinema: 'Cine', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'Álbum K-Pop',
      seTabTone: 'Tono', seTabPlaces: 'Lugares', seTabKfood: 'Comida K'
    },
    id: {
      searchBtn: 'Cari', searchTitle: '🔍 Cari semua', searchBtnAria: 'Cari di semua tab',
      searchPh: 'Bahasa Korea, romanisasi, atau bahasamu…',
      searchHint: 'Ketik hangul, romanisasi, atau bahasamu — hasil dari semua tab, instan.',
      searchEmpty: 'Tidak ada hasil. Coba kata lain.',
      searchClear: 'Hapus pencarian', searchClose: 'Tutup', searchLoading: 'Memuat tab lain…',
      searchCount: function (n) { return n + ' hasil'; },
      searchTop: function (shown, total) { return 'Top ' + shown + ' dari ' + total + ' hasil'; },
      searchIndexInfo: function (n) { return n.toLocaleString('id') + ' entri · semua tab · instan'; },
      searchOpenIn: function (tab) { return 'Buka di ' + tab; },
      seTabDialects: 'Dialek', seTabSurvival: 'Darurat', seTabPatterns: 'Pola', seTabVocab: 'Kosakata',
      seTabSlang: 'Bahasa Gaul', seTabCinema: 'Sinema', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'Album K-Pop',
      seTabTone: 'Nada', seTabPlaces: 'Tempat', seTabKfood: 'Kuliner K'
    },
    vi: {
      searchBtn: 'Tìm', searchTitle: '🔍 Tìm tất cả', searchBtnAria: 'Tìm trong mọi tab',
      searchPh: 'Tiếng Hàn, phiên âm hoặc tiếng của bạn…',
      searchHint: 'Nhập hangul, phiên âm hoặc tiếng của bạn — kết quả từ mọi tab, tức thì.',
      searchEmpty: 'Không có kết quả. Thử từ khác.',
      searchClear: 'Xóa tìm kiếm', searchClose: 'Đóng', searchLoading: 'Đang tải thêm tab…',
      searchCount: function (n) { return n + ' kết quả'; },
      searchTop: function (shown, total) { return 'Top ' + shown + ' / ' + total + ' kết quả'; },
      searchIndexInfo: function (n) { return n.toLocaleString('vi') + ' mục · mọi tab · tức thì'; },
      searchOpenIn: function (tab) { return 'Mở trong ' + tab; },
      seTabDialects: 'Phương ngữ', seTabSurvival: 'Sinh tồn', seTabPatterns: 'Mẫu câu', seTabVocab: 'Từ vựng',
      seTabSlang: 'Tiếng lóng', seTabCinema: 'Điện ảnh', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'Album K-Pop',
      seTabTone: 'Ngữ điệu', seTabPlaces: 'Địa điểm', seTabKfood: 'Ẩm thực K'
    },
    th: {
      searchBtn: 'ค้นหา', searchTitle: '🔍 ค้นหาทั้งหมด', searchBtnAria: 'ค้นหาในทุกแท็บ',
      searchPh: 'เกาหลี คำอ่าน หรือภาษาของคุณ…',
      searchHint: 'พิมพ์ฮันกึล คำอ่าน หรือภาษาของคุณ — ค้นจากทุกแท็บทันที',
      searchEmpty: 'ไม่พบผลลัพธ์ ลองคำอื่น',
      searchClear: 'ล้างการค้นหา', searchClose: 'ปิด', searchLoading: 'กำลังโหลดแท็บอื่น…',
      searchCount: function (n) { return n + ' ผลลัพธ์'; },
      searchTop: function (shown, total) { return 'แสดง ' + shown + ' จาก ' + total + ' ผลลัพธ์'; },
      searchIndexInfo: function (n) { return n.toLocaleString('th') + ' รายการ · ทุกแท็บ · ทันที'; },
      searchOpenIn: function (tab) { return 'เปิดใน ' + tab; },
      seTabDialects: 'ภาษาถิ่น', seTabSurvival: 'เอาตัวรอด', seTabPatterns: 'สำนวน', seTabVocab: 'คำศัพท์',
      seTabSlang: 'สแลง', seTabCinema: 'ซีเนม่า', seTabNoir: 'K-Noir', seTabKpop: 'K-POP', seTabAlbum: 'อัลบั้ม K-POP',
      seTabTone: 'โทนเสียง', seTabPlaces: 'สถานที่', seTabKfood: 'อาหารเกาหลี'
    },
    pt: {
      searchBtn: 'Buscar', searchTitle: '🔍 Buscar em tudo', searchBtnAria: 'Buscar em todas as abas',
      searchPh: 'Coreano, romanização ou seu idioma…',
      searchHint: 'Digite em hangul, romanização ou seu idioma — resultados de todas as abas na hora.',
      searchEmpty: 'Nenhum resultado. Tente outra palavra.',
      searchClear: 'Limpar busca', searchClose: 'Fechar', searchLoading: 'Carregando mais abas…',
      searchCount: function (n) { return n + (n === 1 ? ' resultado' : ' resultados'); },
      searchTop: function (shown, total) { return 'Top ' + shown + ' de ' + total + ' resultados'; },
      searchIndexInfo: function (n) { return n.toLocaleString('pt') + ' itens · todas as abas · instantâneo'; },
      searchOpenIn: function (tab) { return 'Abrir em ' + tab; },
      seTabDialects: 'Dialetos', seTabSurvival: 'Sobrevivência', seTabPatterns: 'Padrões', seTabVocab: 'Vocabulário',
      seTabSlang: 'Gíria', seTabCinema: 'Cinema', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'Álbum K-Pop',
      seTabTone: 'Tom', seTabPlaces: 'Lugares', seTabKfood: 'Comida K'
    },
    fr: {
      searchBtn: 'Rechercher', searchTitle: '🔍 Tout rechercher', searchBtnAria: 'Rechercher dans tous les onglets',
      searchPh: 'Coréen, romanisation ou votre langue…',
      searchHint: 'Saisissez en hangul, romanisation ou votre langue — résultats de tous les onglets, instantanés.',
      searchEmpty: 'Aucun résultat. Essayez un autre mot.',
      searchClear: 'Effacer la recherche', searchClose: 'Fermer', searchLoading: 'Chargement des autres onglets…',
      searchCount: function (n) { return n + (n === 1 ? ' résultat' : ' résultats'); },
      searchTop: function (shown, total) { return 'Top ' + shown + ' sur ' + total + ' résultats'; },
      searchIndexInfo: function (n) { return n.toLocaleString('fr') + ' entrées · tous les onglets · instantané'; },
      searchOpenIn: function (tab) { return 'Ouvrir dans ' + tab; },
      seTabDialects: 'Dialectes', seTabSurvival: 'Survie', seTabPatterns: 'Structures', seTabVocab: 'Vocabulaire',
      seTabSlang: 'Argot', seTabCinema: 'Cinéma', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'Album K-Pop',
      seTabTone: 'Ton', seTabPlaces: 'Lieux', seTabKfood: 'Cuisine K'
    },
    de: {
      searchBtn: 'Suchen', searchTitle: '🔍 Alles durchsuchen', searchBtnAria: 'Alle Tabs durchsuchen',
      searchPh: 'Koreanisch, Lautschrift oder deine Sprache…',
      searchHint: 'Gib Hangul, Romanisierung oder deine Sprache ein — Treffer aus allen Tabs, sofort.',
      searchEmpty: 'Keine Treffer. Versuch ein anderes Wort.',
      searchClear: 'Suche löschen', searchClose: 'Schließen', searchLoading: 'Weitere Tabs werden geladen…',
      searchCount: function (n) { return n + ' Treffer'; },
      searchTop: function (shown, total) { return 'Top ' + shown + ' von ' + total + ' Treffern'; },
      searchIndexInfo: function (n) { return n.toLocaleString('de') + ' Einträge · alle Tabs · sofort'; },
      searchOpenIn: function (tab) { return 'In ' + tab + ' öffnen'; },
      seTabDialects: 'Dialekte', seTabSurvival: 'Survival', seTabPatterns: 'Muster', seTabVocab: 'Vokabeln',
      seTabSlang: 'Slang', seTabCinema: 'Kino', seTabNoir: 'K-Noir', seTabKpop: 'K-Pop', seTabAlbum: 'K-Pop-Album',
      seTabTone: 'Ton', seTabPlaces: 'Orte', seTabKfood: 'K-Food'
    }
  };
  Object.keys(SEARCH_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(SEARCH_I18N[code]).forEach(function (key) { I18N[code][key] = SEARCH_I18N[code][key]; });
  });

  /* ───────── 🔥 Daily 3-Min Quest + Flame Calendar · 🔁 Review Notebook (SRS 1·3·7·14) · 🌡️ Tone Lab Quiz — i18n (10 learner languages) ─────────
     100% original MalPop UI strings. No FREE / 무료 wording, no third-party brand names. */
  var SUPER_I18N = {
    "en": {"questAria": "Daily 3-Min Quest", "questTitle": "🔥 Today's 3-Min Course", "questProgress": "{n} / 3 done", "questListen": "Listen 3×", "questSave": "Bookmark or review 1", "questQuiz": "Finish 1 quiz", "questDoneMsg": "🎉 Malpopi: today's 3-min course complete! See you tomorrow.", "questStreak": "🔥 {n}-day streak", "questStreakZero": "🔥 Start today", "questFreezeTitle": "Weekly streak freeze — refills every Monday, used automatically if you miss a day", "questWeekAria": "This week's flame calendar", "questDays": "M,T,W,T,F,S,S", "questToneBtn": "🌡️ Tone Lab", "questSrsBtn": "🔁 Review", "questSrsDue": "Today's review: {n}", "questNoDue": "No reviews due", "srsKicker": "🔁 REVIEW NOTEBOOK · 1 · 3 · 7 · 14 DAYS", "srsTitle": "Meet it again", "srsSub": "Cards you miss or save come back on the right day — 1, 3, 7 and 14 days later.", "srsEmptyTitle": "Nothing to review yet", "srsEmptyBody": "Tap ＋ Review on any card, or miss a quiz question — it lands here automatically.", "srsDue": "Today's review: {n}", "srsTotal": "{n} in your notebook", "srsProgress": "{i} / {n}", "srsShow": "Show meaning", "srsGood": "Got it ✓", "srsForgot": "Not yet ✗", "srsNext": "Next review in {n} day(s)", "srsWrongNote": "No problem — we'll meet it again tomorrow.", "srsDoneTitle": "Review complete!", "srsDoneBody": "{n} cards reviewed today.", "srsClose": "Done", "srsMore": "Review more", "srsLimit": "You've done {n} reviews today — Pro makes it unlimited.", "srsAdd": "＋ Review", "srsAdded": "✓ Review", "srsAddAria": "Add to Review Notebook", "srsToast": "Added to Review Notebook — first review in 1 day.", "srsAlready": "This card is already in your Review Notebook.", "srsStep": "Stage {b}/4 · next in {d} days", "srsFront": "Recall the meaning", "srcDialects": "Dialects", "srcSurvival": "Survival", "srcPatterns": "Patterns", "srcVocab": "Vocab", "srcTone": "Tone", "srcSlang": "Slang", "srcCinema": "Cinema", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Review Notebook: up to 10 reviews a day are open to try — Pro makes them unlimited.", "proF9t": "Review Notebook (1 · 3 · 7 · 14 days) — unlimited", "proF9s": "10 card reviews a day are open to try · unlimited with Pro", "tqLaunch": "🌡️ Tone Lab Quiz", "tqKicker": "🌡️ TONE LAB · TEMPERATURE QUIZ", "tqTitle": "Which temperature is right?", "tqSub": "Read the situation, pick the right Korean — misses go straight to your Review Notebook.", "tqQTemp": "What temperature is this sentence?", "tqQPick": "Pick the Korean that fits this temperature", "tqSituation": "Situation", "tqCorrect": "Correct!", "tqWrong": "Not quite — the right answer is highlighted.", "tqWhy": "👃 Nunchi point", "tqCompare": "All 3 temperatures", "tqSaveSet": "⭐ Save this set", "tqSavedSet": "✓ Saved to Review", "tqNext": "Next →", "tqSeeResult": "See result", "tqDoneTitle": "Tone Lab complete!", "tqDoneScore": "{s} / {n} correct", "tqDoneBest": "Today's best: {n} / 5", "tqPractice": "Practice 5 more (Pro)", "tqClose": "Done", "tqDaily": "Today: {n} / 5 answered · Pro unlimited", "tqLimitTitle": "You've finished today's 5 questions", "tqLimitBody": "Pro unlocks unlimited Tone Lab rounds across all 100 situations.", "tqWrongAdded": "Added to your Review Notebook.", "tqSayIn": "Say it in {level} — which one?", "tqProgress": "{i} / {n}", "tqSaveToast": "Saved to your Review Notebook.", "proNoteToneQuiz": "Tone Lab Quiz: 5 questions a day are open to try — Pro adds unlimited practice on all 100 sets.", "proF10t": "Tone Lab Quiz — unlimited practice", "proF10s": "5 questions a day across the 100 situations · unlimited with Pro"},
    "ja": {"questAria": "毎日3分コース", "questTitle": "🔥 今日の3分コース", "questProgress": "{n} / 3 完了", "questListen": "3回聞く", "questSave": "ブックマーク・復習 1回", "questQuiz": "クイズ1回", "questDoneMsg": "🎉 マルポピ：今日の3分コース完了！また明日。", "questStreak": "🔥 {n}日連続", "questStreakZero": "🔥 今日からスタート", "questFreezeTitle": "週1回の連続フリーズ — 毎週月曜に補充、1日空くと自動で使われます", "questWeekAria": "今週のフレームカレンダー", "questDays": "月,火,水,木,金,土,日", "questToneBtn": "🌡️ トーンラボ", "questSrsBtn": "🔁 復習", "questSrsDue": "今日の復習：{n}枚", "questNoDue": "今日の復習なし", "srsKicker": "🔁 復習ノート · 1 · 3 · 7 · 14日", "srsTitle": "また会いましょう", "srsSub": "間違えたカードや保存したカードが、1・3・7・14日後のベストな日に戻ってきます。", "srsEmptyTitle": "復習するカードはまだありません", "srsEmptyBody": "カードの「＋復習」を押すか、クイズで間違えると、ここに自動でたまります。", "srsDue": "今日の復習：{n}枚", "srsTotal": "ノートに{n}枚", "srsProgress": "{i} / {n}", "srsShow": "意味を見る", "srsGood": "覚えてた ✓", "srsForgot": "あいまい ✗", "srsNext": "次の復習：{n}日後", "srsWrongNote": "大丈夫 — 明日また会いましょう。", "srsDoneTitle": "復習完了！", "srsDoneBody": "今日は{n}枚復習しました。", "srsClose": "完了", "srsMore": "もっと復習する", "srsLimit": "今日の復習は{n}枚完了 — Proなら無制限です。", "srsAdd": "＋復習", "srsAdded": "✓復習", "srsAddAria": "復習ノートに追加", "srsToast": "復習ノートに追加 — 初回の復習は1日後です。", "srsAlready": "すでに復習ノートに入っています。", "srsStep": "ステップ {b}/4 · 次は{d}日後", "srsFront": "意味を思い出してみましょう", "srcDialects": "方言", "srcSurvival": "サバイバル", "srcPatterns": "パターン", "srcVocab": "単語", "srcTone": "トーン", "srcSlang": "スラング", "srcCinema": "Kシネマ", "srcKpop": "K-POP", "srcQuiz": "クイズ", "srcHangul": "ハングル", "proNoteSrs": "復習ノート：1日10枚まで復習できます — Proは無制限。", "proF9t": "復習ノート（1・3・7・14日）— 無制限", "proF9s": "1日10枚の復習がお試し · Proで無制限", "tqLaunch": "🌡️ トーンラボ クイズ", "tqKicker": "🌡️ トーンラボ · 温度クイズ", "tqTitle": "この温度、どれ？", "tqSub": "場面を読んで正しい韓国語を選びましょう — 間違えた文は復習ノートに自動登録。", "tqQTemp": "この文はどの温度？", "tqQPick": "この温度に合う韓国語を選ぼう", "tqSituation": "場面", "tqCorrect": "正解！", "tqWrong": "おしい — 正解をハイライトしました。", "tqWhy": "👃 ニュアンスのポイント", "tqCompare": "3つの温度をくらべる", "tqSaveSet": "⭐ このセットを保存", "tqSavedSet": "✓ 復習に保存済み", "tqNext": "次へ →", "tqSeeResult": "結果を見る", "tqDoneTitle": "トーンラボ完了！", "tqDoneScore": "{n}問中 {s}問正解", "tqDoneBest": "今日のベスト：{n} / 5", "tqPractice": "もう5問（Pro）", "tqClose": "完了", "tqDaily": "今日：{n} / 5 回答済み · Proは無制限", "tqLimitTitle": "今日の5問が終わりました", "tqLimitBody": "Proなら100すべての場面で無制限に練習できます。", "tqWrongAdded": "復習ノートに追加しました。", "tqSayIn": "{level}で言うと？", "tqProgress": "{i} / {n}", "tqSaveToast": "復習ノートに保存しました。", "proNoteToneQuiz": "トーンラボ：1日5問お試し — Proは100セットすべてで無制限。", "proF10t": "トーンラボ クイズ — 無制限", "proF10s": "1日5問・100場面 · Proで無制限"},
    "zh": {"questAria": "每日3分钟课程", "questTitle": "🔥 今日3分钟课程", "questProgress": "{n} / 3 完成", "questListen": "听3次", "questSave": "收藏或复习 1次", "questQuiz": "完成1次测验", "questDoneMsg": "🎉 马尔波比：今天的3分钟课程完成！明天见。", "questStreak": "🔥 连续 {n} 天", "questStreakZero": "🔥 今天开始", "questFreezeTitle": "每周1次连续冻结 — 每周一自动补充，漏掉一天时自动使用", "questWeekAria": "本周火焰日历", "questDays": "一,二,三,四,五,六,日", "questToneBtn": "🌡️ 语气实验室", "questSrsBtn": "🔁 复习", "questSrsDue": "今日复习：{n} 张", "questNoDue": "今日无需复习", "srsKicker": "🔁 复习笔记本 · 1 · 3 · 7 · 14 天", "srsTitle": "再次相见", "srsSub": "答错或收藏的卡片会在 1、3、7、14 天后准时回来。", "srsEmptyTitle": "还没有要复习的卡片", "srsEmptyBody": "点击卡片上的「＋复习」，或者测验答错，就会自动收录在这里。", "srsDue": "今日复习：{n} 张", "srsTotal": "笔记本共 {n} 张", "srsProgress": "{i} / {n}", "srsShow": "显示意思", "srsGood": "记住了 ✓", "srsForgot": "有点模糊 ✗", "srsNext": "下次复习：{n} 天后", "srsWrongNote": "没关系 — 明天再见一次。", "srsDoneTitle": "复习完成！", "srsDoneBody": "今天复习了 {n} 张卡片。", "srsClose": "完成", "srsMore": "继续复习", "srsLimit": "今天已复习 {n} 张 — Pro 可无限复习。", "srsAdd": "＋复习", "srsAdded": "✓复习", "srsAddAria": "加入复习笔记本", "srsToast": "已加入复习笔记本 — 1 天后第一次复习。", "srsAlready": "已经在复习笔记本里了。", "srsStep": "阶段 {b}/4 · 下次 {d} 天后", "srsFront": "回想一下意思", "srcDialects": "方言", "srcSurvival": "生存", "srcPatterns": "句型", "srcVocab": "单词", "srcTone": "语气", "srcSlang": "俚语", "srcCinema": "K-电影", "srcKpop": "K-Pop", "srcQuiz": "测验", "srcHangul": "韩文", "proNoteSrs": "复习笔记本：每天可复习 10 张 — Pro 无限。", "proF9t": "复习笔记本（1 · 3 · 7 · 14 天）— 无限", "proF9s": "每天可试 10 张 · Pro 无限", "tqLaunch": "🌡️ 语气实验室测验", "tqKicker": "🌡️ 语气实验室 · 温度测验", "tqTitle": "这句话是几度？", "tqSub": "看情境，选出正确的韩语 — 答错的句子会自动进入复习笔记本。", "tqQTemp": "这句话是什么温度？", "tqQPick": "选出适合这个温度的说法", "tqSituation": "情境", "tqCorrect": "答对了！", "tqWrong": "差一点 — 已高亮正确答案。", "tqWhy": "👃 语感要点", "tqCompare": "三种温度对比", "tqSaveSet": "⭐ 收藏这一组", "tqSavedSet": "✓ 已存到复习", "tqNext": "下一题 →", "tqSeeResult": "查看结果", "tqDoneTitle": "语气实验室完成！", "tqDoneScore": "{n} 题答对 {s} 题", "tqDoneBest": "今日最佳：{n} / 5", "tqPractice": "再练 5 题（Pro）", "tqClose": "完成", "tqDaily": "今天：{n} / 5 已答 · Pro 无限", "tqLimitTitle": "今天的 5 题已完成", "tqLimitBody": "Pro 可在全部 100 个情境中无限练习。", "tqWrongAdded": "已加入复习笔记本。", "tqSayIn": "用「{level}」怎么说？", "tqProgress": "{i} / {n}", "tqSaveToast": "已保存到复习笔记本。", "proNoteToneQuiz": "语气实验室：每天 5 题 — Pro 可在 100 组全部无限练习。", "proF10t": "语气实验室测验 — 无限", "proF10s": "每天 5 题 · 100 个情境 · Pro 无限"},
    "es": {"questAria": "Curso diario de 3 minutos", "questTitle": "🔥 Curso de 3 minutos de hoy", "questProgress": "{n} / 3 hechas", "questListen": "Escuchar 3 veces", "questSave": "Guardar o repasar 1", "questQuiz": "Completar 1 quiz", "questDoneMsg": "🎉 Malpopi: ¡curso de 3 minutos completado! Nos vemos mañana.", "questStreak": "🔥 Racha de {n} días", "questStreakZero": "🔥 Empieza hoy", "questFreezeTitle": "Congelación semanal de racha — se recarga cada lunes y se usa sola si te saltas un día", "questWeekAria": "Calendario de llamas de esta semana", "questDays": "L,M,X,J,V,S,D", "questToneBtn": "🌡️ Lab de tono", "questSrsBtn": "🔁 Repaso", "questSrsDue": "Repaso de hoy: {n}", "questNoDue": "Sin repasos pendientes", "srsKicker": "🔁 CUADERNO DE REPASO · 1 · 3 · 7 · 14 DÍAS", "srsTitle": "Nos vemos otra vez", "srsSub": "Las tarjetas que falles o guardes vuelven en el día justo: 1, 3, 7 y 14 días después.", "srsEmptyTitle": "Aún no hay nada para repasar", "srsEmptyBody": "Pulsa ＋ Repaso en cualquier tarjeta o falla una pregunta del quiz — aparecerá aquí sola.", "srsDue": "Repaso de hoy: {n}", "srsTotal": "{n} en tu cuaderno", "srsProgress": "{i} / {n}", "srsShow": "Ver significado", "srsGood": "Lo recordé ✓", "srsForgot": "Aún no ✗", "srsNext": "Próximo repaso: en {n} día(s)", "srsWrongNote": "Sin problema — la veremos otra vez mañana.", "srsDoneTitle": "¡Repaso completo!", "srsDoneBody": "{n} tarjetas repasadas hoy.", "srsClose": "Listo", "srsMore": "Repasar más", "srsLimit": "Hoy ya repasaste {n} tarjetas — con Pro es ilimitado.", "srsAdd": "＋ Repaso", "srsAdded": "✓ Repaso", "srsAddAria": "Añadir al cuaderno de repaso", "srsToast": "Añadida al cuaderno de repaso — primer repaso en 1 día.", "srsAlready": "Ya está en tu cuaderno de repaso.", "srsStep": "Etapa {b}/4 · próximo en {d} días", "srsFront": "Recuerda el significado", "srcDialects": "Dialectos", "srcSurvival": "Supervivencia", "srcPatterns": "Patrones", "srcVocab": "Vocab", "srcTone": "Tono", "srcSlang": "Jerga", "srcCinema": "K-Cine", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Cuaderno de repaso: hasta 10 repasos al día — con Pro son ilimitados.", "proF9t": "Cuaderno de repaso (1 · 3 · 7 · 14 días) — ilimitado", "proF9s": "10 repasos al día de prueba · ilimitado con Pro", "tqLaunch": "🌡️ Quiz del Lab de tono", "tqKicker": "🌡️ LAB DE TONO · QUIZ DE TEMPERATURA", "tqTitle": "¿A qué temperatura va?", "tqSub": "Lee la situación y elige el coreano correcto — los fallos van directos a tu cuaderno de repaso.", "tqQTemp": "¿Qué temperatura tiene esta frase?", "tqQPick": "Elige el coreano que va con esta temperatura", "tqSituation": "Situación", "tqCorrect": "¡Correcto!", "tqWrong": "Casi — la respuesta correcta está resaltada.", "tqWhy": "👃 Punto de nunchi", "tqCompare": "Las 3 temperaturas", "tqSaveSet": "⭐ Guardar este set", "tqSavedSet": "✓ Guardado en Repaso", "tqNext": "Siguiente →", "tqSeeResult": "Ver resultado", "tqDoneTitle": "¡Lab de tono completo!", "tqDoneScore": "{s} de {n} correctas", "tqDoneBest": "Mejor de hoy: {n} / 5", "tqPractice": "Practicar 5 más (Pro)", "tqClose": "Listo", "tqDaily": "Hoy: {n} / 5 respondidas · Pro ilimitado", "tqLimitTitle": "Has terminado las 5 preguntas de hoy", "tqLimitBody": "Pro desbloquea rondas ilimitadas en las 100 situaciones.", "tqWrongAdded": "Añadida a tu cuaderno de repaso.", "tqSayIn": "¿Cómo se dice en {level}?", "tqProgress": "{i} / {n}", "tqSaveToast": "Guardada en tu cuaderno de repaso.", "proNoteToneQuiz": "Tone Lab: 5 preguntas al día — Pro añade práctica ilimitada en los 100 sets.", "proF10t": "Tone Lab Quiz — práctica ilimitada", "proF10s": "5 preguntas al día · 100 situaciones · ilimitado con Pro"},
    "id": {"questAria": "Kursus Harian 3 Menit", "questTitle": "🔥 Kursus 3 Menit Hari Ini", "questProgress": "{n} / 3 selesai", "questListen": "Dengar 3×", "questSave": "Simpan atau ulas 1", "questQuiz": "Selesaikan 1 kuis", "questDoneMsg": "🎉 Malpopi: kursus 3 menit hari ini selesai! Sampai jumpa besok.", "questStreak": "🔥 Runtun {n} hari", "questStreakZero": "🔥 Mulai hari ini", "questFreezeTitle": "Pembekuan runtun mingguan — diisi ulang tiap Senin, dipakai otomatis kalau kamu absen sehari", "questWeekAria": "Kalender api minggu ini", "questDays": "S,S,R,K,J,S,M", "questToneBtn": "🌡️ Lab Nada", "questSrsBtn": "🔁 Ulasan", "questSrsDue": "Ulasan hari ini: {n}", "questNoDue": "Tidak ada ulasan", "srsKicker": "🔁 BUKU ULASAN · 1 · 3 · 7 · 14 HARI", "srsTitle": "Ketemu lagi", "srsSub": "Kartu yang salah atau kamu simpan akan kembali di hari yang tepat — 1, 3, 7, dan 14 hari kemudian.", "srsEmptyTitle": "Belum ada yang perlu diulas", "srsEmptyBody": "Tekan ＋ Ulasan di kartu mana pun, atau salah jawab kuis — otomatis masuk ke sini.", "srsDue": "Ulasan hari ini: {n}", "srsTotal": "{n} di buku ulasanmu", "srsProgress": "{i} / {n}", "srsShow": "Lihat arti", "srsGood": "Ingat ✓", "srsForgot": "Belum ✗", "srsNext": "Ulasan berikutnya: {n} hari lagi", "srsWrongNote": "Tidak apa-apa — kita ketemu lagi besok.", "srsDoneTitle": "Ulasan selesai!", "srsDoneBody": "{n} kartu diulas hari ini.", "srsClose": "Selesai", "srsMore": "Ulas lagi", "srsLimit": "Hari ini kamu sudah mengulas {n} kartu — Pro jadi tanpa batas.", "srsAdd": "＋ Ulasan", "srsAdded": "✓ Ulasan", "srsAddAria": "Tambah ke Buku Ulasan", "srsToast": "Masuk Buku Ulasan — ulasan pertama 1 hari lagi.", "srsAlready": "Sudah ada di Buku Ulasan.", "srsStep": "Tahap {b}/4 · berikutnya {d} hari lagi", "srsFront": "Ingat kembali artinya", "srcDialects": "Dialek", "srcSurvival": "Survival", "srcPatterns": "Pola", "srcVocab": "Kosakata", "srcTone": "Nada", "srcSlang": "Slang", "srcCinema": "K-Cinema", "srcKpop": "K-Pop", "srcQuiz": "Kuis", "srcHangul": "Hangul", "proNoteSrs": "Buku Ulasan: sampai 10 ulasan sehari — Pro tanpa batas.", "proF9t": "Buku Ulasan (1 · 3 · 7 · 14 hari) — tanpa batas", "proF9s": "10 kartu ulasan sehari untuk dicoba · tanpa batas dengan Pro", "tqLaunch": "🌡️ Kuis Lab Nada", "tqKicker": "🌡️ LAB NADA · KUIS SUHU", "tqTitle": "Suhu yang mana?", "tqSub": "Baca situasinya, pilih bahasa Korea yang tepat — yang salah langsung masuk Buku Ulasan.", "tqQTemp": "Kalimat ini bersuhu apa?", "tqQPick": "Pilih bahasa Korea yang cocok dengan suhu ini", "tqSituation": "Situasi", "tqCorrect": "Benar!", "tqWrong": "Hampir — jawaban benar disorot.", "tqWhy": "👃 Poin nunchi", "tqCompare": "Ketiga suhu", "tqSaveSet": "⭐ Simpan set ini", "tqSavedSet": "✓ Tersimpan di Ulasan", "tqNext": "Berikutnya →", "tqSeeResult": "Lihat hasil", "tqDoneTitle": "Lab Nada selesai!", "tqDoneScore": "{s} dari {n} benar", "tqDoneBest": "Terbaik hari ini: {n} / 5", "tqPractice": "Latihan 5 lagi (Pro)", "tqClose": "Selesai", "tqDaily": "Hari ini: {n} / 5 dijawab · Pro tanpa batas", "tqLimitTitle": "Kamu sudah menyelesaikan 5 soal hari ini", "tqLimitBody": "Pro membuka latihan tanpa batas di semua 100 situasi.", "tqWrongAdded": "Ditambahkan ke Buku Ulasan.", "tqSayIn": "Bagaimana mengatakannya dalam {level}?", "tqProgress": "{i} / {n}", "tqSaveToast": "Disimpan ke Buku Ulasan.", "proNoteToneQuiz": "Tone Lab: 5 soal sehari — Pro menambah latihan tanpa batas di 100 set.", "proF10t": "Kuis Lab Nada — tanpa batas", "proF10s": "5 soal sehari · 100 situasi · tanpa batas dengan Pro"},
    "vi": {"questAria": "Khóa học 3 phút hằng ngày", "questTitle": "🔥 Khóa 3 phút hôm nay", "questProgress": "{n} / 3 xong", "questListen": "Nghe 3 lần", "questSave": "Lưu hoặc ôn 1 lần", "questQuiz": "Xong 1 bài quiz", "questDoneMsg": "🎉 Malpopi: khóa 3 phút hôm nay hoàn thành! Hẹn gặp lại ngày mai.", "questStreak": "🔥 Chuỗi {n} ngày", "questStreakZero": "🔥 Bắt đầu hôm nay", "questFreezeTitle": "Đóng băng chuỗi hằng tuần — nạp lại mỗi thứ Hai, tự dùng khi bạn nghỉ một ngày", "questWeekAria": "Lịch ngọn lửa tuần này", "questDays": "T2,T3,T4,T5,T6,T7,CN", "questToneBtn": "🌡️ Lab Giọng", "questSrsBtn": "🔁 Ôn tập", "questSrsDue": "Ôn hôm nay: {n}", "questNoDue": "Không có bài ôn", "srsKicker": "🔁 SỔ ÔN TẬP · 1 · 3 · 7 · 14 NGÀY", "srsTitle": "Gặp lại nhau nhé", "srsSub": "Thẻ bạn làm sai hoặc lưu sẽ quay lại đúng ngày — 1, 3, 7 và 14 ngày sau.", "srsEmptyTitle": "Chưa có gì để ôn", "srsEmptyBody": "Nhấn ＋ Ôn tập trên bất kỳ thẻ nào, hoặc sai một câu quiz — thẻ sẽ tự vào đây.", "srsDue": "Ôn hôm nay: {n}", "srsTotal": "{n} thẻ trong sổ", "srsProgress": "{i} / {n}", "srsShow": "Xem nghĩa", "srsGood": "Nhớ rồi ✓", "srsForgot": "Chưa nhớ ✗", "srsNext": "Lần ôn tới: sau {n} ngày", "srsWrongNote": "Không sao — mai gặp lại nhé.", "srsDoneTitle": "Ôn tập xong!", "srsDoneBody": "Hôm nay ôn {n} thẻ.", "srsClose": "Xong", "srsMore": "Ôn thêm", "srsLimit": "Hôm nay bạn đã ôn {n} thẻ — Pro thì không giới hạn.", "srsAdd": "＋ Ôn tập", "srsAdded": "✓ Ôn tập", "srsAddAria": "Thêm vào Sổ ôn tập", "srsToast": "Đã vào Sổ ôn tập — lần ôn đầu sau 1 ngày.", "srsAlready": "Thẻ này đã có trong Sổ ôn tập.", "srsStep": "Bậc {b}/4 · lần tới sau {d} ngày", "srsFront": "Nhớ lại nghĩa", "srcDialects": "Phương ngữ", "srcSurvival": "Sinh tồn", "srcPatterns": "Mẫu câu", "srcVocab": "Từ vựng", "srcTone": "Giọng điệu", "srcSlang": "Tiếng lóng", "srcCinema": "K-Cinema", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Sổ ôn tập: tối đa 10 thẻ mỗi ngày — Pro không giới hạn.", "proF9t": "Sổ ôn tập (1 · 3 · 7 · 14 ngày) — không giới hạn", "proF9s": "10 thẻ ôn mỗi ngày để thử · không giới hạn với Pro", "tqLaunch": "🌡️ Quiz Lab Giọng", "tqKicker": "🌡️ LAB GIỌNG · QUIZ NHIỆT ĐỘ", "tqTitle": "Câu này ở mức nào?", "tqSub": "Đọc tình huống, chọn câu tiếng Hàn đúng — câu sai tự vào Sổ ôn tập.", "tqQTemp": "Câu này có nhiệt độ nào?", "tqQPick": "Chọn câu tiếng Hàn hợp với nhiệt độ này", "tqSituation": "Tình huống", "tqCorrect": "Chính xác!", "tqWrong": "Chưa đúng — đáp án đúng đã được tô sáng.", "tqWhy": "👃 Điểm nunchi", "tqCompare": "Cả 3 nhiệt độ", "tqSaveSet": "⭐ Lưu bộ này", "tqSavedSet": "✓ Đã lưu vào Ôn tập", "tqNext": "Tiếp →", "tqSeeResult": "Xem kết quả", "tqDoneTitle": "Hoàn thành Lab Giọng!", "tqDoneScore": "Đúng {s} / {n}", "tqDoneBest": "Tốt nhất hôm nay: {n} / 5", "tqPractice": "Luyện thêm 5 câu (Pro)", "tqClose": "Xong", "tqDaily": "Hôm nay: {n} / 5 câu · Pro không giới hạn", "tqLimitTitle": "Bạn đã làm xong 5 câu hôm nay", "tqLimitBody": "Pro mở khóa luyện tập không giới hạn ở cả 100 tình huống.", "tqWrongAdded": "Đã thêm vào Sổ ôn tập.", "tqSayIn": "Nói bằng {level} thì sao?", "tqProgress": "{i} / {n}", "tqSaveToast": "Đã lưu vào Sổ ôn tập.", "proNoteToneQuiz": "Tone Lab: 5 câu mỗi ngày — Pro thêm luyện tập không giới hạn ở 100 bộ.", "proF10t": "Quiz Lab Giọng — không giới hạn", "proF10s": "5 câu mỗi ngày · 100 tình huống · không giới hạn với Pro"},
    "th": {"questAria": "คอร์สวันละ 3 นาที", "questTitle": "🔥 คอร์ส 3 นาทีวันนี้", "questProgress": "{n} / 3 เสร็จแล้ว", "questListen": "ฟัง 3 ครั้ง", "questSave": "บุ๊กมาร์กหรือทบทวน 1", "questQuiz": "ทำควิซ 1 ชุด", "questDoneMsg": "🎉 มาลป็อปปี้: คอร์ส 3 นาทีของวันนี้เสร็จแล้ว! เจอกันพรุ่งนี้", "questStreak": "🔥 ต่อเนื่อง {n} วัน", "questStreakZero": "🔥 เริ่มวันนี้", "questFreezeTitle": "ตั๋วแช่แข็งสตรีคสัปดาห์ละ 1 ครั้ง — เติมทุกวันจันทร์ และใช้ให้เองเมื่อขาด 1 วัน", "questWeekAria": "ปฏิทินเปลวไฟสัปดาห์นี้", "questDays": "จ,อ,พ,พฤ,ศ,ส,อา", "questToneBtn": "🌡️ แล็บโทน", "questSrsBtn": "🔁 ทบทวน", "questSrsDue": "ทบทวนวันนี้: {n}", "questNoDue": "ไม่มีทบทวนวันนี้", "srsKicker": "🔁 สมุดทบทวน · 1 · 3 · 7 · 14 วัน", "srsTitle": "เจอกันอีกครั้ง", "srsSub": "การ์ดที่ตอบผิดหรือบันทึกไว้จะกลับมาอีกครั้งในวันที่ مناسب — 1, 3, 7 และ 14 วันถัดไป", "srsEmptyTitle": "ยังไม่มีอะไรต้องทบทวน", "srsEmptyBody": "กด ＋ ทบทวนบนการ์ดใดก็ได้ หรือตอบควิซผิด — จะเข้ามาที่นี่อัตโนมัติ", "srsDue": "ทบทวนวันนี้: {n}", "srsTotal": "ในสมุดมี {n} ใบ", "srsProgress": "{i} / {n}", "srsShow": "ดูความหมาย", "srsGood": "จำได้ ✓", "srsForgot": "ยังไม่แน่ใจ ✗", "srsNext": "ทบทวนครั้งต่อไป: อีก {n} วัน", "srsWrongNote": "ไม่เป็นไร — พรุ่งนี้เจอกันอีก", "srsDoneTitle": "ทบทวนครบแล้ว!", "srsDoneBody": "วันนี้ทบทวน {n} ใบ", "srsClose": "เสร็จ", "srsMore": "ทบทวนต่อ", "srsLimit": "วันนี้ทบทวนไปแล้ว {n} ใบ — Pro ไม่จำกัด", "srsAdd": "＋ ทบทวน", "srsAdded": "✓ ทบทวน", "srsAddAria": "เพิ่มในสมุดทบทวน", "srsToast": "เพิ่มในสมุดทบทวนแล้ว — ทบทวนครั้งแรกใน 1 วัน", "srsAlready": "การ์ดนี้อยู่ในสมุดทบทวนแล้ว", "srsStep": "ขั้น {b}/4 · ครั้งต่อไปอีก {d} วัน", "srsFront": "นึกถึงความหมาย", "srcDialects": "ภาษาถิ่น", "srcSurvival": "เอาตัวรอด", "srcPatterns": "แพตเทิร์น", "srcVocab": "คำศัพท์", "srcTone": "โทนเสียง", "srcSlang": "สแลง", "srcCinema": "K-Cinema", "srcKpop": "K-Pop", "srcQuiz": "ควิซ", "srcHangul": "ฮันกึล", "proNoteSrs": "สมุดทบทวน: ทบทวนได้สูงสุด 10 ใบ/วัน — Pro ไม่จำกัด", "proF9t": "สมุดทบทวน (1 · 3 · 7 · 14 วัน) — ไม่จำกัด", "proF9s": "ทบทวนได้ 10 ใบ/วัน · ไม่จำกัดด้วย Pro", "tqLaunch": "🌡️ ควิซแล็บโทน", "tqKicker": "🌡️ แล็บโทน · ควิซระดับความสุภาพ", "tqTitle": "ประโยคนี้อยู่ระดับไหน?", "tqSub": "อ่านสถานการณ์แล้วเลือกภาษาเกาหลีให้ถูก — ข้อที่ผิดจะเข้าไปในสมุดทบทวนทันที", "tqQTemp": "ประโยคนี้เป็นระดับไหน?", "tqQPick": "เลือกภาษาเกาหลีที่เข้ากับระดับนี้", "tqSituation": "สถานการณ์", "tqCorrect": "ถูกต้อง!", "tqWrong": "เกือบถูก — ไฮไลต์คำตอบที่ถูกแล้ว", "tqWhy": "👃 จุดนุนชิ", "tqCompare": "ทั้ง 3 ระดับ", "tqSaveSet": "⭐ บันทึกชุดนี้", "tqSavedSet": "✓ บันทึกในทบทวนแล้ว", "tqNext": "ถัดไป →", "tqSeeResult": "ดูผลลัพธ์", "tqDoneTitle": "จบแล็บโทน!", "tqDoneScore": "ถูก {s} จาก {n}", "tqDoneBest": "ดีที่สุดวันนี้: {n} / 5", "tqPractice": "ฝึกอีก 5 ข้อ (Pro)", "tqClose": "เสร็จ", "tqDaily": "วันนี้: {n} / 5 ข้อ · Pro ไม่จำกัด", "tqLimitTitle": "ทำครบ 5 ข้อของวันนี้แล้ว", "tqLimitBody": "Pro ปลดล็อกการฝึกไม่จำกัดในทั้ง 100 สถานการณ์", "tqWrongAdded": "เพิ่มในสมุดทบทวนแล้ว", "tqSayIn": "พูดแบบ{level}ยังไง?", "tqProgress": "{i} / {n}", "tqSaveToast": "บันทึกในสมุดทบทวนแล้ว", "proNoteToneQuiz": "Tone Lab: วันละ 5 ข้อ — Pro ฝึกได้ไม่จำกัดในทั้ง 100 ชุด", "proF10t": "ควิซแล็บโทน — ไม่จำกัด", "proF10s": "วันละ 5 ข้อ · 100 สถานการณ์ · ไม่จำกัดด้วย Pro"},
    "pt": {"questAria": "Curso diário de 3 minutos", "questTitle": "🔥 Curso de 3 minutos de hoje", "questProgress": "{n} / 3 feitos", "questListen": "Ouvir 3×", "questSave": "Salvar ou revisar 1", "questQuiz": "Completar 1 quiz", "questDoneMsg": "🎉 Malpopi: curso de 3 minutos de hoje concluído! Até amanhã.", "questStreak": "🔥 Sequência de {n} dias", "questStreakZero": "🔥 Comece hoje", "questFreezeTitle": "Congelamento semanal da sequência — recarrega toda segunda-feira e é usado sozinho se você faltar um dia", "questWeekAria": "Calendário de chamas desta semana", "questDays": "S,T,Q,Q,S,S,D", "questToneBtn": "🌡️ Lab de Tom", "questSrsBtn": "🔁 Revisão", "questSrsDue": "Revisão de hoje: {n}", "questNoDue": "Nada para revisar", "srsKicker": "🔁 CADERNO DE REVISÃO · 1 · 3 · 7 · 14 DIAS", "srsTitle": "Vamos nos ver de novo", "srsSub": "Os cards que você errar ou salvar voltam no dia certo — 1, 3, 7 e 14 dias depois.", "srsEmptyTitle": "Nada para revisar ainda", "srsEmptyBody": "Toque em ＋ Revisão em qualquer card ou erre uma questão do quiz — aparece aqui automaticamente.", "srsDue": "Revisão de hoje: {n}", "srsTotal": "{n} no seu caderno", "srsProgress": "{i} / {n}", "srsShow": "Ver significado", "srsGood": "Lembrei ✓", "srsForgot": "Ainda não ✗", "srsNext": "Próxima revisão: em {n} dia(s)", "srsWrongNote": "Sem problema — nos vemos de novo amanhã.", "srsDoneTitle": "Revisão concluída!", "srsDoneBody": "{n} cards revisados hoje.", "srsClose": "Concluir", "srsMore": "Revisar mais", "srsLimit": "Hoje você já revisou {n} cards — com Pro é ilimitado.", "srsAdd": "＋ Revisão", "srsAdded": "✓ Revisão", "srsAddAria": "Adicionar ao caderno de revisão", "srsToast": "Adicionado ao caderno de revisão — primeira revisão em 1 dia.", "srsAlready": "Este card já está no caderno de revisão.", "srsStep": "Etapa {b}/4 · próxima em {d} dias", "srsFront": "Lembre o significado", "srcDialects": "Dialetos", "srcSurvival": "Sobrevivência", "srcPatterns": "Padrões", "srcVocab": "Vocab", "srcTone": "Tom", "srcSlang": "Gíria", "srcCinema": "K-Cinema", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Caderno de revisão: até 10 revisões por dia — com Pro é ilimitado.", "proF9t": "Caderno de revisão (1 · 3 · 7 · 14 dias) — ilimitado", "proF9s": "10 revisões por dia para testar · ilimitado com Pro", "tqLaunch": "🌡️ Quiz do Lab de Tom", "tqKicker": "🌡️ LAB DE TOM · QUIZ DE TEMPERATURA", "tqTitle": "Qual é a temperatura?", "tqSub": "Leia a situação e escolha o coreano certo — os erros vão direto para o seu caderno de revisão.", "tqQTemp": "Qual é a temperatura desta frase?", "tqQPick": "Escolha o coreano que combina com esta temperatura", "tqSituation": "Situação", "tqCorrect": "Certo!", "tqWrong": "Quase — a resposta certa está destacada.", "tqWhy": "👃 Ponto de nunchi", "tqCompare": "As 3 temperaturas", "tqSaveSet": "⭐ Salvar este conjunto", "tqSavedSet": "✓ Salvo na Revisão", "tqNext": "Próxima →", "tqSeeResult": "Ver resultado", "tqDoneTitle": "Lab de Tom concluído!", "tqDoneScore": "{s} de {n} certas", "tqDoneBest": "Melhor de hoje: {n} / 5", "tqPractice": "Praticar mais 5 (Pro)", "tqClose": "Concluir", "tqDaily": "Hoje: {n} / 5 respondidas · Pro ilimitado", "tqLimitTitle": "Você terminou as 5 perguntas de hoje", "tqLimitBody": "O Pro libera rodadas ilimitadas nas 100 situações.", "tqWrongAdded": "Adicionado ao seu caderno de revisão.", "tqSayIn": "Como dizer em {level}?", "tqProgress": "{i} / {n}", "tqSaveToast": "Salvo no caderno de revisão.", "proNoteToneQuiz": "Tone Lab: 5 perguntas por dia — Pro adiciona prática ilimitada nos 100 conjuntos.", "proF10t": "Quiz do Lab de Tom — prática ilimitada", "proF10s": "5 perguntas por dia · 100 situações · ilimitado com Pro"},
    "fr": {"questAria": "Cours quotidien de 3 minutes", "questTitle": "🔥 Cours de 3 minutes du jour", "questProgress": "{n} / 3 terminés", "questListen": "Écouter 3×", "questSave": "Favori ou révision 1", "questQuiz": "Terminer 1 quiz", "questDoneMsg": "🎉 Malpopi : cours de 3 minutes terminé ! À demain.", "questStreak": "🔥 Série de {n} jours", "questStreakZero": "🔥 Commence aujourd'hui", "questFreezeTitle": "Gel hebdomadaire de série — rechargé chaque lundi, utilisé automatiquement si tu manques un jour", "questWeekAria": "Calendrier des flammes de la semaine", "questDays": "L,M,M,J,V,S,D", "questToneBtn": "🌡️ Labo Ton", "questSrsBtn": "🔁 Révision", "questSrsDue": "Révision du jour : {n}", "questNoDue": "Rien à réviser", "srsKicker": "🔁 CARNET DE RÉVISION · 1 · 3 · 7 · 14 JOURS", "srsTitle": "On se revoit", "srsSub": "Les cartes ratées ou enregistrées reviennent le bon jour — 1, 3, 7 et 14 jours après.", "srsEmptyTitle": "Rien à réviser pour l'instant", "srsEmptyBody": "Appuie sur ＋ Révision sur une carte, ou rate une question de quiz — ça arrive ici tout seul.", "srsDue": "Révision du jour : {n}", "srsTotal": "{n} dans ton carnet", "srsProgress": "{i} / {n}", "srsShow": "Voir le sens", "srsGood": "Je m'en souviens ✓", "srsForgot": "Pas encore ✗", "srsNext": "Prochaine révision : dans {n} jour(s)", "srsWrongNote": "Pas grave — on se revoit demain.", "srsDoneTitle": "Révision terminée !", "srsDoneBody": "{n} cartes révisées aujourd'hui.", "srsClose": "Terminé", "srsMore": "Réviser encore", "srsLimit": "Tu as révisé {n} cartes aujourd'hui — avec Pro, c'est illimité.", "srsAdd": "＋ Révision", "srsAdded": "✓ Révision", "srsAddAria": "Ajouter au carnet de révision", "srsToast": "Ajouté au carnet de révision — première révision dans 1 jour.", "srsAlready": "Cette carte est déjà dans ton carnet de révision.", "srsStep": "Étape {b}/4 · prochaine dans {d} jours", "srsFront": "Rappelle-toi le sens", "srcDialects": "Dialectes", "srcSurvival": "Survie", "srcPatterns": "Structures", "srcVocab": "Vocab", "srcTone": "Ton", "srcSlang": "Argot", "srcCinema": "K-Cinéma", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Carnet de révision : jusqu'à 10 révisions par jour — illimité avec Pro.", "proF9t": "Carnet de révision (1 · 3 · 7 · 14 jours) — illimité", "proF9s": "10 révisions par jour à essayer · illimité avec Pro", "tqLaunch": "🌡️ Quiz du Labo Ton", "tqKicker": "🌡️ LABO TON · QUIZ DE TEMPÉRATURE", "tqTitle": "À quelle température ?", "tqSub": "Lis la situation, choisis le bon coréen — les erreurs filent dans ton carnet de révision.", "tqQTemp": "Quelle est la température de cette phrase ?", "tqQPick": "Choisis le coréen qui correspond à cette température", "tqSituation": "Situation", "tqCorrect": "Correct !", "tqWrong": "Presque — la bonne réponse est surlignée.", "tqWhy": "👃 Point nunchi", "tqCompare": "Les 3 températures", "tqSaveSet": "⭐ Enregistrer ce trio", "tqSavedSet": "✓ Enregistré en révision", "tqNext": "Suivant →", "tqSeeResult": "Voir le résultat", "tqDoneTitle": "Labo Ton terminé !", "tqDoneScore": "{s} / {n} correctes", "tqDoneBest": "Meilleur du jour : {n} / 5", "tqPractice": "S'entraîner sur 5 de plus (Pro)", "tqClose": "Terminé", "tqDaily": "Aujourd'hui : {n} / 5 répondues · Pro illimité", "tqLimitTitle": "Tu as terminé les 5 questions du jour", "tqLimitBody": "Pro débloque des séries illimitées sur les 100 situations.", "tqWrongAdded": "Ajouté à ton carnet de révision.", "tqSayIn": "On le dit comment en {level} ?", "tqProgress": "{i} / {n}", "tqSaveToast": "Enregistré dans le carnet de révision.", "proNoteToneQuiz": "Tone Lab : 5 questions par jour — Pro ajoute un entraînement illimité sur les 100 séries.", "proF10t": "Quiz du Labo Ton — entraînement illimité", "proF10s": "5 questions par jour · 100 situations · illimité avec Pro"},
    "de": {"questAria": "Täglicher 3-Minuten-Kurs", "questTitle": "🔥 Heutiger 3-Minuten-Kurs", "questProgress": "{n} / 3 erledigt", "questListen": "3× hören", "questSave": "Lesezeichen oder Wiederholung 1", "questQuiz": "1 Quiz abschließen", "questDoneMsg": "🎉 Malpopi: Heutiger 3-Minuten-Kurs geschafft! Bis morgen.", "questStreak": "🔥 {n} Tage in Folge", "questStreakZero": "🔥 Heute starten", "questFreezeTitle": "Wöchentlicher Serien-Frost — wird jeden Montag aufgefüllt und greift automatisch, wenn du einen Tag auslässt", "questWeekAria": "Flammenkalender dieser Woche", "questDays": "M,D,M,D,F,S,S", "questToneBtn": "🌡️ Ton-Labor", "questSrsBtn": "🔁 Wiederholung", "questSrsDue": "Heute zu wiederholen: {n}", "questNoDue": "Nichts zu wiederholen", "srsKicker": "🔁 WIEDERHOLUNGSHEFT · 1 · 3 · 7 · 14 TAGE", "srsTitle": "Wir sehen uns wieder", "srsSub": "Karten, die du verpasst oder speicherst, kommen am richtigen Tag zurück — nach 1, 3, 7 und 14 Tagen.", "srsEmptyTitle": "Noch nichts zu wiederholen", "srsEmptyBody": "Tippe auf ＋ Wiederholung bei einer Karte oder verpasse eine Quizfrage — sie landet automatisch hier.", "srsDue": "Heute zu wiederholen: {n}", "srsTotal": "{n} in deinem Heft", "srsProgress": "{i} / {n}", "srsShow": "Bedeutung zeigen", "srsGood": "Gemerkt ✓", "srsForgot": "Noch nicht ✗", "srsNext": "Nächste Wiederholung: in {n} Tag(en)", "srsWrongNote": "Kein Problem — wir sehen uns morgen wieder.", "srsDoneTitle": "Wiederholung fertig!", "srsDoneBody": "Heute {n} Karten wiederholt.", "srsClose": "Fertig", "srsMore": "Mehr wiederholen", "srsLimit": "Heute hast du {n} Karten wiederholt — mit Pro unbegrenzt.", "srsAdd": "＋ Wiederholung", "srsAdded": "✓ Wiederholung", "srsAddAria": "Zum Wiederholungsheft hinzufügen", "srsToast": "Zum Wiederholungsheft hinzugefügt — erste Wiederholung in 1 Tag.", "srsAlready": "Diese Karte ist schon im Wiederholungsheft.", "srsStep": "Stufe {b}/4 · nächste in {d} Tagen", "srsFront": "Erinnere dich an die Bedeutung", "srcDialects": "Dialekte", "srcSurvival": "Survival", "srcPatterns": "Muster", "srcVocab": "Vokabeln", "srcTone": "Ton", "srcSlang": "Slang", "srcCinema": "K-Kino", "srcKpop": "K-Pop", "srcQuiz": "Quiz", "srcHangul": "Hangul", "proNoteSrs": "Wiederholungsheft: bis zu 10 Wiederholungen pro Tag — mit Pro unbegrenzt.", "proF9t": "Wiederholungsheft (1 · 3 · 7 · 14 Tage) — unbegrenzt", "proF9s": "10 Karten-Wiederholungen pro Tag zum Testen · mit Pro unbegrenzt", "tqLaunch": "🌡️ Ton-Labor-Quiz", "tqKicker": "🌡️ TON-LABOR · TEMPERATUR-QUIZ", "tqTitle": "Welche Temperatur passt?", "tqSub": "Lies die Situation und wähle das richtige Koreanisch — Fehler landen direkt im Wiederholungsheft.", "tqQTemp": "Welche Temperatur hat dieser Satz?", "tqQPick": "Wähle das Koreanisch für diese Temperatur", "tqSituation": "Situation", "tqCorrect": "Richtig!", "tqWrong": "Fast — die richtige Antwort ist markiert.", "tqWhy": "👃 Nunchi-Punkt", "tqCompare": "Alle 3 Temperaturen", "tqSaveSet": "⭐ Dieses Set speichern", "tqSavedSet": "✓ In Wiederholung gespeichert", "tqNext": "Weiter →", "tqSeeResult": "Ergebnis ansehen", "tqDoneTitle": "Ton-Labor geschafft!", "tqDoneScore": "{s} von {n} richtig", "tqDoneBest": "Bestes heute: {n} / 5", "tqPractice": "5 weitere üben (Pro)", "tqClose": "Fertig", "tqDaily": "Heute: {n} / 5 beantwortet · Pro unbegrenzt", "tqLimitTitle": "Du hast die 5 Fragen von heute geschafft", "tqLimitBody": "Pro öffnet unbegrenzte Runden in allen 100 Situationen.", "tqWrongAdded": "Zum Wiederholungsheft hinzugefügt.", "tqSayIn": "Wie sagt man das in {level}?", "tqProgress": "{i} / {n}", "tqSaveToast": "Im Wiederholungsheft gespeichert.", "proNoteToneQuiz": "Tone Lab: 5 Fragen pro Tag — Pro ergänzt unbegrenztes Üben in allen 100 Sets.", "proF10t": "Ton-Labor-Quiz — unbegrenzt üben", "proF10s": "5 Fragen pro Tag · 100 Situationen · mit Pro unbegrenzt"}
  };
  Object.keys(SUPER_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(SUPER_I18N[code]).forEach(function (key) { I18N[code][key] = SUPER_I18N[code][key]; });
  });

  /* ───────── 🃏 Vocab 3D flashcard upgrade (v3.0) — swipe · shuffle · auto-play · progress bar — i18n (10 learner languages) ───────── */
  var FLASH_I18N = {
    "en": {"vocabFlashConfused": "Still confused", "vocabFlashGotIt": "Got it!", "vocabFlashSwipeHint": "← Still confused · Got it! →", "vocabFlashSwipeAria": "Swipe the card left for Still confused, right for Got it — or use the ← → keys", "vocabFlashShuffle": "🔀 Shuffle", "vocabFlashAuto": "▶ Auto-play", "vocabFlashAutoStop": "⏸ Stop auto-play", "vocabFlashProgAria": "Card progress", "vocabFlashAddedSrs": "Added to Review Notebook — see you again tomorrow.", "vocabFlashGotItToast": "Got it! Next card →"},
    "ja": {"vocabFlashConfused": "まだ曖昧", "vocabFlashGotIt": "覚えた！", "vocabFlashSwipeHint": "← まだ曖昧 · 覚えた！ →", "vocabFlashSwipeAria": "カードを左にスワイプで「まだ曖昧」、右で「覚えた！」— ← → キーでも操作できます", "vocabFlashShuffle": "🔀 シャッフル", "vocabFlashAuto": "▶ 自動再生", "vocabFlashAutoStop": "⏸ 自動再生を停止", "vocabFlashProgAria": "カードの進捗", "vocabFlashAddedSrs": "復習ノートに追加 — 明日また会いましょう。", "vocabFlashGotItToast": "覚えた！次のカードへ →"},
    "zh": {"vocabFlashConfused": "還不太熟", "vocabFlashGotIt": "記住了！", "vocabFlashSwipeHint": "← 還不太熟 · 記住了！ →", "vocabFlashSwipeAria": "卡片向左滑是「還不太熟」，向右滑是「記住了！」— 也可用 ← → 鍵操作", "vocabFlashShuffle": "🔀 隨機排序", "vocabFlashAuto": "▶ 自動播放", "vocabFlashAutoStop": "⏸ 停止自動播放", "vocabFlashProgAria": "卡片進度", "vocabFlashAddedSrs": "已加入複習筆記本 — 明天再見一次。", "vocabFlashGotItToast": "記住了！下一張 →"},
    "es": {"vocabFlashConfused": "Aún dudo", "vocabFlashGotIt": "¡Lo sé!", "vocabFlashSwipeHint": "← Aún dudo · ¡Lo sé! →", "vocabFlashSwipeAria": "Desliza la tarjeta a la izquierda para «Aún dudo» y a la derecha para «¡Lo sé!» — también puedes usar ← →", "vocabFlashShuffle": "🔀 Mezclar", "vocabFlashAuto": "▶ Reproducción auto", "vocabFlashAutoStop": "⏸ Detener auto", "vocabFlashProgAria": "Progreso de tarjetas", "vocabFlashAddedSrs": "Añadida al cuaderno de repaso — nos vemos mañana.", "vocabFlashGotItToast": "¡Lo sé! Siguiente tarjeta →"},
    "id": {"vocabFlashConfused": "Masih bingung", "vocabFlashGotIt": "Sudah hafal!", "vocabFlashSwipeHint": "← Masih bingung · Sudah hafal! →", "vocabFlashSwipeAria": "Geser kartu ke kiri untuk Masih bingung dan ke kanan untuk Sudah hafal — atau pakai tombol ← →", "vocabFlashShuffle": "🔀 Acak", "vocabFlashAuto": "▶ Putar otomatis", "vocabFlashAutoStop": "⏸ Hentikan otomatis", "vocabFlashProgAria": "Kemajuan kartu", "vocabFlashAddedSrs": "Masuk Buku Ulasan — ketemu lagi besok.", "vocabFlashGotItToast": "Sudah hafal! Kartu berikutnya →"},
    "vi": {"vocabFlashConfused": "Còn phân vân", "vocabFlashGotIt": "Đã thuộc!", "vocabFlashSwipeHint": "← Còn phân vân · Đã thuộc! →", "vocabFlashSwipeAria": "Vuốt thẻ sang trái nếu còn phân vân, sang phải nếu đã thuộc — hoặc dùng phím ← →", "vocabFlashShuffle": "🔀 Xáo trộn", "vocabFlashAuto": "▶ Tự động phát", "vocabFlashAutoStop": "⏸ Dừng tự động", "vocabFlashProgAria": "Tiến độ thẻ", "vocabFlashAddedSrs": "Đã vào Sổ ôn tập — mai gặp lại nhé.", "vocabFlashGotItToast": "Đã thuộc! Thẻ tiếp theo →"},
    "th": {"vocabFlashConfused": "ยังไม่แน่ใจ", "vocabFlashGotIt": "จำได้แล้ว!", "vocabFlashSwipeHint": "← ยังไม่แน่ใจ · จำได้แล้ว! →", "vocabFlashSwipeAria": "ปัดการ์ดไปทางซ้ายสำหรับยังไม่แน่ใจ ไปทางขวาสำหรับจำได้แล้ว — หรือใช้ปุ่ม ← →", "vocabFlashShuffle": "🔀 สุ่ม", "vocabFlashAuto": "▶ เล่นอัตโนมัติ", "vocabFlashAutoStop": "⏸ หยุดเล่นอัตโนมัติ", "vocabFlashProgAria": "ความคืบหน้าการ์ด", "vocabFlashAddedSrs": "เพิ่มในสมุดทบทวนแล้ว — เจอกันพรุ่งนี้", "vocabFlashGotItToast": "จำได้แล้ว! การ์ดถัดไป →"},
    "pt": {"vocabFlashConfused": "Ainda confuso", "vocabFlashGotIt": "Decorei!", "vocabFlashSwipeHint": "← Ainda confuso · Decorei! →", "vocabFlashSwipeAria": "Deslize o cartão para a esquerda para Ainda confuso e para a direita para Decorei — ou use ← →", "vocabFlashShuffle": "🔀 Embaralhar", "vocabFlashAuto": "▶ Reprodução automática", "vocabFlashAutoStop": "⏸ Parar automático", "vocabFlashProgAria": "Progresso dos cartões", "vocabFlashAddedSrs": "Adicionado ao caderno de revisão — até amanhã.", "vocabFlashGotItToast": "Decorei! Próximo cartão →"},
    "fr": {"vocabFlashConfused": "Encore hésitant", "vocabFlashGotIt": "C'est acquis !", "vocabFlashSwipeHint": "← Encore hésitant · C'est acquis ! →", "vocabFlashSwipeAria": "Glisse la carte à gauche pour Encore hésitant, à droite pour C'est acquis ! — ou utilise les touches ← →", "vocabFlashShuffle": "🔀 Mélanger", "vocabFlashAuto": "▶ Lecture auto", "vocabFlashAutoStop": "⏸ Arrêter l'auto", "vocabFlashProgAria": "Progression des cartes", "vocabFlashAddedSrs": "Ajouté au carnet de révision — à demain.", "vocabFlashGotItToast": "C'est acquis ! Carte suivante →"},
    "de": {"vocabFlashConfused": "Noch unsicher", "vocabFlashGotIt": "Gelernt!", "vocabFlashSwipeHint": "← Noch unsicher · Gelernt! →", "vocabFlashSwipeAria": "Wische die Karte links für Noch unsicher, rechts für Gelernt — oder nutze ← →", "vocabFlashShuffle": "🔀 Mischen", "vocabFlashAuto": "▶ Autoplay", "vocabFlashAutoStop": "⏸ Autoplay stoppen", "vocabFlashProgAria": "Kartenfortschritt", "vocabFlashAddedSrs": "Zum Wiederholungsheft hinzugefügt — bis morgen.", "vocabFlashGotItToast": "Gelernt! Nächste Karte →"}
  };
  Object.keys(FLASH_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(FLASH_I18N[code]).forEach(function (key) { I18N[code][key] = FLASH_I18N[code][key]; });
  });



  /* ───────── 💼 Business 140 · 😂 Humor 300 · 🔄 Literal 200 · 🆘 Emergency tel: bar · 📱 9:16 Emergency Wallpaper — i18n (10 learner languages) ─────────
     UI labels are localized for all 10 learner languages (en · ja · zh · es · id · vi · th · pt · fr · de); the Korean lines,
     romanizations and English explanations/tips carry lang="ko"/lang="en" + translate="no" in the DOM. */
  var PARITY_I18N = {
    "en": {"tabBusiness":"💼 Business (140)","tabHumor":"😂 Humor (300)","tabLiteral":"🔄 Natural (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 3× Loop","pLoopAria":"Play 3 times in a row","pBmAdd":"🔖 Bookmark","pBmOn":"🔖 Bookmarked","pBmAria":"Bookmark this line","pBmToast":"Bookmarked — saved in this browser.","pBmToastOff":"Bookmark removed.","pSample":"SAMPLE","srcBusiness":"Business","srcHumor":"Humor","srcLiteral":"Natural","bizHeroKicker":"💼 BUSINESS KOREAN · 140 LINES","bizHeroTitle":"Business Korean that sounds right at work","bizHeroSub":"140 workplace lines — emails & messengers, meetings & reports, schedules & refusals, negotiation & requests, titles & honorifics.","bizHeroStats":"140 lines · 5 categories · 20 sample lines","bizCountTpl":"{n} lines","bizMetaHint":"20 sample lines open to try · 120 more with Pro","bizMetaPro":"All 140 lines unlocked with Pro","bizDataNote":"Usage tips are shown in English.","bizProNoteT":"Unlock the other 120 lines with Pro","bizProNoteS":"20 sample lines are open to try — 120 more across 5 workplace categories.","bizLockAria":"Unlock this line and 119 more with MalPop Pro","bizTipTag":"💡 How to use it","bizEmpty":"No lines match that filter.","bizCat_email":"Email & Messenger","bizCat_meeting":"Meetings & Reports","bizCat_schedule":"Schedules & Refusals","bizCat_negotiation":"Negotiation & Requests","bizCat_titles":"Titles & Honorifics","humHeroKicker":"😂 HUMOR & HIDDEN MEANING · 300 LINES","humHeroTitle":"What Koreans really mean","humHeroSub":"300 lines of nunchi, irony, banter and soft refusals — the surface meaning and the real one, side by side.","humHeroStats":"300 lines · 6 categories · 30 sample lines","humCountTpl":"{n} lines","humMetaHint":"30 sample lines open to try · 270 more with Pro","humMetaPro":"All 300 lines unlocked with Pro","humDataNote":"Surface meanings, hidden meanings and nunchi points are shown in English.","humProNoteT":"Unlock the other 270 lines with Pro","humProNoteS":"30 sample lines are open to try — 270 more across 6 categories.","humLockAria":"Unlock this line and 269 more with MalPop Pro","humSurfaceTag":"👀 Surface meaning","humRealTag":"💡 What they really mean","humNunchiTag":"👃 Nunchi point","humEmpty":"No lines match that filter.","humCat_nunchi":"Nunchi","humCat_irony":"Irony","humCat_banter":"Banter & Drip","humCat_softno":"Soft refusal","humCat_idiom":"Idioms","humCat_social":"Social life","litHeroKicker":"🔄 LITERAL vs NATURAL · 200 PAIRS","litHeroTitle":"Don't translate word for word","litHeroSub":"200 pairs — the awkward literal Korean and the natural Korean, with one line on why.","litHeroStats":"200 pairs · 5 categories · 20 sample pairs","litCountTpl":"{n} pairs","litMetaHint":"20 sample pairs open to try · 180 more with Pro","litMetaPro":"All 200 pairs unlocked with Pro","litDataNote":"Explanations are shown in English.","litProNoteT":"Unlock the other 180 pairs with Pro","litProNoteS":"20 sample pairs are open to try — 180 more across 5 categories.","litLockAria":"Unlock this pair and 179 more with MalPop Pro","litWrongTag":"❌ Literal (sounds off)","litRightTag":"✅ Natural Korean","litWhyTag":"💡 Why","litEmpty":"No pairs match that filter.","litCat_grammar":"Particles & Grammar","litCat_honorific":"Honorifics","litCat_wordorder":"Word Order & Omission","litCat_vocab":"Word Choice","litCat_idiom":"Natural Phrasing","emgKicker":"🆘 EMERGENCY NUMBERS · TAP TO CALL","emgTitle":"Emergency numbers that work in Korea","emgSub":"Tap a number to open your phone dialer — works on any phone in Korea.","emgPolice":"Police","emgPoliceSub":"Crime, lost phone, emergencies","emgFire":"Fire & Ambulance","emgFireSub":"Fire, rescue, ambulance","emgMedical":"Disease & Medical Advice","emgMedicalSub":"24h medical & infectious-disease advice","emgTravel":"Korea Travel Hotline · 24h","emgTravelSub":"Interpretation & travel help, 24h","emgTravelAbroad":"From abroad: +82-2-1330","emgDirectory":"Local Directory Assistance","emgDirectorySub":"Local phone numbers","emgLanNote":"1330 answers 24 hours in Korean, English, Japanese, Chinese, Russian, Vietnamese, Thai and Malay — and can connect you to 119 or the tourist police.","emgTap":"Tap to call","wgKicker":"📱 TRAVEL EMERGENCY WALLPAPER · 9:16","wgTitle":"Your Korea emergency lock screen","wgSub":"Make a 1080 × 1920 lock-screen image with Korea's emergency numbers and the phrases you need — the top is kept clear for the clock.","wgOptLabel":"Phrases to show on your wallpaper","wgOptPeanut":"🥜 No peanuts","wgOptPork":"🐷 No pork","wgOptSeafood":"🦐 No seafood","wgOptMild":"🌶️ Not spicy","wgOptVeg":"🥗 Vegetarian (no meat or fish)","wgAddrLabel":"Address or hotel name (optional)","wgAddrPh":"e.g. 123 Sejong-daero, Jung-gu, Seoul","wgAddrHint":"Shown with '이 주소로 가 주세요' (Please take me to this address). Leave it empty to skip.","wgDownload":"📱 Download 9:16 Lock-Screen Wallpaper","wgShare":"📤 Share with a travel buddy","wgShareTitle":"MalPop Korea Emergency Wallpaper","wgShareText":"Korea emergency numbers + allergy phrases for your lock screen — korean.malpop.com","wgPreviewAlt":"Preview of the 9:16 Korea emergency lock-screen wallpaper","wgHint":"1080 × 1920 PNG · made right here on your device, nothing is uploaded.","wgSaved":"Wallpaper saved as malpop-korea-emergency-wallpaper.png","wgShared":"Wallpaper ready — choose who to send it to.","wgShareFallback":"Sharing isn't available on this device, so the PNG was saved instead.","wgFail":"Couldn't create the image on this device. Try another browser.","seTabBusiness":"Business","seTabHumor":"Humor","seTabLiteral":"Natural"},
    "ja": {"tabBusiness":"💼 ビジネス (140)","tabHumor":"😂 ユーモア (300)","tabLiteral":"🔄 自然な韓国語 (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 3回ループ","pLoopAria":"3回続けて再生","pBmAdd":"🔖 ブックマーク","pBmOn":"🔖 保存済み","pBmAria":"この一言をブックマーク","pBmToast":"ブックマークしました — このブラウザに保存されます。","pBmToastOff":"ブックマークを外しました。","pSample":"お試し","srcBusiness":"ビジネス","srcHumor":"ユーモア","srcLiteral":"自然な韓国語","bizHeroKicker":"💼 ビジネス韓国語 · 140フレーズ","bizHeroTitle":"職場でそのまま使えるビジネス韓国語","bizHeroSub":"メール・メッセンジャー、会議・報告、日程・断り、交渉・依頼、肩書き・敬語まで140フレーズ。","bizHeroStats":"140フレーズ · 5カテゴリ · お試し20","bizCountTpl":"{n} フレーズ","bizMetaHint":"お試し20フレーズ · 残り120はProで解放","bizMetaPro":"Proですべての140フレーズが解放済み","bizDataNote":"使い方のヒントは英語で表示されます。","bizProNoteT":"残り120フレーズをProで解放","bizProNoteS":"お試し20フレーズを開放 — 残り120は5つの職場カテゴリ。","bizLockAria":"このフレーズと残り119をMalPop Proで解放","bizTipTag":"💡 使い方","bizEmpty":"条件に合うフレーズがありません。","bizCat_email":"メール・メッセンジャー","bizCat_meeting":"会議・報告","bizCat_schedule":"日程・断り","bizCat_negotiation":"交渉・依頼","bizCat_titles":"肩書き・敬語","humHeroKicker":"😂 ユーモア・本音 · 300フレーズ","humHeroTitle":"韓国人が本当に言いたいこと","humHeroSub":"ヌンチ・皮肉・ジョーク・やんわり断る言い方まで300フレーズ — 表面の意味と本音を並べて。","humHeroStats":"300フレーズ · 6カテゴリ · お試し30","humCountTpl":"{n} フレーズ","humMetaHint":"お試し30フレーズ · 残り270はProで解放","humMetaPro":"Proですべての300フレーズが解放済み","humDataNote":"表面の意味・本音・ヌンチのポイントは英語で表示されます。","humProNoteT":"残り270フレーズをProで解放","humProNoteS":"お試し30フレーズを開放 — 残り270は6カテゴリ。","humLockAria":"このフレーズと残り269をMalPop Proで解放","humSurfaceTag":"👀 表面の意味","humRealTag":"💡 本当の意味","humNunchiTag":"👃 ヌンチのポイント","humEmpty":"条件に合うフレーズがありません。","humCat_nunchi":"ヌンチ","humCat_irony":"皮肉・反語","humCat_banter":"ジョーク・冗談","humCat_softno":"やんわり断る","humCat_idiom":"慣用句・ことわざ","humCat_social":"飲み会・社会生活","litHeroKicker":"🔄 直訳 vs 自然な韓国語 · 200組","litHeroTitle":"そのまま訳すと、ちょっと変","litHeroSub":"不自然な直訳韓国語と自然な韓国語を200組 — なぜ変なのかを一行で解説。","litHeroStats":"200組 · 5カテゴリ · お試し20","litCountTpl":"{n} 組","litMetaHint":"お試し20組 · 残り180はProで解放","litMetaPro":"Proですべての200組が解放済み","litDataNote":"解説は英語で表示されます。","litProNoteT":"残り180組をProで解放","litProNoteS":"お試し20組を開放 — 残り180は5カテゴリ。","litLockAria":"この組と残り179をMalPop Proで解放","litWrongTag":"❌ 直訳（不自然）","litRightTag":"✅ 自然な韓国語","litWhyTag":"💡 なぜ","litEmpty":"条件に合う組がありません。","litCat_grammar":"助詞・文法","litCat_honorific":"敬語・敬称","litCat_wordorder":"語順・省略","litCat_vocab":"単語選び","litCat_idiom":"自然な言い回し","emgKicker":"🆘 緊急電話番号 · タップで発信","emgTitle":"韓国でつながる緊急電話","emgSub":"番号をタップすると電話アプリが開きます — 韓国のどの電話からも使えます。","emgPolice":"警察","emgPoliceSub":"犯罪・携帯紛失・緊急時","emgFire":"消防・救急","emgFireSub":"火事・救助・救急車","emgMedical":"疾病・医療相談","emgMedicalSub":"医療・感染症相談 24時間","emgTravel":"韓国観光ホットライン · 24時間","emgTravelSub":"通訳・観光案内 24時間","emgTravelAbroad":"海外からは +82-2-1330","emgDirectory":"地域電話番号案内","emgDirectorySub":"地域の電話番号案内","emgLanNote":"1330は韓国語・英語・日本語・中国語・ロシア語・ベトナム語・タイ語・マレー語で24時間対応 — 119や観光警察にもつないでもらえます。","emgTap":"タップで発信","wgKicker":"📱 旅行用 緊急壁紙 · 9:16","wgTitle":"韓国旅行の緊急ロック画面","wgSub":"韓国の緊急番号と使えるフレーズを入れた1080×1920のロック画面画像を作成 — 上部は時計用に空けてあります。","wgOptLabel":"壁紙に入れるフレーズ","wgOptPeanut":"🥜 ピーナッツ抜き","wgOptPork":"🐷 豚肉抜き","wgOptSeafood":"🦐 魚介類抜き","wgOptMild":"🌶️ 辛くしないで","wgOptVeg":"🥗 ベジタリアン（肉・魚抜き）","wgAddrLabel":"住所・ホテル名（任意）","wgAddrPh":"例：ソウル市チュン区世宗大路123","wgAddrHint":"「이 주소로 가 주세요（この住所までお願いします）」と一緒に表示されます。空欄なら省略。","wgDownload":"📱 9:16 ロック画面をダウンロード","wgShare":"📤 旅の友だちにシェア","wgShareTitle":"MalPop 韓国 緊急壁紙","wgShareText":"韓国の緊急番号とアレルギーフレーズをロック画面に — korean.malpop.com","wgPreviewAlt":"9:16 韓国緊急ロック画面のプレビュー","wgHint":"1080 × 1920 PNG · 端末内で作成、アップロードはありません。","wgSaved":"malpop-korea-emergency-wallpaper.png として保存しました。","wgShared":"壁紙の準備ができました — 送る相手を選んでください。","wgShareFallback":"この端末では共有できないため、PNGを保存しました。","wgFail":"この端末では画像を作成できませんでした。別のブラウザをお試しください。","seTabBusiness":"ビジネス","seTabHumor":"ユーモア","seTabLiteral":"自然な韓国語"},
    "zh": {"tabBusiness":"💼 商務 (140)","tabHumor":"😂 幽默 (300)","tabLiteral":"🔄 道地韓語 (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 3次循環","pLoopAria":"連續播放3次","pBmAdd":"🔖 收藏","pBmOn":"🔖 已收藏","pBmAria":"收藏這句","pBmToast":"已收藏 — 存在這個瀏覽器中。","pBmToastOff":"已取消收藏。","pSample":"試看","srcBusiness":"商務","srcHumor":"幽默","srcLiteral":"道地韓語","bizHeroKicker":"💼 商務韓語 · 140句","bizHeroTitle":"在職場說得自然的商務韓語","bizHeroSub":"郵件與訊息、會議與報告、行程與婉拒、協商與請求、職稱與敬語，共140句。","bizHeroStats":"140句 · 5類 · 20句試看","bizCountTpl":"{n} 句","bizMetaHint":"20句可試看 · 其餘120句以 Pro 解鎖","bizMetaPro":"Pro 已解鎖全部 140 句","bizDataNote":"用法提示以英文顯示。","bizProNoteT":"以 Pro 解鎖其餘 120 句","bizProNoteS":"20句試看已開放 — 其餘120句橫跨 5 個職場分類。","bizLockAria":"以 MalPop Pro 解鎖這句與其餘 119 句","bizTipTag":"💡 用法","bizEmpty":"沒有符合篩選的句子。","bizCat_email":"郵件與訊息","bizCat_meeting":"會議與報告","bizCat_schedule":"行程與婉拒","bizCat_negotiation":"協商與請求","bizCat_titles":"職稱與敬語","humHeroKicker":"😂 幽默與潛台詞 · 300句","humHeroTitle":"韓國人真正想說的意思","humHeroSub":"讀空氣、反話、玩笑、婉拒，共300句 — 表面意思與真正含義並排看。","humHeroStats":"300句 · 6類 · 30句試看","humCountTpl":"{n} 句","humMetaHint":"30句可試看 · 其餘270句以 Pro 解鎖","humMetaPro":"Pro 已解鎖全部 300 句","humDataNote":"表面意思、真正含義與讀空氣要點以英文顯示。","humProNoteT":"以 Pro 解鎖其餘 270 句","humProNoteS":"30句試看已開放 — 其餘270句橫跨 6 個分類。","humLockAria":"以 MalPop Pro 解鎖這句與其餘 269 句","humSurfaceTag":"👀 表面意思","humRealTag":"💡 真正含義","humNunchiTag":"👃 讀空氣要點","humEmpty":"沒有符合篩選的句子。","humCat_nunchi":"讀空氣","humCat_irony":"反話・諷刺","humCat_banter":"玩笑・嘴砲","humCat_softno":"婉拒","humCat_idiom":"慣用語・俗諺","humCat_social":"聚會・社交","litHeroKicker":"🔄 直譯 vs 道地韓語 · 200組","litHeroTitle":"逐字翻譯，聽起來就是怪","litHeroSub":"200組不自然的直譯韓語與道地韓語 — 每組附一行原因說明。","litHeroStats":"200組 · 5類 · 20組試看","litCountTpl":"{n} 組","litMetaHint":"20組可試看 · 其餘180組以 Pro 解鎖","litMetaPro":"Pro 已解鎖全部 200 組","litDataNote":"解說以英文顯示。","litProNoteT":"以 Pro 解鎖其餘 180 組","litProNoteS":"20組試看已開放 — 其餘180組橫跨 5 個分類。","litLockAria":"以 MalPop Pro 解鎖這組與其餘 179 組","litWrongTag":"❌ 直譯（不自然）","litRightTag":"✅ 道地韓語","litWhyTag":"💡 原因","litEmpty":"沒有符合篩選的組別。","litCat_grammar":"助詞與文法","litCat_honorific":"敬語與尊稱","litCat_wordorder":"語序與省略","litCat_vocab":"用詞選擇","litCat_idiom":"自然說法","emgKicker":"🆘 緊急電話 · 點擊撥打","emgTitle":"在韓國能打通的緊急電話","emgSub":"點擊號碼即可開啟電話 — 韓國任何電話都能撥打。","emgPolice":"警察","emgPoliceSub":"犯罪、手機遺失、緊急狀況","emgFire":"消防與救護車","emgFireSub":"火災、救援、救護車","emgMedical":"疾病與醫療諮詢","emgMedicalSub":"醫療與傳染病諮詢 24小時","emgTravel":"韓國旅遊熱線 · 24小時","emgTravelSub":"翻譯與旅遊協助 24小時","emgTravelAbroad":"海外請撥 +82-2-1330","emgDirectory":"地區電話號碼查詢","emgDirectorySub":"查詢地區電話號碼","emgLanNote":"1330 提供韓語、英語、日語、中文、俄語、越南語、泰語與馬來語 24 小時服務 — 也能幫你轉接 119 或旅遊警察。","emgTap":"點擊撥打","wgKicker":"📱 旅行緊急桌布 · 9:16","wgTitle":"你的韓國緊急鎖屏畫面","wgSub":"製作一張 1080×1920 的鎖屏圖片，放上韓國緊急電話與必用句型 — 上方留空給時鐘。","wgOptLabel":"要放在桌布上的句子","wgOptPeanut":"🥜 不要花生","wgOptPork":"🐷 不要豬肉","wgOptSeafood":"🦐 不要海鮮","wgOptMild":"🌶️ 不要辣","wgOptVeg":"🥗 素食（不要肉與魚）","wgAddrLabel":"地址或飯店名稱（選填）","wgAddrPh":"例如：首爾市中區世宗大路123","wgAddrHint":"會與「이 주소로 가 주세요（請載我到這個地址）」一起顯示。留空則省略。","wgDownload":"📱 下載 9:16 鎖屏桌布","wgShare":"📤 分享給旅伴","wgShareTitle":"MalPop 韓國緊急桌布","wgShareText":"韓國緊急電話與過敏句型放在鎖屏上 — korean.malpop.com","wgPreviewAlt":"9:16 韓國緊急鎖屏桌布預覽","wgHint":"1080 × 1920 PNG · 在你的裝置上製作，不會上傳任何資料。","wgSaved":"已存成 malpop-korea-emergency-wallpaper.png","wgShared":"桌布已準備好 — 選擇要傳送的對象。","wgShareFallback":"此裝置不支援分享，已改為儲存 PNG。","wgFail":"此裝置無法產生圖片，請換一個瀏覽器試試。","seTabBusiness":"商務","seTabHumor":"幽默","seTabLiteral":"道地韓語"},
    "es": {"tabBusiness":"💼 Negocios (140)","tabHumor":"😂 Humor (300)","tabLiteral":"🔄 Natural (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Bucle ×3","pLoopAria":"Reproducir 3 veces seguidas","pBmAdd":"🔖 Guardar","pBmOn":"🔖 Guardado","pBmAria":"Guardar esta frase en marcadores","pBmToast":"Guardado en marcadores — se guarda en este navegador.","pBmToastOff":"Marcador eliminado.","pSample":"MUESTRA","srcBusiness":"Negocios","srcHumor":"Humor","srcLiteral":"Natural","bizHeroKicker":"💼 COREANO DE NEGOCIOS · 140 FRASES","bizHeroTitle":"Coreano de trabajo que suena natural","bizHeroSub":"140 frases de oficina: correos y mensajería, reuniones e informes, agendas y negativas, negociación y peticiones, cargos y tratamientos.","bizHeroStats":"140 frases · 5 categorías · 20 de muestra","bizCountTpl":"{n} frases","bizMetaHint":"20 frases de muestra abiertas para probar · 120 más con Pro","bizMetaPro":"Las 140 frases desbloqueadas con Pro","bizDataNote":"Los consejos de uso se muestran en inglés.","bizProNoteT":"Desbloquea las otras 120 frases con Pro","bizProNoteS":"20 frases de muestra abiertas para probar — 120 más en 5 categorías de oficina.","bizLockAria":"Desbloquea esta frase y 119 más con MalPop Pro","bizTipTag":"💡 Cómo usarla","bizEmpty":"Ninguna frase coincide con ese filtro.","bizCat_email":"Correo y mensajería","bizCat_meeting":"Reuniones e informes","bizCat_schedule":"Agendas y negativas","bizCat_negotiation":"Negociación y peticiones","bizCat_titles":"Cargos y tratamientos","humHeroKicker":"😂 HUMOR Y SIGNIFICADO OCULTO · 300 FRASES","humHeroTitle":"Lo que los coreanos realmente quieren decir","humHeroSub":"300 frases de nunchi, ironía, bromas y negativas suaves: el significado superficial y el real, lado a lado.","humHeroStats":"300 frases · 6 categorías · 30 de muestra","humCountTpl":"{n} frases","humMetaHint":"30 frases de muestra abiertas para probar · 270 más con Pro","humMetaPro":"Las 300 frases desbloqueadas con Pro","humDataNote":"Los significados superficiales, el real y las notas de nunchi se muestran en inglés.","humProNoteT":"Desbloquea las otras 270 frases con Pro","humProNoteS":"30 frases de muestra abiertas para probar — 270 más en 6 categorías.","humLockAria":"Desbloquea esta frase y 269 más con MalPop Pro","humSurfaceTag":"👀 Significado superficial","humRealTag":"💡 Lo que realmente dicen","humNunchiTag":"👃 Punto de nunchi","humEmpty":"Ninguna frase coincide con ese filtro.","humCat_nunchi":"Nunchi","humCat_irony":"Ironía","humCat_banter":"Bromas y chistes","humCat_softno":"Negativa suave","humCat_idiom":"Modismos","humCat_social":"Vida social","litHeroKicker":"🔄 LITERAL vs NATURAL · 200 PARES","litHeroTitle":"No traduzcas palabra por palabra","litHeroSub":"200 pares: el coreano literal que suena raro y el coreano natural, con una línea de por qué.","litHeroStats":"200 pares · 5 categorías · 20 de muestra","litCountTpl":"{n} pares","litMetaHint":"20 pares de muestra abiertos para probar · 180 más con Pro","litMetaPro":"Los 200 pares desbloqueados con Pro","litDataNote":"Las explicaciones se muestran en inglés.","litProNoteT":"Desbloquea los otros 180 pares con Pro","litProNoteS":"20 pares de muestra abiertos para probar — 180 más en 5 categorías.","litLockAria":"Desbloquea este par y 179 más con MalPop Pro","litWrongTag":"❌ Literal (suena raro)","litRightTag":"✅ Coreano natural","litWhyTag":"💡 Por qué","litEmpty":"Ningún par coincide con ese filtro.","litCat_grammar":"Partículas y gramática","litCat_honorific":"Honoríficos","litCat_wordorder":"Orden y omisión","litCat_vocab":"Elección de palabra","litCat_idiom":"Expresión natural","emgKicker":"🆘 TELÉFONOS DE EMERGENCIA · TOCA PARA LLAMAR","emgTitle":"Teléfonos de emergencia que funcionan en Corea","emgSub":"Toca un número para abrir el marcador — funciona desde cualquier teléfono en Corea.","emgPolice":"Policía","emgPoliceSub":"Delitos, móvil perdido, emergencias","emgFire":"Bomberos y ambulancia","emgFireSub":"Incendios, rescate, ambulancia","emgMedical":"Enfermedades y consulta médica","emgMedicalSub":"Consulta médica e infecciosa 24 h","emgTravel":"Línea turística de Corea · 24 h","emgTravelSub":"Interpretación y ayuda al viajero 24 h","emgTravelAbroad":"Desde el extranjero: +82-2-1330","emgDirectory":"Información de teléfonos locales","emgDirectorySub":"Números telefónicos locales","emgLanNote":"1330 atiende 24 horas en coreano, inglés, japonés, chino, ruso, vietnamita, tailandés y malayo — y te conecta con 119 o la policía turística.","emgTap":"Toca para llamar","wgKicker":"📱 FONDO DE EMERGENCIA PARA VIAJAR · 9:16","wgTitle":"Tu pantalla de bloqueo de emergencia para Corea","wgSub":"Crea una imagen de bloqueo de 1080 × 1920 con los teléfonos de emergencia de Corea y las frases que necesitas — la parte superior queda libre para el reloj.","wgOptLabel":"Frases para mostrar en tu fondo","wgOptPeanut":"🥜 Sin cacahuetes","wgOptPork":"🐷 Sin cerdo","wgOptSeafood":"🦐 Sin mariscos","wgOptMild":"🌶️ No picante","wgOptVeg":"🥗 Vegetariano (sin carne ni pescado)","wgAddrLabel":"Dirección o nombre del hotel (opcional)","wgAddrPh":"p. ej. 123 Sejong-daero, Jung-gu, Seúl","wgAddrHint":"Se muestra con '이 주소로 가 주세요' (Lléveme a esta dirección). Déjalo vacío para omitir.","wgDownload":"📱 Descargar fondo de bloqueo 9:16","wgShare":"📤 Compartir con tu compañero de viaje","wgShareTitle":"Fondo de emergencia de MalPop Corea","wgShareText":"Teléfonos de emergencia de Corea + frases de alergia en tu bloqueo — korean.malpop.com","wgPreviewAlt":"Vista previa del fondo de bloqueo 9:16 de emergencia de Corea","wgHint":"PNG 1080 × 1920 · creado en tu dispositivo, no se sube nada.","wgSaved":"Fondo guardado como malpop-korea-emergency-wallpaper.png","wgShared":"Fondo listo — elige a quién enviárselo.","wgShareFallback":"Compartir no está disponible en este dispositivo, así que se guardó el PNG.","wgFail":"No se pudo crear la imagen en este dispositivo. Prueba con otro navegador.","seTabBusiness":"Negocios","seTabHumor":"Humor","seTabLiteral":"Natural"},
    "id": {"tabBusiness":"💼 Bisnis (140)","tabHumor":"😂 Humor (300)","tabLiteral":"🔄 Alami (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Ulang ×3","pLoopAria":"Putar 3 kali berturut-turut","pBmAdd":"🔖 Simpan","pBmOn":"🔖 Tersimpan","pBmAria":"Simpan kalimat ini ke penanda","pBmToast":"Tersimpan di penanda — disimpan di browser ini.","pBmToastOff":"Penanda dihapus.","pSample":"CONTOH","srcBusiness":"Bisnis","srcHumor":"Humor","srcLiteral":"Alami","bizHeroKicker":"💼 BAHASA KOREA BISNIS · 140 KALIMAT","bizHeroTitle":"Bahasa Korea bisnis yang terdengar pas di kantor","bizHeroSub":"140 kalimat kerja — email & pesan, rapat & laporan, jadwal & penolakan, negosiasi & permintaan, jabatan & sapaan hormat.","bizHeroStats":"140 kalimat · 5 kategori · 20 contoh","bizCountTpl":"{n} kalimat","bizMetaHint":"20 kalimat contoh bisa dicoba · 120 lagi dengan Pro","bizMetaPro":"Semua 140 kalimat terbuka dengan Pro","bizDataNote":"Tips penggunaan ditampilkan dalam bahasa Inggris.","bizProNoteT":"Buka 120 kalimat lainnya dengan Pro","bizProNoteS":"20 kalimat contoh terbuka untuk dicoba — 120 lagi di 5 kategori kerja.","bizLockAria":"Buka kalimat ini dan 119 lainnya dengan MalPop Pro","bizTipTag":"💡 Cara pakai","bizEmpty":"Tidak ada kalimat yang cocok dengan filter itu.","bizCat_email":"Email & Pesan","bizCat_meeting":"Rapat & Laporan","bizCat_schedule":"Jadwal & Penolakan","bizCat_negotiation":"Negosiasi & Permintaan","bizCat_titles":"Jabatan & Sapaan Hormat","humHeroKicker":"😂 HUMOR & MAKNA TERSEMBUNYI · 300 KALIMAT","humHeroTitle":"Apa yang sebenarnya dimaksud orang Korea","humHeroSub":"300 kalimat berisi nunchi, ironi, candaan, dan penolakan halus — makna permukaan dan makna asli berdampingan.","humHeroStats":"300 kalimat · 6 kategori · 30 contoh","humCountTpl":"{n} kalimat","humMetaHint":"30 kalimat contoh bisa dicoba · 270 lagi dengan Pro","humMetaPro":"Semua 300 kalimat terbuka dengan Pro","humDataNote":"Makna permukaan, makna asli, dan poin nunchi ditampilkan dalam bahasa Inggris.","humProNoteT":"Buka 270 kalimat lainnya dengan Pro","humProNoteS":"30 kalimat contoh terbuka untuk dicoba — 270 lagi di 6 kategori.","humLockAria":"Buka kalimat ini dan 269 lainnya dengan MalPop Pro","humSurfaceTag":"👀 Makna permukaan","humRealTag":"💡 Maksud sebenarnya","humNunchiTag":"👃 Poin nunchi","humEmpty":"Tidak ada kalimat yang cocok dengan filter itu.","humCat_nunchi":"Nunchi","humCat_irony":"Ironi","humCat_banter":"Candaan & Godaan","humCat_softno":"Penolakan halus","humCat_idiom":"Idiom","humCat_social":"Kehidupan sosial","litHeroKicker":"🔄 HARFIAH vs ALAMI · 200 PASANG","litHeroTitle":"Jangan terjemahkan kata per kata","litHeroSub":"200 pasang — bahasa Korea harfiah yang canggung dan bahasa Korea alami, dengan satu baris alasannya.","litHeroStats":"200 pasang · 5 kategori · 20 contoh","litCountTpl":"{n} pasang","litMetaHint":"20 pasang contoh bisa dicoba · 180 lagi dengan Pro","litMetaPro":"Semua 200 pasang terbuka dengan Pro","litDataNote":"Penjelasan ditampilkan dalam bahasa Inggris.","litProNoteT":"Buka 180 pasang lainnya dengan Pro","litProNoteS":"20 pasang contoh terbuka untuk dicoba — 180 lagi di 5 kategori.","litLockAria":"Buka pasangan ini dan 179 lainnya dengan MalPop Pro","litWrongTag":"❌ Harfiah (terdengar aneh)","litRightTag":"✅ Bahasa Korea alami","litWhyTag":"💡 Kenapa","litEmpty":"Tidak ada pasangan yang cocok dengan filter itu.","litCat_grammar":"Partikel & Tata Bahasa","litCat_honorific":"Bentuk Hormat","litCat_wordorder":"Urutan & Penghilangan","litCat_vocab":"Pilihan Kata","litCat_idiom":"Ungkapan Alami","emgKicker":"🆘 NOMOR DARURAT · KETUK UNTUK MENELPON","emgTitle":"Nomor darurat yang berfungsi di Korea","emgSub":"Ketuk nomor untuk membuka panggilan telepon — berfungsi dari ponsel apa pun di Korea.","emgPolice":"Polisi","emgPoliceSub":"Kejahatan, ponsel hilang, darurat","emgFire":"Pemadam Kebakaran & Ambulans","emgFireSub":"Kebakaran, penyelamatan, ambulans","emgMedical":"Penyakit & Konsultasi Medis","emgMedicalSub":"Konsultasi medis & infeksi 24 jam","emgTravel":"Hotline Wisata Korea · 24 jam","emgTravelSub":"Penerjemahan & bantuan wisata 24 jam","emgTravelAbroad":"Dari luar negeri: +82-2-1330","emgDirectory":"Informasi Nomor Lokal","emgDirectorySub":"Nomor telepon lokal","emgLanNote":"1330 melayani 24 jam dalam bahasa Korea, Inggris, Jepang, Mandarin, Rusia, Vietnam, Thailand, dan Melayu — dan bisa menyambungkanmu ke 119 atau polisi wisata.","emgTap":"Ketuk untuk menelpon","wgKicker":"📱 WALLPAPER DARURAT PERJALANAN · 9:16","wgTitle":"Layar kunci darurat Korea-mu","wgSub":"Buat gambar layar kunci 1080 × 1920 berisi nomor darurat Korea dan kalimat yang kamu butuhkan — bagian atas dibiarkan kosong untuk jam.","wgOptLabel":"Kalimat yang ditampilkan di wallpaper","wgOptPeanut":"🥜 Tanpa kacang","wgOptPork":"🐷 Tanpa babi","wgOptSeafood":"🦐 Tanpa makanan laut","wgOptMild":"🌶️ Jangan pedas","wgOptVeg":"🥗 Vegetarian (tanpa daging & ikan)","wgAddrLabel":"Alamat atau nama hotel (opsional)","wgAddrPh":"mis. 123 Sejong-daero, Jung-gu, Seoul","wgAddrHint":"Ditampilkan bersama '이 주소로 가 주세요' (Antar saya ke alamat ini). Kosongkan untuk melewati.","wgDownload":"📱 Unduh Wallpaper Layar Kunci 9:16","wgShare":"📤 Bagikan ke teman perjalanan","wgShareTitle":"Wallpaper Darurat MalPop Korea","wgShareText":"Nomor darurat Korea + kalimat alergi untuk layar kuncimu — korean.malpop.com","wgPreviewAlt":"Pratinjau wallpaper layar kunci darurat Korea 9:16","wgHint":"PNG 1080 × 1920 · dibuat di perangkatmu, tidak ada yang diunggah.","wgSaved":"Wallpaper disimpan sebagai malpop-korea-emergency-wallpaper.png","wgShared":"Wallpaper siap — pilih siapa yang mau dikirimi.","wgShareFallback":"Berbagi tidak tersedia di perangkat ini, jadi PNG disimpan sebagai gantinya.","wgFail":"Tidak bisa membuat gambar di perangkat ini. Coba browser lain.","seTabBusiness":"Bisnis","seTabHumor":"Humor","seTabLiteral":"Alami"},
    "vi": {"tabBusiness":"💼 Công sở (140)","tabHumor":"😂 Hài hước (300)","tabLiteral":"🔄 Tự nhiên (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Lặp ×3","pLoopAria":"Phát 3 lần liên tiếp","pBmAdd":"🔖 Lưu","pBmOn":"🔖 Đã lưu","pBmAria":"Lưu câu này vào dấu trang","pBmToast":"Đã lưu vào dấu trang — lưu trong trình duyệt này.","pBmToastOff":"Đã bỏ dấu trang.","pSample":"XEM THỬ","srcBusiness":"Công sở","srcHumor":"Hài hước","srcLiteral":"Tự nhiên","bizHeroKicker":"💼 TIẾNG HÀN CÔNG SỞ · 140 CÂU","bizHeroTitle":"Tiếng Hàn công sở nghe tự nhiên nơi làm việc","bizHeroSub":"140 câu công sở — email & tin nhắn, họp & báo cáo, lịch & từ chối, đàm phán & nhờ vả, chức danh & kính ngữ.","bizHeroStats":"140 câu · 5 nhóm · 20 câu xem thử","bizCountTpl":"{n} câu","bizMetaHint":"20 câu xem thử · 120 câu nữa với Pro","bizMetaPro":"Đã mở khóa cả 140 câu với Pro","bizDataNote":"Mẹo sử dụng được hiển thị bằng tiếng Anh.","bizProNoteT":"Mở khóa 120 câu còn lại với Pro","bizProNoteS":"20 câu xem thử đang mở — 120 câu nữa thuộc 5 nhóm công sở.","bizLockAria":"Mở khóa câu này và 119 câu nữa với MalPop Pro","bizTipTag":"💡 Cách dùng","bizEmpty":"Không có câu nào khớp bộ lọc đó.","bizCat_email":"Email & Tin nhắn","bizCat_meeting":"Họp & Báo cáo","bizCat_schedule":"Lịch & Từ chối","bizCat_negotiation":"Đàm phán & Nhờ vả","bizCat_titles":"Chức danh & Kính ngữ","humHeroKicker":"😂 HÀI HƯỚC & ẨN Ý · 300 CÂU","humHeroTitle":"Người Hàn thực sự muốn nói gì","humHeroSub":"300 câu về nunchi, nói ngược, đùa giỡn và từ chối khéo — nghĩa bề mặt và nghĩa thật đặt cạnh nhau.","humHeroStats":"300 câu · 6 nhóm · 30 câu xem thử","humCountTpl":"{n} câu","humMetaHint":"30 câu xem thử · 270 câu nữa với Pro","humMetaPro":"Đã mở khóa cả 300 câu với Pro","humDataNote":"Nghĩa bề mặt, nghĩa thật và điểm nunchi được hiển thị bằng tiếng Anh.","humProNoteT":"Mở khóa 270 câu còn lại với Pro","humProNoteS":"30 câu xem thử đang mở — 270 câu nữa thuộc 6 nhóm.","humLockAria":"Mở khóa câu này và 269 câu nữa với MalPop Pro","humSurfaceTag":"👀 Nghĩa bề mặt","humRealTag":"💡 Ý thật sự","humNunchiTag":"👃 Điểm nunchi","humEmpty":"Không có câu nào khớp bộ lọc đó.","humCat_nunchi":"Nunchi","humCat_irony":"Nói ngược","humCat_banter":"Đùa giỡn","humCat_softno":"Từ chối khéo","humCat_idiom":"Thành ngữ","humCat_social":"Đời sống xã hội","litHeroKicker":"🔄 DỊCH SÁT vs TỰ NHIÊN · 200 CẶP","litHeroTitle":"Đừng dịch từng chữ","litHeroSub":"200 cặp — tiếng Hàn dịch sát nghe gượng và tiếng Hàn tự nhiên, kèm một dòng lý do.","litHeroStats":"200 cặp · 5 nhóm · 20 cặp xem thử","litCountTpl":"{n} cặp","litMetaHint":"20 cặp xem thử · 180 cặp nữa với Pro","litMetaPro":"Đã mở khóa cả 200 cặp với Pro","litDataNote":"Giải thích được hiển thị bằng tiếng Anh.","litProNoteT":"Mở khóa 180 cặp còn lại với Pro","litProNoteS":"20 cặp xem thử đang mở — 180 cặp nữa thuộc 5 nhóm.","litLockAria":"Mở khóa cặp này và 179 cặp nữa với MalPop Pro","litWrongTag":"❌ Dịch sát (nghe gượng)","litRightTag":"✅ Tiếng Hàn tự nhiên","litWhyTag":"💡 Vì sao","litEmpty":"Không có cặp nào khớp bộ lọc đó.","litCat_grammar":"Tiểu từ & Ngữ pháp","litCat_honorific":"Kính ngữ","litCat_wordorder":"Trật tự & Lược bỏ","litCat_vocab":"Chọn từ","litCat_idiom":"Cách nói tự nhiên","emgKicker":"🆘 SỐ KHẨN CẤP · CHẠM ĐỂ GỌI","emgTitle":"Số khẩn cấp gọi được tại Hàn Quốc","emgSub":"Chạm vào số để mở bàn phím điện thoại — dùng được trên mọi điện thoại tại Hàn Quốc.","emgPolice":"Cảnh sát","emgPoliceSub":"Tội phạm, mất điện thoại, khẩn cấp","emgFire":"Cứu hỏa & Cấp cứu","emgFireSub":"Hỏa hoạn, cứu hộ, xe cấp cứu","emgMedical":"Bệnh & Tư vấn Y tế","emgMedicalSub":"Tư vấn y tế & bệnh truyền nhiễm 24h","emgTravel":"Đường dây du lịch Hàn Quốc · 24h","emgTravelSub":"Phiên dịch & hỗ trợ du lịch 24h","emgTravelAbroad":"Từ nước ngoài: +82-2-1330","emgDirectory":"Tra cứu số điện thoại địa phương","emgDirectorySub":"Số điện thoại địa phương","emgLanNote":"1330 trực 24h bằng tiếng Hàn, Anh, Nhật, Trung, Nga, Việt, Thái và Mã Lai — và có thể kết nối bạn với 119 hoặc cảnh sát du lịch.","emgTap":"Chạm để gọi","wgKicker":"📱 HÌNH NỀN KHẨN CẤP KHI ĐI DU LỊCH · 9:16","wgTitle":"Màn hình khóa khẩn cấp cho Hàn Quốc","wgSub":"Tạo ảnh màn hình khóa 1080 × 1920 với số khẩn cấp Hàn Quốc và những câu bạn cần — phần trên để trống cho đồng hồ.","wgOptLabel":"Câu hiển thị trên hình nền","wgOptPeanut":"🥜 Không đậu phộng","wgOptPork":"🐷 Không thịt heo","wgOptSeafood":"🦐 Không hải sản","wgOptMild":"🌶️ Không cay","wgOptVeg":"🥗 Ăn chay (không thịt, không cá)","wgAddrLabel":"Địa chỉ hoặc tên khách sạn (tùy chọn)","wgAddrPh":"vd. 123 Sejong-daero, Jung-gu, Seoul","wgAddrHint":"Hiển thị cùng '이 주소로 가 주세요' (Làm ơn đưa tôi đến địa chỉ này). Để trống để bỏ qua.","wgDownload":"📱 Tải hình nền khóa màn hình 9:16","wgShare":"📤 Chia sẻ với bạn đồng hành","wgShareTitle":"Hình nền khẩn cấp MalPop Hàn Quốc","wgShareText":"Số khẩn cấp Hàn Quốc + câu dị ứng cho màn hình khóa — korean.malpop.com","wgPreviewAlt":"Xem trước hình nền khóa màn hình khẩn cấp Hàn Quốc 9:16","wgHint":"PNG 1080 × 1920 · tạo ngay trên thiết bị, không tải gì lên.","wgSaved":"Đã lưu hình nền thành malpop-korea-emergency-wallpaper.png","wgShared":"Hình nền đã sẵn sàng — chọn người muốn gửi.","wgShareFallback":"Thiết bị này không hỗ trợ chia sẻ, nên PNG đã được lưu thay thế.","wgFail":"Không thể tạo ảnh trên thiết bị này. Hãy thử trình duyệt khác.","seTabBusiness":"Công sở","seTabHumor":"Hài hước","seTabLiteral":"Tự nhiên"},
    "th": {"tabBusiness":"💼 ธุรกิจ (140)","tabHumor":"😂 อารมณ์ขัน (300)","tabLiteral":"🔄 เป็นธรรมชาติ (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 เล่นซ้ำ ×3","pLoopAria":"เล่นต่อเนื่อง 3 ครั้ง","pBmAdd":"🔖 บันทึก","pBmOn":"🔖 บันทึกแล้ว","pBmAria":"บันทึกประโยคนี้","pBmToast":"บันทึกแล้ว — เก็บไว้ในเบราว์เซอร์นี้","pBmToastOff":"ลบบุ๊กมาร์กแล้ว","pSample":"ตัวอย่าง","srcBusiness":"ธุรกิจ","srcHumor":"อารมณ์ขัน","srcLiteral":"เป็นธรรมชาติ","bizHeroKicker":"💼 ภาษาเกาหลีธุรกิจ · 140 ประโยค","bizHeroTitle":"ภาษาเกาหลีธุรกิจที่ฟังดูเป็นธรรมชาติในที่ทำงาน","bizHeroSub":"140 ประโยคในที่ทำงาน — อีเมลและแชต การประชุมและรายงาน ตารางเวลาและการปฏิเสธ การเจรจาและการขอร้อง ตำแหน่งและคำสุภาพ","bizHeroStats":"140 ประโยค · 5 หมวด · 20 ตัวอย่าง","bizCountTpl":"{n} ประโยค","bizMetaHint":"20 ประโยคทดลองได้ · อีก 120 ด้วย Pro","bizMetaPro":"ปลดล็อกครบทั้ง 140 ประโยคด้วย Pro","bizDataNote":"เคล็ดลับการใช้แสดงเป็นภาษาอังกฤษ","bizProNoteT":"ปลดล็อกอีก 120 ประโยคด้วย Pro","bizProNoteS":"20 ประโยคตัวอย่างเปิดให้ทดลอง — อีก 120 อยู่ใน 5 หมวดที่ทำงาน","bizLockAria":"ปลดล็อกประโยคนี้และอีก 119 ด้วย MalPop Pro","bizTipTag":"💡 วิธีใช้","bizEmpty":"ไม่มีประโยคที่ตรงกับตัวกรองนี้","bizCat_email":"อีเมลและแชต","bizCat_meeting":"การประชุมและรายงาน","bizCat_schedule":"ตารางเวลาและการปฏิเสธ","bizCat_negotiation":"การเจรจาและการขอร้อง","bizCat_titles":"ตำแหน่งและคำสุภาพ","humHeroKicker":"😂 อารมณ์ขันและความหมายแฝง · 300 ประโยค","humHeroTitle":"สิ่งที่คนเกาหลีหมายถึงจริง ๆ","humHeroSub":"300 ประโยคทั้งนุนชิ การพูดประชด การเล่นมุก และการปฏิเสธแบบนุ่มนวล — ความหมายผิวเผินกับความหมายจริงวางคู่กัน","humHeroStats":"300 ประโยค · 6 หมวด · 30 ตัวอย่าง","humCountTpl":"{n} ประโยค","humMetaHint":"30 ประโยคทดลองได้ · อีก 270 ด้วย Pro","humMetaPro":"ปลดล็อกครบทั้ง 300 ประโยคด้วย Pro","humDataNote":"ความหมายผิวเผิน ความหมายจริง และจุดนุนชิแสดงเป็นภาษาอังกฤษ","humProNoteT":"ปลดล็อกอีก 270 ประโยคด้วย Pro","humProNoteS":"30 ประโยคตัวอย่างเปิดให้ทดลอง — อีก 270 อยู่ใน 6 หมวด","humLockAria":"ปลดล็อกประโยคนี้และอีก 269 ด้วย MalPop Pro","humSurfaceTag":"👀 ความหมายผิวเผิน","humRealTag":"💡 ความหมายจริง","humNunchiTag":"👃 จุดนุนชิ","humEmpty":"ไม่มีประโยคที่ตรงกับตัวกรองนี้","humCat_nunchi":"นุนชิ","humCat_irony":"พูดประชด","humCat_banter":"มุกขำ ๆ","humCat_softno":"ปฏิเสธแบบนุ่มนวล","humCat_idiom":"สำนวน","humCat_social":"ชีวิตสังคมนัดหมาย","litHeroKicker":"🔄 แปลตรงตัว vs เป็นธรรมชาติ · 200 คู่","litHeroTitle":"อย่าแปลทีละคำ","litHeroSub":"200 คู่ — ภาษาเกาหลีแปลตรงตัวที่ฟังดูไม่เป็นธรรมชาติ กับภาษาเกาหลีที่เป็นธรรมชาติ พร้อมเหตุผลหนึ่งบรรทัด","litHeroStats":"200 คู่ · 5 หมวด · 20 ตัวอย่าง","litCountTpl":"{n} คู่","litMetaHint":"20 คู่ทดลองได้ · อีก 180 ด้วย Pro","litMetaPro":"ปลดล็อกครบทั้ง 200 คู่ด้วย Pro","litDataNote":"คำอธิบายแสดงเป็นภาษาอังกฤษ","litProNoteT":"ปลดล็อกอีก 180 คู่ด้วย Pro","litProNoteS":"20 คู่ตัวอย่างเปิดให้ทดลอง — อีก 180 อยู่ใน 5 หมวด","litLockAria":"ปลดล็อกคู่นี้และอีก 179 ด้วย MalPop Pro","litWrongTag":"❌ แปลตรงตัว (ฟังดูแปลก)","litRightTag":"✅ ภาษาเกาหลีเป็นธรรมชาติ","litWhyTag":"💡 เพราะอะไร","litEmpty":"ไม่มีคู่ที่ตรงกับตัวกรองนี้","litCat_grammar":"คำช่วยและไวยากรณ์","litCat_honorific":"คำสุภาพ","litCat_wordorder":"ลำดับคำและการละคำ","litCat_vocab":"การเลือกคำ","litCat_idiom":"สำนวนที่เป็นธรรมชาติ","emgKicker":"🆘 เบอร์ฉุกเฉิน · แตะเพื่อโทร","emgTitle":"เบอร์ฉุกเฉินที่ใช้ได้ในเกาหลี","emgSub":"แตะที่เบอร์เพื่อเปิดแป้นโทรศัพท์ — ใช้ได้จากโทรศัพท์ทุกเครื่องในเกาหลี","emgPolice":"ตำรวจ","emgPoliceSub":"อาชญากรรม โทรศัพท์หาย ฉุกเฉิน","emgFire":"ดับเพลิงและรถพยาบาล","emgFireSub":"ไฟไหม้ กู้ภัย รถพยาบาล","emgMedical":"โรคและคำปรึกษาทางการแพทย์","emgMedicalSub":"ปรึกษาการแพทย์และโรคติดเชื้อ 24 ชม.","emgTravel":"สายด่วนท่องเที่ยวเกาหลี · 24 ชม.","emgTravelSub":"ล่ามและช่วยเหลือนักท่องเที่ยว 24 ชม.","emgTravelAbroad":"จากต่างประเทศ: +82-2-1330","emgDirectory":"สอบถามเบอร์โทรในพื้นที่","emgDirectorySub":"เบอร์โทรในพื้นที่","emgLanNote":"1330 ให้บริการ 24 ชม. เป็นภาษาเกาหลี อังกฤษ ญี่ปุ่น จีน รัสเซีย เวียดนาม ไทย และมาเลย์ — และต่อสายถึง 119 หรือตำรวจท่องเที่ยวได้","emgTap":"แตะเพื่อโทร","wgKicker":"📱 วอลเปเปอร์ฉุกเฉินสำหรับเดินทาง · 9:16","wgTitle":"หน้าจอล็อกฉุกเฉินเกาหลีของคุณ","wgSub":"สร้างภาพหน้าจอล็อก 1080 × 1920 พร้อมเบอร์ฉุกเฉินเกาหลีและประโยคที่ต้องใช้ — ส่วนบนเว้นว่างไว้ให้นาฬิกา","wgOptLabel":"ประโยคที่จะแสดงบนวอลเปเปอร์","wgOptPeanut":"🥜 ไม่ใส่ถั่วลิสง","wgOptPork":"🐷 ไม่ใส่หมู","wgOptSeafood":"🦐 ไม่ใส่อาหารทะเล","wgOptMild":"🌶️ ไม่เผ็ด","wgOptVeg":"🥗 มังสวิรัติ (ไม่เนื้อ ไม่ปลา)","wgAddrLabel":"ที่อยู่หรือชื่อโรงแรม (ไม่บังคับ)","wgAddrPh":"เช่น 123 Sejong-daero, Jung-gu, Seoul","wgAddrHint":"จะแสดงพร้อม '이 주소로 가 주세요' (พาไปที่อยู่นี้ครับ/ค่ะ) เว้นว่างเพื่อข้าม","wgDownload":"📱 ดาวน์โหลดวอลเปเปอร์ล็อกหน้าจอ 9:16","wgShare":"📤 แชร์ให้เพื่อนร่วมทาง","wgShareTitle":"วอลเปเปอร์ฉุกเฉิน MalPop เกาหลี","wgShareText":"เบอร์ฉุกเฉินเกาหลี + ประโยคแพ้อาหารสำหรับหน้าจอล็อก — korean.malpop.com","wgPreviewAlt":"ตัวอย่างวอลเปเปอร์หน้าจอล็อกฉุกเฉินเกาหลี 9:16","wgHint":"PNG 1080 × 1920 · สร้างบนอุปกรณ์ของคุณ ไม่มีการอัปโหลด","wgSaved":"บันทึกวอลเปเปอร์เป็น malpop-korea-emergency-wallpaper.png แล้ว","wgShared":"วอลเปเปอร์พร้อมแล้ว — เลือกคนที่จะส่งให้","wgShareFallback":"อุปกรณ์นี้ไม่รองรับการแชร์ จึงบันทึกเป็น PNG แทน","wgFail":"สร้างภาพบนอุปกรณ์นี้ไม่ได้ ลองใช้เบราว์เซอร์อื่น","seTabBusiness":"ธุรกิจ","seTabHumor":"อารมณ์ขัน","seTabLiteral":"เป็นธรรมชาติ"},
    "pt": {"tabBusiness":"💼 Negócios (140)","tabHumor":"😂 Humor (300)","tabLiteral":"🔄 Natural (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Repetir ×3","pLoopAria":"Tocar 3 vezes seguidas","pBmAdd":"🔖 Salvar","pBmOn":"🔖 Salvo","pBmAria":"Salvar esta frase nos favoritos","pBmToast":"Salvo nos favoritos — guardado neste navegador.","pBmToastOff":"Removido dos favoritos.","pSample":"AMOSTRA","srcBusiness":"Negócios","srcHumor":"Humor","srcLiteral":"Natural","bizHeroKicker":"💼 COREANO DE NEGÓCIOS · 140 FRASES","bizHeroTitle":"Coreano de trabalho que soa natural","bizHeroSub":"140 frases de trabalho — e-mails e mensagens, reuniões e relatórios, agenda e recusas, negociação e pedidos, cargos e tratamentos.","bizHeroStats":"140 frases · 5 categorias · 20 amostras","bizCountTpl":"{n} frases","bizMetaHint":"20 frases de amostra abertas para testar · 120 mais com Pro","bizMetaPro":"As 140 frases liberadas com Pro","bizDataNote":"As dicas de uso são exibidas em inglês.","bizProNoteT":"Libere as outras 120 frases com Pro","bizProNoteS":"20 frases de amostra abertas para testar — 120 mais em 5 categorias de trabalho.","bizLockAria":"Libere esta frase e mais 119 com MalPop Pro","bizTipTag":"💡 Como usar","bizEmpty":"Nenhuma frase corresponde a esse filtro.","bizCat_email":"E-mail e mensagens","bizCat_meeting":"Reuniões e relatórios","bizCat_schedule":"Agenda e recusas","bizCat_negotiation":"Negociação e pedidos","bizCat_titles":"Cargos e tratamentos","humHeroKicker":"😂 HUMOR E SIGNIFICADO OCULTO · 300 FRASES","humHeroTitle":"O que os coreanos realmente querem dizer","humHeroSub":"300 frases de nunchi, ironia, brincadeiras e recusas sutis — o significado de superfície e o real, lado a lado.","humHeroStats":"300 frases · 6 categorias · 30 amostras","humCountTpl":"{n} frases","humMetaHint":"30 frases de amostra abertas para testar · 270 mais com Pro","humMetaPro":"As 300 frases liberadas com Pro","humDataNote":"Significados de superfície, o significado real e as notas de nunchi são exibidos em inglês.","humProNoteT":"Libere as outras 270 frases com Pro","humProNoteS":"30 frases de amostra abertas para testar — 270 mais em 6 categorias.","humLockAria":"Libere esta frase e mais 269 com MalPop Pro","humSurfaceTag":"👀 Significado de superfície","humRealTag":"💡 O que realmente querem dizer","humNunchiTag":"👃 Ponto de nunchi","humEmpty":"Nenhuma frase corresponde a esse filtro.","humCat_nunchi":"Nunchi","humCat_irony":"Ironia","humCat_banter":"Brincadeiras e piadas","humCat_softno":"Recusa sutil","humCat_idiom":"Expressões","humCat_social":"Vida social","litHeroKicker":"🔄 LITERAL vs NATURAL · 200 PARES","litHeroTitle":"Não traduza palavra por palavra","litHeroSub":"200 pares — o coreano literal que soa estranho e o coreano natural, com uma linha explicando por quê.","litHeroStats":"200 pares · 5 categorias · 20 amostras","litCountTpl":"{n} pares","litMetaHint":"20 pares de amostra abertos para testar · 180 mais com Pro","litMetaPro":"Os 200 pares liberados com Pro","litDataNote":"As explicações são exibidas em inglês.","litProNoteT":"Libere os outros 180 pares com Pro","litProNoteS":"20 pares de amostra abertos para testar — 180 mais em 5 categorias.","litLockAria":"Libere este par e mais 179 com MalPop Pro","litWrongTag":"❌ Literal (soa estranho)","litRightTag":"✅ Coreano natural","litWhyTag":"💡 Por quê","litEmpty":"Nenhum par corresponde a esse filtro.","litCat_grammar":"Partículas e gramática","litCat_honorific":"Tratamentos honoríficos","litCat_wordorder":"Ordem e omissão","litCat_vocab":"Escolha de palavra","litCat_idiom":"Fraseado natural","emgKicker":"🆘 TELEFONES DE EMERGÊNCIA · TOQUE PARA LIGAR","emgTitle":"Telefones de emergência que funcionam na Coreia","emgSub":"Toque em um número para abrir o discador — funciona em qualquer telefone na Coreia.","emgPolice":"Polícia","emgPoliceSub":"Crimes, celular perdido, emergências","emgFire":"Bombeiros e ambulância","emgFireSub":"Incêndio, resgate, ambulância","emgMedical":"Doenças e orientação médica","emgMedicalSub":"Orientação médica e infecciosa 24 h","emgTravel":"Linha turística da Coreia · 24 h","emgTravelSub":"Interpretação e ajuda ao viajante 24 h","emgTravelAbroad":"Do exterior: +82-2-1330","emgDirectory":"Informação de telefones locais","emgDirectorySub":"Números de telefone locais","emgLanNote":"O 1330 atende 24 horas em coreano, inglês, japonês, chinês, russo, vietnamita, tailandês e malaio — e pode conectar você ao 119 ou à polícia turística.","emgTap":"Toque para ligar","wgKicker":"📱 PAPEL DE PAREDE DE EMERGÊNCIA · 9:16","wgTitle":"Sua tela de bloqueio de emergência para a Coreia","wgSub":"Crie uma imagem de bloqueio 1080 × 1920 com os telefones de emergência da Coreia e as frases que você precisa — o topo fica livre para o relógio.","wgOptLabel":"Frases para mostrar no papel de parede","wgOptPeanut":"🥜 Sem amendoim","wgOptPork":"🐷 Sem carne de porco","wgOptSeafood":"🦐 Sem frutos do mar","wgOptMild":"🌶️ Não picante","wgOptVeg":"🥗 Vegetariano (sem carne nem peixe)","wgAddrLabel":"Endereço ou nome do hotel (opcional)","wgAddrPh":"ex.: 123 Sejong-daero, Jung-gu, Seul","wgAddrHint":"Aparece com '이 주소로 가 주세요' (Leve-me a este endereço). Deixe vazio para omitir.","wgDownload":"📱 Baixar papel de parede de bloqueio 9:16","wgShare":"📤 Compartilhar com o companheiro de viagem","wgShareTitle":"Papel de parede de emergência MalPop Coreia","wgShareText":"Telefones de emergência da Coreia + frases de alergia para a tela de bloqueio — korean.malpop.com","wgPreviewAlt":"Prévia do papel de parede de bloqueio de emergência 9:16 da Coreia","wgHint":"PNG 1080 × 1920 · feito no seu aparelho, nada é enviado.","wgSaved":"Papel de parede salvo como malpop-korea-emergency-wallpaper.png","wgShared":"Papel de parede pronto — escolha para quem enviar.","wgShareFallback":"O compartilhamento não está disponível neste aparelho, então o PNG foi salvo.","wgFail":"Não foi possível criar a imagem neste aparelho. Tente outro navegador.","seTabBusiness":"Negócios","seTabHumor":"Humor","seTabLiteral":"Natural"},
    "fr": {"tabBusiness":"💼 Affaires (140)","tabHumor":"😂 Humour (300)","tabLiteral":"🔄 Naturel (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Boucle ×3","pLoopAria":"Lire 3 fois de suite","pBmAdd":"🔖 Favori","pBmOn":"🔖 Enregistré","pBmAria":"Ajouter cette phrase aux favoris","pBmToast":"Ajouté aux favoris — enregistré dans ce navigateur.","pBmToastOff":"Retiré des favoris.","pSample":"APERÇU","srcBusiness":"Affaires","srcHumor":"Humour","srcLiteral":"Naturel","bizHeroKicker":"💼 CORÉEN DES AFFAIRES · 140 PHRASES","bizHeroTitle":"Un coréen professionnel qui sonne juste au travail","bizHeroSub":"140 phrases de bureau — e-mails et messagerie, réunions et rapports, plannings et refus, négociation et demandes, titres et formules de politesse.","bizHeroStats":"140 phrases · 5 catégories · 20 aperçus","bizCountTpl":"{n} phrases","bizMetaHint":"20 phrases d'aperçu à essayer · 120 de plus avec Pro","bizMetaPro":"Les 140 phrases débloquées avec Pro","bizDataNote":"Les conseils d'usage sont affichés en anglais.","bizProNoteT":"Débloquez les 120 autres phrases avec Pro","bizProNoteS":"20 phrases d'aperçu ouvertes à l'essai — 120 de plus dans 5 catégories de bureau.","bizLockAria":"Débloquez cette phrase et 119 autres avec MalPop Pro","bizTipTag":"💡 Comment l'utiliser","bizEmpty":"Aucune phrase ne correspond à ce filtre.","bizCat_email":"E-mail et messagerie","bizCat_meeting":"Réunions et rapports","bizCat_schedule":"Plannings et refus","bizCat_negotiation":"Négociation et demandes","bizCat_titles":"Titres et formules de politesse","humHeroKicker":"😂 HUMOUR ET SENS CACHÉ · 300 PHRASES","humHeroTitle":"Ce que les Coréens veulent vraiment dire","humHeroSub":"300 phrases de nunchi, d'ironie, de blagues et de refus polis — le sens de surface et le vrai sens, côte à côte.","humHeroStats":"300 phrases · 6 catégories · 30 aperçus","humCountTpl":"{n} phrases","humMetaHint":"30 phrases d'aperçu à essayer · 270 de plus avec Pro","humMetaPro":"Les 300 phrases débloquées avec Pro","humDataNote":"Les sens de surface, le vrai sens et les notes de nunchi sont affichés en anglais.","humProNoteT":"Débloquez les 270 autres phrases avec Pro","humProNoteS":"30 phrases d'aperçu ouvertes à l'essai — 270 de plus dans 6 catégories.","humLockAria":"Débloquez cette phrase et 269 autres avec MalPop Pro","humSurfaceTag":"👀 Sens de surface","humRealTag":"💡 Ce qu'ils veulent vraiment dire","humNunchiTag":"👃 Point de nunchi","humEmpty":"Aucune phrase ne correspond à ce filtre.","humCat_nunchi":"Nunchi","humCat_irony":"Ironie","humCat_banter":"Blagues et taquineries","humCat_softno":"Refus poli","humCat_idiom":"Expressions","humCat_social":"Vie sociale","litHeroKicker":"🔄 LITTÉRAL vs NATUREL · 200 PAIRES","litHeroTitle":"Ne traduisez pas mot à mot","litHeroSub":"200 paires — le coréen littéral qui sonne faux et le coréen naturel, avec une ligne d'explication.","litHeroStats":"200 paires · 5 catégories · 20 aperçus","litCountTpl":"{n} paires","litMetaHint":"20 paires d'aperçu à essayer · 180 de plus avec Pro","litMetaPro":"Les 200 paires débloquées avec Pro","litDataNote":"Les explications sont affichées en anglais.","litProNoteT":"Débloquez les 180 autres paires avec Pro","litProNoteS":"20 paires d'aperçu ouvertes à l'essai — 180 de plus dans 5 catégories.","litLockAria":"Débloquez cette paire et 179 autres avec MalPop Pro","litWrongTag":"❌ Littéral (sonne faux)","litRightTag":"✅ Coréen naturel","litWhyTag":"💡 Pourquoi","litEmpty":"Aucune paire ne correspond à ce filtre.","litCat_grammar":"Particules et grammaire","litCat_honorific":"Formules de politesse","litCat_wordorder":"Ordre et omission","litCat_vocab":"Choix du mot","litCat_idiom":"Tournure naturelle","emgKicker":"🆘 NUMÉROS D'URGENCE · TOUCHEZ POUR APPELER","emgTitle":"Les numéros d'urgence qui marchent en Corée","emgSub":"Touchez un numéro pour ouvrir le clavier téléphonique — fonctionne sur tout téléphone en Corée.","emgPolice":"Police","emgPoliceSub":"Crimes, téléphone perdu, urgences","emgFire":"Pompiers et ambulance","emgFireSub":"Incendie, secours, ambulance","emgMedical":"Maladies et conseil médical","emgMedicalSub":"Conseil médical et maladies infectieuses 24 h","emgTravel":"Ligne touristique de Corée · 24 h","emgTravelSub":"Interprétation et aide aux voyageurs 24 h","emgTravelAbroad":"Depuis l'étranger : +82-2-1330","emgDirectory":"Renseignements téléphoniques locaux","emgDirectorySub":"Numéros de téléphone locaux","emgLanNote":"Le 1330 répond 24 h/24 en coréen, anglais, japonais, chinois, russe, vietnamien, thaï et malais — et peut vous mettre en relation avec le 119 ou la police touristique.","emgTap":"Touchez pour appeler","wgKicker":"📱 FOND D'ÉCRAN D'URGENCE VOYAGE · 9:16","wgTitle":"Votre écran de verrouillage d'urgence pour la Corée","wgSub":"Créez une image de verrouillage 1080 × 1920 avec les numéros d'urgence coréens et les phrases utiles — le haut reste libre pour l'horloge.","wgOptLabel":"Phrases à afficher sur votre fond d'écran","wgOptPeanut":"🥜 Sans arachides","wgOptPork":"🐷 Sans porc","wgOptSeafood":"🦐 Sans fruits de mer","wgOptMild":"🌶️ Pas épicé","wgOptVeg":"🥗 Végétarien (sans viande ni poisson)","wgAddrLabel":"Adresse ou nom de l'hôtel (facultatif)","wgAddrPh":"ex. 123 Sejong-daero, Jung-gu, Séoul","wgAddrHint":"Affiché avec '이 주소로 가 주세요' (Merci de m'emmener à cette adresse). Laissez vide pour l'omettre.","wgDownload":"📱 Télécharger le fond d'écran de verrouillage 9:16","wgShare":"📤 Partager avec un compagnon de voyage","wgShareTitle":"Fond d'écran d'urgence MalPop Corée","wgShareText":"Numéros d'urgence coréens + phrases d'allergie sur votre écran de verrouillage — korean.malpop.com","wgPreviewAlt":"Aperçu du fond d'écran de verrouillage d'urgence 9:16 Corée","wgHint":"PNG 1080 × 1920 · créé sur votre appareil, rien n'est envoyé.","wgSaved":"Fond d'écran enregistré sous malpop-korea-emergency-wallpaper.png","wgShared":"Fond d'écran prêt — choisissez à qui l'envoyer.","wgShareFallback":"Le partage n'est pas disponible sur cet appareil, le PNG a donc été enregistré.","wgFail":"Impossible de créer l'image sur cet appareil. Essayez un autre navigateur.","seTabBusiness":"Affaires","seTabHumor":"Humour","seTabLiteral":"Naturel"},
    "de": {"tabBusiness":"💼 Business (140)","tabHumor":"😂 Humor (300)","tabLiteral":"🔄 Natürlich (200)","pListen":"🔊 1.0x","pSlow":"🐢 0.8x","pLoop":"🔁 Schleife ×3","pLoopAria":"Dreimal hintereinander abspielen","pBmAdd":"🔖 Merken","pBmOn":"🔖 Gemerkt","pBmAria":"Diese Zeile merken","pBmToast":"Gemerkt — in diesem Browser gespeichert.","pBmToastOff":"Lesezeichen entfernt.","pSample":"PROBE","srcBusiness":"Business","srcHumor":"Humor","srcLiteral":"Natürlich","bizHeroKicker":"💼 BUSINESS-KOREANISCH · 140 SÄTZE","bizHeroTitle":"Business-Koreanisch, das bei der Arbeit richtig klingt","bizHeroSub":"140 Sätze fürs Büro — E-Mails & Messenger, Meetings & Berichte, Termine & Absagen, Verhandeln & Bitten, Titel & Höflichkeitsformen.","bizHeroStats":"140 Sätze · 5 Kategorien · 20 Proben","bizCountTpl":"{n} Sätze","bizMetaHint":"20 Probensätze zum Ausprobieren · 120 weitere mit Pro","bizMetaPro":"Alle 140 Sätze mit Pro freigeschaltet","bizDataNote":"Anwendungstipps werden auf Englisch angezeigt.","bizProNoteT":"Die anderen 120 Sätze mit Pro freischalten","bizProNoteS":"20 Probensätze sind offen zum Ausprobieren — 120 weitere in 5 Büro-Kategorien.","bizLockAria":"Diesen Satz und 119 weitere mit MalPop Pro freischalten","bizTipTag":"💡 So verwendest du es","bizEmpty":"Keine Sätze passen zu diesem Filter.","bizCat_email":"E-Mail & Messenger","bizCat_meeting":"Meetings & Berichte","bizCat_schedule":"Termine & Absagen","bizCat_negotiation":"Verhandeln & Bitten","bizCat_titles":"Titel & Höflichkeitsformen","humHeroKicker":"😂 HUMOR & VERSTECKTE BEDEUTUNG · 300 SÄTZE","humHeroTitle":"Was Koreaner wirklich meinen","humHeroSub":"300 Sätze voller Nunchi, Ironie, Sprüche und sanfter Absagen — wörtliche Bedeutung und eigentliche Bedeutung nebeneinander.","humHeroStats":"300 Sätze · 6 Kategorien · 30 Proben","humCountTpl":"{n} Sätze","humMetaHint":"30 Probensätze zum Ausprobieren · 270 weitere mit Pro","humMetaPro":"Alle 300 Sätze mit Pro freigeschaltet","humDataNote":"Oberflächenbedeutung, eigentliche Bedeutung und Nunchi-Hinweise werden auf Englisch angezeigt.","humProNoteT":"Die anderen 270 Sätze mit Pro freischalten","humProNoteS":"30 Probensätze sind offen zum Ausprobieren — 270 weitere in 6 Kategorien.","humLockAria":"Diesen Satz und 269 weitere mit MalPop Pro freischalten","humSurfaceTag":"👀 Wörtliche Bedeutung","humRealTag":"💡 Was sie wirklich meinen","humNunchiTag":"👃 Nunchi-Hinweis","humEmpty":"Keine Sätze passen zu diesem Filter.","humCat_nunchi":"Nunchi","humCat_irony":"Ironie","humCat_banter":"Sprüche & Neckerei","humCat_softno":"Sanfte Absage","humCat_idiom":"Redewendungen","humCat_social":"Geselliges Leben","litHeroKicker":"🔄 WÖRTLICH vs NATÜRLICH · 200 PAARE","litHeroTitle":"Nicht Wort für Wort übersetzen","litHeroSub":"200 Paare — das holprige wörtliche Koreanisch und das natürliche Koreanisch, mit einer Zeile Begründung.","litHeroStats":"200 Paare · 5 Kategorien · 20 Proben","litCountTpl":"{n} Paare","litMetaHint":"20 Probenpaare zum Ausprobieren · 180 weitere mit Pro","litMetaPro":"Alle 200 Paare mit Pro freigeschaltet","litDataNote":"Erklärungen werden auf Englisch angezeigt.","litProNoteT":"Die anderen 180 Paare mit Pro freischalten","litProNoteS":"20 Probenpaare sind offen zum Ausprobieren — 180 weitere in 5 Kategorien.","litLockAria":"Dieses Paar und 179 weitere mit MalPop Pro freischalten","litWrongTag":"❌ Wörtlich (klingt seltsam)","litRightTag":"✅ Natürliches Koreanisch","litWhyTag":"💡 Warum","litEmpty":"Keine Paare passen zu diesem Filter.","litCat_grammar":"Partikeln & Grammatik","litCat_honorific":"Höflichkeitsformen","litCat_wordorder":"Wortstellung & Weglassen","litCat_vocab":"Wortwahl","litCat_idiom":"Natürliche Formulierung","emgKicker":"🆘 NOTRUFE · TIPPEN ZUM ANRUFEN","emgTitle":"Notrufnummern, die in Korea funktionieren","emgSub":"Tippe auf eine Nummer, um die Wählhilfe zu öffnen — funktioniert von jedem Telefon in Korea.","emgPolice":"Polizei","emgPoliceSub":"Straftaten, verlorenes Handy, Notfälle","emgFire":"Feuerwehr & Rettungswagen","emgFireSub":"Brand, Rettung, Krankenwagen","emgMedical":"Krankheit & medizinische Beratung","emgMedicalSub":"Medizinische & Infektionsberatung 24 h","emgTravel":"Korea-Reisehotline · 24 h","emgTravelSub":"Dolmetschen & Reisehilfe 24 h","emgTravelAbroad":"Aus dem Ausland: +82-2-1330","emgDirectory":"Örtliche Telefonauskunft","emgDirectorySub":"Örtliche Telefonnummern","emgLanNote":"1330 ist rund um die Uhr auf Koreanisch, Englisch, Japanisch, Chinesisch, Russisch, Vietnamesisch, Thai und Malaiisch erreichbar — und verbindet dich mit 119 oder der Touristenpolizei.","emgTap":"Tippen zum Anrufen","wgKicker":"📱 NOTFALL-SPERRBILD FÜR REISEN · 9:16","wgTitle":"Dein Korea-Notfall-Sperrbildschirm","wgSub":"Erstelle ein Sperrbildschirm-Bild in 1080 × 1920 mit Koreas Notrufnummern und den nötigen Sätzen — oben bleibt Platz für die Uhr.","wgOptLabel":"Sätze für dein Hintergrundbild","wgOptPeanut":"🥜 Ohne Erdnüsse","wgOptPork":"🐷 Ohne Schweinefleisch","wgOptSeafood":"🦐 Ohne Meeresfrüchte","wgOptMild":"🌶️ Nicht scharf","wgOptVeg":"🥗 Vegetarisch (ohne Fleisch & Fisch)","wgAddrLabel":"Adresse oder Hotelname (optional)","wgAddrPh":"z. B. 123 Sejong-daero, Jung-gu, Seoul","wgAddrHint":"Wird mit '이 주소로 가 주세요' (Bitte bringen Sie mich zu dieser Adresse) angezeigt. Leer lassen zum Auslassen.","wgDownload":"📱 9:16-Sperrbild herunterladen","wgShare":"📤 Mit deinem Reisebuddy teilen","wgShareTitle":"MalPop Korea Notfall-Hintergrund","wgShareText":"Koreas Notrufnummern + Allergiesätze für deinen Sperrbildschirm — korean.malpop.com","wgPreviewAlt":"Vorschau des 9:16-Notfall-Sperrbildschirms für Korea","wgHint":"1080 × 1920 PNG · direkt auf deinem Gerät erstellt, nichts wird hochgeladen.","wgSaved":"Hintergrund gespeichert als malpop-korea-emergency-wallpaper.png","wgShared":"Hintergrund bereit — wähle aus, wem du es schickst.","wgShareFallback":"Teilen ist auf diesem Gerät nicht verfügbar, daher wurde das PNG gespeichert.","wgFail":"Das Bild konnte auf diesem Gerät nicht erstellt werden. Probiere einen anderen Browser.","seTabBusiness":"Business","seTabHumor":"Humor","seTabLiteral":"Natürlich"}
  };
  Object.keys(PARITY_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(PARITY_I18N[code]).forEach(function (key) { I18N[code][key] = PARITY_I18N[code][key]; });
  });

  /* ───────── 🎧 Hands-Free Radio — i18n (10 learner languages · 2026-12-28) ─────────
     100% original MalPop UI strings. No FREE / 무료 wording (only the feature name Hands-Free). */
  var HANDSFREE_I18N = {
    "en": {"hfBtn": "Hands-Free", "hfBtnSub": "Tap to listen · 3-line preview", "hfBtnPro": "Endless listening", "hfAria": "Hands-Free Radio — listen to this tab with your eyes closed", "hfKicker": "🎧 HANDS-FREE", "hfPrev": "Prev", "hfNext": "Next", "hfPlay": "Play", "hfPause": "Pause", "hfSpeed": "Speed", "hfSpeedAria": "Speed {s} — tap to switch to {n}", "hfClose": "Close", "hfPhaseMeaning": "💬 Meaning", "hfPhaseSlow": "🐢 Slow 0.8x", "hfPhasePaused": "⏸ Paused", "hfPhaseReady": "▶ Tap play", "hfQuota": "Preview {n} / {max} lines today", "hfQuotaPro": "👑 Pro · endless listening", "hfLimitNote": "Today's 3-line preview is done — Pro keeps the radio playing.", "hfEmpty": "No lines to play in this tab.", "proNoteHandsFree": "Hands-Free Radio: 3 lines a day are open to preview — Pro unlocks endless continuous listening across every tab.", "proF11t": "Hands-Free Radio — endless listening", "proF11s": "3 lines a day to preview · unlimited continuous play with Pro"},
    "ja": {"hfBtn": "ハンズフリー", "hfBtnSub": "タップで再生 · お試し3文", "hfBtnPro": "エンドレス連続再生", "hfAria": "ハンズフリー・ラジオ — 目を閉じてこのタブを連続再生", "hfKicker": "🎧 ハンズフリー", "hfPrev": "前へ", "hfNext": "次へ", "hfPlay": "再生", "hfPause": "一時停止", "hfSpeed": "速度", "hfSpeedAria": "速度 {s} — タップで {n} に切替", "hfClose": "閉じる", "hfPhaseMeaning": "💬 意味", "hfPhaseSlow": "🐢 ゆっくり 0.8x", "hfPhasePaused": "⏸ 一時停止中", "hfPhaseReady": "▶ 再生をタップ", "hfQuota": "今日のお試し {n} / {max} 文", "hfQuotaPro": "👑 Pro · エンドレス連続再生", "hfLimitNote": "今日のお試し3文が終わりました — Proなら連続再生が続きます。", "hfEmpty": "このタブで再生できる文がありません。", "proNoteHandsFree": "ハンズフリー・ラジオ：1日3文までお試しできます — Proなら全タブでエンドレス連続再生。", "proF11t": "ハンズフリー・ラジオ — エンドレス連続再生", "proF11s": "1日3文のお試し · Proで無制限の連続再生"},
    "zh": {"hfBtn": "免提", "hfBtnSub": "点击收听 · 试听 3 句", "hfBtnPro": "无限连听", "hfAria": "免提电台 — 闭上眼睛连续收听本标签页", "hfKicker": "🎧 免提", "hfPrev": "上一句", "hfNext": "下一句", "hfPlay": "播放", "hfPause": "暂停", "hfSpeed": "速度", "hfSpeedAria": "速度 {s} — 点击切换到 {n}", "hfClose": "关闭", "hfPhaseMeaning": "💬 释义", "hfPhaseSlow": "🐢 慢速 0.8x", "hfPhasePaused": "⏸ 已暂停", "hfPhaseReady": "▶ 点击播放", "hfQuota": "今日试听 {n} / {max} 句", "hfQuotaPro": "👑 Pro · 无限连听", "hfLimitNote": "今天的 3 句试听已用完 — 升级 Pro 可继续连续播放。", "hfEmpty": "此标签页没有可播放的句子。", "proNoteHandsFree": "免提电台：每天可试听 3 句 — Pro 解锁所有标签页的无限连听。", "proF11t": "免提电台 — 无限连听", "proF11s": "每天试听 3 句 · Pro 无限连听"},
    "es": {"hfBtn": "Manos libres", "hfBtnSub": "Toca para escuchar · 3 frases de vista previa", "hfBtnPro": "Escucha sin fin", "hfAria": "Radio manos libres: escucha esta pestaña con los ojos cerrados", "hfKicker": "🎧 MANOS LIBRES", "hfPrev": "Anterior", "hfNext": "Siguiente", "hfPlay": "Reproducir", "hfPause": "Pausa", "hfSpeed": "Velocidad", "hfSpeedAria": "Velocidad {s}: toca para cambiar a {n}", "hfClose": "Cerrar", "hfPhaseMeaning": "💬 Significado", "hfPhaseSlow": "🐢 Lento 0.8x", "hfPhasePaused": "⏸ En pausa", "hfPhaseReady": "▶ Toca reproducir", "hfQuota": "Vista previa de hoy: {n} / {max} frases", "hfQuotaPro": "👑 Pro · escucha sin fin", "hfLimitNote": "Ya escuchaste las 3 frases de hoy — con Pro la radio sigue sonando.", "hfEmpty": "No hay frases para reproducir en esta pestaña.", "proNoteHandsFree": "Radio manos libres: cada día puedes probar 3 frases — Pro desbloquea la escucha continua sin fin en todas las pestañas.", "proF11t": "Radio manos libres — escucha sin fin", "proF11s": "3 frases al día de vista previa · reproducción continua ilimitada con Pro"},
    "id": {"hfBtn": "Bebas tangan", "hfBtnSub": "Ketuk untuk dengar · pratinjau 3 kalimat", "hfBtnPro": "Dengar tanpa henti", "hfAria": "Radio bebas tangan — dengarkan tab ini dengan mata terpejam", "hfKicker": "🎧 BEBAS TANGAN", "hfPrev": "Sebelumnya", "hfNext": "Berikutnya", "hfPlay": "Putar", "hfPause": "Jeda", "hfSpeed": "Kecepatan", "hfSpeedAria": "Kecepatan {s} — ketuk untuk ganti ke {n}", "hfClose": "Tutup", "hfPhaseMeaning": "💬 Arti", "hfPhaseSlow": "🐢 Pelan 0.8x", "hfPhasePaused": "⏸ Dijeda", "hfPhaseReady": "▶ Ketuk putar", "hfQuota": "Pratinjau hari ini: {n} / {max} kalimat", "hfQuotaPro": "👑 Pro · dengar tanpa henti", "hfLimitNote": "Pratinjau 3 kalimat hari ini sudah habis — Pro melanjutkan radio tanpa henti.", "hfEmpty": "Tidak ada kalimat untuk diputar di tab ini.", "proNoteHandsFree": "Radio bebas tangan: 3 kalimat sehari untuk pratinjau — Pro membuka dengaran terus-menerus tanpa henti di semua tab.", "proF11t": "Radio bebas tangan — dengar tanpa henti", "proF11s": "3 kalimat sehari untuk pratinjau · putar terus tanpa batas dengan Pro"},
    "vi": {"hfBtn": "Rảnh tay", "hfBtnSub": "Chạm để nghe · xem trước 3 câu", "hfBtnPro": "Nghe liên tục", "hfAria": "Đài rảnh tay — nghe liên tục tab này mà không cần nhìn", "hfKicker": "🎧 RẢNH TAY", "hfPrev": "Trước", "hfNext": "Tiếp", "hfPlay": "Phát", "hfPause": "Tạm dừng", "hfSpeed": "Tốc độ", "hfSpeedAria": "Tốc độ {s} — chạm để chuyển sang {n}", "hfClose": "Đóng", "hfPhaseMeaning": "💬 Nghĩa", "hfPhaseSlow": "🐢 Chậm 0.8x", "hfPhasePaused": "⏸ Đã tạm dừng", "hfPhaseReady": "▶ Chạm phát", "hfQuota": "Xem trước hôm nay: {n} / {max} câu", "hfQuotaPro": "👑 Pro · nghe liên tục", "hfLimitNote": "Hôm nay đã nghe hết 3 câu xem trước — Pro sẽ phát tiếp liên tục.", "hfEmpty": "Tab này không có câu nào để phát.", "proNoteHandsFree": "Đài rảnh tay: mỗi ngày được nghe thử 3 câu — Pro mở khóa nghe liên tục ở mọi tab.", "proF11t": "Đài rảnh tay — nghe liên tục", "proF11s": "3 câu mỗi ngày để xem trước · phát liên tục không giới hạn với Pro"},
    "th": {"hfBtn": "มือว่าง", "hfBtnSub": "แตะเพื่อฟัง · ตัวอย่าง 3 ประโยค", "hfBtnPro": "ฟังต่อเนื่องไม่จบ", "hfAria": "วิทยุมือว่าง — ฟังแท็บนี้ต่อเนื่องโดยไม่ต้องมองจอ", "hfKicker": "🎧 มือว่าง", "hfPrev": "ก่อนหน้า", "hfNext": "ถัดไป", "hfPlay": "เล่น", "hfPause": "หยุดชั่วคราว", "hfSpeed": "ความเร็ว", "hfSpeedAria": "ความเร็ว {s} — แตะเพื่อเปลี่ยนเป็น {n}", "hfClose": "ปิด", "hfPhaseMeaning": "💬 ความหมาย", "hfPhaseSlow": "🐢 ช้า 0.8x", "hfPhasePaused": "⏸ หยุดชั่วคราว", "hfPhaseReady": "▶ แตะเล่น", "hfQuota": "ตัวอย่างวันนี้: {n} / {max} ประโยค", "hfQuotaPro": "👑 Pro · ฟังต่อเนื่องไม่จบ", "hfLimitNote": "ตัวอย่าง 3 ประโยคของวันนี้ครบแล้ว — Pro ฟังต่อเนื่องได้ไม่จบ", "hfEmpty": "แท็บนี้ไม่มีประโยคให้เล่น", "proNoteHandsFree": "วิทยุมือว่าง: ฟังตัวอย่างได้วันละ 3 ประโยค — Pro ปลดล็อกการฟังต่อเนื่องไม่จบในทุกแท็บ", "proF11t": "วิทยุมือว่าง — ฟังต่อเนื่องไม่จบ", "proF11s": "ตัวอย่างวันละ 3 ประโยค · เล่นต่อเนื่องไม่จำกัดด้วย Pro"},
    "pt": {"hfBtn": "Mãos livres", "hfBtnSub": "Toque para ouvir · prévia de 3 frases", "hfBtnPro": "Escuta sem fim", "hfAria": "Rádio mãos livres — ouça esta aba com os olhos fechados", "hfKicker": "🎧 MÃOS LIVRES", "hfPrev": "Anterior", "hfNext": "Próxima", "hfPlay": "Reproduzir", "hfPause": "Pausar", "hfSpeed": "Velocidade", "hfSpeedAria": "Velocidade {s} — toque para mudar para {n}", "hfClose": "Fechar", "hfPhaseMeaning": "💬 Significado", "hfPhaseSlow": "🐢 Lento 0.8x", "hfPhasePaused": "⏸ Pausado", "hfPhaseReady": "▶ Toque reproduzir", "hfQuota": "Prévia de hoje: {n} / {max} frases", "hfQuotaPro": "👑 Pro · escuta sem fim", "hfLimitNote": "A prévia de 3 frases de hoje acabou — com o Pro o rádio continua tocando.", "hfEmpty": "Não há frases para tocar nesta aba.", "proNoteHandsFree": "Rádio mãos livres: 3 frases por dia para experimentar — o Pro libera a escuta contínua sem fim em todas as abas.", "proF11t": "Rádio mãos livres — escuta sem fim", "proF11s": "3 frases por dia para prévia · reprodução contínua ilimitada com Pro"},
    "fr": {"hfBtn": "Mains libres", "hfBtnSub": "Appuie pour écouter · aperçu de 3 phrases", "hfBtnPro": "Écoute sans fin", "hfAria": "Radio mains libres — écoute cet onglet les yeux fermés", "hfKicker": "🎧 MAINS LIBRES", "hfPrev": "Précédent", "hfNext": "Suivant", "hfPlay": "Lire", "hfPause": "Pause", "hfSpeed": "Vitesse", "hfSpeedAria": "Vitesse {s} — appuie pour passer à {n}", "hfClose": "Fermer", "hfPhaseMeaning": "💬 Sens", "hfPhaseSlow": "🐢 Lent 0.8x", "hfPhasePaused": "⏸ En pause", "hfPhaseReady": "▶ Appuie sur lire", "hfQuota": "Aperçu du jour : {n} / {max} phrases", "hfQuotaPro": "👑 Pro · écoute sans fin", "hfLimitNote": "L'aperçu de 3 phrases du jour est terminé — avec Pro, la radio continue.", "hfEmpty": "Aucune phrase à lire dans cet onglet.", "proNoteHandsFree": "Radio mains libres : 3 phrases par jour à essayer — Pro débloque l'écoute continue sans fin dans tous les onglets.", "proF11t": "Radio mains libres — écoute sans fin", "proF11s": "3 phrases par jour en aperçu · lecture continue illimitée avec Pro"},
    "de": {"hfBtn": "Freisprechen", "hfBtnSub": "Tippen zum Hören · 3 Sätze Vorschau", "hfBtnPro": "Endlos zuhören", "hfAria": "Freisprech-Radio — hör dir diesen Tab mit geschlossenen Augen an", "hfKicker": "🎧 FREISPRECHEN", "hfPrev": "Zurück", "hfNext": "Weiter", "hfPlay": "Abspielen", "hfPause": "Pause", "hfSpeed": "Tempo", "hfSpeedAria": "Tempo {s} — tippen für {n}", "hfClose": "Schließen", "hfPhaseMeaning": "💬 Bedeutung", "hfPhaseSlow": "🐢 Langsam 0.8x", "hfPhasePaused": "⏸ Pausiert", "hfPhaseReady": "▶ Tippe auf Abspielen", "hfQuota": "Vorschau heute: {n} / {max} Sätze", "hfQuotaPro": "👑 Pro · Endlos zuhören", "hfLimitNote": "Die 3 Vorschau-Sätze von heute sind gehört — mit Pro läuft das Radio weiter.", "hfEmpty": "In diesem Tab gibt es keine Sätze zum Abspielen.", "proNoteHandsFree": "Freisprech-Radio: 3 Sätze pro Tag zum Ausprobieren — mit Pro läuft die Wiedergabe endlos in jedem Tab weiter.", "proF11t": "Freisprech-Radio — Endlos zuhören", "proF11s": "3 Sätze pro Tag als Vorschau · unbegrenzte Wiedergabe mit Pro"}
  };
  Object.keys(HANDSFREE_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(HANDSFREE_I18N[code]).forEach(function (key) { I18N[code][key] = HANDSFREE_I18N[code][key]; });
  });

  /* ───────── 💘 Love & Rizz 200 — i18n (10 learner languages · 2026-12-28) ─────────
     100% original MalPop UI strings. No FREE / 무료 wording. */
  var LOVE_I18N = {
    "en": {"tabLove": "💘 Love & Rizz (200)", "srcLove": "Love & Rizz", "seTabLove": "Love & Rizz", "loveHeroKicker": "💘 LOVE & RIZZ · 200 LINES", "loveHeroTitle": "Sweet Korean for crushes, dates and couples", "loveHeroSub": "200 PG-rated lines — cute compliments, crush butterflies, flirting, confessions and couple talk, with when and to whom to say each one.", "loveHeroStats": "200 lines · 5 categories · 20 sample lines", "loveCountTpl": "{n} lines", "loveMetaHint": "20 sample lines open to try · 180 more with Pro", "loveMetaPro": "All 200 lines unlocked with Pro", "loveDataNote": "Usage tips are shown in English.", "loveProNoteT": "Unlock the other 180 lines with Pro", "loveProNoteS": "20 sample lines are open to try — 180 more across 5 love categories.", "loveLockAria": "Unlock this line and 179 more with MalPop Pro", "loveTipTag": "💡 When to say it", "loveEmpty": "No lines match that filter.", "loveCat_cute": "Cute Compliments", "loveCat_crush": "Crush & Butterflies", "loveCat_flirting": "Flirting", "loveCat_confess": "Confession & Sincerity", "loveCat_couple": "Date & Couple", "proF12t": "Love & Rizz 200 — every line", "proF12s": "20 sample lines open to try · unlock the other 180"},
    "ja": {"tabLove": "💘 ラブ＆リズ (200)", "srcLove": "ラブ＆リズ", "seTabLove": "ラブ＆リズ", "loveHeroKicker": "💘 ラブ＆リズ · 200フレーズ", "loveHeroTitle": "ときめき・デート・カップルのための甘い韓国語", "loveHeroSub": "健全な200フレーズ — かわいい褒め言葉、片思いのときめき、フリート、告白、カップルの会話。いつ誰に言うかも解説。", "loveHeroStats": "200フレーズ · 5カテゴリ · お試し20", "loveCountTpl": "{n} フレーズ", "loveMetaHint": "お試し20フレーズ · 残り180はProで解放", "loveMetaPro": "Proですべての200フレーズが解放済み", "loveDataNote": "使い方のヒントは英語で表示されます。", "loveProNoteT": "残り180フレーズをProで解放", "loveProNoteS": "お試し20フレーズを開放 — 残り180は5つの恋カテゴリ。", "loveLockAria": "このフレーズと残り179をMalPop Proで解放", "loveTipTag": "💡 使うタイミング", "loveEmpty": "条件に合うフレーズがありません。", "loveCat_cute": "かわいい褒め言葉", "loveCat_crush": "片思い・ときめき", "loveCat_flirting": "フリート", "loveCat_confess": "告白・本気", "loveCat_couple": "デート・カップル", "proF12t": "ラブ＆リズ 200 — 全フレーズ", "proF12s": "お試し20フレーズ · 残り180を解放"},
    "zh": {"tabLove": "💘 戀愛說話術 (200)", "srcLove": "戀愛說話術", "seTabLove": "戀愛說話術", "loveHeroKicker": "💘 LOVE & RIZZ · 200句", "loveHeroTitle": "給心動、約會和情侶的甜韓語", "loveHeroSub": "200 句健康得體的句子 — 可愛誇獎、暗戀心動、撩人、告白真心和情侶日常，還說明何時對誰說。", "loveHeroStats": "200句 · 5類 · 20句試看", "loveCountTpl": "{n} 句", "loveMetaHint": "20句可試看 · 其餘180句以 Pro 解鎖", "loveMetaPro": "Pro 已解鎖全部 200 句", "loveDataNote": "用法提示以英文顯示。", "loveProNoteT": "以 Pro 解鎖其餘 180 句", "loveProNoteS": "20句試看已開放 — 其餘180句橫跨 5 個戀愛分類。", "loveLockAria": "以 MalPop Pro 解鎖這句與其餘 179 句", "loveTipTag": "💡 什麼時候說", "loveEmpty": "沒有符合篩選的句子。", "loveCat_cute": "可愛誇獎", "loveCat_crush": "暗戀・心動", "loveCat_flirting": "撩人", "loveCat_confess": "告白・真心", "loveCat_couple": "約會・情侶", "proF12t": "Love & Rizz 200 — 全部句子", "proF12s": "20句試看 · 解鎖其餘 180 句"},
    "es": {"tabLove": "💘 Amor y Encanto (200)", "srcLove": "Amor y Encanto", "seTabLove": "Amor y Encanto", "loveHeroKicker": "💘 AMOR Y ENCANTO · 200 FRASES", "loveHeroTitle": "Coreano dulce para flechazos, citas y parejas", "loveHeroSub": "200 frases aptas para todo público: cumplidos tiernos, mariposas de un flechazo, coqueteo, confesiones y vida de pareja, con cuándo y a quién decirlas.", "loveHeroStats": "200 frases · 5 categorías · 20 de muestra", "loveCountTpl": "{n} frases", "loveMetaHint": "20 frases de muestra abiertas para probar · 180 más con Pro", "loveMetaPro": "Las 200 frases desbloqueadas con Pro", "loveDataNote": "Los consejos de uso se muestran en inglés.", "loveProNoteT": "Desbloquea las otras 180 frases con Pro", "loveProNoteS": "20 frases de muestra abiertas para probar — 180 más en 5 categorías de amor.", "loveLockAria": "Desbloquea esta frase y 179 más con MalPop Pro", "loveTipTag": "💡 Cuándo decirlo", "loveEmpty": "Ninguna frase coincide con ese filtro.", "loveCat_cute": "Cumplidos tiernos", "loveCat_crush": "Flechazo y mariposas", "loveCat_flirting": "Coqueteo", "loveCat_confess": "Confesión y sinceridad", "loveCat_couple": "Cita y pareja", "proF12t": "Amor y Encanto 200 — todas las frases", "proF12s": "20 frases de muestra · desbloquea las otras 180"},
    "id": {"tabLove": "💘 Cinta & Pesona (200)", "srcLove": "Cinta & Pesona", "seTabLove": "Cinta & Pesona", "loveHeroKicker": "💘 CINTA & PESONA · 200 KALIMAT", "loveHeroTitle": "Bahasa Korea manis untuk gebetan, kencan, dan pasangan", "loveHeroSub": "200 kalimat ramah segala usia — pujian manis, rasa deg-degan, rayuan, pengakuan, dan obrolan pasangan, lengkap dengan kapan dan ke siapa.", "loveHeroStats": "200 kalimat · 5 kategori · 20 contoh", "loveCountTpl": "{n} kalimat", "loveMetaHint": "20 kalimat contoh bisa dicoba · 180 lagi dengan Pro", "loveMetaPro": "Semua 200 kalimat terbuka dengan Pro", "loveDataNote": "Tips penggunaan ditampilkan dalam bahasa Inggris.", "loveProNoteT": "Buka 180 kalimat lainnya dengan Pro", "loveProNoteS": "20 kalimat contoh terbuka untuk dicoba — 180 lagi di 5 kategori cinta.", "loveLockAria": "Buka kalimat ini dan 179 lainnya dengan MalPop Pro", "loveTipTag": "💡 Kapan diucapkan", "loveEmpty": "Tidak ada kalimat yang cocok dengan filter itu.", "loveCat_cute": "Pujian Manis", "loveCat_crush": "Gebetan & Deg-degan", "loveCat_flirting": "Rayuan", "loveCat_confess": "Pengakuan & Ketulusan", "loveCat_couple": "Kencan & Pasangan", "proF12t": "Cinta & Pesona 200 — semua kalimat", "proF12s": "20 kalimat contoh · buka 180 lainnya"},
    "vi": {"tabLove": "💘 Tình yêu & Sức hút (200)", "srcLove": "Tình yêu & Sức hút", "seTabLove": "Tình yêu & Sức hút", "loveHeroKicker": "💘 TÌNH YÊU & SỨC HÚT · 200 CÂU", "loveHeroTitle": "Tiếng Hàn ngọt ngào cho crush, hẹn hò và cặp đôi", "loveHeroSub": "200 câu trong sáng — lời khen dễ thương, rung rinh, thả thính, tỏ tình và chuyện cặp đôi, kèm khi nào nói với ai.", "loveHeroStats": "200 câu · 5 nhóm · 20 câu xem thử", "loveCountTpl": "{n} câu", "loveMetaHint": "20 câu xem thử · 180 câu nữa với Pro", "loveMetaPro": "Đã mở khóa cả 200 câu với Pro", "loveDataNote": "Mẹo sử dụng được hiển thị bằng tiếng Anh.", "loveProNoteT": "Mở khóa 180 câu còn lại với Pro", "loveProNoteS": "20 câu xem thử đang mở — 180 câu nữa thuộc 5 nhóm tình yêu.", "loveLockAria": "Mở khóa câu này và 179 câu nữa với MalPop Pro", "loveTipTag": "💡 Khi nào nên nói", "loveEmpty": "Không có câu nào khớp bộ lọc đó.", "loveCat_cute": "Lời khen dễ thương", "loveCat_crush": "Crush & Rung rinh", "loveCat_flirting": "Thả thính", "loveCat_confess": "Tỏ tình & Chân thành", "loveCat_couple": "Hẹn hò & Cặp đôi", "proF12t": "Tình yêu & Sức hút 200 — mọi câu", "proF12s": "20 câu xem thử · mở khóa 180 câu còn lại"},
    "th": {"tabLove": "💘 ความรัก & เสน่ห์ (200)", "srcLove": "ความรัก & เสน่ห์", "seTabLove": "ความรัก & เสน่ห์", "loveHeroKicker": "💘 ความรัก & เสน่ห์ · 200 ประโยค", "loveHeroTitle": "เกาหลีหวาน ๆ สำหรับคนที่แอบชอบ เดต และคู่รัก", "loveHeroSub": "200 ประโยคสุภาพเหมาะสม — คำชมน่ารัก ความรู้สึกหวั่นไหว การจีบ คำสารภาพ และชีวิตคู่ พร้อมบอกว่าเมื่อไรควรพูดกับใคร", "loveHeroStats": "200 ประโยค · 5 หมวด · ตัวอย่าง 20", "loveCountTpl": "{n} ประโยค", "loveMetaHint": "ตัวอย่าง 20 ประโยคให้ลอง · อีก 180 ประโยคด้วย Pro", "loveMetaPro": "ปลดล็อกครบ 200 ประโยคแล้วด้วย Pro", "loveDataNote": "เคล็ดลับการใช้งานแสดงเป็นภาษาอังกฤษ", "loveProNoteT": "ปลดล็อกอีก 180 ประโยคด้วย Pro", "loveProNoteS": "ตัวอย่าง 20 ประโยคเปิดให้ลอง — อีก 180 ประโยคใน 5 หมวดความรัก", "loveLockAria": "ปลดล็อกประโยคนี้และอีก 179 ประโยคด้วย MalPop Pro", "loveTipTag": "💡 ควรพูดเมื่อไร", "loveEmpty": "ไม่มีประโยคที่ตรงกับตัวกรองนั้น", "loveCat_cute": "คำชมน่ารัก", "loveCat_crush": "แอบชอบ & หวั่นไหว", "loveCat_flirting": "จีบ", "loveCat_confess": "สารภาพ & จริงใจ", "loveCat_couple": "เดต & คู่รัก", "proF12t": "ความรัก & เสน่ห์ 200 — ทุกประโยค", "proF12s": "ตัวอย่าง 20 ประโยค · ปลดล็อกอีก 180"},
    "pt": {"tabLove": "💘 Amor & Charme (200)", "srcLove": "Amor & Charme", "seTabLove": "Amor & Charme", "loveHeroKicker": "💘 AMOR & CHARME · 200 FRASES", "loveHeroTitle": "Coreano doce para crushes, encontros e casais", "loveHeroSub": "200 frases para toda a família — elogios fofos, borboletas no estômago, flerte, declarações e rotina de casal, com quando e para quem dizer.", "loveHeroStats": "200 frases · 5 categorias · 20 de prévia", "loveCountTpl": "{n} frases", "loveMetaHint": "20 frases de prévia abertas para testar · 180 mais com Pro", "loveMetaPro": "As 200 frases liberadas com Pro", "loveDataNote": "As dicas de uso são mostradas em inglês.", "loveProNoteT": "Desbloqueie as outras 180 frases com Pro", "loveProNoteS": "20 frases de prévia abertas para testar — 180 mais em 5 categorias de amor.", "loveLockAria": "Desbloqueie esta frase e 179 mais com MalPop Pro", "loveTipTag": "💡 Quando dizer", "loveEmpty": "Nenhuma frase corresponde a esse filtro.", "loveCat_cute": "Elogios fofos", "loveCat_crush": "Crush e borboletas", "loveCat_flirting": "Flerte", "loveCat_confess": "Declaração e sinceridade", "loveCat_couple": "Encontro e casal", "proF12t": "Amor & Charme 200 — todas as frases", "proF12s": "20 frases de prévia · desbloqueie as outras 180"},
    "fr": {"tabLove": "💘 Amour & Charme (200)", "srcLove": "Amour & Charme", "seTabLove": "Amour & Charme", "loveHeroKicker": "💘 AMOUR & CHARME · 200 PHRASES", "loveHeroTitle": "Du coréen tout doux pour les crushs, les rendez-vous et les couples", "loveHeroSub": "200 phrases tout public — compliments mignons, papillons dans le ventre, drague, déclarations et vie de couple, avec quand et à qui les dire.", "loveHeroStats": "200 phrases · 5 catégories · 20 en aperçu", "loveCountTpl": "{n} phrases", "loveMetaHint": "20 phrases d'aperçu à essayer · 180 de plus avec Pro", "loveMetaPro": "Les 200 phrases débloquées avec Pro", "loveDataNote": "Les conseils d'utilisation sont affichés en anglais.", "loveProNoteT": "Débloque les 180 autres phrases avec Pro", "loveProNoteS": "20 phrases d'aperçu ouvertes à l'essai — 180 de plus dans 5 catégories d'amour.", "loveLockAria": "Débloque cette phrase et 179 autres avec MalPop Pro", "loveTipTag": "💡 Quand la dire", "loveEmpty": "Aucune phrase ne correspond à ce filtre.", "loveCat_cute": "Compliments mignons", "loveCat_crush": "Crush et papillons", "loveCat_flirting": "Drague", "loveCat_confess": "Déclaration et sincérité", "loveCat_couple": "Rendez-vous et couple", "proF12t": "Amour & Charme 200 — toutes les phrases", "proF12s": "20 phrases d'aperçu · débloque les 180 autres"},
    "de": {"tabLove": "💘 Liebe & Charme (200)", "srcLove": "Liebe & Charme", "seTabLove": "Liebe & Charme", "loveHeroKicker": "💘 LIEBE & CHARME · 200 SÄTZE", "loveHeroTitle": "Süßes Koreanisch für Crushs, Dates und Paare", "loveHeroSub": "200 jugendfreie Sätze — süße Komplimente, Schmetterlinge im Bauch, Flirten, Geständnisse und Paar-Alltag, mit wann und zu wem.", "loveHeroStats": "200 Sätze · 5 Kategorien · 20 Vorschau", "loveCountTpl": "{n} Sätze", "loveMetaHint": "20 Vorschau-Sätze zum Ausprobieren · 180 weitere mit Pro", "loveMetaPro": "Alle 200 Sätze mit Pro freigeschaltet", "loveDataNote": "Die Anwendungstipps werden auf Englisch angezeigt.", "loveProNoteT": "Schalte die anderen 180 Sätze mit Pro frei", "loveProNoteS": "20 Vorschau-Sätze sind offen — 180 weitere in 5 Liebes-Kategorien.", "loveLockAria": "Schalte diesen Satz und 179 weitere mit MalPop Pro frei", "loveTipTag": "💡 Wann man es sagt", "loveEmpty": "Keine Sätze passen zu diesem Filter.", "loveCat_cute": "Süße Komplimente", "loveCat_crush": "Crush & Schmetterlinge", "loveCat_flirting": "Flirten", "loveCat_confess": "Geständnis & Ehrlichkeit", "loveCat_couple": "Date & Paar", "proF12t": "Liebe & Charme 200 — alle Sätze", "proF12s": "20 Vorschau-Sätze · schalte die anderen 180 frei"}
  };
  Object.keys(LOVE_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(LOVE_I18N[code]).forEach(function (key) { I18N[code][key] = LOVE_I18N[code][key]; });
  });

  /* ───────── 🔗 Glue Words 100 — i18n (10 learner languages · 2026-12-28) ─────────
     100% original MalPop UI strings. No FREE / 무료 wording. */
  var CONN_I18N = {"en": {"tabConnectors": "🔗 Glue Words (100)", "srcConnectors": "Glue Words", "seTabConnectors": "Glue Words", "connHeroKicker": "🔗 GLUE WORDS · 100 CONNECTORS, ADVERBS & PARTICLES", "connHeroTitle": "The little words that glue a sentence together", "connHeroSub": "100 glue words — connectors, adverbs, particles, fillers and casual ↔ polite pairs. Every card has a one-line plain meaning and a real example.", "connHeroStats": "100 glue words · 5 categories · 15 sample words", "connCountTpl": "{n} words", "connMetaHint": "15 sample words open to try · 85 more with Pro", "connMetaPro": "All 100 glue words unlocked with Pro", "connDataNote": "One-line meanings and examples are shown in English.", "connProNoteT": "Unlock the other 85 glue words with Pro", "connProNoteS": "15 sample words are open to try — 85 more across 5 categories.", "connLockAria": "Unlock this word and 84 more with MalPop Pro", "connEmpty": "No glue words match that filter.", "connCat_connector": "Connectors", "connCat_adverb": "Adverbs", "connCat_particle": "Particles & Endings", "connCat_filler": "Fillers", "connCat_pair": "Casual ↔ Polite", "connGuideTitle": "🔎 What is it? — plain and simple", "connGuide_connector": "Sentence glue — like 'but', 'so' and 'and' that stick two sentences together.", "connGuide_adverb": "A light touch that decorates an action or feeling — like 'really', 'a bit' or 'slowly'.", "connGuide_particle": "A role tag stuck after a word — 은/는 marks the topic, 이/가 marks who does the action.", "connGuide_filler": "A natural cushion word while you get your words out — like '음…' or '저기요'.", "connGuide_pair": "The same word as casual and polite side by side — 근데 ↔ 그런데요.", "connEasyTag": "💡 In plain words", "connExTag": "🗣️ Example", "connCasualTag": "😎 Casual", "connPoliteTag": "🙇 Polite", "proF13t": "Glue Words 100 — every word", "proF13s": "15 sample words open to try · unlock the other 85", "proNoteConnectors": "Glue Words: 15 sample words are open to try — Pro unlocks the other 85 connectors, adverbs, particles, fillers and pairs."}, "ja": {"tabConnectors": "🔗 つなぎ言葉 (100)", "srcConnectors": "つなぎ言葉", "seTabConnectors": "つなぎ言葉", "connHeroKicker": "🔗 つなぎ言葉 · 接続詞・副詞・助詞 100", "connHeroTitle": "文をつなぐ小さな言葉たち", "connHeroSub": "つなぎ言葉100 — 接続詞・副詞・助詞・つなぎ表現、カジュアル↔丁寧のペアまで。カードごとに一行のやさしい意味と実例つき。", "connHeroStats": "つなぎ言葉 100 · 5カテゴリ · お試し15", "connCountTpl": "{n} 語", "connMetaHint": "お試し15語 · 残り85はProで解放", "connMetaPro": "Proで100語すべて解放済み", "connDataNote": "一行の意味と例文は英語で表示されます。", "connProNoteT": "残り85語をつなぎ言葉をProで解放", "connProNoteS": "お試し15語が開いています — 5カテゴリに85語が追加。", "connLockAria": "この言葉と残り84語をMalPop Proで解放", "connEmpty": "条件に合うつなぎ言葉がありません。", "connCat_connector": "接続詞", "connCat_adverb": "副詞", "connCat_particle": "助詞・語尾", "connCat_filler": "つなぎ表現", "connCat_pair": "カジュアル ↔ 丁寧", "connGuideTitle": "🔎 これなに？ — やさしく一言で", "connGuide_connector": "文と文をつなぐ接着剤 — 「でも」「だから」「そして」のような言葉。", "connGuide_adverb": "動作や気持ちをそっと飾る言葉 — 「本当に」「少し」「ゆっくり」。", "connGuide_particle": "単語の後ろに付く役割ラベル — 은/는は主題、이/가は行動する人の印。", "connGuide_filler": "話し出すときに間を埋めるクッション言葉 — 「음…」「저기요」。", "connGuide_pair": "同じ言葉をカジュアルと丁寧で並べて — 근데 ↔ 그런데요。", "connEasyTag": "💡 やさしい意味", "connExTag": "🗣️ 実例", "connCasualTag": "😎 カジュアル", "connPoliteTag": "🙇 丁寧", "proF13t": "つなぎ言葉 100 — 全語", "proF13s": "お試し15語 · 残り85語を解放", "proNoteConnectors": "つなぎ言葉：お試し15語が開いています — Proで残り85語の接続詞・副詞・助詞・つなぎ表現・ペアが解放。"}, "zh": {"tabConnectors": "🔗 連接詞 (100)", "srcConnectors": "連接詞", "seTabConnectors": "連接詞", "connHeroKicker": "🔗 連接詞 100 · 連接詞・副詞・助詞・語助詞", "connHeroTitle": "把句子黏在一起的小詞", "connHeroSub": "100 個連接詞——連接詞、副詞、助詞、語助詞，還有半語 ↔ 敬語對照。每張卡都有一行白話意思和一個實例。", "connHeroStats": "100 個連接詞 · 5 類 · 15 個試看", "connCountTpl": "{n} 個", "connMetaHint": "15 個試看已開放 · 其餘 85 個以 Pro 解鎖", "connMetaPro": "Pro 已解鎖全部 100 個連接詞", "connDataNote": "一行意思與例句以英文顯示。", "connProNoteT": "以 Pro 解鎖其餘 85 個連接詞", "connProNoteS": "15 個試看已開放 — 其餘 85 個橫跨 5 個分類。", "connLockAria": "以 MalPop Pro 解鎖這個詞與其餘 84 個", "connEmpty": "沒有符合篩選的連接詞。", "connCat_connector": "連接詞", "connCat_adverb": "副詞", "connCat_particle": "助詞・語尾", "connCat_filler": "語助詞", "connCat_pair": "半語 ↔ 敬語", "connGuideTitle": "🔎 這是什麼？——用白話說清楚", "connGuide_connector": "把句子黏在一起的「膠水詞」——像「但是」「所以」「然後」這樣連接兩句的詞。", "connGuide_adverb": "輕輕點綴動作或感覺的「小修飾詞」——像「真的」「一點」「慢慢地」。", "connGuide_particle": "貼在詞後面的「角色標籤」——은/는 標主題，이/가 標做動作的人。", "connGuide_filler": "開口時用來緩衝的「自然墊語」——像「음…」「저기요」。", "connGuide_pair": "同一個詞的半語與敬語並排——근데 ↔ 그런데요。", "connEasyTag": "💡 白話意思", "connExTag": "🗣️ 實際例句", "connCasualTag": "😎 半語", "connPoliteTag": "🙇 敬語", "proF13t": "連接詞 100 — 全部詞條", "proF13s": "15 個試看 · 解鎖其餘 85 個", "proNoteConnectors": "連接詞：15 個試看已開放 — Pro 解鎖其餘 85 個連接詞、副詞、助詞、語助詞與對照。"}, "es": {"tabConnectors": "🔗 Palabras de enlace (100)", "srcConnectors": "Palabras de enlace", "seTabConnectors": "Palabras de enlace", "connHeroKicker": "🔗 PALABRAS DE ENLACE · 100 CONECTORES, ADVERBIOS Y PARTÍCULAS", "connHeroTitle": "Las palabritas que unen la frase", "connHeroSub": "100 palabras de enlace: conectores, adverbios, partículas, muletillas y pares informal ↔ formal. Cada tarjeta trae una explicación sencilla en una línea y un ejemplo real.", "connHeroStats": "100 palabras de enlace · 5 categorías · 15 de muestra", "connCountTpl": "{n} palabras", "connMetaHint": "15 palabras de muestra abiertas para probar · 85 más con Pro", "connMetaPro": "Las 100 palabras de enlace desbloqueadas con Pro", "connDataNote": "Las explicaciones y los ejemplos se muestran en inglés.", "connProNoteT": "Desbloquea las otras 85 palabras de enlace con Pro", "connProNoteS": "15 palabras de muestra abiertas para probar — 85 más en 5 categorías.", "connLockAria": "Desbloquea esta palabra y 84 más con MalPop Pro", "connEmpty": "Ninguna palabra de enlace coincide con ese filtro.", "connCat_connector": "Conectores", "connCat_adverb": "Adverbios", "connCat_particle": "Partículas y terminaciones", "connCat_filler": "Muletillas", "connCat_pair": "Informal ↔ Formal", "connGuideTitle": "🔎 ¿Qué es? — en palabras sencillas", "connGuide_connector": "El pegamento de la frase: palabras como «pero», «so» o «y» que unen dos frases.", "connGuide_adverb": "Un toque ligero que decora una acción o un sentimiento: como «de verdad», «un poco» o «despacio».", "connGuide_particle": "Una etiqueta de papel pegada tras una palabra: 은/는 marca el tema, 이/가 marca quién actúa.", "connGuide_filler": "Una palabra cojín natural mientras empiezas a hablar: como «음…» o «저기요».", "connGuide_pair": "La misma palabra en informal y formal, lado a lado: 근데 ↔ 그런데요.", "connEasyTag": "💡 En palabras sencillas", "connExTag": "🗣️ Ejemplo", "connCasualTag": "😎 Informal", "connPoliteTag": "🙇 Formal", "proF13t": "Palabras de enlace 100 — todas", "proF13s": "15 palabras de muestra · desbloquea las otras 85", "proNoteConnectors": "Palabras de enlace: 15 de muestra abiertas para probar — Pro desbloquea las otras 85: conectores, adverbios, partículas, muletillas y pares."}, "id": {"tabConnectors": "🔗 Kata Sambung (100)", "srcConnectors": "Kata Sambung", "seTabConnectors": "Kata Sambung", "connHeroKicker": "🔗 KATA SAMBUNG · 100 KATA SAMBUNG, KATA KETERANGAN & PARTIKEL", "connHeroTitle": "Kata-kata kecil yang menyambung kalimat", "connHeroSub": "100 kata sambung — kata sambung, kata keterangan, partikel, kata pengisi, dan pasangan santai ↔ sopan. Tiap kartu memberi penjelasan singkat satu baris dan contoh nyata.", "connHeroStats": "100 kata sambung · 5 kategori · 15 contoh", "connCountTpl": "{n} kata", "connMetaHint": "15 kata contoh bisa dicoba · 85 lagi dengan Pro", "connMetaPro": "Semua 100 kata sambung terbuka dengan Pro", "connDataNote": "Penjelasan dan contoh ditampilkan dalam bahasa Inggris.", "connProNoteT": "Buka 85 kata sambung lainnya dengan Pro", "connProNoteS": "15 kata contoh terbuka untuk dicoba — 85 lagi di 5 kategori.", "connLockAria": "Buka kata ini dan 84 lainnya dengan MalPop Pro", "connEmpty": "Tidak ada kata sambung yang cocok dengan filter itu.", "connCat_connector": "Kata Sambung", "connCat_adverb": "Kata Keterangan", "connCat_particle": "Partikel & Akhiran", "connCat_filler": "Kata Pengisi", "connCat_pair": "Santai ↔ Sopan", "connGuideTitle": "🔎 Apa ini? — dijelaskan dengan sederhana", "connGuide_connector": "Perekat kalimat — kata seperti 'tapi', 'jadi', dan 'dan' yang menyambung dua kalimat.", "connGuide_adverb": "Sentuhan ringan yang menghiasi tindakan atau perasaan — seperti 'sangat', 'sedikit', atau 'pelan-pelan'.", "connGuide_particle": "Label peran yang menempel setelah kata — 은/는 menandai topik, 이/가 menandai pelaku.", "connGuide_filler": "Kata bantalan alami saat mulai berbicara — seperti '음…' atau '저기요'.", "connGuide_pair": "Kata yang sama dalam bentuk santai dan sopan berdampingan — 근데 ↔ 그런데요.", "connEasyTag": "💡 Arti sederhana", "connExTag": "🗣️ Contoh", "connCasualTag": "😎 Santai", "connPoliteTag": "🙇 Sopan", "proF13t": "Kata Sambung 100 — semua kata", "proF13s": "15 kata contoh · buka 85 lainnya", "proNoteConnectors": "Kata Sambung: 15 kata contoh terbuka untuk dicoba — Pro membuka 85 lainnya: kata sambung, kata keterangan, partikel, kata pengisi, dan pasangan."}, "vi": {"tabConnectors": "🔗 Từ nối (100)", "srcConnectors": "Từ nối", "seTabConnectors": "Từ nối", "connHeroKicker": "🔗 TỪ NỐI · 100 TỪ NỐI, TRẠNG TỪ & TRỢ TỪ", "connHeroTitle": "Những từ nhỏ nối câu lại với nhau", "connHeroSub": "100 từ nối — từ nối, trạng từ, trợ từ, từ đệm và các cặp thân mật ↔ lịch sự. Mỗi thẻ có một dòng nghĩa bình thường và một ví dụ thực tế.", "connHeroStats": "100 từ nối · 5 nhóm · 15 từ xem thử", "connCountTpl": "{n} từ", "connMetaHint": "15 từ xem thử · 85 từ nữa với Pro", "connMetaPro": "Đã mở khóa cả 100 từ nối với Pro", "connDataNote": "Nghĩa một dòng và ví dụ được hiển thị bằng tiếng Anh.", "connProNoteT": "Mở khóa 85 từ nối còn lại với Pro", "connProNoteS": "15 từ xem thử đang mở — 85 từ nữa thuộc 5 nhóm.", "connLockAria": "Mở khóa từ này và 84 từ nữa với MalPop Pro", "connEmpty": "Không có từ nối nào khớp bộ lọc đó.", "connCat_connector": "Từ nối", "connCat_adverb": "Trạng từ", "connCat_particle": "Trợ từ & đuôi câu", "connCat_filler": "Từ đệm", "connCat_pair": "Thân mật ↔ Lịch sự", "connGuideTitle": "🔎 Đây là gì? — nói thật đơn giản", "connGuide_connector": "Keo dính của câu — những từ như 'nhưng', 'nên' và 'và' nối hai câu lại với nhau.", "connGuide_adverb": "Một nét nhẹ tô điểm cho hành động hay cảm xúc — như 'thật sự', 'một chút' hay 'chậm rãi'.", "connGuide_particle": "Nhãn vai trò dán sau một từ — 은/는 đánh dấu chủ đề, 이/가 đánh dấu người làm.", "connGuide_filler": "Từ đệm tự nhiên khi bạn bắt đầu nói — như '음…' hay '저기요'.", "connGuide_pair": "Cùng một từ ở dạng thân mật và lịch sự đặt cạnh nhau — 근데 ↔ 그런데요.", "connEasyTag": "💡 Nghĩa đơn giản", "connExTag": "🗣️ Ví dụ", "connCasualTag": "😎 Thân mật", "connPoliteTag": "🙇 Lịch sự", "proF13t": "Từ nối 100 — mọi từ", "proF13s": "15 từ xem thử · mở khóa 85 từ còn lại", "proNoteConnectors": "Từ nối: 15 từ xem thử đang mở — Pro mở khóa 85 từ còn lại: từ nối, trạng từ, trợ từ, từ đệm và cặp thân mật ↔ lịch sự."}, "th": {"tabConnectors": "🔗 คำเชื่อม (100)", "srcConnectors": "คำเชื่อม", "seTabConnectors": "คำเชื่อม", "connHeroKicker": "🔗 คำเชื่อม · 100 คำเชื่อม คำวิเศษณ์ และคำช่วย", "connHeroTitle": "คำเล็ก ๆ ที่คอยเชื่อมประโยคเข้าด้วยกัน", "connHeroSub": "100 คำเชื่อม — คำเชื่อม คำวิเศษณ์ คำช่วย คำเติม และคู่กันเอง ↔ สุภาพ แต่ละการ์ดมีคำอธิบายสั้น ๆ หนึ่งบรรทัดและตัวอย่างจริง", "connHeroStats": "100 คำเชื่อม · 5 หมวด · 15 ตัวอย่าง", "connCountTpl": "{n} คำ", "connMetaHint": "15 คำตัวอย่างเปิดให้ลอง · อีก 85 ด้วย Pro", "connMetaPro": "ปลดล็อกครบทั้ง 100 คำเชื่อมด้วย Pro", "connDataNote": "คำอธิบายและตัวอย่างแสดงเป็นภาษาอังกฤษ", "connProNoteT": "ปลดล็อกอีก 85 คำเชื่อมด้วย Pro", "connProNoteS": "15 คำตัวอย่างเปิดให้ลอง — อีก 85 อยู่ใน 5 หมวด", "connLockAria": "ปลดล็อกคำนี้และอีก 84 ด้วย MalPop Pro", "connEmpty": "ไม่มีคำเชื่อมที่ตรงกับตัวกรองนี้", "connCat_connector": "คำเชื่อม", "connCat_adverb": "คำวิเศษณ์", "connCat_particle": "คำช่วย & ลงท้าย", "connCat_filler": "คำเติม", "connCat_pair": "กันเอง ↔ สุภาพ", "connGuideTitle": "🔎 นี่คืออะไร? — อธิบายแบบง่าย ๆ", "connGuide_connector": "กาวเชื่อมประโยค — คำอย่าง 'แต่' 'เลย' และ 'และ' ที่เชื่อมสองประโยคเข้าด้วยกัน", "connGuide_adverb": "คำที่คอยแต่งการกระทำหรือความรู้สึกเบา ๆ — อย่าง 'จริง ๆ' 'นิดหน่อย' หรือ 'ช้า ๆ'", "connGuide_particle": "ป้ายบอกบทบาทที่ต่อท้ายคำ — 은/는 บอกหัวเรื่อง, 이/가 บอกผู้ทำ", "connGuide_filler": "คำถ่วงเวลาธรรมชาติตอนเริ่มพูด — อย่าง '음…' หรือ '저기요'", "connGuide_pair": "คำเดียวกันในแบบกันเองและสุภาพวางเคียงกัน — 근데 ↔ 그런데요", "connEasyTag": "💡 ความหมายแบบง่าย", "connExTag": "🗣️ ตัวอย่าง", "connCasualTag": "😎 กันเอง", "connPoliteTag": "🙇 สุภาพ", "proF13t": "คำเชื่อม 100 — ทุกคำ", "proF13s": "15 คำตัวอย่าง · ปลดล็อกอีก 85", "proNoteConnectors": "คำเชื่อม: 15 คำตัวอย่างเปิดให้ลอง — Pro ปลดล็อกอีก 85 คำเชื่อม คำวิเศษณ์ คำช่วย คำเติม และคู่กันเอง ↔ สุภาพ"}, "pt": {"tabConnectors": "🔗 Conectivos (100)", "srcConnectors": "Conectivos", "seTabConnectors": "Conectivos", "connHeroKicker": "🔗 CONECTIVOS · 100 CONECTIVOS, ADVÉRBIOS E PARTÍCULAS", "connHeroTitle": "As palavrinhas que colam a frase", "connHeroSub": "100 conectivos — conectivos, advérbios, partículas, muletas e pares informal ↔ formal. Cada carta traz uma explicação simples em uma linha e um exemplo real.", "connHeroStats": "100 conectivos · 5 categorias · 15 amostras", "connCountTpl": "{n} palavras", "connMetaHint": "15 palavras de amostra abertas para testar · 85 mais com Pro", "connMetaPro": "As 100 palavras liberadas com Pro", "connDataNote": "As explicações e os exemplos são exibidos em inglês.", "connProNoteT": "Libere os outros 85 conectivos com Pro", "connProNoteS": "15 palavras de amostra abertas para testar — 85 mais em 5 categorias.", "connLockAria": "Libere esta palavra e mais 84 com MalPop Pro", "connEmpty": "Nenhuma palavra corresponde a esse filtro.", "connCat_connector": "Conectivos", "connCat_adverb": "Advérbios", "connCat_particle": "Partículas e terminações", "connCat_filler": "Muletas", "connCat_pair": "Informal ↔ Formal", "connGuideTitle": "🔎 O que é? — em palavras simples", "connGuide_connector": "A cola da frase — palavras como 'mas', 'então' e 'e' que ligam duas frases.", "connGuide_adverb": "Um toque leve que enfeita uma ação ou um sentimento — como 'de verdade', 'um pouco' ou 'devagar'.", "connGuide_particle": "Uma etiqueta de papel colada depois de uma palavra — 은/는 marca o tema, 이/가 marca quem faz.", "connGuide_filler": "Uma palavra-coxim natural quando você começa a falar — como '음…' ou '저기요'.", "connGuide_pair": "A mesma palavra no informal e no formal lado a lado — 근데 ↔ 그런데요.", "connEasyTag": "💡 Em palavras simples", "connExTag": "🗣️ Exemplo", "connCasualTag": "😎 Informal", "connPoliteTag": "🙇 Formal", "proF13t": "Conectivos 100 — todas as palavras", "proF13s": "15 palavras de amostra · libere as outras 85", "proNoteConnectors": "Conectivos: 15 palavras de amostra abertas para testar — o Pro libera as outras 85: conectivos, advérbios, partículas, muletas e pares."}, "fr": {"tabConnectors": "🔗 Mots-liens (100)", "srcConnectors": "Mots-liens", "seTabConnectors": "Mots-liens", "connHeroKicker": "🔗 MOTS-LIENS · 100 CONNECTEURS, ADVERBES ET PARTICULES", "connHeroTitle": "Les petits mots qui collent la phrase", "connHeroSub": "100 mots-liens — connecteurs, adverbes, particules, tics de langage et paires familier ↔ poli. Chaque carte donne une explication simple en une ligne et un exemple réel.", "connHeroStats": "100 mots-liens · 5 catégories · 15 aperçus", "connCountTpl": "{n} mots", "connMetaHint": "15 mots d'aperçu à essayer · 85 de plus avec Pro", "connMetaPro": "Les 100 mots-liens débloqués avec Pro", "connDataNote": "Les explications et les exemples sont affichés en anglais.", "connProNoteT": "Débloquez les 85 autres mots-liens avec Pro", "connProNoteS": "15 mots d'aperçu ouverts à l'essai — 85 de plus dans 5 catégories.", "connLockAria": "Débloquez ce mot et 84 autres avec MalPop Pro", "connEmpty": "Aucun mot ne correspond à ce filtre.", "connCat_connector": "Connecteurs", "connCat_adverb": "Adverbes", "connCat_particle": "Particules et terminaisons", "connCat_filler": "Tics de langage", "connCat_pair": "Familier ↔ Poli", "connGuideTitle": "🔎 C'est quoi ? — en mots simples", "connGuide_connector": "La colle de la phrase — des mots comme « mais », « donc » ou « et » qui relient deux phrases.", "connGuide_adverb": "Une touche légère qui décore une action ou un sentiment — comme « vraiment », « un peu » ou « lentement ».", "connGuide_particle": "Une étiquette de rôle collée après un mot — 은/는 marque le thème, 이/가 marque celui qui agit.", "connGuide_filler": "Un mot coussin naturel quand on commence à parler — comme « 음… » ou « 저기요 ».", "connGuide_pair": "Le même mot en familier et en poli côte à côte — 근데 ↔ 그런데요.", "connEasyTag": "💡 En mots simples", "connExTag": "🗣️ Exemple", "connCasualTag": "😎 Familier", "connPoliteTag": "🙇 Poli", "proF13t": "Mots-liens 100 — tous les mots", "proF13s": "15 mots d'aperçu · débloquez les 85 autres", "proNoteConnectors": "Mots-liens : 15 mots d'aperçu ouverts à l'essai — Pro débloque les 85 autres : connecteurs, adverbes, particules, tics de langage et paires."}, "de": {"tabConnectors": "🔗 Bindewörter (100)", "srcConnectors": "Bindewörter", "seTabConnectors": "Bindewörter", "connHeroKicker": "🔗 BINDEWÖRTER · 100 KONNEKTOREN, ADVERBIEN & PARTIKELN", "connHeroTitle": "Die kleinen Wörter, die einen Satz zusammenkleben", "connHeroSub": "100 Bindewörter — Konnektoren, Adverbien, Partikeln, Füllwörter und Paare Umgang ↔ Höflich. Jede Karte gibt eine einfache Erklärung in einer Zeile und ein echtes Beispiel.", "connHeroStats": "100 Bindewörter · 5 Kategorien · 15 Proben", "connCountTpl": "{n} Wörter", "connMetaHint": "15 Probenwörter zum Ausprobieren · 85 weitere mit Pro", "connMetaPro": "Alle 100 Bindewörter mit Pro freigeschaltet", "connDataNote": "Erklärungen und Beispiele werden auf Englisch angezeigt.", "connProNoteT": "Die anderen 85 Bindewörter mit Pro freischalten", "connProNoteS": "15 Probenwörter sind offen zum Ausprobieren — 85 weitere in 5 Kategorien.", "connLockAria": "Dieses Wort und 84 weitere mit MalPop Pro freischalten", "connEmpty": "Keine Wörter passen zu diesem Filter.", "connCat_connector": "Konnektoren", "connCat_adverb": "Adverbien", "connCat_particle": "Partikeln & Endungen", "connCat_filler": "Füllwörter", "connCat_pair": "Umgang ↔ Höflich", "connGuideTitle": "🔎 Was ist das? — ganz einfach erklärt", "connGuide_connector": "Der Satz-Kleber — Wörter wie „aber“, „also“ und „und“, die zwei Sätze verbinden.", "connGuide_adverb": "Ein leichter Pinselstrich, der eine Handlung oder ein Gefühl schmückt — wie „echt“, „ein bisschen“ oder „langsam“.", "connGuide_particle": "Ein Rollen-Etikett hinter einem Wort — 은/는 markiert das Thema, 이/가 markiert, wer handelt.", "connGuide_filler": "Ein natürliches Polsterwort, wenn du anfängst zu sprechen — wie „음…“ oder „저기요“.", "connGuide_pair": "Dasselbe Wort umgangssprachlich und höflich nebeneinander — 근데 ↔ 그런데요.", "connEasyTag": "💡 Einfach erklärt", "connExTag": "🗣️ Beispiel", "connCasualTag": "😎 Umgang", "connPoliteTag": "🙇 Höflich", "proF13t": "Bindewörter 100 — jedes Wort", "proF13s": "15 Probenwörter · schalte die anderen 85 frei", "proNoteConnectors": "Bindewörter: 15 Probenwörter sind offen zum Ausprobieren — Pro schaltet die anderen 85 frei: Konnektoren, Adverbien, Partikeln, Füllwörter und Paare."}};
  Object.keys(CONN_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(CONN_I18N[code]).forEach(function (key) { I18N[code][key] = CONN_I18N[code][key]; });
  });

  /* ───────── 🎯 Real-Life Korean 570 — i18n (10 learner languages · 2026-12-29) ─────────
     100% original MalPop UI strings. No FREE / 무료 wording. */
  var RL_I18N = {"en": {"tabRealLife": "🎯 Real-Life (570)", "srcRealLife": "Real-Life", "seTabRealLife": "Real-Life", "rlHeroKicker": "🎯 REAL-LIFE KOREAN · 570 EVERYDAY LINES", "rlHeroTitle": "Korean for the moments that actually happen", "rlHeroSub": "570 real-life lines for housing, banks, deliveries, calls, repairs and neighbors — each with when to say it.", "rlHeroStats": "570 lines · 6 categories · 30 sample lines", "rlCountTpl": "{n} lines", "rlMetaHint": "30 sample lines open to try · 540 more with Pro", "rlMetaPro": "All 570 real-life lines unlocked with Pro", "rlDataNote": "Meanings and tips are shown in English.", "rlProNoteT": "Unlock the other 540 real-life lines with Pro", "rlProNoteS": "30 sample lines are open to try — 540 more across 6 categories.", "rlLockAria": "Unlock this line and 539 more with MalPop Pro", "rlEmpty": "No real-life lines match that filter.", "rlTipTag": "💡 When to say it", "rlCat_home": "Housing & Rent", "rlCat_bank": "Bank & Public Office", "rlCat_order": "Orders & Delivery", "rlCat_call": "Calls & Bookings", "rlCat_repair": "Repairs & Services", "rlCat_neighbor": "Neighbors & Events", "rlGuideTitle": "🔎 Where you'll use it — at a glance", "rlGuide_home": "Finding a room, deposit and rent, move-in, fixing what breaks.", "rlGuide_bank": "Opening an account, transfers, the post office, the community center.", "rlGuide_order": "Online orders, deliveries, delivery apps, returns and refunds.", "rlGuide_call": "Phone calls, booking and changing times, texts and KakaoTalk.", "rlGuide_repair": "Internet setup, appliance repairs, water, power, gas and locks.", "rlGuide_neighbor": "Greeting neighbors, invitations, weddings, funerals and small favors.", "proF14t": "Real-Life Korean 570 — every line", "proF14s": "30 sample lines open to try · unlock the other 540", "proNoteRealLife": "Real-Life: 30 sample lines are open to try — Pro unlocks the other 540 lines for housing, banks, deliveries, calls, repairs and neighbors."}, "ja": {"tabRealLife": "🎯 リアル生活 (570)", "srcRealLife": "リアル生活", "seTabRealLife": "リアル生活", "rlHeroKicker": "🎯 リアル生活韓国語 · 毎日使える570フレーズ", "rlHeroTitle": "実際の場面で使う韓国語", "rlHeroSub": "住まい・銀行・宅配・電話・修理・ご近所の570フレーズ。それぞれに「いつ使うか」のヒント付き。", "rlHeroStats": "570フレーズ · 6カテゴリ · お試し30", "rlCountTpl": "{n} フレーズ", "rlMetaHint": "お試し30フレーズ · 残り540はProで解放", "rlMetaPro": "Proで570フレーズすべて解放済み", "rlDataNote": "意味とヒントは英語で表示されます。", "rlProNoteT": "残り540フレーズをProで解放", "rlProNoteS": "お試し30フレーズが開いています — 6カテゴリに540フレーズが追加。", "rlLockAria": "このフレーズと残り539をMalPop Proで解放", "rlEmpty": "条件に合うフレーズがありません。", "rlTipTag": "💡 使う場面", "rlCat_home": "住まい・不動産", "rlCat_bank": "銀行・役所", "rlCat_order": "注文・宅配", "rlCat_call": "電話・予約", "rlCat_repair": "修理・サービス", "rlCat_neighbor": "ご近所・行事", "rlGuideTitle": "🔎 どこで使う？ — ひと目で", "rlGuide_home": "部屋探し・保証金と家賃・引っ越し・故障の修理。", "rlGuide_bank": "口座開設・送金・郵便局・住民センター。", "rlGuide_order": "ネット注文・配達・配達アプリ・返品と返金。", "rlGuide_call": "電話・予約と変更・メッセージ・カカオトーク。", "rlGuide_repair": "ネット開通・家電修理・水道・電気・ガス・鍵。", "rlGuide_neighbor": "ご近所の挨拶・招待・結婚式・葬儀・小さなお願い。", "proF14t": "リアル生活韓国語 570 — 全フレーズ", "proF14s": "お試し30フレーズ · 残り540を解放", "proNoteRealLife": "リアル生活：お試し30フレーズが開いています — Proで残り540フレーズ（住まい・銀行・宅配・電話・修理・ご近所）が解放。"}, "zh": {"tabRealLife": "🎯 真實生活 (570)", "srcRealLife": "真實生活", "seTabRealLife": "真實生活", "rlHeroKicker": "🎯 真實生活韓語 · 570 句日常實戰", "rlHeroTitle": "真正用得到的韓語", "rlHeroSub": "570 句真實生活用語——租屋、銀行、網購、電話、維修、鄰居，每句都附「什麼時候說」。", "rlHeroStats": "570 句 · 6 類 · 30 句試看", "rlCountTpl": "{n} 句", "rlMetaHint": "30 句試看已開放 · 其餘 540 句以 Pro 解鎖", "rlMetaPro": "Pro 已解鎖全部 570 句真實生活用語", "rlDataNote": "意思與提示以英文顯示。", "rlProNoteT": "以 Pro 解鎖其餘 540 句真實生活用語", "rlProNoteS": "30 句試看已開放 — 其餘 540 句橫跨 6 個分類。", "rlLockAria": "以 MalPop Pro 解鎖這句與其餘 539 句", "rlEmpty": "沒有符合篩選的句子。", "rlTipTag": "💡 什麼時候說", "rlCat_home": "租屋・住房", "rlCat_bank": "銀行・公家機關", "rlCat_order": "網購・宅配", "rlCat_call": "電話・預約", "rlCat_repair": "維修・服務", "rlCat_neighbor": "鄰居・活動", "rlGuideTitle": "🔎 在哪裡用？——一眼看懂", "rlGuide_home": "找房子、押金與房租、搬家、報修。", "rlGuide_bank": "開戶、匯款、郵局、區公所。", "rlGuide_order": "網路下單、配送、外送 App、退貨與退款。", "rlGuide_call": "打電話、預約與改時間、簡訊、KakaoTalk。", "rlGuide_repair": "網路安裝、家電維修、水電瓦斯、門鎖。", "rlGuide_neighbor": "和鄰居打招呼、邀請、婚喪喜慶、小忙。", "proF14t": "真實生活韓語 570 — 全部句子", "proF14s": "30 句試看 · 解鎖其餘 540 句", "proNoteRealLife": "真實生活：30 句試看已開放 — Pro 解鎖其餘 540 句（租屋、銀行、宅配、電話、維修、鄰居）。"}, "es": {"tabRealLife": "🎯 Vida real (570)", "srcRealLife": "Vida real", "seTabRealLife": "Vida real", "rlHeroKicker": "🎯 COREANO DE LA VIDA REAL · 570 FRASES COTIDIANAS", "rlHeroTitle": "Coreano para lo que de verdad pasa", "rlHeroSub": "570 frases de la vida real para vivienda, banco, pedidos, llamadas, reparaciones y vecinos, con cuándo decirlas.", "rlHeroStats": "570 frases · 6 categorías · 30 de muestra", "rlCountTpl": "{n} frases", "rlMetaHint": "30 frases de muestra abiertas para probar · 540 más con Pro", "rlMetaPro": "Las 570 frases de la vida real desbloqueadas con Pro", "rlDataNote": "Los significados y consejos se muestran en inglés.", "rlProNoteT": "Desbloquea las otras 540 frases con Pro", "rlProNoteS": "30 frases de muestra abiertas para probar — 540 más en 6 categorías.", "rlLockAria": "Desbloquea esta frase y 539 más con MalPop Pro", "rlEmpty": "Ninguna frase coincide con ese filtro.", "rlTipTag": "💡 Cuándo decirlo", "rlCat_home": "Vivienda y alquiler", "rlCat_bank": "Banco y oficina pública", "rlCat_order": "Pedidos y entregas", "rlCat_call": "Llamadas y reservas", "rlCat_repair": "Reparaciones y servicios", "rlCat_neighbor": "Vecinos y eventos", "rlGuideTitle": "🔎 ¿Dónde lo usarás? — de un vistazo", "rlGuide_home": "Buscar piso, fianza y alquiler, mudanza, arreglos.", "rlGuide_bank": "Abrir cuenta, transferencias, correos, oficina municipal.", "rlGuide_order": "Compras online, entregas, apps de reparto, devoluciones.", "rlGuide_call": "Llamadas, reservar y cambiar horas, mensajes y KakaoTalk.", "rlGuide_repair": "Instalar internet, arreglar electrodomésticos, agua, luz, gas, llaves.", "rlGuide_neighbor": "Saludar a vecinos, invitaciones, bodas, funerales y favores.", "proF14t": "Coreano de la vida real 570 — todas las frases", "proF14s": "30 frases de muestra · desbloquea las otras 540", "proNoteRealLife": "Vida real: 30 frases de muestra abiertas — Pro desbloquea las otras 540 de vivienda, banco, pedidos, llamadas, reparaciones y vecinos."}, "id": {"tabRealLife": "🎯 Kehidupan Nyata (570)", "srcRealLife": "Kehidupan Nyata", "seTabRealLife": "Kehidupan Nyata", "rlHeroKicker": "🎯 BAHASA KOREA KEHIDUPAN NYATA · 570 KALIMAT SEHARI-HARI", "rlHeroTitle": "Bahasa Korea untuk momen yang benar-benar terjadi", "rlHeroSub": "570 kalimat kehidupan nyata untuk rumah, bank, pesanan, telepon, perbaikan, dan tetangga — lengkap dengan kapan mengucapkannya.", "rlHeroStats": "570 kalimat · 6 kategori · 30 contoh", "rlCountTpl": "{n} kalimat", "rlMetaHint": "30 kalimat contoh bisa dicoba · 540 lagi dengan Pro", "rlMetaPro": "Semua 570 kalimat telah terbuka dengan Pro", "rlDataNote": "Arti dan tips ditampilkan dalam bahasa Inggris.", "rlProNoteT": "Buka 540 kalimat kehidupan nyata lainnya dengan Pro", "rlProNoteS": "30 kalimat contoh terbuka untuk dicoba — 540 lagi di 6 kategori.", "rlLockAria": "Buka kalimat ini dan 539 lainnya dengan MalPop Pro", "rlEmpty": "Tidak ada kalimat yang cocok dengan filter itu.", "rlTipTag": "💡 Kapan mengucapkannya", "rlCat_home": "Rumah & Sewa", "rlCat_bank": "Bank & Kantor Publik", "rlCat_order": "Pesanan & Pengiriman", "rlCat_call": "Telepon & Reservasi", "rlCat_repair": "Perbaikan & Layanan", "rlCat_neighbor": "Tetangga & Acara", "rlGuideTitle": "🔎 Dipakai di mana? — sekilas", "rlGuide_home": "Cari kamar, deposit dan sewa, pindahan, perbaikan.", "rlGuide_bank": "Buka rekening, transfer, kantor pos, kantor kelurahan.", "rlGuide_order": "Belanja online, pengiriman, aplikasi antar, retur dan refund.", "rlGuide_call": "Telepon, pesan dan ganti jadwal, SMS, KakaoTalk.", "rlGuide_repair": "Pasang internet, servis alat, air, listrik, gas, kunci.", "rlGuide_neighbor": "Sapa tetangga, undangan, pernikahan, duka, minta bantuan kecil.", "proF14t": "Bahasa Korea Kehidupan Nyata 570 — semua kalimat", "proF14s": "30 kalimat contoh · buka 540 lainnya", "proNoteRealLife": "Kehidupan Nyata: 30 kalimat contoh terbuka untuk dicoba — Pro membuka 540 lainnya untuk rumah, bank, pesanan, telepon, perbaikan, dan tetangga."}, "vi": {"tabRealLife": "🎯 Đời thực (570)", "srcRealLife": "Đời thực", "seTabRealLife": "Đời thực", "rlHeroKicker": "🎯 TIẾNG HÀN ĐỜI THỰC · 570 CÂU THƯỜNG NGÀY", "rlHeroTitle": "Tiếng Hàn cho những tình huống thật", "rlHeroSub": "570 câu đời thực cho nhà ở, ngân hàng, đặt hàng, gọi điện, sửa chữa và hàng xóm — kèm khi nào nên nói.", "rlHeroStats": "570 câu · 6 nhóm · 30 câu xem thử", "rlCountTpl": "{n} câu", "rlMetaHint": "30 câu xem thử · 540 câu nữa với Pro", "rlMetaPro": "Đã mở khóa cả 570 câu đời thực với Pro", "rlDataNote": "Nghĩa và mẹo được hiển thị bằng tiếng Anh.", "rlProNoteT": "Mở khóa 540 câu đời thực còn lại với Pro", "rlProNoteS": "30 câu xem thử đang mở — 540 câu nữa thuộc 6 nhóm.", "rlLockAria": "Mở khóa câu này và 539 câu nữa với MalPop Pro", "rlEmpty": "Không có câu nào khớp bộ lọc đó.", "rlTipTag": "💡 Khi nào nên nói", "rlCat_home": "Nhà ở & Thuê nhà", "rlCat_bank": "Ngân hàng & Cơ quan công", "rlCat_order": "Đặt hàng & Giao nhận", "rlCat_call": "Gọi điện & Đặt lịch", "rlCat_repair": "Sửa chữa & Dịch vụ", "rlCat_neighbor": "Hàng xóm & Sự kiện", "rlGuideTitle": "🔎 Dùng ở đâu? — nhìn qua là hiểu", "rlGuide_home": "Tìm phòng, tiền cọc và tiền thuê, chuyển nhà, gọi sửa.", "rlGuide_bank": "Mở tài khoản, chuyển tiền, bưu điện, phường.", "rlGuide_order": "Mua online, giao hàng, app giao đồ ăn, trả hàng và hoàn tiền.", "rlGuide_call": "Gọi điện, đặt lịch và đổi giờ, tin nhắn, KakaoTalk.", "rlGuide_repair": "Lắp internet, sửa đồ điện, nước, điện, gas, khóa cửa.", "rlGuide_neighbor": "Chào hàng xóm, mời họp mặt, cưới hỏi, tang lễ, nhờ vả.", "proF14t": "Tiếng Hàn Đời thực 570 — mọi câu", "proF14s": "30 câu xem thử · mở khóa 540 câu còn lại", "proNoteRealLife": "Đời thực: 30 câu xem thử đang mở — Pro mở khóa 540 câu còn lại: nhà ở, ngân hàng, giao nhận, gọi điện, sửa chữa và hàng xóm."}, "th": {"tabRealLife": "🎯 ชีวิตจริง (570)", "srcRealLife": "ชีวิตจริง", "seTabRealLife": "ชีวิตจริง", "rlHeroKicker": "🎯 เกาหลีชีวิตจริง · 570 ประโยคใช้ได้จริง", "rlHeroTitle": "ภาษาเกาหลีสำหรับสถานการณ์จริง", "rlHeroSub": "570 ประโยคชีวิตจริง เรื่องที่พัก ธนาคาร สั่งของ โทรศัพท์ ซ่อมแซม และเพื่อนบ้าน พร้อมบอกว่าเมื่อไหร่ควรพูด", "rlHeroStats": "570 ประโยค · 6 หมวด · ตัวอย่าง 30", "rlCountTpl": "{n} ประโยค", "rlMetaHint": "ตัวอย่าง 30 ประโยคเปิดให้ลอง · อีก 540 ด้วย Pro", "rlMetaPro": "ปลดล็อกครบทั้ง 570 ประโยคด้วย Pro", "rlDataNote": "คำอธิบายและเคล็ดลับแสดงเป็นภาษาอังกฤษ", "rlProNoteT": "ปลดล็อกอีก 540 ประโยคด้วย Pro", "rlProNoteS": "ตัวอย่าง 30 ประโยคเปิดให้ลอง — อีก 540 อยู่ใน 6 หมวด", "rlLockAria": "ปลดล็อกประโยคนี้และอีก 539 ด้วย MalPop Pro", "rlEmpty": "ไม่มีประโยคที่ตรงกับตัวกรองนี้", "rlTipTag": "💡 ควรพูดเมื่อไหร่", "rlCat_home": "ที่อยู่อาศัย & เช่า", "rlCat_bank": "ธนาคาร & ราชการ", "rlCat_order": "สั่งซื้อ & จัดส่ง", "rlCat_call": "โทรศัพท์ & จอง", "rlCat_repair": "ซ่อมแซม & บริการ", "rlCat_neighbor": "เพื่อนบ้าน & กิจกรรม", "rlGuideTitle": "🔎 ใช้ที่ไหน? — เห็นปุ๊บเข้าใจปั๊บ", "rlGuide_home": "หาห้อง เงินมัดจำและค่าเช่า ย้ายบ้าน แจ้งซ่อม", "rlGuide_bank": "เปิดบัญชี โอนเงิน ไปรษณีย์ สำนักงานเขต", "rlGuide_order": "สั่งของออนไลน์ จัดส่ง แอปส่งอาหาร คืนสินค้าและคืนเงิน", "rlGuide_call": "โทรศัพท์ จองและเลื่อนนัด ข้อความ KakaoTalk", "rlGuide_repair": "ติดตั้งเน็ต ซ่อมเครื่องใช้ น้ำ ไฟ แก๊ส กุญแจ", "rlGuide_neighbor": "ทักทายเพื่อนบ้าน เชิญงาน งานแต่ง งานศพ ขอความช่วยเหลือ", "proF14t": "เกาหลีชีวิตจริง 570 — ทุกประโยค", "proF14s": "ตัวอย่าง 30 ประโยค · ปลดล็อกอีก 540", "proNoteRealLife": "ชีวิตจริง: ตัวอย่าง 30 ประโยคเปิดให้ลอง — Pro ปลดล็อกอีก 540 ประโยค ทั้งที่พัก ธนาคาร จัดส่ง โทรศัพท์ ซ่อมแซม และเพื่อนบ้าน"}, "pt": {"tabRealLife": "🎯 Vida real (570)", "srcRealLife": "Vida real", "seTabRealLife": "Vida real", "rlHeroKicker": "🎯 COREANO DA VIDA REAL · 570 FRASES DO DIA A DIA", "rlHeroTitle": "Coreano para o que realmente acontece", "rlHeroSub": "570 frases da vida real para moradia, banco, pedidos, ligações, reparos e vizinhos — cada uma com quando usar.", "rlHeroStats": "570 frases · 6 categorias · 30 amostras", "rlCountTpl": "{n} frases", "rlMetaHint": "30 frases de amostra abertas para testar · 540 mais com Pro", "rlMetaPro": "As 570 frases da vida real liberadas com Pro", "rlDataNote": "Os significados e dicas são exibidos em inglês.", "rlProNoteT": "Libere as outras 540 frases com Pro", "rlProNoteS": "30 frases de amostra abertas para testar — 540 mais em 6 categorias.", "rlLockAria": "Libere esta frase e mais 539 com MalPop Pro", "rlEmpty": "Nenhuma frase corresponde a esse filtro.", "rlTipTag": "💡 Quando dizer", "rlCat_home": "Moradia e aluguel", "rlCat_bank": "Banco e órgão público", "rlCat_order": "Pedidos e entregas", "rlCat_call": "Ligações e reservas", "rlCat_repair": "Reparos e serviços", "rlCat_neighbor": "Vizinhos e eventos", "rlGuideTitle": "🔎 Onde você vai usar — num relance", "rlGuide_home": "Achar quarto, caução e aluguel, mudança, consertos.", "rlGuide_bank": "Abrir conta, transferências, correios, subprefeitura.", "rlGuide_order": "Compras online, entregas, apps de delivery, devoluções.", "rlGuide_call": "Ligações, reservar e remarcar, mensagens e KakaoTalk.", "rlGuide_repair": "Instalar internet, consertar eletrodomésticos, água, luz, gás, fechaduras.", "rlGuide_neighbor": "Cumprimentar vizinhos, convites, casamentos, funerais e favores.", "proF14t": "Coreano da vida real 570 — todas as frases", "proF14s": "30 frases de amostra · libere as outras 540", "proNoteRealLife": "Vida real: 30 frases de amostra abertas — o Pro libera as outras 540: moradia, banco, entregas, ligações, reparos e vizinhos."}, "fr": {"tabRealLife": "🎯 Vie réelle (570)", "srcRealLife": "Vie réelle", "seTabRealLife": "Vie réelle", "rlHeroKicker": "🎯 CORÉEN DE LA VIE RÉELLE · 570 PHRASES DU QUOTIDIEN", "rlHeroTitle": "Le coréen pour les moments qui arrivent vraiment", "rlHeroSub": "570 phrases de la vie réelle : logement, banque, commandes, appels, réparations et voisins — avec quand les dire.", "rlHeroStats": "570 phrases · 6 catégories · 30 en aperçu", "rlCountTpl": "{n} phrases", "rlMetaHint": "30 phrases d'aperçu à essayer · 540 de plus avec Pro", "rlMetaPro": "Les 570 phrases débloquées avec Pro", "rlDataNote": "Les explications et astuces sont affichées en anglais.", "rlProNoteT": "Débloquez les 540 autres phrases avec Pro", "rlProNoteS": "30 phrases d'aperçu ouvertes à l'essai — 540 de plus dans 6 catégories.", "rlLockAria": "Débloquez cette phrase et 539 autres avec MalPop Pro", "rlEmpty": "Aucune phrase ne correspond à ce filtre.", "rlTipTag": "💡 Quand le dire", "rlCat_home": "Logement et location", "rlCat_bank": "Banque et administration", "rlCat_order": "Commandes et livraisons", "rlCat_call": "Appels et réservations", "rlCat_repair": "Réparations et services", "rlCat_neighbor": "Voisins et événements", "rlGuideTitle": "🔎 Où ça sert ? — en un coup d'œil", "rlGuide_home": "Trouver un logement, caution et loyer, déménagement, réparations.", "rlGuide_bank": "Ouvrir un compte, virements, la poste, la mairie de quartier.", "rlGuide_order": "Commandes en ligne, livraisons, apps de repas, retours et remboursements.", "rlGuide_call": "Appels, réserver et décaler, SMS et KakaoTalk.", "rlGuide_repair": "Installer internet, réparer un appareil, eau, électricité, gaz, serrures.", "rlGuide_neighbor": "Saluer les voisins, invitations, mariages, funérailles et petits services.", "proF14t": "Coréen de la vie réelle 570 — toutes les phrases", "proF14s": "30 phrases d'aperçu · débloquez les 540 autres", "proNoteRealLife": "Vie réelle : 30 phrases d'aperçu ouvertes à l'essai — Pro débloque les 540 autres : logement, banque, livraisons, appels, réparations et voisins."}, "de": {"tabRealLife": "🎯 Alltag (570)", "srcRealLife": "Alltag", "seTabRealLife": "Alltag", "rlHeroKicker": "🎯 KOREANISCH FÜR DEN ALLTAG · 570 SÄTZE", "rlHeroTitle": "Koreanisch für die Momente, die wirklich passieren", "rlHeroSub": "570 Alltagssätze zu Wohnen, Bank, Bestellungen, Anrufen, Reparaturen und Nachbarn — mit Hinweis, wann du sie sagst.", "rlHeroStats": "570 Sätze · 6 Kategorien · 30 Vorschau", "rlCountTpl": "{n} Sätze", "rlMetaHint": "30 Vorschau-Sätze zum Ausprobieren · 540 weitere mit Pro", "rlMetaPro": "Alle 570 Alltagssätze mit Pro freigeschaltet", "rlDataNote": "Bedeutungen und Tipps werden auf Englisch angezeigt.", "rlProNoteT": "Die anderen 540 Alltagssätze mit Pro freischalten", "rlProNoteS": "30 Vorschau-Sätze sind offen zum Ausprobieren — 540 weitere in 6 Kategorien.", "rlLockAria": "Diesen Satz und 539 weitere mit MalPop Pro freischalten", "rlEmpty": "Keine Sätze passen zu diesem Filter.", "rlTipTag": "💡 Wann du es sagst", "rlCat_home": "Wohnen & Miete", "rlCat_bank": "Bank & Amt", "rlCat_order": "Bestellen & Lieferung", "rlCat_call": "Anrufe & Termine", "rlCat_repair": "Reparatur & Service", "rlCat_neighbor": "Nachbarn & Anlässe", "rlGuideTitle": "🔎 Wo brauchst du es? — auf einen Blick", "rlGuide_home": "Zimmer suchen, Kaution und Miete, Einzug, Reparaturen.", "rlGuide_bank": "Konto eröffnen, Überweisungen, Post, Bürgeramt.", "rlGuide_order": "Online bestellen, Lieferung, Liefer-Apps, Rückgabe und Erstattung.", "rlGuide_call": "Anrufe, Termine buchen und verschieben, SMS und KakaoTalk.", "rlGuide_repair": "Internet installieren, Geräte reparieren, Wasser, Strom, Gas, Schlösser.", "rlGuide_neighbor": "Nachbarn grüßen, Einladungen, Hochzeiten, Beerdigungen, kleine Gefallen.", "proF14t": "Alltagskoreanisch 570 — jeder Satz", "proF14s": "30 Vorschau-Sätze · schalte die anderen 540 frei", "proNoteRealLife": "Alltag: 30 Vorschau-Sätze sind offen zum Ausprobieren — Pro schaltet die anderen 540 frei: Wohnen, Bank, Lieferungen, Anrufe, Reparaturen und Nachbarn."}};
  Object.keys(RL_I18N).forEach(function (code) {
    if (!I18N[code]) return;
    Object.keys(RL_I18N[code]).forEach(function (key) { I18N[code][key] = RL_I18N[code][key]; });
  });

  /* 👑 Korea Survival Kit — 4 groups × 12 curated apps (official Google Play / App Store / brand links only, no affiliate params) */
  var KIT_GROUPS = [
    { id: 'maps', emoji: '🗺️', key: 'kitGroupMaps', sub: 'kitGroupMapsSub' },
    { id: 'taxi', emoji: '🚕', key: 'kitGroupTaxi', sub: 'kitGroupTaxiSub' },
    { id: 'food', emoji: '🍜', key: 'kitGroupFood', sub: 'kitGroupFoodSub' },
    { id: 'money', emoji: '💳', key: 'kitGroupMoney', sub: 'kitGroupMoneySub' }
  ];
  var KIT_APPS = [
    {
      id: 'navermap', group: 'maps', emoji: '🗺️', name: 'NAVER Map',
      links: { play: 'https://play.google.com/store/apps/details?id=com.nhn.android.nmap', ios: 'https://apps.apple.com/app/id311867728', web: 'https://map.naver.com/' },
      tx: {
        en: { tag: 'Korea’s #1 map — English UI with walking, bus, subway and driving directions.', tips: ['Turn on English in the app settings for English menus and navigation.', 'Open Directions → walk or transit for live bus arrivals and exit numbers.'] },
        ja: { tag: '韓国No.1の地図アプリ — 英語UIで徒歩・バス・地下鉄・車のルート案内。', tips: ['アプリ設定で英語に切り替えると、メニューとナビが英語になります。', '「ルート検索」→ 徒歩・公共交通で、バスのリアルタイム到着や出口番号を確認。'] },
        zh: { tag: '韓國第一名地圖 — 英文介面，提供步行、公車、地鐵與開車路線。', tips: ['在 App 設定中選英文，選單和導航都會變英文。', '點「路線」→ 步行或大眾運輸，可看公車即時到站與出口編號。'] },
        es: { tag: 'El mapa n.º 1 de Corea: interfaz en inglés con rutas a pie, bus, metro y coche.', tips: ['Activa el inglés en los ajustes de la app para ver menús y navegación en inglés.', 'Abre Cómo llegar → a pie o transporte para ver buses en vivo y números de salida.'] },
        id: { tag: 'Peta nomor 1 Korea — antarmuka Inggris dengan rute jalan kaki, bus, kereta bawah tanah, dan mobil.', tips: ['Atur bahasa Inggris di pengaturan aplikasi untuk menu dan navigasi berbahasa Inggris.', 'Buka Rute → jalan kaki atau transportasi umum untuk jadwal bus langsung dan nomor pintu keluar.'] },
        vi: { tag: 'Bản đồ số 1 Hàn Quốc — giao diện tiếng Anh với chỉ đường đi bộ, xe buýt, tàu điện ngầm và lái xe.', tips: ['Chọn tiếng Anh trong cài đặt ứng dụng để có menu và chỉ đường bằng tiếng Anh.', 'Mở Chỉ đường → đi bộ hoặc phương tiện công cộng để xem xe buýt thời gian thực và số cổng ra.'] },
        th: { tag: 'แผนที่อันดับ 1 ของเกาหลี — หน้าภาษาอังกฤษ พร้อมเส้นทางเดิน รถเมล์ รถไฟใต้ดิน และขับรถ', tips: ['ตั้งภาษาอังกฤษในแอปเพื่อให้เมนูและการนำทางเป็นภาษาอังกฤษ', 'เปิด เส้นทาง → เดินหรือขนส่งสาธารณะ ดูเวลารถเมล์จริงและหมายเลขทางออก'] },
        pt: { tag: 'O mapa n.º 1 da Coreia — interface em inglês com rotas a pé, ônibus, metrô e carro.', tips: ['Ative o inglês nas configurações do app para menus e navegação em inglês.', 'Abra Rotas → a pé ou transporte público para ver ônibus em tempo real e números de saída.'] },
        fr: { tag: 'La carte n° 1 en Corée — interface anglaise avec itinéraires à pied, bus, métro et voiture.', tips: ['Choisissez l’anglais dans les réglages de l’appli pour les menus et la navigation.', 'Ouvrez Itinéraires → à pied ou transports pour les bus en direct et les numéros de sortie.'] },
        de: { tag: 'Koreas Karte Nr. 1 — englische Oberfläche mit Fuß-, Bus-, U-Bahn- und Autorouten.', tips: ['Stelle in den App-Einstellungen auf Englisch um, für englische Menüs und Navigation.', 'Öffne Route → zu Fuß oder ÖPNV für Live-Busankünfte und Ausgangsnummern.'] }
      }
    },
    {
      id: 'kakaomap', group: 'maps', emoji: '🧭', name: 'KakaoMap',
      links: { play: 'https://play.google.com/store/apps/details?id=net.daum.android.map', ios: 'https://apps.apple.com/app/id304608425', web: 'https://map.kakao.com/' },
      tx: {
        en: { tag: 'Fast English map with quick walking, transit, cycling and driving routes.', tips: ['Search by English place name, or paste the Korean address from your booking.', 'Use the bike tab in Directions to find cycling routes and rental bikes.'] },
        ja: { tag: '英語対応で軽快な地図 — 徒歩・公共交通・自転車・車の最速ルート。', tips: ['英語の地名で検索するか、予約確認書の韓国語住所を貼り付けて検索。', '「ルート検索」の自転車タブで、サイクリングコースとレンタル自転車を確認。'] },
        zh: { tag: '快速的英文地圖 — 步行、大眾運輸、單車與開車的快速路線。', tips: ['用英文地名搜尋，或貼上訂房確認信裡的韓文地址。', '在「路線」選單點單車分頁，找單車路線與租借站。'] },
        es: { tag: 'Mapa rápido en inglés con rutas a pie, transporte, bici y coche.', tips: ['Busca por nombre de lugar en inglés o pega la dirección en coreano de tu reserva.', 'Usa la pestaña de bicicleta en Cómo llegar para ver rutas y bicis de alquiler.'] },
        id: { tag: 'Peta cepat berbahasa Inggris dengan rute jalan kaki, transportasi umum, sepeda, dan mobil.', tips: ['Cari dengan nama tempat berbahasa Inggris, atau tempel alamat Korea dari bukti booking.', 'Gunakan tab sepeda di Rute untuk melihat jalur sepeda dan sewa sepeda.'] },
        vi: { tag: 'Bản đồ tiếng Anh nhanh gọn với chỉ đường đi bộ, công cộng, xe đạp và ô tô.', tips: ['Tìm theo tên địa điểm tiếng Anh, hoặc dán địa chỉ tiếng Hàn từ xác nhận đặt chỗ.', 'Dùng tab xe đạp trong Chỉ đường để xem tuyến đạp xe và chỗ thuê xe.'] },
        th: { tag: 'แผนที่ภาษาอังกฤษที่เร็ว — เส้นทางเดิน ขนส่งสาธารณะ จักรยาน และขับรถ', tips: ['ค้นหาด้วยชื่อสถานที่ภาษาอังกฤษ หรือวางที่อยู่ภาษาเกาหลีจากใบจอง', 'ใช้แท็บจักรยานใน เส้นทาง เพื่อดูเส้นทางปั่นและจุดเช่าจักรยาน'] },
        pt: { tag: 'Mapa rápido em inglês com rotas a pé, transporte, bicicleta e carro.', tips: ['Pesquise pelo nome do lugar em inglês ou cole o endereço em coreano da sua reserva.', 'Use a aba de bicicleta em Rotas para ver ciclovias e aluguéis de bike.'] },
        fr: { tag: 'Carte rapide en anglais avec itinéraires à pied, transports, vélo et voiture.', tips: ['Cherchez par nom de lieu en anglais ou collez l’adresse coréenne de votre réservation.', 'Onglet vélo dans Itinéraires pour voir les pistes cyclables et les vélos en location.'] },
        de: { tag: 'Schnelle Karte auf Englisch mit Fuß-, ÖPNV-, Rad- und Autorouten.', tips: ['Suche nach dem englischen Ortsnamen oder füge die koreanische Adresse aus deiner Buchung ein.', 'Nutze im Routen-Menü den Reiter Fahrrad für Radwege und Leihräder.'] }
      }
    },
    {
      id: 'subwaykorea', group: 'maps', emoji: '🚇', name: 'Subway Korea',
      links: { play: 'https://play.google.com/store/apps/details?id=com.imagedrome.jihachul', ios: 'https://apps.apple.com/app/id325924444' },
      tx: {
        en: { tag: 'Live subway timetable, fastest transfers, exit numbers and door-side tips.', tips: ['Choose your city (Seoul, Busan, Daegu, Daejeon, Gwangju) and search a station in English.', 'Check the fast-transfer car and exit number before you board.'] },
        ja: { tag: 'リアルタイムの地下鉄時刻表、最速の乗り換え、出口番号、降車ドア案内。', tips: ['都市（ソウル・釜山・大邱・大田・光州）を選び、駅名を英語で検索。', '乗る前に「快速乗り換え」の車両と出口番号を確認。'] },
        zh: { tag: '即時地鐵時刻表、最快轉乘、出口編號與車門提示。', tips: ['先選城市（首爾、釜山、大邱、大田、光州），再用英文搜尋車站。', '上車前先看快速轉乘車廂與出口編號。'] },
        es: { tag: 'Horario de metro en vivo, transbordos más rápidos, números de salida y consejos de puerta.', tips: ['Elige tu ciudad (Seúl, Busan, Daegu, Daejeon, Gwangju) y busca una estación en inglés.', 'Mira el vagón de transbordo rápido y el número de salida antes de subir.'] },
        id: { tag: 'Jadwal kereta bawah tanah langsung, transit tercepat, nomor pintu keluar, dan tips gerbong.', tips: ['Pilih kota (Seoul, Busan, Daegu, Daejeon, Gwangju) dan cari stasiun dalam bahasa Inggris.', 'Cek gerbong transit cepat dan nomor pintu keluar sebelum naik.'] },
        vi: { tag: 'Lịch tàu điện ngầm trực tiếp, chuyển tuyến nhanh nhất, số cổng ra và mẹo chọn toa.', tips: ['Chọn thành phố (Seoul, Busan, Daegu, Daejeon, Gwangju) và tìm ga bằng tiếng Anh.', 'Xem toa chuyển tuyến nhanh và số cổng ra trước khi lên tàu.'] },
        th: { tag: 'ตารางรถไฟใต้ดินเรียลไทม์ การต่อรถที่เร็วที่สุด หมายเลขทางออก และเคล็ดลับเลือกตู้', tips: ['เลือกเมือง (โซล ปูซาน แดกู แดจอน กวางจู) แล้วค้นหาสถานีเป็นภาษาอังกฤษ', 'ดูตู้ต่อรถเร็วและหมายเลขทางออกก่อนขึ้นรถ'] },
        pt: { tag: 'Horário de metrô ao vivo, baldeações mais rápidas, números de saída e dicas de porta.', tips: ['Escolha a cidade (Seul, Busan, Daegu, Daejeon, Gwangju) e busque a estação em inglês.', 'Confira o vagão de baldeação rápida e o número da saída antes de embarcar.'] },
        fr: { tag: 'Horaires de métro en direct, correspondances les plus rapides, numéros de sortie et conseils de porte.', tips: ['Choisissez votre ville (Séoul, Busan, Daegu, Daejeon, Gwangju) et cherchez une station en anglais.', 'Vérifiez la voiture de correspondance rapide et le numéro de sortie avant de monter.'] },
        de: { tag: 'Live-U-Bahn-Fahrplan, schnellste Umstiege, Ausgangsnummern und Tür-Tipps.', tips: ['Wähle deine Stadt (Seoul, Busan, Daegu, Daejeon, Gwangju) und suche eine Station auf Englisch.', 'Prüfe vor dem Einsteigen die Schnellumstiegs-Wagen und die Ausgangsnummer.'] }
      }
    },
    {
      id: 'kakaot', group: 'taxi', emoji: '🚕', name: 'Kakao T',
      links: { play: 'https://play.google.com/store/apps/details?id=com.kakao.taxi', ios: 'https://apps.apple.com/app/id981110422' },
      tx: {
        en: { tag: 'Korea’s main taxi app — hail a taxi and pay in-app with a foreign card.', tips: ['Add a Visa or Mastercard in the payment menu to pay in the app — no cash needed.', 'Sign-up usually needs a Korean phone number — if you don’t have one, use Uber below.'] },
        ja: { tag: '韓国定番のタクシーアプリ — タクシーを呼んで、海外カードでアプリ払い。', tips: ['支払いメニューにVisaかMastercardを登録すれば、現金なしでアプリ払い。', '登録には韓国の電話番号が必要なことが多いです。ない場合は下のUberを。'] },
        zh: { tag: '韓國最常用的計程車 App — 叫車並用外國卡片在 App 內付款。', tips: ['在付款選單加入 Visa 或 Mastercard，就能在 App 內付款、不用現金。', '註冊通常需要韓國手機號碼——沒有的話，改用下方的 Uber。'] },
        es: { tag: 'La app de taxi principal de Corea: pide un taxi y paga en la app con tarjeta extranjera.', tips: ['Añade una Visa o Mastercard en el menú de pago para pagar en la app, sin efectivo.', 'El registro suele pedir un número coreano; si no tienes, usa Uber (abajo).'] },
        id: { tag: 'Aplikasi taksi utama Korea — pesan taksi dan bayar di aplikasi dengan kartu asing.', tips: ['Tambahkan Visa atau Mastercard di menu pembayaran untuk bayar di aplikasi — tanpa uang tunai.', 'Pendaftaran biasanya butuh nomor telepon Korea — kalau tidak punya, pakai Uber di bawah.'] },
        vi: { tag: 'Ứng dụng taxi chính ở Hàn Quốc — gọi taxi và thanh toán trong ứng dụng bằng thẻ quốc tế.', tips: ['Thêm Visa hoặc Mastercard vào mục thanh toán để trả trong ứng dụng — không cần tiền mặt.', 'Đăng ký thường cần số điện thoại Hàn Quốc — nếu không có, hãy dùng Uber bên dưới.'] },
        th: { tag: 'แอปแท็กซี่หลักของเกาหลี — เรียกแท็กซี่และจ่ายในแอปด้วยบัตรต่างประเทศ', tips: ['เพิ่ม Visa หรือ Mastercard ในเมนูชำระเงินเพื่อจ่ายในแอป ไม่ต้องใช้เงินสด', 'สมัครมักต้องใช้เบอร์โทรเกาหลี — ถ้าไม่มี ให้ใช้ Uber ด้านล่าง'] },
        pt: { tag: 'O principal app de táxi da Coreia — chame um táxi e pague no app com cartão estrangeiro.', tips: ['Adicione um Visa ou Mastercard no menu de pagamento para pagar no app — sem dinheiro.', 'O cadastro normalmente pede um número coreano — se não tiver, use o Uber abaixo.'] },
        fr: { tag: 'L’appli taxi principale en Corée — commandez un taxi et payez dans l’appli avec une carte étrangère.', tips: ['Ajoutez une Visa ou Mastercard dans le menu de paiement pour payer dans l’appli, sans espèces.', 'L’inscription demande souvent un numéro coréen — sinon, utilisez Uber ci-dessous.'] },
        de: { tag: 'Koreas Taxi-App Nr. 1 — Taxi rufen und in der App mit ausländischer Karte zahlen.', tips: ['Füge im Zahlungsmenü eine Visa oder Mastercard hinzu, um bargeldlos in der App zu zahlen.', 'Für die Anmeldung braucht man meist eine koreanische Nummer — sonst nutze Uber unten.'] }
      }
    },
    {
      id: 'uber', group: 'taxi', emoji: '🚗', name: 'Uber (UT Korea)',
      links: { play: 'https://play.google.com/store/apps/details?id=com.ubercab', ios: 'https://apps.apple.com/app/id368677368', web: 'https://www.uber.com/kr/en/' },
      tx: {
        en: { tag: 'Use your existing Uber account in Korea — easiest for tourists and foreign cards.', tips: ['Your Uber account, saved card and app language work in Korea as they are.', 'Uber matches licensed local taxis — pay by card in-app or choose in-person payment.'] },
        ja: { tag: 'いつものUberアカウントが韓国でも使える — 旅行者と海外カードに一番かんたん。', tips: ['Uberアカウント、登録済みカード、アプリの言語がそのまま韓国でも使えます。', 'Uberは認可された現地タクシーとマッチング — アプリのカード払いか対面払いを選択。'] },
        zh: { tag: '在韓國也能用原有的 Uber 帳號 — 對旅客和外國卡片最方便。', tips: ['你的 Uber 帳號、已存卡片和 App 語言在韓國都能直接使用。', 'Uber 會配對合法的當地計程車——可在 App 內刷卡或選當面付款。'] },
        es: { tag: 'Usa tu cuenta de Uber de siempre en Corea: lo más fácil para turistas y tarjetas extranjeras.', tips: ['Tu cuenta de Uber, tu tarjeta guardada y el idioma de la app funcionan igual en Corea.', 'Uber te conecta con taxis locales con licencia: paga con tarjeta en la app o elige pago en persona.'] },
        id: { tag: 'Pakai akun Uber yang sudah ada di Korea — paling mudah untuk turis dan kartu asing.', tips: ['Akun Uber, kartu tersimpan, dan bahasa aplikasimu langsung berfungsi di Korea.', 'Uber menghubungkanmu dengan taksi lokal berizin — bayar dengan kartu di aplikasi atau pilih bayar langsung.'] },
        vi: { tag: 'Dùng tài khoản Uber hiện có của bạn tại Hàn Quốc — dễ nhất cho khách du lịch và thẻ quốc tế.', tips: ['Tài khoản Uber, thẻ đã lưu và ngôn ngữ ứng dụng hoạt động nguyên vẹn tại Hàn Quốc.', 'Uber kết nối với taxi địa phương có giấy phép — trả bằng thẻ trong ứng dụng hoặc chọn trả trực tiếp.'] },
        th: { tag: 'ใช้บัญชี Uber เดิมของคุณในเกาหลี — ง่ายที่สุดสำหรับนักท่องเที่ยวและบัตรต่างประเทศ', tips: ['บัญชี Uber บัตรที่บันทึกไว้ และภาษาของแอปใช้ได้ทันทีในเกาหลี', 'Uber จับคู่กับแท็กซี่ท้องถิ่นที่มีใบอนุญาต — จ่ายด้วยบัตรในแอปหรือเลือกจ่ายตรงกับคนขับ'] },
        pt: { tag: 'Use sua conta Uber que já tem na Coreia — o mais fácil para turistas e cartões estrangeiros.', tips: ['Sua conta Uber, o cartão salvo e o idioma do app funcionam normalmente na Coreia.', 'O Uber conecta você a táxis locais licenciados — pague com cartão no app ou escolha pagamento presencial.'] },
        fr: { tag: 'Utilisez votre compte Uber habituel en Corée — le plus simple pour les touristes et les cartes étrangères.', tips: ['Votre compte Uber, votre carte enregistrée et la langue de l’appli fonctionnent tels quels en Corée.', 'Uber vous met en relation avec des taxis locaux agréés — payez par carte dans l’appli ou en personne.'] },
        de: { tag: 'Nutze dein bestehendes Uber-Konto in Korea — am einfachsten für Touristen und ausländische Karten.', tips: ['Dein Uber-Konto, die gespeicherte Karte und die App-Sprache funktionieren in Korea einfach weiter.', 'Uber vermittelt lizenzierte lokale Taxis — zahle per Karte in der App oder wähle Barzahlung vor Ort.'] }
      }
    },
    {
      id: 'papago', group: 'food', emoji: '🦜', name: 'Papago',
      links: { play: 'https://play.google.com/store/apps/details?id=com.naver.labs.translator', ios: 'https://apps.apple.com/app/id1147874819', web: 'https://papago.naver.com/' },
      tx: {
        en: { tag: 'NAVER’s translator — much better than Google for Korean menus, signs and phrases.', tips: ['Use camera mode to translate menus and signs live, and voice mode for short chats.', 'Download Korean offline to translate in subway dead zones.'] },
        ja: { tag: 'NAVERの翻訳アプリ — 韓国のメニューや看板、フレーズの翻訳はGoogleより断然自然です。', tips: ['カメラモードでメニューや看板をその場で翻訳、音声モードで短い会話も。', '韓国語をオフライン保存しておけば、地下鉄の電波が届かない場所でも翻訳できます。'] },
        zh: { tag: 'NAVER 的翻譯工具 — 翻韓文菜單、招牌和句子比 Google 準確得多。', tips: ['用相機模式即時翻譯菜單和招牌，用語音模式聊幾句。', '先下載韓語離線包，地鐵沒訊號時也能翻譯。'] },
        es: { tag: 'El traductor de NAVER: mucho mejor que Google para menús, carteles y frases en coreano.', tips: ['Usa el modo cámara para traducir menús y carteles en vivo, y el modo voz para charlas cortas.', 'Descarga el coreano sin conexión para traducir en zonas sin señal del metro.'] },
        id: { tag: 'Penerjemah dari NAVER — jauh lebih bagus daripada Google untuk menu, papan nama, dan frasa Korea.', tips: ['Pakai mode kamera untuk menerjemahkan menu dan papan nama secara langsung, dan mode suara untuk obrolan singkat.', 'Unduh bahasa Korea offline agar bisa menerjemah di area tanpa sinyal kereta bawah tanah.'] },
        vi: { tag: 'Ứng dụng dịch của NAVER — tốt hơn Google nhiều với thực đơn, biển hiệu và cụm từ tiếng Hàn.', tips: ['Dùng chế độ camera để dịch thực đơn và biển hiệu trực tiếp, chế độ giọng nói cho vài câu ngắn.', 'Tải tiếng Hàn ngoại tuyến để dịch ở nơi tàu điện ngầm mất sóng.'] },
        th: { tag: 'แอปแปลของ NAVER — ดีกว่า Google มากสำหรับเมนู ป้ายร้าน และวลีภาษาเกาหลี', tips: ['ใช้โหมดกล้องแปลเมนูและป้ายแบบเรียลไทม์ และโหมดเสียงสำหรับคุยสั้น ๆ', 'ดาวน์โหลดภาษาเกาหลีแบบออฟไลน์ไว้ใช้ในจุดที่รถไฟใต้ดินไม่มีสัญญาณ'] },
        pt: { tag: 'O tradutor da NAVER — muito melhor que o Google para menus, placas e frases em coreano.', tips: ['Use o modo câmera para traduzir menus e placas na hora, e o modo voz para conversas curtas.', 'Baixe o coreano offline para traduzir em áreas sem sinal do metrô.'] },
        fr: { tag: 'Le traducteur de NAVER — bien meilleur que Google pour les menus, panneaux et phrases en coréen.', tips: ['Mode caméra pour traduire en direct menus et panneaux, mode voix pour de petites conversations.', 'Téléchargez le coréen hors ligne pour traduire dans le métro sans signal.'] },
        de: { tag: 'NAVERs Übersetzer — viel besser als Google für koreanische Menüs, Schilder und Sätze.', tips: ['Kameramodus übersetzt Menüs und Schilder live, Sprachmodus hilft bei kurzen Gesprächen.', 'Lade Koreanisch offline herunter, um auch im U-Bahn-Funkloch zu übersetzen.'] }
      }
    },
    {
      id: 'catchtable', group: 'food', emoji: '🍽️', name: 'CatchTable Global',
      links: { play: 'https://play.google.com/store/apps/details?id=kr.co.catchtable.global.catchtable_global', ios: 'https://apps.apple.com/app/id1639046576', web: 'https://www.catchtable.net/' },
      tx: {
        en: { tag: 'Book viral Seoul and Busan restaurants and join waitlists — no Korean phone number.', tips: ['Sign up with Google, Apple or email — no Korean phone number or ID needed.', 'Popular spots open bookings days or weeks ahead — check the deposit and cancellation terms first.'] },
        ja: { tag: 'ソウル・釜山の話題レストランを予約・順番待ち — 韓国の電話番号は不要。', tips: ['Google・Apple・メールで登録でき、韓国の電話番号や身分証は要りません。', '人気店は数日〜数週間前から予約可能 — 保証金とキャンセル条件を先に確認。'] },
        zh: { tag: '預訂首爾、釜山的熱門餐廳與候位 — 不需要韓國手機號碼。', tips: ['用 Google、Apple 或電子郵件就能註冊，不需要韓國手機或證件。', '熱門店家會提前幾天到幾週開放訂位——先看清訂金與取消條件。'] },
        es: { tag: 'Reserva restaurantes virales en Seúl y Busan y apúntate a la lista de espera sin número coreano.', tips: ['Regístrate con Google, Apple o email: no hace falta número ni documento coreano.', 'Los sitios populares abren reservas días o semanas antes: revisa primero el depósito y la cancelación.'] },
        id: { tag: 'Pesan restoran viral di Seoul dan Busan serta ikut antrean — tanpa nomor telepon Korea.', tips: ['Daftar dengan Google, Apple, atau email — tidak perlu nomor atau identitas Korea.', 'Tempat populer membuka reservasi beberapa hari atau minggu sebelumnya — cek dulu ketentuan deposit dan pembatalan.'] },
        vi: { tag: 'Đặt chỗ và xếp hàng tại các nhà hàng nổi tiếng Seoul, Busan — không cần số điện thoại Hàn Quốc.', tips: ['Đăng ký bằng Google, Apple hoặc email — không cần số điện thoại hay giấy tờ Hàn Quốc.', 'Quán hot mở đặt chỗ trước vài ngày đến vài tuần — xem kỹ điều kiện đặt cọc và hủy trước.'] },
        th: { tag: 'จองร้านดังในโซลและปูซาน หรือต่อคิวรอ — ไม่ต้องใช้เบอร์โทรเกาหลี', tips: ['สมัครด้วย Google, Apple หรืออีเมล — ไม่ต้องใช้เบอร์โทรหรือบัตรประชาชนเกาหลี', 'ร้านดังเปิดจองล่วงหน้าหลายวันถึงหลายสัปดาห์ — ดูเงื่อนไขมัดจำและการยกเลิกก่อน'] },
        pt: { tag: 'Reserve restaurantes badalados em Seul e Busan e entre em listas de espera — sem número coreano.', tips: ['Cadastre-se com Google, Apple ou e-mail — não precisa de número nem documento coreano.', 'Lugares populares abrem reservas dias ou semanas antes — confira antes os termos de depósito e cancelamento.'] },
        fr: { tag: 'Réservez les restaurants en vogue à Séoul et Busan et rejoignez les listes d’attente — sans numéro coréen.', tips: ['Inscription avec Google, Apple ou e-mail — aucun numéro ni pièce d’identité coréenne requis.', 'Les adresses populaires ouvrent les réservations des jours ou semaines à l’avance — vérifiez d’abord l’acompte et l’annulation.'] },
        de: { tag: 'Buche angesagte Restaurants in Seoul und Busan und stell dich auf Wartelisten — ohne koreanische Nummer.', tips: ['Registrierung mit Google, Apple oder E-Mail — keine koreanische Nummer oder ID nötig.', 'Beliebte Läden öffnen Buchungen Tage oder Wochen vorher — prüfe zuerst Anzahlung und Stornierung.'] }
      }
    },
    {
      id: 'shuttle', group: 'food', emoji: '🛵', name: 'Shuttle Delivery',
      links: { play: 'https://play.google.com/store/apps/details?id=com.goshuttle', ios: 'https://apps.apple.com/app/id1220751968', web: 'https://www.shuttledelivery.co.kr/en' },
      tx: {
        en: { tag: 'English food delivery that accepts foreign cards — no Korean number needed.', tips: ['Sign up with email and pay by international card or PayPal.', 'Enter your exact address first: zones cover parts of Seoul, Busan, Daegu and Pyeongtaek.'] },
        ja: { tag: '海外カードOKの英語フードデリバリー — 韓国の電話番号は不要。', tips: ['メールで登録し、海外発行カードかPayPalで支払い。', 'まず正確な住所を入力：ソウル・釜山・大邱・平沢の一部エリアが配達対象。'] },
        zh: { tag: '接受外國卡片的英文外送服務 — 不需要韓國手機號碼。', tips: ['用電子郵件註冊，以國際信用卡或 PayPal 付款。', '先輸入正確地址：服務範圍涵蓋首爾、釜山、大邱與平澤部分地區。'] },
        es: { tag: 'Reparto de comida en inglés que acepta tarjetas extranjeras, sin número coreano.', tips: ['Regístrate con email y paga con tarjeta internacional o PayPal.', 'Ingresa tu dirección exacta primero: hay zonas en partes de Seúl, Busan, Daegu y Pyeongtaek.'] },
        id: { tag: 'Pesan makanan antarmuka Inggris yang menerima kartu asing — tanpa nomor Korea.', tips: ['Daftar dengan email dan bayar dengan kartu internasional atau PayPal.', 'Masukkan alamat lengkapmu dulu: zona layanan mencakup sebagian Seoul, Busan, Daegu, dan Pyeongtaek.'] },
        vi: { tag: 'Đặt đồ ăn giao hàng bằng tiếng Anh, nhận thẻ quốc tế — không cần số điện thoại Hàn Quốc.', tips: ['Đăng ký bằng email và thanh toán bằng thẻ quốc tế hoặc PayPal.', 'Nhập chính xác địa chỉ trước: khu vực phục vụ gồm một phần Seoul, Busan, Daegu và Pyeongtaek.'] },
        th: { tag: 'ส่งอาหารหน้าภาษาอังกฤษที่รับบัตรต่างประเทศ — ไม่ต้องใช้เบอร์เกาหลี', tips: ['สมัครด้วยอีเมลและจ่ายด้วยบัตรระหว่างประเทศหรือ PayPal', 'กรอกที่อยู่ให้ถูกต้องก่อน: พื้นที่ให้บริการครอบคลุมบางส่วนของโซล ปูซาน แดกู และพยองแท็ก'] },
        pt: { tag: 'Delivery de comida em inglês que aceita cartões estrangeiros — sem número coreano.', tips: ['Cadastre-se com e-mail e pague com cartão internacional ou PayPal.', 'Informe primeiro o endereço exato: há zonas em partes de Seul, Busan, Daegu e Pyeongtaek.'] },
        fr: { tag: 'Livraison de repas en anglais qui accepte les cartes étrangères — sans numéro coréen.', tips: ['Inscrivez-vous par e-mail et payez par carte internationale ou PayPal.', 'Saisissez d’abord l’adresse exacte : les zones couvrent des quartiers de Séoul, Busan, Daegu et Pyeongtaek.'] },
        de: { tag: 'Essenslieferung auf Englisch, die ausländische Karten akzeptiert — ohne koreanische Nummer.', tips: ['Melde dich per E-Mail an und zahle mit internationaler Karte oder PayPal.', 'Gib zuerst deine genaue Adresse ein: Zonen gibt es in Teilen von Seoul, Busan, Daegu und Pyeongtaek.'] }
      }
    },
    {
      id: 'baemin', group: 'food', emoji: '🍗', name: 'Baemin',
      links: { play: 'https://play.google.com/store/apps/details?id=com.sampleapp', ios: 'https://apps.apple.com/app/id378084485', web: 'https://www.baemin.com/' },
      tx: {
        en: { tag: 'Korea’s biggest delivery app — best if you have a Korean number or a local friend.', tips: ['The app has English menus, but sign-up usually requires a Korean phone number.', 'No Korean card? Pick cash on delivery (현금결제) or ask a local friend to order for you.'] },
        ja: { tag: '韓国最大のフードデリバリー — 韓国の電話番号か現地の友だちがいると便利。', tips: ['アプリは英語メニューにも対応していますが、登録には通常韓国の電話番号が必要です。', '韓国のカードがない場合は「現金決済（현금결제）」を選ぶか、現地の友だちに注文を頼みましょう。'] },
        zh: { tag: '韓國最大的外送 App — 有韓國電話或當地朋友會更好用。', tips: ['App 有英文介面，但註冊通常需要韓國手機號碼。', '沒有韓國卡片？選擇貨到付款現金（현금결제），或請當地朋友幫你訂。'] },
        es: { tag: 'La app de reparto más grande de Corea: mejor si tienes número coreano o un amigo local.', tips: ['La app tiene menús en inglés, pero el registro suele exigir un número coreano.', '¿Sin tarjeta coreana? Elige pago en efectivo al recibir (현금결제) o pide a un amigo local que haga el pedido.'] },
        id: { tag: 'Aplikasi pesan-antar terbesar di Korea — paling cocok kalau punya nomor Korea atau teman lokal.', tips: ['Aplikasi punya menu bahasa Inggris, tetapi pendaftaran biasanya butuh nomor telepon Korea.', 'Tidak punya kartu Korea? Pilih bayar tunai saat diantar (현금결제) atau minta teman lokal memesankan.'] },
        vi: { tag: 'Ứng dụng giao đồ ăn lớn nhất Hàn Quốc — thuận tiện nhất khi có số Hàn Quốc hoặc bạn bản địa.', tips: ['Ứng dụng có menu tiếng Anh, nhưng đăng ký thường cần số điện thoại Hàn Quốc.', 'Không có thẻ Hàn Quốc? Chọn trả tiền mặt khi nhận hàng (현금결제) hoặc nhờ bạn bản địa đặt giúp.'] },
        th: { tag: 'แอปส่งอาหารที่ใหญ่ที่สุดในเกาหลี — ใช้สะดวกสุดถ้ามีเบอร์เกาหลีหรือเพื่อนท้องถิ่น', tips: ['แอปมีเมนูภาษาอังกฤษ แต่การสมัครมักต้องใช้เบอร์โทรเกาหลี', 'ไม่มีบัตรเกาหลี? เลือกจ่ายเงินสดปลายทาง (현금결제) หรือให้เพื่อนท้องถิ่นสั่งให้'] },
        pt: { tag: 'O maior app de delivery da Coreia — melhor se você tiver número coreano ou um amigo local.', tips: ['O app tem menus em inglês, mas o cadastro geralmente pede um número de telefone coreano.', 'Sem cartão coreano? Escolha pagamento em dinheiro na entrega (현금결제) ou peça a um amigo local para fazer o pedido.'] },
        fr: { tag: 'La plus grande appli de livraison de Corée — idéale avec un numéro coréen ou un ami sur place.', tips: ['L’appli propose des menus en anglais, mais l’inscription demande généralement un numéro coréen.', 'Pas de carte coréenne ? Choisissez le paiement en espèces à la livraison (현금결제) ou demandez à un ami local de commander.'] },
        de: { tag: 'Koreas größte Liefer-App — am besten mit koreanischer Nummer oder einem Freund vor Ort.', tips: ['Die App hat englische Menüs, für die Anmeldung braucht man aber meist eine koreanische Telefonnummer.', 'Keine koreanische Karte? Wähle Barzahlung bei Lieferung (현금결제) oder lass einen lokalen Freund bestellen.'] }
      }
    },
    {
      id: 'wowpass', group: 'money', emoji: '💳', name: 'WOWPASS · T-money',
      links: { play: 'https://play.google.com/store/apps/details?id=com.wow.wowpass', ios: 'https://apps.apple.com/app/id1626691440', web: 'https://www.wowpass.io/en', web2: 'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140663' },
      tx: {
        en: { tag: 'Airport prepaid card + transit card in one — top up, tap and go.', tips: ['Get WOWPASS at a WOW Exchange kiosk (airports, subway stations, hotels) and top up KRW at the machine or in the app.', 'WOWPASS payment and T-money transit balances are separate: top up transit at convenience stores or subway machines, and tap in AND out on every ride.'] },
        ja: { tag: '空港のプリペイドカード＋交通カードが1枚に — チャージしてタッチするだけ。', tips: ['WOWPASSはWOW Exchange端末（空港・地下鉄駅・ホテル）で入手し、端末かアプリでウォンをチャージ。', 'WOWPASSの決済残高とT-moneyの交通残高は別々です。交通残高はコンビニや駅の機械でチャージし、乗り降りの両方でタッチを忘れずに。'] },
        zh: { tag: '機場預付卡＋交通卡二合一 — 儲值、感應、出發。', tips: ['在 WOW Exchange 機台（機場、地鐵站、飯店）領取 WOWPASS，並在機台或 App 儲值韓元。', 'WOWPASS 消費餘額與 T-money 交通餘額是分開的：交通餘額要在便利商店或地鐵站機器儲值，上下車都要感應。'] },
        es: { tag: 'Tarjeta prepago de aeropuerto + tarjeta de transporte en una: recarga, acerca y listo.', tips: ['Consigue WOWPASS en una máquina WOW Exchange (aeropuertos, metro, hoteles) y recarga wones en la máquina o en la app.', 'El saldo de pago WOWPASS y el de transporte T-money son separados: recarga el transporte en tiendas o máquinas del metro y acerca al entrar Y al salir.'] },
        id: { tag: 'Kartu prabayar bandara + kartu transportasi dalam satu kartu — isi saldo, tap, jalan.', tips: ['Ambil WOWPASS di mesin WOW Exchange (bandara, stasiun bawah tanah, hotel) dan isi saldo won di mesin atau aplikasi.', 'Saldo pembayaran WOWPASS dan saldo transportasi T-money terpisah: isi saldo transportasi di minimarket atau mesin stasiun, lalu tap saat naik DAN turun.'] },
        vi: { tag: 'Thẻ trả trước sân bay + thẻ đi lại trong một — nạp tiền, chạm, đi.', tips: ['Lấy WOWPASS tại máy WOW Exchange (sân bay, ga tàu điện ngầm, khách sạn) và nạp KRW tại máy hoặc trong ứng dụng.', 'Số dư thanh toán WOWPASS và số dư đi lại T-money tách riêng: nạp tiền đi lại ở cửa hàng tiện lợi hoặc máy ở ga, và chạm cả khi lên lẫn khi xuống.'] },
        th: { tag: 'บัตรเติมเงินสนามบิน + บัตรเดินทางในใบเดียว — เติมเงิน แตะ แล้วไป', tips: ['รับ WOWPASS ที่ตู้ WOW Exchange (สนามบิน สถานีรถไฟใต้ดิน โรงแรม) และเติมเงินวอนที่ตู้หรือในแอป', 'ยอดเงินชำระของ WOWPASS กับยอดเดินทาง T-money แยกกัน: เติมยอดเดินทางที่ร้านสะดวกซื้อหรือตู้ในสถานี และแตะทั้งขาขึ้นและขาลง'] },
        pt: { tag: 'Cartão pré-pago de aeroporto + cartão de transporte em um só — carregue, encoste e vá.', tips: ['Pegue o WOWPASS numa máquina WOW Exchange (aeroportos, metrô, hotéis) e recarregue wons na máquina ou no app.', 'O saldo de pagamento do WOWPASS e o saldo de transporte T-money são separados: recarregue o transporte em lojas de conveniência ou máquinas do metrô e encoste ao entrar E ao sair.'] },
        fr: { tag: 'Carte prépayée d’aéroport + carte de transport en une seule — rechargez, approchez, partez.', tips: ['Obtenez WOWPASS à une borne WOW Exchange (aéroports, stations de métro, hôtels) et rechargez des wons à la borne ou dans l’appli.', 'Le solde de paiement WOWPASS et le solde de transport T-money sont séparés : rechargez le transport en supérette ou aux bornes du métro, et validez à la montée ET à la descente.'] },
        de: { tag: 'Flughafen-Prepaidkarte + Verkehrskarte in einer — aufladen, tippen, los.', tips: ['Hol dir WOWPASS am WOW-Exchange-Automaten (Flughäfen, U-Bahn-Stationen, Hotels) und lade Won am Automaten oder in der App auf.', 'WOWPASS-Zahlungssaldo und T-money-Verkehrssaldo sind getrennt: Verkehrsguthaben im Convenience Store oder am Automaten in der Station aufladen — und beim Ein- UND Aussteigen tippen.'] }
      }
    },
    {
      id: 'klook', group: 'money', emoji: '🎟️', name: 'Klook',
      links: { play: 'https://play.google.com/store/apps/details?id=com.klook', ios: 'https://apps.apple.com/app/id961850126', web: 'https://saleinfo.co.kr/rO5HgH', webAffiliate: true },
      tx: {
        en: { tag: 'Book airport trains, SIM/eSIM, attraction tickets and tours in English with foreign cards.', tips: ['Buy AREX airport train tickets, SIM/eSIM and attraction passes in advance — scan the QR code to redeem.', 'Compare Klook for KTX/SRT train tickets and airport transfers before you fly.'] },
        ja: { tag: '空港列車・SIM/eSIM・入場券・ツアーを英語で、海外カードで予約。', tips: ['AREX空港鉄道、SIM/eSIM、入場券を事前購入 — QRコードをスキャンして利用。', '飛行機に乗る前に、KlookでKTX/SRTの列車券や空港送迎も比較してみましょう。'] },
        zh: { tag: '用英文介面和外國卡片，預訂機場快線、SIM/eSIM、景點門票與行程。', tips: ['事先買好 AREX 機場快線、SIM/eSIM 和景點票券——掃 QR 碼就能使用。', '出發前在 Klook 比一比 KTX/SRT 車票與機場接送。'] },
        es: { tag: 'Reserva trenes de aeropuerto, SIM/eSIM, entradas y tours en inglés con tarjetas extranjeras.', tips: ['Compra por adelantado el tren AREX, SIM/eSIM y entradas: escanea el código QR para canjear.', 'Compara en Klook los billetes de KTX/SRT y los traslados al aeropuerto antes de volar.'] },
        id: { tag: 'Pesan kereta bandara, SIM/eSIM, tiket atraksi dan tur dalam bahasa Inggris dengan kartu asing.', tips: ['Beli tiket kereta AREX, SIM/eSIM, dan tiket atraksi lebih awal — pindai kode QR untuk menukarkannya.', 'Bandingkan di Klook untuk tiket kereta KTX/SRT dan antar-jemput bandara sebelum terbang.'] },
        vi: { tag: 'Đặt tàu sân bay, SIM/eSIM, vé tham quan và tour bằng tiếng Anh với thẻ quốc tế.', tips: ['Mua trước vé tàu AREX, SIM/eSIM và vé tham quan — quét mã QR để sử dụng.', 'So sánh trên Klook vé tàu KTX/SRT và đưa đón sân bay trước khi bay.'] },
        th: { tag: 'จองรถไฟสนามบิน SIM/eSIM ตั๋วสถานที่เที่ยวและทัวร์ เป็นภาษาอังกฤษด้วยบัตรต่างประเทศ', tips: ['ซื้อตั๋วรถไฟ AREX, SIM/eSIM และตั๋วสถานที่เที่ยวล่วงหน้า — สแกน QR เพื่อใช้', 'เทียบราคา Klook สำหรับตั๋ว KTX/SRT และรถรับส่งสนามบินก่อนบิน'] },
        pt: { tag: 'Reserve trens de aeroporto, SIM/eSIM, ingressos e passeios em inglês com cartões estrangeiros.', tips: ['Compre antecipado o trem AREX, SIM/eSIM e ingressos — escaneie o QR code para usar.', 'Compare na Klook passagens de KTX/SRT e traslados de aeroporto antes de viajar.'] },
        fr: { tag: 'Réservez trains d’aéroport, SIM/eSIM, billets d’attractions et visites en anglais avec des cartes étrangères.', tips: ['Achetez à l’avance le train AREX, la SIM/eSIM et les billets : scannez le QR code pour valider.', 'Comparez sur Klook les billets KTX/SRT et les transferts aéroport avant de partir.'] },
        de: { tag: 'Flughafenzüge, SIM/eSIM, Attraktionstickets und Touren auf Englisch mit ausländischer Karte buchen.', tips: ['Kaufe AREX-Flughafenzug, SIM/eSIM und Attraktionstickets vorab — QR-Code scannen und einlösen.', 'Vergleiche auf Klook KTX/SRT-Tickets und Flughafentransfers, bevor du fliegst.'] }
      }
    },
    {
      id: 'korail', group: 'money', emoji: '🚄', name: 'KORAIL+ (KorailTalk)',
      links: { play: 'https://play.google.com/store/apps/details?id=com.korail.talk', ios: 'https://apps.apple.com/app/id1000558562', web: 'https://www.korail.com/' },
      tx: {
        en: { tag: 'Official KORAIL app for KTX and SRT train tickets and the KORAIL Pass.', tips: ['English menus — book KTX/SRT seats up to 2 months ahead; your ticket lives on your phone.', 'Visiting several cities? Check the KORAIL Pass for multi-day train travel.'] },
        ja: { tag: 'KTX・SRTの列車券とKORAIL Passの公式アプリ。', tips: ['英語メニュー対応 — KTX/SRTは最大2か月前から予約でき、チケットはスマホに表示されます。', '複数の都市を回るなら、数日乗り放題のKORAIL Passをチェック。'] },
        zh: { tag: 'KTX、SRT 車票與 KORAIL Pass 的官方 App。', tips: ['有英文介面——KTX/SRT 可提前 2 個月訂票，車票直接顯示在手機裡。', '要跑好幾個城市？看看可多日搭乘的 KORAIL Pass。'] },
        es: { tag: 'La app oficial de KORAIL para billetes de tren KTX y SRT y el KORAIL Pass.', tips: ['Menús en inglés: reserva KTX/SRT con hasta 2 meses de antelación y lleva el billete en el móvil.', '¿Vas a varias ciudades? Mira el KORAIL Pass para viajar en tren varios días.'] },
        id: { tag: 'Aplikasi resmi KORAIL untuk tiket kereta KTX dan SRT serta KORAIL Pass.', tips: ['Menu berbahasa Inggris — pesan kursi KTX/SRT hingga 2 bulan sebelumnya; tiket tersimpan di ponselmu.', 'Mau ke beberapa kota? Cek KORAIL Pass untuk perjalanan kereta beberapa hari.'] },
        vi: { tag: 'Ứng dụng chính thức của KORAIL cho vé tàu KTX, SRT và KORAIL Pass.', tips: ['Menu tiếng Anh — đặt ghế KTX/SRT trước tối đa 2 tháng; vé lưu ngay trên điện thoại.', 'Đi nhiều thành phố? Xem KORAIL Pass cho các chuyến tàu nhiều ngày.'] },
        th: { tag: 'แอปทางการของ KORAIL สำหรับตั๋วรถไฟ KTX และ SRT และ KORAIL Pass', tips: ['เมนูภาษาอังกฤษ — จองที่นั่ง KTX/SRT ล่วงหน้าได้ถึง 2 เดือน ตั๋วอยู่ในมือถือเลย', 'จะเที่ยวหลายเมือง? ลองดู KORAIL Pass ที่นั่งรถไฟได้หลายวัน'] },
        pt: { tag: 'App oficial da KORAIL para passagens de trem KTX e SRT e o KORAIL Pass.', tips: ['Menus em inglês — reserve assentos KTX/SRT com até 2 meses de antecedência; a passagem fica no celular.', 'Vai visitar várias cidades? Confira o KORAIL Pass para viajar de trem por vários dias.'] },
        fr: { tag: 'L’appli officielle KORAIL pour les billets de train KTX et SRT et le KORAIL Pass.', tips: ['Menus en anglais — réservez les places KTX/SRT jusqu’à 2 mois à l’avance ; le billet reste sur votre téléphone.', 'Plusieurs villes au programme ? Regardez le KORAIL Pass pour voyager en train plusieurs jours.'] },
        de: { tag: 'Die offizielle KORAIL-App für KTX- und SRT-Tickets und den KORAIL Pass.', tips: ['Englische Menüs — buche KTX/SRT-Plätze bis zu 2 Monate im Voraus; das Ticket liegt auf dem Handy.', 'Mehrere Städte besuchen? Schau dir den KORAIL Pass für mehrtägige Zugfahrten an.'] }
      }
    }
  ];

  /* Template helper for the generated language entries: "{n} patterns" → "10 patterns".
     spec is either a string or {one, other} (plural chosen when map.n === 1). */
  function fmt(spec, map) {
    var s = (spec && typeof spec === 'object') ? (map.n === 1 ? spec.one : spec.other) : spec;
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }

  /* ───────── helpers ───────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    remove: function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };

  /* ───────── lookups ───────── */
  var regionById = {}, sitById = {}, dialectById = {}, setById = {};
  D.regions.forEach(function (r) {
    regionById[r.id] = r;
    r.items.forEach(function (it) { dialectById[it.id] = it; });
  });
  (D.compareItems || []).forEach(function (it) { dialectById[it.id] = it; });
  D.situations.forEach(function (s) { sitById[s.id] = s; });
  D.sets.forEach(function (s) { setById[s.setId] = s; });
  var catById = {}, survById = {};
  S.categories.forEach(function (c) { catById[c.id] = c; });
  S.items.forEach(function (it) { survById[it.id] = it; });
  /* v3.1 — Survival 800 → 1,800: data-survival-ext3k.js (+1,000 phrases · 10 new categories × 100, first 3 of each free
     → 78 SAMPLE / 1,722 PRO site-wide) is loaded right after data-survival.js and merged before anything renders. */
  (function mergeSurvivalExt3() {
    var E = window.MALPOP_KR_SURVIVAL_EXT3K;
    if (!E || !E.categories || !E.items) return;
    E.categories.forEach(function (c) { if (c && c.id && !catById[c.id]) { S.categories.push(c); catById[c.id] = c; } });
    var added = 0;
    E.items.forEach(function (it) {
      if (it && it.id && !survById[it.id] && catById[it.category]) { S.items.push(it); survById[it.id] = it; added++; }
    });
    S.total = S.items.length; /* 800 → 1,800 */
    S.extTotal = added;
  })();
  var patCatById = {}, patById = {}, patOrder = {};
  var patReady = false, patLoading = false, patWaiters = [];

  /* v1.9 — data-patterns.js (1,000 patterns / 2,000 examples / 10 languages, ~3 MB) is loaded on demand
     the first time the Patterns tab opens, so app start stays light.
     v2.6 — Core Patterns 1,000 → 3,000: data-patterns-ext2k.js (+2,000 patterns, categories #101–#300 each)
     loads right after it and its items are appended to P.items before the Patterns / Search index is built. */
  function mergePatternExt() {
    var E = window.MALPOP_KR_PATTERNS_EXT;
    if (!E || !E.items || !P || P._extMerged) return 0;
    P._extMerged = true;
    var haveCat = {}, haveId = {}, i;
    P.categories.forEach(function (c) { haveCat[c.id] = true; });
    P.items.forEach(function (it) { haveId[it.id] = true; });
    var added = 0;
    E.items.forEach(function (it) {
      if (it && it.id && !haveId[it.id] && haveCat[it.category]) {
        P.items.push(it); haveId[it.id] = true; added++;
      }
    });
    P.total = P.items.length;
    var ex = 0;
    P.items.forEach(function (it) { ex += (it.examples || []).length; });
    P.exampleTotal = ex;
    P.extTotal = added;
    return added;
  }
  /* v3.1 — Core Patterns 3,000 → 4,000: data-patterns-ext3k.js (+1,000 patterns · 10 new categories × 100,
     1st pattern of each new category free → 20 SAMPLE / 3,980 PRO site-wide) is chained after ext2k. */
  function mergePatternExt3() {
    var E = window.MALPOP_KR_PATTERNS_EXT3K;
    if (!E || !E.items || !P || P._ext3Merged) return 0;
    P._ext3Merged = true;
    var haveCat = {}, haveId = {};
    P.categories.forEach(function (c) { haveCat[c.id] = true; });
    P.items.forEach(function (it) { haveId[it.id] = true; });
    (E.categories || []).forEach(function (c) {
      if (c && c.id && !haveCat[c.id]) { P.categories.push(c); haveCat[c.id] = true; }
    });
    var added = 0;
    E.items.forEach(function (it) {
      if (it && it.id && !haveId[it.id] && haveCat[it.category]) {
        P.items.push(it); haveId[it.id] = true; added++;
      }
    });
    P.total = P.items.length;
    var ex = 0;
    P.items.forEach(function (it) { ex += (it.examples || []).length; });
    P.exampleTotal = ex;
    P.ext3Total = added;
    return added;
  }
  function initPatternData() {
    if (patReady || !P) return;
    patReady = true;
    P.categories.forEach(function (c) { patCatById[c.id] = c; patOrder[c.id] = 0; });
    P.items.forEach(function (it) { patById[it.id] = it; });
    patCatFilter = P.categories[0].id;
  }
  function ensurePatterns(cb) {
    if (patReady) { if (cb) cb(); return; }
    if (cb) patWaiters.push(cb);
    if (patLoading) return;
    patLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-patterns.js';
    sc.async = true;
    sc.onload = function () {
      P = window.MALPOP_KR_PATTERNS;
      var done = function () {
        patLoading = false;
        try { mergePatternExt(); } catch (e) { console.warn('[patterns-ext]', e); }
        try { mergePatternExt3(); } catch (e) { console.warn('[patterns-ext3]', e); }
        initPatternData();
        var ws = patWaiters; patWaiters = [];
        ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[patterns]', e); } });
        document.dispatchEvent(new Event('malpop:patterns-ready'));
      };
      var loadExt3 = function () {
        if (window.MALPOP_KR_PATTERNS_EXT3K) { done(); return; }
        var s3 = document.createElement('script');
        s3.src = 'data-patterns-ext3k.js';
        s3.async = true;
        s3.onload = done;
        s3.onerror = function () { console.warn('MalPop Korean: data-patterns-ext3k.js failed to load — showing 3,000 patterns'); done(); };
        document.head.appendChild(s3);
      };
      if (window.MALPOP_KR_PATTERNS_EXT) { loadExt3(); return; }
      var sx = document.createElement('script');
      sx.src = 'data-patterns-ext2k.js';
      sx.async = true;
      sx.onload = loadExt3;
      sx.onerror = function () { console.warn('MalPop Korean: data-patterns-ext2k.js failed to load — showing 1,000 patterns'); loadExt3(); };
      document.head.appendChild(sx);
    };
    sc.onerror = function () { patLoading = false; console.error('MalPop Korean: data-patterns.js failed to load'); };
    document.head.appendChild(sc);
  }
  /* v3.0 — 📚 Essential Korean Vocabulary 3,000 → 5,000 → 6,000 (v3.1 ext3k).
     data-vocab.js (15 topics × 200 = 3,000) loads first; the lazy extension pack data-vocab-ext2k.js
     (10 new topics × 200 = 2,000) is chained right after it and merged BEFORE anything renders or the
     search index builds, so the first page load stays untouched (both files are requested only when the
     📚 Vocab banner opens, the 🔍 Search starts, or 🎧 Hands-Free needs the Vocab queue). */
  var V = null;
  var vocCatById = {}, vocById = {};
  var vocReady = false, vocLoading = false, vocExtReady = false, vocExt3Ready = false, vocWaiters = [];
  function initVocabData() {
    if (!V) return;
    V.topics.forEach(function (tp) { vocCatById[tp.id] = tp; });
    V.items.forEach(function (it) { vocById[it.id] = it; });
  }
  function mergeVocabExt() {
    if (vocExtReady || !V) return false;
    var E = window.MALPOP_KR_VOCAB_EXT2K;
    if (!E || !E.topics || !E.items) return false;
    E.topics.forEach(function (tp) { if (!vocCatById[tp.id]) { V.topics.push(tp); vocCatById[tp.id] = tp; } });
    var added = 0;
    E.items.forEach(function (it) { if (!vocById[it.id]) { V.items.push(it); vocById[it.id] = it; added++; } });
    V.total = V.items.length; /* 3,000 → 5,000 */
    V.freeTotal = V.items.filter(function (it) { return !!it.free; }).length; /* 300 → 500 */
    V.exampleTotal = V.items.length; /* 3,000 → 5,000 */
    V.extTotal = added;
    vocExtReady = true;
    return true;
  }
  /* v3.1 — 📚 Essential Korean Vocabulary 5,000 → 6,000: data-vocab-ext3k.js (+1,000 words · 10 new topics × 100,
     first 20 words of each new topic free → 700 SAMPLE / 5,300 PRO site-wide) is chained after ext2k. */
  function mergeVocabExt3() {
    if (vocExt3Ready || !V) return false;
    var E = window.MALPOP_KR_VOCAB_EXT3K;
    if (!E || !E.topics || !E.items) return false;
    E.topics.forEach(function (tp) { if (!vocCatById[tp.id]) { V.topics.push(tp); vocCatById[tp.id] = tp; } });
    var added = 0;
    E.items.forEach(function (it) { if (!vocById[it.id]) { V.items.push(it); vocById[it.id] = it; added++; } });
    V.total = V.items.length; /* 5,000 → 6,000 */
    V.freeTotal = V.items.filter(function (it) { return !!it.free; }).length; /* 500 → 700 */
    V.exampleTotal = V.items.length; /* 5,000 → 6,000 */
    V.ext3Total = added;
    vocExt3Ready = true;
    return true;
  }
  function finishVocabLoad() {
    vocLoading = false;
    vocReady = true;
    var ws = vocWaiters; vocWaiters = [];
    ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[vocab]', e); } });
    document.dispatchEvent(new Event('malpop:vocab-ready'));
  }
  function ensureVocab(cb) {
    if (vocReady) { if (cb) cb(); return; }
    if (cb) vocWaiters.push(cb);
    if (vocLoading) return;
    vocLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-vocab.js';
    sc.async = true;
    sc.onload = function () {
      V = window.MALPOP_KR_VOCAB;
      initVocabData();
      /* chain the 2,000-word extension pack (10 new topics) and then the +1,000 ext3k pack (10 more topics) before declaring the Vocab data ready */
      var loadExt3 = function () {
        if (window.MALPOP_KR_VOCAB_EXT3K) { mergeVocabExt3(); finishVocabLoad(); return; }
        var s3 = document.createElement('script');
        s3.src = 'data-vocab-ext3k.js';
        s3.async = true;
        s3.onload = function () { mergeVocabExt3(); finishVocabLoad(); };
        s3.onerror = function () { console.warn('MalPop Korean: data-vocab-ext3k.js failed to load — showing 5,000 words'); finishVocabLoad(); };
        document.head.appendChild(s3);
      };
      var sx = document.createElement('script');
      sx.src = 'data-vocab-ext2k.js';
      sx.async = true;
      sx.onload = function () { mergeVocabExt(); loadExt3(); };
      sx.onerror = function () { console.warn('MalPop Korean: data-vocab-ext2k.js failed to load — showing 3,000 words'); loadExt3(); };
      document.head.appendChild(sx);
    };
    sc.onerror = function () { vocLoading = false; console.error('MalPop Korean: data-vocab.js failed to load'); };
    document.head.appendChild(sc);
  }
  var REGION_ORDER = D.regions.map(function (r) { return r.id; });

  /* ───────── state ───────── */
  var lang = 'en';
  var phonOn = true;
  var activeTab = 'dialects';
  var regionFilter = 'all';
  var sitFilter = 'all';
  var catFilter = S.categories[0].id;
  var patCatFilter = 'greet';
  var PAT_PAGE = 20; /* v1.9 — first batch + each 'Show more' step (100 cards per category) */
  var patLimit = PAT_PAGE;
  var VOC_PAGE = 24; /* v2.1 — first batch + each 'Show more' step in the 3,000-word vocabulary list */
  var LS_VOCAB_SAVED = 'malpop_kr_vocab_saved_v1';
  var vocFilter = 'all';
  var vocLimit = VOC_PAGE;
  var vocMode = 'list';
  var vocFlashIdx = 0;
  var vocFlipped = false;
  /* 🃏 Flashcard 3.0 (v3.0): 3D flip · swipe ←/→ · shuffle · auto-play · N / M progress bar */
  var VOC_SWIPE_THRESHOLD = 46;
  var VOC_FLASH_AUTO_GAP = 1400;
  var vocFlashShuffle = false;
  var vocFlashShuffleSeed = 0;
  var vocFlashOrder = null;
  var vocFlashAuto = false;
  var vocFlashAutoTimer = null;
  var vocFlashAutoToken = 0;
  var vocSwipe = null;
  var vocSwipeBusy = false;
  var vocLastSwipeAt = 0;
  var vocReturnTab = 'dialects';
  var openSet = 1;
  var selectedPlan = 'yearly';
  var repeatTotal = 0;
  var quizReturnTab = 'dialects'; /* tab to return to when leaving the 🎮 Quiz panel (v1.7) */
  var kitReturnTab = 'dialects'; /* tab to return to when leaving the 👑 Korea Survival Kit panel */

  /* ───────── Pagination — render 24 cards first, "Show more (N left)" reveals the next 24 ───────── */
  var PAGE_SIZE = 24;
  var shownCount = { dialects: PAGE_SIZE, survival: PAGE_SIZE, patterns: PAGE_SIZE, compare: PAGE_SIZE, slang: PAGE_SIZE, cinema: PAGE_SIZE, kpop: PAGE_SIZE };
  function pageSizeFor(key) { return (key === 'business' || key === 'humor' || key === 'literal' || key === 'love' || key === 'connectors' || key === 'reallife') ? PARITY_PAGE : (key === 'tone' ? TONE_PAGE : PAGE_SIZE); }
  function resetShown(key) { shownCount[key] = pageSizeFor(key); }
  function moreText(key, total) {
    var left = Math.max(0, total - shownCount[key]);
    return String(t('showMore') || 'Show more ({n} left)').replace('{n}', left);
  }
  /* Update the "Show more" button under a card list (hidden when everything is shown). */
  var MORE_BTN_IDS = { dialects: 'dialectMore', patterns: 'patternMore' };
  function updateMore(key, total) {
    var btn = document.getElementById(MORE_BTN_IDS[key] || (key + 'More'));
    if (!btn) return;
    var left = total - shownCount[key];
    btn.hidden = left <= 0;
    if (left > 0) {
      btn.textContent = moreText(key, total);
      btn.setAttribute('aria-label', moreText(key, total));
    }
  }
  function slicePage(key, list) {
    return list.slice(0, shownCount[key]);
  }

  function t(key) { return I18N[lang][key]; }
  function tFn(key) { var f = I18N[lang][key]; return f.apply(null, Array.prototype.slice.call(arguments, 1)); }

  /* ───────── learner languages (10) ─────────
     EN | 日本語 | 中文 + ES · ID · VI · TH · PT · FR · DE (v1.3).
     EN is the base; JA/ZH carry their own phonetics (kana / zh_phon); the 7 new
     languages read the English romanization (easy / easy_phonetic). */
  var LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'];
  function L(obj, base) {
    if (lang === 'en') return obj[base + 'en'];
    var v = obj[base + lang];
    return (typeof v === 'string' && v) ? v : obj[base + 'en'];
  }
  function PH(obj, enField) {
    if (lang === 'ja') return obj.kana;
    if (lang === 'zh') return obj.zh_phon;
    return obj[enField];
  }
  /* language-aware field pickers */
  function rPill(r) { return L(r, 'pill_'); }
  function rShort(r) { return L(r, 'short_'); }
  function rVibe(r) { return L(r, 'vibe_short_'); }
  function sitLabel(s) { return L(s, 'label_'); }
  function sitShort(s) { return L(s, 'short_'); }
  function dPhon(it) { return PH(it, 'easy_phonetic'); }
  function dMeaning(it) { return lang === 'en' ? it.en : ((typeof it['meaning_' + lang] === 'string' && it['meaning_' + lang]) ? it['meaning_' + lang] : it.en); }
  function dTip(it) { return L(it, 'tip_'); }
  function catName(c) { return L(c, 'name_'); }
  function catTagline(c) { return L(c, 'tagline_'); }
  function sPhon(it) { return PH(it, 'easy_phonetic'); }
  function sMeaning(it) { return L(it, 'meaning_'); }
  function sTip(it) { return L(it, 'tip_'); }
  function setMeaning(s) { return lang === 'en' ? s.en : ((typeof s['meaning_' + lang] === 'string' && s['meaning_' + lang]) ? s['meaning_' + lang] : s.en); }
  function patMeaning(it) { return L(it, 'meaning_'); }
  function patPhon(it) { return PH(it, 'easy'); }
  function patTip(it) { return L(it, 'tip_'); }
  function patCatName(c) { return L(c, 'name_'); }
  function patCatTagline(c) { return L(c, 'tagline_'); }
  function exPhon(ex) { return PH(ex, 'easy'); }
  function exMeaning(ex) { return L(ex, 'meaning_'); }
  /* 📚 vocabulary pickers (v2.1) */
  function vocPhon(it) { return PH(it, 'easy'); }
  function vocExPhon(it) { if (lang === 'ja') return it.ex_kana; if (lang === 'zh') return it.ex_zh_phon; return it.ex_easy; }
  function vocMeaning(it) { return L(it, 'meaning_'); }
  function vocExMeaning(it) { return L(it, 'ex_'); }
  function vocCatName(tp) { return L(tp, 'name_'); }
  function vocCatTagline(tp) { return L(tp, 'tagline_'); }

  /* ───────── static text (data-i18n) ───────── */
  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.title = t('docTitle');
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (typeof I18N[lang][k] === 'string') el.textContent = I18N[lang][k];
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (typeof I18N[lang][k] === 'string') el.innerHTML = I18N[lang][k];
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (typeof I18N[lang][k] === 'string') el.setAttribute('placeholder', I18N[lang][k]);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (typeof I18N[lang][k] === 'string') el.setAttribute('aria-label', I18N[lang][k]);
    });
    var toggle = $('#phonToggle');
    if (toggle) toggle.setAttribute('aria-label', t('phonTitle'));
    $$('.lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var hgTab = $('#tab-hangul');
    if (hgTab && H) hgTab.textContent = hgUI('tab');
    /* keep the active chip visible inside the horizontally scrolling 10-language bar */
    var bar = $('#langSwitch');
    var activeBtn = bar ? bar.querySelector('.lang-btn.is-active') : null;
    if (bar && activeBtn) {
      var br = bar.getBoundingClientRect(), ar = activeBtn.getBoundingClientRect();
      var delta = (ar.left - br.left) - (bar.clientWidth - ar.width) / 2;
      if (delta > 1 || delta < -1) bar.scrollLeft = Math.max(0, bar.scrollLeft + delta);
    }
    applySearchI18n();
  }

  /* ───────── Dialects tab ───────── */
  function renderRegionPills() {
    var html = '<button class="pill' + (regionFilter === 'all' ? ' is-active' : '') + '" type="button" data-region="all">' + esc(t('all')) + '</button>';
    D.regions.forEach(function (r) {
      html += '<button class="pill reg r-' + r.id + (regionFilter === r.id ? ' is-active' : '') + '" type="button" data-region="' + r.id + '">' + r.flag + ' ' + esc(rPill(r)) + '</button>';
    });
    $('#regionPills').innerHTML = html;
  }

  function renderSitPills() {
    var html = '<button class="pill' + (sitFilter === 'all' ? ' is-active' : '') + '" type="button" data-sit="all">' + esc(t('all')) + '</button>';
    D.situations.forEach(function (s) {
      html += '<button class="pill' + (sitFilter === s.id ? ' is-active' : '') + '" type="button" data-sit="' + s.id + '">' + s.icon + ' ' + esc(sitShort(s)) + '</button>';
    });
    $('#sitPills').innerHTML = html;
  }

  function dialectCardHTML(it) {
    var r = regionById[it.region];
    var s = sitById[it.sit];
    var clip = clipForItem(it);
    var cAttr = clipAttr(clip);
    var tipHTML = tipUnlocked(it)
      ? '<div class="tip-box"><span class="tip-tag">' + esc(t('tipTag')) + '</span><p>' + esc(dTip(it)) + '</p></div>'
      : '<div class="tip-box is-locked" role="button" tabindex="0" data-pro-open="tip" aria-label="' + esc(t('tipLockHint')) + '"><span class="tip-tag">' + esc(t('tipProBadge')) + '</span><p class="locked-tip" aria-hidden="true">' + esc(dTip(it)) + '</p><span class="tip-lock" aria-hidden="true">🔒</span></div>';
    return '<article class="card dialect-card r-' + it.region + '" data-id="' + it.id + '">' +
      '<div class="card-top">' +
        '<span class="chip region-chip r-' + it.region + '">' + r.flag + ' ' + esc(rPill(r)) + '</span>' +
        '<span class="chip sit-chip">' + s.icon + ' ' + esc(sitLabel(s)) + '</span>' +
      '</div>' +
      '<div class="ko-row">' +
        '<h3 class="hangul notranslate" translate="no" lang="ko">' + esc(it.ko) + '</h3>' +
        '<button class="speak-big" type="button" data-speak="' + esc(it.ko) + '"' + cAttr + ' data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.ko) + '">🔊</button>' +
      '</div>' +
      '<p class="phonetic notranslate" translate="no">' + esc(dPhon(it)) + '</p>' +
      '<p class="meaning">' + esc(dMeaning(it)) + '</p>' +
      '<div class="vibe"><i class="vibe-dot"></i>' + r.flag + ' ' + esc(rVibe(r)) + '</div>' +
      tipHTML +
      '<div class="actions">' +
        '<button class="act act-primary" type="button" data-speak="' + esc(it.ko) + '"' + cAttr + ' data-rate="1">' + esc(t('actListen')) + '</button>' +
        '<button class="act act-soft" type="button" data-speak="' + esc(it.ko) + '"' + cAttr + ' data-rate="0.75">' + esc(t('actSlow')) + '</button>' +
        '<button class="act act-ink" type="button" data-repeat="d:' + it.id + '">' + esc(t('actRepeat')) + '</button>' +
        srsBtnHTML('d:' + it.id) +
      '</div>' +
    '</article>';
  }

  function dialectFiltered() {
    var list = [];
    D.regions.forEach(function (r) {
      if (regionFilter !== 'all' && r.id !== regionFilter) return;
      r.items.forEach(function (it) {
        if (sitFilter !== 'all' && it.sit !== sitFilter) return;
        list.push(it);
      });
    });
    return list;
  }

  function renderDialects() {
    var list = dialectFiltered();
    var listEl = $('#dialectList');
    listEl.innerHTML = slicePage('dialects', list).map(dialectCardHTML).join('');
    $('#dialectCount').textContent = tFn('countExpr', list.length);
    $('#dialectEmpty').hidden = list.length > 0;
    updateMore('dialects', list.length);
  }

  /* ───────── Survival tab ───────── */
  function renderCatPills() {
    var html = '';
    S.categories.forEach(function (c) {
      html += '<button class="pill' + (catFilter === c.id ? ' is-active' : '') + '" type="button" data-cat="' + c.id + '">' + c.icon + ' ' + esc(catName(c)) + '</button>';
    });
    $('#catPills').innerHTML = html;
  }

  function survCardHTML(it) {
    var c = catById[it.category];
    var lvl = it.polite_level === 'polite' ? t('politeLabel') : t('casualLabel');
    if (it.free || isPro()) {
      return '<article class="card surv-card" data-id="' + it.id + '">' +
        '<div class="card-top">' +
          '<span class="chip level-' + it.polite_level + '">' + esc(lvl) + '</span>' +
          '<span class="chip sit-chip">' + c.icon + ' ' + esc(catName(c)) + '</span>' +
        '</div>' +
        '<div class="ko-row">' +
          '<h3 class="hangul notranslate" translate="no" lang="ko">' + esc(it.hangul) + '</h3>' +
          '<button class="speak-big" type="button" data-speak="' + esc(it.hangul) + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.hangul) + '">🔊</button>' +
        '</div>' +
        '<p class="phonetic notranslate" translate="no">' + esc(sPhon(it)) + '</p>' +
        '<p class="meaning">' + esc(sMeaning(it)) + '</p>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('tipTag')) + '</span><p>' + esc(sTip(it)) + '</p></div>' +
        '<div class="actions">' +
          '<button class="act act-primary" type="button" data-speak="' + esc(it.hangul) + '" data-rate="1">' + esc(t('actListen')) + '</button>' +
          '<button class="act act-soft" type="button" data-speak="' + esc(it.hangul) + '" data-rate="0.75">' + esc(t('actSlow')) + '</button>' +
          '<button class="act act-ink" type="button" data-repeat="s:' + it.id + '">' + esc(t('actRepeat')) + '</button>' +
          srsBtnHTML('s:' + it.id) +
        '</div>' +
      '</article>';
    }
    return '<article class="card surv-card is-locked" data-id="' + it.id + '" data-pro-open="survival">' +
      '<div class="card-top">' +
        '<span class="chip level-' + it.polite_level + '">' + esc(lvl) + '</span>' +
        '<span class="pro-badge">👑 PRO</span>' +
      '</div>' +
      '<div class="ko-row">' +
        '<h3 class="hangul notranslate" translate="no" lang="ko">' + esc(it.hangul) + '</h3>' +
        '<span class="lock-ico" aria-hidden="true">🔒</span>' +
      '</div>' +
      '<p class="phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(sPhon(it)) + '</p>' +
      '<p class="meaning">' + esc(sMeaning(it)) + '</p>' +
      '<button class="lock-row" type="button" data-pro-open="survival"><span>' + esc(t('lockRow')) + '</span><span class="lock-arrow">›</span></button>' +
    '</article>';
  }

  function catFreeLabel(freeN, proN) {
    var fn = I18N[lang] && I18N[lang].catFreeFmt;
    if (typeof fn === 'function') return fn(freeN, proN);
    return freeN + ' free · ' + proN + ' pro';
  }
  function catFreePatLabel(freeN, proN) {
    var fn = I18N[lang] && I18N[lang].catFreePatFmt;
    if (typeof fn === 'function') return fn(freeN, proN);
    return freeN + ' free · ' + proN + ' pro';
  }
  function renderSurvival() {
    var c = catById[catFilter];
    var items = S.items.filter(function (it) { return it.category === c.id; });
    var freeN = items.filter(function (it) { return !!it.free; }).length;
    $('#catBanner').innerHTML =
      '<div class="cat-ico tint-' + c.tint + '">' + c.icon + '</div>' +
      '<div class="cat-txt"><b>' + esc(catName(c)) + '</b><small>' + esc(catTagline(c)) + '</small></div>' +
      '<span class="cat-free">' + esc(catFreeLabel(freeN, items.length - freeN)) + '</span>';
    $('#survivalList').innerHTML = slicePage('survival', items).map(survCardHTML).join('');
    $('#survivalCount').textContent = tFn('countExpr', items.length);
    updateMore('survival', items.length);
  }

  /* ───────── Compare tab ───────── */
  function compareCardHTML(s) {
    var sit = sitById[s.sit];
    var locked = !isPro() && s.setId > FREE_SET_COUNT;
    var open = !locked && s.setId === openSet;
    var seoul = regionById.seoul;
    var num = '#' + (s.setId < 10 ? '0' : '') + s.setId;
    if (locked) {
      return '<article class="cmp-card is-locked" data-set="' + s.setId + '">' +
        '<button class="cmp-head" type="button" data-cmp-toggle="' + s.setId + '" aria-expanded="false">' +
          '<div class="cmp-head-main">' +
            '<div class="cmp-tags"><span class="cmp-num">' + num + '</span>' +
            '<span class="chip sit-chip">' + sit.icon + ' ' + esc(sitLabel(sit)) + '</span>' +
            '<span class="pro-badge">👑 PRO</span></div>' +
            '<div class="cmp-title">' + esc(setMeaning(s)) + '</div>' +
            '<div class="cmp-preview">' + esc(rShort(seoul)) + ' · <span class="notranslate" translate="no" lang="ko">' + esc(s.standard) + '</span></div>' +
          '</div>' +
          '<span class="cmp-chev" aria-hidden="true">🔒</span>' +
        '</button>' +
        '<button class="lock-row cmp-lock" type="button" data-pro-open="compare"><span>' + esc(t('lockCompareRow')) + '</span><span class="lock-arrow">›</span></button>' +
      '</article>';
    }
    var rows = REGION_ORDER.map(function (rid) {
      var r = regionById[rid];
      var it = dialectById[s.variants[rid]];
      var cAttr = clipAttr(clipForItem(it));
      return '<div class="cmp-row r-' + rid + '">' +
        '<div class="cmp-region"><span class="flag">' + r.flag + '</span><span>' + esc(rShort(r)) + '</span></div>' +
        '<div class="cmp-phrase"><span class="cmp-ko notranslate" translate="no" lang="ko">' + esc(it.ko) + '</span><span class="phonetic notranslate" translate="no">' + esc(dPhon(it)) + '</span></div>' +
        '<button class="cmp-listen" type="button" data-speak="' + esc(it.ko) + '"' + cAttr + ' data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.ko) + '">🔊</button>' +
      '</div>';
    }).join('');
    return '<article class="cmp-card' + (open ? ' is-open' : '') + '" data-set="' + s.setId + '">' +
      '<button class="cmp-head" type="button" data-cmp-toggle="' + s.setId + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<div class="cmp-head-main">' +
          '<div class="cmp-tags"><span class="cmp-num">' + num + '</span>' +
          '<span class="chip sit-chip">' + sit.icon + ' ' + esc(sitLabel(sit)) + '</span></div>' +
          '<div class="cmp-title">' + esc(setMeaning(s)) + '</div>' +
          '<div class="cmp-preview">' + esc(rShort(seoul)) + ' · <span class="notranslate" translate="no" lang="ko">' + esc(s.standard) + '</span></div>' +
        '</div>' +
        '<span class="cmp-chev" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div class="cmp-body"' + (open ? '' : ' hidden') + '>' + rows + '</div>' +
    '</article>';
  }

  function renderCompare() {
    var html = slicePage('compare', D.sets).map(compareCardHTML).join('');
    $('#compareList').innerHTML = html;
    updateMore('compare', D.sets.length);
  }

  function toggleCompare(n) {
    openSet = (openSet === n) ? null : n;
    $$('#compareList .cmp-card').forEach(function (card) {
      var isOpen = Number(card.getAttribute('data-set')) === openSet;
      card.classList.toggle('is-open', isOpen);
      var body = card.querySelector('.cmp-body');
      if (body) body.hidden = !isOpen;
      var head = card.querySelector('.cmp-head');
      if (head) head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ───────── Patterns tab (3,000 core patterns = 1,000 × 2 examples + 2,000 × 1 example · v2.6) ─────────
     Honest free rule: the 1st pattern in each of the 10 categories is free — 10 free, 990 Pro.
     Data lazy-loads via ensurePatterns(); cards render 20 at a time (patLimit) with a Show more button. */
  function patternUnlocked(it) { return !!it.free || isPro(); }

  function renderPatternPills() {
    var html = '';
    P.categories.forEach(function (c) {
      html += '<button class="pill' + (patCatFilter === c.id ? ' is-active' : '') + '" type="button" data-patcat="' + c.id + '">' + c.icon + ' ' + esc(patCatName(c)) + '</button>';
    });
    $('#patternCatPills').innerHTML = html;
  }

  function exampleHTML(it, ex, idx) {
    var ko = esc(ex.ko);
    var key = 'p:' + it.id + ':' + idx;
    return '<div class="ex-item" data-ex="' + idx + '">' +
      '<div class="ex-head"><span class="ex-num" aria-hidden="true">' + (idx + 1) + '</span>' +
        '<p class="ex-ko notranslate" translate="no" lang="ko">' + ko + '</p></div>' +
      '<p class="ex-phon notranslate" translate="no">' + esc(exPhon(ex)) + '</p>' +
      '<p class="ex-mean">' + esc(exMeaning(ex)) + '</p>' +
      '<div class="ex-acts">' +
        '<button class="ex-btn ex-play" type="button" data-speak="' + ko + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + ko + '">▶ 1.0x</button>' +
        '<button class="ex-btn ex-slow" type="button" data-speak="' + ko + '" data-rate="0.75">🐢 0.75x</button>' +
        '<button class="ex-btn ex-rep" type="button" data-repeat="' + key + '">🔁 3×</button>' +
        srsBtnHTML('p:' + it.id + ':' + idx, 'ex-btn ex-srs') +
      '</div>' +
    '</div>';
  }

  function patternCardHTML(it) {
    var c = patCatById[it.category];
    patOrder[it.category] = (patOrder[it.category] || 0) + 1;
    var idx = patOrder[it.category];
    var num = '#' + (idx < 10 ? '0' : '') + idx;
    var top = '<div class="card-top">' +
        '<span class="chip pat-num">' + num + '</span>' +
        '<span class="chip sit-chip">' + c.icon + ' ' + esc(patCatName(c)) + '</span>' +
        (it.free ? '<span class="free-badge">' + esc(t('patternFree')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') +
      '</div>';
    if (patternUnlocked(it)) {
      var exs = (it.examples || []).map(function (ex, i) { return exampleHTML(it, ex, i); }).join('');
      return '<article class="card pattern-card" data-id="' + it.id + '">' + top +
        '<div class="ko-row">' +
          '<h3 class="hangul pat-hangul notranslate" translate="no" lang="ko">' + esc(it.pattern) + '</h3>' +
        '</div>' +
        '<p class="phonetic notranslate" translate="no">' + esc(patPhon(it)) + '</p>' +
        '<p class="meaning">' + esc(patMeaning(it)) + '</p>' +
        '<div class="tip-box"><span class="tip-tag">' + esc(t('tipTag')) + '</span><p>' + esc(patTip(it)) + '</p></div>' +
        '<div class="ex-list" aria-label="' + esc(t('examplesLabel')) + '">' + exs + '</div>' +
      '</article>';
    }
    return '<article class="card pattern-card is-locked" data-id="' + it.id + '" data-pro-open="patterns">' + top +
      '<div class="ko-row">' +
        '<h3 class="hangul pat-hangul notranslate" translate="no" lang="ko">' + esc(it.pattern) + '</h3>' +
        '<span class="lock-ico" aria-hidden="true">🔒</span>' +
      '</div>' +
      '<p class="phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(patPhon(it)) + '</p>' +
      '<p class="meaning">' + esc(patMeaning(it)) + '</p>' +
      '<button class="lock-row" type="button" data-pro-open="patterns"><span>' + esc(t('lockPatternRow')) + '</span><span class="lock-arrow">›</span></button>' +
    '</article>';
  }

  function renderPatterns() {
    if (!patReady) return;
    var c = patCatById[patCatFilter];
    patOrder[c.id] = 0;
    var items = P.items.filter(function (it) { return it.category === c.id; });
    var freeN = items.filter(function (it) { return !!it.free; }).length;
    $('#patternBanner').innerHTML =
      '<div class="cat-ico tint-' + c.tint + '">' + c.icon + '</div>' +
      '<div class="cat-txt"><b>' + esc(patCatName(c)) + '</b><small>' + esc(patCatTagline(c)) + '</small></div>' +
      '<span class="cat-free">' + esc(catFreePatLabel(freeN, items.length - freeN)) + '</span>';
    var shown = items.slice(0, patLimit);
    var html = shown.map(patternCardHTML).join('');
    if (items.length > shown.length) {
      html += '<div class="pat-more-wrap"><button class="btn-secondary pat-more" type="button" data-pat-more>' +
        esc(t('showMorePatterns')) + ' (+' + (items.length - shown.length) + ')</button></div>';
    }
    $('#patternList').innerHTML = html;
    $('#patternCount').textContent = tFn('countPatterns', items.length);
  }

  /* ───────── 📚 Essential Korean Vocabulary 3,000 (15 topics × 200 words · v2.1) ─────────
     Honest free rule: the first 20 words in each of the 15 topics are free — 300 SAMPLE, 2,700 Pro.
     Data lazy-loads via ensureVocab(); the card list renders 24 at a time with Show more.
     Two views: Card List and 1-Tap Flashcard flip. Bookmarks persist in localStorage. */
  function vocUnlocked(it) { return !!it.free || isPro(); }
  /* 🎨 50 illustrated sample words — assets/vocab-free/<id>.webp (400×400 WebP, ~5 KB each, no text inside the art).
     Only those 50 original free words (voc-<cat>-01..05 of the first 10 topics) carry a picture: other words never request a missing image. */
  var FREE_VOCAB_IMG = (function () {
    var cats = 'greet numbers food shop travel verbs adjs feelings body klife'.split(' '), o = {};
    for (var i = 0; i < cats.length; i++) for (var n = 1; n <= 5; n++) o['voc-' + cats[i] + '-0' + n] = true;
    return o;
  })();
  function vocImg(it) { return (it && it.free && FREE_VOCAB_IMG[it.id]) ? 'assets/vocab-free/' + it.id + '.webp' : ''; }
  function vocIdxOf(it) { return it.id.slice(it.id.lastIndexOf('-') + 1); }
  function vocPosKey(it) { return 'pos' + it.pos.charAt(0).toUpperCase() + it.pos.slice(1); }
  function readVocSaved() {
    try {
      var a = JSON.parse(store.get(LS_VOCAB_SAVED) || '[]');
      if (!a || typeof a.length !== 'number') return [];
      return a.filter(function (x) { return typeof x === 'string' && !!vocById[x]; });
    } catch (e) { return []; }
  }
  function vocSavedSet() {
    var o = {}, a = readVocSaved();
    for (var i = 0; i < a.length; i++) o[a[i]] = true;
    return o;
  }
  function toggleVocabSave(id) {
    if (!vocById[id]) return;
    var cur = readVocSaved(), i = cur.indexOf(id);
    if (i >= 0) cur.splice(i, 1); else { cur.push(id); questStep('save'); }
    store.set(LS_VOCAB_SAVED, JSON.stringify(cur));
    renderVocabPills();
    renderVocab();
  }
  function vocFiltered() {
    if (!vocReady) return [];
    if (vocFilter === 'saved') {
      var ss = vocSavedSet();
      return V.items.filter(function (it) { return !!ss[it.id]; });
    }
    if (vocFilter === 'all') return V.items;
    return V.items.filter(function (it) { return it.cat === vocFilter; });
  }
  function renderVocabPills() {
    if (!vocReady) return;
    var savedN = readVocSaved().length;
    var html = '<button class="pill' + (vocFilter === 'all' ? ' is-active' : '') + '" type="button" data-vocfilter="all">' + esc(t('all')) + ' · ' + V.total.toLocaleString('en-US') + '</button>';
    V.topics.forEach(function (tp) {
      html += '<button class="pill' + (vocFilter === tp.id ? ' is-active' : '') + '" type="button" data-vocfilter="' + tp.id + '">' + tp.icon + ' ' + esc(vocCatName(tp)) + '</button>';
    });
    html += '<button class="pill' + (vocFilter === 'saved' ? ' is-active' : '') + '" type="button" data-vocfilter="saved">' + esc(tFn('vocabSavedPill', savedN)) + '</button>';
    $('#vocabTopicPills').innerHTML = html;
    var pill = $('#vocabProPill');
    if (pill) pill.setAttribute('aria-pressed', isPro() ? 'true' : 'false');
    if (vsBound) { paintVsTrack(); paintVsButton(); }
  }
  function vocabCardHTML(it, ss) {
    var tp = vocCatById[it.cat];
    var saved = !!ss[it.id];
    var top = '<div class="card-top">' +
        '<span class="chip pat-num">#' + vocIdxOf(it) + '</span>' +
        '<span class="chip sit-chip">' + tp.icon + ' ' + esc(vocCatName(tp)) + '</span>' +
        '<span class="chip vc-pos">' + esc(t(vocPosKey(it))) + '</span>' +
        (it.free ? '<span class="free-badge">' + esc(t('patternFree')) + '</span>' : '<span class="pro-badge">👑 PRO</span>') +
      '</div>';
    var saveBtn = '<button class="vc-save-btn' + (saved ? ' is-saved' : '') + '" type="button" data-vocab-save="' + it.id + '" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="' + esc(t('vocabSave')) + '">🔖</button>';
    var vsrs = srsHas('v:' + it.id);
    var srsBtn = '<button class="vc-srs-btn srs-add' + (vsrs ? ' is-added' : '') + '" type="button" data-srs-add="v:' + it.id + '" aria-pressed="' + (vsrs ? 'true' : 'false') + '" aria-label="' + esc(t('srsAddAria')) + '">' + (vsrs ? '✓' : '＋') + '</button>';
    if (vocUnlocked(it)) {
      var exKo = esc(it.ex_ko);
      var vimg = vocImg(it);
      var vhead = '<div class="ko-row">' +
          '<h3 class="hangul vc-hangul notranslate" translate="no" lang="ko">' + esc(it.ko) + '</h3>' +
          '<div class="vc-row-acts">' + saveBtn + srsBtn +
            '<button class="vc-tts-btn" type="button" data-speak="' + esc(it.ko) + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.ko) + '">🔊</button>' +
          '</div>' +
        '</div>' +
        '<p class="phonetic notranslate" translate="no">' + esc(vocPhon(it)) + '</p>' +
        '<p class="meaning">' + esc(vocMeaning(it)) + '</p>';
      var vbody = vimg
        ? '<div class="vc-has-illus"><span class="vc-illus"><img src="' + vimg + '" alt="" width="400" height="400" loading="lazy" decoding="async"></span><div class="vc-info">' + vhead + '</div></div>'
        : vhead;
      return '<article class="card pattern-card vocab-card' + (vimg ? ' has-illus' : '') + '" data-id="' + it.id + '">' + top + vbody +
        '<div class="ex-item vc-ex">' +
          '<p class="ex-ko notranslate" translate="no" lang="ko">' + exKo + '</p>' +
          '<p class="ex-phon notranslate" translate="no">' + esc(vocExPhon(it)) + '</p>' +
          '<p class="ex-mean">' + esc(vocExMeaning(it)) + '</p>' +
          '<div class="ex-acts">' +
            '<button class="ex-btn ex-play" type="button" data-speak="' + exKo + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + exKo + '">▶ 1.0x</button>' +
            '<button class="ex-btn ex-slow" type="button" data-speak="' + exKo + '" data-rate="0.75">🐢 0.75x</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }
    return '<article class="card pattern-card vocab-card is-locked" data-id="' + it.id + '" data-pro-open="vocab">' + top +
      '<div class="ko-row">' +
        '<h3 class="hangul vc-hangul notranslate" translate="no" lang="ko">' + esc(it.ko) + '</h3>' +
        '<div class="vc-row-acts">' + saveBtn + '<span class="lock-ico" aria-hidden="true">🔒</span></div>' +
      '</div>' +
      '<p class="phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(vocPhon(it)) + '</p>' +
      '<p class="meaning">' + esc(vocMeaning(it)) + '</p>' +
      '<button class="lock-row" type="button" data-pro-open="vocab"><span>' + esc(t('lockVocabRow')) + '</span><span class="lock-arrow">›</span></button>' +
    '</article>';
  }
  /* ───────── 🃏 Flashcard 3.0 (v3.0) — 3D flip · swipe ←/→ · shuffle · auto-play · N / M progress bar ─────────
     · 3D flip: .vc-flash-inner turns rotateY(180deg) (CSS perspective + backface-visibility) on tap/Space.
     · Swipe: pointer/touch drag on the card — left = "Still confused" (auto-adds v:<id> to the 🔁 Review Notebook via SRS),
       right = "Got it!" → next card. Keyboard ← / → do the same, Space flips.
     · Shuffle: seeded Fisher–Yates order over the active filter (all 6,000 or one topic).
     · Auto-play: speaks the Korean word (ko-KR 1.0x), flips to the meaning, then advances (Hands-Free chain).
       The 🎧 Hands-Free button opens the full Hands-Free Radio on the current Vocab filter. */
  function vocShuffleOrder(n, seedExtra) {
    var a = new Array(n), i, j, tmp;
    for (i = 0; i < n; i++) a[i] = i;
    var seed = ((n * 7919) + (seedExtra || 0) * 104729 + 12345) >>> 0;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
    return a;
  }
  function vocFlashItems() {
    var base = vocFiltered();
    if (!vocFlashShuffle || base.length < 2) return base;
    if (!vocFlashOrder || vocFlashOrder.length !== base.length) vocFlashOrder = vocShuffleOrder(base.length, vocFlashShuffleSeed);
    var out = new Array(base.length);
    for (var i = 0; i < base.length; i++) out[i] = base[vocFlashOrder[i]];
    return out;
  }
  function paintVocabFlashTools() {
    var sh = $('#vocabFlashShuffle'), au = $('#vocabFlashAuto');
    if (sh) { sh.classList.toggle('is-on', vocFlashShuffle); sh.setAttribute('aria-pressed', vocFlashShuffle ? 'true' : 'false'); }
    if (au) {
      au.classList.toggle('is-on', vocFlashAuto);
      au.setAttribute('aria-pressed', vocFlashAuto ? 'true' : 'false');
      var lbl = au.querySelector('.vc-tool-lbl');
      if (lbl) lbl.textContent = vocFlashAuto ? t('vocabFlashAutoStop') : t('vocabFlashAuto');
    }
  }
  function stopVocabFlashAuto() {
    if (vocFlashAutoTimer) { try { window.clearTimeout(vocFlashAutoTimer); } catch (e) {} vocFlashAutoTimer = null; }
    if (vocFlashAuto) { vocFlashAuto = false; vocFlashAutoToken++; }
    paintVocabFlashTools();
  }
  function scheduleVocFlashAutoNext(token) {
    if (vocFlashAutoTimer) { try { window.clearTimeout(vocFlashAutoTimer); } catch (e) {} vocFlashAutoTimer = null; }
    vocFlashAutoTimer = window.setTimeout(function () {
      vocFlashAutoTimer = null;
      if (!vocFlashAuto || token !== vocFlashAutoToken) return;
      var items = vocFlashItems();
      if (!items.length) { stopVocabFlashAuto(); return; }
      vocFlashIdx = (vocFlashIdx + 1) % items.length;
      vocFlashAutoToken++;
      renderVocabFlash();
      vocFlashAutoRun(vocFlashAutoToken);
    }, VOC_FLASH_AUTO_GAP);
  }
  function vocFlashAutoRun(token) {
    if (!vocFlashAuto || token !== vocFlashAutoToken) return;
    var items = vocFlashItems();
    if (!items.length) { stopVocabFlashAuto(); return; }
    if (vocFlashIdx >= items.length) vocFlashIdx = 0;
    var it = items[vocFlashIdx];
    if (!vocUnlocked(it)) { scheduleVocFlashAutoNext(token); return; }
    var called = false;
    try {
      speakPhrase({ text: it.ko, rate: 1, lang: 'ko-KR', clip: null }, function (result) {
        if (!vocFlashAuto || token !== vocFlashAutoToken) return;
        if (result === 'done') {
          /* show the meaning after the word — the same rhythm as Hands-Free (Korean → meaning) */
          var el = $('#vocabFlash');
          if (el && !vocFlipped) { vocFlipped = true; el.classList.add('is-flipped'); el.setAttribute('aria-pressed', 'true'); }
        }
        scheduleVocFlashAutoNext(token);
      });
      called = true;
    } catch (e) { called = false; }
    if (!called) scheduleVocFlashAutoNext(token);
  }
  function toggleVocFlashAuto() {
    if (vocFlashAuto) { stopVocabFlashAuto(); return; }
    if (vocMode !== 'flash') setVocabMode('flash');
    if (!vocReady) return;
    var items = vocFlashItems();
    if (!items.length) return;
    vocFlashAuto = true;
    vocFlashAutoToken++;
    paintVocabFlashTools();
    vocFlashAutoRun(vocFlashAutoToken);
  }
  function toggleVocFlashShuffle() {
    var wasAuto = vocFlashAuto;
    if (vocFlashAuto) stopVocabFlashAuto();
    vocFlashShuffle = !vocFlashShuffle;
    vocFlashShuffleSeed++;
    vocFlashOrder = null;
    vocFlashIdx = 0;
    renderVocabFlash();
    paintVocabFlashTools();
    if (wasAuto) toggleVocFlashAuto();
  }
  function clearVocFlashDrag() {
    var el = $('#vocabFlash');
    if (!el) return;
    el.style.transform = '';
    el.classList.remove('is-dragging', 'swipe-left', 'swipe-right');
  }
  function setVocFlashDrag(dx) {
    var el = $('#vocabFlash');
    if (!el) return;
    var rot = Math.max(-10, Math.min(10, dx / 14));
    el.style.transform = 'translateX(' + Math.round(dx) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
    el.classList.add('is-dragging');
    el.classList.toggle('swipe-left', dx < -14);
    el.classList.toggle('swipe-right', dx > 14);
  }
  function vocFlashSwipe(dir) {
    if (vocSwipeBusy) return;
    var items = vocFlashItems();
    if (!items.length) return;
    if (vocFlashIdx >= items.length) vocFlashIdx = 0;
    var it = items[vocFlashIdx];
    if (!it) return;
    vocLastSwipeAt = Date.now();
    if (!vocUnlocked(it)) { clearVocFlashDrag(); openPro('vocab'); return; }
    if (vocFlashAuto) stopVocabFlashAuto();
    if (dir === 'left') {
      /* 👈 "Still confused" → auto-register in the 🔁 Review Notebook (SRS 1·3·7·14) */
      srsAdd({ id: 'v:' + it.id, ko: it.ko, rom: vocPhon(it), meaning: vocMeaning(it), src: 'vocab' }, { wrong: true, toast: t('vocabFlashAddedSrs') });
    } else {
      /* 👉 "Got it!" → next card */
      showToast(t('vocabFlashGotItToast'));
    }
    var el = $('#vocabFlash');
    vocSwipeBusy = true;
    if (el) {
      el.classList.remove('is-dragging', 'swipe-left', 'swipe-right');
      el.style.transform = '';
      el.classList.add(dir === 'left' ? 'is-out-left' : 'is-out-right');
    }
    window.setTimeout(function () {
      vocSwipeBusy = false;
      var list = vocFlashItems();
      if (!list.length) return;
      vocFlashIdx = (vocFlashIdx + 1) % list.length;
      renderVocabFlash(list);
    }, 170);
  }
  function bindVocFlashGestures() {
    var scene = $('#vocabFlashScene');
    if (!scene || scene.getAttribute('data-gestures-bound') === '1') return;
    scene.setAttribute('data-gestures-bound', '1');
    scene.addEventListener('pointerdown', function (ev) {
      if (vocMode !== 'flash') return;
      if (ev.target instanceof Element && ev.target.closest('button, [data-speak]')) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (!$('#vocabFlash')) return;
      vocSwipe = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, dx: 0, dy: 0, moved: false, captured: false };
    });
    scene.addEventListener('pointermove', function (ev) {
      if (!vocSwipe || vocSwipe.id !== ev.pointerId) return;
      var dx = ev.clientX - vocSwipe.x0, dy = ev.clientY - vocSwipe.y0;
      vocSwipe.dx = dx; vocSwipe.dy = dy;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) vocSwipe.moved = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (ev.cancelable) ev.preventDefault();
        if (!vocSwipe.captured) { vocSwipe.captured = true; try { scene.setPointerCapture(ev.pointerId); } catch (e) {} }
        setVocFlashDrag(dx);
      }
    });
    function endSwipe(ev) {
      if (!vocSwipe || (ev && vocSwipe.id !== ev.pointerId)) return;
      var sw = vocSwipe; vocSwipe = null;
      if (sw.captured) { try { scene.releasePointerCapture(sw.id); } catch (e) {} }
      if (Math.abs(sw.dx) >= VOC_SWIPE_THRESHOLD && Math.abs(sw.dx) > Math.abs(sw.dy)) {
        vocFlashSwipe(sw.dx < 0 ? 'left' : 'right');
      } else {
        clearVocFlashDrag();
      }
    }
    scene.addEventListener('pointerup', endSwipe);
    scene.addEventListener('pointercancel', function () { vocSwipe = null; clearVocFlashDrag(); });
  }

  function renderVocabFlash(items) {
    items = items || vocFlashItems();
    var scene = $('#vocabFlashScene'), acts = $('#vocabFlashActs'), cnt = $('#vocabFlashCount');
    paintVocabFlashTools();
    if (!items.length) {
      cnt.textContent = '0 / 0';
      scene.innerHTML = '<div class="empty">' + esc(t('vocabSavedEmpty')) + '</div>';
      acts.innerHTML = '';
      var pg0 = $('#vocabFlashProg'), fl0 = $('#vocabFlashProgFill');
      if (pg0) { pg0.setAttribute('aria-valuemax', 0); pg0.setAttribute('aria-valuenow', 0); }
      if (fl0) fl0.style.width = '0%';
      return;
    }
    if (vocFlashIdx >= items.length) vocFlashIdx = 0;
    if (vocFlashIdx < 0) vocFlashIdx = items.length - 1;
    var it = items[vocFlashIdx];
    var tp = vocCatById[it.cat];
    var saved = !!vocSavedSet()[it.id];
    var unlocked = vocUnlocked(it);
    vocFlipped = false;
    cnt.textContent = (vocFlashIdx + 1) + ' / ' + items.length;
    var prog = $('#vocabFlashProg'), fill = $('#vocabFlashProgFill');
    if (prog) { prog.setAttribute('aria-valuemax', items.length); prog.setAttribute('aria-valuenow', vocFlashIdx + 1); }
    if (fill) fill.style.width = (Math.round(((vocFlashIdx + 1) / items.length) * 10000) / 100) + '%';
    var fimg = vocImg(it);
    var front = '<span class="vc-flash-tag">' + tp.icon + ' ' + esc(vocCatName(tp)) + ' · #' + vocIdxOf(it) + '</span>' +
      (fimg ? '<span class="vc-flash-illus"><img src="' + fimg + '" alt="" width="400" height="400" decoding="async"></span>' : '') +
      '<span class="vc-flash-ko hangul notranslate" translate="no" lang="ko">' + esc(it.ko) + '</span>' +
      '<button class="vc-tts" type="button" data-speak="' + esc(it.ko) + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.ko) + '">🔊</button>' +
      (unlocked
        ? '<span class="vc-flash-hint">' + esc(t('vocabFlipHint')) + '</span>'
        : '<span class="vc-flash-lock">' + esc(t('vocabFlashLocked')) + '</span>');
    var back = unlocked
      ? '<span class="vc-flash-phon notranslate" translate="no">' + esc(vocPhon(it)) + '</span>' +
        '<span class="vc-flash-mean">' + esc(vocMeaning(it)) + '</span>' +
        '<span class="vc-flash-ex-ko notranslate" translate="no" lang="ko">' + esc(it.ex_ko) + '</span>' +
        '<span class="vc-flash-ex-phon notranslate" translate="no">' + esc(vocExPhon(it)) + '</span>' +
        '<span class="vc-flash-ex-mean">' + esc(vocExMeaning(it)) + '</span>'
      : '<span class="vc-flash-mean">' + esc(vocMeaning(it)) + '</span>' +
        '<span class="vc-flash-lock">' + esc(t('vocabFlashLocked')) + '</span>';
    scene.innerHTML = '<div class="vc-flash" id="vocabFlash" data-vocab-flip="' + it.id + '" role="button" tabindex="0" aria-pressed="false" aria-label="' + esc(t('vocabFlipHint')) + ': ' + esc(it.ko) + '">' +
      '<span class="vc-swipe-tag vc-swipe-tag-l" aria-hidden="true">← ' + esc(t('vocabFlashConfused')) + '</span>' +
      '<span class="vc-swipe-tag vc-swipe-tag-r" aria-hidden="true">' + esc(t('vocabFlashGotIt')) + ' →</span>' +
      '<div class="vc-flash-inner">' +
        '<div class="vc-face vc-flash-front">' + front + '</div>' +
        '<div class="vc-face vc-flash-back">' + back + '</div>' +
      '</div>' +
    '</div>';
    var listenText = unlocked ? it.ex_ko : it.ko;
    acts.innerHTML =
      '<button class="ex-btn ex-play" type="button" data-speak="' + esc(listenText) + '" data-rate="1" aria-label="' + esc(t('listen')) + '">🔊 ' + esc(t('listen')) + '</button>' +
      '<button class="ex-btn vc-save-flash" type="button" data-vocab-save="' + it.id + '" aria-pressed="' + (saved ? 'true' : 'false') + '">🔖 ' + esc(t('vocabSave')) + '</button>';
  }
  function renderVocab() {
    if (!vocReady) return;
    var isFlash = (vocMode === 'flash');
    var items = isFlash ? vocFlashItems() : vocFiltered();
    var list = $('#vocabList'), wrap = $('#vocabFlashWrap');
    list.hidden = isFlash;
    wrap.hidden = !isFlash;
    $('#vocabCount').textContent = tFn('countVocab', items.length);
    if (isFlash) { renderVocabFlash(items); return; }
    if (!items.length) {
      list.innerHTML = '<div class="empty">' + esc(vocFilter === 'saved' ? t('vocabSavedEmpty') : t('emptyDialect')) + '</div>';
      return;
    }
    var ss = vocSavedSet();
    var shown = items.slice(0, vocLimit);
    var html = shown.map(function (it) { return vocabCardHTML(it, ss); }).join('');
    if (items.length > shown.length) {
      html += '<div class="pat-more-wrap"><button class="btn-secondary pat-more" type="button" data-vocab-more>' +
        esc(t('vocabShowMore')) + ' (+' + (items.length - shown.length) + ')</button></div>';
    }
    list.innerHTML = html;
  }
  function setVocabMode(mode) {
    var next = (mode === 'flash') ? 'flash' : 'list';
    if (next !== 'flash' && vocFlashAuto) stopVocabFlashAuto();
    vocMode = next;
    $$('.vc-mode').forEach(function (b) {
      var on = b.getAttribute('data-vocab-mode') === vocMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderVocab();
  }
  function flipVocabCard() {
    var el = $('#vocabFlash');
    if (!el) return;
    var it = vocById[el.getAttribute('data-vocab-flip')];
    if (!it) return;
    if (!vocUnlocked(it)) { openPro('vocab'); return; }
    vocFlipped = !vocFlipped;
    el.classList.toggle('is-flipped', vocFlipped);
    el.setAttribute('aria-pressed', vocFlipped ? 'true' : 'false');
  }
  function stepVocabFlash(delta) {
    if (vocFlashAuto) stopVocabFlashAuto();
    var items = vocFlashItems();
    if (!items.length) return;
    vocFlashIdx = (vocFlashIdx + delta + items.length) % items.length;
    renderVocabFlash(items);
  }
  function setVocabFilter(f) {
    if (vocFlashAuto) stopVocabFlashAuto();
    vocFilter = f;
    vocLimit = VOC_PAGE;
    vocFlashIdx = 0;
    vocFlashOrder = null;
    renderVocabPills();
    renderVocab();
  }

  /* ───────── 🔤 3-Minute Hangul reading cheat sheet (v1.6 · 100% free · 10 learner languages) ─────────
     Step 1 how Hangul works (block formulas + interactive consonant × vowel combiner),
     Step 2 14 basic consonants + 10 basic vowels, Step 3 5 double consonants + batchim,
     Step 4 mini reading quiz (5 words). Every Hangul/phonetic glyph carries translate="no". */
  var HG_CHO = { 'ㄱ': 0, 'ㄲ': 1, 'ㄴ': 2, 'ㄷ': 3, 'ㄸ': 4, 'ㄹ': 5, 'ㅁ': 6, 'ㅂ': 7, 'ㅃ': 8, 'ㅅ': 9, 'ㅆ': 10, 'ㅇ': 11, 'ㅈ': 12, 'ㅉ': 13, 'ㅊ': 14, 'ㅋ': 15, 'ㅌ': 16, 'ㅍ': 17, 'ㅎ': 18 };
  var HG_JUNG = { 'ㅏ': 0, 'ㅐ': 1, 'ㅑ': 2, 'ㅒ': 3, 'ㅓ': 4, 'ㅔ': 5, 'ㅕ': 6, 'ㅖ': 7, 'ㅗ': 8, 'ㅘ': 9, 'ㅙ': 10, 'ㅚ': 11, 'ㅛ': 12, 'ㅜ': 13, 'ㅝ': 14, 'ㅞ': 15, 'ㅟ': 16, 'ㅠ': 17, 'ㅡ': 18, 'ㅢ': 19, 'ㅣ': 20 };
  var HG_VOW_IDX = { 'ㅏ': 0, 'ㅓ': 1, 'ㅗ': 2, 'ㅜ': 3, 'ㅡ': 4, 'ㅣ': 5 };
  var HG_FORMULAS = [
    { blocks: [{ h: 'ㄱ', s: 'g' }, { h: 'ㅏ', s: 'a' }], res: { h: '가', s: 'ga', speak: '가' }, cap: 'f1cap' },
    { blocks: [{ h: 'ㅎ', s: 'h' }, { h: 'ㅏ', s: 'a' }, { h: 'ㄴ', s: 'n' }], res: { h: '한', s: 'han', speak: '한' }, cap: 'f2cap' }
  ];
  var hgCon = 'ㄱ', hgVow = 'ㅏ';
  var hgQuiz = { idx: 0, score: 0, answered: false, picked: -1, wrongPick: -1, done: false };

  function hgUI(key) {
    if (!H || !H.ui) return '';
    var u = H.ui[lang] || H.ui.en;
    var v = u && u[key];
    if (typeof v !== 'string' || !v) v = H.ui.en[key];
    return typeof v === 'string' ? v : '';
  }
  function hgConObj(c) { for (var i = 0; i < H.consonants.length; i++) if (H.consonants[i].c === c) return H.consonants[i]; return H.consonants[0]; }
  function hgVowObj(c) { for (var i = 0; i < H.vowels.length; i++) if (H.vowels[i].c === c) return H.vowels[i]; return H.vowels[0]; }
  function hgSyllable(con, vow) { return String.fromCharCode(0xAC00 + ((HG_CHO[con] * 21) + HG_JUNG[vow]) * 28); }
  function hgSyllInfo(con, vow) {
    var co = hgConObj(con), vo = hgVowObj(vow);
    var vi = HG_VOW_IDX[vow];
    var cRom = (con === 'ㅇ') ? '' : (con === 'ㄹ' ? 'r' : co.rom);
    var rom = cRom + vo.rom;
    var row = H.syll[con];
    var local = (lang === 'ja') ? row.ja[vi] : (lang === 'zh' ? row.zh[vi] : null);
    return { syl: hgSyllable(con, vow), rom: rom, local: local };
  }
  function hgGlyph(ch, cls) {
    return '<span class="' + (cls || 'hg-glyph') + ' notranslate" translate="no" lang="ko">' + esc(ch) + '</span>';
  }
  function hgPhon(s) {
    return '<span class="notranslate" translate="no">' + esc(s) + '</span>';
  }
  function hgTileSound(t) {
    if (lang === 'ja' && t.ja) return t.ja;
    if (lang === 'zh' && t.zh) return t.zh;
    return t.rom;
  }
  function hgTileHTML(t) {
    return '<button class="hg-tile" type="button" data-speak="' + esc(t.speak) + '" aria-label="' + esc((t.c || '') + ' ' + (t.rom || '')) + '">' +
      hgGlyph(t.c) +
      '<span class="hg-snd notranslate" translate="no">' + esc(hgTileSound(t)) + '</span>' +
      '<span class="hg-hint">' + esc(t.hint[lang] || t.hint.en) + '</span>' +
    '</button>';
  }
  function hgFormulaHTML(f) {
    var parts = [];
    f.blocks.forEach(function (b, i) {
      if (i) parts.push('<span class="hg-op" aria-hidden="true">+</span>');
      parts.push('<div class="hg-blk">' + hgGlyph(b.h) + '<span class="hg-blk-s notranslate" translate="no">' + esc(b.s) + '</span></div>');
    });
    parts.push('<span class="hg-op" aria-hidden="true">=</span>');
    parts.push('<button class="hg-blk hg-blk-res" type="button" data-speak="' + esc(f.res.speak) + '" aria-label="' + esc(t('listen')) + ': ' + esc(f.res.speak) + '">' +
      hgGlyph(f.res.h) + '<span class="hg-blk-s notranslate" translate="no">' + esc(f.res.s) + '</span></button>');
    return '<div class="hg-formula"><div class="hg-formula-row">' + parts.join('') + '</div>' +
      '<div class="hg-formula-cap">' + esc(hgUI(f.cap)) + '</div></div>';
  }
  function hgCombinerHTML() {
    var info = hgSyllInfo(hgCon, hgVow);
    var conBtns = H.combiner.consonants.map(function (c) {
      return '<button class="hg-comb-btn' + (c === hgCon ? ' is-on' : '') + '" type="button" data-hg-con="' + esc(c) + '" aria-pressed="' + (c === hgCon ? 'true' : 'false') + '">' +
        hgGlyph(c) + '<span class="hg-blk-s notranslate" translate="no">' + esc(hgConObj(c).rom) + '</span></button>';
    }).join('');
    var vowBtns = H.combiner.vowels.map(function (v) {
      return '<button class="hg-comb-btn' + (v === hgVow ? ' is-on' : '') + '" type="button" data-hg-vow="' + esc(v) + '" aria-pressed="' + (v === hgVow ? 'true' : 'false') + '">' +
        hgGlyph(v) + '<span class="hg-blk-s notranslate" translate="no">' + esc(hgVowObj(v).rom) + '</span></button>';
    }).join('');
    var mainSound = info.local || info.rom;
    var romExtra = info.local ? '<span class="hg-res-rom notranslate" translate="no">' + esc(info.rom) + '</span>' : '';
    return '<div class="hg-comb">' +
      '<p class="hg-comb-title">' + esc(hgUI('combTitle')) + '</p>' +
      '<p class="hg-comb-label">' + esc(hgUI('combCon')) + '</p>' +
      '<div class="hg-comb-grid con">' + conBtns + '</div>' +
      '<p class="hg-comb-label">' + esc(hgUI('combVow')) + '</p>' +
      '<div class="hg-comb-grid vow">' + vowBtns + '</div>' +
      '<div class="hg-comb-res" id="hgCombRes">' +
        '<div class="hg-comb-res-main">' + hgGlyph(info.syl, 'hg-glyph hg-res-syl') +
          '<span class="hg-res-snd notranslate" translate="no">' + esc(mainSound) + '</span>' + romExtra + '</div>' +
        '<button class="speak-big" type="button" id="hgResSpeak" data-speak="' + esc(info.syl) + '" aria-label="' + esc(t('listen')) + ': ' + esc(info.syl) + '">🔊</button>' +
      '</div>' +
      '<p class="hg-comb-hint">' + esc(hgUI('combHint')) + '</p>' +
    '</div>';
  }
  function hgBatchimHTML() {
    return H.batchim.map(function (b) {
      var letters = b.chars.map(function (c) {
        return '<span class="hg-bm-c notranslate" translate="no" lang="ko">' + esc(c) + '</span>';
      }).join('');
      var mean = b.meaning[lang] || b.meaning.en;
      return '<button class="hg-bm-row" type="button" data-speak="' + esc(b.ex) + '" aria-label="' + esc(t('listen')) + ': ' + esc(b.ex) + '">' +
        '<span class="hg-bm-letters">' + letters + '</span>' +
        '<span class="hg-bm-main"><span class="hg-bm-snd notranslate" translate="no">' + esc(b.sound) + '</span>' +
          '<span class="hg-bm-ex">' + hgGlyph(b.ex, 'hg-glyph hg-bm-ko') + ' <span class="notranslate" translate="no">' + esc(b.exRom) + '</span> · ' + esc(mean) + '</span></span>' +
        '<span class="hg-bm-spk" aria-hidden="true">🔊</span>' +
      '</button>';
    }).join('');
  }
  function hgQuizHTML() {
    var total = H.quiz.length;
    if (hgQuiz.done) {
      return '<div class="hg-quiz" id="hgQuiz"><div class="hg-done">' +
        '<div class="hg-done-emoji">🎉</div>' +
        '<h3>' + esc(hgUI('quizDoneTitle')) + '</h3>' +
        '<p>' + esc(hgUI('quizDoneSub')) + '</p>' +
        '<div class="hg-done-actions"><button class="btn-primary" type="button" data-hg-again="1">' + esc(hgUI('quizAgain')) + '</button></div>' +
      '</div></div>';
    }
    var q = H.quiz[hgQuiz.idx];
    var qMean = q.meaning[lang] || q.meaning.en;
    var dots = '';
    for (var i = 0; i < total; i++) dots += (i < hgQuiz.idx || (i === hgQuiz.idx && hgQuiz.answered)) ? '●' : '○';
    var opts = q.opts.map(function (wi, pos) {
      var w = H.quiz[wi];
      var wm = w.meaning[lang] || w.meaning.en;
      var cls = 'hg-opt';
      if (hgQuiz.answered && pos === hgQuiz.picked) cls += ' is-correct';
      else if (pos === hgQuiz.wrongPick) cls += ' is-wrong';
      return '<button class="' + cls + '" type="button" data-hg-opt="' + pos + '"' + (hgQuiz.answered ? ' disabled' : '') + '>' +
        '<b>' + esc(wm) + '</b><span class="hg-opt-rom notranslate" translate="no">' + esc(w.rom) + '</span></button>';
    }).join('');
    var fb;
    if (hgQuiz.answered) {
      fb = '<p class="hg-quiz-fb is-good" id="hgQuizFb" aria-live="polite">' + esc(hgUI('quizCorrect')) + ' ' +
        hgGlyph(q.ko, 'hg-glyph hg-ko') + ' = ' + hgPhon(q.rom) + ' · ' + esc(qMean) + '</p>';
    } else if (hgQuiz.wrongPick >= 0) {
      fb = '<p class="hg-quiz-fb is-bad" id="hgQuizFb" aria-live="polite">' + esc(hgUI('quizWrong')) + '</p>';
    } else {
      fb = '<p class="hg-quiz-fb" id="hgQuizFb" aria-live="polite"></p>';
    }
    var next = hgQuiz.answered
      ? '<button class="btn-primary hg-quiz-next" type="button" id="hgQuizNext" data-hg-next="1">' + esc(hgUI('quizNext')) + '</button>'
      : '';
    return '<div class="hg-quiz" id="hgQuiz">' +
      '<div class="hg-quiz-top"><span id="hgQuizNum">Q ' + (hgQuiz.idx + 1) + ' / ' + total + '</span>' +
        '<span class="hg-quiz-dots" aria-hidden="true">' + dots + '</span>' +
        '<span class="hg-quiz-score" id="hgQuizScore">' + esc(hgUI('quizScore')) + ' ' + hgQuiz.score + ' / ' + total + '</span></div>' +
      '<div class="hg-quiz-word">' + hgGlyph(q.ko, 'hg-glyph hg-quiz-ko') +
        '<button class="speak-big" type="button" data-speak="' + esc(q.ko) + '" aria-label="' + esc(hgUI('quizListen')) + '">🔊</button></div>' +
      '<p class="hg-quiz-ask">' + esc(hgUI('quizAsk')) + '</p>' +
      '<div class="hg-quiz-opts">' + opts + '</div>' + fb + next +
    '</div>';
  }
  function hgStepHead(n, titleKey, subKey, timeKey) {
    return '<div class="hg-step-head"><span class="hg-num" aria-hidden="true">' + n + '</span>' +
      '<div><h3>' + esc(hgUI(titleKey)) + '</h3><p>' + esc(hgUI(subKey)) + '</p></div>' +
      (timeKey ? '<span class="hg-time">' + esc(hgUI(timeKey)) + '</span>' : '') + '</div>';
  }
  function renderHangul() {
    if (!H) return;
    var panel = $('#panel-hangul');
    if (!panel) return;
    var html = '<div class="hg-head"><div class="hg-head-top"><span class="hg-kick">' + esc(hgUI('kick')) + '</span>' +
      '<span class="hg-free" id="hgFree">' + esc(hgUI('free')) + '</span></div>' +
      '<h2 class="hg-h1" id="hgTitle">' + esc(hgUI('h1')) + '</h2>' +
      '<p class="hg-sub" id="hgSub">' + esc(hgUI('sub')) + '</p></div>';

    html += '<section class="hg-step" id="hgStep1">' + hgStepHead(1, 's1title', 's1sub', 's1time') +
      '<div class="hg-formulas" id="hgFormulas">' + HG_FORMULAS.map(hgFormulaHTML).join('') + '</div>' +
      hgCombinerHTML() + '</section>';

    html += '<section class="hg-step" id="hgStep2">' + hgStepHead(2, 'step2title', 'step2sub', '') +
      '<div class="hg-sec"><div class="hg-sec-label">' + esc(hgUI('conLabel')) + '</div>' +
        '<div class="hg-grid con" id="hgConGrid">' + H.consonants.map(hgTileHTML).join('') + '</div></div>' +
      '<div class="hg-sec"><div class="hg-sec-label">' + esc(hgUI('vowLabel')) + '</div>' +
        '<div class="hg-grid vow" id="hgVowGrid">' + H.vowels.map(hgTileHTML).join('') + '</div></div>' +
      '</section>';

    var dblTiles = H.doubles.map(function (d) {
      return '<button class="hg-tile" type="button" data-speak="' + esc(d.speak) + '" aria-label="' + esc(d.c + ' ' + d.rom) + '">' +
        hgGlyph(d.c) + '<span class="hg-snd notranslate" translate="no">' + esc(d.rom) + '</span></button>';
    }).join('');
    html += '<section class="hg-step" id="hgStep3">' + hgStepHead(3, 'step3title', 'step3sub', '') +
      '<div class="hg-sec"><div class="hg-sec-label">' + esc(hgUI('doubleLabel')) + '</div>' +
        '<div class="hg-grid dbl" id="hgDblGrid">' + dblTiles + '</div>' +
        '<p class="hg-double-note">' + esc(hgUI('doubleNote')) + '</p></div>' +
      '<div class="hg-sec"><div class="hg-sec-label">' + esc(hgUI('batchimLabel')) + '</div>' +
        '<div class="hg-batchim" id="hgBatchim">' + hgBatchimHTML() + '</div>' +
        '<p class="hg-double-note">' + esc(hgUI('batchimNote')) + '</p></div>' +
      '</section>';

    html += '<section class="hg-step" id="hgStep4">' + hgStepHead(4, 'step4title', 'step4sub', '') + hgQuizHTML() + '</section>';
    panel.innerHTML = html;
  }
  function hgPlaySyllable() {
    var btn = $('#hgResSpeak');
    if (btn) playFromButton(btn);
  }
  function hgAnswer(pos) {
    if (hgQuiz.done || hgQuiz.answered) return;
    var q = H.quiz[hgQuiz.idx];
    hgQuiz.wrongPick = -1;
    if (q.opts[pos] === hgQuiz.idx) {
      hgQuiz.answered = true;
      hgQuiz.picked = pos;
      hgQuiz.score += 1;
      renderHangul();
      launchConfetti();
    } else {
      hgQuiz.wrongPick = pos;
      var hq = H.quiz[hgQuiz.idx];
      if (hq) {
        srsAdd({ id: 'hg:' + hq.ko, ko: hq.ko, rom: hq.rom || '', meaning: (hq.meaning && (hq.meaning[lang] || hq.meaning.en)) || '', src: 'hangul' }, { wrong: true, toast: t('srsToast') });
      }
      renderHangul();
    }
  }
  function hgNext() {
    if (hgQuiz.done || !hgQuiz.answered) return;
    if (hgQuiz.idx + 1 >= H.quiz.length) {
      hgQuiz.done = true;
      renderHangul();
      launchConfetti();
      questStep('quiz');
      return;
    }
    hgQuiz.idx += 1;
    hgQuiz.answered = false;
    hgQuiz.picked = -1;
    hgQuiz.wrongPick = -1;
    renderHangul();
  }
  function hgResetQuiz() {
    hgQuiz = { idx: 0, score: 0, answered: false, picked: -1, wrongPick: -1, done: false };
    renderHangul();
  }

  /* ───────── 🎮 Today's 1-Min Quiz banner & language sync (v1.7) ───────── */
  var QUIZ_PROGRESS_KEY = 'malpop_quiz_v1:progress:global';
  function readQuizProgress() {
    try {
      var p = JSON.parse(store.get(QUIZ_PROGRESS_KEY) || 'null');
      return (p && typeof p === 'object') ? p : null;
    } catch (e) { return null; }
  }
  function renderQuizBanner() {
    var btn = $('#quizBanner');
    var sub = $('#quizBannerSub');
    if (!btn || !sub) return;
    btn.setAttribute('aria-label', t('quizBannerTitle'));
    var p = readQuizProgress();
    var d = p && p.days && p.days[todayStr()];
    if (d && typeof d.score === 'number') {
      sub.textContent = tFn('quizBannerDone', d.score, d.total || 5, p.streak || 0);
    } else {
      sub.textContent = t('quizBannerSub');
    }
  }
  function syncQuizLang() {
    var rootEl = document.getElementById('malpopQuiz');
    var api = rootEl && rootEl.__mpq;
    if (!api || typeof api.setLang !== 'function') return;
    try {
      var st = api.getState();
      if (st && st.mode === 'global' && st.lang !== lang) api.setLang(lang);
    } catch (e) {}
  }

  /* ───────── WEB PREVIEW packs: Slang (500) & Cinema (630) — catalog-data.js + assets/audio/ ─────────
     Web-exclusive tabs: the 500 viral slang lines and 630 original K-cinema lines (romance · drama ·
     comfort · K-Noir 30 — 3 SAMPLE / 27 PRO) live in the hub's catalog-data.js with meanings/tags in
     all 11 languages and 10-language tone tips on the K-Noir lines. Slang #001–#200 & Cinema #1–#300
     play their 500 bundled MP3 clips in assets/audio/; the newer lines (Slang 201–500 ·
     Cinema 301–630) have no MP3 yet and are spoken through the TTS chain (Web Speech ko-KR / native
     TTS) → 0 audio requests, 0 404s. */
  var CAT_SLANG = (CAT && CAT.slang) || [];
  var CAT_CINEMA = (CAT && CAT.cinema) || [];
  var CAT_KPOP = (CAT && CAT.kpop) || [];
  var PACK_AUDIO_BASE = 'assets/audio/';
  /* ───────── 🎧 Free-sample native Korean MP3s — 146 clips in audio/sample/ (2026-12-30) ─────────
     Natural Korean voice (speech tool · ko-kr-assistant-3 · 24 kHz mono 48 kbps · loudnorm −16 LUFS ·
     silence-trimmed 20/60 ms) for the free SAMPLE cards that had no bundled MP3:
       🎯 Real-Life Korean 570 SAMPLE 30 (rl-001 … rl-480) · 🛟 Survival 800 free 48 (3 per category) ·
       🔁 Core Patterns free 20 × examples · 📚 Vocab 6,000 first word + example of all 35 topics (70).
     Keyed by the exact Korean text shown on the card (data-speak): MP3 first at 1.0x / 0.8x / 0.75x
     (playbackRate, pitch preserved), and the existing playClip error path falls back to the TTS chain.
     Untouched: the 749 pre-existing MP3s (assets/audio/ 624 + audio/ 15 + kpop-album 100 + vocab-songs 10). */
  var SAMPLE_AUDIO_BASE = 'audio/sample/';
  var SAMPLE_AUDIO_MAP = {
    "안녕하세요, 이 근처 원룸을 보고 싶어요.": "rl-001.mp3",
    "이 방은 언제부터 들어갈 수 있어요?": "rl-002.mp3",
    "보증금은 얼마나 내야 해요?": "rl-003.mp3",
    "월세는 얼마고 관리비는 따로예요?": "rl-004.mp3",
    "관리비에는 뭐가 포함돼 있어요?": "rl-005.mp3",
    "계좌를 새로 만들고 싶어요.": "rl-096.mp3",
    "외국인도 계좌를 만들 수 있어요?": "rl-097.mp3",
    "신분증이 필요해요?": "rl-098.mp3",
    "외국인등록증을 가져왔어요.": "rl-099.mp3",
    "전화번호를 등록해야 해요?": "rl-100.mp3",
    "이거 온라인으로 주문하고 싶어요.": "rl-191.mp3",
    "주문이 잘 됐는지 확인하고 싶어요.": "rl-192.mp3",
    "주문 번호가 뭐예요?": "rl-193.mp3",
    "결제가 두 번 됐어요.": "rl-194.mp3",
    "카드 결제가 안 돼요.": "rl-195.mp3",
    "여보세요, 계세요?": "rl-286.mp3",
    "안녕하세요, 거기 맞으세요?": "rl-287.mp3",
    "지금 통화 괜찮으세요?": "rl-288.mp3",
    "잠시만요, 지금 찾아볼게요.": "rl-289.mp3",
    "조금 더 크게 말해 주시겠어요?": "rl-290.mp3",
    "인터넷을 새로 설치하고 싶어요.": "rl-381.mp3",
    "설치 기사님이 언제 오세요?": "rl-382.mp3",
    "설치비가 얼마예요?": "rl-383.mp3",
    "약정 기간이 얼마예요?": "rl-384.mp3",
    "위약금이 있어요?": "rl-385.mp3",
    "안녕하세요, 옆집에 새로 이사 온 사람이에요.": "rl-476.mp3",
    "앞으로 사이좋게 지내요.": "rl-477.mp3",
    "저는 4층에 살아요.": "rl-478.mp3",
    "어떻게 불러 드리면 돼요?": "rl-479.mp3",
    "여기 오래 사셨어요?": "rl-480.mp3",
    "아메리카노 한 잔 주세요.": "sv-cafe-01.mp3",
    "아이스로 주세요.": "sv-cafe-02.mp3",
    "덜 달게 해 주세요.": "sv-cafe-03.mp3",
    "이 역은 무슨 역이에요?": "sv-travel-01.mp3",
    "시청역은 어떻게 가요?": "sv-travel-02.mp3",
    "지하철 몇 호선이에요?": "sv-travel-03.mp3",
    "헐, 진짜?!": "sv-drama-01.mp3",
    "대박!": "sv-drama-02.mp3",
    "미쳤다…": "sv-drama-03.mp3",
    "카톡 해도 돼요?": "sv-flirting-01.mp3",
    "저녁 같이 먹을래요?": "sv-flirting-02.mp3",
    "번호 뭐예요?": "sv-flirting-03.mp3",
    "잠깐만 기다려 주세요.": "sv-polite-01.mp3",
    "잠깐만.": "sv-polite-02.mp3",
    "이름이 뭐예요?": "sv-polite-03.mp3",
    "여권 여기 있어요.": "sv-airport-01.mp3",
    "관광하러 왔어요.": "sv-airport-02.mp3",
    "일주일 있을 거예요.": "sv-airport-03.mp3",
    "예약했어요.": "sv-hotel-01.mp3",
    "체크인하고 싶어요.": "sv-hotel-02.mp3",
    "몇 시에 체크아웃이에요?": "sv-hotel-03.mp3",
    "이거 얼마예요?": "sv-store-01.mp3",
    "카드 돼요?": "sv-store-02.mp3",
    "봉투 주세요.": "sv-store-03.mp3",
    "약국이 어디 있어요?": "sv-emergency-01.mp3",
    "두통약 주세요.": "sv-emergency-02.mp3",
    "배가 아파요.": "sv-emergency-03.mp3",
    "여기 분위기 좋네요.": "sv-nightlife-01.mp3",
    "뭐 마실래요?": "sv-nightlife-02.mp3",
    "한 잔 더 할래요?": "sv-nightlife-03.mp3",
    "올리브영이 어디 있어요?": "sv-shopping-01.mp3",
    "면세점은 몇 층이에요?": "sv-shopping-02.mp3",
    "이거 면세 돼요?": "sv-shopping-03.mp3",
    "미용실 예약하고 싶어요.": "sv-beauty-01.mp3",
    "오늘 예약 가능해요?": "sv-beauty-02.mp3",
    "커트만 하고 싶어요.": "sv-beauty-03.mp3",
    "오늘도 수고하셨습니다.": "sv-work-01.mp3",
    "안녕하세요, 신입사원입니다.": "sv-work-02.mp3",
    "잘 부탁드립니다.": "sv-work-03.mp3",
    "여보세요?": "sv-phone-01.mp3",
    "전화 좀 빌려도 돼요?": "sv-phone-02.mp3",
    "휴대폰을 잃어버렸어요.": "sv-phone-03.mp3",
    "관광 안내소가 어디 있어요?": "sv-sightseeing-01.mp3",
    "관광 지도 있어요?": "sv-sightseeing-02.mp3",
    "입장권 얼마예요?": "sv-sightseeing-03.mp3",
    "내과에 가고 싶어요.": "sv-hospital-01.mp3",
    "이 근처에 피부과 있어요?": "sv-hospital-02.mp3",
    "안과를 찾고 있어요.": "sv-hospital-03.mp3",
    "안녕하세요? 만나서 반갑습니다.": "pat-greet-01-ex1.mp3",
    "안녕하세요? 오늘 날씨가 좋네요.": "pat-greet-01-ex2.mp3",
    "천천히 말해 주세요.": "pat-request-01-ex1.mp3",
    "조금만 기다려 주세요.": "pat-request-01-ex2.mp3",
    "따뜻한 라떼 한 잔 주세요.": "pat-cafe-01-ex2.mp3",
    "여기 이거 얼마예요?": "pat-shop-01-ex2.mp3",
    "화장실 어디예요?": "pat-directions-01-ex1.mp3",
    "지하철역 어디예요?": "pat-directions-01-ex2.mp3",
    "진짜요? 믿을 수 없어요.": "pat-feelings-01-ex1.mp3",
    "진짜요? 대박이네요.": "pat-feelings-01-ex2.mp3",
    "나 너를 좋아해요.": "pat-love-01-ex1.mp3",
    "저는 매운 음식을 좋아해요.": "pat-love-01-ex2.mp3",
    "한국에 가고 싶어요.": "pat-plans-01-ex1.mp3",
    "오늘은 집에서 쉬고 싶어요.": "pat-plans-01-ex2.mp3",
    "정말 죄송합니다.": "pat-polite-01-ex1.mp3",
    "죄송합니다. 제가 실수했어요.": "pat-polite-01-ex2.mp3",
    "도와주세요! 길을 잃었어요.": "pat-help-01-ex1.mp3",
    "도와주세요! 지갑을 도둑맞았어요.": "pat-help-01-ex2.mp3",
    "안녕": "voc-greet-01.mp3",
    "안녕! 오늘 날씨 좋다.": "voc-greet-01-ex.mp3",
    "하나": "voc-numbers-01.mp3",
    "사과 하나 주세요.": "voc-numbers-01-ex.mp3",
    "밥": "voc-food-01.mp3",
    "밥 먹었어요?": "voc-food-01-ex.mp3",
    "돈": "voc-shop-01.mp3",
    "돈이 없어요.": "voc-shop-01-ex.mp3",
    "지하철": "voc-travel-01.mp3",
    "지하철을 타고 가요.": "voc-travel-01-ex.mp3",
    "먹다": "voc-verbs-01.mp3",
    "아침을 먹었어요.": "voc-verbs-01-ex.mp3",
    "좋다": "voc-adjs-01.mp3",
    "날씨가 정말 좋아요.": "voc-adjs-01-ex.mp3",
    "기쁘다": "voc-feelings-01.mp3",
    "시험에 합격해서 기뻐요.": "voc-feelings-01-ex.mp3",
    "머리": "voc-body-01.mp3",
    "머리가 아파요.": "voc-body-01-ex.mp3",
    "한국": "voc-klife-01.mp3",
    "한국에 온 지 일 년 됐어요.": "voc-klife-01-ex.mp3",
    "출장비": "voc-work-01.mp3",
    "이번 출장비는 다음 주에 정산해요.": "voc-work-01-ex.mp3",
    "스킨": "voc-beauty-01.mp3",
    "세안 후에 스킨을 발라요.": "voc-beauty-01-ex.mp3",
    "스마트폰": "voc-tech-01.mp3",
    "스마트폰으로 사진을 찍었어요.": "voc-tech-01-ex.mp3",
    "남자친구": "voc-dating-01.mp3",
    "남자친구와 영화를 봤어요.": "voc-dating-01-ex.mp3",
    "정월대보름": "voc-culture-01.mp3",
    "정월대보름에 부럼을 깼어요.": "voc-culture-01-ex.mp3",
    "세탁기": "voc-daily-01.mp3",
    "세탁기에 빨래를 넣었어요.": "voc-daily-01-ex.mp3",
    "회계사": "voc-office-01.mp3",
    "회계사가 세금 계산을 도와주었어요.": "voc-office-01-ex.mp3",
    "자유여행": "voc-trip-01.mp3",
    "자유여행으로 제주도를 돌아다녔어요.": "voc-trip-01-ex.mp3",
    "피아노": "voc-arts-01.mp3",
    "누나가 거실에서 피아노를 쳐요.": "voc-arts-01-ex.mp3",
    "덕질": "voc-kpop-01.mp3",
    "주말에는 집에서 덕질을 해요.": "voc-kpop-01-ex.mp3",
    "뉴스": "voc-media-01.mp3",
    "저녁 뉴스에서 그 소식을 들었어요.": "voc-media-01-ex.mp3",
    "정부": "voc-society-01.mp3",
    "정부가 새 정책을 발표했어요.": "voc-society-01-ex.mp3",
    "과학": "voc-science-01.mp3",
    "과학은 세상을 이해하는 방법이에요.": "voc-science-01-ex.mp3",
    "아련하다": "voc-nuance-01.mp3",
    "옛 사진을 보니 마음이 아련해요.": "voc-nuance-01-ex.mp3",
    "눈이 높다": "voc-idiom-01.mp3",
    "그분은 눈이 높아서 아무것도 마음에 안 들어요.": "voc-idiom-01-ex.mp3"
  };
  /* ───────── 🎧 Core real-life native Korean MP3s — +200 clips in audio/core200/ (2026-12-30) ─────────
     Second wave: the next core lines of 🎯 Real-Life Korean 570 (10 per category after the SAMPLE 5 = 60),
     🛟 Survival 800 (5 per category after the free 3 = 80) and 🔁 Core Patterns (next 3 patterns per category,
     both examples = 60; one duplicate text with Survival merged → next fresh example). Total 200 unique texts.
     Same voice/format as audio/sample/: speech ko-kr-assistant-3 · 24 kHz mono 48 kbps · loudnorm −16 LUFS.
     The 146-clip SAMPLE_AUDIO_MAP stays untouched; sampleClipFor() checks SAMPLE first, then CORE. */
  var CORE_AUDIO_BASE = 'audio/core200/';
  var CORE_AUDIO_MAP = {
    "전세로도 살 수 있어요?": "rl-006.mp3",
    "보증금을 조금 낮출 수 있을까요?": "rl-007.mp3",
    "방은 몇 층이에요?": "rl-008.mp3",
    "엘리베이터가 있어요?": "rl-009.mp3",
    "채광은 괜찮아요?": "rl-010.mp3",
    "수압은 괜찮아요?": "rl-011.mp3",
    "온수는 잘 나와요?": "rl-012.mp3",
    "방음은 잘 돼요?": "rl-013.mp3",
    "벌레는 안 나와요?": "rl-014.mp3",
    "반려동물을 키워도 돼요?": "rl-015.mp3",
    "이 계좌는 수수료가 있어요?": "rl-101.mp3",
    "해외 송금은 어떻게 해요?": "rl-102.mp3",
    "해외로 송금하고 싶어요.": "rl-103.mp3",
    "송금 수수료가 얼마예요?": "rl-104.mp3",
    "송금 받으려면 뭐가 필요해요?": "rl-105.mp3",
    "제 계좌번호를 확인하고 싶어요.": "rl-106.mp3",
    "통장은 언제 나와요?": "rl-107.mp3",
    "체크카드를 만들고 싶어요.": "rl-108.mp3",
    "카드 비밀번호는 어떻게 설정해요?": "rl-109.mp3",
    "해외 결제가 되는 카드인지 알려 주세요.": "rl-110.mp3",
    "무통장 입금으로 할게요.": "rl-196.mp3",
    "결제가 끝났는지 확인해 주세요.": "rl-197.mp3",
    "쿠폰을 적용하고 싶어요.": "rl-198.mp3",
    "배송비는 무료예요?": "rl-199.mp3",
    "이 상품 배송이 되나요?": "rl-200.mp3",
    "해외 배송도 가능해요?": "rl-201.mp3",
    "장바구니에 담아 두었어요.": "rl-202.mp3",
    "이거 아직 남아 있어요?": "rl-203.mp3",
    "품절이면 알려 주세요.": "rl-204.mp3",
    "다음 주에 다시 들어올 예정이에요?": "rl-205.mp3",
    "천천히 말씀해 주세요.": "rl-291.mp3",
    "방금 뭐라고 하셨어요?": "rl-292.mp3",
    "제 말 잘 들리세요?": "rl-293.mp3",
    "전화가 끊겼어요.": "rl-294.mp3",
    "제가 다시 전화드릴게요.": "rl-295.mp3",
    "나중에 다시 걸어도 돼요?": "rl-296.mp3",
    "담당자분 계세요?": "rl-297.mp3",
    "다른 분께 연결해 드릴게요.": "rl-298.mp3",
    "잘못 걸었습니다.": "rl-299.mp3",
    "여기 전화번호가 바뀌었어요?": "rl-300.mp3",
    "와이파이 공유기를 같이 주세요.": "rl-386.mp3",
    "공유기 비밀번호가 뭐예요?": "rl-387.mp3",
    "인터넷 속도가 너무 느려요.": "rl-388.mp3",
    "와이파이가 자꾸 끊어져요.": "rl-389.mp3",
    "TV도 같이 신청하고 싶어요.": "rl-390.mp3",
    "케이블 설치를 예약하고 싶어요.": "rl-391.mp3",
    "설치 날짜를 바꿀 수 있을까요?": "rl-392.mp3",
    "기사님이 안 오셨어요.": "rl-393.mp3",
    "설치 기사님께 전화번호를 남겨 드릴게요.": "rl-394.mp3",
    "집 구조가 좀 복잡해요.": "rl-395.mp3",
    "이 동네 살기 좋아요?": "rl-481.mp3",
    "이 근처에 마트 있어요?": "rl-482.mp3",
    "짐 옮기는 거 도와드릴까요?": "rl-483.mp3",
    "어디서 오셨어요?": "rl-484.mp3",
    "우리 층에 새 이웃이 생겼어요.": "rl-485.mp3",
    "문 앞에 인사하러 왔어요.": "rl-486.mp3",
    "작은 선물이에요.": "rl-487.mp3",
    "부담 없이 받으세요.": "rl-488.mp3",
    "우리 아이가 시끄러울 수도 있어요.": "rl-489.mp3",
    "소음이 있으면 말씀해 주세요.": "rl-490.mp3",
    "포장해 주세요.": "sv-cafe-04.mp3",
    "계산은 어디서 해요?": "sv-cafe-05.mp3",
    "이거 안 매워요?": "sv-cafe-06.mp3",
    "메뉴 추천해 주세요.": "sv-cafe-07.mp3",
    "물 좀 주세요.": "sv-cafe-08.mp3",
    "갈아타야 해요?": "sv-travel-04.mp3",
    "여기서 세워 주세요.": "sv-travel-05.mp3",
    "공항까지 얼마나 걸려요?": "sv-travel-06.mp3",
    "화장실이 어디 있어요?": "sv-travel-07.mp3",
    "이 버스 공항 가요?": "sv-travel-08.mp3",
    "완전 내 스타일이야.": "sv-drama-04.mp3",
    "이거 실화야?": "sv-drama-05.mp3",
    "눈물 날 것 같아.": "sv-drama-06.mp3",
    "소름 돋았어.": "sv-drama-07.mp3",
    "최고야!": "sv-drama-08.mp3",
    "너무 귀여워요.": "sv-flirting-04.mp3",
    "눈이 예뻐요.": "sv-flirting-05.mp3",
    "우리 사귀어요?": "sv-flirting-06.mp3",
    "연락 기다릴게요.": "sv-flirting-07.mp3",
    "같이 산책할래요?": "sv-flirting-08.mp3",
    "이름 뭐야?": "sv-polite-04.mp3",
    "몇 살이에요?": "sv-polite-05.mp3",
    "몇 살이야?": "sv-polite-06.mp3",
    "조금만 천천히 말해 주세요.": "sv-polite-07.mp3",
    "천천히 말해 줘.": "sv-polite-08.mp3",
    "짐 찾는 곳이 어디예요?": "sv-airport-04.mp3",
    "수하물이 안 나와요.": "sv-airport-05.mp3",
    "환승 카운터가 어디예요?": "sv-airport-06.mp3",
    "탑승구가 몇 번이에요?": "sv-airport-07.mp3",
    "비행기가 지연됐어요?": "sv-airport-08.mp3",
    "조식은 몇 시예요?": "sv-hotel-04.mp3",
    "짐 좀 맡아 주세요.": "sv-hotel-05.mp3",
    "짐 찾으러 왔어요.": "sv-hotel-06.mp3",
    "와이파이 비밀번호 뭐예요?": "sv-hotel-07.mp3",
    "수건 더 주세요.": "sv-hotel-08.mp3",
    "현금으로 낼게요.": "sv-store-04.mp3",
    "환불하고 싶어요.": "sv-store-05.mp3",
    "교환 돼요?": "sv-store-06.mp3",
    "택배 보내고 싶어요.": "sv-store-07.mp3",
    "편의점이 어디 있어요?": "sv-store-08.mp3",
    "열이 나요.": "sv-emergency-04.mp3",
    "감기약 주세요.": "sv-emergency-05.mp3",
    "소화제 주세요.": "sv-emergency-06.mp3",
    "이 약은 어떻게 먹어요?": "sv-emergency-07.mp3",
    "하루에 몇 번 먹어요?": "sv-emergency-08.mp3",
    "건배!": "sv-nightlife-04.mp3",
    "어디서 왔어요?": "sv-nightlife-05.mp3",
    "저는 외국인이에요.": "sv-nightlife-06.mp3",
    "같이 사진 찍을래요?": "sv-nightlife-07.mp3",
    "사진 좀 찍어 주실 수 있어요?": "sv-nightlife-08.mp3",
    "택스 리펀드 받고 싶어요.": "sv-shopping-04.mp3",
    "택스 리펀드 어디서 해요?": "sv-shopping-05.mp3",
    "여권을 가지고 왔어요.": "sv-shopping-06.mp3",
    "영수증이 필요해요.": "sv-shopping-07.mp3",
    "이거 선물이에요.": "sv-shopping-08.mp3",
    "앞머리만 다듬어 주세요.": "sv-beauty-04.mp3",
    "다듬어 주세요.": "sv-beauty-05.mp3",
    "머리 길이는 그대로 두고 싶어요.": "sv-beauty-06.mp3",
    "짧게 잘라 주세요.": "sv-beauty-07.mp3",
    "조금만 잘라 주세요.": "sv-beauty-08.mp3",
    "회의는 몇 시에 시작해요?": "sv-work-04.mp3",
    "회의 자료 준비했어요?": "sv-work-05.mp3",
    "이거 오늘까지 끝내야 해요.": "sv-work-06.mp3",
    "많이 배웠습니다.": "sv-work-07.mp3",
    "확인 부탁드립니다.": "sv-work-08.mp3",
    "휴대폰이 꺼졌어요.": "sv-phone-04.mp3",
    "배터리가 다 됐어요.": "sv-phone-05.mp3",
    "충전기 좀 빌려도 돼요?": "sv-phone-06.mp3",
    "보조 배터리 있어요?": "sv-phone-07.mp3",
    "여기서 충전할 수 있어요?": "sv-phone-08.mp3",
    "입장권 두 장 주세요.": "sv-sightseeing-04.mp3",
    "학생 할인 있어요?": "sv-sightseeing-05.mp3",
    "온라인 예매 할인 있어요?": "sv-sightseeing-06.mp3",
    "오늘 문 열어요?": "sv-sightseeing-07.mp3",
    "몇 시까지 관람할 수 있어요?": "sv-sightseeing-08.mp3",
    "치과 예약하고 싶어요.": "sv-hospital-04.mp3",
    "오늘 예약 없이 와도 돼요?": "sv-hospital-05.mp3",
    "예약 시간을 바꾸고 싶어요.": "sv-hospital-06.mp3",
    "다음 주로 예약하고 싶어요.": "sv-hospital-07.mp3",
    "접수는 어디서 해요?": "sv-hospital-08.mp3",
    "처음 뵙겠습니다. 저는 민수라고 합니다.": "pat-greet-02-ex1.mp3",
    "처음 뵙겠습니다. 잘 부탁드립니다.": "pat-greet-02-ex2.mp3",
    "만나서 반갑습니다. 이름이 뭐예요?": "pat-greet-03-ex1.mp3",
    "만나서 반갑습니다. 부산에 놀러 왔어요.": "pat-greet-03-ex2.mp3",
    "오랜만이에요. 잘 지냈어요?": "pat-greet-04-ex1.mp3",
    "요즘 잘 지냈어요? 바빠 보여요.": "pat-greet-04-ex2.mp3",
    "여기 앉아도 돼요?": "pat-request-02-ex1.mp3",
    "사진 찍어도 돼요?": "pat-request-02-ex2.mp3",
    "영어 할 수 있어요?": "pat-request-03-ex1.mp3",
    "여기서 신용카드 쓸 수 있어요?": "pat-request-03-ex2.mp3",
    "잠깐만 기다려 주시겠어요?": "pat-request-04-ex1.mp3",
    "다시 한번 말씀해 주시겠어요?": "pat-request-04-ex2.mp3",
    "치즈 케이크 하나 주세요.": "pat-cafe-02-ex1.mp3",
    "생수 하나 주세요.": "pat-cafe-02-ex2.mp3",
    "아이스 아메리카노로 할게요.": "pat-cafe-03-ex1.mp3",
    "그럼 이걸로 할게요.": "pat-cafe-03-ex2.mp3",
    "디카페인 커피 있어요?": "pat-cafe-04-ex1.mp3",
    "우유 없는 거 있어요?": "pat-cafe-04-ex2.mp3",
    "좀 깎아 주세요.": "pat-shop-02-ex1.mp3",
    "두 개 사면 깎아 주세요.": "pat-shop-02-ex2.mp3",
    "더 큰 거 있어요?": "pat-shop-03-ex1.mp3",
    "다른 색깔 거 있어요?": "pat-shop-03-ex2.mp3",
    "이거 L 사이즈 있어요?": "pat-shop-04-ex1.mp3",
    "더 작은 사이즈 있어요?": "pat-shop-04-ex2.mp3",
    "부산역까지 어떻게 가요?": "pat-directions-02-ex1.mp3",
    "해운대까지 어떻게 가요?": "pat-directions-02-ex2.mp3",
    "걸어서 얼마나 걸려요?": "pat-directions-03-ex1.mp3",
    "여기서 내려 주세요.": "pat-directions-04-ex1.mp3",
    "다음 역에서 내려 주세요.": "pat-directions-04-ex2.mp3",
    "서울역으로 가 주세요.": "pat-directions-05-ex1.mp3",
    "대박! 이거 진짜 맛있어요.": "pat-feelings-02-ex1.mp3",
    "대박! 이 노래 완전 좋아요.": "pat-feelings-02-ex2.mp3",
    "이거 너무 매워요.": "pat-feelings-03-ex1.mp3",
    "오늘 너무 피곤해요.": "pat-feelings-03-ex2.mp3",
    "여기 진짜 맛있네요!": "pat-feelings-04-ex1.mp3",
    "생각보다 어렵네요.": "pat-feelings-04-ex2.mp3",
    "너한테 관심 있어요.": "pat-love-02-ex1.mp3",
    "그 사람한테 관심 있어요?": "pat-love-02-ex2.mp3",
    "같이 영화 볼래요?": "pat-love-03-ex1.mp3",
    "같이 저녁 먹을래요?": "pat-love-03-ex2.mp3",
    "너무 보고 싶었어요.": "pat-love-04-ex1.mp3",
    "가족이 보고 싶어요.": "pat-love-04-ex2.mp3",
    "우리 내일 만날까요?": "pat-plans-02-ex1.mp3",
    "우리 뭐 먹을까요?": "pat-plans-02-ex2.mp3",
    "다음에 제가 연락할게요.": "pat-plans-03-ex1.mp3",
    "제가 먼저 갈게요.": "pat-plans-03-ex2.mp3",
    "언제 시간 괜찮으세요?": "pat-plans-04-ex1.mp3",
    "이번 주 언제 시간 괜찮으세요?": "pat-plans-04-ex2.mp3",
    "미안해요, 늦었어요.": "pat-polite-02-ex1.mp3",
    "정말 미안해요. 많이 기다렸죠?": "pat-polite-02-ex2.mp3",
    "늦어서 죄송합니다.": "pat-polite-03-ex1.mp3",
    "연락이 늦어서 죄송합니다.": "pat-polite-03-ex2.mp3",
    "괜찮아요. 신경 쓰지 마세요.": "pat-polite-04-ex1.mp3",
    "괜찮아요. 저는 됐어요.": "pat-polite-04-ex2.mp3",
    "길 찾는 것 좀 도와줄 수 있어요?": "pat-help-02-ex1.mp3",
    "짐을 옮기는 것 좀 도와줄 수 있어요?": "pat-help-02-ex2.mp3",
    "길을 잃었어요. 여기가 어디예요?": "pat-help-03-ex1.mp3",
    "길을 잃었어요. 지도 좀 봐 주세요.": "pat-help-03-ex2.mp3",
    "병원에 가야 해요.": "pat-help-04-ex1.mp3",
    "경찰에 신고해야 해요.": "pat-help-04-ex2.mp3"
  };
  /* ═══════════════ ☁️ Backblaze B2 PRO MP3 index (korean/audio/b2/<id>.mp3 · 4,500 clips · 2026-12-31 · ko-KR-SunHiNeural · edge-tts)
     1차 500: Survival 250 (26 categories round-robin · sv-cafe-09 … sv-hospital-18 + sv-bank-04 … sv-camping-12)
       + Patterns 250 (165 patterns: pat-greet-05 … pat-directions-14 [2 examples each] + pat-work-02 … pat-suggest-09 [1 example each]).
     2차 1,000: Survival 500 (same 26-category round-robin, continued · sv-cafe-19 … sv-airport-38 + sv-bank-13 … sv-camping-31)
       + Patterns 500 (330 patterns: 10 base categories pat-greet-14 … pat-help-37 [2 examples each] + 10 v3.1 categories pat-work-10 … pat-suggest-25).
     3차 1,000: Survival 500 (same 26-category round-robin, continued · sv-cafe-39 … sv-airport-50 + sv-bank-32 … sv-telecom-62 · camping-32 … 61)
       + Patterns 500 (330 patterns: 10 base categories pat-greet-33 … pat-help-58 [2 examples each] + 10 v3.1 categories pat-work-26 … pat-suggest-41).
     4차 1,000: Survival 381 (all remaining unmapped PRO · v3.1 10 categories continued · sv-bank-63 … sv-telecom-100 · camping-62 … 100; base 16 situations exhausted)
       + Patterns 619 (410 patterns: 10 base categories pat-greet-50 … pat-help-79 [2 examples each] + 10 v3.1 categories pat-work-42 … pat-suggest-61 [1 example each]).
     5차 1,000: Patterns 1,000 only (728 patterns · Survival PRO 100% covered in 4차 → 0 Survival clips · same 20-category round-robin continued:
       base 10 categories 8×37 + 2×36 patterns pat-greet-71 … pat-plans-105 / pat-polite-71 … pat-help-119 [2 examples each to #100, then 1] = 640 clips (272 patterns ×2 + 96 ×1)
       + v3.1 10 categories pat-work-63 … pat-suggest-97 [36 patterns each · 1 example] = 360 clips; last plan pat-plans-105-ex1).
     Streamed from the public Backblaze B2 bucket `malpop-audio`:
     https://f004.backblazeb2.com/file/malpop-audio/korean/audio/b2/<id>.mp3 (CORS + Range enabled · audio/mpeg).
     Playback order: audio/sample/ (SAMPLE_AUDIO_MAP · 146) → audio/core200/ (CORE_AUDIO_MAP · 200) → B2 stream (this map · 4,500) → smart ko-KR TTS.
     Mirror of audio/b2_map.json (4,500 keys). ═══════════════ */
  var B2_AUDIO_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/korean/';
  var B2_AUDIO_DIR = 'audio/b2/';
  var B2_AUDIO_MAP = {
    "남은 거 포장해 주세요.": "sv-cafe-09.mp3",
    "티켓은 어디서 사요?": "sv-travel-09.mp3",
    "이거 봤어? 꼭 봐!": "sv-drama-09.mp3",
    "오늘 너무 즐거웠어요.": "sv-flirting-09.mp3",
    "다시 한번 말씀해 주세요.": "sv-polite-09.mp3",
    "신고할 물건이 없어요.": "sv-airport-09.mp3",
    "에어컨이 안 돼요.": "sv-hotel-09.mp3",
    "삼각김밥 있어요?": "sv-store-09.mp3",
    "응급실이 어디예요?": "sv-emergency-10.mp3",
    "한 장 더 찍어 주세요.": "sv-nightlife-09.mp3",
    "이거 선물 포장해 주세요.": "sv-shopping-09.mp3",
    "층이 지지 않게 해 주세요.": "sv-beauty-09.mp3",
    "이메일 보내 드릴게요.": "sv-work-09.mp3",
    "데이터가 안 터져요.": "sv-phone-09.mp3",
    "이번 전시는 언제까지예요?": "sv-sightseeing-09.mp3",
    "접수할게요.": "sv-hospital-09.mp3",
    "대기 순서를 어떻게 알 수 있어요?": "sv-bank-04.mp3",
    "월세는 얼마예요?": "sv-housing-04.mp3",
    "배송이 언제 될까요?": "sv-parcels-04.mp3",
    "체류기간 연장 신청을 하려고요.": "sv-cityhall-04.mp3",
    "회원권을 끊고 싶어요.": "sv-gym-04.mp3",
    "수강 정정을 할 수 있어요?": "sv-campus-04.mp3",
    "오늘 진료받을 수 있어요?": "sv-pets-04.mp3",
    "무료 주차가 되나요?": "sv-car-04.mp3",
    "매달 요금이 얼마예요?": "sv-telecom-04.mp3",
    "이 코스는 어려워요?": "sv-camping-04.mp3",
    "잘 먹겠습니다!": "sv-cafe-10.mp3",
    "와이파이 돼요?": "sv-travel-10.mp3",
    "반전이 너무 좋았어.": "sv-drama-10.mp3",
    "첫눈에 반했어요.": "sv-flirting-10.mp3",
    "다시 말해 줘.": "sv-polite-10.mp3",
    "유심 카드 어디서 사요?": "sv-airport-10.mp3",
    "난방이 안 돼요.": "sv-hotel-10.mp3",
    "이거 다른 색 있어요?": "sv-store-11.mp3",
    "119 불러 주세요!": "sv-emergency-11.mp3",
    "여기서 사진 찍어도 돼요?": "sv-nightlife-10.mp3",
    "어떤 색상 있어요?": "sv-shopping-10.mp3",
    "사이드뱅 해 주세요.": "sv-beauty-10.mp3",
    "회의실이 어디예요?": "sv-work-10.mp3",
    "와이파이가 안 잡혀요.": "sv-phone-10.mp3",
    "오디오 가이드 있어요?": "sv-sightseeing-10.mp3",
    "외국인도 진료 받을 수 있어요?": "sv-hospital-10.mp3",
    "이 창구에서 계좌를 열 수 있나요?": "sv-bank-05.mp3",
    "보증금은 얼마예요?": "sv-housing-05.mp3",
    "오늘 도착한다고 들었어요.": "sv-parcels-05.mp3",
    "체류자격을 바꾸고 싶어요.": "sv-cityhall-05.mp3",
    "일일권도 있어요?": "sv-gym-05.mp3",
    "이 과목은 몇 학점이에요?": "sv-campus-05.mp3",
    "상태가 안 좋아 보여요.": "sv-pets-05.mp3",
    "지하 주차장이 있어요?": "sv-car-05.mp3",
    "약정이 있어요?": "sv-telecom-05.mp3",
    "등산로가 잘 되어 있어요?": "sv-camping-05.mp3",
    "두 명이요.": "sv-cafe-11.mp3",
    "교통카드 충전해 주세요.": "sv-travel-11.mp3",
    "말도 안 돼!": "sv-drama-11.mp3",
    "취미가 뭐예요?": "sv-flirting-11.mp3",
    "죄송합니다.": "sv-polite-11.mp3",
    "제 짐이 부서졌어요.": "sv-airport-11.mp3",
    "방이 너무 시끄러워요.": "sv-hotel-11.mp3",
    "입어 봐도 돼요?": "sv-store-12.mp3",
    "다쳤어요.": "sv-emergency-12.mp3",
    "인스타 아이디 뭐예요?": "sv-nightlife-11.mp3",
    "베이지색 있어요?": "sv-shopping-11.mp3",
    "여기 이 스타일로 해 주세요.": "sv-beauty-11.mp3",
    "점심 같이 먹어요?": "sv-work-11.mp3",
    "모바일 데이터가 없어요.": "sv-phone-11.mp3",
    "영어 가이드 투어 있어요?": "sv-sightseeing-11.mp3",
    "여권으로도 접수 돼요?": "sv-hospital-11.mp3",
    "영문 이름으로 써 주세요.": "sv-bank-06.mp3",
    "관리비는 따로 내요?": "sv-housing-06.mp3",
    "현관 앞에 두고 가세요.": "sv-parcels-06.mp3",
    "비자 연장을 신청하려고요.": "sv-cityhall-06.mp3",
    "수건이 포함돼요?": "sv-gym-06.mp3",
    "선수 과목이 있어요?": "sv-campus-06.mp3",
    "구토를 했어요.": "sv-pets-06.mp3",
    "주차장은 어느 쪽에 있어요?": "sv-car-06.mp3",
    "해지하면 위약금이 나와요?": "sv-telecom-06.mp3",
    "지금 올라가도 돼요?": "sv-camping-06.mp3",
    "여기서 먹을게요.": "sv-cafe-12.mp3",
    "다음 역이 어디예요?": "sv-travel-12.mp3",
    "그럴 줄 알았어.": "sv-drama-12.mp3",
    "보고 싶었어요.": "sv-flirting-12.mp3",
    "감사합니다.": "sv-polite-12.mp3",
    "짐을 잃어버렸어요.": "sv-airport-12.mp3",
    "방을 바꿔 주세요.": "sv-hotel-12.mp3",
    "택스 리펀드 돼요?": "sv-store-13.mp3",
    "여권을 잃어버렸어요.": "sv-emergency-13.mp3",
    "우리 같이 놀아요.": "sv-nightlife-12.mp3",
    "이거 무슨 사이즈예요?": "sv-shopping-12.mp3",
    "사진처럼 해 주세요.": "sv-beauty-12.mp3",
    "커피 한 잔 하실래요?": "sv-work-12.mp3",
    "데이터 충전하고 싶어요.": "sv-phone-12.mp3",
    "가이드 투어 언제 시작해요?": "sv-sightseeing-12.mp3",
    "한국 건강보험이 없어요.": "sv-hospital-12.mp3",
    "여권에 있는 이름이랑 똑같아요.": "sv-bank-07.mp3",
    "관리비에 뭐가 포함돼요?": "sv-housing-07.mp3",
    "제가 없으면 경비실에 맡겨 주세요.": "sv-parcels-07.mp3",
    "방문 예약이 있어요.": "sv-cityhall-07.mp3",
    "락커가 있나요?": "sv-gym-07.mp3",
    "교수님 시간에 상담받고 싶어요.": "sv-campus-07.mp3",
    "변을 묽게 봐요.": "sv-pets-07.mp3",
    "주차 면이 좁아요.": "sv-car-07.mp3",
    "번호를 그대로 쓸 수 있어요?": "sv-telecom-07.mp3",
    "산에 몇 시까지 들어갈 수 있어요?": "sv-camping-07.mp3",
    "알레르기가 있어요.": "sv-cafe-13.mp3",
    "택시 불러 주세요.": "sv-travel-13.mp3",
    "꿈도 꾸지 마!": "sv-drama-13.mp3",
    "솔직히 말하면 좋아해요.": "sv-flirting-13.mp3",
    "괜찮아요.": "sv-polite-13.mp3",
    "창가 자리로 주세요.": "sv-airport-13.mp3",
    "카드키가 안 돼요.": "sv-hotel-13.mp3",
    "배달 주문 좀 도와주세요.": "sv-store-14.mp3",
    "경찰을 불러 주세요.": "sv-emergency-14.mp3",
    "다음에 또 놀아요!": "sv-nightlife-13.mp3",
    "S 사이즈 있어요?": "sv-shopping-13.mp3",
    "이 정도 길이로 해 주세요.": "sv-beauty-13.mp3",
    "야근이 많아요?": "sv-work-13.mp3",
    "선불 유심 있어요?": "sv-phone-13.mp3",
    "투어 몇 시간 걸려요?": "sv-sightseeing-13.mp3",
    "진료비를 카드로 낼 수 있어요?": "sv-hospital-13.mp3",
    "주소는 여기예요.": "sv-bank-08.mp3",
    "전기세는 얼마나 나와요?": "sv-housing-08.mp3",
    "무인 택배함에 넣어 주세요.": "sv-parcels-08.mp3",
    "예약 없이 왔는데 괜찮아요?": "sv-cityhall-08.mp3",
    "샤워실은 어디에 있어요?": "sv-gym-08.mp3",
    "질문이 있어요.": "sv-campus-08.mp3",
    "열이 있는 것 같아요.": "sv-pets-08.mp3",
    "이 차 자리에 세워도 돼요?": "sv-car-08.mp3",
    "외국인도 가입할 수 있어요?": "sv-telecom-08.mp3",
    "일몰 전에 내려와야 해요.": "sv-camping-08.mp3",
    "반찬 더 주세요.": "sv-cafe-14.mp3",
    "요금이 얼마예요?": "sv-travel-14.mp3",
    "기다리고 있었어.": "sv-drama-14.mp3",
    "뭐라고 불러요?": "sv-flirting-14.mp3",
    "괜찮아.": "sv-polite-14.mp3",
    "공항 버스는 어디서 타요?": "sv-airport-14.mp3",
    "콘센트 어댑터 있어요?": "sv-hotel-14.mp3",
    "유통기한이 언제예요?": "sv-store-15.mp3",
    "통역해 주실 수 있어요?": "sv-emergency-15.mp3",
    "제가 한잔 살게요.": "sv-nightlife-14.mp3",
    "이거 너무 커요.": "sv-shopping-14.mp3",
    "파마 하고 싶어요.": "sv-beauty-14.mp3",
    "오늘 일찍 퇴근할게요.": "sv-work-14.mp3",
    "유심 카드를 사고 싶어요.": "sv-phone-14.mp3",
    "입장 줄이 어디예요?": "sv-sightseeing-14.mp3",
    "진료 영수증 주시겠어요?": "sv-hospital-14.mp3",
    "한국 번호가 있어요.": "sv-bank-09.mp3",
    "가스비는 얼마 정도예요?": "sv-housing-09.mp3",
    "벨이 안 들려요.": "sv-parcels-09.mp3",
    "예약 번호를 알려 주세요.": "sv-cityhall-09.mp3",
    "운동복을 빌릴 수 있어요?": "sv-gym-09.mp3",
    "다시 한번 설명해 주실 수 있어요?": "sv-campus-09.mp3",
    "절뚝거려요.": "sv-pets-09.mp3",
    "여기는 주차 금지예요?": "sv-car-09.mp3",
    "여권으로도 돼요?": "sv-telecom-09.mp3",
    "날씨가 변할 수 있어요.": "sv-camping-09.mp3",
    "영수증 주세요.": "sv-cafe-15.mp3",
    "몇 번 출구로 나가요?": "sv-travel-15.mp3",
    "어떻게 그럴 수가 있어?": "sv-drama-15.mp3",
    "커피 한잔할래요?": "sv-flirting-15.mp3",
    "실례합니다.": "sv-polite-15.mp3",
    "면세점은 어디 있어요?": "sv-airport-15.mp3",
    "체크아웃할게요.": "sv-hotel-15.mp3",
    "이거 두 개 주세요.": "sv-store-16.mp3",
    "제가 아파요.": "sv-emergency-16.mp3",
    "여기 몇 시까지 해요?": "sv-nightlife-15.mp3",
    "이거 너무 작아요.": "sv-shopping-15.mp3",
    "자연스러운 웨이브로 해 주세요.": "sv-beauty-15.mp3",
    "출근 시간이 몇 시예요?": "sv-work-15.mp3",
    "유심 어떻게 끼워요?": "sv-phone-15.mp3",
    "사진 찍기 좋은 곳이 어디예요?": "sv-sightseeing-15.mp3",
    "진단서가 필요해요.": "sv-hospital-15.mp3",
    "신분증을 여기 있습니다.": "sv-bank-10.mp3",
    "주차는 돼요?": "sv-housing-10.mp3",
    "전화 주세요.": "sv-parcels-10.mp3",
    "몇 번 창구로 가면 돼요?": "sv-cityhall-10.mp3",
    "실내화를 신어야 해요?": "sv-gym-10.mp3",
    "조금만 천천히 말씀해 주세요.": "sv-campus-10.mp3",
    "발을 절어요.": "sv-pets-10.mp3",
    "견인되면 어떻게 돼요?": "sv-car-10.mp3",
    "명의를 확인해 주세요.": "sv-telecom-10.mp3",
    "하늘에 비구름이 끼었어요.": "sv-camping-10.mp3",
    "따뜻한 라테 한 잔 주세요.": "sv-cafe-16.mp3",
    "이 버스 시청 가요?": "sv-travel-16.mp3",
    "진짜 대박이야!": "sv-drama-16.mp3",
    "옷 스타일이 참 좋아요.": "sv-flirting-16.mp3",
    "죄송해요, 늦었어요.": "sv-polite-16.mp3",
    "출국이에요.": "sv-airport-16.mp3",
    "미리 체크인할 수 있어요?": "sv-hotel-16.mp3",
    "이거 세일해요?": "sv-store-17.mp3",
    "목이 아파요.": "sv-emergency-18.mp3",
    "여기 자리 있어요?": "sv-nightlife-16.mp3",
    "피팅룸이 어디예요?": "sv-shopping-16.mp3",
    "염색하고 싶어요.": "sv-beauty-16.mp3",
    "내일 회의 있으세요?": "sv-work-16.mp3",
    "유심 등록해야 돼요?": "sv-phone-16.mp3",
    "여기가 유명한 포토스팟이에요?": "sv-sightseeing-16.mp3",
    "보험 청구용 서류 주세요.": "sv-hospital-16.mp3",
    "통장은 언제 받을 수 있어요?": "sv-bank-11.mp3",
    "이 건물은 몇 년 됐어요?": "sv-housing-11.mp3",
    "문자로 알려 주세요.": "sv-parcels-11.mp3",
    "신청서를 주세요.": "sv-cityhall-11.mp3",
    "트레이너 선생님 계세요?": "sv-gym-11.mp3",
    "이 부분이 잘 이해가 안 돼요.": "sv-campus-11.mp3",
    "상처에서 피가 나요.": "sv-pets-11.mp3",
    "차를 잘못 세웠어요.": "sv-car-11.mp3",
    "개통은 얼마나 걸려요?": "sv-telecom-11.mp3",
    "등산화를 꼭 신어야 해요?": "sv-camping-11.mp3",
    "빅 사이즈로 주세요.": "sv-cafe-17.mp3",
    "정류장이 어디예요?": "sv-travel-17.mp3",
    "완전 웃겨.": "sv-drama-17.mp3",
    "목소리가 참 따뜻해요.": "sv-flirting-17.mp3",
    "미안, 늦었어.": "sv-polite-17.mp3",
    "입국이에요.": "sv-airport-17.mp3",
    "레이트 체크아웃 돼요?": "sv-hotel-17.mp3",
    "할인 돼요?": "sv-store-18.mp3",
    "이가 아파요.": "sv-emergency-19.mp3",
    "우리 다섯 명이에요.": "sv-nightlife-17.mp3",
    "피팅룸에 들어가도 돼요?": "sv-shopping-17.mp3",
    "이 색으로 해 주세요.": "sv-beauty-17.mp3",
    "이거 제가 할게요.": "sv-work-17.mp3",
    "여권만 있으면 돼요?": "sv-phone-17.mp3",
    "저 건물 앞에서 사진 찍어도 돼요?": "sv-sightseeing-17.mp3",
    "어제부터 아팠어요.": "sv-hospital-17.mp3",
    "비밀번호는 여기서 정해요?": "sv-bank-12.mp3",
    "몇 층이에요?": "sv-housing-12.mp3",
    "제가 없을 때 왔더라고요.": "sv-parcels-12.mp3",
    "신청서를 어떻게 써요?": "sv-cityhall-12.mp3",
    "PT는 얼마예요?": "sv-gym-12.mp3",
    "예시를 들어 주실 수 있어요?": "sv-campus-12.mp3",
    "뭐를 먹고 나서 이상해졌어요.": "sv-pets-12.mp3",
    "제 차가 다른 차를 막고 있어요?": "sv-car-12.mp3",
    "지금 바로 쓸 수 있어요?": "sv-telecom-12.mp3",
    "등산스틱 필요해요?": "sv-camping-12.mp3",
    "샷 추가해 주세요.": "sv-cafe-18.mp3",
    "몇 번 버스 타요?": "sv-travel-18.mp3",
    "이 장면 미쳤어.": "sv-drama-18.mp3",
    "오늘 어땠어요?": "sv-flirting-18.mp3",
    "도와주셔서 감사합니다.": "sv-polite-18.mp3",
    "비즈니스로 왔어요.": "sv-airport-18.mp3",
    "방 하나 더 필요해요.": "sv-hotel-18.mp3",
    "제일 싼 거 뭐예요?": "sv-store-19.mp3",
    "허리가 아파요.": "sv-emergency-20.mp3",
    "우리 예약했어요.": "sv-nightlife-18.mp3",
    "다른 사이즈로 주세요.": "sv-shopping-18.mp3",
    "밝은 갈색으로 해 주세요.": "sv-beauty-18.mp3",
    "죄송하지만 다시 한번 확인해 주세요.": "sv-work-18.mp3",
    "이 요금제는 얼마예요?": "sv-phone-18.mp3",
    "죄송한데, 사진 한 장 부탁드려요.": "sv-sightseeing-18.mp3",
    "사흘 전부터 아팠어요.": "sv-hospital-18.mp3",
    "요즘 어떻게 지내요? 회사는 어때요?": "pat-greet-05-ex1.mp3",
    "요즘 어떻게 지내요? 연락이 없었네요.": "pat-greet-05-ex2.mp3",
    "걱정하지 마세요.": "pat-request-05-ex1.mp3",
    "여기서 사진 찍지 마세요.": "pat-request-05-ex2.mp3",
    "얼음 빼고 주세요.": "pat-cafe-05-ex1.mp3",
    "양파 빼고 주세요.": "pat-cafe-05-ex2.mp3",
    "이 옷 입어봐도 돼요?": "pat-shop-05-ex1.mp3",
    "이 자켓 입어봐도 돼요?": "pat-shop-05-ex2.mp3",
    "강남역 몇 번 출구예요?": "pat-directions-06-ex1.mp3",
    "여기 몇 번 출구예요?": "pat-directions-06-ex2.mp3",
    "비 올 것 같아요.": "pat-feelings-05-ex1.mp3",
    "저 사람 화난 것 같아요.": "pat-feelings-05-ex2.mp3",
    "아, 너무 귀여워요!": "pat-love-05-ex1.mp3",
    "그 강아지 정말 귀여워요!": "pat-love-05-ex2.mp3",
    "두 시에 만나요.": "pat-plans-05-ex1.mp3",
    "학교 앞에 만나요.": "pat-plans-05-ex2.mp3",
    "아니요, 사양할게요.": "pat-polite-05-ex1.mp3",
    "커피는 사양할게요.": "pat-polite-05-ex2.mp3",
    "도움이 필요해요.": "pat-help-08-ex1.mp3",
    "물이 필요해요.": "pat-help-08-ex2.mp3",
    "먼저 안건부터 보겠습니다. 어제 이어서 논의할게요.": "pat-work-02-ex1.mp3",
    "잠깐 시간 괜찮으세요? 이쪽에서 연락이 왔어요.": "pat-phone-02-ex1.mp3",
    "언제부터 아프셨어요? 어제 저녁부터요.": "pat-health-02-ex1.mp3",
    "얼마나 나와요? 봉투도 같이 주세요.": "pat-money-02-ex1.mp3",
    "빨래를 널어야 해요. 오늘은 바람이 없네요.": "pat-home-02-ex1.mp3",
    "이 문장이 맞아요? 문법이 헷갈려요.": "pat-study-02-ex1.mp3",
    "QR 코드를 찍어 주세요. 메뉴가 바로 나와요.": "pat-online-02-ex1.mp3",
    "문제가 있어요. 주문한 것과 달라요.": "pat-complaints-02-ex1.mp3",
    "그때 무슨 일이 있었는지 아세요? 정말 놀랐어요.": "pat-story-02-ex1.mp3",
    "점심 같이 먹을까요? 회사 근처에 새 식당이 생겼어요.": "pat-suggest-02-ex1.mp3",
    "실례지만 이름이 뭐예요?": "pat-greet-06-ex1.mp3",
    "이름이 뭐예요? 저는 지민이에요.": "pat-greet-06-ex2.mp3",
    "여기에 이름을 써야 돼요?": "pat-request-06-ex1.mp3",
    "지금 바로 가야 돼요?": "pat-request-06-ex2.mp3",
    "포장해 주세요. 두 개예요.": "pat-cafe-08-ex1.mp3",
    "커피 포장해 주세요.": "pat-cafe-08-ex2.mp3",
    "파란색으로 보여 주세요.": "pat-shop-06-ex1.mp3",
    "저 치마로 보여 주세요.": "pat-shop-06-ex2.mp3",
    "부산역 방향이 맞아요?": "pat-directions-07-ex1.mp3",
    "이 표 방향이 맞아요?": "pat-directions-07-ex2.mp3",
    "오늘 기분이 정말 좋아요.": "pat-feelings-06-ex1.mp3",
    "기분이 좀 이상해요.": "pat-feelings-06-ex2.mp3",
    "솔직히 말하면, 자꾸 생각나요.": "pat-love-06-ex1.mp3",
    "솔직히 말하면, 저는 좀 걱정돼요.": "pat-love-06-ex2.mp3",
    "커피 마실 시간 있어요?": "pat-plans-06-ex1.mp3",
    "같이 이야기할 시간 있어요?": "pat-plans-06-ex2.mp3",
    "그날은 만나기 어려울 것 같아요.": "pat-polite-06-ex1.mp3",
    "오늘은 시간 내기 어려울 것 같아요.": "pat-polite-06-ex2.mp3",
    "전화 좀 빌려 주시겠어요?": "pat-help-09-ex1.mp3",
    "우산 좀 빌려 주시겠어요?": "pat-help-09-ex2.mp3",
    "이 안건에 대해 설명해 주시겠어요? 배경이 잘 이해가 안 돼서요.": "pat-work-03-ex1.mp3",
    "나중에 다시 걸어 드릴게요. 지금 회의 중이에요.": "pat-phone-03-ex1.mp3",
    "증상을 말씀해 주세요. 목이 아프고 열이 나요.": "pat-health-03-ex1.mp3",
    "계산은 카운터에서 해요? 아니면 여기서요?": "pat-money-03-ex1.mp3",
    "빨래가 거의 다 말랐어요. 거둬 줄게요.": "pat-home-03-ex1.mp3",
    "이렇게 말해도 돼요? 더 자연스러운 표현이 있어요?": "pat-study-03-ex1.mp3",
    "회원가입을 해야 해요? 비회원 주문도 되나요?": "pat-online-03-ex1.mp3",
    "이게 안 돼요. 버튼을 눌러도 반응이 없어요.": "pat-complaints-03-ex1.mp3",
    "진짜 웃긴 일이 있었어요. 친구가 넘어졌는데요.": "pat-story-03-ex1.mp3",
    "저녁 한번 먹어요. 시간 되실 때요.": "pat-suggest-03-ex1.mp3",
    "어디에서 오셨어요? 저는 대만에서 왔어요.": "pat-greet-07-ex1.mp3",
    "어디에서 오셨어요? 서울에 사세요?": "pat-greet-07-ex2.mp3",
    "여기서 기다리면 안 돼요?": "pat-request-07-ex1.mp3",
    "다음 주말에 만나면 안 돼요?": "pat-request-07-ex2.mp3",
    "여기요! 주문할게요.": "pat-cafe-09-ex1.mp3",
    "여기요! 물 좀 주세요.": "pat-cafe-09-ex2.mp3",
    "이거 살게요. 두 개 주세요.": "pat-shop-07-ex1.mp3",
    "그럼 이거 살게요.": "pat-shop-07-ex2.mp3",
    "2호선으로 갈아타야 돼요?": "pat-directions-08-ex1.mp3",
    "여기서 갈아타야 돼요?": "pat-directions-08-ex2.mp3",
    "나도 그래요. 나도 배고파요.": "pat-feelings-07-ex1.mp3",
    "나도 그래요. 완전 공감해요.": "pat-feelings-07-ex2.mp3",
    "같이 데이트하면 좋겠어요.": "pat-love-07-ex1.mp3",
    "또 만나면 좋겠어요.": "pat-love-07-ex2.mp3",
    "주말에 친구랑 여행하려고 해요.": "pat-plans-07-ex1.mp3",
    "내년에 한국어를 더 배우려고 해요.": "pat-plans-07-ex2.mp3",
    "지금은 이야기하고 싶지 않아요.": "pat-polite-07-ex1.mp3",
    "오늘은 밖에 나가고 싶지 않아요.": "pat-polite-07-ex2.mp3",
    "병원에 데려다 주세요.": "pat-help-10-ex1.mp3",
    "여기서 가까운 병원에 데려다 주세요.": "pat-help-10-ex2.mp3",
    "자료는 화면에 띄웠습니다. 3쪽부터 같이 보시죠.": "pat-work-04-ex1.mp3",
    "제가 다시 걸게요. 조금 있다가요.": "pat-phone-04-ex1.mp3",
    "열이 얼마나 나요? 38.5도까지 올라갔어요.": "pat-health-04-ex1.mp3",
    "현금으로 결제할게요. 할인해 주시나요?": "pat-money-04-ex1.mp3",
    "빨래를 개어 줄게요. 서랍에 넣어 주세요.": "pat-home-04-ex1.mp3",
    "더 자연스러운 표현이 있어요? 제 말이 조금 어색해요.": "pat-study-04-ex1.mp3",
    "비회원 주문이 돼요? 회원가입이 번거로워서요.": "pat-online-04-ex1.mp3",
    "처음부터 안 됐어요. 개봉하자마자 이랬어요.": "pat-complaints-04-ex1.mp3",
    "재미있는 일이 있었어요. 어제 시장에서요.": "pat-story-04-ex1.mp3",
    "커피 한 잔 하러 갈래요? 이 근처에 카페가 있어요.": "pat-suggest-04-ex1.mp3",
    "무슨 일을 하세요? 저는 선생님이에요.": "pat-greet-08-ex1.mp3",
    "무슨 일을 하세요? 회사원이세요?": "pat-greet-08-ex2.mp3",
    "이 짐을 좀 들어 주실 수 있나요?": "pat-request-08-ex1.mp3",
    "문 좀 열어 주실 수 있나요?": "pat-request-08-ex2.mp3",
    "계산해 주세요. 카드로 할게요.": "pat-cafe-10-ex1.mp3",
    "계산해 주세요. 다 먹었어요.": "pat-cafe-10-ex2.mp3",
    "여기 카드 돼요?": "pat-shop-08-ex1.mp3",
    "카드 돼요? 현금이 없어요.": "pat-shop-08-ex2.mp3",
    "버스 어디서 타요?": "pat-directions-09-ex1.mp3",
    "공항버스 어디서 타요?": "pat-directions-09-ex2.mp3",
    "기다리는 게 싫어요.": "pat-feelings-08-ex1.mp3",
    "매운 거 먹는 게 싫어요.": "pat-feelings-08-ex2.mp3",
    "우리는 그냥 친구 사이예요.": "pat-love-08-ex1.mp3",
    "우리는 연인 사이예요.": "pat-love-08-ex2.mp3",
    "지금 밥 먹는 중이에요.": "pat-plans-08-ex1.mp3",
    "회의 중이에요. 이따가 연락할게요.": "pat-plans-08-ex2.mp3",
    "제가 잘못했어요. 용서해 주세요.": "pat-polite-08-ex1.mp3",
    "제가 잘못했어요. 다시 한번 기회를 주세요.": "pat-polite-08-ex2.mp3",
    "이 약을 먹어야 해요.": "pat-help-13-ex1.mp3",
    "이 약을 먹어야 해요. 하루에 세 번이에요.": "pat-help-13-ex2.mp3",
    "제가 간단히 보고드리겠습니다. 지난주 진척은 이렇습니다.": "pat-work-05-ex1.mp3",
    "금방 다시 연락드릴게요. 번호 이쪽으로 맞나요?": "pat-phone-05-ex1.mp3",
    "목이 부어서 아파요. 침 삼키기가 힘들어요.": "pat-health-05-ex1.mp3",
    "계좌이체로 보낼게요. 계좌번호를 알려 주세요.": "pat-money-05-ex1.mp3",
    "검은 옷은 따로 빨아야 해요. 물이 들 수 있어요.": "pat-home-05-ex1.mp3",
    "발음이 맞아요? 다시 한번 들어 주세요.": "pat-study-05-ex1.mp3",
    "로그인을 못 했어요. 비밀번호를 잊어버렸어요.": "pat-online-05-ex1.mp3",
    "어제까지는 됐어요. 오늘 갑자기 안 켜져요.": "pat-complaints-05-ex1.mp3",
    "별일이 다 있더라고요. 그런 사람은 처음 봤어요.": "pat-story-05-ex1.mp3",
    "차라도 마시러 갈까요? 잠깐 이야기해요.": "pat-suggest-05-ex1.mp3",
    "저는 한국어를 배우는 학생이에요.": "pat-greet-09-ex1.mp3",
    "저는 부산에서 온 민수예요.": "pat-greet-09-ex2.mp3",
    "이거 좀 도와줘.": "pat-request-09-ex1.mp3",
    "문 좀 닫아 줘.": "pat-request-09-ex2.mp3",
    "사이즈 뭐가 있어요? 크게 주세요.": "pat-cafe-11-ex1.mp3",
    "음료 사이즈 뭐가 있어요?": "pat-cafe-11-ex2.mp3",
    "이거 뭐예요? 맛있어요?": "pat-shop-10-ex1.mp3",
    "이거 뭐예요? 어떻게 먹어요?": "pat-shop-10-ex2.mp3",
    "여기서 몇 정거장이에요?": "pat-directions-10-ex1.mp3",
    "여기서 몇 정거장이에요? 세 정거장 남았어요?": "pat-directions-10-ex2.mp3",
    "배고파 죽겠어요.": "pat-feelings-09-ex1.mp3",
    "오늘 너무 추워 죽겠어요.": "pat-feelings-09-ex2.mp3",
    "지금 뭐 해요?": "pat-love-09-ex1.mp3",
    "주말에 뭐 해요?": "pat-love-09-ex2.mp3",
    "수업이 끝난 후에 전화할게요.": "pat-plans-09-ex1.mp3",
    "밥을 먹은 후에 산책해요.": "pat-plans-09-ex2.mp3",
    "그게 그렇게 중요한 줄 몰랐어요.": "pat-polite-09-ex1.mp3",
    "약속이 있는 줄 몰랐어요.": "pat-polite-09-ex2.mp3",
    "감기인 것 같아요.": "pat-help-14-ex1.mp3",
    "열도 나고 감기인 것 같아요.": "pat-help-14-ex2.mp3",
    "진행 상황을 공유드리겠습니다. 지금 설계 단계까지 끝났습니다.": "pat-work-06-ex1.mp3",
    "전화 잘 못 걸겠어요. 문자로 주시면 좋겠어요.": "pat-phone-06-ex1.mp3",
    "머리가 지끈지끈 아파요. 어제부터 계속 아팠어요.": "pat-health-06-ex1.mp3",
    "입금 확인됐어요? 방금 보냈어요.": "pat-money-06-ex1.mp3",
    "세탁기에 넣어도 돼요? 손빨래가 나을까요?": "pat-home-06-ex1.mp3",
    "다시 한번 읽어 주시겠어요? 천천히요.": "pat-study-06-ex1.mp3",
    "로그인 비밀번호를 잊어버렸어요. 재설정하고 싶어요.": "pat-online-06-ex1.mp3",
    "갑자기 고장 났어요. 아무것도 안 했어요.": "pat-complaints-06-ex1.mp3",
    "그래서 어떻게 됐어요? 궁금해요.": "pat-story-06-ex1.mp3",
    "산책할래요? 날씨가 정말 좋아요.": "pat-suggest-06-ex1.mp3",
    "오랜만이에요! 그동안 잘 지냈어요?": "pat-greet-10-ex1.mp3",
    "오랜만이에요! 정말 반가워요.": "pat-greet-10-ex2.mp3",
    "예약하고 싶은데요.": "pat-request-10-ex1.mp3",
    "환불하고 싶은데요.": "pat-request-10-ex2.mp3",
    "톨 사이즈로 주세요.": "pat-cafe-12-ex1.mp3",
    "그럼 톨 사이즈로 주세요.": "pat-cafe-12-ex2.mp3",
    "이거 환불해 주세요.": "pat-shop-11-ex1.mp3",
    "이 옷 환불해 주세요.": "pat-shop-11-ex2.mp3",
    "제일 가까운 지하철역이 어디예요?": "pat-directions-11-ex1.mp3",
    "실례지만 제일 가까운 지하철역이 어디예요?": "pat-directions-11-ex2.mp3",
    "괜찮아서 다행이에요.": "pat-feelings-10-ex1.mp3",
    "비 안 와서 다행이에요.": "pat-feelings-10-ex2.mp3",
    "우리 친구하자.": "pat-love-10-ex1.mp3",
    "우리 내일 보자.": "pat-love-10-ex2.mp3",
    "나가기 전에 연락해 주세요.": "pat-plans-10-ex1.mp3",
    "자기 전에 꼭 양치하세요.": "pat-plans-10-ex2.mp3",
    "걱정하지 않아도 돼요.": "pat-polite-10-ex1.mp3",
    "사과하지 않아도 돼요.": "pat-polite-10-ex2.mp3",
    "어지러워요.": "pat-help-16-ex1.mp3",
    "갑자기 어지러워요.": "pat-help-16-ex2.mp3",
    "마감일은 언제로 잡을까요? 다음 주 금요일은 어떤가요?": "pat-work-07-ex1.mp3",
    "문자로 보내 주시겠어요? 말로 들으니 헷갈려서요.": "pat-phone-07-ex1.mp3",
    "배가 콕콕 찌르듯 아파요. 아랫배 쪽이요.": "pat-health-07-ex1.mp3",
    "방금 보냈어요. 확인해 주세요.": "pat-money-07-ex1.mp3",
    "손빨래를 해야 해요. 울 옷이에요.": "pat-home-07-ex1.mp3",
    "따라 읽어 볼게요. 이 문장이요.": "pat-study-07-ex1.mp3",
    "인증 문자가 아직 안 왔어요. 다시 보내 주실래요?": "pat-online-07-ex1.mp3",
    "다시 해 보니 안 돼요. 세 번이나 해 봤어요.": "pat-complaints-07-ex1.mp3",
    "그다음에요? 말씀해 보세요.": "pat-story-07-ex1.mp3",
    "같이 산책해요. 저녁마다 걷고 있어요.": "pat-suggest-07-ex1.mp3",
    "잘 부탁드립니다. 앞으로 자주 뵙겠습니다.": "pat-greet-11-ex1.mp3",
    "이번 일 잘 부탁드립니다.": "pat-greet-11-ex2.mp3",
    "잠깐만요, 바로 갈게요.": "pat-request-11-ex1.mp3",
    "잠깐만요! 뭐 좀 물어볼게요.": "pat-request-11-ex2.mp3",
    "얼음 빼 주세요.": "pat-cafe-13-ex1.mp3",
    "음료에 얼음 빼 주세요.": "pat-cafe-13-ex2.mp3",
    "이거 교환하고 싶어요.": "pat-shop-12-ex1.mp3",
    "사이즈가 안 맞아서 교환하고 싶어요.": "pat-shop-12-ex2.mp3",
    "버스 정류장이 어디예요?": "pat-directions-12-ex1.mp3",
    "공항 가는 버스 정류장이 어디예요?": "pat-directions-12-ex2.mp3",
    "너무 웃겨요. 눈물 나겠어요.": "pat-feelings-11-ex1.mp3",
    "이 영상 너무 웃겨요.": "pat-feelings-11-ex2.mp3",
    "오늘 저녁 같이 먹는 거 어때요?": "pat-love-11-ex1.mp3",
    "내일 영화 보는 거 어때요?": "pat-love-11-ex2.mp3",
    "내일 몇 시에 만나요?": "pat-plans-11-ex1.mp3",
    "내일 몇 시에 만나요? 두 시 어때요?": "pat-plans-11-ex2.mp3",
    "죄송하지만 저는 못 가요.": "pat-polite-11-ex1.mp3",
    "죄송하지만 다시 말해 주세요.": "pat-polite-11-ex2.mp3",
    "토할 것 같아요.": "pat-help-17-ex1.mp3",
    "배가 아프고 토할 것 같아요.": "pat-help-17-ex2.mp3",
    "일정을 조정할 수 있을까요? 저는 수요일까지만 가능해요.": "pat-work-08-ex1.mp3",
    "문자 확인해 주세요. 주소를 보내 드렸습니다.": "pat-phone-08-ex1.mp3",
    "머리가 어지러워요. 일어서면 더 심해져요.": "pat-health-08-ex1.mp3",
    "돈을 나눠서 낼까요? 더치페이로 해요.": "pat-money-08-ex1.mp3",
    "설거지할게요. 너는 좀 쉬어.": "pat-home-08-ex1.mp3",
    "제 발음 어때요? 많이 좋아졌나요?": "pat-study-08-ex1.mp3",
    "이메일 주소를 잘못 적었어요. 다시 수정할게요.": "pat-online-08-ex1.mp3",
    "다른 걸로 교환하고 싶어요. 작동이 안 됩니다.": "pat-complaints-08-ex1.mp3",
    "결국엔 어떻게 됐어요? 해결됐나요?": "pat-story-08-ex1.mp3",
    "영화 보러 갈래요? 이번 주에 개봉한 게 있어요.": "pat-suggest-08-ex1.mp3",
    "반가워요, 저는 지수예요.": "pat-greet-12-ex1.mp3",
    "정말 반가워요!": "pat-greet-12-ex2.mp3",
    "잠깐 기다려 주세요. 금방 끝나요.": "pat-request-12-ex1.mp3",
    "여기서 잠깐 기다려 주세요.": "pat-request-12-ex2.mp3",
    "시럽 빼고 주세요.": "pat-cafe-14-ex1.mp3",
    "커피에 시럽 빼고 주세요.": "pat-cafe-14-ex2.mp3",
    "환불돼요?": "pat-shop-13-ex1.mp3",
    "며칠 안에 환불돼요?": "pat-shop-13-ex2.mp3",
    "택시 좀 잡아 주세요.": "pat-directions-13-ex1.mp3",
    "호텔까지 가는 택시 좀 잡아 주세요.": "pat-directions-13-ex2.mp3",
    "너무 슬퍼요. 눈물이 나요.": "pat-feelings-12-ex1.mp3",
    "이 노래 들으면 너무 슬퍼요.": "pat-feelings-12-ex2.mp3",
    "좋아하는 사람이 생겼어요.": "pat-love-12-ex1.mp3",
    "요즘 좋아하는 사람이 생겼어요.": "pat-love-12-ex2.mp3",
    "회의가 몇 시예요?": "pat-plans-12-ex1.mp3",
    "내일 회의가 몇 시예요?": "pat-plans-12-ex2.mp3",
    "너무 죄송해요. 제가 실수했어요.": "pat-polite-12-ex1.mp3",
    "정말 너무 죄송해요.": "pat-polite-12-ex2.mp3",
    "다리를 다쳤어요.": "pat-help-19-ex1.mp3",
    "계단에서 넘어져서 다리를 다쳤어요.": "pat-help-19-ex2.mp3",
    "담당자를 정해야 할 것 같아요. 이 부분은 누가 하는 게 좋을까요?": "pat-work-09-ex1.mp3",
    "문자가 아직 안 왔어요. 번호가 바뀌었나요?": "pat-phone-09-ex1.mp3",
    "기침이 멈추지 않아요. 밤에 더 심해요.": "pat-health-09-ex1.mp3",
    "이건 제가 낼게요. 다음에 사 주세요.": "pat-money-09-ex1.mp3",
    "설거지가 쌓였어요. 빨리 좀 하자.": "pat-home-09-ex1.mp3",
    "천천히 말하면 잘 들려요. 감사합니다.": "pat-study-09-ex1.mp3",
    "결제가 안 돼요. 다른 카드로 해 볼게요.": "pat-online-09-ex1.mp3",
    "새 걸로 바꿔 주세요. 이건 고장이에요.": "pat-complaints-09-ex1.mp3",
    "그래서요? 그러다가 무슨 일이 났어요?": "pat-story-09-ex1.mp3",
    "주말에 뭐 할래요? 같이 놀러 갈까요?": "pat-suggest-09-ex1.mp3",
    "저는 부산 출신이에요.": "pat-greet-13-ex1.mp3",
    "어느 도시 출신이에요?": "pat-greet-13-ex2.mp3",
    "문 좀 열어 주시면 안 돼요?": "pat-request-13-ex1.mp3",
    "사진 좀 찍어 주시면 안 돼요?": "pat-request-13-ex2.mp3",
    "샷 추가할게요.": "pat-cafe-15-ex1.mp3",
    "아메리카노에 샷 추가할게요.": "pat-cafe-15-ex2.mp3",
    "교환돼요?": "pat-shop-14-ex1.mp3",
    "이거 다른 걸로 교환돼요?": "pat-shop-14-ex2.mp3",
    "부산역까지 가 주세요.": "pat-directions-14-ex1.mp3",
    "이 주소까지 가 주세요.": "pat-directions-14-ex2.mp3",
    "시럽 빼 주세요.": "sv-cafe-19.mp3",
    "이 버스 몇 분마다 와요?": "sv-travel-19.mp3",
    "주인공 너무 멋있어.": "sv-drama-19.mp3",
    "점심 드셨어요?": "sv-flirting-19.mp3",
    "도와줘서 고마워.": "sv-polite-19.mp3",
    "유학생이에요.": "sv-airport-19.mp3",
    "조용한 방으로 부탁해요.": "sv-hotel-19.mp3",
    "이거 더 작은 사이즈 있어요?": "sv-store-20.mp3",
    "무릎이 아파요.": "sv-emergency-21.mp3",
    "노래방 가요?": "sv-nightlife-19.mp3",
    "이거 하나 더 주세요.": "sv-shopping-19.mp3",
    "어두운 색으로 해 주세요.": "sv-beauty-19.mp3",
    "지금 시간 있으세요?": "sv-work-19.mp3",
    "며칠 쓸 수 있어요?": "sv-phone-19.mp3",
    "이 버튼만 누르면 돼요.": "sv-sightseeing-19.mp3",
    "열은 없어요.": "sv-hospital-19.mp3",
    "비밀번호를 다시 눌러 주세요.": "sv-bank-13.mp3",
    "남향이에요?": "sv-housing-13.mp3",
    "집에 아무도 없어요.": "sv-parcels-13.mp3",
    "이 칸에는 뭐라고 써요?": "sv-cityhall-13.mp3",
    "처음이라서 잘 모르겠어요.": "sv-gym-13.mp3",
    "시험 범위가 어디까지예요?": "sv-campus-13.mp3",
    "초콜릿을 먹었어요.": "sv-pets-13.mp3",
    "차를 좀 빼 주시겠어요?": "sv-car-13.mp3",
    "밖에서 데이터가 안 돼요.": "sv-telecom-13.mp3",
    "물을 얼마나 가져가야 해요?": "sv-camping-13.mp3",
    "우유 대신 두유로 해 주세요.": "sv-cafe-20.mp3",
    "막차가 몇 시예요?": "sv-travel-20.mp3",
    "악역이 너무 밉다.": "sv-drama-20.mp3",
    "취향이 저랑 비슷하네요.": "sv-flirting-20.mp3",
    "이해가 안 돼요.": "sv-polite-20.mp3",
    "친구를 만나러 왔어요.": "sv-airport-20.mp3",
    "층이 높은 방으로 주세요.": "sv-hotel-20.mp3",
    "이거 다른 디자인 있어요?": "sv-store-21.mp3",
    "여기가 아파요.": "sv-emergency-22.mp3",
    "노래 한 곡 부를게요.": "sv-nightlife-20.mp3",
    "두 개 사면 할인 있어요?": "sv-shopping-20.mp3",
    "색이 잘 빠지나요?": "sv-beauty-20.mp3",
    "수업이 몇 시에 시작해요?": "sv-work-20.mp3",
    "한 달에 얼마예요?": "sv-phone-20.mp3",
    "여기 초점 맞춰 주세요.": "sv-sightseeing-20.mp3",
    "가슴이 답답해요.": "sv-hospital-20.mp3",
    "도장이 없는데 괜찮아요?": "sv-bank-14.mp3",
    "채광이 좋아요?": "sv-housing-14.mp3",
    "다음 날 다시 배달해 주세요.": "sv-parcels-14.mp3",
    "도장을 찍어 주세요.": "sv-cityhall-14.mp3",
    "기구 사용법을 알려 주실 수 있어요?": "sv-gym-14.mp3",
    "중간고사는 언제예요?": "sv-campus-14.mp3",
    "뼈를 삼켰어요.": "sv-pets-14.mp3",
    "이 차가 길을 막고 있어요.": "sv-car-14.mp3",
    "APN 설정을 도와주실 수 있어요?": "sv-telecom-14.mp3",
    "쉴 곳이 있어요?": "sv-camping-14.mp3",
    "디카페인 있어요?": "sv-cafe-21.mp3",
    "첫차가 몇 시예요?": "sv-travel-21.mp3",
    "여기서 끝나면 안 돼.": "sv-drama-21.mp3",
    "우리 잘 어울리는 것 같아요.": "sv-flirting-21.mp3",
    "이해 안 돼.": "sv-polite-21.mp3",
    "탑승권 보여 드릴게요.": "sv-airport-21.mp3",
    "금연방 맞아요?": "sv-hotel-21.mp3",
    "이거 무슨 재질이에요?": "sv-store-22.mp3",
    "설사를 해요.": "sv-emergency-25.mp3",
    "노래방 기계 어떻게 써요?": "sv-nightlife-21.mp3",
    "1+1 이벤트 해요?": "sv-shopping-21.mp3",
    "탈색은 안 하고 싶어요.": "sv-beauty-21.mp3",
    "교실이 어디예요?": "sv-work-21.mp3",
    "자동 충전 어떻게 해요?": "sv-phone-21.mp3",
    "세로로 찍어 주세요.": "sv-sightseeing-21.mp3",
    "숨쉬기가 힘들어요.": "sv-hospital-21.mp3",
    "서명으로 해도 돼요?": "sv-bank-15.mp3",
    "조용한 편이에요?": "sv-housing-15.mp3",
    "재배달을 신청하고 싶어요.": "sv-parcels-15.mp3",
    "서류를 다 가져왔어요.": "sv-cityhall-15.mp3",
    "이 기구 어떻게 써요?": "sv-gym-15.mp3",
    "기말고사 만점이 몇 점이에요?": "sv-campus-15.mp3",
    "이물질을 삼켰을 수 있어요.": "sv-pets-15.mp3",
    "주차 연락처를 남겨 주세요.": "sv-car-15.mp3",
    "전화는 되는데 데이터가 안 돼요.": "sv-telecom-15.mp3",
    "산에 화장실이 있어요?": "sv-camping-15.mp3",
    "아이스 아메리카노 두 잔 주세요.": "sv-cafe-22.mp3",
    "택시 타는 곳이 어디예요?": "sv-travel-22.mp3",
    "다음 화 보고 싶어.": "sv-drama-22.mp3",
    "같이 한강에 갈래요?": "sv-flirting-22.mp3",
    "무슨 뜻이에요?": "sv-polite-22.mp3",
    "짐을 부치고 싶어요.": "sv-airport-22.mp3",
    "어메니티 더 주세요.": "sv-hotel-22.mp3",
    "이거 세탁기로 빨아도 돼요?": "sv-store-23.mp3",
    "기침이 나요.": "sv-emergency-26.mp3",
    "무슨 노래 좋아해요?": "sv-nightlife-22.mp3",
    "이거 품절이에요?": "sv-shopping-22.mp3",
    "두피 관리도 해 주세요.": "sv-beauty-22.mp3",
    "이 수업 신청했어요?": "sv-work-22.mp3",
    "로밍 켜 주세요.": "sv-phone-22.mp3",
    "가로로 찍어 주세요.": "sv-sightseeing-22.mp3",
    "눈이 간지러워요.": "sv-hospital-22.mp3",
    "이 서류에 서명해 주세요.": "sv-bank-16.mp3",
    "지하철역에서 얼마나 걸려요?": "sv-housing-16.mp3",
    "다른 주소로 받아도 돼요?": "sv-parcels-16.mp3",
    "서류가 하나 부족해요.": "sv-cityhall-16.mp3",
    "무게를 어떻게 설정해요?": "sv-gym-16.mp3",
    "과제 마감일이 언제예요?": "sv-campus-16.mp3",
    "숨을 잘 못 쉬어요.": "sv-pets-16.mp3",
    "주차 스티커가 붙어 있어요.": "sv-car-16.mp3",
    "유심을 바꿨어요.": "sv-telecom-16.mp3",
    "여기서 사진 찍어 주실 수 있어요?": "sv-camping-16.mp3",
    "오늘의 커피가 뭐예요?": "sv-cafe-23.mp3",
    "기사님, 이 주소로 가 주세요.": "sv-travel-24.mp3",
    "오늘 밤에 정주행할 거야.": "sv-drama-23.mp3",
    "한강에서 산책할래요?": "sv-flirting-23.mp3",
    "무슨 소리야?": "sv-polite-23.mp3",
    "기내 반입 가능한가요?": "sv-airport-23.mp3",
    "베개 하나 더 주세요.": "sv-hotel-23.mp3",
    "유기농이에요?": "sv-store-24.mp3",
    "콧물이 나요.": "sv-emergency-27.mp3",
    "여기 음악 좋네요.": "sv-nightlife-23.mp3",
    "이거 재고 있어요?": "sv-shopping-23.mp3",
    "두피가 민감해요.": "sv-beauty-23.mp3",
    "과제가 너무 많아요.": "sv-work-23.mp3",
    "로밍 꺼 주세요.": "sv-phone-23.mp3",
    "하나, 둘, 셋!": "sv-sightseeing-23.mp3",
    "피부에 붉은 반점이 생겼어요.": "sv-hospital-23.mp3",
    "휴대폰으로 인증해 주세요.": "sv-bank-17.mp3",
    "근처에 편의점이 있어요?": "sv-housing-17.mp3",
    "주소를 다른 곳으로 바꿀 수 있어요?": "sv-parcels-17.mp3",
    "복사기가 어디 있어요?": "sv-cityhall-17.mp3",
    "런닝머신은 몇 대 있어요?": "sv-gym-17.mp3",
    "과제를 어디로 제출해요?": "sv-campus-17.mp3",
    "경기를 했어요.": "sv-pets-17.mp3",
    "주유소가 어디에 있어요?": "sv-car-17.mp3",
    "요금이 너무 많이 나왔어요.": "sv-telecom-17.mp3",
    "정상석이 어디예요?": "sv-camping-17.mp3",
    "콘센트 있는 자리 있어요?": "sv-cafe-24.mp3",
    "카드로 낼게요.": "sv-travel-25.mp3",
    "나도 모르게 울었어.": "sv-drama-24.mp3",
    "어떤 음식을 좋아하세요?": "sv-flirting-24.mp3",
    "한국말 잘 못해요.": "sv-polite-24.mp3",
    "액체류 가져도 돼요?": "sv-airport-24.mp3",
    "이불 여분 있어요?": "sv-hotel-24.mp3",
    "국산이에요?": "sv-store-25.mp3",
    "열이 38도예요.": "sv-emergency-28.mp3",
    "이 노래 알아요?": "sv-nightlife-24.mp3",
    "재입고 언제 돼요?": "sv-shopping-24.mp3",
    "머리 손상이 걱정돼요.": "sv-beauty-24.mp3",
    "시험 언제예요?": "sv-work-24.mp3",
    "휴대폰이 고장 났어요.": "sv-phone-24.mp3",
    "김치!": "sv-sightseeing-24.mp3",
    "여기가 부어요.": "sv-hospital-24.mp3",
    "문자가 안 와요.": "sv-bank-18.mp3",
    "방을 좀 볼 수 있을까요?": "sv-housing-18.mp3",
    "주소를 잘못 적었어요.": "sv-parcels-18.mp3",
    "발급 비용이 얼마예요?": "sv-cityhall-18.mp3",
    "런닝머신 쓰시나요?": "sv-gym-18.mp3",
    "레포트 분량이 얼마나 돼요?": "sv-campus-18.mp3",
    "예방접종 맞히러 왔어요.": "sv-pets-18.mp3",
    "가득 채워 주세요.": "sv-car-18.mp3",
    "이 요금이 뭐예요?": "sv-telecom-18.mp3",
    "인증샷 찍자!": "sv-camping-18.mp3",
    "주문은 어디서 해요?": "sv-cafe-25.mp3",
    "현금영수증 주세요.": "sv-travel-26.mp3",
    "너무 슬퍼서 말이 안 나와.": "sv-drama-25.mp3",
    "맛집 아는 곳 있어요?": "sv-flirting-25.mp3",
    "여기서 기다리면 돼요?": "sv-polite-25.mp3",
    "보조 배터리 꺼내야 해요?": "sv-airport-25.mp3",
    "침대 시트 갈아 주세요.": "sv-hotel-25.mp3",
    "이거 언제까지 먹을 수 있어요?": "sv-store-26.mp3",
    "감기에 걸렸어요.": "sv-emergency-29.mp3",
    "같이 춤출래요?": "sv-nightlife-25.mp3",
    "이거 인기 있어요?": "sv-shopping-25.mp3",
    "트리트먼트 추천해 주세요.": "sv-beauty-25.mp3",
    "시험 잘 봤어요?": "sv-work-25.mp3",
    "화면이 깨졌어요.": "sv-phone-25.mp3",
    "발까지 나오게 찍어 주세요.": "sv-sightseeing-25.mp3",
    "가려워요.": "sv-hospital-25.mp3",
    "통장을 한번 정리해 주세요.": "sv-bank-19.mp3",
    "지금 바로 볼 수 있어요?": "sv-housing-19.mp3",
    "동호수를 빼먹었어요.": "sv-parcels-19.mp3",
    "영수증을 주시겠어요?": "sv-cityhall-19.mp3",
    "같이 쓰셔도 돼요.": "sv-gym-19.mp3",
    "발표 순서가 어떻게 돼요?": "sv-campus-19.mp3",
    "광견병 백신을 맞혀야 해요.": "sv-pets-19.mp3",
    "만 원어치만 넣어 주세요.": "sv-car-19.mp3",
    "자동결제를 신청하고 싶어요.": "sv-telecom-19.mp3",
    "산에서 내려가는 길이 헷갈려요.": "sv-camping-19.mp3",
    "메뉴판 좀 주세요.": "sv-cafe-26.mp3",
    "빠른 길로 가 주세요.": "sv-travel-27.mp3",
    "드디어 고백한다!": "sv-drama-26.mp3",
    "같이 구경하러 갈래요?": "sv-flirting-26.mp3",
    "여기서 기다리면 돼?": "sv-polite-26.mp3",
    "짐이 너무 무거워요.": "sv-airport-26.mp3",
    "청소 좀 해 주세요.": "sv-hotel-26.mp3",
    "봉지 하나 더 주세요.": "sv-store-27.mp3",
    "페니실린 알레르기가 있어요.": "sv-emergency-30.mp3",
    "안주 뭐가 맛있어요?": "sv-nightlife-26.mp3",
    "베스트셀러 뭐예요?": "sv-shopping-26.mp3",
    "머리 잘 말려 주세요.": "sv-beauty-26.mp3",
    "도서관이 어디 있어요?": "sv-work-26.mp3",
    "수리 얼마나 걸려요?": "sv-phone-26.mp3",
    "배경도 같이 나오게 찍어 주세요.": "sv-sightseeing-26.mp3",
    "오른쪽 발목을 삐었어요.": "sv-hospital-26.mp3",
    "잔액이 얼마 남았어요?": "sv-bank-20.mp3",
    "이 집으로 들어가고 싶어요.": "sv-housing-20.mp3",
    "상세 주소를 적어야 해요?": "sv-parcels-20.mp3",
    "처리 기간이 얼마나 돼요?": "sv-cityhall-20.mp3",
    "다음 세트 끝나면 알려 드릴게요.": "sv-gym-20.mp3",
    "조 이름이 있어요?": "sv-campus-20.mp3",
    "접종 기록부를 가져왔어요.": "sv-pets-20.mp3",
    "경유로 넣어 주세요.": "sv-car-20.mp3",
    "자동결제를 해지하고 싶어요.": "sv-telecom-20.mp3",
    "등산로를 벗어났어요.": "sv-camping-20.mp3",
    "이거 어떻게 먹어요?": "sv-cafe-27.mp3",
    "여기서 얼마나 걸어요?": "sv-travel-28.mp3",
    "키스 씬 나온다!": "sv-drama-27.mp3",
    "문자해도 돼요?": "sv-flirting-27.mp3",
    "괜찮으세요?": "sv-polite-27.mp3",
    "초과 수하물 요금이 얼마예요?": "sv-airport-27.mp3",
    "내일 아침에 청소해 주세요.": "sv-hotel-27.mp3",
    "영수증 뽑아 주세요.": "sv-store-28.mp3",
    "이 약 알레르기가 있어요.": "sv-emergency-31.mp3",
    "안주 더 주세요.": "sv-nightlife-27.mp3",
    "이거 써 봐도 돼요?": "sv-shopping-27.mp3",
    "네일 아트 하고 싶어요.": "sv-beauty-27.mp3",
    "이 책 빌릴 수 있어요?": "sv-work-27.mp3",
    "수리비 얼마예요?": "sv-phone-27.mp3",
    "이 구도로 찍어 주세요.": "sv-sightseeing-27.mp3",
    "어깨가 뻐근해요.": "sv-hospital-27.mp3",
    "돈을 입금하고 싶어요.": "sv-bank-21.mp3",
    "계약금은 얼마예요?": "sv-housing-21.mp3",
    "공동 현관 비밀번호를 알려 주세요.": "sv-parcels-21.mp3",
    "문자로 알려 주나요?": "sv-cityhall-21.mp3",
    "셋트 끝났어요.": "sv-gym-21.mp3",
    "조원을 정해야 해요.": "sv-campus-21.mp3",
    "심장사상충 검사를 하고 싶어요.": "sv-pets-21.mp3",
    "카드로 결제할 수 있어요?": "sv-car-21.mp3",
    "납부 방법을 바꾸고 싶어요.": "sv-telecom-21.mp3",
    "조난당했어요.": "sv-camping-21.mp3",
    "젓가락 좀 주세요.": "sv-cafe-28.mp3",
    "걸어서 갈 수 있어요?": "sv-travel-29.mp3",
    "이 커플 너무 좋아.": "sv-drama-28.mp3",
    "카톡 아이디 알려 줄래요?": "sv-flirting-28.mp3",
    "진짜 괜찮아?": "sv-polite-28.mp3",
    "출입국 신고서 주세요.": "sv-airport-28.mp3",
    "방 열쇠를 잃어버렸어요.": "sv-hotel-28.mp3",
    "거스름돈 주세요.": "sv-store-29.mp3",
    "임신 중이에요.": "sv-emergency-32.mp3",
    "맥주 한 잔 더 주세요.": "sv-nightlife-28.mp3",
    "테스터 있어요?": "sv-shopping-28.mp3",
    "네일 예약하고 싶어요.": "sv-beauty-28.mp3",
    "같이 공부할래요?": "sv-work-28.mp3",
    "여기서 휴대폰 수리 돼요?": "sv-phone-28.mp3",
    "셀카봉 써도 돼요?": "sv-sightseeing-28.mp3",
    "잠을 잘 못 자요.": "sv-hospital-28.mp3",
    "이 계좌에 넣어 주세요.": "sv-bank-22.mp3",
    "계약서를 쓸 수 있어요?": "sv-housing-22.mp3",
    "택배가 파손됐어요.": "sv-parcels-22.mp3",
    "주소를 옮겼어요.": "sv-cityhall-22.mp3",
    "이 기구 비어 있어요?": "sv-gym-22.mp3",
    "같이 조할 수 있을까요?": "sv-campus-22.mp3",
    "구충약을 주세요.": "sv-pets-22.mp3",
    "세차하고 싶어요.": "sv-car-22.mp3",
    "미납 요금이 있어요?": "sv-telecom-22.mp3",
    "구조대에 연락했어요.": "sv-camping-22.mp3",
    "숟가락 좀 주세요.": "sv-cafe-29.mp3",
    "지하철역 입구가 어디예요?": "sv-travel-30.mp3",
    "드라마 때문에 잠 못 잤어.": "sv-drama-29.mp3",
    "오늘 머리 스타일 좋아요.": "sv-flirting-29.mp3",
    "부탁드립니다.": "sv-polite-29.mp3",
    "신고서 어떻게 써요?": "sv-airport-29.mp3",
    "방에서 물이 안 나와요.": "sv-hotel-29.mp3",
    "포인트 적립 돼요?": "sv-store-30.mp3",
    "처방전 필요해요?": "sv-emergency-33.mp3",
    "술은 여기까지 할게요.": "sv-nightlife-29.mp3",
    "이거 정품이에요?": "sv-shopping-29.mp3",
    "이 디자인으로 해 주세요.": "sv-beauty-29.mp3",
    "노트 좀 빌려줄 수 있어요?": "sv-work-29.mp3",
    "전화번호가 뭐예요?": "sv-phone-29.mp3",
    "삼각대 세워도 돼요?": "sv-sightseeing-29.mp3",
    "식욕이 없어요.": "sv-hospital-29.mp3",
    "출금하고 싶어요.": "sv-bank-23.mp3",
    "계약서 영어로 설명해 주실 수 있어요?": "sv-housing-23.mp3",
    "박스가 찌그러져 있어요.": "sv-parcels-23.mp3",
    "전입신고를 하러 왔어요.": "sv-cityhall-23.mp3",
    "빈 기구가 없어요.": "sv-gym-23.mp3",
    "제가 조장을 할게요.": "sv-campus-23.mp3",
    "중성화 수술을 하고 싶어요.": "sv-pets-23.mp3",
    "실내 청소도 해 주세요.": "sv-car-23.mp3",
    "연체되면 어떻게 돼요?": "sv-telecom-23.mp3",
    "산불이 났어요.": "sv-camping-23.mp3",
    "앞접시 좀 주세요.": "sv-cafe-30.mp3",
    "지도 좀 보여 주세요.": "sv-travel-31.mp3",
    "나 이 드라마에 중독됐어.": "sv-drama-30.mp3",
    "웃는 모습이 참 보기 좋아요.": "sv-flirting-30.mp3",
    "부탁해.": "sv-polite-30.mp3",
    "체류 기간은 얼마예요?": "sv-airport-30.mp3",
    "온수가 안 나와요.": "sv-hotel-30.mp3",
    "멤버십 있어요?": "sv-store-31.mp3",
    "처방전 주세요.": "sv-emergency-34.mp3",
    "저는 술을 못 마셔요.": "sv-nightlife-30.mp3",
    "봉투에 넣어 주세요.": "sv-shopping-30.mp3",
    "단색으로 해 주세요.": "sv-beauty-30.mp3",
    "결석해야 해요.": "sv-work-30.mp3",
    "제 번호로 연락 주세요.": "sv-phone-30.mp3",
    "여기서 드론 날려도 돼요?": "sv-sightseeing-30.mp3",
    "속이 쓰려요.": "sv-hospital-30.mp3",
    "오만 원권으로 주세요.": "sv-bank-24.mp3",
    "여기 특약 사항이 뭐예요?": "sv-housing-24.mp3",
    "내용물이 다 쏟아졌어요.": "sv-parcels-24.mp3",
    "이사한 주소를 등록하고 싶어요.": "sv-cityhall-24.mp3",
    "몇 세트 남았어요?": "sv-gym-24.mp3",
    "카톡으로 연락할게요.": "sv-campus-24.mp3",
    "수술 전에 금식해야 해요?": "sv-pets-24.mp3",
    "오일 갈러 왔어요.": "sv-car-24.mp3",
    "이용 정지됐어요.": "sv-telecom-24.mp3",
    "등산로가 통제됐어요.": "sv-camping-24.mp3",
    "냅킨 좀 주세요.": "sv-cafe-31.mp3",
    "길을 잃었어요.": "sv-travel-32.mp3",
    "이 배우 팬이야.": "sv-drama-31.mp3",
    "오늘 같이 집에 갈래요?": "sv-flirting-31.mp3",
    "고마워요.": "sv-polite-31.mp3",
    "삼 일 있어요.": "sv-airport-31.mp3",
    "TV가 안 켜져요.": "sv-hotel-31.mp3",
    "계좌이체 돼요?": "sv-store-32.mp3",
    "진료비가 얼마예요?": "sv-emergency-35.mp3",
    "오늘은 안 마실게요.": "sv-nightlife-31.mp3",
    "면세 한도가 얼마예요?": "sv-shopping-31.mp3",
    "이 색으로 발라 주세요.": "sv-beauty-31.mp3",
    "은행 계좌를 만들고 싶어요.": "sv-work-31.mp3",
    "제 번호 저장해 주세요.": "sv-phone-31.mp3",
    "사진 촬영 금지예요?": "sv-sightseeing-31.mp3",
    "변비가 있어요.": "sv-hospital-31.mp3",
    "만 원짜리로 바꿔 주세요.": "sv-bank-25.mp3",
    "고양이를 키우는데 괜찮을까요?": "sv-housing-25.mp3",
    "물건이 빠져 있어요.": "sv-parcels-25.mp3",
    "체류지 변경 신고를 해야 해요.": "sv-cityhall-25.mp3",
    "두 세트 남았어요.": "sv-gym-25.mp3",
    "모임 시간을 정할게요.": "sv-campus-25.mp3",
    "수술 비용이 얼마예요?": "sv-pets-25.mp3",
    "오일을 갈아야 해요?": "sv-car-25.mp3",
    "번호를 정지하고 싶어요.": "sv-telecom-25.mp3",
    "배낭이 무거워요.": "sv-camping-25.mp3",
    "물은 셀프예요?": "sv-cafe-32.mp3",
    "근처에 편의점 있어요?": "sv-travel-33.mp3",
    "OST가 너무 좋아.": "sv-drama-32.mp3",
    "다음에 또 보고 싶어요.": "sv-flirting-32.mp3",
    "고마워.": "sv-polite-32.mp3",
    "호텔 주소예요.": "sv-airport-32.mp3",
    "변기가 막혔어요.": "sv-hotel-32.mp3",
    "이거 반품하고 싶어요.": "sv-store-33.mp3",
    "진료 예약하고 싶어요.": "sv-emergency-36.mp3",
    "계산은 제가 할게요.": "sv-nightlife-32.mp3",
    "공항에서 환급 받아요?": "sv-shopping-32.mp3",
    "손톱은 짧게 다듬어 주세요.": "sv-beauty-32.mp3",
    "통장이 필요해요.": "sv-work-32.mp3",
    "카카오톡 하세요?": "sv-phone-32.mp3",
    "플래시 써도 돼요?": "sv-sightseeing-32.mp3",
    "꾸준히 먹는 약이 있어요.": "sv-hospital-32.mp3",
    "동전도 좀 주세요.": "sv-bank-26.mp3",
    "전입신고를 해야 해요?": "sv-housing-26.mp3",
    "다른 물건이 왔어요.": "sv-parcels-26.mp3",
    "주민등록등본을 발급해 주세요.": "sv-cityhall-26.mp3",
    "물 좀 받아도 돼요?": "sv-gym-26.mp3",
    "만날 장소를 정할까요?": "sv-campus-26.mp3",
    "건강검진을 하고 싶어요.": "sv-pets-26.mp3",
    "정비 견적을 받고 싶어요.": "sv-car-26.mp3",
    "번호를 다시 켜고 싶어요.": "sv-telecom-26.mp3",
    "물집이 생겼어요.": "sv-camping-26.mp3",
    "오늘의 메뉴가 뭐예요?": "sv-cafe-33.mp3",
    "근처에 맛집 있어요?": "sv-travel-34.mp3",
    "명대사다!": "sv-drama-33.mp3",
    "보고 싶을 거예요.": "sv-flirting-33.mp3",
    "미안해요.": "sv-polite-33.mp3",
    "환전은 어디서 해요?": "sv-airport-33.mp3",
    "전등이 꺼지지 않아요.": "sv-hotel-33.mp3",
    "이거 불량이에요.": "sv-store-34.mp3",
    "오늘 진료 가능해요?": "sv-emergency-37.mp3",
    "여기 계산서 주세요.": "sv-nightlife-33.mp3",
    "환급 카드로 받을 수 있어요?": "sv-shopping-33.mp3",
    "손톱이 잘 부러져요.": "sv-beauty-33.mp3",
    "송금하고 싶어요.": "sv-work-33.mp3",
    "문자로 보내 주세요.": "sv-phone-33.mp3",
    "이 유물 만져도 돼요?": "sv-sightseeing-33.mp3",
    "고혈압 약을 먹고 있어요.": "sv-hospital-33.mp3",
    "이체하려고요.": "sv-bank-27.mp3",
    "확정일자를 받으면 돼요?": "sv-housing-27.mp3",
    "오배송된 것 같아요.": "sv-parcels-27.mp3",
    "외국인등록 사실증명서가 필요해요.": "sv-cityhall-27.mp3",
    "음악 소리를 줄일 수 있어요?": "sv-gym-27.mp3",
    "오늘 도서관이 몇 시에 닫아요?": "sv-campus-27.mp3",
    "혈액검사가 필요해요?": "sv-pets-27.mp3",
    "수리는 얼마나 걸려요?": "sv-car-27.mp3",
    "휴대폰을 분실했어요.": "sv-telecom-27.mp3",
    "다리가 아파요.": "sv-camping-27.mp3",
    "세 명이요.": "sv-cafe-34.mp3",
    "버스가 늦게 와요.": "sv-travel-35.mp3",
    "결말이 궁금해.": "sv-drama-34.mp3",
    "우리 친해져 봐요.": "sv-flirting-34.mp3",
    "미안해.": "sv-polite-34.mp3",
    "탑승 시간이 몇 시예요?": "sv-airport-34.mp3",
    "냉장고가 시원하지 않아요.": "sv-hotel-34.mp3",
    "버튼이 안 눌러져요.": "sv-store-35.mp3",
    "대기 얼마나 걸려요?": "sv-emergency-38.mp3",
    "카드로 계산할게요.": "sv-nightlife-34.mp3",
    "환급액이 얼마예요?": "sv-shopping-34.mp3",
    "젤 네일 유지 기간이 얼마예요?": "sv-beauty-34.mp3",
    "환전해 주세요.": "sv-work-34.mp3",
    "잘못 걸었어요.": "sv-phone-34.mp3",
    "이거 실제 크기예요?": "sv-sightseeing-34.mp3",
    "알레르기 검사 받고 싶어요.": "sv-hospital-34.mp3",
    "이체 수수료는 얼마예요?": "sv-bank-28.mp3",
    "보증금은 언제 돌려받아요?": "sv-housing-28.mp3",
    "남의 택배가 와 있어요.": "sv-parcels-28.mp3",
    "등본을 두 장 뽑아 주세요.": "sv-cityhall-28.mp3",
    "수업은 몇 시예요?": "sv-gym-28.mp3",
    "도서관 자리가 없어요.": "sv-campus-28.mp3",
    "치아 상태가 어떤가요?": "sv-pets-28.mp3",
    "차가 이상한 소리가 나요.": "sv-car-28.mp3",
    "연락처를 백업하고 싶어요.": "sv-telecom-28.mp3",
    "내려올 때 무릎이 아파요.": "sv-camping-28.mp3",
    "조용한 자리 있어요?": "sv-cafe-35.mp3",
    "다음 정류장에서 내릴게요.": "sv-travel-36.mp3",
    "이건 좀 억지야.": "sv-drama-35.mp3",
    "고생했어요, 오늘 멋졌어요!": "sv-flirting-35.mp3",
    "죄송하지만 안 돼요.": "sv-polite-35.mp3",
    "탑승이 몇 분 전에 시작돼요?": "sv-airport-35.mp3",
    "짐 좀 옮겨 주세요.": "sv-hotel-35.mp3",
    "환불이 안 돼요?": "sv-store-36.mp3",
    "보험 적용돼요?": "sv-emergency-39.mp3",
    "분위기 좋은 곳 아세요?": "sv-nightlife-35.mp3",
    "이 영수증으로 환급 돼요?": "sv-shopping-35.mp3",
    "큐티클 정리해 주세요.": "sv-beauty-35.mp3",
    "우체국이 어디 있어요?": "sv-work-35.mp3",
    "지금 통화 가능하세요?": "sv-phone-35.mp3",
    "입장할 때 뭐 보여 줘야 해요?": "sv-sightseeing-35.mp3",
    "피 검사 해야 해요?": "sv-hospital-35.mp3",
    "수수료를 면제해 주실 수 있어요?": "sv-bank-29.mp3",
    "집을 비울 때 청소는 어떻게 해요?": "sv-housing-29.mp3",
    "제 택배를 못 받았어요.": "sv-parcels-29.mp3",
    "인감증명서를 받고 싶어요.": "sv-cityhall-29.mp3",
    "요가 수업에 들어가도 돼요?": "sv-gym-29.mp3",
    "자리를 맡아 둬도 돼요?": "sv-campus-29.mp3",
    "귀에 염증이 있는 것 같아요.": "sv-pets-29.mp3",
    "시동이 안 걸려요.": "sv-car-29.mp3",
    "액정이 깨졌어요.": "sv-telecom-29.mp3",
    "체력이 안 돼요.": "sv-camping-29.mp3",
    "맵기 조절 돼요?": "sv-cafe-36.mp3",
    "몇 번째 정류장이에요?": "sv-travel-37.mp3",
    "감독님 최고야!": "sv-drama-36.mp3",
    "내일도 볼 수 있어요?": "sv-flirting-36.mp3",
    "안 돼.": "sv-polite-36.mp3",
    "탑승구가 바뀌었어요?": "sv-airport-36.mp3",
    "공항까지 택시 좀 불러 주세요.": "sv-hotel-36.mp3",
    "영업시간이 몇 시예요?": "sv-store-37.mp3",
    "이 약 식후에 먹어요?": "sv-emergency-40.mp3",
    "여기 근처에 바 있어요?": "sv-nightlife-36.mp3",
    "사이즈 교환 돼요?": "sv-shopping-37.mp3",
    "기계 클렌징 받고 싶어요.": "sv-beauty-36.mp3",
    "편지 보내고 싶어요.": "sv-work-36.mp3",
    "통화 중이에요.": "sv-phone-36.mp3",
    "예약 번호로 찾아 주세요.": "sv-sightseeing-36.mp3",
    "엑스레이 찍어야 해요?": "sv-hospital-36.mp3",
    "다른 은행으로 보내려고요.": "sv-bank-30.mp3",
    "재계약을 하고 싶어요.": "sv-housing-30.mp3",
    "배송 완료라고 나오는데요.": "sv-parcels-30.mp3",
    "인감도장을 등록하고 싶어요.": "sv-cityhall-30.mp3",
    "수업을 예약하고 싶어요.": "sv-gym-30.mp3",
    "이 책을 빌릴 수 있어요?": "sv-campus-30.mp3",
    "피부에 발진이 났어요.": "sv-pets-30.mp3",
    "배터리가 나갔어요.": "sv-car-30.mp3",
    "수리비가 얼마예요?": "sv-telecom-30.mp3",
    "조금만 쉬었다 갈까요?": "sv-camping-30.mp3",
    "간장 빼 주세요.": "sv-cafe-37.mp3",
    "지하철 막차 끊겼어요?": "sv-travel-38.mp3",
    "배경음악 죽인다.": "sv-drama-37.mp3",
    "우리 자주 만나요.": "sv-flirting-37.mp3",
    "알겠습니다.": "sv-polite-37.mp3",
    "비행기가 몇 시에 출발해요?": "sv-airport-37.mp3",
    "조식은 어디서 해요?": "sv-hotel-37.mp3",
    "몇 시에 문 닫아요?": "sv-store-38.mp3",
    "부작용이 있어요?": "sv-emergency-41.mp3",
    "오늘 사람 많네요.": "sv-nightlife-37.mp3",
    "영수증 있으면 교환 돼요?": "sv-shopping-38.mp3",
    "피부과 예약하고 싶어요.": "sv-beauty-37.mp3",
    "소포를 보내고 싶어요.": "sv-work-37.mp3",
    "전화가 안 받아요.": "sv-phone-37.mp3",
    "이 QR 코드로 입장해요?": "sv-sightseeing-37.mp3",
    "주사 맞아야 해요?": "sv-hospital-37.mp3",
    "받는 분 이름이 뭐예요?": "sv-bank-31.mp3",
    "언제까지 답을 줘야 해요?": "sv-housing-31.mp3",
    "택배를 다른 사람이 받았대요.": "sv-parcels-31.mp3",
    "인감도장을 다시 만들었어요.": "sv-cityhall-31.mp3",
    "오늘 수업이 있나요?": "sv-gym-31.mp3",
    "책을 반납하려고요.": "sv-campus-31.mp3",
    "털이 너무 빨리 빠져요.": "sv-pets-31.mp3",
    "타이어가 펑크 났어요.": "sv-car-31.mp3",
    "보험으로 수리할 수 있어요?": "sv-telecom-31.mp3",
    "여기서 점심 먹을까요?": "sv-camping-31.mp3",
    "견과류 알레르기가 있어요.": "sv-cafe-38.mp3",
    "환승하려면 어디로 가요?": "sv-travel-39.mp3",
    "이 드라마 꼭 봐.": "sv-drama-38.mp3",
    "생각보다 잘 어울려요.": "sv-flirting-38.mp3",
    "알겠어요.": "sv-polite-38.mp3",
    "비행기를 놓쳤어요.": "sv-airport-38.mp3",
    "몇 살이에요? 저는 스물다섯 살이에요.": "pat-greet-14-ex1.mp3",
    "몇 살이에요? 동생보다 커 보여요.": "pat-greet-14-ex2.mp3",
    "지금 가는 게 좋을 것 같아요.": "pat-request-14-ex1.mp3",
    "병원에 가 보는 게 좋을 것 같아요.": "pat-request-14-ex2.mp3",
    "따뜻한 걸로 주세요.": "pat-cafe-16-ex1.mp3",
    "라떼를 따뜻한 걸로 주세요.": "pat-cafe-16-ex2.mp3",
    "영수증 있어요?": "pat-shop-15-ex1.mp3",
    "여기 영수증 있어요?": "pat-shop-15-ex2.mp3",
    "표는 어디서 사요?": "pat-directions-16-ex1.mp3",
    "지하철 표는 어디서 사요?": "pat-directions-16-ex2.mp3",
    "너무 화나요. 참을 수가 없어요.": "pat-feelings-13-ex1.mp3",
    "진짜 너무 화나요.": "pat-feelings-13-ex2.mp3",
    "우리 좀 더 가까워지고 싶어요.": "pat-love-13-ex1.mp3",
    "저는 우리 좀 더 가까워지고 싶어요.": "pat-love-13-ex2.mp3",
    "회의에 늦을 것 같아요.": "pat-plans-13-ex1.mp3",
    "죄송해요, 회의에 늦을 것 같아요.": "pat-plans-13-ex2.mp3",
    "제 잘못이에요.": "pat-polite-13-ex1.mp3",
    "다 제 잘못이에요.": "pat-polite-13-ex2.mp3",
    "보험에 가입했어요.": "pat-help-20-ex1.mp3",
    "여행자 보험에 가입했어요.": "pat-help-20-ex2.mp3",
    "제가 맡아서 진행하겠습니다. 결과는 금요일에 알려 드릴게요.": "pat-work-10-ex1.mp3",
    "카톡 보내 드릴게요. 아이디로 검색해 주세요.": "pat-phone-10-ex1.mp3",
    "가래가 있어요. 누렇게 나와요.": "pat-health-10-ex1.mp3",
    "다음에는 제가 사 드릴게요. 오늘 고마워요.": "pat-money-10-ex1.mp3",
    "청소기를 돌려야 해요. 먼지가 많네요.": "pat-home-10-ex1.mp3",
    "아직 잘 못 알아들어요. 다시 말씀해 주세요.": "pat-study-10-ex1.mp3",
    "카드가 등록이 안 돼요. 해외 카드라서요.": "pat-online-10-ex1.mp3",
    "이건 불량품이에요. 실밥이 터져 있어요.": "pat-complaints-10-ex1.mp3",
    "듣고 보니 이해가 돼요. 그럴 만했네요.": "pat-story-10-ex1.mp3",
    "주말에 시간 있어요? 같이 나들이 가요.": "pat-suggest-10-ex1.mp3",
    "어디에 살아요? 저는 해운대에 살아요.": "pat-greet-15-ex1.mp3",
    "서울 어디에 살아요?": "pat-greet-15-ex2.mp3",
    "여기 앉아도 될까요?": "pat-request-15-ex1.mp3",
    "사진 찍어도 될까요?": "pat-request-15-ex2.mp3",
    "차가운 걸로 주세요.": "pat-cafe-17-ex1.mp3",
    "아메리카노를 차가운 걸로 주세요.": "pat-cafe-17-ex2.mp3",
    "영수증이 없어요.": "pat-shop-16-ex1.mp3",
    "죄송한데 영수증이 없어요.": "pat-shop-16-ex2.mp3",
    "이 표는 어디에 써요?": "pat-directions-17-ex1.mp3",
    "이 표는 어디에 써요? 개찰구가 안 보여요.": "pat-directions-17-ex2.mp3",
    "너무 피곤해요. 쉬고 싶어요.": "pat-feelings-14-ex1.mp3",
    "어제부터 너무 피곤해요.": "pat-feelings-14-ex2.mp3",
    "연락해도 돼요?": "pat-love-14-ex1.mp3",
    "나중에 연락해도 돼요?": "pat-love-14-ex2.mp3",
    "일정이 바뀌었어요.": "pat-plans-14-ex1.mp3",
    "갑자기 일정이 바뀌었어요.": "pat-plans-14-ex2.mp3",
    "용서해 주세요.": "pat-polite-14-ex1.mp3",
    "부탁이에요, 용서해 주세요.": "pat-polite-14-ex2.mp3",
    "이 서류를 어디에 내야 해요?": "pat-help-21-ex1.mp3",
    "이 서류를 어디에 내야 해요? 창구가 안 보여요.": "pat-help-21-ex2.mp3",
    "확인하고 다시 말씀드리겠습니다. 잠시만 기다려 주세요.": "pat-work-11-ex1.mp3",
    "카톡 아이디가 뭐예요? 오픈 채팅도 돼요.": "pat-phone-11-ex1.mp3",
    "콧물이 계속 흘러요. 재채기도 자주 해요.": "pat-health-11-ex1.mp3",
    "얼마씩 내면 돼요? 네 명이니까 5천 원씩이요.": "pat-money-11-ex1.mp3",
    "방 좀 치워야겠어요. 손님이 와요.": "pat-home-11-ex1.mp3",
    "뜻은 알겠는데 말을 못 해요. 연습이 필요해요.": "pat-study-11-ex1.mp3",
    "해외 카드도 돼요? Visa 카드가 있어요.": "pat-online-11-ex1.mp3",
    "환불해 주실 수 있어요? 영수증은 여기 있어요.": "pat-complaints-11-ex1.mp3",
    "아, 그러셨군요. 무슨 말인지 알겠어요.": "pat-story-11-ex1.mp3",
    "토요일 괜찮아요? 오후에 만나요.": "pat-suggest-11-ex1.mp3",
    "요즘 뭐 하고 지내요?": "pat-greet-16-ex1.mp3",
    "그동안 뭐 하고 지내요?": "pat-greet-16-ex2.mp3",
    "창문 좀 열어 주세요.": "pat-request-16-ex1.mp3",
    "이거 좀 도와주세요.": "pat-request-16-ex2.mp3",
    "포장돼요?": "pat-cafe-19-ex1.mp3",
    "이거 포장돼요?": "pat-cafe-19-ex2.mp3",
    "할인 있어요?": "pat-shop-17-ex1.mp3",
    "오늘 할인 있어요?": "pat-shop-17-ex2.mp3",
    "갈아탈 때 표를 다시 사야 돼요?": "pat-directions-18-ex1.mp3",
    "버스로 갈아탈 때 표를 다시 사야 돼요?": "pat-directions-18-ex2.mp3",
    "배고파요. 뭐 먹을래요?": "pat-feelings-15-ex1.mp3",
    "아, 배고파요.": "pat-feelings-15-ex2.mp3",
    "우리 사귀어요.": "pat-love-15-ex1.mp3",
    "좋아하니까 우리 사귀어요.": "pat-love-15-ex2.mp3",
    "오늘은 일이 많아요.": "pat-plans-15-ex1.mp3",
    "오늘은 일이 많아요. 먼저 가세요.": "pat-plans-15-ex2.mp3",
    "폐를 끼쳐서 죄송합니다.": "pat-polite-15-ex1.mp3",
    "여러모로 폐를 끼쳐서 죄송합니다.": "pat-polite-15-ex2.mp3",
    "도장이 필요해요.": "pat-help-22-ex1.mp3",
    "여기 도장이 필요해요?": "pat-help-22-ex2.mp3",
    "검토해 보시고 의견 주세요. 수정할 부분이 있으면 알려 주세요.": "pat-work-12-ex1.mp3",
    "카톡으로 연락해요. 전화보다 편해요.": "pat-phone-12-ex1.mp3",
    "코가 꽉 막혔어요. 숨쉬기 불편해요.": "pat-health-12-ex1.mp3",
    "거스름돈은 됐어요. 감사합니다.": "pat-money-12-ex1.mp3",
    "청소 좀 도와줄래? 금방 끝나.": "pat-home-12-ex1.mp3",
    "문법이 어려워요. 조사가 특히요.": "pat-study-12-ex1.mp3",
    "주문이 취소됐어요. 이유를 알 수 있을까요?": "pat-online-12-ex1.mp3",
    "돈을 돌려주세요. 설명과 너무 달라요.": "pat-complaints-12-ex1.mp3",
    "정말요? 그건 몰랐어요.": "pat-story-12-ex1.mp3",
    "일요일은 어때요? 저는 그날이 편해요.": "pat-suggest-12-ex1.mp3",
    "잘 먹었습니다. 맛있었어요!": "pat-greet-18-ex1.mp3",
    "오늘 저녁 잘 먹었습니다.": "pat-greet-18-ex2.mp3",
    "실례지만, 화장실이 어디예요?": "pat-request-17-ex1.mp3",
    "실례지만, 이름이 어떻게 되세요?": "pat-request-17-ex2.mp3",
    "배달돼요?": "pat-cafe-20-ex1.mp3",
    "이 식당 배달돼요?": "pat-cafe-20-ex2.mp3",
    "더 싼 거 있어요?": "pat-shop-18-ex1.mp3",
    "혹시 더 싼 거 있어요?": "pat-shop-18-ex2.mp3",
    "부산행이에요?": "pat-directions-19-ex1.mp3",
    "이 기차 서울행이에요?": "pat-directions-19-ex2.mp3",
    "배불러요. 더 못 먹어요.": "pat-feelings-16-ex1.mp3",
    "너무 배불러요.": "pat-feelings-16-ex2.mp3",
    "나랑 사귈래요?": "pat-love-16-ex1.mp3",
    "정말 나랑 사귈래요?": "pat-love-16-ex2.mp3",
    "오늘 야근해야 돼요.": "pat-plans-16-ex1.mp3",
    "야근해야 돼요. 먼저 퇴근하세요.": "pat-plans-16-ex2.mp3",
    "죄송해요, 그건 못 해요.": "pat-polite-16-ex1.mp3",
    "저는 운전 못 해요.": "pat-polite-16-ex2.mp3",
    "집주인한테 연락해야 해요.": "pat-help-23-ex1.mp3",
    "집주인한테 연락해야 해요. 번호를 모르겠어요.": "pat-help-23-ex2.mp3",
    "수정본을 다시 보내 드릴게요. 오후에 받을 수 있을 거예요.": "pat-work-13-ex1.mp3",
    "읽었는데 답장이 없어요. 바쁜가 봐요.": "pat-phone-13-ex1.mp3",
    "오한이 들어요. 담요를 두 개 덮었어요.": "pat-health-13-ex1.mp3",
    "잔돈 있어요? 만 원권밖에 없어요.": "pat-money-13-ex1.mp3",
    "정리정돈이 잘 되어 있네요. 깨끗해요.": "pat-home-13-ex1.mp3",
    "문법을 더 공부해야 해요. 기본부터 다시 할게요.": "pat-study-13-ex1.mp3",
    "주문 내역을 확인하고 싶어요. 어제 산 건데요.": "pat-online-13-ex1.mp3",
    "수리해 주세요. 아직 보증 기간이에요.": "pat-complaints-13-ex1.mp3",
    "정말 진짜요? 그건 몰랐어요.": "pat-story-13-ex1.mp3",
    "다음 주에 만날까요? 이번 주는 바쁘네요.": "pat-suggest-13-ex1.mp3",
    "안녕히 가세요! 내일 봐요.": "pat-greet-19-ex1.mp3",
    "조심히 안녕히 가세요.": "pat-greet-19-ex2.mp3",
    "이 지역에 대해 알려 주세요.": "pat-request-18-ex1.mp3",
    "한국 문화에 대해 알려 주세요.": "pat-request-18-ex2.mp3",
    "배달 주문할게요.": "pat-cafe-21-ex1.mp3",
    "저녁에 배달 주문할게요.": "pat-cafe-21-ex2.mp3",
    "이거 얼마짜리예요?": "pat-shop-20-ex1.mp3",
    "저거 얼마짜리예요?": "pat-shop-20-ex2.mp3",
    "이 버스 해운대에 가요?": "pat-directions-20-ex1.mp3",
    "이 버스 부산역에 가요?": "pat-directions-20-ex2.mp3",
    "졸려요. 커피 한 잔 마실래요?": "pat-feelings-17-ex1.mp3",
    "너무 졸려요.": "pat-feelings-17-ex2.mp3",
    "사귀고 싶어요.": "pat-love-17-ex1.mp3",
    "솔직히 사귀고 싶어요.": "pat-love-17-ex2.mp3",
    "퇴근하고 연락할게요.": "pat-plans-18-ex1.mp3",
    "퇴근하고 연락할게요. 조금 늦을 수도 있어요.": "pat-plans-18-ex2.mp3",
    "그건 좀 어려울 것 같아요.": "pat-polite-17-ex1.mp3",
    "오늘은 어려울 것 같아요.": "pat-polite-17-ex2.mp3",
    "수도가 안 나와요.": "pat-help-24-ex1.mp3",
    "아침부터 수도가 안 나와요.": "pat-help-24-ex2.mp3",
    "파일을 첨부해서 보내 드렸습니다. 확인 부탁드립니다.": "pat-work-14-ex1.mp3",
    "답장이 늦어서 미안해요. 어제는 일이 많았어요.": "pat-phone-14-ex1.mp3",
    "입맛이 없어요. 어제부터 거의 못 먹었어요.": "pat-health-14-ex1.mp3",
    "만 원권으로 낼게요. 잔돈 받을 수 있죠?": "pat-money-14-ex1.mp3",
    "쓰레기 좀 버려 줄래? 분리수거도 같이 해 줘.": "pat-home-14-ex1.mp3",
    "단어를 외워야 해요. 하루에 20개씩요.": "pat-study-14-ex1.mp3",
    "제 주문 번호는 이거예요. 화면에 있어요.": "pat-online-14-ex1.mp3",
    "아직 보증 기간이에요. 반년밖에 안 됐어요.": "pat-complaints-14-ex1.mp3",
    "그럴 수가 있네요. 사람이니까요.": "pat-story-14-ex1.mp3",
    "이번 주에 한번 만나요. 시간 맞춰 봐요.": "pat-suggest-14-ex1.mp3",
    "안녕히 계세요!": "pat-greet-20-ex1.mp3",
    "그럼 안녕히 계세요. 다음에 또 와요.": "pat-greet-20-ex2.mp3",
    "이거 쓰는 방법을 알려 주세요.": "pat-request-19-ex1.mp3",
    "표 사는 방법을 알려 주세요.": "pat-request-19-ex2.mp3",
    "인기 있는 거 뭐예요?": "pat-cafe-23-ex1.mp3",
    "여기 인기 있는 거 뭐예요?": "pat-cafe-23-ex2.mp3",
    "무료 배송이에요?": "pat-shop-21-ex1.mp3",
    "이거 무료 배송이에요?": "pat-shop-21-ex2.mp3",
    "다음 역이 서면이에요?": "pat-directions-21-ex1.mp3",
    "다음 역이 시청이에요?": "pat-directions-21-ex2.mp3",
    "무서워요. 불 좀 켜 주세요.": "pat-feelings-18-ex1.mp3",
    "혼자 있기 무서워요.": "pat-feelings-18-ex2.mp3",
    "고백할게요. 저 좋아해요?": "pat-love-18-ex1.mp3",
    "오늘은 고백할게요.": "pat-love-18-ex2.mp3",
    "이 일은 언제까지 해야 돼요?": "pat-plans-19-ex1.mp3",
    "이 일은 언제까지 해야 돼요? 급해요?": "pat-plans-19-ex2.mp3",
    "오늘은 바빠서 다음에 할게요.": "pat-polite-18-ex1.mp3",
    "죄송해요, 다음에 할게요.": "pat-polite-18-ex2.mp3",
    "전기가 안 들어와요.": "pat-help-25-ex1.mp3",
    "갑자기 전기가 안 들어와요.": "pat-help-25-ex2.mp3",
    "메일 확인해 주시겠어요? 급한 건이 있어서요.": "pat-work-15-ex1.mp3",
    "톡 확인했어요? 급한 건은 아니에요.": "pat-phone-15-ex1.mp3",
    "잠을 못 자요. 기침 때문에 깨요.": "pat-health-15-ex1.mp3",
    "가격이 너무 비싸요. 조금 깎아 주세요.": "pat-money-15-ex1.mp3",
    "분리수거 해야 해요. 오늘 수거하는 날이에요.": "pat-home-15-ex1.mp3",
    "단어장을 만들었어요. 앱으로 정리했어요.": "pat-study-15-ex1.mp3",
    "주문을 다시 할게요. 결제만 바꿨어요.": "pat-online-15-ex1.mp3",
    "영수증이 있어요. 여기 있습니다.": "pat-complaints-15-ex1.mp3",
    "그게 말이 돼요? 그렇게 비쌀 리가 없어요.": "pat-story-15-ex1.mp3",
    "시간 될 때 연락 주세요. 언제든 좋아요.": "pat-suggest-15-ex1.mp3",
    "또 만나요!": "pat-greet-21-ex1.mp3",
    "즐거웠어요. 또 만나요.": "pat-greet-21-ex2.mp3",
    "여권을 보여 주세요.": "pat-request-20-ex1.mp3",
    "메뉴를 보여 주세요.": "pat-request-20-ex2.mp3",
    "맵지 않게 해 주세요.": "pat-cafe-24-ex1.mp3",
    "이거 맵지 않게 해 주세요.": "pat-cafe-24-ex2.mp3",
    "배송 얼마나 걸려요?": "pat-shop-22-ex1.mp3",
    "서울까지 배송 얼마나 걸려요?": "pat-shop-22-ex2.mp3",
    "몇 정거장 남았어요?": "pat-directions-22-ex1.mp3",
    "여기서 몇 정거장 남았어요?": "pat-directions-22-ex2.mp3",
    "설레요. 내일이 기다려져요.": "pat-feelings-19-ex1.mp3",
    "첫 데이트라서 설레요.": "pat-feelings-19-ex2.mp3",
    "너무 예뻐요. 정말.": "pat-love-19-ex1.mp3",
    "오늘 너무 예뻐요.": "pat-love-19-ex2.mp3",
    "마감이 내일이에요.": "pat-plans-20-ex1.mp3",
    "이번 주 금요일이 마감이에요.": "pat-plans-20-ex2.mp3",
    "지금은 안 돼요. 나중에요.": "pat-polite-19-ex1.mp3",
    "미안하지만 지금은 안 돼요.": "pat-polite-19-ex2.mp3",
    "인터넷이 안 돼요.": "pat-help-26-ex1.mp3",
    "와이파이가 있는데 인터넷이 안 돼요.": "pat-help-26-ex2.mp3",
    "회신이 아직 안 왔어요. 다시 연락해 볼까요?": "pat-work-16-ex1.mp3",
    "나중에 톡할게요. 지금 수업 중이에요.": "pat-phone-16-ex1.mp3",
    "알레르기 체질이에요. 페니실린에 반응이 있어요.": "pat-health-16-ex1.mp3",
    "조금만 깎아 주세요. 두 개 살게요.": "pat-money-16-ex1.mp3",
    "음식물 쓰레기통 좀 비워 주세요. 냄새가 나요.": "pat-home-16-ex1.mp3",
    "단어가 잘 안 외워져요. 자꾸 잊어버려요.": "pat-study-16-ex1.mp3",
    "장바구니에 담아 둘게요. 나중에 생각할게요.": "pat-online-16-ex1.mp3",
    "결제 내역이 있어요. 카드 문자를 보여 드릴게요.": "pat-complaints-16-ex1.mp3",
    "상상도 못 했어요. 그런 일이 생길 줄이야.": "pat-story-16-ex1.mp3",
    "생각나면 연락해요. 저는 늘 있어요.": "pat-suggest-16-ex1.mp3",
    "내일 봐요!": "pat-greet-22-ex1.mp3",
    "오늘은 여기까지, 내일 봐요.": "pat-greet-22-ex2.mp3",
    "이 단어를 가르쳐 주세요.": "pat-request-21-ex1.mp3",
    "한국 요리를 가르쳐 주세요.": "pat-request-21-ex2.mp3",
    "리필 돼요?": "pat-cafe-27-ex1.mp3",
    "음료 리필 돼요?": "pat-cafe-27-ex2.mp3",
    "온라인으로 주문했어요.": "pat-shop-23-ex1.mp3",
    "어제 온라인으로 주문했어요.": "pat-shop-23-ex2.mp3",
    "여기서 내릴게요.": "pat-directions-23-ex1.mp3",
    "죄송해요, 여기서 내릴게요.": "pat-directions-23-ex2.mp3",
    "속상해요. 기대했는데 아니었어요.": "pat-feelings-20-ex1.mp3",
    "그 말 듣고 속상해요.": "pat-feelings-20-ex2.mp3",
    "너무 멋있어요!": "pat-love-20-ex1.mp3",
    "노래하는 거 너무 멋있어요.": "pat-love-20-ex2.mp3",
    "보고서를 보내 주세요.": "pat-plans-21-ex1.mp3",
    "오늘 중으로 보고서를 보내 주세요.": "pat-plans-21-ex2.mp3",
    "관심 없어요.": "pat-polite-20-ex1.mp3",
    "죄송하지만 관심 없어요.": "pat-polite-20-ex2.mp3",
    "문이 안 열려요.": "pat-help-27-ex1.mp3",
    "열쇠가 있는데 문이 안 열려요.": "pat-help-27-ex2.mp3",
    "답장을 기다리고 있습니다. 가능하면 오늘까지 부탁드려요.": "pat-work-17-ex1.mp3",
    "화상 통화로 할까요? 얘기할 게 많아서요.": "pat-phone-17-ex1.mp3",
    "이 약에 알레르기가 있어요. 발진이 났어요.": "pat-health-17-ex1.mp3",
    "더 싸게 안 돼요? 다른 가게는 더 싸던데요.": "pat-money-17-ex1.mp3",
    "장 보러 갈까요? 냉장고가 비었어요.": "pat-home-17-ex1.mp3",
    "예문으로 외우는 게 좋아요. 문장이 기억에 남아요.": "pat-study-17-ex1.mp3",
    "주문 넣었어요. 세 시쯤 도착한대요.": "pat-online-17-ex1.mp3",
    "사진을 미리 찍어 뒀어요. 보여 드릴게요.": "pat-complaints-17-ex1.mp3",
    "그건 좀 놀라웠어요. 제가 잘못 본 줄 알았어요.": "pat-story-17-ex1.mp3",
    "언제든지 연락 주세요. 도움이 필요하면요.": "pat-suggest-17-ex1.mp3",
    "나중에 연락할게요!": "pat-greet-23-ex1.mp3",
    "너무 늦었어요. 나중에 연락할게요.": "pat-greet-23-ex2.mp3",
    "이거 확인해 주세요.": "pat-request-22-ex1.mp3",
    "예약을 확인해 주세요.": "pat-request-22-ex2.mp3",
    "카카오페이 돼요?": "pat-cafe-28-ex1.mp3",
    "여기 카카오페이 돼요?": "pat-cafe-28-ex2.mp3",
    "주소를 잘못 입력했어요.": "pat-shop-24-ex1.mp3",
    "죄송해요, 주소를 잘못 입력했어요.": "pat-shop-24-ex2.mp3",
    "2번 출구로 나가세요.": "pat-directions-24-ex1.mp3",
    "10번 출구로 나가세요.": "pat-directions-24-ex2.mp3",
    "짜증 나요. 계속 기다려야 해요.": "pat-feelings-21-ex1.mp3",
    "정말 짜증 나요.": "pat-feelings-21-ex2.mp3",
    "화내지 마세요. 제가 잘못했어요.": "pat-love-21-ex1.mp3",
    "정말 화내지 마세요.": "pat-love-21-ex2.mp3",
    "다 했어요!": "pat-plans-22-ex1.mp3",
    "숙제 다 했어요.": "pat-plans-22-ex2.mp3",
    "별거 아니에요.": "pat-polite-21-ex1.mp3",
    "괜찮아요, 별거 아니에요.": "pat-polite-21-ex2.mp3",
    "통역 좀 도와주세요.": "pat-help-28-ex1.mp3",
    "영어 통역 좀 도와주세요.": "pat-help-28-ex2.mp3",
    "보고서 마감이 내일입니다. 오늘 오후까지 취합해 주세요.": "pat-work-18-ex1.mp3",
    "화상 통화 연결할게요. 준비되면 알려 주세요.": "pat-phone-18-ex1.mp3",
    "임신했어요. 복용해도 되는 약인지 궁금해요.": "pat-health-18-ex1.mp3",
    "이 가격에 해 주세요. 현금으로 바로 낼게요.": "pat-money-18-ex1.mp3",
    "뭐 사 올까요? 우유랑 빵이 필요해요.": "pat-home-18-ex1.mp3",
    "복습이 중요해요. 매일 조금씩 하세요.": "pat-study-18-ex1.mp3",
    "배달 됐어요? 앱에 아직 준비 중이라고 떠요.": "pat-online-18-ex1.mp3",
    "이걸 어떻게 하면 되나요? 알려 주시면 따라 할게요.": "pat-complaints-18-ex1.mp3",
    "너무 웃겨서 눈물이 났어요. 한참을 못 멈췄어요.": "pat-story-18-ex1.mp3",
    "같이 가고 싶어요. 시간이 되시면 알려 주세요.": "pat-suggest-18-ex1.mp3",
    "연락처 좀 주세요.": "pat-greet-24-ex1.mp3",
    "연락처 좀 주시겠어요?": "pat-greet-24-ex2.mp3",
    "내일 두 명으로 예약해 주세요.": "pat-request-23-ex1.mp3",
    "택시를 예약해 주세요.": "pat-request-23-ex2.mp3",
    "영수증 필요 없어요.": "pat-cafe-29-ex1.mp3",
    "괜찮아요, 영수증 필요 없어요.": "pat-cafe-29-ex2.mp3",
    "주문을 취소하고 싶어요.": "pat-shop-25-ex1.mp3",
    "방금 한 주문을 취소하고 싶어요.": "pat-shop-25-ex2.mp3",
    "이쪽이 맞아요?": "pat-directions-25-ex1.mp3",
    "이쪽이 맞아요? 방향을 모르겠어요.": "pat-directions-25-ex2.mp3",
    "부러워요. 좋겠다.": "pat-feelings-22-ex1.mp3",
    "너무 부러워요.": "pat-feelings-22-ex2.mp3",
    "우리 화해해요.": "pat-love-22-ex1.mp3",
    "다음에 만나서 우리 화해해요.": "pat-love-22-ex2.mp3",
    "아직 안 했어요.": "pat-plans-23-ex1.mp3",
    "죄송해요, 아직 안 했어요.": "pat-plans-23-ex2.mp3",
    "잘 못 들었어요.": "pat-polite-22-ex1.mp3",
    "죄송해요, 잘 못 들었어요.": "pat-polite-22-ex2.mp3",
    "주소를 알려 주세요.": "pat-help-29-ex1.mp3",
    "여기 주소를 알려 주세요.": "pat-help-29-ex2.mp3",
    "오늘까지 끝낼 수 있을까요? 어렵다면 미리 말씀해 주세요.": "pat-work-19-ex1.mp3",
    "화면이 멈췄어요. 소리만 들려요.": "pat-phone-19-ex1.mp3",
    "수유 중이에요. 이 약 괜찮을까요?": "pat-health-19-ex1.mp3",
    "세일해요? 다음 주에 세일한다고 들었어요.": "pat-money-19-ex1.mp3",
    "우유가 다 떨어졌어요. 마트에서 사 올게요.": "pat-home-19-ex1.mp3",
    "어제 배운 걸 복습했어요. 오늘은 새 표현을 배워요.": "pat-study-19-ex1.mp3",
    "리뷰를 남길게요. 사진도 같이 올릴게요.": "pat-online-19-ex1.mp3",
    "담당자님 불러 주시겠어요? 직접 설명드리고 싶어요.": "pat-complaints-19-ex1.mp3",
    "어이가 없었어요. 그 말을 듣고 아무 말도 못 했어요.": "pat-story-19-ex1.mp3",
    "저도 같이 가면 안 될까요? 부담되지 않으면요.": "pat-suggest-19-ex1.mp3",
    "오늘 처음 왔어요. 잘 부탁드려요.": "pat-greet-25-ex1.mp3",
    "이 식당은 오늘 처음 왔어요.": "pat-greet-25-ex2.mp3",
    "이거 새걸로 바꿔 주세요.": "pat-request-24-ex1.mp3",
    "돈을 좀 바꿔 주세요.": "pat-request-24-ex2.mp3",
    "두 명이에요. 창가 자리로 주세요.": "pat-cafe-31-ex1.mp3",
    "저희 세 명이에요.": "pat-cafe-31-ex2.mp3",
    "멤버십 할인 돼요?": "pat-shop-26-ex1.mp3",
    "여기 멤버십 할인 돼요?": "pat-shop-26-ex2.mp3",
    "여기서 걸어갈 수 있어요?": "pat-directions-26-ex1.mp3",
    "역에서 여기서 걸어갈 수 있어요?": "pat-directions-26-ex2.mp3",
    "축하해요! 정말 잘됐어요.": "pat-feelings-23-ex1.mp3",
    "생일 축하해요!": "pat-feelings-23-ex2.mp3",
    "서운했어요. 연락이 없어서요.": "pat-love-23-ex1.mp3",
    "솔직히 좀 서운했어요.": "pat-love-23-ex2.mp3",
    "지금 하는 중이에요.": "pat-plans-24-ex1.mp3",
    "그 일은 지금 하는 중이에요.": "pat-plans-24-ex2.mp3",
    "네, 알겠어요.": "pat-polite-24-ex1.mp3",
    "네, 알겠어요. 바로 할게요.": "pat-polite-24-ex2.mp3",
    "경찰서가 어디예요?": "pat-help-30-ex1.mp3",
    "가까운 경찰서가 어디예요?": "pat-help-30-ex2.mp3",
    "시간이 좀 더 필요합니다. 내일 오전까지는 드릴 수 있어요.": "pat-work-20-ex1.mp3",
    "마이크를 켜 주시겠어요? 안 들려요.": "pat-phone-20-ex1.mp3",
    "지병이 있어요. 고혈압이 있습니다.": "pat-health-20-ex1.mp3",
    "할인 받을 수 있어요? 학생증이 있어요.": "pat-money-20-ex1.mp3",
    "계란이 없어요. 계란찜은 못 해요.": "pat-home-20-ex1.mp3",
    "숙제를 끝냈어요. 여기 있습니다.": "pat-study-20-ex1.mp3",
    "별점 다섯 개 줄게요. 정말 만족했어요.": "pat-online-20-ex1.mp3",
    "책임자분과 이야기하고 싶어요. 해결이 안 돼서요.": "pat-complaints-20-ex1.mp3",
    "기가 막혔어요. 이런 경우는 처음이에요.": "pat-story-20-ex1.mp3",
    "저도 낄 수 있어요? 재미있을 것 같아요.": "pat-suggest-20-ex1.mp3",
    "저도 한국어를 배우고 있어요.": "pat-greet-26-ex1.mp3",
    "저도 한국어를 배우고 있어요. 많이 도와주세요.": "pat-greet-26-ex2.mp3",
    "같이 가 주지 않을래요?": "pat-request-25-ex1.mp3",
    "이것 좀 들어 주지 않을래요?": "pat-request-25-ex2.mp3",
    "혼자예요. 한 명 자리 있어요?": "pat-cafe-32-ex1.mp3",
    "혼자예요. 바 자리도 괜찮아요.": "pat-cafe-32-ex2.mp3",
    "카드로 할부 할게요.": "pat-shop-27-ex1.mp3",
    "세 달 할부로 할게요.": "pat-shop-27-ex2.mp3",
    "여기서 가까워요?": "pat-directions-27-ex1.mp3",
    "호텔에서 여기서 가까워요?": "pat-directions-27-ex2.mp3",
    "화이팅! 할 수 있어요.": "pat-feelings-24-ex1.mp3",
    "시험 화이팅!": "pat-feelings-24-ex2.mp3",
    "오해였어요. 설명 좀 할게요.": "pat-love-24-ex1.mp3",
    "그건 오해였어요.": "pat-love-24-ex2.mp3",
    "다음 주에 출장 갈 예정이에요.": "pat-plans-25-ex1.mp3",
    "이번 달에 이사할 예정이에요.": "pat-plans-25-ex2.mp3",
    "아니요, 괜찮아요.": "pat-polite-25-ex1.mp3",
    "아니요, 괜찮아요. 사양할게요.": "pat-polite-25-ex2.mp3",
    "큰일 났어요. 지갑을 두고 왔어요.": "pat-help-31-ex1.mp3",
    "큰일 났어요, 휴대폰 배터리가 다 됐어요.": "pat-help-31-ex2.mp3",
    "오후까지 제출하겠습니다. 두 시 전에 올리겠습니다.": "pat-work-21-ex1.mp3",
    "카메라 꺼도 돼요? 인터넷이 느려서요.": "pat-phone-21-ex1.mp3",
    "고혈압이 있어요. 약을 매일 먹고 있습니다.": "pat-health-21-ex1.mp3",
    "카드 할인 있어요? 이 카드를 자주 써요.": "pat-money-21-ex1.mp3",
    "장바구니 목록 좀 보여 줘. 내가 같이 가.": "pat-home-21-ex1.mp3",
    "숙제를 못 했어요. 어제 너무 바빴어요.": "pat-study-21-ex1.mp3",
    "리뷰가 도움이 됐어요. 덕분에 골랐어요.": "pat-online-21-ex1.mp3",
    "환불 규정이 어떻게 돼요? 안내문을 못 봤어요.": "pat-complaints-21-ex1.mp3",
    "그때 정말 당황했어요. 뭐라고 해야 할지 몰랐어요.": "pat-story-21-ex1.mp3",
    "몇 명이서 가요? 저까지 다섯 명이요.": "pat-suggest-21-ex1.mp3",
    "한국어를 잘 못해요. 천천히 말해 주세요.": "pat-greet-27-ex1.mp3",
    "아직 한국어를 잘 못해요.": "pat-greet-27-ex2.mp3",
    "예약하러 왔는데요.": "pat-request-26-ex1.mp3",
    "친구를 만나러 왔는데요.": "pat-request-26-ex2.mp3",
    "예약했어요. 이름은 이지수예요.": "pat-cafe-33-ex1.mp3",
    "어제 예약했어요.": "pat-cafe-33-ex2.mp3",
    "봉투 하나 주세요.": "pat-shop-28-ex1.mp3",
    "큰 봉투 하나 주세요.": "pat-shop-28-ex2.mp3",
    "주차장 있어요?": "pat-directions-28-ex1.mp3",
    "이 식당 주차장 있어요?": "pat-directions-28-ex2.mp3",
    "미쳤어요! 이거 진짜 맛있어요.": "pat-feelings-25-ex1.mp3",
    "미쳤어요, 이 가격이에요?": "pat-feelings-25-ex2.mp3",
    "우리 그냥 친구로 지내요.": "pat-love-25-ex1.mp3",
    "그럼 우리 그냥 친구로 지내요.": "pat-love-25-ex2.mp3",
    "다음 주에 시간 있어요?": "pat-plans-26-ex1.mp3",
    "다음 주에 시간 있어요? 만나고 싶어요.": "pat-plans-26-ex2.mp3",
    "다시는 안 그럴게요.": "pat-polite-26-ex1.mp3",
    "미안해요, 다시는 안 그럴게요.": "pat-polite-26-ex2.mp3",
    "충전기 좀 빌려 주시겠어요?": "pat-help-33-ex1.mp3",
    "휴대폰 충전기 좀 빌려 주시겠어요?": "pat-help-33-ex2.mp3",
    "우선순위를 정해 주세요. 둘 다 오늘까지는 어려워서요.": "pat-work-22-ex1.mp3",
    "배터리가 얼마 없어요. 얼른 이야기하죠.": "pat-phone-22-ex1.mp3",
    "당뇨가 있어요. 식전 혈당을 챙겨요.": "pat-health-22-ex1.mp3",
    "포인트 적립할게요. 번호를 불러 드릴게요.": "pat-money-22-ex1.mp3",
    "이걸 냉장고에 넣어 줘. 아래 칸에요.": "pat-home-22-ex1.mp3",
    "숙제가 너무 많아요. 밤을 새웠어요.": "pat-study-22-ex1.mp3",
    "사진 리뷰를 봤어요. 실제 크기를 알 수 있어요.": "pat-online-22-ex1.mp3",
    "안내를 못 받았어요. 처음 듣는 말이에요.": "pat-complaints-22-ex1.mp3",
    "얼마나 당황했는지 몰라요. 말도 안 나왔어요.": "pat-story-22-ex1.mp3",
    "누구누구 오세요? 아는 사람이 있으면 좋겠어요.": "pat-suggest-22-ex1.mp3",
    "너무 빨라요. 천천히 말해 주세요.": "pat-greet-28-ex1.mp3",
    "죄송하지만 천천히 말해 주세요.": "pat-greet-28-ex2.mp3",
    "여기 앉고 싶은데 괜찮아요?": "pat-request-27-ex1.mp3",
    "같이 먹고 싶은데 괜찮아요?": "pat-request-27-ex2.mp3",
    "두 명 자리 있어요?": "pat-cafe-34-ex1.mp3",
    "창가 자리 있어요?": "pat-cafe-34-ex2.mp3",
    "이거 언제까지 할인해요?": "pat-shop-29-ex1.mp3",
    "세일 언제까지 해요?": "pat-shop-29-ex2.mp3",
    "공항까지 버스가 있어요?": "pat-directions-29-ex1.mp3",
    "공항까지 가는 버스가 있어요?": "pat-directions-29-ex2.mp3",
    "완전 좋아요! 이거 어디서 샀어요?": "pat-feelings-26-ex1.mp3",
    "이 디자인 완전 좋아요.": "pat-feelings-26-ex2.mp3",
    "헤어지자는 거예요?": "pat-love-26-ex1.mp3",
    "진짜 헤어지자는 거예요?": "pat-love-26-ex2.mp3",
    "주말에 시간 돼요?": "pat-plans-27-ex1.mp3",
    "이번 주말에 시간 돼요?": "pat-plans-27-ex2.mp3",
    "말씀해 주셔서 감사해요.": "pat-polite-27-ex1.mp3",
    "미리 말씀해 주셔서 감사해요.": "pat-polite-27-ex2.mp3",
    "와이파이가 안 돼요.": "pat-help-34-ex1.mp3",
    "여기 와이파이가 안 돼요.": "pat-help-34-ex2.mp3",
    "이 일이 더 급합니다. 나머지는 내일 해도 됩니다.": "pat-work-23-ex1.mp3",
    "배터리 충전하느라 전화를 못 받았어요. 죄송해요.": "pat-phone-23-ex1.mp3",
    "수술한 적이 있어요. 작년에 무릎 수술을 했어요.": "pat-health-23-ex1.mp3",
    "적립한 포인트 쓸 수 있어요? 5천 점 있어요.": "pat-money-23-ex1.mp3",
    "유통기한을 확인해 봐. 지난 것 같아.": "pat-home-23-ex1.mp3",
    "시험이 다음 주예요. 오늘부터 공부할게요.": "pat-study-23-ex1.mp3",
    "좋아요 알림이 왔어요. 누가 눌렀는지 보여요.": "pat-online-23-ex1.mp3",
    "이런 말을 들은 적이 없어요. 처음 사는 물건이에요.": "pat-complaints-23-ex1.mp3",
    "너무 긴장했어요. 손이 떨렸어요.": "pat-story-23-ex1.mp3",
    "어디서 볼까요? 지하철역 출구에서요.": "pat-suggest-23-ex1.mp3",
    "다시 한번 말해 주세요.": "pat-greet-29-ex1.mp3",
    "다시 한번 말해 주세요. 못 들었어요.": "pat-greet-29-ex2.mp3",
    "문 좀 열어 줄 수 있어?": "pat-request-28-ex1.mp3",
    "이것 좀 들어 줄 수 있어?": "pat-request-28-ex2.mp3",
    "이 국수는 어떤 거예요?": "pat-cafe-36-ex1.mp3",
    "오늘의 메뉴는 어떤 거예요?": "pat-cafe-36-ex2.mp3",
    "다른 사이즈 있어요?": "pat-shop-30-ex1.mp3",
    "이거 더 큰 사이즈 있어요?": "pat-shop-30-ex2.mp3",
    "길 좀 알려 주시겠어요?": "pat-directions-31-ex1.mp3",
    "죄송한데 길 좀 알려 주시겠어요?": "pat-directions-31-ex2.mp3",
    "너무 아까워요. 버리기 싫어요.": "pat-feelings-27-ex1.mp3",
    "그 돈이 너무 아까워요.": "pat-feelings-27-ex2.mp3",
    "결혼해 주세요.": "pat-love-27-ex1.mp3",
    "저랑 결혼해 주세요.": "pat-love-27-ex2.mp3",
    "약속을 잡을게요.": "pat-plans-28-ex1.mp3",
    "내일 다시 약속을 잡을게요.": "pat-plans-28-ex2.mp3",
    "마음은 고마워요.": "pat-polite-28-ex1.mp3",
    "마음은 고마운데 못 받아요.": "pat-polite-28-ex2.mp3",
    "와이파이 비밀번호를 모르겠어요.": "pat-help-35-ex1.mp3",
    "문 비밀번호를 모르겠어요.": "pat-help-35-ex2.mp3",
    "나중에 처리해도 될까요? 지금은 회의가 있어서요.": "pat-work-24-ex1.mp3",
    "부재중 전화가 왔어요. 모르는 번호네요.": "pat-phone-24-ex1.mp3",
    "이 약은 어떻게 복용해요? 식후인가요?": "pat-health-24-ex1.mp3",
    "쿠폰을 쓸게요. 이거 하나만 결제해 주세요.": "pat-money-24-ex1.mp3",
    "이 음식은 상한 것 같아요. 냄새가 이상해요.": "pat-home-24-ex1.mp3",
    "시험 준비를 해야 해요. 도서관에 갈게요.": "pat-study-24-ex1.mp3",
    "알림이 너무 많아요. 꺼 둘까요?": "pat-online-24-ex1.mp3",
    "너무 불친절했어요. 계속 짜증을 내셨어요.": "pat-complaints-24-ex1.mp3",
    "심장이 빨리 뛰었어요. 발표할 때요.": "pat-story-24-ex1.mp3",
    "몇 시쯤 만나는 게 좋아요? 두 시쯤이요.": "pat-suggest-24-ex1.mp3",
    "안녕! 오늘 좀 늦었지.": "pat-greet-31-ex1.mp3",
    "안녕! 잘 지냈어?": "pat-greet-31-ex2.mp3",
    "숙제하는 데 도움이 필요해요.": "pat-request-29-ex1.mp3",
    "이사하는 데 도움이 필요해요.": "pat-request-29-ex2.mp3",
    "아메리카노 아이스로 주문할게요.": "pat-cafe-37-ex1.mp3",
    "사장님, 주문할게요.": "pat-cafe-37-ex2.mp3",
    "그냥 구경 좀 할게요.": "pat-shop-31-ex1.mp3",
    "고마워요, 그냥 구경 좀 할게요.": "pat-shop-31-ex2.mp3",
    "지도 좀 봐 주시겠어요?": "pat-directions-32-ex1.mp3",
    "제 지도 좀 봐 주시겠어요? 길을 잃었어요.": "pat-directions-32-ex2.mp3",
    "말도 안 돼요. 그럴 리가 없어요.": "pat-feelings-28-ex1.mp3",
    "말도 안 돼요! 진짜예요?": "pat-feelings-28-ex2.mp3",
    "첫 데이트 어땠어요?": "pat-love-28-ex1.mp3",
    "어제 첫 데이트 어땠어요?": "pat-love-28-ex2.mp3",
    "약속을 미뤄도 돼요?": "pat-plans-29-ex1.mp3",
    "죄송하지만 약속을 미뤄도 돼요?": "pat-plans-29-ex2.mp3",
    "정말 죄송하지만 어렵겠어요.": "pat-polite-29-ex1.mp3",
    "요청하신 건 정말 죄송하지만 어렵겠어요.": "pat-polite-29-ex2.mp3",
    "문을 열 수 없어요.": "pat-help-36-ex1.mp3",
    "카드가 안 돼서 문을 열 수 없어요.": "pat-help-36-ex2.mp3",
    "다음 주로 넘어가도 될까요? 이번 주는 일정이 꽉 찼습니다.": "pat-work-25-ex1.mp3",
    "모르는 번호로 전화가 왔어요. 택배인가 봐요.": "pat-phone-25-ex1.mp3",
    "식전에 먹어요? 속이 쓰릴 것 같아요.": "pat-health-25-ex1.mp3",
    "이 쿠폰은 오늘까지예요. 빨리 써야 해요.": "pat-money-25-ex1.mp3",
    "냉장고에 뭐 있어요? 간단히 해 먹어요.": "pat-home-25-ex1.mp3",
    "시험을 잘 봤어요. 예상보다 점수가 높아요.": "pat-study-25-ex1.mp3",
    "알림을 꺼 두었어요. 조용히 있고 싶어요.": "pat-online-25-ex1.mp3",
    "기다리게 하셨어요. 한 시간 넘게 기다렸어요.": "pat-complaints-25-ex1.mp3",
    "깜짝 놀랐어요. 뒤에서 누가 부르길래요.": "pat-story-25-ex1.mp3",
    "두 시에 봐요. 늦지 않게 갈게요.": "pat-suggest-25-ex1.mp3",
    "좋은 아침이에요! 오늘 날씨가 맑네요.": "pat-greet-32-ex1.mp3",
    "좋은 아침이에요, 사장님.": "pat-greet-32-ex2.mp3",
    "여기 몇 시에 여는지 알려 주세요.": "pat-request-30-ex1.mp3",
    "버스가 몇 시에 오는지 알려 주세요.": "pat-request-30-ex2.mp3",
    "주문한 지 한참 됐어요. 아직 멀었어요?": "pat-cafe-38-ex1.mp3",
    "주문한 지 한참 됐는데 확인 부탁드려요.": "pat-cafe-38-ex2.mp3",
    "선물을 찾고 있어요.": "pat-shop-32-ex1.mp3",
    "사이즈가 큰 옷을 찾고 있어요.": "pat-shop-32-ex2.mp3",
    "이 주소로 가야 돼요.": "pat-directions-33-ex1.mp3",
    "여기 주소로 가야 하는데 도와주세요.": "pat-directions-33-ex2.mp3",
    "최고예요! 또 올게요.": "pat-feelings-29-ex1.mp3",
    "이 집 커피 최고예요!": "pat-feelings-29-ex2.mp3",
    "너 좋아하는 것 같아.": "pat-love-30-ex1.mp3",
    "있잖아, 너 좋아하는 것 같아.": "pat-love-30-ex2.mp3",
    "시간 변경이 가능해요?": "pat-plans-30-ex1.mp3",
    "회의 시간 변경이 가능해요?": "pat-plans-30-ex2.mp3",
    "정말 미안해요. 제가 조심하지 못했어요.": "pat-polite-31-ex1.mp3",
    "정말 미안해요, 다음에 꼭 갚을게요.": "pat-polite-31-ex2.mp3",
    "열쇠를 방에 두고 나왔어요.": "pat-help-37-ex1.mp3",
    "카드키를 방에 두고 나왔어요.": "pat-help-37-ex2.mp3",
    "돼지고기 안 들어가요?": "sv-cafe-39.mp3",
    "이 열차 맞아요?": "sv-travel-40.mp3",
    "생각보다 별로야.": "sv-drama-39.mp3",
    "손이 참 고와요.": "sv-flirting-39.mp3",
    "알겠어.": "sv-polite-39.mp3",
    "다음 비행기로 갈 수 있어요?": "sv-airport-39.mp3",
    "조식에 뭐가 나와요?": "sv-hotel-38.mp3",
    "몇 시에 문 열어요?": "sv-store-39.mp3",
    "언제 나아요?": "sv-emergency-42.mp3",
    "줄이 길어요?": "sv-nightlife-38.mp3",
    "태그 떼지 말아 주세요.": "sv-shopping-39.mp3",
    "피부 상담 받을 수 있어요?": "sv-beauty-38.mp3",
    "등기로 보내 주세요.": "sv-work-38.mp3",
    "부재중 전화가 있었어요.": "sv-phone-38.mp3",
    "사진 촬영 금지 구역이 어디예요?": "sv-sightseeing-38.mp3",
    "입원해야 해요?": "sv-hospital-38.mp3",
    "이 계좌번호로 보내 주세요.": "sv-bank-32.mp3",
    "집을 빼야 해서요.": "sv-housing-32.mp3",
    "택배를 돌려보내고 싶어요.": "sv-parcels-32.mp3",
    "위임장을 써야 해요?": "sv-cityhall-32.mp3",
    "자리가 남았어요?": "sv-gym-32.mp3",
    "기한이 지났어요.": "sv-campus-32.mp3",
    "밥을 너무 많이 먹어요.": "sv-pets-32.mp3",
    "타이어 공기압을 좀 봐 주세요.": "sv-car-32.mp3",
    "새 휴대폰을 사고 싶어요.": "sv-telecom-32.mp3",
    "김밥 가지고 왔어요.": "sv-camping-32.mp3",
    "채식 메뉴 있어요?": "sv-cafe-40.mp3",
    "이 방향 맞아요?": "sv-travel-41.mp3",
    "완전 반했어.": "sv-drama-40.mp3",
    "향수가 참 은은해요.": "sv-flirting-40.mp3",
    "잘 모르겠어요.": "sv-polite-40.mp3",
    "수하물 찾는 곳에서 기다릴게요.": "sv-airport-40.mp3",
    "체크아웃 시간 연장할 수 있어요?": "sv-hotel-39.mp3",
    "주차 돼요?": "sv-store-40.mp3",
    "상처가 났어요.": "sv-emergency-43.mp3",
    "드레스 코드 있어요?": "sv-nightlife-39.mp3",
    "면세점에서 사면 더 싸요?": "sv-shopping-40.mp3",
    "제 피부 타입이 뭐예요?": "sv-beauty-39.mp3",
    "집주인에게 연락하고 싶어요.": "sv-work-39.mp3",
    "누가 전화했어요?": "sv-phone-39.mp3",
    "근처에 볼 만한 곳 있어요?": "sv-sightseeing-39.mp3",
    "처방전은 어디서 받아요?": "sv-hospital-39.mp3",
    "한도가 얼마예요?": "sv-bank-33.mp3",
    "보증금을 돌려받지 못했어요.": "sv-housing-33.mp3",
    "반품을 신청하고 싶어요.": "sv-parcels-33.mp3",
    "대리인이 대신 오면 돼요?": "sv-cityhall-33.mp3",
    "빈자리에 앉아도 돼요?": "sv-gym-33.mp3",
    "연장할 수 있어요?": "sv-campus-33.mp3",
    "살이 많이 쪘어요.": "sv-pets-33.mp3",
    "워셔액도 채워 주세요.": "sv-car-33.mp3",
    "할부로 할 수 있어요?": "sv-telecom-33.mp3",
    "물 좀 나눠 주실 수 있어요?": "sv-camping-33.mp3",
    "포크 주세요.": "sv-cafe-41.mp3",
    "공항철도 타는 곳이 어디예요?": "sv-travel-42.mp3",
    "다음 화 예고 봤어?": "sv-drama-41.mp3",
    "오늘 스타일 너무 좋아요.": "sv-flirting-41.mp3",
    "잘 모르겠어.": "sv-polite-41.mp3",
    "제 가방이 안 보여요.": "sv-airport-41.mp3",
    "영수증 발급해 주세요.": "sv-hotel-40.mp3",
    "카트 어디 있어요?": "sv-store-41.mp3",
    "넘어졌어요.": "sv-emergency-44.mp3",
    "여기 신분증 있어요.": "sv-nightlife-40.mp3",
    "이쪽이 신상품이에요?": "sv-shopping-41.mp3",
    "건조한 피부예요.": "sv-beauty-40.mp3",
    "월세는 언제 내요?": "sv-work-40.mp3",
    "스팸 전화예요.": "sv-phone-40.mp3",
    "여기서 유명한 게 뭐예요?": "sv-sightseeing-40.mp3",
    "이 약 대신 다른 약 있어요?": "sv-hospital-40.mp3",
    "한도를 올리고 싶어요.": "sv-bank-34.mp3",
    "월세를 조금 내려 주실 수 있어요?": "sv-housing-34.mp3",
    "교환을 신청하고 싶어요.": "sv-parcels-34.mp3",
    "본인이 와야 해요?": "sv-cityhall-34.mp3",
    "처음인데 따라갈 수 있을까요?": "sv-gym-34.mp3",
    "열람실은 어디에 있어요?": "sv-campus-34.mp3",
    "너무 마르는 것 같아요.": "sv-pets-34.mp3",
    "브레이크가 이상해요.": "sv-car-34.mp3",
    "일시불로 할게요.": "sv-telecom-34.mp3",
    "등산객들이 많네요.": "sv-camping-34.mp3",
    "빨대 주세요.": "sv-cafe-42.mp3",
    "택시 예약할 수 있어요?": "sv-travel-43.mp3",
    "이거 스포야?": "sv-drama-42.mp3",
    "귀걸이 예쁘네요.": "sv-flirting-42.mp3",
    "도와주세요!": "sv-polite-42.mp3",
    "이 가방이 제 거예요.": "sv-airport-42.mp3",
    "늦게 도착할 것 같아요.": "sv-hotel-41.mp3",
    "냉동식품 어디 있어요?": "sv-store-42.mp3",
    "불이 났어요!": "sv-emergency-45.mp3",
    "저 성인이에요.": "sv-nightlife-41.mp3",
    "어떤 게 좋아요?": "sv-shopping-42.mp3",
    "지성 피부예요.": "sv-beauty-41.mp3",
    "보증금이 얼마예요?": "sv-work-41.mp3",
    "음성사서함 확인하고 싶어요.": "sv-phone-41.mp3",
    "한복 입고 가면 무료예요?": "sv-sightseeing-41.mp3",
    "같은 성분인가요?": "sv-hospital-41.mp3",
    "해외로 돈을 보내야 해요.": "sv-bank-35.mp3",
    "남은 달 세금을 내야 해요?": "sv-housing-35.mp3",
    "환불 절차가 어떻게 돼요?": "sv-parcels-35.mp3",
    "사진이 필요해요?": "sv-cityhall-35.mp3",
    "너무 무리하지 마세요.": "sv-gym-35.mp3",
    "학생증을 만들고 싶어요.": "sv-campus-35.mp3",
    "몸무게를 재 주세요.": "sv-pets-35.mp3",
    "엔진 경고등이 켜졌어요.": "sv-car-35.mp3",
    "자급제 휴대폰이 있어요?": "sv-telecom-35.mp3",
    "등산로가 미끄러워요.": "sv-camping-35.mp3",
    "얼음 적게 주세요.": "sv-cafe-43.mp3",
    "짐을 트렁크에 실어 주세요.": "sv-travel-44.mp3",
    "결말 말하지 마!": "sv-drama-43.mp3",
    "같이 시장 구경 갈래요?": "sv-flirting-43.mp3",
    "도와줘!": "sv-polite-43.mp3",
    "분실물 센터가 어디예요?": "sv-airport-43.mp3",
    "예약을 취소하고 싶어요.": "sv-hotel-42.mp3",
    "음료수 어디 있어요?": "sv-store-43.mp3",
    "소매치기를 당했어요.": "sv-emergency-46.mp3",
    "여기 몇 층이에요?": "sv-nightlife-42.mp3",
    "선물용으로 뭐가 좋아요?": "sv-shopping-43.mp3",
    "민감성 피부예요.": "sv-beauty-42.mp3",
    "택배가 왔어요?": "sv-work-45.mp3",
    "화상 통화할까요?": "sv-phone-42.mp3",
    "야경 보기 좋은 곳 있어요?": "sv-sightseeing-42.mp3",
    "약국은 몇 시까지 해요?": "sv-hospital-42.mp3",
    "해외 송금 수수료는 얼마예요?": "sv-bank-36.mp3",
    "보증금을 두 부분으로 나눌 수 있어요?": "sv-housing-36.mp3",
    "반품 택배를 보내려고요.": "sv-parcels-36.mp3",
    "이 사진 규격에 맞아요?": "sv-cityhall-36.mp3",
    "준비운동 꼭 하세요.": "sv-gym-36.mp3",
    "학생 할인이 있어요?": "sv-campus-36.mp3",
    "이 약은 어떻게 먹여요?": "sv-pets-36.mp3",
    "화면에 경고가 떴어요.": "sv-car-36.mp3",
    "가격 비교를 해 봤어요.": "sv-telecom-36.mp3",
    "암벽 구간이 있어요.": "sv-camping-36.mp3",
    "따뜻하게 데워 주세요.": "sv-cafe-44.mp3",
    "저기 카페 앞에서 세워 주세요.": "sv-travel-45.mp3",
    "진짜 시간 순삭이야.": "sv-drama-44.mp3",
    "이거 받아 주세요.": "sv-flirting-44.mp3",
    "조금 있다가 다시 올게요.": "sv-polite-44.mp3",
    "수하물 신고하러 왔어요.": "sv-airport-44.mp3",
    "예약을 변경하고 싶어요.": "sv-hotel-43.mp3",
    "화장지 어디 있어요?": "sv-store-44.mp3",
    "지갑을 잃어버렸어요.": "sv-emergency-47.mp3",
    "옥상 자리 있어요?": "sv-nightlife-43.mp3",
    "이거 많이 사 가요?": "sv-shopping-44.mp3",
    "쿠션 컬러 맞춰 주세요.": "sv-beauty-43.mp3",
    "문 앞에 놔 주세요.": "sv-work-46.mp3",
    "국제 전화 어떻게 걸어요?": "sv-phone-43.mp3",
    "일몰 시간이 몇 시예요?": "sv-sightseeing-43.mp3",
    "약 먹고 나면 졸려요?": "sv-hospital-43.mp3",
    "받는 분 계좌가 미국에 있어요.": "sv-bank-37.mp3",
    "월세는 언제 내면 돼요?": "sv-housing-37.mp3",
    "편의점에서 택배를 보내고 싶어요.": "sv-parcels-37.mp3",
    "여권을 갱신해야 해요.": "sv-cityhall-37.mp3",
    "스트레칭 좀 하세요.": "sv-gym-37.mp3",
    "학생 식당이 어디에 있어요?": "sv-campus-37.mp3",
    "하루에 몇 번 먹여요?": "sv-pets-37.mp3",
    "차에서 냄새가 나요.": "sv-car-37.mp3",
    "인터넷을 설치하고 싶어요.": "sv-telecom-37.mp3",
    "이 길은 계단이 많아요.": "sv-camping-37.mp3",
    "포장 용기 주세요.": "sv-cafe-45.mp3",
    "이쪽으로 가 주세요.": "sv-travel-46.mp3",
    "이 장면 몇 번 봤어.": "sv-drama-45.mp3",
    "커피 사 드릴게요.": "sv-flirting-45.mp3",
    "오해하지 마세요.": "sv-polite-45.mp3",
    "연결 항공편이 뭐예요?": "sv-airport-45.mp3",
    "수영장은 몇 시까지 해요?": "sv-hotel-45.mp3",
    "봉투 필요 없어요.": "sv-store-45.mp3",
    "여권을 도난당했어요.": "sv-emergency-48.mp3",
    "야외 자리 있어요?": "sv-nightlife-44.mp3",
    "여기서 바로 환급 받을 수 있어요?": "sv-shopping-45.mp3",
    "제 피부에 맞는 쿠션 찾고 싶어요.": "sv-beauty-44.mp3",
    "배달 주소를 바꾸고 싶어요.": "sv-work-47.mp3",
    "이 번호로 전화해 주세요.": "sv-phone-44.mp3",
    "전망대는 몇 층이에요?": "sv-sightseeing-44.mp3",
    "술 마셔도 돼요?": "sv-hospital-44.mp3",
    "SWIFT 코드를 아세요?": "sv-bank-38.mp3",
    "계좌로 보내면 돼요?": "sv-housing-38.mp3",
    "택배 보낼 수 있어요?": "sv-parcels-38.mp3",
    "여권 사본이 필요해요.": "sv-cityhall-38.mp3",
    "정리운동 했어요?": "sv-gym-38.mp3",
    "오늘 메뉴가 뭐예요?": "sv-campus-38.mp3",
    "한 달에 한 번 먹이는 약이에요.": "sv-pets-38.mp3",
    "에어컨이 안 시원해요.": "sv-car-38.mp3",
    "우리 집에 인터넷이 되나요?": "sv-telecom-38.mp3",
    "전망이 정말 좋아요.": "sv-camping-38.mp3",
    "주문한 게 안 나왔어요.": "sv-cafe-46.mp3",
    "왼쪽으로 가세요.": "sv-travel-47.mp3",
    "또 봐도 재밌어.": "sv-drama-46.mp3",
    "우리 동갑이에요?": "sv-flirting-46.mp3",
    "오해하지 마.": "sv-polite-46.mp3",
    "탑승권 다시 받아야 해요?": "sv-airport-46.mp3",
    "세탁 서비스 있어요?": "sv-hotel-46.mp3",
    "택배 주소를 써 주세요.": "sv-store-46.mp3",
    "대사관에 연락하고 싶어요.": "sv-emergency-49.mp3",
    "여기서 담배 피워도 돼요?": "sv-nightlife-45.mp3",
    "면세 영수증 주세요.": "sv-shopping-46.mp3",
    "이 쿠션 저한테 맞아요?": "sv-beauty-45.mp3",
    "인터넷이 느려요.": "sv-work-48.mp3",
    "전화 예약하고 싶어요.": "sv-phone-45.mp3",
    "저기가 그 유명한 곳이에요?": "sv-sightseeing-45.mp3",
    "물과 같이 먹어요?": "sv-hospital-45.mp3",
    "해외에서 송금을 받으려고요.": "sv-bank-39.mp3",
    "납부 확인서가 필요해요.": "sv-housing-39.mp3",
    "이 소포를 부산으로 보내고 싶어요.": "sv-parcels-39.mp3",
    "대사관에 가려면 어떻게 해요?": "sv-cityhall-39.mp3",
    "오늘 운동은 여기까지 할게요.": "sv-gym-39.mp3",
    "학식 먹어 봤어요?": "sv-campus-39.mp3",
    "약을 다 먹고 나면 다시 와야 해요?": "sv-pets-39.mp3",
    "히터가 안 따뜻해요.": "sv-car-39.mp3",
    "설치비가 들어요?": "sv-telecom-39.mp3",
    "정상은 바람이 세요.": "sv-camping-39.mp3",
    "이거 주문 안 했어요.": "sv-cafe-47.mp3",
    "오른쪽으로 가세요.": "sv-travel-48.mp3",
    "주인공 예쁘다!": "sv-drama-47.mp3",
    "무슨 띠예요?": "sv-flirting-47.mp3",
    "신경 쓰지 마세요.": "sv-polite-47.mp3",
    "라운지가 어디예요?": "sv-airport-47.mp3",
    "짐을 방으로 보내 주세요.": "sv-hotel-47.mp3",
    "이 주소로 보내 주세요.": "sv-store-47.mp3",
    "보험사에 연락해야 해요.": "sv-emergency-50.mp3",
    "금연이에요?": "sv-nightlife-46.mp3",
    "이거 가격이 잘못됐어요.": "sv-shopping-47.mp3",
    "립 컬러 테스트 해 봐도 돼요?": "sv-beauty-46.mp3",
    "도와주셔서 정말 감사해요.": "sv-work-49.mp3",
    "소리가 잘 안 들려요.": "sv-phone-46.mp3",
    "기념품 가게가 어디 있어요?": "sv-sightseeing-46.mp3",
    "다 먹을 때까지 먹어야 해요?": "sv-hospital-46.mp3",
    "송금이 아직 안 들어왔어요.": "sv-bank-40.mp3",
    "이사 날짜를 바꿀 수 있어요?": "sv-housing-40.mp3",
    "가장 빠른 배송으로 해 주세요.": "sv-parcels-40.mp3",
    "영사 서류를 받고 싶어요.": "sv-cityhall-40.mp3",
    "회원권이 끝났어요.": "sv-gym-40.mp3",
    "등록금 언제까지 내요?": "sv-campus-40.mp3",
    "오늘 치료비가 얼마 나와요?": "sv-pets-40.mp3",
    "차 검사 받으러 왔어요.": "sv-car-40.mp3",
    "설치 날짜를 바꿀 수 있어요?": "sv-telecom-40.mp3",
    "산 위는 추워요.": "sv-camping-40.mp3",
    "케이크 한 조각 주세요.": "sv-cafe-48.mp3",
    "쭉 가세요.": "sv-travel-49.mp3",
    "스토리가 탄탄해.": "sv-drama-48.mp3",
    "혈액형이 뭐예요?": "sv-flirting-48.mp3",
    "신경 쓰지 마.": "sv-polite-48.mp3",
    "충전할 곳 있어요?": "sv-airport-48.mp3",
    "방 번호가 뭐예요?": "sv-hotel-48.mp3",
    "언제 배달돼요?": "sv-store-48.mp3",
    "다음엔 제가 살게요.": "sv-nightlife-47.mp3",
    "이거 선물 받은 건데 교환 돼요?": "sv-shopping-48.mp3",
    "이 색 저한테 어때요?": "sv-beauty-47.mp3",
    "좋은 하루 되세요!": "sv-work-50.mp3",
    "소리가 작아요.": "sv-phone-47.mp3",
    "스탬프 투어 하려면 어디로 가요?": "sv-sightseeing-47.mp3",
    "다음 진료는 언제 와요?": "sv-hospital-47.mp3",
    "송금이 취소됐어요.": "sv-bank-41.mp3",
    "이사할 날짜가 15일이에요.": "sv-housing-41.mp3",
    "착불로 보내면 돼요?": "sv-parcels-41.mp3",
    "공증을 받고 싶어요.": "sv-cityhall-41.mp3",
    "회원권을 연장하고 싶어요.": "sv-gym-41.mp3",
    "분할 납부가 가능해요?": "sv-campus-41.mp3",
    "영수증 주시겠어요?": "sv-pets-41.mp3",
    "정기검사를 언제 받아요?": "sv-car-41.mp3",
    "기사님이 언제 오세요?": "sv-telecom-41.mp3",
    "캠핑장을 예약하고 싶어요.": "sv-camping-41.mp3",
    "녹차 한 잔 주세요.": "sv-cafe-49.mp3",
    "여기서부터 걸어요.": "sv-travel-50.mp3",
    "이 드라마 언제 끝나?": "sv-drama-49.mp3",
    "오늘 만나서 정말 좋았어요.": "sv-flirting-49.mp3",
    "다시 연락드릴게요.": "sv-polite-49.mp3",
    "물 한 병 사고 싶어요.": "sv-airport-49.mp3",
    "다음에 또 오고 싶어요.": "sv-hotel-49.mp3",
    "배달비 얼마예요?": "sv-store-49.mp3",
    "오늘 정말 재밌었어요!": "sv-nightlife-48.mp3",
    "여기서 계산할게요.": "sv-shopping-49.mp3",
    "메이크업 해 주세요.": "sv-beauty-48.mp3",
    "지금 전화 끊을게요.": "sv-phone-48.mp3",
    "사진 원본 보내 주실 수 있어요?": "sv-sightseeing-48.mp3",
    "많이 좋아졌어요.": "sv-hospital-48.mp3",
    "잘못 보냈어요.": "sv-bank-42.mp3",
    "이삿짐을 올릴 수 있어요?": "sv-housing-42.mp3",
    "선불로 보내 주세요.": "sv-parcels-42.mp3",
    "번역 공증이 필요해요.": "sv-cityhall-42.mp3",
    "회원권을 정지할 수 있어요?": "sv-gym-42.mp3",
    "장학금을 신청하고 싶어요.": "sv-campus-42.mp3",
    "펫보험에 들어 있어요.": "sv-pets-42.mp3",
    "보험 갱신해야 해요.": "sv-car-42.mp3",
    "집 인터넷이 너무 느려요.": "sv-telecom-42.mp3",
    "예약이 다 찼어요.": "sv-camping-42.mp3",
    "생수 한 병 주세요.": "sv-cafe-50.mp3",
    "다음 주가 기다려져.": "sv-drama-50.mp3",
    "오늘 데이트 재밌었어요.": "sv-flirting-50.mp3",
    "나중에 다시 얘기해요.": "sv-polite-50.mp3",
    "비행 시간이 얼마나 돼요?": "sv-airport-50.mp3",
    "정말 편하게 잘 쉬었어요.": "sv-hotel-50.mp3",
    "이거 선물 포장 돼요?": "sv-store-50.mp3",
    "조심히 가세요, 재밌었어요!": "sv-nightlife-49.mp3",
    "좋은 쇼핑 되세요!": "sv-shopping-50.mp3",
    "오늘 머리 예쁘게 해 주세요.": "sv-beauty-49.mp3",
    "나중에 다시 전화할게요.": "sv-phone-49.mp3",
    "사진 찍어 드릴게요?": "sv-sightseeing-49.mp3",
    "약국이 병원 안에 있어요?": "sv-hospital-49.mp3",
    "환전하러 왔어요.": "sv-bank-43.mp3",
    "엘리베이터를 예약해야 해요?": "sv-housing-43.mp3",
    "여기서 보내면 배송비가 얼마 나와요?": "sv-parcels-43.mp3",
    "아포스티유를 받고 싶어요.": "sv-cityhall-43.mp3",
    "환불 받을 수 있어요?": "sv-gym-43.mp3",
    "장학금 결과가 나왔어요?": "sv-campus-43.mp3",
    "진단서를 받을 수 있어요?": "sv-pets-43.mp3",
    "차 사고가 났어요.": "sv-car-43.mp3",
    "집 와이파이가 안 잡혀요.": "sv-telecom-43.mp3",
    "사이트 번호가 뭐예요?": "sv-camping-43.mp3",
    "우리 다음에 또 봐요!": "sv-nightlife-50.mp3",
    "다음에 또 예약할게요.": "sv-beauty-50.mp3",
    "지금 전화드려도 돼요?": "sv-phone-50.mp3",
    "여기 진짜 예쁘네요.": "sv-sightseeing-50.mp3",
    "건강검진 받고 싶어요.": "sv-hospital-50.mp3",
    "환율이 몇 시에 바뀌어요?": "sv-bank-44.mp3",
    "사다리차를 써야 해요?": "sv-housing-44.mp3",
    "이 정도 크기면 얼마예요?": "sv-parcels-44.mp3",
    "건강보험에 가입해야 해요?": "sv-cityhall-44.mp3",
    "양도가 되나요?": "sv-gym-44.mp3",
    "휴학 신청을 하려고요.": "sv-campus-44.mp3",
    "한밤중에 아파요.": "sv-pets-44.mp3",
    "다른 차와 부딪혔어요.": "sv-car-44.mp3",
    "공유기를 다시 시작해 보세요.": "sv-telecom-44.mp3",
    "데크 사이트로 예약했어요.": "sv-camping-44.mp3",
    "달러를 원화로 바꿔 주세요.": "sv-bank-45.mp3",
    "포장이사랑 반포장이사 차이가 뭐예요?": "sv-housing-45.mp3",
    "반값택배로 보낼 수 있어요?": "sv-parcels-45.mp3",
    "건강보험료가 얼마예요?": "sv-cityhall-45.mp3",
    "여기서 샤워해도 돼요?": "sv-gym-45.mp3",
    "복학 신청은 어떻게 해요?": "sv-campus-45.mp3",
    "야간 동물병원이 어디에 있어요?": "sv-pets-45.mp3",
    "접촉사고 났어요.": "sv-car-45.mp3",
    "비밀번호가 뭐예요?": "sv-telecom-45.mp3",
    "전기가 되는 사이트예요?": "sv-camping-45.mp3",
    "원화를 달러로 바꾸고 싶어요.": "sv-bank-46.mp3",
    "이삿짐이 많은데 견적을 줄 수 있어요?": "sv-housing-46.mp3",
    "반값택배가 뭐예요?": "sv-parcels-46.mp3",
    "국민연금에 가입돼 있어요?": "sv-cityhall-46.mp3",
    "드라이어를 쓸 수 있어요?": "sv-gym-46.mp3",
    "졸업 요건을 확인하고 싶어요.": "sv-campus-46.mp3",
    "입원해야 하나요?": "sv-pets-46.mp3",
    "신고해야 하나요?": "sv-car-46.mp3",
    "TV도 같이 가입할 수 있어요?": "sv-telecom-46.mp3",
    "텐트를 어디에 치면 돼요?": "sv-camping-46.mp3",
    "잔돈 없이 주세요.": "sv-bank-47.mp3",
    "이삿짐이 파손됐어요.": "sv-housing-47.mp3",
    "받는 사람 전화번호를 적어야 해요.": "sv-parcels-47.mp3",
    "세금을 내야 해요?": "sv-cityhall-47.mp3",
    "물을 좀 주세요.": "sv-gym-47.mp3",
    "전공 변경을 고민하고 있어요.": "sv-campus-47.mp3",
    "면회할 수 있어요?": "sv-pets-47.mp3",
    "보험사에 연락해 주세요.": "sv-car-47.mp3",
    "인터넷 약정이 끝나면 돼요?": "sv-telecom-47.mp3",
    "여기 텐트 쳐도 돼요?": "sv-camping-47.mp3",
    "환율 우대가 되나요?": "sv-bank-48.mp3",
    "방수리 요청을 넣고 싶어요.": "sv-housing-48.mp3",
    "보내는 사람 이름을 써 주세요.": "sv-parcels-48.mp3",
    "주민세를 납부하고 싶어요.": "sv-cityhall-48.mp3",
    "음료가 자판기에 있어요?": "sv-gym-48.mp3",
    "부전공을 들을 수 있어요?": "sv-campus-48.mp3",
    "퇴원할 수 있어요?": "sv-pets-48.mp3",
    "견인차를 불러 주세요.": "sv-car-48.mp3",
    "이사 가면 인터넷을 옮길 수 있어요?": "sv-telecom-48.mp3",
    "텐트 치는 걸 도와주실 수 있어요?": "sv-camping-48.mp3",
    "환전 영수증 주세요.": "sv-bank-49.mp3",
    "주방에서 물이 새고 있어요.": "sv-housing-49.mp3",
    "영수증을 주세요.": "sv-parcels-49.mp3",
    "세금 영수증을 받고 싶어요.": "sv-cityhall-49.mp3",
    "체중계는 어디에 있어요?": "sv-gym-49.mp3",
    "교환학생 프로그램이 있어요?": "sv-campus-49.mp3",
    "간호가 필요해요.": "sv-pets-49.mp3",
    "긴급출동을 요청하고 싶어요.": "sv-car-49.mp3",
    "이전 설치 신청하고 싶어요.": "sv-telecom-49.mp3",
    "말뚝을 박아야 해요?": "sv-camping-49.mp3",
    "해외 결제가 되는 카드예요?": "sv-bank-50.mp3",
    "위층에서 누수된 것 같아요.": "sv-housing-50.mp3",
    "운송장에 번호가 있네요.": "sv-parcels-50.mp3",
    "지방세 납부 확인서가 필요해요.": "sv-cityhall-50.mp3",
    "키나 몸무게를 재고 싶어요.": "sv-gym-50.mp3",
    "인턴십 정보가 있어요?": "sv-campus-50.mp3",
    "목욕은 언제부터 돼요?": "sv-pets-50.mp3",
    "블랙박스 있어요?": "sv-car-50.mp3",
    "해지하면 위약금이 있어요?": "sv-telecom-50.mp3",
    "비가 와서 텐트에 물이 들어와요.": "sv-camping-50.mp3",
    "해외 결제 한도가 있어요?": "sv-bank-51.mp3",
    "화장실 변기가 안 내려가요.": "sv-housing-51.mp3",
    "도착 예정일이 언제예요?": "sv-parcels-51.mp3",
    "정부24에서 뽑을 수 있어요?": "sv-cityhall-51.mp3",
    "인바디 잴 수 있어요?": "sv-gym-51.mp3",
    "취업 상담을 받고 싶어요.": "sv-campus-51.mp3",
    "산책은 언제부터 돼요?": "sv-pets-51.mp3",
    "블랙박스 영상을 받을 수 있어요?": "sv-car-51.mp3",
    "해지 신청을 하고 싶어요.": "sv-telecom-51.mp3",
    "타프를 걸어 주세요.": "sv-camping-51.mp3",
    "해외에서 카드가 안 됐어요.": "sv-bank-52.mp3",
    "싱크대가 막혔어요.": "sv-housing-52.mp3",
    "배송 상태를 확인해 주시겠어요?": "sv-parcels-52.mp3",
    "어디서 신청해요?": "sv-cityhall-52.mp3",
    "뭐가 목적이에요?": "sv-gym-52.mp3",
    "이력서를 봐 주실 수 있어요?": "sv-campus-52.mp3",
    "발톱 좀 깎아 주세요.": "sv-pets-52.mp3",
    "운전면허증을 보여 주세요.": "sv-car-52.mp3",
    "공유기를 반납해야 해요?": "sv-telecom-52.mp3",
    "모기 퇴치제 있어요?": "sv-camping-52.mp3",
    "카드를 분실했어요.": "sv-bank-53.mp3",
    "보일러가 안 돼요.": "sv-housing-53.mp3",
    "사진 한 장 첨부해도 돼요?": "sv-parcels-53.mp3",
    "이 일은 어느 부서에서 해요?": "sv-cityhall-53.mp3",
    "근력을 키우고 싶어요.": "sv-gym-53.mp3",
    "동아리에 들어가고 싶어요.": "sv-campus-53.mp3",
    "귀 청소도 해 주세요.": "sv-pets-53.mp3",
    "국제운전면허증이 있어요.": "sv-car-53.mp3",
    "로밍을 켜야 해요?": "sv-telecom-53.mp3",
    "모기가 많아요.": "sv-camping-53.mp3",
    "카드를 정지해 주세요.": "sv-bank-54.mp3",
    "난방이 안 나와요.": "sv-housing-54.mp3",
    "영수증 사진을 찍어 둘게요.": "sv-parcels-54.mp3",
    "담당자가 언제 있어요?": "sv-cityhall-54.mp3",
    "근육을 늘리고 싶어요.": "sv-gym-54.mp3",
    "동아리 모집은 언제예요?": "sv-campus-54.mp3",
    "미용은 얼마예요?": "sv-pets-54.mp3",
    "한국 면허로 바꾸고 싶어요.": "sv-car-54.mp3",
    "로밍 요금이 얼마예요?": "sv-telecom-54.mp3",
    "벌레가 들어왔어요.": "sv-camping-54.mp3",
    "카드를 다시 받고 싶어요.": "sv-bank-55.mp3",
    "에어컨에서 물이 새요.": "sv-housing-55.mp3",
    "주문 취소하고 싶어요.": "sv-parcels-55.mp3",
    "점심시간에는 문을 닫아요?": "sv-cityhall-55.mp3",
    "살을 빼고 싶어요.": "sv-gym-55.mp3",
    "동아리 가입할 수 있어요?": "sv-campus-55.mp3",
    "목욕은 얼마예요?": "sv-pets-55.mp3",
    "운전면허 시험이 어려워요?": "sv-car-55.mp3",
    "해외에서 안 터져요.": "sv-telecom-55.mp3",
    "밤에 추워요.": "sv-camping-55.mp3",
    "비밀번호를 바꾸고 싶어요.": "sv-bank-56.mp3",
    "전구를 갈아야 할 것 같아요.": "sv-housing-56.mp3",
    "아직 배송 준비 중이에요.": "sv-parcels-56.mp3",
    "토요일에도 열어요?": "sv-cityhall-56.mp3",
    "체력이 부족해요.": "sv-gym-56.mp3",
    "축제 때 공연해요?": "sv-campus-56.mp3",
    "예약이 필요해요?": "sv-pets-56.mp3",
    "속도가 너무 빨라요.": "sv-car-56.mp3",
    "eSIM을 쓸 수 있어요?": "sv-telecom-56.mp3",
    "침낭을 가져왔어요?": "sv-camping-56.mp3",
    "카드가 안 먹혀요.": "sv-bank-57.mp3",
    "도어락 배터리가 다 됐어요.": "sv-housing-57.mp3",
    "이미 출고됐어요.": "sv-parcels-57.mp3",
    "가족관계증명서가 필요해요.": "sv-cityhall-57.mp3",
    "요통이 있어요.": "sv-gym-57.mp3",
    "MT 가 봤어요?": "sv-campus-57.mp3",
    "오늘 미용 가능해요?": "sv-pets-57.mp3",
    "조금 천천히 가 주세요.": "sv-car-57.mp3",
    "유심이 두 개예요.": "sv-telecom-57.mp3",
    "불을 피워도 돼요?": "sv-camping-57.mp3",
    "ATM이 어디에 있어요?": "sv-bank-58.mp3",
    "도어락이 안 열려요.": "sv-housing-58.mp3",
    "배달을 거절할 수 있어요?": "sv-parcels-58.mp3",
    "혼인신고를 하고 싶어요.": "sv-cityhall-58.mp3",
    "무릎이 좋지 않아요.": "sv-gym-58.mp3",
    "MT는 어디로 가요?": "sv-campus-58.mp3",
    "강아지가 미용을 무서워해요.": "sv-pets-58.mp3",
    "여기에 세워 주세요.": "sv-car-58.mp3",
    "데이터를 충전하고 싶어요.": "sv-telecom-58.mp3",
    "바비큐 그릴이 있어요?": "sv-camping-58.mp3",
    "ATM을 사용할 수 있어요?": "sv-bank-59.mp3",
    "열쇠를 두고 나왔어요.": "sv-housing-59.mp3",
    "반송해 주세요.": "sv-parcels-59.mp3",
    "출생신고를 해야 해요.": "sv-cityhall-59.mp3",
    "어깨가 아파요.": "sv-gym-59.mp3",
    "수강평 썼어요?": "sv-campus-59.mp3",
    "이 강아지는 물어요.": "sv-pets-59.mp3",
    "저 앞에서 세워 주세요.": "sv-car-59.mp3",
    "잔여 데이터가 얼마예요?": "sv-telecom-59.mp3",
    "숯은 어디서 사요?": "sv-camping-59.mp3",
    "ATM에 카드가 먹혔어요.": "sv-bank-60.mp3",
    "초인종이 고장 났어요.": "sv-housing-60.mp3",
    "배송 기사님께 여쭤봐 주세요.": "sv-parcels-60.mp3",
    "주민등록증을 만들고 싶어요.": "sv-cityhall-60.mp3",
    "허리가 뻐근해요.": "sv-gym-60.mp3",
    "성적이 나왔어요?": "sv-campus-60.mp3",
    "입마개를 해야 해요?": "sv-pets-60.mp3",
    "주유 카드 있어요?": "sv-car-60.mp3",
    "데이터를 아끼고 싶어요.": "sv-telecom-60.mp3",
    "고기를 구워 먹을까요?": "sv-camping-60.mp3",
    "현금을 찾고 싶어요.": "sv-bank-61.mp3",
    "와이파이가 자꾸 끊겨요.": "sv-housing-61.mp3",
    "배송 기사님이 아직 안 오셨어요.": "sv-parcels-61.mp3",
    "잃어버린 물건을 신고하고 싶어요.": "sv-cityhall-61.mp3",
    "오늘 컨디션이 안 좋아요.": "sv-gym-61.mp3",
    "성적이 생각보다 낮아요.": "sv-campus-61.mp3",
    "목줄을 꼭 해야 해요?": "sv-pets-61.mp3",
    "하이패스 단말기 달았어요?": "sv-car-61.mp3",
    "데이터 무제한이에요?": "sv-telecom-61.mp3",
    "불을 끄는 게 좋아요.": "sv-camping-61.mp3",
    "잔액 조회를 해 주세요.": "sv-bank-62.mp3",
    "수도가 나오지 않아요.": "sv-housing-62.mp3",
    "오후 두 시쯤 온대요.": "sv-parcels-62.mp3",
    "경찰서가 어디에 있어요?": "sv-cityhall-62.mp3",
    "어제 운동해서 아파요.": "sv-gym-62.mp3",
    "성적 정정을 요청할 수 있어요?": "sv-campus-62.mp3",
    "산책할 때 배변봉투를 챙겨요.": "sv-pets-62.mp3",
    "하이패스 카드를 충전하고 싶어요.": "sv-car-62.mp3",
    "요금제를 바꿀 수 있어요?": "sv-telecom-62.mp3",
    "오늘 기분 어때요? 좀 피곤해 보여요.": "pat-greet-33-ex1.mp3",
    "오늘 기분 어때요? 공원에 갈까요?": "pat-greet-33-ex2.mp3",
    "이거 좀 들어 줄 수 있을까요?": "pat-request-31-ex1.mp3",
    "주말에 시간 내 주실 수 있을까요?": "pat-request-31-ex2.mp3",
    "아직 안 나왔어요.": "pat-cafe-39-ex1.mp3",
    "주문한 음료가 아직 안 나왔어요.": "pat-cafe-39-ex2.mp3",
    "이 바지에 어울리는 거 있어요?": "pat-shop-33-ex1.mp3",
    "친구 선물에 어울리는 거 있어요?": "pat-shop-33-ex2.mp3",
    "여기가 어디예요?": "pat-directions-34-ex1.mp3",
    "지하철에서 내렸는데 여기가 어디예요?": "pat-directions-34-ex2.mp3",
    "최애가 누구예요?": "pat-feelings-30-ex1.mp3",
    "최애가 누구예요? 저는 지민이 최애예요.": "pat-feelings-30-ex2.mp3",
    "나랑 데이트할래요?": "pat-love-31-ex1.mp3",
    "주말에 나랑 데이트할래요?": "pat-love-31-ex2.mp3",
    "몇 시에 만날까요?": "pat-plans-31-ex1.mp3",
    "내일 몇 시에 만날까요?": "pat-plans-31-ex2.mp3",
    "정말 미안합니다.": "pat-polite-32-ex1.mp3",
    "폐 끼쳐서 미안합니다.": "pat-polite-32-ex2.mp3",
    "방 카드키를 잃어버렸어요.": "pat-help-38-ex1.mp3",
    "죄송해요, 방 카드키를 잃어버렸어요.": "pat-help-38-ex2.mp3",
    "회의 시간을 바꿀 수 있어요? 갑자기 일정이 생겼어요.": "pat-work-26-ex1.mp3",
    "전화 잘못 걸었어요. 죄송합니다.": "pat-phone-26-ex1.mp3",
    "밥 먹고 나서 먹어요? 30분 후에 먹으면 되나요?": "pat-health-26-ex1.mp3",
    "영수증 필요하세요? 아니요, 괜찮아요.": "pat-money-26-ex1.mp3",
    "오늘 저녁 메뉴 뭐가 좋을까요? 집에서 해 먹을까요?": "pat-home-26-ex1.mp3",
    "시험을 망쳤어요. 문제가 너무 어려웠어요.": "pat-study-26-ex1.mp3",
    "팔로우해 주세요. 새 영상 앞으로 자주 올릴게요.": "pat-online-26-ex1.mp3",
    "예약과 달라요. 방 크기가 다릅니다.": "pat-complaints-26-ex1.mp3",
    "결국 해냈어요. 포기하지 않은 게 다행이에요.": "pat-story-26-ex1.mp3",
    "만나는 곳을 정해요. 역 앞이 좋겠어요.": "pat-suggest-26-ex1.mp3",
    "성함이 어떻게 되세요? 예약 확인해 드릴게요.": "pat-greet-34-ex1.mp3",
    "성함이 어떻게 되세요? 잠시만 기다려 주세요.": "pat-greet-34-ex2.mp3",
    "창문 좀 닫아 주면 안 될까요?": "pat-request-32-ex1.mp3",
    "사진 한 장 찍어 주면 안 될까요?": "pat-request-32-ex2.mp3",
    "오늘의 메뉴 뭐예요?": "pat-cafe-40-ex1.mp3",
    "오늘의 메뉴 뭐예요? 추천해 주세요.": "pat-cafe-40-ex2.mp3",
    "운동화를 사러 왔어요.": "pat-shop-34-ex1.mp3",
    "노트북을 사러 왔어요.": "pat-shop-34-ex2.mp3",
    "몇 번 버스를 타야 돼요?": "pat-directions-35-ex1.mp3",
    "강남역까지 몇 번 버스를 타야 돼요?": "pat-directions-35-ex2.mp3",
    "어머! 이거 정말 귀여워요!": "pat-feelings-31-ex1.mp3",
    "어머! 깜짝이야!": "pat-feelings-31-ex2.mp3",
    "우리 오늘 만날까요?": "pat-love-32-ex1.mp3",
    "퇴근하고 우리 오늘 만날까요?": "pat-love-32-ex2.mp3",
    "어디에서 만날까요?": "pat-plans-32-ex1.mp3",
    "강남역에서 만날까요?": "pat-plans-32-ex2.mp3",
    "죄송해요, 제가 늦었어요.": "pat-polite-33-ex1.mp3",
    "죄송해요, 잘못 알려 드렸어요.": "pat-polite-33-ex2.mp3",
    "체크아웃 시간이 몇 시예요?": "pat-help-39-ex1.mp3",
    "체크아웃 시간이 몇 시예요? 늦게까지 있을 수 있어요?": "pat-help-39-ex2.mp3",
    "회의실을 예약했어요. 3층 대회의실입니다.": "pat-work-27-ex1.mp3",
    "잘못 걸려 온 전화예요. 여기는 그분 집이 아니에요.": "pat-phone-27-ex1.mp3",
    "물약은 얼마나 먹여요? 한 컵이요?": "pat-health-27-ex1.mp3",
    "현금영수증 해 드릴까요? 휴대폰 번호로 해 주세요.": "pat-money-27-ex1.mp3",
    "제가 요리할게요. 간단히 김치볶음밥으로요.": "pat-home-27-ex1.mp3",
    "점수가 생각보다 낮아요. 다시 도전할게요.": "pat-study-27-ex1.mp3",
    "팔로우할게요. 소식 자주 받고 싶어요.": "pat-online-27-ex1.mp3",
    "사진과 달라요. 색이 완전히 다릅니다.": "pat-complaints-27-ex1.mp3",
    "그래서 그냥 포기했어요. 다시 시도해 볼까 해요.": "pat-story-27-ex1.mp3",
    "역 앞에서 만나요. 2번 출구요.": "pat-suggest-27-ex1.mp3",
    "이름이 어떻게 되세요? 제가 도와드릴게요.": "pat-greet-35-ex1.mp3",
    "이름이 어떻게 되세요? 저는 안내 담당이에요.": "pat-greet-35-ex2.mp3",
    "문 좀 열어 주면 고맙겠어요.": "pat-request-33-ex1.mp3",
    "내일까지 보내 주면 고맙겠어요.": "pat-request-33-ex2.mp3",
    "소스 더 주세요.": "pat-cafe-41-ex1.mp3",
    "떡볶이 국물 소스 더 주세요.": "pat-cafe-41-ex2.mp3",
    "이 가방을 사고 싶어요.": "pat-shop-35-ex1.mp3",
    "부모님께 드릴 선물을 사고 싶어요.": "pat-shop-35-ex2.mp3",
    "이 버스는 어디로 가요?": "pat-directions-36-ex1.mp3",
    "이 버스는 어디로 가요? 역에 가요?": "pat-directions-36-ex2.mp3",
    "세상에! 이게 얼마예요?": "pat-feelings-32-ex1.mp3",
    "세상에, 정말 믿기지 않아요.": "pat-feelings-32-ex2.mp3",
    "주말에 어디 가고 싶어요?": "pat-love-33-ex1.mp3",
    "오늘 저녁에 어디 가고 싶어요?": "pat-love-33-ex2.mp3",
    "오늘 우리 몇 시까지 해요?": "pat-plans-33-ex1.mp3",
    "회의는 몇 시까지 해요?": "pat-plans-33-ex2.mp3",
    "연락이 늦어서 미안해요.": "pat-polite-34-ex1.mp3",
    "바빠서 연락이 늦어서 미안해요.": "pat-polite-34-ex2.mp3",
    "짐 좀 맡길 수 있어요?": "pat-help-40-ex1.mp3",
    "체크아웃 후에 짐 좀 맡길 수 있어요?": "pat-help-40-ex2.mp3",
    "화상 회의로 진행할게요. 링크를 보내 드릴게요.": "pat-work-28-ex1.mp3",
    "스팸 전화가 많아요. 번호를 차단했어요.": "pat-phone-28-ex1.mp3",
    "하루에 몇 번 복용해요? 세 번이요?": "pat-health-28-ex1.mp3",
    "현금영수증 좀 해 주세요. 휴대폰 번호로 해 주세요.": "pat-money-28-ex1.mp3",
    "밥상 좀 차려 줄래? 숟가락도 놓아 줘.": "pat-home-28-ex1.mp3",
    "합격했어요! 정말 기뻐요.": "pat-study-28-ex1.mp3",
    "구독과 좋아요 부탁드려요. 도움이 됐다면 눌러 주세요.": "pat-online-28-ex1.mp3",
    "설명과 달라요. 소재가 다르네요.": "pat-complaints-28-ex1.mp3",
    "다음에 다시 도전해 보려고요. 이번엔 준비할게요.": "pat-story-28-ex1.mp3",
    "도착하면 연락해요. 제가 먼저 갈게요.": "pat-suggest-28-ex1.mp3",
    "저는 중국에서 왔어요. 여행으로 왔어요.": "pat-greet-36-ex1.mp3",
    "저는 중국에서 왔어요. 일하러 왔어요.": "pat-greet-36-ex2.mp3",
    "제발 도와 주세요, 부탁이에요.": "pat-request-34-ex1.mp3",
    "한 번만 더 생각해 주세요, 부탁이에요.": "pat-request-34-ex2.mp3",
    "반찬 좀 더 주세요.": "pat-cafe-42-ex1.mp3",
    "김치 반찬 좀 더 주세요.": "pat-cafe-42-ex2.mp3",
    "이거 선물이에요. 예쁘게 포장해 주세요.": "pat-shop-36-ex1.mp3",
    "이거 선물이니까 봉투에 넣어 주세요.": "pat-shop-36-ex2.mp3",
    "배차 간격이 얼마나 돼요?": "pat-directions-38-ex1.mp3",
    "이 버스 배차 간격이 얼마나 돼요?": "pat-directions-38-ex2.mp3",
    "깜짝이야! 조용히 들어오세요.": "pat-feelings-33-ex1.mp3",
    "깜짝이야! 뒤에 있는 줄 몰랐어요.": "pat-feelings-33-ex2.mp3",
    "오늘 뭐 먹고 싶어요?": "pat-love-34-ex1.mp3",
    "저녁에 뭐 먹고 싶어요?": "pat-love-34-ex2.mp3",
    "지금 출발해도 돼요?": "pat-plans-34-ex1.mp3",
    "지금 출발해도 돼요? 늦었나요?": "pat-plans-34-ex2.mp3",
    "늦어서 미안합니다.": "pat-polite-35-ex1.mp3",
    "회의에 늦어서 미안합니다.": "pat-polite-35-ex2.mp3",
    "택시를 불러 주시겠어요?": "pat-help-41-ex1.mp3",
    "공항 가는 택시를 불러 주시겠어요?": "pat-help-41-ex2.mp3",
    "화면을 공유하겠습니다. 잘 보이시나요?": "pat-work-29-ex1.mp3",
    "전화를 끊어 주세요. 다른 전화가 와서요.": "pat-phone-29-ex1.mp3",
    "며칠 동안 먹어야 해요? 다섯 일이요?": "pat-health-29-ex1.mp3",
    "가격을 좀 알려 주세요. 비슷한 게 얼마예요?": "pat-money-29-ex1.mp3",
    "설거지는 내가 할게. 너는 걸레질 좀 해.": "pat-home-29-ex1.mp3",
    "다음 시험도 잘 봐야 해요. 방심하면 안 돼요.": "pat-study-29-ex1.mp3",
    "채널을 구독했어요. 새 영상 기대돼요.": "pat-online-29-ex1.mp3",
    "약속한 것과 달라요. 아침 포함이라더니요.": "pat-complaints-29-ex1.mp3",
    "그렇게 됐어요. 결국 아무 일도 없었어요.": "pat-story-29-ex1.mp3",
    "조금 늦어질 것 같아요. 5분만 기다려 주세요.": "pat-suggest-29-ex1.mp3",
    "제 고향은 부산이에요. 바다가 정말 예뻐요.": "pat-greet-37-ex1.mp3",
    "제 고향은 부산이에요. 지금은 서울에 살아요.": "pat-greet-37-ex2.mp3",
    "하나만 부탁할게요. 괜찮을까요?": "pat-request-35-ex1.mp3",
    "정말 하나만 부탁할게요.": "pat-request-35-ex2.mp3",
    "빨대 좀 주세요.": "pat-cafe-44-ex1.mp3",
    "빨대 두 개 주세요.": "pat-cafe-44-ex2.mp3",
    "선물 포장돼요?": "pat-shop-37-ex1.mp3",
    "선물 포장돼요? 얼마예요?": "pat-shop-37-ex2.mp3",
    "이 역에서 갈아타요?": "pat-directions-39-ex1.mp3",
    "시청역에서 갈아타요?": "pat-directions-39-ex2.mp3",
    "정말 놀랐어요.": "pat-feelings-34-ex1.mp3",
    "그 소식을 듣고 많이 놀랐어요.": "pat-feelings-34-ex2.mp3",
    "손잡아도 돼요?": "pat-love-35-ex1.mp3",
    "추우니까 손잡아도 돼요?": "pat-love-35-ex2.mp3",
    "곧 도착해요. 조금만 기다려 주세요.": "pat-plans-35-ex1.mp3",
    "지금 출발했어요. 곧 도착해요.": "pat-plans-35-ex2.mp3",
    "제가 실수했어요. 다시 해 볼게요.": "pat-polite-36-ex1.mp3",
    "확인하지 않은 게 제가 실수했어요.": "pat-polite-36-ex2.mp3",
    "발목을 삐었어요.": "pat-help-42-ex1.mp3",
    "계단에서 넘어져서 발목을 삐었어요.": "pat-help-42-ex2.mp3",
    "소리가 안 들려요. 마이크를 확인해 주시겠어요?": "pat-work-30-ex1.mp3",
    "통화가 끊겼어요. 다시 걸어 주실래요?": "pat-phone-30-ex1.mp3",
    "같이 먹어도 되는 약이에요? 매일 먹는 약이 있어요.": "pat-health-30-ex1.mp3",
    "비싼 거 말고 중간 걸로 주세요. 5만 원대면 돼요.": "pat-money-30-ex1.mp3",
    "국이 짜요. 물 좀 넣을까요?": "pat-home-30-ex1.mp3",
    "어떻게 공부해요? 비결이 궁금해요.": "pat-study-30-ex1.mp3",
    "링크를 눌러 주세요. 상품 정보가 있어요.": "pat-online-30-ex1.mp3",
    "약속을 어겼어요. 전날 취소한다고 하셨잖아요.": "pat-complaints-30-ex1.mp3",
    "그게 다예요. 별거 아니죠?": "pat-story-30-ex1.mp3",
    "제가 먼저 가 있을게요. 도착하면 연락하세요.": "pat-suggest-30-ex1.mp3",
    "저는 대학생이에요. 한국어를 전공해요.": "pat-greet-38-ex1.mp3",
    "저는 대학생이에요. 아르바이트도 하고 있어요.": "pat-greet-38-ex2.mp3",
    "부탁 좀 들어줄 수 있어요?": "pat-request-36-ex1.mp3",
    "미안한데 부탁 좀 들어줄 수 있어요?": "pat-request-36-ex2.mp3",
    "고수 빼 주세요.": "pat-cafe-45-ex1.mp3",
    "고수랑 양파 빼 주세요.": "pat-cafe-45-ex2.mp3",
    "쇼핑백 하나 주세요.": "pat-shop-38-ex1.mp3",
    "쇼핑백 두 개 주세요.": "pat-shop-38-ex2.mp3",
    "타는 곳이 어디예요?": "pat-directions-40-ex1.mp3",
    "표를 샀는데 타는 곳이 어디예요?": "pat-directions-40-ex2.mp3",
    "오늘 여행 가서 너무 신나요.": "pat-feelings-35-ex1.mp3",
    "노래 들으니까 신나요.": "pat-feelings-35-ex2.mp3",
    "이번 주말에 같이 영화 보러 갈래요?": "pat-love-37-ex1.mp3",
    "같이 영화 보러 갈래요? 재미있는 거 있어요.": "pat-love-37-ex2.mp3",
    "미안해요, 조금 늦을 것 같아요.": "pat-plans-36-ex1.mp3",
    "길이 막혀서 조금 늦을 것 같아요.": "pat-plans-36-ex2.mp3",
    "다시 한번 확인해 주세요.": "pat-polite-37-ex1.mp3",
    "이 부분 다시 한번 확인해 주세요.": "pat-polite-37-ex2.mp3",
    "팔이 부러진 것 같아요.": "pat-help-43-ex1.mp3",
    "넘어져서 팔이 부러진 것 같아요.": "pat-help-43-ex2.mp3",
    "연결이 끊겼어요. 다시 들어와 주세요.": "pat-work-31-ex1.mp3",
    "소리가 자꾸 끊겨요. 조용한 곳으로 옮겨 볼게요.": "pat-phone-31-ex1.mp3",
    "부작용이 있을 수 있어요? 졸릴 수 있다고요?": "pat-health-31-ex1.mp3",
    "가성비가 좋아요. 재구매할게요.": "pat-money-31-ex1.mp3",
    "간이 딱 맞아요. 맛있어요.": "pat-home-31-ex1.mp3",
    "이렇게 공부하는 게 좋아요. 소리 내어 읽어 보세요.": "pat-study-31-ex1.mp3",
    "링크를 공유해 주세요. 친구에게도 알려 주세요.": "pat-online-31-ex1.mp3",
    "다시 연락이 없었어요. 일주일을 기다렸어요.": "pat-complaints-31-ex1.mp3",
    "이야기가 좀 길어졌네요. 요점은 그게 아니에요.": "pat-story-31-ex1.mp3",
    "뭐 입고 갈까요? 편하게 입어도 돼요?": "pat-suggest-31-ex1.mp3",
    "저는 회사원이에요. 매일 아침 여덟 시에 출근해요.": "pat-greet-39-ex1.mp3",
    "저는 회사원이에요. 무역 회사에서 일해요.": "pat-greet-39-ex2.mp3",
    "한 가지 부탁드려도 될까요?": "pat-request-37-ex1.mp3",
    "도움을 부탁드려도 될까요?": "pat-request-37-ex2.mp3",
    "견과류 빼 주세요. 알레르기가 있어요.": "pat-cafe-46-ex1.mp3",
    "땅콩 빼 주세요, 알레르기가 있어요.": "pat-cafe-46-ex2.mp3",
    "세일 중인 거 있어요?": "pat-shop-39-ex1.mp3",
    "지금 세일 중인 거 있어요?": "pat-shop-39-ex2.mp3",
    "이거 반대 방향이에요?": "pat-directions-41-ex1.mp3",
    "방향이 반대예요?": "pat-directions-41-ex2.mp3",
    "내일이 정말 기대돼요.": "pat-feelings-36-ex1.mp3",
    "선물이 뭔지 기대돼요.": "pat-feelings-36-ex2.mp3",
    "생일 축하해요! 선물이에요.": "pat-love-38-ex1.mp3",
    "생일 축하해요, 항상 고마워요.": "pat-love-38-ex2.mp3",
    "지금 가는 중이에요.": "pat-plans-37-ex1.mp3",
    "지금 가는 중이에요. 5분만 기다려 주세요.": "pat-plans-37-ex2.mp3",
    "제 불찰이에요.": "pat-polite-38-ex1.mp3",
    "제 불찰이에요. 죄송합니다.": "pat-polite-38-ex2.mp3",
    "피가 나요.": "pat-help-44-ex1.mp3",
    "손에서 피가 나요.": "pat-help-44-ex2.mp3",
    "다시 들어 주시겠어요? 잘 못 들었습니다.": "pat-work-32-ex1.mp3",
    "너무 시끄러워서 안 들려요. 이따가 걸게요.": "pat-phone-32-ex1.mp3",
    "운전해도 돼요? 이 약은 졸릴 수 있다고요.": "pat-health-32-ex1.mp3",
    "이건 좀 비싼 편이에요. 다른 것도 볼게요.": "pat-money-32-ex1.mp3",
    "맛있게 잘 먹었어요. 덕분에 배불러요.": "pat-home-32-ex1.mp3",
    "매일 조금씩 공부하는 게 좋아요. 15분이면 돼요.": "pat-study-32-ex1.mp3",
    "링크가 열리지 않아요. 다른 브라우저로 해 볼게요.": "pat-online-32-ex1.mp3",
    "연락이 안 돼요. 전화를 여러 번 걸었어요.": "pat-complaints-32-ex1.mp3",
    "아무튼 결론은 그거예요. 다음 주에 만나요.": "pat-story-32-ex1.mp3",
    "무슨 옷 입어야 해요? 정장이 필요해요?": "pat-suggest-32-ex1.mp3",
    "뭐 좀 물어봐도 돼요? 이 근처에 은행이 있어요?": "pat-greet-40-ex1.mp3",
    "실례지만 뭐 좀 물어봐도 돼요?": "pat-greet-40-ex2.mp3",
    "회원 가입을 신청하고 싶어요.": "pat-request-38-ex1.mp3",
    "인터넷 설치를 신청하고 싶어요.": "pat-request-38-ex2.mp3",
    "알레르기가 있어요. 땅콩은 못 먹어요.": "pat-cafe-47-ex1.mp3",
    "유제품 알레르기가 있어요.": "pat-cafe-47-ex2.mp3",
    "뭐가 제일 잘 나가요?": "pat-shop-40-ex1.mp3",
    "이 중에 뭐가 제일 잘 나가요?": "pat-shop-40-ex2.mp3",
    "한 정거장만 가요.": "pat-directions-42-ex1.mp3",
    "다음 역에서 내릴 거예요, 한 정거장만 가요.": "pat-directions-42-ex2.mp3",
    "이 영화 정말 재미있어요.": "pat-feelings-37-ex1.mp3",
    "한국어 배우는 게 재미있어요.": "pat-feelings-37-ex2.mp3",
    "이거 너 줄 거야.": "pat-love-39-ex1.mp3",
    "맛있어 보여서 이거 너 줄 거야.": "pat-love-39-ex2.mp3",
    "거의 다 왔어요.": "pat-plans-38-ex1.mp3",
    "거의 다 왔어요. 어디예요?": "pat-plans-38-ex2.mp3",
    "변명할 말이 없어요.": "pat-polite-39-ex1.mp3",
    "제가 잘못했어요. 변명할 말이 없어요.": "pat-polite-39-ex2.mp3",
    "손을 데었어요.": "pat-help-45-ex1.mp3",
    "뜨거운 물에 손을 데었어요.": "pat-help-45-ex2.mp3",
    "발표 자료에 오타가 있었어요. 수정해서 다시 올리겠습니다.": "pat-work-33-ex1.mp3",
    "천천히 말씀해 주시겠어요? 번호를 받아 적으려고요.": "pat-phone-33-ex1.mp3",
    "술을 마셔도 돼요? 이번 주에 모임이 있어요.": "pat-health-33-ex1.mp3",
    "할부로 살 수 있어요? 무이자 할부도 있나요?": "pat-money-33-ex1.mp3",
    "조금 더 먹을래요? 남았어요.": "pat-home-33-ex1.mp3",
    "같이 공부할까요? 스터디를 만들어요.": "pat-study-33-ex1.mp3",
    "댓글을 달았어요. 질문이 있는데 답이 없어요.": "pat-online-33-ex1.mp3",
    "답이 너무 늦어요. 언제쯤 받을 수 있나요?": "pat-complaints-33-ex1.mp3",
    "아는 분이 말했는데요. 이 동네가 맛집이 많대요.": "pat-story-33-ex1.mp3",
    "편하게 입고 오세요. 정장은 안 필요해요.": "pat-suggest-33-ex1.mp3",
    "오늘 날씨 좋죠? 산책하기 딱이에요.": "pat-greet-41-ex1.mp3",
    "오늘 날씨 좋죠? 주말에도 이랬으면 좋겠어요.": "pat-greet-41-ex2.mp3",
    "영어 수업을 신청해 주세요.": "pat-request-39-ex1.mp3",
    "멤버십 카드를 신청해 주세요.": "pat-request-39-ex2.mp3",
    "해산물을 못 먹어요.": "pat-cafe-48-ex1.mp3",
    "돼지고기는 못 먹어요.": "pat-cafe-48-ex2.mp3",
    "이거 퀄리티 좋아요.": "pat-shop-42-ex1.mp3",
    "이거 가격에 비해 퀄리티 좋아요.": "pat-shop-42-ex2.mp3",
    "2번 출구에서 타면 돼요?": "pat-directions-43-ex1.mp3",
    "버스 정류장에서 타면 돼요?": "pat-directions-43-ex2.mp3",
    "이 드라마는 좀 재미없어요.": "pat-feelings-38-ex1.mp3",
    "혼자 있으면 재미없어요.": "pat-feelings-38-ex2.mp3",
    "나한테 너는 특별해.": "pat-love-41-ex1.mp3",
    "너는 특별해. 정말이야.": "pat-love-41-ex2.mp3",
    "오늘은 못 갈 것 같아요. 미안해요.": "pat-plans-39-ex1.mp3",
    "갑자기 일이 생겨서 못 갈 것 같아요.": "pat-plans-39-ex2.mp3",
    "다음부터 조심할게요.": "pat-polite-40-ex1.mp3",
    "죄송해요. 다음부터 조심할게요.": "pat-polite-40-ex2.mp3",
    "벌레에 물렸어요.": "pat-help-46-ex1.mp3",
    "여기서 벌레에 물렸어요. 가려워요.": "pat-help-46-ex2.mp3",
    "숫자를 다시 확인해 주세요. 합계가 맞지 않아요.": "pat-work-34-ex1.mp3",
    "한 번 더 말씀해 주시겠어요? 이름이 잘 안 들려서요.": "pat-phone-34-ex1.mp3",
    "제산제를 먹어도 돼요? 속이 쓰려서요.": "pat-health-34-ex1.mp3",
    "한 번에 일시불로 할게요. 카드 한 장만 긁어 주세요.": "pat-money-34-ex1.mp3",
    "배가 꽉 찼어요. 더는 못 먹겠어요.": "pat-home-34-ex1.mp3",
    "스터디를 하고 있어요. 매주 두 번 모여요.": "pat-study-34-ex1.mp3",
    "댓글을 삭제했어요. 잘못된 내용이었어요.": "pat-online-34-ex1.mp3",
    "언제까지 기다려야 해요? 오늘 안에 끝낼 수 있나요?": "pat-complaints-34-ex1.mp3",
    "누가 그러는데요. 새로 문을 열었대요.": "pat-story-34-ex1.mp3",
    "뭐라도 가져갈까요? 음료수 가져갈게요.": "pat-suggest-34-ex1.mp3",
    "주말 잘 보냈어요? 어디 다녀왔어요?": "pat-greet-42-ex1.mp3",
    "주말 잘 보냈어요? 저는 집에서 푹 쉬었어요.": "pat-greet-42-ex2.mp3",
    "먼저 말씀드리게 허락해 주세요.": "pat-request-40-ex1.mp3",
    "사진을 찍게 허락해 주세요.": "pat-request-40-ex2.mp3",
    "소시지 넣지 말아 주세요.": "pat-cafe-50-ex1.mp3",
    "고기 넣지 말아 주세요.": "pat-cafe-50-ex2.mp3",
    "사이즈를 잘 모르겠어요. 좀 봐 주세요.": "pat-shop-43-ex1.mp3",
    "제 사이즈를 잘 모르겠어요.": "pat-shop-43-ex2.mp3",
    "환승할 때 카드를 찍어야 돼요?": "pat-directions-44-ex1.mp3",
    "버스로 환승할 때 카드를 찍어야 돼요?": "pat-directions-44-ex2.mp3",
    "기다리는데 지루해요.": "pat-feelings-39-ex1.mp3",
    "오늘 할 일이 없어서 지루해요.": "pat-feelings-39-ex2.mp3",
    "당신이 있어서 좋아요.": "pat-love-42-ex1.mp3",
    "힘든 날에도 당신이 있어서 좋아요.": "pat-love-42-ex2.mp3",
    "오늘은 어려워요. 다음에 만나요.": "pat-plans-40-ex1.mp3",
    "다음에 만나요, 미안해요.": "pat-plans-40-ex2.mp3",
    "이번만 이해해 주세요.": "pat-polite-41-ex1.mp3",
    "제 상황을 이해해 주세요.": "pat-polite-41-ex2.mp3",
    "두드러기가 났어요.": "pat-help-47-ex1.mp3",
    "얼굴에 두드러기가 났어요.": "pat-help-47-ex2.mp3",
    "이 부분을 수정하겠습니다. 다음 버전에 반영할게요.": "pat-work-35-ex1.mp3",
    "이름 불러 주시겠어요? 한 글자씩 말씀해 주세요.": "pat-phone-35-ex1.mp3",
    "처방전을 주세요. 집 근처 약국에 가려고요.": "pat-health-35-ex1.mp3",
    "자동이체를 걸어 두었어요. 이번 달부터 빠져나가요.": "pat-money-35-ex1.mp3",
    "밥 좀 더 담아 줄까? 김치도 있어.": "pat-home-35-ex1.mp3",
    "스터디원을 모으고 있어요. 관심 있으세요?": "pat-study-35-ex1.mp3",
    "댓글이 안 보여요. 앱을 다시 켜 볼게요.": "pat-online-35-ex1.mp3",
    "해결해 주세요. 더는 기다리기 어려워요.": "pat-complaints-35-ex1.mp3",
    "소문으로 들었어요. 사실인지는 모르겠어요.": "pat-story-35-ex1.mp3",
    "음료수로 할게요. 사람이 많아서요.": "pat-suggest-35-ex1.mp3",
    "편하게 말 놓으셔도 돼요.": "pat-greet-43-ex1.mp3",
    "저는 괜찮아요. 말 놓으셔도 돼요.": "pat-greet-43-ex2.mp3",
    "여기 앉아도 괜찮을까요?": "pat-request-41-ex1.mp3",
    "내일 다시 연락드려도 괜찮을까요?": "pat-request-41-ex2.mp3",
    "좀 더 맵게 해 주세요.": "pat-cafe-51-ex1.mp3",
    "부대찌개 하나 더 맵게 해 주세요.": "pat-cafe-51-ex2.mp3",
    "이거 작아요. 더 큰 거 없어요?": "pat-shop-44-ex1.mp3",
    "이 옷 좀 작아요.": "pat-shop-44-ex2.mp3",
    "교통카드 충전할 곳이 어디예요?": "pat-directions-45-ex1.mp3",
    "편의점에서 교통카드 충전할 수 있어요?": "pat-directions-45-ex2.mp3",
    "마음이 답답해요.": "pat-feelings-40-ex1.mp3",
    "아무 말도 못 해서 답답해요.": "pat-feelings-40-ex2.mp3",
    "네가 최고야!": "pat-love-43-ex1.mp3",
    "정말 네가 최고야.": "pat-love-43-ex2.mp3",
    "혹시 시간을 조금 바꿀 수 있어요?": "pat-plans-41-ex1.mp3",
    "미안한데 시간을 조금 바꿀 수 있어요?": "pat-plans-41-ex2.mp3",
    "그 일 때문에 마음이 편치 않아요.": "pat-polite-42-ex1.mp3",
    "제 말 때문에 마음이 편치 않아요.": "pat-polite-42-ex2.mp3",
    "속이 안 좋아요.": "pat-help-49-ex1.mp3",
    "아침부터 속이 안 좋아요.": "pat-help-49-ex2.mp3",
    "의견이 있으시면 말씀해 주세요. 다 듣고 정하겠습니다.": "pat-work-36-ex1.mp3",
    "번호를 읽어 주시겠어요? 하나씩 불러 주세요.": "pat-phone-36-ex1.mp3",
    "이 약 말고 다른 약은 없어요? 예전에 먹고 잘 맞았어요.": "pat-health-36-ex1.mp3",
    "통장에 돈이 없어요. 자동이체가 안 됐대요.": "pat-money-36-ex1.mp3",
    "설탕 대신 꿀로 할게요. 더 건강하대요.": "pat-home-36-ex1.mp3",
    "같이 연습해요. 회화를 해 보면 좋겠어요.": "pat-study-36-ex1.mp3",
    "저장해 두었어요. 나중에 다시 볼게요.": "pat-online-36-ex1.mp3",
    "오늘 안에 해결하고 싶어요. 가능한가요?": "pat-complaints-36-ex1.mp3",
    "인터넷에서 봤어요. 정말 그런가요?": "pat-story-36-ex1.mp3",
    "제가 예약할게요. 몇 명으로 할까요?": "pat-suggest-36-ex1.mp3",
    "반갑습니다, 반갑습니다.": "pat-greet-44-ex1.mp3",
    "와 주셔서 정말 반갑습니다.": "pat-greet-44-ex2.mp3",
    "내일 다시 만나는 건 어떨까요?": "pat-request-42-ex1.mp3",
    "택시 타고 가는 건 어떨까요?": "pat-request-42-ex2.mp3",
    "소금 조금만 넣어 주세요.": "pat-cafe-52-ex1.mp3",
    "간장은 조금만 넣어 주세요.": "pat-cafe-52-ex2.mp3",
    "이거 커요.": "pat-shop-45-ex1.mp3",
    "이거 한 사이즈 큰 것 같아요.": "pat-shop-45-ex2.mp3",
    "교통카드를 잃어버렸어요.": "pat-directions-46-ex1.mp3",
    "어디서 교통카드를 잃어버렸지?": "pat-directions-46-ex2.mp3",
    "억울해요. 제가 안 그랬어요.": "pat-feelings-41-ex1.mp3",
    "오해받아서 억울해요.": "pat-feelings-41-ex2.mp3",
    "우리 잘 맞는 것 같아요.": "pat-love-44-ex1.mp3",
    "얘기해 보니까 우리 잘 맞는 것 같아요.": "pat-love-44-ex2.mp3",
    "그날은 어려워요. 날짜를 다시 정할까요?": "pat-plans-42-ex1.mp3",
    "날짜를 다시 정할까요?": "pat-plans-42-ex2.mp3",
    "오해가 있었던 것 같아요.": "pat-polite-43-ex1.mp3",
    "서로 오해가 있었던 것 같아요.": "pat-polite-43-ex2.mp3",
    "머리가 멍해요.": "pat-help-50-ex1.mp3",
    "자고 일어났더니 머리가 멍해요.": "pat-help-50-ex2.mp3",
    "이의가 있으신 분 계세요? 없으면 이대로 진행하겠습니다.": "pat-work-37-ex1.mp3",
    "번호를 받아 적었어요. 다시 읽어 드릴게요.": "pat-phone-37-ex1.mp3",
    "같은 약이에요? 이름이 조금 달라서요.": "pat-health-37-ex1.mp3",
    "자동이체가 안 됐어요. 잔액을 확인해 주세요.": "pat-money-37-ex1.mp3",
    "가스불 꼭 끄고 나와. 깜빡하면 위험해.": "pat-home-37-ex1.mp3",
    "회화 연습이 필요해요. 말할 기회가 없어요.": "pat-study-37-ex1.mp3",
    "스크린샷을 찍어 두세요. 증빙이 필요해요.": "pat-online-37-ex1.mp3",
    "다른 방법이 없어요? 이건 너무 손해예요.": "pat-complaints-37-ex1.mp3",
    "신문에서 읽었어요. 다음 주부터 시행한대요.": "pat-story-37-ex1.mp3",
    "자리는 잡았어요. 일곱 시 반이요.": "pat-suggest-37-ex1.mp3",
    "연세가 어떻게 되세요? 아주 젊어 보이세요.": "pat-greet-45-ex1.mp3",
    "실례지만 연세가 어떻게 되세요?": "pat-greet-45-ex2.mp3",
    "이 약을 한번 먹어 보세요.": "pat-request-43-ex1.mp3",
    "이쪽으로 가 보세요.": "pat-request-43-ex2.mp3",
    "이거 따뜻하게 데워 주세요.": "pat-cafe-53-ex1.mp3",
    "커피 좀 따뜻하게 데워 주세요.": "pat-cafe-53-ex2.mp3",
    "바지가 길어요.": "pat-shop-46-ex1.mp3",
    "소매가 길어요.": "pat-shop-46-ex2.mp3",
    "현금이 없어요.": "pat-directions-47-ex1.mp3",
    "현금이 없어서 카드로 낼게요.": "pat-directions-47-ex2.mp3",
    "실수해서 창피해요.": "pat-feelings-42-ex1.mp3",
    "넘어져서 정말 창피했어요.": "pat-feelings-42-ex2.mp3",
    "우리 취향이 비슷해요.": "pat-love-45-ex1.mp3",
    "우리 취향이 비슷해서 얘기가 잘 돼요.": "pat-love-45-ex2.mp3",
    "토요일은 어때요?": "pat-plans-43-ex1.mp3",
    "금요일은 어려워요. 토요일은 어때요?": "pat-plans-43-ex2.mp3",
    "제가 잘못했습니다. 사과드립니다.": "pat-polite-44-ex1.mp3",
    "모든 게 제가 잘못했습니다.": "pat-polite-44-ex2.mp3",
    "이 약은 하루에 몇 번 먹어요?": "pat-help-54-ex1.mp3",
    "이 약은 하루에 몇 번 먹어요? 식후예요?": "pat-help-54-ex2.mp3",
    "합의가 되셨나요? 그럼 이 내용으로 정리하겠습니다.": "pat-work-38-ex1.mp3",
    "전화번호를 바꿨어요. 새 번호를 저장해 주세요.": "pat-phone-38-ex1.mp3",
    "약값이 얼마예요? 계산서 주세요.": "pat-health-38-ex1.mp3",
    "이달 카드값이 많이 나왔어요. 커피를 줄여야겠어요.": "pat-money-38-ex1.mp3",
    "불을 끄는 걸 잊었어요. 다시 확인해 볼게요.": "pat-home-38-ex1.mp3",
    "말할 기회가 없어요. 혼자서라도 소리 내어 해요.": "pat-study-38-ex1.mp3",
    "화면이 안 넘어가요. 앱을 껐다 켤게요.": "pat-online-38-ex1.mp3",
    "이건 너무해요. 말이 안 된다고 생각해요.": "pat-complaints-38-ex1.mp3",
    "그런 얘기를 들었어요. 같은 동네에 산대요.": "pat-story-38-ex1.mp3",
    "예약 이름이 뭐예요? 제 이름으로 했어요.": "pat-suggest-38-ex1.mp3",
    "결혼하셨어요? 가족은 어디에 계세요?": "pat-greet-46-ex1.mp3",
    "결혼하셨어요? 아이가 몇 명이에요?": "pat-greet-46-ex2.mp3",
    "너무 걱정하지 말아 주세요.": "pat-request-44-ex1.mp3",
    "여기서 담배를 피우지 말아 주세요.": "pat-request-44-ex2.mp3",
    "나눠서 주세요.": "pat-cafe-54-ex1.mp3",
    "두 그릇에 나눠서 주세요.": "pat-cafe-54-ex2.mp3",
    "이거 좀 넓어요.": "pat-shop-47-ex1.mp3",
    "어깨가 좀 넓어요.": "pat-shop-47-ex2.mp3",
    "이 택시 서울역까지 가요?": "pat-directions-49-ex1.mp3",
    "이 택시 강남까지 가요?": "pat-directions-49-ex2.mp3",
    "칭찬 받으니 부끄러워요.": "pat-feelings-43-ex1.mp3",
    "노래는 부끄러워서 못 해요.": "pat-feelings-43-ex2.mp3",
    "우리 잘 어울리죠?": "pat-love-46-ex1.mp3",
    "사진 보니까 우리 잘 어울리죠?": "pat-love-46-ex2.mp3",
    "이번 주말은 바빠요.": "pat-plans-44-ex1.mp3",
    "이번 주말은 바빠요. 다음 주는 괜찮아요.": "pat-plans-44-ex2.mp3",
    "진심으로 사과드립니다.": "pat-polite-45-ex1.mp3",
    "공식적으로 사과드립니다.": "pat-polite-45-ex2.mp3",
    "식후에 먹어요.": "pat-help-55-ex1.mp3",
    "이 약은 식후에 먹어요.": "pat-help-55-ex2.mp3",
    "결정되면 공지해 드릴게요. 오늘 안으로 알려 드릴게요.": "pat-work-39-ex1.mp3",
    "연락처를 저장했어요. 여기서 연락드릴게요.": "pat-phone-39-ex1.mp3",
    "약값 영수증 주세요. 실비 청구할게요.": "pat-health-39-ex1.mp3",
    "저축을 좀 해야 해요. 여행을 위해서요.": "pat-money-39-ex1.mp3",
    "전기 아껴 써야 해요. 에어컨 온도를 올려요.": "pat-home-39-ex1.mp3",
    "소리 내어 읽어 보세요. 발음이 좋아져요.": "pat-study-39-ex1.mp3",
    "앱이 자꾸 꺼져요. 업데이트가 필요하나 봐요.": "pat-online-39-ex1.mp3",
    "말이 안 돼요. 똑같은 돈을 냈는데요.": "pat-complaints-39-ex1.mp3",
    "그런 적이 있어요. 저도 비슷한 일을 겪었어요.": "pat-story-39-ex1.mp3",
    "같이 갈까요? 차로 데려다 드릴게요.": "pat-suggest-39-ex1.mp3",
    "여행하러 왔어요. 서울에 일주일 있을 거예요.": "pat-greet-47-ex1.mp3",
    "여행하러 왔어요. 좋은 식당 추천해 주세요.": "pat-greet-47-ex2.mp3",
    "저 때문에 신경 쓰지 마세요.": "pat-request-45-ex1.mp3",
    "제 말은 신경 쓰지 마세요.": "pat-request-45-ex2.mp3",
    "음료랑 케이크 같이 주세요.": "pat-cafe-55-ex1.mp3",
    "디저트는 나중에 같이 주세요.": "pat-cafe-55-ex2.mp3",
    "딱 맞아요!": "pat-shop-48-ex1.mp3",
    "이거 딱 맞아요. 이걸로 할게요.": "pat-shop-48-ex2.mp3",
    "미터기 켜 주세요.": "pat-directions-50-ex1.mp3",
    "미터기 켜 주시겠어요?": "pat-directions-50-ex2.mp3",
    "시험 결과가 걱정돼요.": "pat-feelings-44-ex1.mp3",
    "날씨가 나빠서 걱정돼요.": "pat-feelings-44-ex2.mp3",
    "우리 썸 타는 거예요?": "pat-love-47-ex1.mp3",
    "솔직히 우리 썸 타는 거예요?": "pat-love-47-ex2.mp3",
    "시간 되면 연락해 주세요.": "pat-plans-45-ex1.mp3",
    "편할 때 시간 되면 연락해 주세요.": "pat-plans-45-ex2.mp3",
    "그런 일이 생겨서 정말 유감이에요.": "pat-polite-46-ex1.mp3",
    "결과를 보니 유감이에요.": "pat-polite-46-ex2.mp3",
    "이 약 부작용이 있어요?": "pat-help-56-ex1.mp3",
    "부작용이 있으면 알려 주세요.": "pat-help-56-ex2.mp3",
    "팀장님께 보고해야 합니다. 자료를 먼저 정리해 주세요.": "pat-work-40-ex1.mp3",
    "연락처를 좀 알려 주세요. 문자로 보내 드릴게요.": "pat-phone-40-ex1.mp3",
    "처방 없이도 살 수 있어요? 가벼운 감기라서요.": "pat-health-40-ex1.mp3",
    "매달 얼마씩 모아요? 저는 30만 원씩요.": "pat-money-40-ex1.mp3",
    "난방 온도를 낮춰요. 낮에 외출할 때요.": "pat-home-40-ex1.mp3",
    "듣기 연습을 하고 있어요. 드라마를 자막 없이 봐요.": "pat-study-40-ex1.mp3",
    "업데이트를 해 주세요. 새 기능이 생겼어요.": "pat-online-40-ex1.mp3",
    "이해가 잘 안 돼요. 이유를 설명해 주세요.": "pat-complaints-40-ex1.mp3",
    "저도 그런 경험이 있어요. 한 번은 지갑을 잃어버렸어요.": "pat-story-40-ex1.mp3",
    "데려다 드릴게요. 집이 가는 길이에요.": "pat-suggest-40-ex1.mp3",
    "한국에 산 지 일 년 됐어요.": "pat-greet-48-ex1.mp3",
    "한국에 산 지 일 년 됐어요. 이제 좀 익숙해졌어요.": "pat-greet-48-ex2.mp3",
    "문 좀 열어 줄래요?": "pat-request-46-ex1.mp3",
    "이거 좀 도와줄래요?": "pat-request-46-ex2.mp3",
    "계산서 주세요.": "pat-cafe-57-ex1.mp3",
    "테이블 계산서 주세요.": "pat-cafe-57-ex2.mp3",
    "바지 길이를 줄여 주세요.": "pat-shop-49-ex1.mp3",
    "소매 길이를 줄여 주세요.": "pat-shop-49-ex2.mp3",
    "여기서 좀 기다려 주세요.": "pat-directions-51-ex1.mp3",
    "5분만 여기서 좀 기다려 주세요.": "pat-directions-51-ex2.mp3",
    "요즘 마음이 불안해요.": "pat-feelings-45-ex1.mp3",
    "결과가 나올 때까지 불안해요.": "pat-feelings-45-ex2.mp3",
    "우리 뭐야? 친구예요?": "pat-love-48-ex1.mp3",
    "솔직히 우리 뭐야?": "pat-love-48-ex2.mp3",
    "시간 맞춰서 갈게요.": "pat-plans-46-ex1.mp3",
    "늦지 않게 시간 맞춰서 갈게요.": "pat-plans-46-ex2.mp3",
    "그것은 좀 곤란한데요.": "pat-polite-47-ex1.mp3",
    "오늘은 그것은 좀 곤란한데요.": "pat-polite-47-ex2.mp3",
    "처방전이 필요해요.": "pat-help-57-ex1.mp3",
    "약을 받으려면 처방전이 필요해요.": "pat-help-57-ex2.mp3",
    "상사에게 결재를 받아야 해요. 오늘 올리면 내일 나옵니다.": "pat-work-41-ex1.mp3",
    "연락처를 잃어버렸어요. 다시 저장해 주세요.": "pat-phone-41-ex1.mp3",
    "진통제 주세요. 두통이 심해요.": "pat-health-41-ex1.mp3",
    "용돈을 아껴 써요. 이번 달은 넉넉해요.": "pat-money-41-ex1.mp3",
    "창문 좀 열어 둘까요? 환기가 필요해요.": "pat-home-41-ex1.mp3",
    "한국 드라마로 공부해요. 자주 쓰는 표현이 나와요.": "pat-study-41-ex1.mp3",
    "업데이트가 안 돼요. 저장 공간이 부족해요.": "pat-online-41-ex1.mp3",
    "왜 이렇게 됐어요? 어디서 잘못된 거죠?": "pat-complaints-41-ex1.mp3",
    "나도 똑같아. 이번 주는 정말 바빴어.": "pat-story-41-ex1.mp3",
    "태워다 드릴게요. 짐도 실어 드려요.": "pat-suggest-41-ex1.mp3",
    "한국어 공부한 지 얼마 안 됐어요.": "pat-greet-49-ex1.mp3",
    "아직 한국어 공부한 지 얼마 안 됐어요. 잘 못해요.": "pat-greet-49-ex2.mp3",
    "내일까지 끝낼 수 있겠어요?": "pat-request-47-ex1.mp3",
    "혼자서 옮길 수 있겠어요?": "pat-request-47-ex2.mp3",
    "카드로 할게요.": "pat-cafe-58-ex1.mp3",
    "해외 카드로 할게요, 돼요?": "pat-cafe-58-ex2.mp3",
    "수선돼요?": "pat-shop-50-ex1.mp3",
    "여기서 수선돼요?": "pat-shop-50-ex2.mp3",
    "조금만 빨리 가 주세요. 급해요.": "pat-directions-52-ex1.mp3",
    "공항에 늦어서 조금만 빨리 가 주세요.": "pat-directions-52-ex2.mp3",
    "여기 있으면 마음이 편안해요.": "pat-feelings-46-ex1.mp3",
    "오늘은 좀 편안해요.": "pat-feelings-46-ex2.mp3",
    "나 너를 얼마나 좋아하는지 알아?": "pat-love-49-ex1.mp3",
    "나 너를 얼마나 좋아하는지 알면 깜짝 놀랄 걸.": "pat-love-49-ex2.mp3",
    "집에서 출발했어요.": "pat-plans-47-ex1.mp3",
    "방금 집에서 출발했어요.": "pat-plans-47-ex2.mp3",
    "저는 어려울 것 같아요. 죄송해요.": "pat-polite-48-ex1.mp3",
    "미안하지만 저는 어려울 것 같아요.": "pat-polite-48-ex2.mp3",
    "처방전 좀 주세요.": "pat-help-58-ex1.mp3",
    "여행 가야 해서 처방전 좀 주세요.": "pat-help-58-ex2.mp3",
    "수수료가 붙나요?": "sv-bank-63.mp3",
    "샤워하려는데 물이 차가워요.": "sv-housing-63.mp3",
    "배송 시간을 지정할 수 있어요?": "sv-parcels-63.mp3",
    "분실물 센터에 문의하고 싶어요.": "sv-cityhall-63.mp3",
    "땀 많이 흘렸어요.": "sv-gym-63.mp3",
    "졸업식이 언제예요?": "sv-campus-63.mp3",
    "배변을 치워 주세요.": "sv-pets-63.mp3",
    "통행료가 빠져나갔어요?": "sv-car-63.mp3",
    "요금제를 낮추고 싶어요.": "sv-telecom-63.mp3",
    "소음이 심해요.": "sv-camping-62.mp3",
    "이 ATM은 수수료가 얼마예요?": "sv-bank-64.mp3",
    "레인지 불이 안 붙어요.": "sv-housing-64.mp3",
    "주말에도 배송돼요?": "sv-parcels-64.mp3",
    "지문 등록을 하러 왔어요.": "sv-cityhall-64.mp3",
    "샤워하고 나올게요.": "sv-gym-64.mp3",
    "졸업 사진 찍었어요?": "sv-campus-64.mp3",
    "강아지를 안고 탈 수 있어요?": "sv-pets-64.mp3",
    "고속도로 휴게소가 어디예요?": "sv-car-64.mp3",
    "변경하면 다음 달부터 돼요?": "sv-telecom-64.mp3",
    "밤에는 조용히 해 주세요.": "sv-camping-63.mp3",
    "계좌 비밀번호를 잊어버렸어요.": "sv-bank-65.mp3",
    "부엌에서 가스 냄새가 나요.": "sv-housing-65.mp3",
    "공휴일 배송은 안 하지요?": "sv-parcels-65.mp3",
    "얼굴 사진을 찍어야 해요?": "sv-cityhall-65.mp3",
    "어느 동호회에 다니세요?": "sv-gym-65.mp3",
    "학위복을 빌리고 싶어요.": "sv-campus-65.mp3",
    "반려동물이 들어갈 수 있나요?": "sv-pets-65.mp3",
    "졸음운전이 위험해요.": "sv-car-65.mp3",
    "문자 알림을 받고 싶어요.": "sv-telecom-65.mp3",
    "취침 시간이 지났어요.": "sv-camping-64.mp3",
    "계좌를 해지하고 싶어요.": "sv-bank-66.mp3",
    "곰팡이가 생겼어요.": "sv-housing-66.mp3",
    "냉동식품이 왔어요.": "sv-parcels-66.mp3",
    "도장 대신 서명해도 돼요?": "sv-cityhall-66.mp3",
    "축구 동호회에 들어가고 싶어요.": "sv-gym-66.mp3",
    "기숙사를 신청하고 싶어요.": "sv-campus-66.mp3",
    "동반 입장이 가능해요?": "sv-pets-66.mp3",
    "휴게소에서 쉬고 갈까요?": "sv-car-66.mp3",
    "명세서를 받고 싶어요.": "sv-telecom-66.mp3",
    "샤워장은 몇 시에 닫아요?": "sv-camping-65.mp3",
    "계좌가 정지됐어요.": "sv-bank-67.mp3",
    "벌레가 나와요.": "sv-housing-67.mp3",
    "아이스팩이 다 녹았어요.": "sv-parcels-67.mp3",
    "서명해 주세요.": "sv-cityhall-67.mp3",
    "같이 축구하실래요?": "sv-gym-67.mp3",
    "기숙사 식당이 어디예요?": "sv-campus-67.mp3",
    "강아지가 짖어서 죄송해요.": "sv-pets-67.mp3",
    "내비게이션을 다시 설정해 주세요.": "sv-car-67.mp3",
    "종이 영수증을 받고 싶어요.": "sv-telecom-67.mp3",
    "캠핑장 화장실이 어디예요?": "sv-camping-66.mp3",
    "장기 미사용 계좌예요.": "sv-bank-68.mp3",
    "빨래가 잘 안 말라요.": "sv-housing-68.mp3",
    "신선식품은 반품이 안 되나요?": "sv-parcels-68.mp3",
    "이름을 정확히 써 주세요.": "sv-cityhall-68.mp3",
    "몇 시에 모여요?": "sv-gym-68.mp3",
    "기숙사비를 낼 수 있어요?": "sv-campus-68.mp3",
    "시끄러워서 미안해요.": "sv-pets-68.mp3",
    "이 주소로 데려다 주세요.": "sv-car-68.mp3",
    "계좌를 등록하고 싶어요.": "sv-telecom-68.mp3",
    "물은 어디서 받아요?": "sv-camping-67.mp3",
    "통장을 새로 받고 싶어요.": "sv-bank-69.mp3",
    "위층에서 시끄러워요.": "sv-housing-69.mp3",
    "포장이 너무 약해요.": "sv-parcels-69.mp3",
    "영문 이름을 써야 해요?": "sv-cityhall-69.mp3",
    "어디서 만나요?": "sv-gym-69.mp3",
    "룸메와 사이가 어때요?": "sv-campus-69.mp3",
    "강아지를 키워요.": "sv-pets-69.mp3",
    "차를 빌리고 싶어요.": "sv-car-69.mp3",
    "카드를 등록할 수 있어요?": "sv-telecom-69.mp3",
    "쓰레기는 어디에 버려요?": "sv-camping-68.mp3",
    "거래 내역을 뽑고 싶어요.": "sv-bank-70.mp3",
    "밤에 소음이 심해요.": "sv-housing-70.mp3",
    "파손 보상이 되나요?": "sv-parcels-70.mp3",
    "연락처를 적어 주세요.": "sv-cityhall-70.mp3",
    "풋살장을 예약하고 싶어요.": "sv-gym-70.mp3",
    "기숙사 규칙이 엄격해요?": "sv-campus-70.mp3",
    "고양이를 키워요.": "sv-pets-70.mp3",
    "렌터카 신청할 수 있어요?": "sv-car-70.mp3",
    "알뜰폰으로 바꾸면 싼가요?": "sv-telecom-70.mp3",
    "퇴실 시간이 몇 시예요?": "sv-camping-69.mp3",
    "영문 거래 내역서가 필요해요.": "sv-bank-71.mp3",
    "아랫집에서 연락이 왔어요.": "sv-housing-71.mp3",
    "보상받으려면 어떻게 해요?": "sv-parcels-71.mp3",
    "이메일 주소를 적어 주세요.": "sv-cityhall-71.mp3",
    "체육관을 빌릴 수 있어요?": "sv-gym-71.mp3",
    "통학버스를 이용할 수 있어요?": "sv-campus-71.mp3",
    "강아지 이름이 뭐예요?": "sv-pets-71.mp3",
    "보험 포함인가요?": "sv-car-71.mp3",
    "가족 결합이 돼요?": "sv-telecom-71.mp3",
    "연박할 수 있어요?": "sv-camping-70.mp3",
    "잔고 증명서를 발급해 주세요.": "sv-bank-72.mp3",
    "경비실에 택배를 맡길 수 있어요?": "sv-housing-72.mp3",
    "사진을 찍어 두었어요.": "sv-parcels-72.mp3",
    "처리하는 데 얼마나 걸려요?": "sv-cityhall-72.mp3",
    "배드민턴 같이 하실래요?": "sv-gym-72.mp3",
    "통학버스가 몇 시에 출발해요?": "sv-campus-72.mp3",
    "강아지가 몇 살이에요?": "sv-pets-72.mp3",
    "차를 어디서 찾아요?": "sv-car-72.mp3",
    "가족끼리 데이터를 나눌 수 있어요?": "sv-telecom-72.mp3",
    "비 오면 취소될까요?": "sv-camping-71.mp3",
    "잔고 증명서는 영어로도 되나요?": "sv-bank-73.mp3",
    "제 택배가 없어졌어요.": "sv-housing-73.mp3",
    "반품 기한이 지났어요.": "sv-parcels-73.mp3",
    "오늘 받을 수 있어요?": "sv-cityhall-73.mp3",
    "라켓 있어요?": "sv-gym-73.mp3",
    "시험 기간에 도서관이 늦게까지 열어요?": "sv-campus-73.mp3",
    "무슨 품종이에요?": "sv-pets-73.mp3",
    "반납 시간이 몇 시예요?": "sv-car-73.mp3",
    "청구서가 이메일로 와요?": "sv-telecom-73.mp3",
    "환불이 되나요?": "sv-camping-72.mp3",
    "직인이 찍힌 서류가 필요해요.": "sv-bank-74.mp3",
    "방문 차량 등록을 할 수 있어요?": "sv-housing-74.mp3",
    "반품 이유를 적어 주세요.": "sv-parcels-74.mp3",
    "다시 방문해야 해요?": "sv-cityhall-74.mp3",
    "셔틀콕을 가져왔어요.": "sv-gym-74.mp3",
    "시험 기간에는 자리를 맡아 둬요.": "sv-campus-74.mp3",
    "많이 컸네요.": "sv-pets-74.mp3",
    "주유해서 반납해야 해요?": "sv-car-74.mp3",
    "결제일을 바꿀 수 있어요?": "sv-telecom-74.mp3",
    "반려동물과 함께 와도 돼요?": "sv-camping-73.mp3",
    "자동이체를 신청하고 싶어요.": "sv-bank-75.mp3",
    "주차 위반 스티커가 붙어 있어요.": "sv-housing-75.mp3",
    "옷이 너무 작아요.": "sv-parcels-75.mp3",
    "이 종이가 뭐예요?": "sv-cityhall-75.mp3",
    "테니스 코트가 어디에 있어요?": "sv-gym-75.mp3",
    "시험감독 선생님이 오셨어요.": "sv-campus-75.mp3",
    "얼굴이 너무 귀여워요.": "sv-pets-75.mp3",
    "차에 스크래치가 있어요.": "sv-car-75.mp3",
    "결제가 안 됐어요.": "sv-telecom-75.mp3",
    "목줄을 꼭 해 주세요.": "sv-camping-74.mp3",
    "자동이체를 멈춰 주세요.": "sv-bank-76.mp3",
    "집 쓰레기는 어디에 버려요?": "sv-housing-76.mp3",
    "색깔이 사진이랑 달라요.": "sv-parcels-76.mp3",
    "영어로 설명해 주실 수 있어요?": "sv-cityhall-76.mp3",
    "탁구대를 예약했어요?": "sv-gym-76.mp3",
    "컨닝을 하면 어떻게 돼요?": "sv-campus-76.mp3",
    "만져 봐도 돼요?": "sv-pets-76.mp3",
    "주차 위반 딱지가 나왔어요.": "sv-car-76.mp3",
    "요금이 두 번 빠져나갔어요.": "sv-telecom-76.mp3",
    "휴대폰 배터리가 없어요.": "sv-camping-75.mp3",
    "이번 달 요금이 두 번 빠져나갔어요.": "sv-bank-77.mp3",
    "재활용은 어떻게 해요?": "sv-housing-77.mp3",
    "불량품이에요.": "sv-parcels-77.mp3",
    "통역을 부탁드릴 수 있을까요?": "sv-cityhall-77.mp3",
    "수영장을 이용하고 싶어요.": "sv-gym-77.mp3",
    "지각하면 출석 안 돼요?": "sv-campus-77.mp3",
    "물지는 않아요?": "sv-pets-77.mp3",
    "과태료 납부는 어떻게 해요?": "sv-car-77.mp3",
    "환급을 받을 수 있어요?": "sv-telecom-77.mp3",
    "랜턴이 있어요?": "sv-camping-76.mp3",
    "모르는 결제가 있어요.": "sv-bank-78.mp3",
    "음식물 쓰레기 봉투는 어디서 사요?": "sv-housing-78.mp3",
    "작동이 안 돼요.": "sv-parcels-78.mp3",
    "1345에 전화하면 돼요?": "sv-cityhall-78.mp3",
    "수영모를 꼭 써야 해요?": "sv-gym-78.mp3",
    "결석을 해야 할 것 같아요.": "sv-campus-78.mp3",
    "사료는 어떤 걸 먹여요?": "sv-pets-78.mp3",
    "운전 조심하세요.": "sv-car-78.mp3",
    "약관을 설명해 주세요.": "sv-telecom-78.mp3",
    "돗자리를 펴도 돼요?": "sv-camping-77.mp3",
    "이 결제를 취소하고 싶어요.": "sv-bank-79.mp3",
    "전입신고는 어디서 해요?": "sv-housing-79.mp3",
    "설명서가 없어요.": "sv-parcels-79.mp3",
    "외국인종합안내센터에 전화해 보세요.": "sv-cityhall-79.mp3",
    "수영복은 어디서 사요?": "sv-gym-79.mp3",
    "출석 인정을 받을 수 있어요?": "sv-campus-79.mp3",
    "한 달 사료값이 얼마예요?": "sv-pets-79.mp3",
    "차가 너무 많네요.": "sv-car-79.mp3",
    "여기에 서명해 주세요.": "sv-telecom-79.mp3",
    "바람에 텐트가 날아갈 것 같아요.": "sv-camping-78.mp3",
    "목돈을 넣어 둘 상품이 있어요?": "sv-bank-80.mp3",
    "이사한 지 얼마 안 됐어요.": "sv-housing-80.mp3",
    "부품이 빠졌어요.": "sv-parcels-80.mp3",
    "창구에서 번호를 받으세요.": "sv-cityhall-80.mp3",
    "수업 시간은 몇 시예요?": "sv-gym-80.mp3",
    "과제를 못 냈어요.": "sv-campus-80.mp3",
    "병원비가 많이 나왔어요.": "sv-pets-80.mp3",
    "여기 주차장이 다 찼어요.": "sv-car-80.mp3",
    "사본을 주세요.": "sv-telecom-80.mp3",
    "우산 꼭 챙기세요.": "sv-camping-79.mp3",
    "이 적금은 이자가 얼마예요?": "sv-bank-81.mp3",
    "이웃에게 인사를 하고 싶어요.": "sv-housing-81.mp3",
    "택배를 잘못 받았어요.": "sv-parcels-81.mp3",
    "번호가 나왔어요.": "sv-cityhall-81.mp3",
    "자유 수영 시간이 있어요?": "sv-gym-81.mp3",
    "과제 제출이 안 돼요.": "sv-campus-81.mp3",
    "입양하고 싶어요.": "sv-pets-81.mp3",
    "주차비를 카드로 낼 수 있어요?": "sv-car-81.mp3",
    "계약서를 사진으로 남겨 둘게요.": "sv-telecom-81.mp3",
    "물놀이해도 돼요?": "sv-camping-80.mp3",
    "예금이 만료됐어요.": "sv-bank-82.mp3",
    "층간소음으로 곤란해요.": "sv-housing-82.mp3",
    "택배함 비밀번호를 모르겠어요.": "sv-parcels-82.mp3",
    "이 서류를 제출하면 돼요?": "sv-cityhall-82.mp3",
    "강사 선생님이 친절해요.": "sv-gym-82.mp3",
    "파일이 안 올라가요.": "sv-campus-82.mp3",
    "보호소에 가 보고 싶어요.": "sv-pets-82.mp3",
    "주차 시간을 연장할 수 있어요?": "sv-car-82.mp3",
    "고객센터 전화번호가 뭐예요?": "sv-telecom-82.mp3",
    "계곡물이 차가워요.": "sv-camping-81.mp3",
    "만기일에 다시 오면 돼요?": "sv-bank-83.mp3",
    "관리사무소 전화번호를 알려 주세요.": "sv-housing-83.mp3",
    "택배함이 꽉 찼어요.": "sv-parcels-83.mp3",
    "접수 확인 도장을 받았어요.": "sv-cityhall-83.mp3",
    "오늘 알려 주셔서 감사해요.": "sv-gym-83.mp3",
    "학생회관이 어디에 있어요?": "sv-campus-83.mp3",
    "유기견을 임시보호할 수 있어요?": "sv-pets-83.mp3",
    "정산하고 나갈게요.": "sv-car-83.mp3",
    "상담사 연결해 주세요.": "sv-telecom-83.mp3",
    "미끄러우니 조심하세요.": "sv-camping-82.mp3",
    "중도에 해지하면 어떻게 돼요?": "sv-bank-84.mp3",
    "공과금은 어떻게 내요?": "sv-housing-84.mp3",
    "배송 안내 문자가 안 와요.": "sv-parcels-84.mp3",
    "처리 결과를 문자로 받았어요.": "sv-cityhall-84.mp3",
    "내일 같은 시간에 봬요.": "sv-gym-84.mp3",
    "학생 증명서를 뽑고 싶어요.": "sv-campus-84.mp3",
    "입양 조건이 뭐예요?": "sv-pets-84.mp3",
    "차 문을 열어 주시겠어요?": "sv-car-84.mp3",
    "ARS가 복잡해요.": "sv-telecom-84.mp3",
    "해가 벌써 졌어요.": "sv-camping-83.mp3",
    "대출을 받을 수 있어요?": "sv-bank-85.mp3",
    "고지서가 집으로 와요?": "sv-housing-85.mp3",
    "수령 확인 문자를 받았어요.": "sv-parcels-85.mp3",
    "카드로 수수료를 낼 수 있어요?": "sv-cityhall-85.mp3",
    "저는 주 3회 운동해요.": "sv-gym-85.mp3",
    "재학 증명서가 필요해요.": "sv-campus-85.mp3",
    "입양 후 연락이 오나요?": "sv-pets-85.mp3",
    "안전벨트를 매 주세요.": "sv-car-85.mp3",
    "통화 잘 들려요?": "sv-telecom-85.mp3",
    "별이 정말 많아요.": "sv-camping-84.mp3",
    "대출 금리는 얼마예요?": "sv-bank-86.mp3",
    "납부 기한이 언제예요?": "sv-housing-86.mp3",
    "수령인이 서명해야 해요?": "sv-parcels-86.mp3",
    "현금만 되나요?": "sv-cityhall-86.mp3",
    "오늘은 하체 하는 날이에요.": "sv-gym-86.mp3",
    "학사 일정이 언제 나와요?": "sv-campus-86.mp3",
    "동물등록을 해야 해요.": "sv-pets-86.mp3",
    "창문 좀 내려 주세요.": "sv-car-86.mp3",
    "지금 바로 상담 가능해요?": "sv-telecom-86.mp3",
    "불멍 어때요?": "sv-camping-85.mp3",
    "서류를 더 내야 해요?": "sv-bank-87.mp3",
    "이 집을 다른 사람에게 빌려줘도 돼요?": "sv-housing-87.mp3",
    "본인 확인이 필요한가요?": "sv-parcels-87.mp3",
    "영수증을 잃어버렸어요.": "sv-cityhall-87.mp3",
    "어제 너무 무리했어요.": "sv-gym-87.mp3",
    "개강이 언제예요?": "sv-campus-87.mp3",
    "마이크로칩을 넣고 싶어요.": "sv-pets-87.mp3",
    "에어컨 좀 틀어 주세요.": "sv-car-87.mp3",
    "대리점이 몇 시까지 해요?": "sv-telecom-87.mp3",
    "같이 불멍해요.": "sv-camping-86.mp3",
    "심사는 얼마나 걸려요?": "sv-bank-88.mp3",
    "방 크기가 어느 정도예요?": "sv-housing-88.mp3",
    "현금으로 결제할 수 있어요?": "sv-parcels-88.mp3",
    "이 주소가 맞나요?": "sv-cityhall-88.mp3",
    "조금만 더 해 볼게요.": "sv-gym-88.mp3",
    "방학 동안 뭐 해요?": "sv-campus-88.mp3",
    "등록 번호를 받았어요.": "sv-pets-88.mp3",
    "목적지까지 얼마나 걸려요?": "sv-car-88.mp3",
    "오늘 문 닫았어요?": "sv-telecom-88.mp3",
    "내일 새벽에 일출 보러 가요.": "sv-camping-87.mp3",
    "문자 알림을 신청할 수 있어요?": "sv-bank-89.mp3",
    "풀옵션이에요?": "sv-housing-89.mp3",
    "카드로 내도 돼요?": "sv-parcels-89.mp3",
    "동 이름이 뭐예요?": "sv-cityhall-89.mp3",
    "도와주셔서 정말 고마워요.": "sv-gym-89.mp3",
    "다음 학기 수업을 들어야 해요.": "sv-campus-89.mp3",
    "인식표를 달았어요.": "sv-pets-89.mp3",
    "여기서 우회전해 주세요.": "sv-car-89.mp3",
    "주말에도 열어요?": "sv-telecom-89.mp3",
    "일출 시간이 몇 시예요?": "sv-camping-88.mp3",
    "앱으로도 쓸 수 있어요?": "sv-bank-90.mp3",
    "세탁기가 있어요?": "sv-housing-90.mp3",
    "현금영수증을 주세요.": "sv-parcels-90.mp3",
    "우편번호를 알려 주세요.": "sv-cityhall-90.mp3",
    "자세 좀 봐 주실래요?": "sv-gym-90.mp3",
    "졸업까지 몇 학점 남았어요?": "sv-campus-90.mp3",
    "강아지를 잃어버렸어요.": "sv-pets-90.mp3",
    "다음 사거리에서 좌회전이에요.": "sv-car-90.mp3",
    "이 근처에 대리점이 있어요?": "sv-telecom-90.mp3",
    "산 정상에서 일출을 봤어요.": "sv-camping-89.mp3",
    "앱 비밀번호를 잊어버렸어요.": "sv-bank-91.mp3",
    "냉장고는 포함이에요?": "sv-housing-91.mp3",
    "배달비는 무료인가요?": "sv-parcels-91.mp3",
    "이 서류는 어디에 제출해요?": "sv-cityhall-91.mp3",
    "여기 손목이 아파요.": "sv-gym-91.mp3",
    "학교 근처에 원룸이 많아요?": "sv-campus-91.mp3",
    "고양이가 안 돌아와요.": "sv-pets-91.mp3",
    "차가 막혀서 늦어요.": "sv-car-91.mp3",
    "유심을 다시 끼워 주세요.": "sv-telecom-91.mp3",
    "내일 일찍 출발할까요?": "sv-camping-90.mp3",
    "지점이 어디에 있어요?": "sv-bank-92.mp3",
    "관리비에 인터넷이 포함돼요?": "sv-housing-92.mp3",
    "배달 팁은 따로 내요?": "sv-parcels-92.mp3",
    "다음 단계가 뭐예요?": "sv-cityhall-92.mp3",
    "휴식 좀 가져야겠어요.": "sv-gym-92.mp3",
    "학교 앞에서 만나요.": "sv-campus-92.mp3",
    "목줄이 끊어졌어요.": "sv-pets-92.mp3",
    "차 안에서 기다릴게요.": "sv-car-92.mp3",
    "유심이 헐거워요.": "sv-telecom-92.mp3",
    "집에 가는 길이 막혀요.": "sv-camping-91.mp3",
    "주말에 여는 은행이 있어요?": "sv-bank-93.mp3",
    "방 보증금은 언제까지 내요?": "sv-housing-93.mp3",
    "주소를 복사해서 여기에 붙여 주세요.": "sv-parcels-93.mp3",
    "기간이 얼마나 남았어요?": "sv-cityhall-93.mp3",
    "마무리로 스트레칭 할게요.": "sv-gym-93.mp3",
    "같이 수업 듣자.": "sv-campus-93.mp3",
    "강아지를 찾았어요.": "sv-pets-93.mp3",
    "차에서 내려 주세요.": "sv-car-93.mp3",
    "비밀번호를 잊어버렸어요.": "sv-telecom-93.mp3",
    "차에 짐을 싣고 출발해요.": "sv-camping-92.mp3",
    "점심시간에는 쉬나요?": "sv-bank-94.mp3",
    "계약서 사본을 주세요.": "sv-housing-94.mp3",
    "주문 번호를 알려 주세요.": "sv-parcels-94.mp3",
    "벌금이 나올 수 있어요?": "sv-cityhall-94.mp3",
    "회원 카드를 가져왔어요.": "sv-gym-94.mp3",
    "교수님께 이메일을 보내야 해요.": "sv-campus-94.mp3",
    "우리 강아지가 맞아요.": "sv-pets-94.mp3",
    "차 문이 안 열려요.": "sv-car-94.mp3",
    "본인 확인을 하고 싶어요.": "sv-telecom-94.mp3",
    "즐거운 등산 되세요.": "sv-camping-93.mp3",
    "이 근처에 다른 은행이 있어요?": "sv-bank-95.mp3",
    "이 계약서를 사진으로 찍어도 돼요?": "sv-housing-95.mp3",
    "고객센터에 문의해 보세요.": "sv-parcels-95.mp3",
    "많이 도와주셔서 감사해요.": "sv-cityhall-95.mp3",
    "분실했어요.": "sv-gym-95.mp3",
    "답장이 아직 안 왔어요.": "sv-campus-95.mp3",
    "장례를 치러야 해요.": "sv-pets-95.mp3",
    "주유를 카드로 해도 돼요?": "sv-car-95.mp3",
    "친절히 도와주셔서 감사해요.": "sv-telecom-95.mp3",
    "안전하게 다녀오세요.": "sv-camping-94.mp3",
    "정말 감사합니다, 수고하셨어요.": "sv-bank-96.mp3",
    "부동산 수수료가 얼마나 나와요?": "sv-housing-96.mp3",
    "자세히 설명해 주셔서 고맙습니다.": "sv-parcels-96.mp3",
    "외국인등록증이 곧 만료돼요.": "sv-cityhall-96.mp3",
    "출입이 안 돼요.": "sv-gym-96.mp3",
    "정말 도움이 많이 됐어요.": "sv-campus-96.mp3",
    "많이 슬퍼요.": "sv-pets-96.mp3",
    "포인트 좀 적립해 주세요.": "sv-car-96.mp3",
    "유심을 살 때 신분증을 내야 해요?": "sv-telecom-96.mp3",
    "텐트가 젖었어요.": "sv-camping-95.mp3",
    "ATM 화면이 한국어만 나와요.": "sv-bank-97.mp3",
    "보증금 낸 영수증을 주세요.": "sv-housing-97.mp3",
    "택배가 다른 집에 갔어요.": "sv-parcels-97.mp3",
    "재입국 허가가 필요해요.": "sv-cityhall-97.mp3",
    "주차를 하려면 어떻게 해요?": "sv-gym-97.mp3",
    "다들 수업 끝나고 뭐 해요?": "sv-campus-97.mp3",
    "가족 같은 반려동물이에요.": "sv-pets-97.mp3",
    "세차장이 몇 시까지 해요?": "sv-car-97.mp3",
    "전화번호를 바꿀 수 있어요?": "sv-telecom-97.mp3",
    "불을 끄고 나갈게요.": "sv-camping-96.mp3",
    "카드를 넣는 곳을 모르겠어요.": "sv-bank-98.mp3",
    "이 집에서 2년 더 살고 싶어요.": "sv-housing-98.mp3",
    "택배를 잃어버린 것 같아요.": "sv-parcels-98.mp3",
    "초청장을 받을 수 있어요?": "sv-cityhall-98.mp3",
    "주차 감면이 되나요?": "sv-gym-98.mp3",
    "내일 수업 같이 들을래요?": "sv-campus-98.mp3",
    "아직도 보고 싶어요.": "sv-pets-98.mp3",
    "실내에 먼지가 많아요.": "sv-car-98.mp3",
    "로밍을 쓰지 않으려면 어떻게 해요?": "sv-telecom-98.mp3",
    "쓰레기는 다 챙겼어요?": "sv-camping-97.mp3",
    "이체 확인증을 받을 수 있어요?": "sv-bank-99.mp3",
    "집을 정리하고 나갈게요.": "sv-housing-99.mp3",
    "택배비를 아끼고 싶어요.": "sv-parcels-99.mp3",
    "가족관계를 증명해야 해요.": "sv-cityhall-99.mp3",
    "세일 중인 상품 있어요?": "sv-gym-99.mp3",
    "교재는 어디서 사요?": "sv-campus-99.mp3",
    "배변 훈련을 하고 있어요.": "sv-pets-99.mp3",
    "정비사 선생님 계세요?": "sv-car-99.mp3",
    "집에서 인터넷 속도를 확인하고 싶어요.": "sv-telecom-99.mp3",
    "등산 지도가 있어요?": "sv-camping-98.mp3",
    "환전한 돈을 다시 원화로 바꿀 수 있어요?": "sv-bank-100.mp3",
    "집 열쇠를 돌려드릴게요.": "sv-housing-100.mp3",
    "이 상자를 버려도 돼요?": "sv-parcels-100.mp3",
    "우편으로 받을 수 있어요?": "sv-cityhall-100.mp3",
    "운동 끝났습니다.": "sv-gym-100.mp3",
    "학번이 뭐예요?": "sv-campus-100.mp3",
    "산책을 좋아해요.": "sv-pets-100.mp3",
    "수리 끝나면 연락 주세요.": "sv-car-100.mp3",
    "TV 채널이 안 나와요.": "sv-telecom-100.mp3",
    "다음 주에 또 올까요?": "sv-camping-99.mp3",
    "같이 사진 한 장 찍어요.": "sv-camping-100.mp3",
    "한국어로 말해도 돼요? 제가 천천히 할게요.": "pat-greet-50-ex1.mp3",
    "한국어로 말해도 돼요? 아니면 영어로 할까요?": "pat-greet-50-ex2.mp3",
    "영수증을 받을 수 있을까요?": "pat-request-48-ex1.mp3",
    "여기서 택스 리펀드를 받을 수 있을까요?": "pat-request-48-ex2.mp3",
    "현금으로 할게요.": "pat-cafe-59-ex1.mp3",
    "현금으로 할게요, 거스름돈 있어요?": "pat-cafe-59-ex2.mp3",
    "환불 기간이 얼마예요?": "pat-shop-51-ex1.mp3",
    "환불 기간이 며칠이에요?": "pat-shop-51-ex2.mp3",
    "천천히 가 주세요.": "pat-directions-53-ex1.mp3",
    "아이가 타고 있어요. 천천히 가 주세요.": "pat-directions-53-ex2.mp3",
    "오늘 정말 행복해요.": "pat-feelings-47-ex1.mp3",
    "가족이랑 있어서 행복해요.": "pat-feelings-47-ex2.mp3",
    "너 생각이 자꾸 나.": "pat-love-50-ex1.mp3",
    "하루 종일 너 생각이 자꾸 나.": "pat-love-50-ex2.mp3",
    "오늘은 집에 일찍 갈게요.": "pat-plans-48-ex1.mp3",
    "오늘은 집에 일찍 갈게요, 피곤해서요.": "pat-plans-48-ex2.mp3",
    "이번에는 어렵네요. 다음 기회에 하죠.": "pat-polite-49-ex1.mp3",
    "다음 기회에 하죠. 미안해요.": "pat-polite-49-ex2.mp3",
    "진찰 받고 싶어요.": "pat-help-60-ex1.mp3",
    "예약했어요. 진찰 받고 싶어요.": "pat-help-60-ex2.mp3",
    "결재가 났습니다. 이제 진행하셔도 됩니다.": "pat-work-42-ex1.mp3",
    "전화번호가 기억이 안 나요. 저장해 두었나 봐요.": "pat-phone-42-ex1.mp3",
    "해열제 있어요? 아이가 열이 나요.": "pat-health-42-ex1.mp3",
    "돈을 좀 빌려 줄 수 있어요? 금요일에 갚을게요.": "pat-money-42-ex1.mp3",
    "환기 좀 시켜야겠어요. 냄새가 남아요.": "pat-home-42-ex1.mp3",
    "노래 가사로 외웠어요. 한글 발음이 쉬워요.": "pat-study-42-ex1.mp3",
    "앱이 너무 느려요. 캐시를 지워 보세요.": "pat-online-42-ex1.mp3",
    "책임이 있으신 거죠? 확인 좀 해 주세요.": "pat-complaints-42-ex1.mp3",
    "그거 나도 알아. 많이 힘들었겠다.": "pat-story-42-ex1.mp3",
    "제가 가져오는 길에 들를게요. 근처에 살아요.": "pat-suggest-42-ex1.mp3",
    "한국말 잘하시네요! 언제부터 배우셨어요?": "pat-greet-51-ex1.mp3",
    "우와, 한국말 잘하시네요!": "pat-greet-51-ex2.mp3",
    "펜 좀 빌려도 될까요?": "pat-request-49-ex1.mp3",
    "충전기 빌려도 될까요?": "pat-request-49-ex2.mp3",
    "나눠서 계산할 수 있어요?": "pat-cafe-60-ex1.mp3",
    "두 명이서 나눠서 계산할 수 있어요?": "pat-cafe-60-ex2.mp3",
    "며칠 안에 환불해야 해요?": "pat-shop-52-ex1.mp3",
    "이거 며칠 안에 환불해야 해요?": "pat-shop-52-ex2.mp3",
    "이 길로 가 주세요.": "pat-directions-54-ex1.mp3",
    "고속도로 말고 이 길로 가 주세요.": "pat-directions-54-ex2.mp3",
    "정말 감사해요.": "pat-feelings-48-ex1.mp3",
    "항상 감사해요.": "pat-feelings-48-ex2.mp3",
    "우리 매일 연락하자.": "pat-love-51-ex1.mp3",
    "우리 매일 연락하자, 약속!": "pat-love-51-ex2.mp3",
    "오늘은 휴가예요.": "pat-plans-49-ex1.mp3",
    "오늘은 휴가예요. 하루 종일 쉴 거예요.": "pat-plans-49-ex2.mp3",
    "시간이 안 돼요. 죄송해요.": "pat-polite-50-ex1.mp3",
    "이번 주는 시간이 안 돼요.": "pat-polite-50-ex2.mp3",
    "예약한 사람이에요.": "pat-help-61-ex1.mp3",
    "오후 세 시 예약한 사람이에요.": "pat-help-61-ex2.mp3",
    "반려됐으니 다시 올려 주세요. 사유를 확인해 보세요.": "pat-work-43-ex1.mp3",
    "전화 받기 어려운 상황이에요. 문자로 해요.": "pat-phone-43-ex1.mp3",
    "소화제 좀 주세요. 저녁을 많이 먹었어요.": "pat-health-43-ex1.mp3",
    "다음 주에 갚을게요. 정말 고마워요.": "pat-money-43-ex1.mp3",
    "천장에 곰팡이가 생겼어요. 닦아도 안 지워져요.": "pat-home-43-ex1.mp3",
    "한국어가 그렇게 어려워요? 저는 쓰기가 어려워요.": "pat-study-43-ex1.mp3",
    "캐시를 지워 보세요. 그래도 안 되면 다시 깔아요.": "pat-online-43-ex1.mp3",
    "변호사에게 문의하겠습니다. 공식적으로 요청할게요.": "pat-complaints-43-ex1.mp3",
    "그렇지. 사실 그게 제일 어려워.": "pat-story-43-ex1.mp3",
    "저도 갈게요. 어디에서 만나요?": "pat-suggest-43-ex1.mp3",
    "아직 많이 부족해요. 더 열심히 공부할게요.": "pat-greet-52-ex1.mp3",
    "칭찬 감사해요. 아직 많이 부족해요.": "pat-greet-52-ex2.mp3",
    "가격에 대해 여쭤봐도 될까요?": "pat-request-50-ex1.mp3",
    "배송에 대해 여쭤봐도 될까요?": "pat-request-50-ex2.mp3",
    "따로 계산해 주세요.": "pat-cafe-61-ex1.mp3",
    "저희 둘 따로 계산해 주세요.": "pat-cafe-61-ex2.mp3",
    "태그를 뗐는데 환불돼요?": "pat-shop-53-ex1.mp3",
    "한 번 입었는데 환불돼요?": "pat-shop-53-ex2.mp3",
    "오른쪽으로 가 주세요.": "pat-directions-55-ex1.mp3",
    "저 은행에서 오른쪽으로 가 주세요.": "pat-directions-55-ex2.mp3",
    "정말 고마워요.": "pat-feelings-49-ex1.mp3",
    "도와줘서 고마워요.": "pat-feelings-49-ex2.mp3",
    "카톡 답장이 늦어서 걱정했어.": "pat-love-52-ex1.mp3",
    "답장이 없어서 걱정했어.": "pat-love-52-ex2.mp3",
    "오늘 오후는 반차를 냈어요.": "pat-plans-50-ex1.mp3",
    "병원에 가야 해서 반차를 냈어요.": "pat-plans-50-ex2.mp3",
    "지금은 좀 바빠서요. 나중에 할게요.": "pat-polite-51-ex1.mp3",
    "죄송해요, 지금은 좀 바빠서요.": "pat-polite-51-ex2.mp3",
    "보험증을 가져왔어요.": "pat-help-62-ex1.mp3",
    "국민건강보험증을 가져왔어요.": "pat-help-62-ex2.mp3",
    "사내 공지를 확인해 주세요. 다음 주 일정이 바뀌었습니다.": "pat-work-44-ex1.mp3",
    "지금 통화 중이에요. 나중에 다시 걸게요.": "pat-phone-44-ex1.mp3",
    "붕대 좀 주세요. 손을 다쳤어요.": "pat-health-44-ex1.mp3",
    "갚았어요. 확인해 주세요.": "pat-money-44-ex1.mp3",
    "화장실 좀 청소해 줄래? 오늘 내 차례야.": "pat-home-44-ex1.mp3",
    "한국어가 점점 재미있어요. 배울 게 많아요.": "pat-study-44-ex1.mp3",
    "로그아웃했어요. 공용 기기라서요.": "pat-online-44-ex1.mp3",
    "소비자원에 신고하겠습니다. 자료는 다 있어요.": "pat-complaints-44-ex1.mp3",
    "그랬구나. 얼마나 속상했어?": "pat-story-44-ex1.mp3",
    "그럼 저도 낄게요. 저녁 비워 둘게요.": "pat-suggest-44-ex1.mp3",
    "제 이름은 지수예요. 지수라고 불러 주세요.": "pat-greet-53-ex1.mp3",
    "선생님 말고 그냥 수진이라고 불러 주세요.": "pat-greet-53-ex2.mp3",
    "여기서 주차해도 되는지 궁금해요.": "pat-request-51-ex1.mp3",
    "이 티켓을 환불해도 되는지 궁금해요.": "pat-request-51-ex2.mp3",
    "포인트 적립돼요?": "pat-cafe-62-ex1.mp3",
    "여기서 포인트 적립돼요?": "pat-cafe-62-ex2.mp3",
    "환불은 카드로 받아요?": "pat-shop-54-ex1.mp3",
    "환불은 현금으로 받을 수 있어요?": "pat-shop-54-ex2.mp3",
    "왼쪽으로 가 주세요.": "pat-directions-56-ex1.mp3",
    "다음 신호등에서 왼쪽으로 가 주세요.": "pat-directions-56-ex2.mp3",
    "끝나서 아쉬워요.": "pat-feelings-50-ex1.mp3",
    "그 가게 문 닫아서 아쉬워요.": "pat-feelings-50-ex2.mp3",
    "오늘 뭐 입을까?": "pat-love-53-ex1.mp3",
    "데이트인데 오늘 뭐 입을까?": "pat-love-53-ex2.mp3",
    "오후에 회의에 참석해야 해요.": "pat-plans-51-ex1.mp3",
    "내일 회의에 참석해야 해요.": "pat-plans-51-ex2.mp3",
    "나중에 다시 여쭤볼게요.": "pat-polite-52-ex1.mp3",
    "죄송해요, 나중에 다시 여쭤볼게요.": "pat-polite-52-ex2.mp3",
    "외국인 보험증은 없어요.": "pat-help-63-ex1.mp3",
    "외국인 보험증은 없어요. 전액 낼게요.": "pat-help-63-ex2.mp3",
    "공지 사항을 전달드립니다. 전 직원 대상 교육이 있습니다.": "pat-work-45-ex1.mp3",
    "부재중이에요. 문자를 남겼어요.": "pat-phone-45-ex1.mp3",
    "연고 있어요? 벌레에게 물렸어요.": "pat-health-45-ex1.mp3",
    "돈을 안 갚아요. 연락이 안 돼요.": "pat-money-45-ex1.mp3",
    "욕실이 미끄러워요. 조심히 들어가.": "pat-home-45-ex1.mp3",
    "한국어를 배운 지 얼마나 됐어요? 반 년쯤 됐어요.": "pat-study-45-ex1.mp3",
    "계정이 잠겼어요. 비밀번호를 여러 번 틀렸어요.": "pat-online-45-ex1.mp3",
    "신고할게요. 증거도 다 있어요.": "pat-complaints-45-ex1.mp3",
    "그랬어요? 처음 듣는 얘기네요.": "pat-story-45-ex1.mp3",
    "이번엔 제가 살게요. 지난번에 받았으니까요.": "pat-suggest-45-ex1.mp3",
    "이름 불러도 돼요? 아니면 선생님이라고 할까요?": "pat-greet-54-ex1.mp3",
    "편하게 이름 불러도 돼요?": "pat-greet-54-ex2.mp3",
    "내일까지 답장 주시면 좋겠어요.": "pat-request-52-ex1.mp3",
    "조용히 해 주시면 좋겠어요.": "pat-request-52-ex2.mp3",
    "쿠폰 쓸 수 있어요?": "pat-cafe-63-ex1.mp3",
    "이 쿠폰 여기서 쓸 수 있어요?": "pat-cafe-63-ex2.mp3",
    "온라인으로 환불 신청했어요.": "pat-shop-55-ex1.mp3",
    "어제 온라인으로 환불 신청했어요.": "pat-shop-55-ex2.mp3",
    "직진해 주세요.": "pat-directions-57-ex1.mp3",
    "신호등까지 직진해 주세요.": "pat-directions-57-ex2.mp3",
    "먼저 간다고 안 말해 줘서 섭섭해요.": "pat-feelings-51-ex1.mp3",
    "연락이 없어서 섭섭해요.": "pat-feelings-51-ex2.mp3",
    "오늘 너무 멋져 보여요.": "pat-love-54-ex1.mp3",
    "그 옷 입으니까 오늘 너무 멋져 보여요.": "pat-love-54-ex2.mp3",
    "시간이 됐으니 회의를 시작할게요.": "pat-plans-52-ex1.mp3",
    "다 모였으면 회의를 시작할게요.": "pat-plans-52-ex2.mp3",
    "혼자서는 무리예요.": "pat-polite-53-ex1.mp3",
    "시간 안에 혼자서는 무리예요.": "pat-polite-53-ex2.mp3",
    "영어 할 수 있는 분 계세요?": "pat-help-64-ex1.mp3",
    "영어 할 수 있는 분 계세요? 통역이 필요해요.": "pat-help-64-ex2.mp3",
    "출장 일정이 확정됐어요. 화요일 아침 출발입니다.": "pat-work-46-ex1.mp3",
    "통화 연결음이 안 들려요. 다시 걸어 볼게요.": "pat-phone-46-ex1.mp3",
    "안약 있어요? 눈이 건조해서요.": "pat-health-46-ex1.mp3",
    "돈을 보내 달라고 했어요. 아직 확인이 안 돼요.": "pat-money-46-ex1.mp3",
    "수건 좀 가져다 줄래? 방에 있어.": "pat-home-46-ex1.mp3",
    "수업을 빠지면 안 돼요. 출석이 중요해요.": "pat-study-46-ex1.mp3",
    "비밀번호를 바꿔 주세요. 정기적으로 바꾸는 게 좋아요.": "pat-online-46-ex1.mp3",
    "리뷰에 쓸게요. 실제 경험을 적을게요.": "pat-complaints-46-ex1.mp3",
    "그랬군요. 다음부터는 조심하세요.": "pat-story-46-ex1.mp3",
    "다음에 제가 대접할게요. 기대해 주세요.": "pat-suggest-46-ex1.mp3",
    "두 분은 어디서 알게 됐어요?": "pat-greet-55-ex1.mp3",
    "그 회사는 어디서 알게 됐어요?": "pat-greet-55-ex2.mp3",
    "지금 출발하는 게 낫겠어요.": "pat-request-53-ex1.mp3",
    "먼저 물어보는 게 낫겠어요.": "pat-request-53-ex2.mp3",
    "얼음 더 주세요.": "pat-cafe-64-ex1.mp3",
    "아이스 아메리카노에 얼음 더 주세요.": "pat-cafe-64-ex2.mp3",
    "주문한 게 안 왔어요.": "pat-shop-56-ex1.mp3",
    "어제 주문한 게 아직 안 왔어요.": "pat-shop-56-ex2.mp3",
    "길이 막혀요.": "pat-directions-58-ex1.mp3",
    "지금 퇴근 시간이라 길이 막혀요.": "pat-directions-58-ex2.mp3",
    "뭘 살지 고민이에요.": "pat-feelings-52-ex1.mp3",
    "어디로 갈지 고민이에요.": "pat-feelings-52-ex2.mp3",
    "오늘 머리 예쁘네요.": "pat-love-55-ex1.mp3",
    "머리 바꿨어요? 오늘 머리 예쁘네요.": "pat-love-55-ex2.mp3",
    "회의는 여기까지 하겠습니다.": "pat-plans-53-ex1.mp3",
    "오늘 회의는 여기까지 하겠습니다.": "pat-plans-53-ex2.mp3",
    "지금은 방법이 없어요.": "pat-polite-54-ex1.mp3",
    "제가 할 수 있는 방법이 없어요.": "pat-polite-54-ex2.mp3",
    "죄송해요, 한국어를 잘 못해서요.": "pat-help-65-ex1.mp3",
    "천천히 말해 주세요. 한국어를 잘 못해서요.": "pat-help-65-ex2.mp3",
    "출장 보고서를 제출했어요. 비용 영수증도 같이 냈습니다.": "pat-work-47-ex1.mp3",
    "통화료가 부과돼요? 이 번호는 무료라고 들었어요.": "pat-phone-47-ex1.mp3",
    "멀미약 주세요. 내일 배를 타요.": "pat-health-47-ex1.mp3",
    "송금이 됐는지 확인하고 싶어요. 어제 보냈습니다.": "pat-money-47-ex1.mp3",
    "화장지는 다 떨어졌어요. 편의점에서 사 올게요.": "pat-home-47-ex1.mp3",
    "수업에 늦었어요. 죄송합니다.": "pat-study-47-ex1.mp3",
    "2단계 인증을 켜 주세요. 안전해집니다.": "pat-online-47-ex1.mp3",
    "다시는 안 쓸 거예요. 너무 실망했어요.": "pat-complaints-47-ex1.mp3",
    "어쩌다 그렇게 됐어요? 자세히 말해 주세요.": "pat-story-47-ex1.mp3",
    "뭐 먹을까요? 매운 거 괜찮아요?": "pat-suggest-47-ex1.mp3",
    "이쪽은 제 친구예요. 대학교 동기예요.": "pat-greet-56-ex1.mp3",
    "이쪽은 제 친구예요. 같은 회사에서 일해요.": "pat-greet-56-ex2.mp3",
    "여기서 사진 찍어도 좋아요?": "pat-request-54-ex1.mp3",
    "이거 가져가도 좋아요?": "pat-request-54-ex2.mp3",
    "뜨거운 물 좀 주세요.": "pat-cafe-65-ex1.mp3",
    "차 우릴 뜨거운 물 좀 주세요.": "pat-cafe-65-ex2.mp3",
    "배송 조회하고 싶어요.": "pat-shop-57-ex1.mp3",
    "제 주문 배송 조회하고 싶어요.": "pat-shop-57-ex2.mp3",
    "근처에 세워 주세요.": "pat-directions-59-ex1.mp3",
    "편의점 근처에 세워 주세요.": "pat-directions-59-ex2.mp3",
    "나가기 귀찮아요.": "pat-feelings-53-ex1.mp3",
    "설거지하기 귀찮아요.": "pat-feelings-53-ex2.mp3",
    "목소리가 좋아요.": "pat-love-56-ex1.mp3",
    "노래할 때 목소리가 좋아요.": "pat-love-56-ex2.mp3",
    "자료를 미리 보내 드릴게요.": "pat-plans-54-ex1.mp3",
    "회의 전에 자료를 미리 보내 드릴게요.": "pat-plans-54-ex2.mp3",
    "죄송하지만 그건 제 권한이 아니에요.": "pat-polite-55-ex1.mp3",
    "그건 제 권한이 아니어서 도와드리기 어려워요.": "pat-polite-55-ex2.mp3",
    "이것 좀 읽어 주시겠어요?": "pat-help-66-ex1.mp3",
    "안내문이에요. 이것 좀 읽어 주시겠어요?": "pat-help-66-ex2.mp3",
    "휴가를 신청하고 싶어요. 다음 주 목요일이요.": "pat-work-48-ex1.mp3",
    "무료 통화 앱으로 걸어요. 해외에 계셔서요.": "pat-phone-48-ex1.mp3",
    "비타민 있어요? 피곤할 때 좋은 걸로요.": "pat-health-48-ex1.mp3",
    "이체 한도를 늘려 주세요. 전세금을 보내야 해요.": "pat-money-48-ex1.mp3",
    "변기 뚜껑 닫아 주세요. 위생에 좋아요.": "pat-home-48-ex1.mp3",
    "수업을 재미있게 들었어요. 선생님이 친절해요.": "pat-study-48-ex1.mp3",
    "개인정보가 유출됐대요. 비밀번호를 바로 바꿨어요.": "pat-online-48-ex1.mp3",
    "정말 실망했어요. 기대가 컸거든요.": "pat-complaints-48-ex1.mp3",
    "그게 언제였어요? 작년쯤이었나요?": "pat-story-48-ex1.mp3",
    "매운 거 괜찮아요? 떡볶이 어때요?": "pat-suggest-48-ex1.mp3",
    "간단하게 제 소개를 할게요.": "pat-greet-57-ex1.mp3",
    "제 소개를 할게요. 저는 한국어를 배우는 민호예요.": "pat-greet-57-ex2.mp3",
    "여기에 서명해 주셔야 해요.": "pat-request-55-ex1.mp3",
    "오늘까지 내 주셔야 해요.": "pat-request-55-ex2.mp3",
    "수저 좀 주세요.": "pat-cafe-67-ex1.mp3",
    "수저랑 젓가락 좀 주세요.": "pat-cafe-67-ex2.mp3",
    "포장이 망가져서 왔어요.": "pat-shop-58-ex1.mp3",
    "박스가 찢어져서 왔어요.": "pat-shop-58-ex2.mp3",
    "오른쪽에 세워 주세요.": "pat-directions-60-ex1.mp3",
    "저 카페 앞 오른쪽에 세워 주세요.": "pat-directions-60-ex2.mp3",
    "요즘 좀 힘들어요.": "pat-feelings-54-ex1.mp3",
    "일이 너무 많아서 힘들어요.": "pat-feelings-54-ex2.mp3",
    "웃는 얼굴이 예뻐요.": "pat-love-57-ex1.mp3",
    "웃는 얼굴이 정말 예뻐요.": "pat-love-57-ex2.mp3",
    "이 일 좀 부탁드려도 될까요?": "pat-plans-55-ex1.mp3",
    "급한 일인데 이 일 좀 부탁드려도 될까요?": "pat-plans-55-ex2.mp3",
    "담당자에게 물어봐 주세요.": "pat-polite-56-ex1.mp3",
    "이 일은 담당자에게 물어봐 주세요.": "pat-polite-56-ex2.mp3",
    "여기 어떻게 써요?": "pat-help-67-ex1.mp3",
    "이 양식에 어떻게 써요?": "pat-help-67-ex2.mp3",
    "반차를 쓸 수 있을까요? 오후에 병원에 가야 해서요.": "pat-work-49-ex1.mp3",
    "국제 전화 걸어 드릴게요. 번호를 알려 주세요.": "pat-phone-49-ex1.mp3",
    "마스크 있어요? 미세먼지가 심해서요.": "pat-health-49-ex1.mp3",
    "수수료가 얼마예요? 면제되는 방법이 있나요?": "pat-money-49-ex1.mp3",
    "물 좀 틀어 놔 주세요. 설거지할게요.": "pat-home-49-ex1.mp3",
    "선생님이 설명을 잘해요. 이해가 잘 돼요.": "pat-study-49-ex1.mp3",
    "이 링크는 위험해요. 누르지 마세요.": "pat-online-49-ex1.mp3",
    "기대가 컸는데요. 조금 아쉽네요.": "pat-complaints-49-ex1.mp3",
    "어디서였어요? 그 식당 이름이 뭐예요?": "pat-story-49-ex1.mp3",
    "아무거나 좋아요. 편한 걸로 정해요.": "pat-suggest-49-ex1.mp3",
    "그 색깔 정말 잘 어울려요.": "pat-greet-58-ex1.mp3",
    "두 분 정말 잘 어울려요.": "pat-greet-58-ex2.mp3",
    "여기에 이름을 쓰면 돼요.": "pat-request-56-ex1.mp3",
    "이 버튼을 누르면 돼요.": "pat-request-56-ex2.mp3",
    "화장실 비밀번호 뭐예요?": "pat-cafe-68-ex1.mp3",
    "화장실 비밀번호가 있네요. 뭐예요?": "pat-cafe-68-ex2.mp3",
    "내용물이 빠졌어요.": "pat-shop-59-ex1.mp3",
    "주문한 것 중에 하나가 빠졌어요.": "pat-shop-59-ex2.mp3",
    "다음 신호등에서 세워 주세요.": "pat-directions-61-ex1.mp3",
    "모퉁이에서 세워 주세요.": "pat-directions-61-ex2.mp3",
    "계단을 올라왔더니 숨이 차요.": "pat-feelings-55-ex1.mp3",
    "빨리 뛰어서 숨이 차요.": "pat-feelings-55-ex2.mp3",
    "너랑 있으면 시간이 빨리 가.": "pat-love-59-ex1.mp3",
    "너랑 있으면 시간이 빨리 가서 아쉬워.": "pat-love-59-ex2.mp3",
    "제가 맡아서 할게요.": "pat-plans-56-ex1.mp3",
    "걱정하지 마세요. 제가 맡아서 할게요.": "pat-plans-56-ex2.mp3",
    "그렇게는 못 해요.": "pat-polite-58-ex1.mp3",
    "미안하지만 그렇게는 못 해요.": "pat-polite-58-ex2.mp3",
    "서류를 작성해야 해요.": "pat-help-68-ex1.mp3",
    "입국 서류를 작성해야 해요.": "pat-help-68-ex2.mp3",
    "내일은 재택근무입니다. 오전 회의는 온라인으로 할게요.": "pat-work-50-ex1.mp3",
    "수신자 부담으로 걸어요. 지금 돈이 없어서요.": "pat-phone-50-ex1.mp3",
    "예약을 좀 하고 싶어요. 이번 주 금요일은 되나요?": "pat-health-50-ex1.mp3",
    "환율이 좋네요. 오늘 바꾸는 게 낫겠어요.": "pat-money-50-ex1.mp3",
    "수도가 얼었어요. 온도를 높아야 해요.": "pat-home-50-ex1.mp3",
    "질문 있어요, 선생님. 여기 있는 예문이요.": "pat-study-50-ex1.mp3",
    "사기 사이트예요. 돈을 보내면 안 돼요.": "pat-online-50-ex1.mp3",
    "조금 아쉬워요. 원래 맛이 그렇진 않았어요.": "pat-complaints-50-ex1.mp3",
    "누구랑 같이 갔어요? 가족들이랑요.": "pat-story-50-ex1.mp3",
    "다 먹을 수 있는 거로 해요. 맵지 않은 걸로요.": "pat-suggest-50-ex1.mp3",
    "오늘도 좋은 하루 보내세요!": "pat-greet-59-ex1.mp3",
    "고마워요. 오늘도 좋은 하루 보내세요.": "pat-greet-59-ex2.mp3",
    "사진 좀 부탁할 수 있어요?": "pat-request-57-ex1.mp3",
    "깜빡하고 돈을 안 가져왔는데 좀 부탁할 수 있어요?": "pat-request-57-ex2.mp3",
    "자리 바꿔도 돼요?": "pat-cafe-70-ex1.mp3",
    "저기 창가 쪽으로 자리 바꿔도 돼요?": "pat-cafe-70-ex2.mp3",
    "교환할 때 돈을 더 내야 해요?": "pat-shop-60-ex1.mp3",
    "더 비싼 걸로 교환할 때 돈을 더 내야 해요?": "pat-shop-60-ex2.mp3",
    "여기서 내려서 걸어갈게요.": "pat-directions-62-ex1.mp3",
    "막히니까 여기서 내려서 걸어갈게요.": "pat-directions-62-ex2.mp3",
    "목이 말라요.": "pat-feelings-56-ex1.mp3",
    "너무 걸어서 목이 말라요.": "pat-feelings-56-ex2.mp3",
    "너랑 있으면 편해.": "pat-love-60-ex1.mp3",
    "너랑 있으면 편해서 좋아.": "pat-love-60-ex2.mp3",
    "이 일은 제가 할게요.": "pat-plans-57-ex1.mp3",
    "이 일은 제가 할게요, 보고서 써 주세요.": "pat-plans-57-ex2.mp3",
    "예약 없이는 안 돼요.": "pat-polite-59-ex1.mp3",
    "오늘은 예약 없이는 안 돼요.": "pat-polite-59-ex2.mp3",
    "여권 사본이 있어요.": "pat-help-69-ex1.mp3",
    "다행히 여권 사본이 있어요.": "pat-help-69-ex2.mp3",
    "교대 근무를 바꿀 수 있어요? 금요일이 급한 일이 생겼어요.": "pat-work-51-ex1.mp3",
    "음성 메시지를 남겨 주세요. 삐 소리 후에 말씀하세요.": "pat-phone-51-ex1.mp3",
    "오늘 진료할 수 있어요? 갑자기 아파서요.": "pat-health-51-ex1.mp3",
    "환율이 많이 올랐어요. 달러로 바꾸기 어렵네요.": "pat-money-51-ex1.mp3",
    "싱크대 하수구 냄새가 심해요. 배수구를 청소해 주세요.": "pat-home-51-ex1.mp3",
    "이 부분을 다시 설명해 주세요. 예문이 헷갈려요.": "pat-study-51-ex1.mp3",
    "환불해 주세요. 잘못 결제했어요.": "pat-online-51-ex1.mp3",
    "정말 화가 나요. 계속 무시당했어요.": "pat-complaints-51-ex1.mp3",
    "혼자 갔어요? 저는 혼자 여행하는 걸 좋아해요.": "pat-story-51-ex1.mp3",
    "음식 알레르기가 있어요. 땅콩은 빼 주세요.": "pat-suggest-51-ex1.mp3",
    "좋은 하루 되세요! 다음에 또 올게요.": "pat-greet-60-ex1.mp3",
    "수고하셨어요. 좋은 하루 되세요.": "pat-greet-60-ex2.mp3",
    "내일 꼭 와 주실 거죠?": "pat-request-58-ex1.mp3",
    "이 사실은 비밀로 해 주실 거죠?": "pat-request-58-ex2.mp3",
    "이 자리 비어 있어요?": "pat-cafe-71-ex1.mp3",
    "여기 자리 비어 있어요?": "pat-cafe-71-ex2.mp3",
    "이 사이즈가 다 팔렸어요.": "pat-shop-61-ex1.mp3",
    "인기 상품이 다 팔렸어요.": "pat-shop-61-ex2.mp3",
    "목적지까지 얼마나 남았어요?": "pat-directions-63-ex1.mp3",
    "호텔까지 얼마나 남았어요?": "pat-directions-63-ex2.mp3",
    "약속을 깜빡했어요.": "pat-feelings-57-ex1.mp3",
    "지갑을 집에 두고 온 걸 깜빡했어요.": "pat-feelings-57-ex2.mp3",
    "너랑 얘기하면 재미있어.": "pat-love-61-ex1.mp3",
    "너랑 얘기하면 재미있어서 시간 가는 줄 몰라.": "pat-love-61-ex2.mp3",
    "힘드시면 제가 도와드릴게요.": "pat-plans-58-ex1.mp3",
    "이사하는 날 도와드릴게요.": "pat-plans-58-ex2.mp3",
    "그 부분은 말씀을 삼가겠습니다.": "pat-polite-60-ex1.mp3",
    "죄송하지만 말씀을 삼가겠습니다.": "pat-polite-60-ex2.mp3",
    "영사관에 연락해야 해요.": "pat-help-70-ex1.mp3",
    "여권을 잃어버려서 영사관에 연락해야 해요.": "pat-help-70-ex2.mp3",
    "야근해야 할 것 같아요. 마감이 내일이라서요.": "pat-work-52-ex1.mp3",
    "음성 사서함이 꽉 찼어요. 비워야 해요.": "pat-phone-52-ex1.mp3",
    "접수하고 싶어요. 처음 왔습니다.": "pat-health-52-ex1.mp3",
    "얼마나 환전할까요? 일주일 쓸 만큼이요.": "pat-money-52-ex1.mp3",
    "전등이 깜빡여요. 새 전구로 바꿔야 해요.": "pat-home-52-ex1.mp3",
    "칠판에 써 주시겠어요? 철자를 보고 싶어요.": "pat-study-52-ex1.mp3",
    "카드 취소해 주세요. 주문이 마음에 안 들어서요.": "pat-online-52-ex1.mp3",
    "좀 짜증 나요. 계속 전화가 끊겨요.": "pat-complaints-52-ex1.mp3",
    "그거 어땠어요? 괜찮았어요?": "pat-story-52-ex1.mp3",
    "채식으로 할 수 있어요? 고기 없이요.": "pat-suggest-52-ex1.mp3",
    "날씨가 추워요. 감기 조심하세요.": "pat-greet-61-ex1.mp3",
    "오늘 많이 추우니까 감기 조심하세요.": "pat-greet-61-ex2.mp3",
    "이거 확인해 주세요, 시간 있으실 때.": "pat-request-59-ex1.mp3",
    "답장은 시간 있으실 때 해 주세요.": "pat-request-59-ex2.mp3",
    "예약 시간보다 일찍 왔어요. 들어가도 돼요?": "pat-cafe-72-ex1.mp3",
    "예약 시간보다 일찍 왔는데 기다릴게요.": "pat-cafe-72-ex2.mp3",
    "입고되면 알려 주세요.": "pat-shop-62-ex1.mp3",
    "재입고되면 문자로 알려 주세요.": "pat-shop-62-ex2.mp3",
    "여기가 서울역 맞아요?": "pat-directions-64-ex1.mp3",
    "여기가 버스 정류장 맞아요?": "pat-directions-64-ex2.mp3",
    "생각났어요! 이름이 뭐였는지.": "pat-feelings-58-ex1.mp3",
    "아, 생각났어요. 그때 뵌 분이에요.": "pat-feelings-58-ex2.mp3",
    "이번엔 내가 살게요.": "pat-love-62-ex1.mp3",
    "저번에 사 주셨으니까 이번엔 내가 살게요.": "pat-love-62-ex2.mp3",
    "언제까지 끝내면 돼요?": "pat-plans-59-ex1.mp3",
    "이 일 언제까지 끝내면 돼요?": "pat-plans-59-ex2.mp3",
    "조심스럽게 말씀드리면, 어렵습니다.": "pat-polite-61-ex1.mp3",
    "조심스럽게 말씀드리면, 다시 검토가 필요합니다.": "pat-polite-61-ex2.mp3",
    "대사관 전화번호를 아세요?": "pat-help-71-ex1.mp3",
    "제 대사관 전화번호를 아세요?": "pat-help-71-ex2.mp3",
    "오늘은 정시에 퇴근할게요. 내일 아침에 이어서 할게요.": "pat-work-53-ex1.mp3",
    "문자 차단을 해 뒀어요. 이제 안 와요.": "pat-phone-53-ex1.mp3",
    "처음 왔어요. 외국인이라 서류가 필요할 수 있어요.": "pat-health-53-ex1.mp3",
    "통장 잔액이 모자라요. 다른 카드로 해 볼게요.": "pat-money-53-ex1.mp3",
    "전구를 갈아 줘. 어두워서 안 보여.": "pat-home-53-ex1.mp3",
    "오늘 수업은 뭐예요? 문법 복습인가요?": "pat-study-53-ex1.mp3",
    "환불이 안 됐어요. 일주일이 지났어요.": "pat-online-53-ex1.mp3",
    "너무 짜증 나요. 이렇게 기다린 적이 없어요.": "pat-complaints-53-ex1.mp3",
    "재미있었어요? 다음에 저도 가 보고 싶어요.": "pat-story-53-ex1.mp3",
    "대신 다른 데 어때요? 조용한 데로요.": "pat-suggest-53-ex1.mp3",
    "멀리 가시니까 몸 조심하세요.": "pat-greet-62-ex1.mp3",
    "비가 많이 온대요. 몸 조심하세요.": "pat-greet-62-ex2.mp3",
    "물이 한 잔 더 필요한데요.": "pat-request-60-ex1.mp3",
    "도움이 필요한데요.": "pat-request-60-ex2.mp3",
    "제 예약 시간이 몇 시예요?": "pat-cafe-73-ex1.mp3",
    "예약 시간이 몇 시였죠?": "pat-cafe-73-ex2.mp3",
    "예약 구매할 수 있어요?": "pat-shop-63-ex1.mp3",
    "다음 모델 예약 구매할 수 있어요?": "pat-shop-63-ex2.mp3",
    "시청역이 여기예요?": "pat-directions-65-ex1.mp3",
    "홍대입구역이 여기예요?": "pat-directions-65-ex2.mp3",
    "글쎄요, 잘 모르겠어요.": "pat-feelings-60-ex1.mp3",
    "글쎄요, 다시 생각해 볼게요.": "pat-feelings-60-ex2.mp3",
    "다음 데이트는 언제예요?": "pat-love-63-ex1.mp3",
    "다음 데이트는 언제예요? 이번 주말은 어때요?": "pat-love-63-ex2.mp3",
    "오늘 안으로 끝낼게요.": "pat-plans-60-ex1.mp3",
    "걱정하지 마세요. 오늘 안으로 끝낼게요.": "pat-plans-60-ex2.mp3",
    "기분 상하게 해서 죄송해요.": "pat-polite-62-ex1.mp3",
    "말이 좀 거칠었어요. 기분 상하게 해서 죄송해요.": "pat-polite-62-ex2.mp3",
    "신고서를 써야 해요.": "pat-help-72-ex1.mp3",
    "분실 신고서를 써야 해요.": "pat-help-72-ex2.mp3",
    "퇴근 전에 확인해 주세요. 제가 오후에 퇴근해요.": "pat-work-54-ex1.mp3",
    "번호를 차단했어요. 다시 연락 안 올 거예요.": "pat-phone-54-ex1.mp3",
    "보험증을 보여 주세요. 주민등록번호가 있어요.": "pat-health-54-ex1.mp3",
    "카드가 한도 초과예요. 현금으로 낼게요.": "pat-money-54-ex1.mp3",
    "의자가 삐걱거려요. 기름 좀 칠까요?": "pat-home-54-ex1.mp3",
    "오늘 배운 것을 정리할게요. 노트에 적어요.": "pat-study-54-ex1.mp3",
    "고객센터에 문의했어요. 답을 기다리고 있어요.": "pat-online-54-ex1.mp3",
    "화를 내려는 게 아니에요. 상황을 알고 싶어서요.": "pat-complaints-54-ex1.mp3",
    "좋았어요. 생각보다 훨씬 좋았어요.": "pat-story-54-ex1.mp3",
    "다른 곳으로 가요. 여기는 사람이 너무 많아요.": "pat-suggest-54-ex1.mp3",
    "이따 봐요! 점심 때 봐요.": "pat-greet-63-ex1.mp3",
    "그럼 이따 봐요.": "pat-greet-63-ex2.mp3",
    "주소를 다시 확인해 주실 수 있을까요?": "pat-request-61-ex1.mp3",
    "조금만 큰 소리로 말씀해 주실 수 있을까요?": "pat-request-61-ex2.mp3",
    "예약 이름을 바꿀 수 있어요?": "pat-cafe-74-ex1.mp3",
    "예약 이름을 친구 이름으로 바꿀 수 있어요?": "pat-cafe-74-ex2.mp3",
    "계산대가 어디예요?": "pat-shop-64-ex1.mp3",
    "계산대가 어디예요? 저기예요?": "pat-shop-64-ex2.mp3",
    "몇 번 출구로 나가야 해요?": "pat-directions-66-ex1.mp3",
    "강남역 몇 번 출구로 나가야 해요?": "pat-directions-66-ex2.mp3",
    "아마도요. 내일 비가 올 것 같아요.": "pat-feelings-61-ex1.mp3",
    "아마도요. 그랬던 것 같아요.": "pat-feelings-61-ex2.mp3",
    "만난 지 얼마 안 됐어요.": "pat-love-64-ex1.mp3",
    "만난 지 얼마 안 됐는데 너무 잘 맞아요.": "pat-love-64-ex2.mp3",
    "내일까지 보내 드리겠습니다.": "pat-plans-61-ex1.mp3",
    "오전 중으로 보내 드리겠습니다.": "pat-plans-61-ex2.mp3",
    "그러게요. 제가 좀 더 조심했어야 했어요.": "pat-polite-63-ex1.mp3",
    "그러게요, 다음부터 잘할게요.": "pat-polite-63-ex2.mp3",
    "도난 신고를 하고 싶어요.": "pat-help-73-ex1.mp3",
    "가방을 잃어버려서 도난 신고를 하고 싶어요.": "pat-help-73-ex2.mp3",
    "출근 시간에 늦어서 죄송합니다. 지하철이 지연됐어요.": "pat-work-55-ex1.mp3",
    "스팸 문자를 차단했어요. 링크를 누르지 마세요.": "pat-phone-55-ex1.mp3",
    "진료비를 계산해 주세요. 카드로 낼게요.": "pat-health-55-ex1.mp3",
    "결제가 거절됐어요. 해외 결제가 막혀 있나 봐요.": "pat-money-55-ex1.mp3",
    "문이 잘 안 닫혀요. 고무 패킹을 바꿔야 해요.": "pat-home-55-ex1.mp3",
    "노트에 적어도 돼요? 중요한 부분만요.": "pat-study-55-ex1.mp3",
    "채팅 상담을 하고 싶어요. 빠르게 답 받고 싶어요.": "pat-online-55-ex1.mp3",
    "감정적으로 말한 건 아니에요. 해결만 되면 돼요.": "pat-complaints-55-ex1.mp3",
    "그저 그랬어요. 기대만큼은 아니었어요.": "pat-story-55-ex1.mp3",
    "그거 괜찮네요. 저도 그게 좋겠어요.": "pat-suggest-55-ex1.mp3",
    "다음에 또 봐요!": "pat-greet-64-ex1.mp3",
    "오늘 즐거웠어요. 다음에 또 봐요.": "pat-greet-64-ex2.mp3",
    "제 짐을 찾아 주세요.": "pat-request-62-ex1.mp3",
    "이 이름으로 예약된 것을 찾아 주세요.": "pat-request-62-ex2.mp3",
    "포장 주문인데요. 이름은 박지훈이에요.": "pat-cafe-76-ex1.mp3",
    "모바일로 포장 주문했는데요.": "pat-cafe-76-ex2.mp3",
    "면세점에서 살 수 있어요?": "pat-shop-65-ex1.mp3",
    "면세점에서 살 수 있어요? 가격이 궁금해요.": "pat-shop-65-ex2.mp3",
    "이쪽 출구가 맞아요?": "pat-directions-67-ex1.mp3",
    "이쪽 출구가 맞아요? 표에 3번이라고 떴어요.": "pat-directions-67-ex2.mp3",
    "당연하죠! 제가 도와드려야지요.": "pat-feelings-62-ex1.mp3",
    "당연하죠, 뭘요.": "pat-feelings-62-ex2.mp3",
    "사귄 지 일 년 됐어요.": "pat-love-65-ex1.mp3",
    "우리 사귄 지 일 년 됐어요.": "pat-love-65-ex2.mp3",
    "진행 상황을 알려 주세요.": "pat-plans-62-ex1.mp3",
    "일주일에 한 번 진행 상황을 알려 주세요.": "pat-plans-62-ex2.mp3",
    "제가 너무 예민했나 봐요. 미안해요.": "pat-polite-64-ex1.mp3",
    "기분이 안 좋아서 제가 너무 예민했나 봐요.": "pat-polite-64-ex2.mp3",
    "누군가 제 가방을 가져갔어요.": "pat-help-74-ex1.mp3",
    "잠깐 자리를 비운 사이 누군가 제 가방을 가져갔어요.": "pat-help-74-ex2.mp3",
    "거래처와 연락이 닿지 않아요. 다른 번호로 걸어 볼게요.": "pat-work-56-ex1.mp3",
    "링크를 누르지 마세요. 사기 문자일 수 있어요.": "pat-phone-56-ex1.mp3",
    "진료비 영수증 주세요. 보험사에 낼 거예요.": "pat-health-56-ex1.mp3",
    "이중으로 결제됐어요. 하나는 취소해 주세요.": "pat-money-56-ex1.mp3",
    "초인종이 눌렸어요. 택배일 거예요.": "pat-home-56-ex1.mp3",
    "필기를 잘 못 해요. 선생님 자료를 주실 수 있나요?": "pat-study-56-ex1.mp3",
    "전화 상담이 가능해요? 야간에도 되나요?": "pat-online-56-ex1.mp3",
    "한 번만 봐 주세요. 실수였습니다.": "pat-complaints-56-ex1.mp3",
    "별로였어요. 다시 안 갈 것 같아요.": "pat-story-56-ex1.mp3",
    "좋은 생각이에요. 그렇게 해요.": "pat-suggest-56-ex1.mp3",
    "저는 먼저 가볼게요. 다들 즐거운 시간 보내세요.": "pat-greet-65-ex1.mp3",
    "늦어서 죄송해요, 먼저 가볼게요.": "pat-greet-65-ex2.mp3",
    "계산서를 준비해 주세요.": "pat-request-63-ex1.mp3",
    "내일 회의 자료를 준비해 주세요.": "pat-request-63-ex2.mp3",
    "제 주문 번호가 몇 번이에요?": "pat-cafe-77-ex1.mp3",
    "주문 번호가 몇 번인지 알려 주세요.": "pat-cafe-77-ex2.mp3",
    "택스 리펀드 받을 수 있어요?": "pat-shop-66-ex1.mp3",
    "여기서 택스 리펀드 받을 수 있어요?": "pat-shop-66-ex2.mp3",
    "출구에 엘리베이터 있어요?": "pat-directions-68-ex1.mp3",
    "이 출구에 엘리베이터 있어요?": "pat-directions-68-ex2.mp3",
    "그럼요, 얼마든지요.": "pat-feelings-63-ex1.mp3",
    "그럼요! 바로 해 드릴게요.": "pat-feelings-63-ex2.mp3",
    "소개팅 해 줄까요?": "pat-love-66-ex1.mp3",
    "좋은 사람 있으면 소개팅 해 줄까요?": "pat-love-66-ex2.mp3",
    "확인해 보고 알려 드릴게요.": "pat-plans-63-ex1.mp3",
    "담당자에게 확인해 보고 알려 드릴게요.": "pat-plans-63-ex2.mp3",
    "화를 내서 미안해요.": "pat-polite-65-ex1.mp3",
    "어제 화를 내서 미안해요.": "pat-polite-65-ex2.mp3",
    "카드를 잃어버렸어요.": "pat-help-75-ex1.mp3",
    "신용카드를 잃어버렸어요.": "pat-help-75-ex2.mp3",
    "고객사에서 연락이 왔어요. 납기를 앞당길 수 있냐고 합니다.": "pat-work-57-ex1.mp3",
    "모르는 번호는 받지 마세요. 보이스피싱이 많아요.": "pat-phone-57-ex1.mp3",
    "대기 시간이 얼마예요? 사람이 많네요.": "pat-health-57-ex1.mp3",
    "환불은 언제 돼요? 카드로는 3일 걸린다고요.": "pat-money-57-ex1.mp3",
    "택배 기사님이 왔어요. 문 앞에 있어요.": "pat-home-57-ex1.mp3",
    "수업 자료를 받을 수 있어요? 지난번에 결석했어요.": "pat-study-57-ex1.mp3",
    "1:1 문의를 넣었어요. 사진을 첨부했어요.": "pat-online-57-ex1.mp3",
    "다음부터는 안 그럴 거예요. 조심할게요.": "pat-complaints-57-ex1.mp3",
    "다시 가고 싶어요. 가격도 괜찮았어요.": "pat-story-57-ex1.mp3",
    "그거 좋은데요? 저도 가 보고 싶었어요.": "pat-suggest-57-ex1.mp3",
    "나 먼저 가요! 내일 봐.": "pat-greet-66-ex1.mp3",
    "바빠서 먼저 가요. 미안해요.": "pat-greet-66-ex2.mp3",
    "주소를 문자로 보내 주세요.": "pat-request-64-ex1.mp3",
    "파일을 이메일로 보내 주세요.": "pat-request-64-ex2.mp3",
    "얼마나 기다려야 돼요?": "pat-cafe-78-ex1.mp3",
    "지금 가면 얼마나 기다려야 돼요?": "pat-cafe-78-ex2.mp3",
    "여권을 보여 드리면 돼요?": "pat-shop-67-ex1.mp3",
    "택스 리펀드 받으려면 여권을 보여 드리면 돼요?": "pat-shop-67-ex2.mp3",
    "여기서 내리면 돼요?": "pat-directions-69-ex1.mp3",
    "환승역이 여기예요? 여기서 내리면 돼요?": "pat-directions-69-ex2.mp3",
    "맞아요, 제 생각도 같아요.": "pat-feelings-64-ex1.mp3",
    "네, 맞아요. 그게 정답이에요.": "pat-feelings-64-ex2.mp3",
    "이상형이 뭐예요?": "pat-love-67-ex1.mp3",
    "이상형이 뭐예요? 저 같은 사람은 어때요?": "pat-love-67-ex2.mp3",
    "다시 연락드리겠습니다.": "pat-plans-64-ex1.mp3",
    "결정되면 다시 연락드리겠습니다.": "pat-plans-64-ex2.mp3",
    "제 말에 상처받았죠? 미안해요.": "pat-polite-66-ex1.mp3",
    "아까 제 말에 상처받았죠?": "pat-polite-66-ex2.mp3",
    "은행에 전화해서 카드를 정지해야 해요.": "pat-help-76-ex1.mp3",
    "카드를 잃어버려서 은행에 전화해서 카드를 정지해야 해요.": "pat-help-76-ex2.mp3",
    "견적서를 보내 주세요. 수량은 백 개입니다.": "pat-work-58-ex1.mp3",
    "보이스피싱이래요. 절대 송금하면 안 돼요.": "pat-phone-58-ex1.mp3",
    "진료실로 들어오세요. 옷을 가볍게 입으세요.": "pat-health-58-ex1.mp3",
    "현금으로 환불해 주세요. 영수증은 여기 있어요.": "pat-money-58-ex1.mp3",
    "손님이 온대요. 저녁까지 같이 먹어요.": "pat-home-58-ex1.mp3",
    "결석한 날이 있어요. 보충 설명을 들을 수 있을까요?": "pat-study-58-ex1.mp3",
    "답변이 아직 없어요. 다시 문의할게요.": "pat-online-58-ex1.mp3",
    "제 잘못이 아니에요. 상품 자체의 문제예요.": "pat-complaints-58-ex1.mp3",
    "다음에 같이 가요. 제가 길알아요.": "pat-story-58-ex1.mp3",
    "그럼 그렇게 해요. 토요일 두 시요.": "pat-suggest-58-ex1.mp3",
    "추우니까 어서 들어가세요.": "pat-greet-67-ex1.mp3",
    "안녕히 가세요. 들어가세요!": "pat-greet-67-ex2.mp3",
    "물 좀 가져다 주세요.": "pat-request-65-ex1.mp3",
    "수저 좀 가져다 주세요.": "pat-request-65-ex2.mp3",
    "대기 명단에 이름을 써도 돼요?": "pat-cafe-79-ex1.mp3",
    "대기 명단에 이름을 쓰고 싶어요.": "pat-cafe-79-ex2.mp3",
    "이거 샘플이에요?": "pat-shop-68-ex1.mp3",
    "이거 샘플이면 얼마예요?": "pat-shop-68-ex2.mp3",
    "지하철 노선도 있어요?": "pat-directions-70-ex1.mp3",
    "지하철 노선도 좀 주세요.": "pat-directions-70-ex2.mp3",
    "아니요, 틀려요.": "pat-feelings-65-ex1.mp3",
    "그 계산이 틀려요.": "pat-feelings-65-ex2.mp3",
    "남자친구 있어요?": "pat-love-68-ex1.mp3",
    "혹시 남자친구 있어요?": "pat-love-68-ex2.mp3",
    "제안서를 검토해 보겠습니다.": "pat-plans-65-ex1.mp3",
    "말씀하신 내용 검토해 보겠습니다.": "pat-plans-65-ex2.mp3",
    "앞으로는 잘하겠습니다.": "pat-polite-67-ex1.mp3",
    "실수를 줄여서 앞으로는 잘하겠습니다.": "pat-polite-67-ex2.mp3",
    "경찰에 신고했어요.": "pat-help-77-ex1.mp3",
    "어제 경찰에 신고했어요.": "pat-help-77-ex2.mp3",
    "발주서 확인했습니다. 다음 주에 납품하겠습니다.": "pat-work-59-ex1.mp3",
    "전화 한 통이면 돼요. 잠깐이면 됩니다.": "pat-phone-59-ex1.mp3",
    "옷을 올려 주세요. 숨을 깊게 들이쉬세요.": "pat-health-59-ex1.mp3",
    "예산이 정해져 있어요. 50만 원 안으로 찾아요.": "pat-money-59-ex1.mp3",
    "집들이할 거예요. 다음 주 토요일이요.": "pat-home-59-ex1.mp3",
    "다시 물어봐도 될까요? 아직 잘 이해가 안 돼서요.": "pat-study-59-ex1.mp3",
    "답변을 받았어요. 환불된다고 합니다.": "pat-online-59-ex1.mp3",
    "제 실수였어요. 제가 다시 신청할게요.": "pat-complaints-59-ex1.mp3",
    "그때 친구가 말했어요. 천천히 하라고요.": "pat-story-59-ex1.mp3",
    "그렇게 하시죠. 팀장님께도 여쭤볼게요.": "pat-suggest-59-ex1.mp3",
    "조심히 들어가세요! 도착하면 연락해요.": "pat-greet-68-ex1.mp3",
    "밤이 늦었네요. 조심히 들어가세요.": "pat-greet-68-ex2.mp3",
    "우산 챙겨 주세요.": "pat-request-66-ex1.mp3",
    "여권 챙겨 주세요.": "pat-request-66-ex2.mp3",
    "죄송한데 주문을 잘못 받았어요.": "pat-cafe-80-ex1.mp3",
    "주문을 잘못 받아서 다른 게 나왔어요.": "pat-cafe-80-ex2.mp3",
    "이 색깔이 마음에 들어요.": "pat-shop-69-ex1.mp3",
    "이 디자인이 마음에 들어요.": "pat-shop-69-ex2.mp3",
    "이 근처에 지하철역 있어요?": "pat-directions-71-ex1.mp3",
    "걸어서 갈 만한 지하철역 있어요?": "pat-directions-71-ex2.mp3",
    "시험에 붙어서 정말 잘됐어요.": "pat-feelings-66-ex1.mp3",
    "그렇게 되니 정말 잘됐어요.": "pat-feelings-66-ex2.mp3",
    "여자친구 있어요?": "pat-love-69-ex1.mp3",
    "물어봐도 돼요? 여자친구 있어요?": "pat-love-69-ex2.mp3",
    "결정되면 알려 주세요.": "pat-plans-66-ex1.mp3",
    "날짜가 결정되면 알려 주세요.": "pat-plans-66-ex2.mp3",
    "약속을 지키겠습니다.": "pat-polite-68-ex1.mp3",
    "이번에는 꼭 약속을 지키겠습니다.": "pat-polite-68-ex2.mp3",
    "사고가 났어요. 도와주세요.": "pat-help-78-ex1.mp3",
    "교통사고가 났어요.": "pat-help-78-ex2.mp3",
    "납품 일정을 알려 주세요. 창고에 미리 알려야 해서요.": "pat-work-60-ex1.mp3",
    "통화 좀 할 수 있어요? 급한 일이 있어요.": "pat-phone-60-ex1.mp3",
    "숨을 깊게 들이쉬세요. 이제 내쉬세요.": "pat-health-60-ex1.mp3",
    "예산을 좀 넘었어요. 다음 달에 아껴야죠.": "pat-money-60-ex1.mp3",
    "뭐 사 갈까요? 과일이 좋겠어요.": "pat-home-60-ex1.mp3",
    "잘 이해가 안 돼요. 조금 더 쉽게 설명해 주세요.": "pat-study-60-ex1.mp3",
    "승인 문자가 왔어요. 결제가 된 것 같아요.": "pat-online-60-ex1.mp3",
    "확인해 보시겠어요? 시스템에 기록이 있을 거예요.": "pat-complaints-60-ex1.mp3",
    "제가 보기엔 아니었어요. 다른 이유가 있었어요.": "pat-story-60-ex1.mp3",
    "좋아요, 그럼요. 언제든 불러 주세요.": "pat-suggest-60-ex1.mp3",
    "안녕히 주무세요. 내일 봐요.": "pat-greet-69-ex1.mp3",
    "늦었어요. 안녕히 주무세요.": "pat-greet-69-ex2.mp3",
    "잠깐 이 가방을 맡아 주세요.": "pat-request-67-ex1.mp3",
    "이 짐 맡아 주세요.": "pat-request-67-ex2.mp3",
    "이거 주문한 게 아니에요.": "pat-cafe-81-ex1.mp3",
    "제가 주문한 건 라떼인데 이건 아메리카노예요.": "pat-cafe-81-ex2.mp3",
    "마음에 안 들어요. 다른 걸 볼게요.": "pat-shop-70-ex1.mp3",
    "이건 좀 마음에 안 들어요.": "pat-shop-70-ex2.mp3",
    "공항까지 택시로 얼마나 걸려요?": "pat-directions-72-ex1.mp3",
    "공항까지 버스로 얼마나 걸려요?": "pat-directions-72-ex2.mp3",
    "무사히 도착해서 다행이에요.": "pat-feelings-67-ex1.mp3",
    "다행이에요, 별일 없어서.": "pat-feelings-67-ex2.mp3",
    "오늘 우리 한 달 기념일이에요.": "pat-love-70-ex1.mp3",
    "우리 한 달 기념일이에요. 맛있는 거 먹어요.": "pat-love-70-ex2.mp3",
    "일정을 공유해 주세요.": "pat-plans-67-ex1.mp3",
    "이번 주 일정을 공유해 주세요.": "pat-plans-67-ex2.mp3",
    "다시는 안 그러겠습니다.": "pat-polite-69-ex1.mp3",
    "죄송합니다. 다시는 안 그러겠습니다.": "pat-polite-69-ex2.mp3",
    "119에 불러 주세요.": "pat-help-79-ex1.mp3",
    "빠르게 119에 불러 주세요.": "pat-help-79-ex2.mp3",
    "물량을 조정해야 합니다. 재고가 남아 있어서요.": "pat-work-61-ex1.mp3",
    "지금 전화드려도 괜찮아요? 확인할 게 있어서요.": "pat-phone-61-ex1.mp3",
    "피검사를 해 보겠습니다. 결과는 내일 나와요.": "pat-health-61-ex1.mp3",
    "지출을 줄여야 해요. 외식을 줄일게요.": "pat-money-61-ex1.mp3",
    "꽃이라도 한 다발 사 가요. 집들이 선물이요.": "pat-home-61-ex1.mp3",
    "조금 더 쉽게 설명해 주세요. 초보자예요.": "pat-study-61-ex1.mp3",
    "결제 취소를 요청했어요. 오늘 안에 처리된대요.": "pat-online-61-ex1.mp3",
    "기록을 확인해 봤어요? 분명히 신청했어요.": "pat-complaints-61-ex1.mp3",
    "사실은 말이에요. 저 그날 못 갔어요.": "pat-story-61-ex1.mp3",
    "좋아, 그렇게 하자. 네가 좋은 대로 해.": "pat-suggest-61-ex1.mp3",
    "잘 자요! 내일 연락해요.": "pat-greet-70-ex1.mp3",
    "오늘 수고했어요. 잘 자요.": "pat-greet-70-ex2.mp3",
    "이 문장 한번 봐 주세요.": "pat-request-68-ex1.mp3",
    "제 발음 좀 봐 주세요.": "pat-request-68-ex2.mp3",
    "음료가 식었어요. 다시 데워 주세요.": "pat-cafe-82-ex1.mp3",
    "커피가 식어서 다시 주문하려고요.": "pat-cafe-82-ex2.mp3",
    "이 색깔이 예뻐요.": "pat-shop-71-ex1.mp3",
    "이 색깔 좀 예뻐요.": "pat-shop-71-ex2.mp3",
    "공항 리무진 어디서 타요?": "pat-directions-73-ex1.mp3",
    "공항 리무진 어디서 타요? 여기서 가까워요?": "pat-directions-73-ex2.mp3",
    "정말 안타까워요.": "pat-feelings-68-ex1.mp3",
    "그런 일이 생겨서 안타까워요.": "pat-feelings-68-ex2.mp3",
    "연애한 지 오래됐어요?": "pat-love-71-ex1.mp3",
    "두 분 연애한 지 오래됐어요?": "pat-love-71-ex2.mp3",
    "회의 시간을 정할까요?": "pat-plans-68-ex1.mp3",
    "내일 회의 시간을 정할까요?": "pat-plans-68-ex2.mp3",
    "신경 써 주셔서 고마워요.": "pat-polite-70-ex1.mp3",
    "많이 신경 써 주셔서 고마워요.": "pat-polite-70-ex2.mp3",
    "단가를 다시 협의해요. 수량이 늘었으니 할인도 기대합니다.": "pat-work-62-ex1.mp3",
    "좋은 꿈 꿔요.": "pat-greet-71-ex1.mp3",
    "안녕히 주무세요, 좋은 꿈 꿔요.": "pat-greet-71-ex2.mp3",
    "이거 번역해 주실 분 계세요?": "pat-request-69-ex1.mp3",
    "사진 좀 찍어 주실 분 계세요?": "pat-request-69-ex2.mp3",
    "음식이 짜요.": "pat-cafe-83-ex1.mp3",
    "이 국은 좀 짜요.": "pat-cafe-83-ex2.mp3",
    "재고가 없어요.": "pat-shop-72-ex1.mp3",
    "다른 매장에도 재고가 없어요?": "pat-shop-72-ex2.mp3",
    "고속버스 터미널이 어디예요?": "pat-directions-74-ex1.mp3",
    "고속버스 터미널이 어디예요? 걸어서 갈 수 있어요?": "pat-directions-74-ex2.mp3",
    "기가 막혀요.": "pat-feelings-69-ex1.mp3",
    "그 말을 듣고 기가 막혔어요.": "pat-feelings-69-ex2.mp3",
    "결혼은 언제 할 거예요?": "pat-love-72-ex1.mp3",
    "오래 사귀었는데 결혼은 언제 할 거예요?": "pat-love-72-ex2.mp3",
    "이번 주 금요일 어때요?": "pat-plans-69-ex1.mp3",
    "회의는 이번 주 금요일 어때요?": "pat-plans-69-ex2.mp3",
    "말해 주셔서 다행이에요.": "pat-polite-71-ex1.mp3",
    "솔직히 말해 주셔서 다행이에요.": "pat-polite-71-ex2.mp3",
    "소방서에 신고해야 해요.": "pat-help-80-ex1.mp3",
    "연기가 나요. 소방서에 신고해야 해요.": "pat-help-80-ex2.mp3",
    "계약 조건을 검토 중입니다. 법무팀 의견을 기다리고 있어요.": "pat-work-63-ex1.mp3",
    "나중에 전화드려도 될까요? 오후 세 시쯤이요.": "pat-phone-62-ex1.mp3",
    "소변검사를 할게요. 화장실에서 받아 오세요.": "pat-health-62-ex1.mp3",
    "가계부를 쓰고 있어요. 이번 달 지출이 다 보여요.": "pat-money-62-ex1.mp3",
    "새 집은 어때요? 생각보다 넓어요.": "pat-home-62-ex1.mp3",
    "예시를 하나 들어 주시겠어요? 실제 대화에서요.": "pat-study-62-ex1.mp3",
    "정기 결제를 해지하고 싶어요. 더는 안 써요.": "pat-online-62-ex1.mp3",
    "제가 말씀드린 게 맞나요? 다시 설명드릴게요.": "pat-complaints-62-ex1.mp3",
    "그래 봤자 소용없어요. 이미 끝난 일이에요.": "pat-story-62-ex1.mp3",
    "그건 좀 힘들 것 같아요. 다음에 하면 안 될까요?": "pat-suggest-62-ex1.mp3",
    "빠른 답장 고마워요.": "pat-greet-72-ex1.mp3",
    "답장 고마워요. 덕분에 해결됐어요.": "pat-greet-72-ex2.mp3",
    "이거 들어 주실 수 있으세요?": "pat-request-70-ex1.mp3",
    "천천히 다시 말씀해 주실 수 있으세요?": "pat-request-70-ex2.mp3",
    "음식이 싱거워요. 간장 좀 주세요.": "pat-cafe-84-ex1.mp3",
    "국물이 싱거워요.": "pat-cafe-84-ex2.mp3",
    "다른 매장에 있어요?": "pat-shop-73-ex1.mp3",
    "이거 다른 매장에도 있어요?": "pat-shop-73-ex2.mp3",
    "기차표는 어디서 사요?": "pat-directions-75-ex1.mp3",
    "기차표는 어디서 사요? 창구가 어디예요?": "pat-directions-75-ex2.mp3",
    "황당해요. 그런 말을 하다니요.": "pat-feelings-70-ex1.mp3",
    "정말 황당했어요.": "pat-feelings-70-ex2.mp3",
    "다음 주말에 우리 부모님께 소개할게요.": "pat-love-73-ex1.mp3",
    "우리 부모님께 소개할게요. 괜찮죠?": "pat-love-73-ex2.mp3",
    "주말에는 미리 예약해야 해요.": "pat-plans-70-ex1.mp3",
    "인기 있는 곳이라 미리 예약해야 해요.": "pat-plans-70-ex2.mp3",
    "초대해 주셔서 감사합니다.": "pat-polite-72-ex1.mp3",
    "저녁에 초대해 주셔서 감사합니다.": "pat-polite-72-ex2.mp3",
    "물이 새요.": "pat-help-81-ex1.mp3",
    "천장에서 물이 새요.": "pat-help-81-ex2.mp3",
    "사인은 받았습니다. 원본은 우편으로 보내 드릴게요.": "pat-work-64-ex1.mp3",
    "전화 돌려 드릴게요. 잠시 후에요.": "pat-phone-63-ex1.mp3",
    "결과가 나왔어요. 수치가 조금 높습니다.": "pat-health-63-ex1.mp3",
    "이번 달은 넉넉해요. 보너스가 나와서요.": "pat-money-63-ex1.mp3",
    "집이 참 아늑해요. 마음이 편해져요.": "pat-home-63-ex1.mp3",
    "실제 대화에서 어떻게 써요? 많이 쓰는 말이에요?": "pat-study-63-ex1.mp3",
    "무료 체험이 끝났어요. 결제되기 전에 해지해야 해요.": "pat-online-63-ex1.mp3",
    "조금 다르게 말씀드릴게요. 문제는 금액이에요.": "pat-complaints-63-ex1.mp3",
    "그래서 어쩌라고요? 그게 제 잘못이에요?": "pat-story-63-ex1.mp3",
    "그날은 안 될 것 같아요. 다른 날은 어때요?": "pat-suggest-63-ex1.mp3",
    "천천히 하세요. 연락 기다릴게요.": "pat-greet-73-ex1.mp3",
    "연락 기다릴게요. 급하지 않아요.": "pat-greet-73-ex2.mp3",
    "여기서는 신분증을 보여 주지 않으면 안 돼요.": "pat-request-71-ex1.mp3",
    "오늘 안에 끝내지 않으면 안 돼요.": "pat-request-71-ex2.mp3",
    "너무 매워요. 물 좀 주세요.": "pat-cafe-85-ex1.mp3",
    "이거 너무 매워요, 못 먹겠어요.": "pat-cafe-85-ex2.mp3",
    "이거 온라인에서만 팔아요?": "pat-shop-74-ex1.mp3",
    "이 모델은 온라인에서만 팔아요?": "pat-shop-74-ex2.mp3",
    "이 기차 부산에 서요?": "pat-directions-76-ex1.mp3",
    "이 기차 대전에도 서요?": "pat-directions-76-ex2.mp3",
    "그만하세요! 장난도 정도가 있죠.": "pat-feelings-71-ex1.mp3",
    "이제 그만하세요. 화가 나요.": "pat-feelings-71-ex2.mp3",
    "보고 싶어서 잠이 안 와요.": "pat-love-74-ex1.mp3",
    "보고 싶어서 잠이 안 와요. 뭐 해요?": "pat-love-74-ex2.mp3",
    "식당은 제가 예약해 둘게요.": "pat-plans-71-ex1.mp3",
    "표는 미리 예약해 둘게요.": "pat-plans-71-ex2.mp3",
    "응원해 주셔서 감사해요.": "pat-polite-73-ex1.mp3",
    "항상 응원해 주셔서 감사해요.": "pat-polite-73-ex2.mp3",
    "가스가 나요.": "pat-help-82-ex1.mp3",
    "부엌에서 가스가 나요.": "pat-help-82-ex2.mp3",
    "협력사에 요청드렸습니다. 내일 답이 올 거예요.": "pat-work-65-ex1.mp3",
    "통화 기록을 확인했어요. 어제 세 시에 걸으셨네요.": "pat-phone-64-ex1.mp3",
    "처방을 드릴게요. 약국에서 약을 받으세요.": "pat-health-64-ex1.mp3",
    "이번 달은 빠듯해요. 다음에 만나요.": "pat-money-64-ex1.mp3",
    "이사 와서 잘 지내고 계세요? 필요한 거 있으면 말씀하세요.": "pat-home-64-ex1.mp3",
    "친구끼리 써도 돼요? 너무 딱딱한가요?": "pat-study-64-ex1.mp3",
    "구독을 해지했어요. 이번 달까지는 쓸 수 있어요.": "pat-online-64-ex1.mp3",
    "문제는 그게 아니에요. 배송 지연이 문제예요.": "pat-complaints-64-ex1.mp3",
    "그런 줄 알았어요. 역시 그렇군요.": "pat-story-64-ex1.mp3",
    "다른 날로 하면 좋겠어요. 이번 주는 일정이 있어요.": "pat-suggest-64-ex1.mp3",
    "카톡 아이디 뭐예요? 제가 추가할게요.": "pat-greet-74-ex1.mp3",
    "카톡 아이디 뭐예요? 전화번호를 몰라서요.": "pat-greet-74-ex2.mp3",
    "걱정하지 말고 기다려 보세요.": "pat-request-72-ex1.mp3",
    "서 있지 말고 앉으세요.": "pat-request-72-ex2.mp3",
    "맛있어요! 정말.": "pat-cafe-86-ex1.mp3",
    "와, 이거 진짜 맛있어요!": "pat-cafe-86-ex2.mp3",
    "무료로 수선해 줄 수 있어요?": "pat-shop-75-ex1.mp3",
    "떨어진 버튼도 무료로 수선해 줄 수 있어요?": "pat-shop-75-ex2.mp3",
    "부산표 한 장 주세요.": "pat-directions-77-ex1.mp3",
    "어른 표 두 장, 아이 표 한 장 주세요.": "pat-directions-77-ex2.mp3",
    "조용히 해 주세요. 시험 중이에요.": "pat-feelings-72-ex1.mp3",
    "조금만 조용히 해 주세요.": "pat-feelings-72-ex2.mp3",
    "나 오늘 너무 보고 싶었어.": "pat-love-75-ex1.mp3",
    "나 오늘 하루 종일 너무 보고 싶었어.": "pat-love-75-ex2.mp3",
    "표는 제가 살게요.": "pat-plans-72-ex1.mp3",
    "영화 표는 제가 살게요.": "pat-plans-72-ex2.mp3",
    "기다려 주셔서 감사해요.": "pat-polite-74-ex1.mp3",
    "오래 기다려 주셔서 감사해요.": "pat-polite-74-ex2.mp3",
    "수도꼭지에서 물이 안 나와요.": "pat-help-84-ex1.mp3",
    "주방 수도꼭지에서 물이 안 나와요.": "pat-help-84-ex2.mp3",
    "회의록을 공유드리겠습니다. 결정 사항을 확인해 주세요.": "pat-work-66-ex1.mp3",
    "통화 내용을 요약해서 보내 드릴게요. 확인해 주세요.": "pat-phone-65-ex1.mp3",
    "약국이 어디에 있어요? 같은 건물에 있나요?": "pat-health-65-ex1.mp3",
    "세금이 붙어요? 표시된 가격이 총액인가요?": "pat-money-65-ex1.mp3",
    "아침에 알람이 안 울렸어요. 지각할 뻔했어요.": "pat-home-65-ex1.mp3",
    "존댓말로 어떻게 말해요? 반말만 알아서요.": "pat-study-65-ex1.mp3",
    "다시 구독할게요. 이 기능이 필요해졌어요.": "pat-online-65-ex1.mp3",
    "본론으로 가죠. 어떻게 처리해 주실 건가요?": "pat-complaints-65-ex1.mp3",
    "그럴 줄 알았어요. 늦을 것 같더라고요.": "pat-story-65-ex1.mp3",
    "다음을 기약해요. 오늘은 일이 생겨서요.": "pat-suggest-65-ex1.mp3",
    "인스타 해요? 아이디 알려 주세요.": "pat-greet-75-ex1.mp3",
    "인스타 해요? 사진이 예뻐서 팔로우하고 싶어요.": "pat-greet-75-ex2.mp3",
    "직원에게 다시 확인해 달라고 부탁했어요.": "pat-request-73-ex1.mp3",
    "친구에게 같이 가 달라고 부탁했어요.": "pat-request-73-ex2.mp3",
    "정말 맛있게 먹었습니다.": "pat-cafe-87-ex1.mp3",
    "오늘 정말 맛있게 먹었습니다. 감사합니다.": "pat-cafe-87-ex2.mp3",
    "카드 결제는 최소 얼마부터예요?": "pat-shop-76-ex1.mp3",
    "카드 쓰려면 최소 얼마 이상이어야 해요?": "pat-shop-76-ex2.mp3",
    "좌석 지정이에요?": "pat-directions-78-ex1.mp3",
    "이 표는 좌석 지정이에요?": "pat-directions-78-ex2.mp3",
    "무슨 소리예요! 그럴 리가 없어요.": "pat-feelings-73-ex1.mp3",
    "무슨 소리예요, 제가 왜요?": "pat-feelings-73-ex2.mp3",
    "어제 다투고 나서 후회돼요.": "pat-love-76-ex1.mp3",
    "다투고 나서 계속 후회돼요.": "pat-love-76-ex2.mp3",
    "주말 계획을 세워 봤어요.": "pat-plans-73-ex1.mp3",
    "여행 계획을 세워 봤어요.": "pat-plans-73-ex2.mp3",
    "귀한 시간 내 주셔서 감사합니다.": "pat-polite-75-ex1.mp3",
    "바쁘신데 시간 내 주셔서 감사합니다.": "pat-polite-75-ex2.mp3",
    "뜨거운 물이 안 나와요.": "pat-help-87-ex1.mp3",
    "샤워하려는데 뜨거운 물이 안 나와요.": "pat-help-87-ex2.mp3",
    "회의록에 결정 사항이 정리되어 있어요. 한번 읽어 보세요.": "pat-work-67-ex1.mp3",
    "음성 메시지를 보내 주세요. 손이 바빠서요.": "pat-phone-66-ex1.mp3",
    "입원하셔야 해요. 내일 수속을 도와드릴게요.": "pat-health-66-ex1.mp3",
    "부가세 포함이에요? 계산서를 발행해 주세요.": "pat-money-66-ex1.mp3",
    "일어날 시간이에요. 아침 먹어야 해요.": "pat-home-66-ex1.mp3",
    "반말로는 뭐예요? 친구와 대화하고 싶어요.": "pat-study-66-ex1.mp3",
    "쿠폰이 적용됐나요? 금액이 그대로예요.": "pat-online-66-ex1.mp3",
    "탈퇴하고 싶어요. 더는 이용하지 않을게요.": "pat-complaints-66-ex1.mp3",
    "역시 그렇군요. 소문이 맞았어요.": "pat-story-66-ex1.mp3",
    "다음에 꼭 만나요. 연락 기다릴게요.": "pat-suggest-66-ex1.mp3",
    "여기 자주 와요? 커피가 정말 맛있어요.": "pat-greet-76-ex1.mp3",
    "여기 자주 와요? 처음 보는 얼굴이라서요.": "pat-greet-76-ex2.mp3",
    "도와주셔서 고마워요.": "pat-request-74-ex1.mp3",
    "기다려 주셔서 고마워요.": "pat-request-74-ex2.mp3",
    "양이 많네요!": "pat-cafe-88-ex1.mp3",
    "양이 많아서 다 못 먹겠어요.": "pat-cafe-88-ex2.mp3",
    "두 개 사면 싸요?": "pat-shop-77-ex1.mp3",
    "세 개 사면 할인돼요?": "pat-shop-77-ex2.mp3",
    "다음 버스 언제 출발해요?": "pat-directions-80-ex1.mp3",
    "이 기차 언제 출발해요?": "pat-directions-80-ex2.mp3",
    "그럴 리가 없어요.": "pat-feelings-74-ex1.mp3",
    "거짓말이에요. 그럴 리가 없어요.": "pat-feelings-74-ex2.mp3",
    "미안해요, 내가 잘못했어요.": "pat-love-77-ex1.mp3",
    "진심으로 미안해요, 내가 잘못했어요.": "pat-love-77-ex2.mp3",
    "주말에 뭐 할 거예요?": "pat-plans-74-ex1.mp3",
    "이번 주말에 뭐 할 거예요?": "pat-plans-74-ex2.mp3",
    "도움이 많이 됐어요. 감사합니다.": "pat-polite-76-ex1.mp3",
    "말씀 덕분에 도움이 많이 됐어요.": "pat-polite-76-ex2.mp3",
    "수리 기사님을 불러 주세요.": "pat-help-88-ex1.mp3",
    "에어컨이 고장 나서 수리 기사님을 불러 주세요.": "pat-help-88-ex2.mp3",
    "다음 회의는 언제로 할까요? 다음 주 화요일은 어때요?": "pat-work-68-ex1.mp3",
    "사진 찍어서 보내 줄래? 어느 정도인지 보고 싶어.": "pat-phone-67-ex1.mp3",
    "수술이 필요해요. 언제쯤 가능한가요?": "pat-health-67-ex1.mp3",
    "세금 계산서를 발행해 주세요. 사업자 번호를 드릴게요.": "pat-money-67-ex1.mp3",
    "지금 어디 가세요? 편의점 잠깐 다녀와요.": "pat-home-67-ex1.mp3",
    "이 표현은 어때요? 자연스운가요?": "pat-study-67-ex1.mp3",
    "할인 코드가 안 돼요. 대문자로 입력했는데도요.": "pat-online-67-ex1.mp3",
    "계약을 해지하고 싶어요. 조건을 다시 알려 주세요.": "pat-complaints-67-ex1.mp3",
    "예상했던 대로예요. 결과가 좋게 나왔어요.": "pat-story-67-ex1.mp3",
    "초대해 주셔서 감사해요. 꼭 갈게요.": "pat-suggest-67-ex1.mp3",
    "어머, 우리 같은 동네에 사네요!": "pat-greet-77-ex1.mp3",
    "우리 같은 동네에 사네요. 다음에 같이 걸어요.": "pat-greet-77-ex2.mp3",
    "도와드리러 왔어요.": "pat-request-75-ex1.mp3",
    "안내해 드리러 왔어요.": "pat-request-75-ex2.mp3",
    "양이 적어요.": "pat-cafe-89-ex1.mp3",
    "가격에 비해 양이 적어요.": "pat-cafe-89-ex2.mp3",
    "두 개 사면 하나가 공짜예요?": "pat-shop-78-ex1.mp3",
    "세 개 사면 배송비가 공짜예요?": "pat-shop-78-ex2.mp3",
    "부산 언제 도착해요?": "pat-directions-81-ex1.mp3",
    "공항 언제 도착해요?": "pat-directions-81-ex2.mp3",
    "설마요? 진짜로요?": "pat-feelings-75-ex1.mp3",
    "설마요, 그 사람이 그랬다고요?": "pat-feelings-75-ex2.mp3",
    "화내지 말고 다시 생각해 보자.": "pat-love-78-ex1.mp3",
    "우리 다시 생각해 보자.": "pat-love-78-ex2.mp3",
    "죄송해요, 저녁에 약속이 있어요.": "pat-plans-75-ex1.mp3",
    "오늘 저녁에 약속이 있어요.": "pat-plans-75-ex2.mp3",
    "불편을 드려 죄송합니다.": "pat-polite-77-ex1.mp3",
    "기다리게 해서 불편을 드려 죄송합니다.": "pat-polite-77-ex2.mp3",
    "관리실에 말씀해 주세요.": "pat-help-89-ex1.mp3",
    "문제가 있으면 관리실에 말씀해 주세요.": "pat-help-89-ex2.mp3",
    "사무실에 자리가 있어요? 잠깐 앉아서 이야기해요.": "pat-work-69-ex1.mp3",
    "이 번호로 연락 주세요. 문자보다 전화가 빨라요.": "pat-phone-68-ex1.mp3",
    "주사를 맞으세요. 엉덩이나 팔 중에 골라요.": "pat-health-68-ex1.mp3",
    "현금 결제를 하면 할인이 돼요? 그럼 현금으로 낼게요.": "pat-money-68-ex1.mp3",
    "다녀왔어요. 오늘은 일이 일찍 끝났어요.": "pat-home-68-ex1.mp3",
    "어색한가요? 직역했어요.": "pat-study-68-ex1.mp3",
    "배송지를 적어 주세요. 아파트 동호수까지요.": "pat-online-68-ex1.mp3",
    "다른 곳에 알아보겠습니다. 여기는 조건이 맞지 않아요.": "pat-complaints-68-ex1.mp3",
    "생각보다 쉬웠어요. 금방 끝났어요.": "pat-story-68-ex1.mp3",
    "초대 고마워요. 기대돼요.": "pat-suggest-68-ex1.mp3",
    "처음인데 좀 어색하네요. 잘 부탁드려요.": "pat-greet-78-ex1.mp3",
    "저는 처음인데 좀 어색하네요.": "pat-greet-78-ex2.mp3",
    "관리실에 전화해 주세요.": "pat-request-76-ex1.mp3",
    "비상 시에는 119에 전화해 주세요.": "pat-request-76-ex2.mp3",
    "회가 정말 신선해요.": "pat-cafe-90-ex1.mp3",
    "야채가 정말 신선해요.": "pat-cafe-90-ex2.mp3",
    "포인트를 쓸 수 있어요?": "pat-shop-79-ex1.mp3",
    "여기서 포인트를 쓸 수 있어요?": "pat-shop-79-ex2.mp3",
    "몇 번 승강장이에요?": "pat-directions-82-ex1.mp3",
    "KTX 몇 번 승강장이에요?": "pat-directions-82-ex2.mp3",
    "그거 좋네요. 부러워요.": "pat-feelings-76-ex1.mp3",
    "주말에 여행 간다니, 그거 좋네요.": "pat-feelings-76-ex2.mp3",
    "우리 잠깐만 만나요.": "pat-love-79-ex1.mp3",
    "중요한 얘기가 있어요. 우리 잠깐만 만나요.": "pat-love-79-ex2.mp3",
    "죄송해요, 약속을 잊어버렸어요.": "pat-plans-76-ex1.mp3",
    "바빠서 약속을 잊어버렸어요.": "pat-plans-76-ex2.mp3",
    "번거롭게 해서 죄송합니다.": "pat-polite-78-ex1.mp3",
    "여러 번 번거롭게 해서 죄송합니다.": "pat-polite-78-ex2.mp3",
    "방을 바꿀 수 있어요?": "pat-help-90-ex1.mp3",
    "소음이 심해서 방을 바꿀 수 있어요?": "pat-help-90-ex2.mp3",
    "이 업무는 제가 이어받겠습니다. 인수인계서를 주세요.": "pat-work-70-ex1.mp3",
    "다른 번호로 걸어 주세요. 이 번호는 업무용이에요.": "pat-phone-69-ex1.mp3",
    "주사를 맞아야 해요. 아프지 않게 해 주세요.": "pat-health-69-ex1.mp3",
    "수표로 내도 돼요? 남은 수표가 있어서요.": "pat-money-69-ex1.mp3",
    "다녀올게요. 저녁 전에 올게요.": "pat-home-69-ex1.mp3",
    "원어민은 어떻게 말해요? 궁금해요.": "pat-study-69-ex1.mp3",
    "주소를 검색해 주세요. 도로명 주소로요.": "pat-online-69-ex1.mp3",
    "다른 사람에게도 알려야겠어요. 친구들이 많이 묻더라고요.": "pat-complaints-69-ex1.mp3",
    "생각보다 어려웠어요. 다시 해야 할 것 같아요.": "pat-story-69-ex1.mp3",
    "정말 기대돼요. 내일 빨리 오면 좋겠어요.": "pat-suggest-69-ex1.mp3",
    "우리 반말해도 돼요?": "pat-greet-79-ex1.mp3",
    "혹시 반말해도 돼요? 편하게 얘기하고 싶어서요.": "pat-greet-79-ex2.mp3",
    "한 번만 더 생각해 줄 수는 없어요?": "pat-request-77-ex1.mp3",
    "이번만 도와줄 수는 없어요?": "pat-request-77-ex2.mp3",
    "국물이 시원해요.": "pat-cafe-91-ex1.mp3",
    "해장국 국물이 시원해요.": "pat-cafe-91-ex2.mp3",
    "현금영수증 발급해 주세요.": "pat-shop-80-ex1.mp3",
    "현금영수증도 발급해 주세요.": "pat-shop-80-ex2.mp3",
    "이 열차가 서울 가는 거 맞아요?": "pat-directions-83-ex1.mp3",
    "이 열차가 인천 가는 거 맞아요?": "pat-directions-83-ex2.mp3",
    "나도 모르겠어요.": "pat-feelings-77-ex1.mp3",
    "왜 그랬는지 나도 모르겠어요.": "pat-feelings-77-ex2.mp3",
    "얘기 좀 해요.": "pat-love-80-ex1.mp3",
    "잠깐 얘기 좀 해요.": "pat-love-80-ex2.mp3",
    "다음에는 꼭 갈게요.": "pat-plans-77-ex1.mp3",
    "이번에는 못 가서 미안해요. 다음에는 꼭 갈게요.": "pat-plans-77-ex2.mp3",
    "제가 부탁을 너무 많이 했네요.": "pat-polite-79-ex1.mp3",
    "제가 부탁을 너무 많이 했네요, 미안해요.": "pat-polite-79-ex2.mp3",
    "체크인 시간 전에 왔어요. 짐만 맡길 수 있어요?": "pat-help-91-ex1.mp3",
    "체크인 시간 전에 왔어요. 방이 있어요?": "pat-help-91-ex2.mp3",
    "인수인계서를 작성해 주세요. 금요일까지면 됩니다.": "pat-work-71-ex1.mp3",
    "업무용 번호로 전화드릴게요. 번호를 저장해 주세요.": "pat-phone-70-ex1.mp3",
    "붕대를 갈아 주세요. 상처가 깨끗한가요?": "pat-health-70-ex1.mp3",
    "상품권으로 바꿀 수 있어요? 선물 받았어요.": "pat-money-70-ex1.mp3",
    "푹 자요. 내일 아침에 봐요.": "pat-home-70-ex1.mp3",
    "한국어로 뭐라고 해요? 이 물건 이름이요.": "pat-study-70-ex1.mp3",
    "도로명 주소를 모르겠어요. 지번 주소만 알아요.": "pat-online-70-ex1.mp3",
    "영수증을 분실했어요. 카드 내역도 있어요.": "pat-complaints-70-ex1.mp3",
    "시간이 금방 갔어요. 세 시간이 순식간이었어요.": "pat-story-70-ex1.mp3",
    "가고 싶어요. 몇 시에 시작해요?": "pat-suggest-70-ex1.mp3",
    "오늘 반가웠어요. 우리 친하게 지내요.": "pat-greet-80-ex1.mp3",
    "같은 반이니 우리 친하게 지내요.": "pat-greet-80-ex2.mp3",
    "확인해 주시면 정말 감사하겠습니다.": "pat-request-78-ex1.mp3",
    "다시 보내 주시면 정말 감사하겠습니다.": "pat-request-78-ex2.mp3",
    "커피 향이 좋네요.": "pat-cafe-92-ex1.mp3",
    "여기 커피 향이 좋네요.": "pat-cafe-92-ex2.mp3",
    "이거 하나만 남았어요?": "pat-shop-82-ex1.mp3",
    "이 사이즈 하나만 남았어요?": "pat-shop-82-ex2.mp3",
    "지하철역 안에 화장실 있어요?": "pat-directions-84-ex1.mp3",
    "이 역 안에 화장실 있어요?": "pat-directions-84-ex2.mp3",
    "저는 상관없어요.": "pat-feelings-78-ex1.mp3",
    "위치는 상관없어요. 어디든 좋아요.": "pat-feelings-78-ex2.mp3",
    "요즘 우리 사이가 예전 같지 않아요.": "pat-love-81-ex1.mp3",
    "우리 사이가 예전 같지 않아서 걱정돼요.": "pat-love-81-ex2.mp3",
    "10분만 늦어도 돼요?": "pat-plans-78-ex1.mp3",
    "미안한데 10분만 늦어도 돼요?": "pat-plans-78-ex2.mp3",
    "괜찮아요. 신경 쓰지 않으셔도 돼요.": "pat-polite-80-ex1.mp3",
    "저는 괜찮아요. 신경 쓰지 않으셔도 돼요.": "pat-polite-80-ex2.mp3",
    "제 방이 열리지 않아요.": "pat-help-92-ex1.mp3",
    "카드키를 대도 제 방이 열리지 않아요.": "pat-help-92-ex2.mp3",
    "인수인계 미팅을 잡아요. 목요일 오후는 어떠세요?": "pat-work-72-ex1.mp3",
    "내선 번호가 뭐예요? 연결해 드릴게요.": "pat-phone-71-ex1.mp3",
    "실밥을 뺄 때가 됐어요. 오늘 가능한가요?": "pat-health-71-ex1.mp3",
    "이걸 팔고 싶어요. 얼마 받을 수 있을까요?": "pat-money-71-ex1.mp3",
    "편안히 주무세요. 내일 뵙겠습니다.": "pat-home-71-ex1.mp3",
    "영어로 어떻게 돼요? 비슷한 말이 있을까요?": "pat-study-71-ex1.mp3",
    "주소를 복사해 주세요. 여기에 붙여 넣으세요.": "pat-online-71-ex1.mp3",
    "카드 이메일을 보여 드릴게요. 날짜를 보세요.": "pat-complaints-71-ex1.mp3",
    "그날은 정말 길었어요. 아침부터 밤까지 일했어요.": "pat-story-71-ex1.mp3",
    "가도 될까요? 다른 약속이 없는지 확인할게요.": "pat-suggest-71-ex1.mp3",
    "오늘 처음 뵙겠습니다. 잘 부탁드려요.": "pat-greet-81-ex1.mp3",
    "여러 가지로 잘 부탁드려요.": "pat-greet-81-ex2.mp3",
    "조금만 비켜 주시겠어요?": "pat-request-79-ex1.mp3",
    "문 앞이라 조금만 비켜 주시겠어요?": "pat-request-79-ex2.mp3",
    "디카페인으로 주세요.": "pat-cafe-93-ex1.mp3",
    "아메리카노 디카페인으로 주세요.": "pat-cafe-93-ex2.mp3",
    "이 색이 제일 인기예요.": "pat-shop-83-ex1.mp3",
    "검정색이 제일 인기예요.": "pat-shop-83-ex2.mp3",
    "유실물 센터가 어디예요?": "pat-directions-85-ex1.mp3",
    "유실물 센터가 어디예요? 가방을 두고 내렸어요.": "pat-directions-85-ex2.mp3",
    "별로예요. 다른 거 볼게요.": "pat-feelings-79-ex1.mp3",
    "오늘 기분이 별로예요.": "pat-feelings-79-ex2.mp3",
    "우리 다시 시작할 수 있을까요?": "pat-love-82-ex1.mp3",
    "한 번만 다시 시작할 수 있을까요?": "pat-love-82-ex2.mp3",
    "오늘은 시간이 없어요.": "pat-plans-79-ex1.mp3",
    "이번 주는 시간이 없어요.": "pat-plans-79-ex2.mp3",
    "그런 뜻이 아니었어요.": "pat-polite-82-ex1.mp3",
    "화내려고 한 게 아니에요. 그런 뜻이 아니었어요.": "pat-polite-82-ex2.mp3",
    "조용한 방으로 부탁드려요.": "pat-help-93-ex1.mp3",
    "가능하면 조용한 방으로 부탁드려요.": "pat-help-93-ex2.mp3",
    "신입 사원 교육이 있어요. 오전 10시에 시작합니다.": "pat-work-73-ex1.mp3",
    "담당자 연결해 드릴게요. 잠시만 기다려 주세요.": "pat-phone-72-ex1.mp3",
    "깁스를 풀고 싶어요. 4주가 지났습니다.": "pat-health-72-ex1.mp3",
    "중고로 팔 수 있어요? 거의 새 거예요.": "pat-money-72-ex1.mp3",
    "좋은 꿈 꿔. 내일 이야기하자.": "pat-home-72-ex1.mp3",
    "한자어예요? 소리가 비슷해요.": "pat-study-72-ex1.mp3",
    "알림 설정을 바꾸고 싶어요. 광고는 빼고 싶어요.": "pat-online-72-ex1.mp3",
    "포장이 뜯어져 있었어요. 개봉 영상도 찍어 뒀어요.": "pat-complaints-72-ex1.mp3",
    "그때는 몰랐어요. 지금 생각하면 아쉬워요.": "pat-story-72-ex1.mp3",
    "그럼 갈게요. 늦지 않게 출발할게요.": "pat-suggest-72-ex1.mp3",
    "여보세요, 누구세요?": "pat-greet-82-ex1.mp3",
    "문 앞에 누구세요?": "pat-greet-82-ex2.mp3",
    "조금만 조용히 해 주시겠어요?": "pat-request-80-ex1.mp3",
    "아이가 자고 있어요. 조금만 조용히 해 주시겠어요?": "pat-request-80-ex2.mp3",
    "오트 밀크로 바꿀 수 있어요?": "pat-cafe-94-ex1.mp3",
    "우유 대신 오트 밀크로 바꿀 수 있어요?": "pat-cafe-94-ex2.mp3",
    "신상품이에요?": "pat-shop-84-ex1.mp3",
    "이거 신상품이에요?": "pat-shop-84-ex2.mp3",
    "택시 예약 앱 써 봤어요?": "pat-directions-86-ex1.mp3",
    "여기서 택시 예약 앱 써 봤어요?": "pat-directions-86-ex2.mp3",
    "너무 좋아요!": "pat-feelings-80-ex1.mp3",
    "이 노래 너무 좋아요.": "pat-feelings-80-ex2.mp3",
    "좋은 친구로 남고 싶어요.": "pat-love-83-ex1.mp3",
    "미안하지만 좋은 친구로 남고 싶어요.": "pat-love-83-ex2.mp3",
    "바빠서 나중에 할게요.": "pat-plans-80-ex1.mp3",
    "지금 바빠서 나중에 할게요.": "pat-plans-80-ex2.mp3",
    "제 표현이 부족했어요. 죄송해요.": "pat-polite-83-ex1.mp3",
    "말을 잘못해서 제 표현이 부족했어요.": "pat-polite-83-ex2.mp3",
    "근처에 병원이 있어요?": "pat-help-94-ex1.mp3",
    "이 근처에 병원이 있어요?": "pat-help-94-ex2.mp3",
    "프로젝트가 마무리됐습니다. 모두 고생하셨어요.": "pat-work-74-ex1.mp3",
    "잠시만 기다려 주시겠어요? 확인하고 알려 드릴게요.": "pat-phone-73-ex1.mp3",
    "재진 예약을 할게요. 다음 주 화요일은 어때요?": "pat-health-73-ex1.mp3",
    "얼마에 팔아요? 조금 깎아 주실 수 있나요?": "pat-money-73-ex1.mp3",
    "문 좀 잠가 줄래? 도어락 확인해 줘.": "pat-home-73-ex1.mp3",
    "비슷한 단어가 많아요. 구분하기 어려워요.": "pat-study-73-ex1.mp3",
    "광고가 너무 많아요. 유료로 갈까 봐요.": "pat-online-73-ex1.mp3",
    "유통기한이 지났어요. 어제 산 물건이요.": "pat-complaints-73-ex1.mp3",
    "지금 생각하면 웃겨요. 그땐 정말 무서웠어요.": "pat-story-73-ex1.mp3",
    "꼭 갈게요. 약속 지킬게요.": "pat-suggest-73-ex1.mp3",
    "죄송해요, 이름이 기억이 안 나요.": "pat-greet-83-ex1.mp3",
    "얼굴은 아는데 이름이 기억이 안 나요.": "pat-greet-83-ex2.mp3",
    "죄송한데 조금만 천천히 해 주세요.": "pat-request-81-ex1.mp3",
    "따라가기 어려워요. 조금만 천천히 해 주세요.": "pat-request-81-ex2.mp3",
    "두유로 주세요.": "pat-cafe-95-ex1.mp3",
    "라떼 두유로 주세요.": "pat-cafe-95-ex2.mp3",
    "중고 상품도 팔아요?": "pat-shop-85-ex1.mp3",
    "여기 중고 상품도 팔아요?": "pat-shop-85-ex2.mp3",
    "톨게이트 요금 별도예요?": "pat-directions-87-ex1.mp3",
    "톨게이트 요금도 내야 해요?": "pat-directions-87-ex2.mp3",
    "감동이에요. 정말 고마워요.": "pat-feelings-81-ex1.mp3",
    "이 편지를 읽고 감동이었어요.": "pat-feelings-81-ex2.mp3",
    "이제 연락하지 말아요.": "pat-love-84-ex1.mp3",
    "정리됐어요. 연락하지 말아요.": "pat-love-84-ex2.mp3",
    "지금 회의 중이에요. 이따가 전화할게요.": "pat-plans-81-ex1.mp3",
    "죄송해요, 지금 회의 중이에요.": "pat-plans-81-ex2.mp3",
    "다시 한번 기회를 주세요.": "pat-polite-84-ex1.mp3",
    "이번만 다시 한번 기회를 주세요.": "pat-polite-84-ex2.mp3",
    "응급 상황이에요. 빨리 도와주세요.": "pat-help-95-ex1.mp3",
    "응급 상황이에요. 119에 연락해 주세요.": "pat-help-95-ex2.mp3",
    "최종 보고서를 올리겠습니다. 오늘 저녁까지 올릴게요.": "pat-work-75-ex1.mp3",
    "전화 연결이 안 돼요. 번호를 다시 확인할게요.": "pat-phone-74-ex1.mp3",
    "상태가 좋아지고 있어요. 어제보다 훨씬 편해요.": "pat-health-74-ex1.mp3",
    "돈을 돌려받고 싶어요. 물건이 설명과 달라요.": "pat-money-74-ex1.mp3",
    "불 끄고 자요. 내일 일찍 일어나야 해요.": "pat-home-74-ex1.mp3",
    "이 단어랑 이 단어 차이가 뭐예요? 둘 다 비슷해 보여요.": "pat-study-74-ex1.mp3",
    "유료 버전이 있어요? 광고를 없애고 싶어요.": "pat-online-74-ex1.mp3",
    "이물질이 나왔어요. 사진도 찍었어요.": "pat-complaints-74-ex1.mp3",
    "그 뒤로는 안 갔어요. 기분이 안 좋았어요.": "pat-story-74-ex1.mp3",
    "미안하지만 못 가요. 그날 일이 있어요.": "pat-suggest-74-ex1.mp3",
    "저 어디서 뵌 적 있죠?": "pat-greet-84-ex1.mp3",
    "어디서 뵌 적 있죠? 낯이 익으세요.": "pat-greet-84-ex2.mp3",
    "다른 색상도 다시 한번 보여 주시겠어요?": "pat-request-82-ex1.mp3",
    "그 지도 다시 한번 보여 주시겠어요?": "pat-request-82-ex2.mp3",
    "콜라 말고 사이다 주세요.": "pat-cafe-96-ex1.mp3",
    "아이스 말고 따뜻한 걸로 주세요.": "pat-cafe-96-ex2.mp3",
    "반품 비용이 얼마예요?": "pat-shop-86-ex1.mp3",
    "반품하면 비용이 얼마예요?": "pat-shop-86-ex2.mp3",
    "근처 지하철역은 몇 호선이에요?": "pat-directions-88-ex1.mp3",
    "이 역은 몇 호선이에요?": "pat-directions-88-ex2.mp3",
    "속이 시원해요.": "pat-feelings-82-ex1.mp3",
    "이야기하고 나니 속이 시원해요.": "pat-feelings-82-ex2.mp3",
    "저를 잊어 주세요.": "pat-love-85-ex1.mp3",
    "미안해요, 이제 잊어 주세요.": "pat-love-85-ex2.mp3",
    "퇴근 시간이 몇 시예요?": "pat-plans-82-ex1.mp3",
    "오늘 퇴근 시간이 몇 시예요?": "pat-plans-82-ex2.mp3",
    "저를 믿어 주세요.": "pat-polite-85-ex1.mp3",
    "한 번만 저를 믿어 주세요.": "pat-polite-85-ex2.mp3",
    "숨을 쉬기 어려워요.": "pat-help-96-ex1.mp3",
    "갑자기 숨을 쉬기 어려워요.": "pat-help-96-ex2.mp3",
    "궁금한 점 있으세요? 편하게 물어보세요.": "pat-work-76-ex1.mp3",
    "이 번호는 사용하지 않습니다. 새 번호를 알려 주세요.": "pat-phone-75-ex1.mp3",
    "통증이 심해요. 10점 만점에 8점이요.": "pat-health-75-ex1.mp3",
    "보증금을 다 돌려받았어요. 다행이에요.": "pat-money-75-ex1.mp3",
    "식기세척기를 돌려도 돼요? 그릇이 가득 찼어요.": "pat-home-75-ex1.mp3",
    "뉘앙스가 달라요. 하나는 더 부드러워요.": "pat-study-75-ex1.mp3",
    "무료로 쓸 수 있어요? 기능 제한이 있나요?": "pat-online-75-ex1.mp3",
    "냄새가 이상해요. 먹을 수가 없어요.": "pat-complaints-75-ex1.mp3",
    "그 이후로 쭉 그랬어요. 이제는 익숙해요.": "pat-story-75-ex1.mp3",
    "다음엔 꼭 갈게요. 이번엔 양해 부탁드려요.": "pat-suggest-75-ex1.mp3",
    "죄송하지만 우리 어디서 만났었나요?": "pat-greet-85-ex1.mp3",
    "우리 어디서 만났었나요? 기억이 안 나요.": "pat-greet-85-ex2.mp3",
    "문 좀 닫아 주세요.": "pat-request-83-ex1.mp3",
    "바람이 들어와요. 창문 닫아 주세요.": "pat-request-83-ex2.mp3",
    "이 중에 뭐가 맛있어요?": "pat-cafe-97-ex1.mp3",
    "메뉴 중에 뭐가 제일 맛있어요?": "pat-cafe-97-ex2.mp3",
    "쿠팡에서 샀어요.": "pat-shop-87-ex1.mp3",
    "이거 쿠팡에서 샀어요.": "pat-shop-87-ex2.mp3",
    "이쪽으로 가면 시장이 나와요?": "pat-directions-89-ex1.mp3",
    "이쪽으로 가면 공원이 나와요?": "pat-directions-89-ex2.mp3",
    "다 말하고 나니 후련해요.": "pat-feelings-83-ex1.mp3",
    "짐을 다 푸니까 후련해요.": "pat-feelings-83-ex2.mp3",
    "그동안 행복했어요.": "pat-love-86-ex1.mp3",
    "고마워요. 그동안 행복했어요.": "pat-love-86-ex2.mp3",
    "오늘은 일찍 퇴근해요.": "pat-plans-83-ex1.mp3",
    "오늘은 일이 없어서 일찍 퇴근해요.": "pat-plans-83-ex2.mp3",
    "제 말을 들어 주세요.": "pat-polite-86-ex1.mp3",
    "화내지 말고 제 말을 들어 주세요.": "pat-polite-86-ex2.mp3",
    "쓰러질 것 같아요.": "pat-help-98-ex1.mp3",
    "어지러워서 쓰러질 것 같아요.": "pat-help-98-ex2.mp3",
    "추가 질문은 메일로 주세요. 하나씩 답변드리겠습니다.": "pat-work-77-ex1.mp3",
    "전화를 받을 수 없어요. 회의가 끝나고 드릴게요.": "pat-phone-76-ex1.mp3",
    "통증이 가라앉았어요. 약 먹은 뒤로 괜찮아요.": "pat-health-76-ex1.mp3",
    "월급이 들어왔어요. 오늘 저녁은 제가 살게요.": "pat-money-76-ex1.mp3",
    "식기세척기용 세제가 없어요. 오늘 사 와야 해요.": "pat-home-76-ex1.mp3",
    "자주 쓰는 표현이에요. 외워 두세요.": "pat-study-76-ex1.mp3",
    "앱을 지웠어요. 용량을 아끼려고요.": "pat-online-76-ex1.mp3",
    "맛이 변했어요. 예전과 달라요.": "pat-complaints-76-ex1.mp3",
    "여태까지 그런 적 없어요. 이번이 처음이에요.": "pat-story-76-ex1.mp3",
    "약속이 있어서요. 다음 기회에요.": "pat-suggest-76-ex1.mp3",
    "처음 뵙는데 친근하네요.": "pat-greet-86-ex1.mp3",
    "정말 처음 뵙는데 친근하네요. 얘기가 잘 통해요.": "pat-greet-86-ex2.mp3",
    "불 좀 켜 주세요.": "pat-request-84-ex1.mp3",
    "에어컨 좀 켜 주세요.": "pat-request-84-ex2.mp3",
    "이 케이크는 얼마예요?": "pat-cafe-98-ex1.mp3",
    "세트 메뉴는 얼마예요?": "pat-cafe-98-ex2.mp3",
    "결제할게요.": "pat-shop-88-ex1.mp3",
    "카드로 결제할게요.": "pat-shop-88-ex2.mp3",
    "길을 건너야 돼요?": "pat-directions-90-ex1.mp3",
    "여기서 길을 건너야 돼요?": "pat-directions-90-ex2.mp3",
    "무서워서 오싹해요.": "pat-feelings-84-ex1.mp3",
    "이 이야기 듣고 오싹했어요.": "pat-feelings-84-ex2.mp3",
    "저는 짝사랑이에요.": "pat-love-87-ex1.mp3",
    "짝사랑이에요. 말도 못 붙여 봤어요.": "pat-love-87-ex2.mp3",
    "주말에도 일해요?": "pat-plans-84-ex1.mp3",
    "요즘 주말에도 일해요?": "pat-plans-84-ex2.mp3",
    "잠깐만 얘기 좀 해요.": "pat-polite-87-ex1.mp3",
    "오해가 있어서 잠깐만 얘기 좀 해요.": "pat-polite-87-ex2.mp3",
    "물 좀 마시게 해 주세요.": "pat-help-99-ex1.mp3",
    "목이 말라요. 물 좀 마시게 해 주세요.": "pat-help-99-ex2.mp3",
    "정말 고생 많으셨습니다. 덕분에 잘 끝났어요.": "pat-work-78-ex1.mp3",
    "전화 받았어요? 두 번 걸었어요.": "pat-phone-77-ex1.mp3",
    "아직 낫지 않았어요. 같은 증상이 계속돼요.": "pat-health-77-ex1.mp3",
    "보너스를 받았어요. 부모님께 선물할게요.": "pat-money-77-ex1.mp3",
    "세제가 떨어졌어요. 빨래를 못 해요.": "pat-home-77-ex1.mp3",
    "이런 말 많이 들어요. 드라마에서요.": "pat-study-77-ex1.mp3",
    "다시 깔았어요. 이제 잘 돼요.": "pat-online-77-ex1.mp3",
    "고기가 덜 익었어요. 다시 해 주실 수 있나요?": "pat-complaints-77-ex1.mp3",
    "처음 겪어 보는 일이었어요. 정말 낯설었어요.": "pat-story-77-ex1.mp3",
    "일이 있어서 못 갈 것 같아요. 정말 미안해요.": "pat-suggest-77-ex1.mp3",
    "오늘 어떤 일로 오셨어요?": "pat-greet-87-ex1.mp3",
    "오늘 어떤 일로 오셨어요? 예약하셨어요?": "pat-greet-87-ex2.mp3",
    "불 좀 꺼 주세요.": "pat-request-85-ex1.mp3",
    "에어컨 꺼 주세요, 좀 추워요.": "pat-request-85-ex2.mp3",
    "아직 준비 중이에요?": "pat-cafe-99-ex1.mp3",
    "제 주문 아직 준비 중이에요?": "pat-cafe-99-ex2.mp3",
    "잔액이 부족해요.": "pat-shop-89-ex1.mp3",
    "이 카드는 잔액이 부족해요.": "pat-shop-89-ex2.mp3",
    "신호등이 있는 곳으로 가세요.": "pat-directions-91-ex1.mp3",
    "횡단보도가 있는 곳으로 가세요.": "pat-directions-91-ex2.mp3",
    "뭔가 찝찝해요.": "pat-feelings-85-ex1.mp3",
    "확인을 안 해서 찝찝해요.": "pat-feelings-85-ex2.mp3",
    "고백 받아 봤어요?": "pat-love-88-ex1.mp3",
    "지금까지 고백 받아 봤어요?": "pat-love-88-ex2.mp3",
    "우리 회사는 재택근무 할 수 있어요.": "pat-plans-85-ex1.mp3",
    "오늘은 재택근무 할 수 있어요.": "pat-plans-85-ex2.mp3",
    "도서관이에요. 조용히 말씀해 주세요.": "pat-polite-88-ex1.mp3",
    "옆 사람이 듣고 있어요. 조용히 말씀해 주세요.": "pat-polite-88-ex2.mp3",
    "도와주셔서 정말 감사합니다.": "pat-help-100-ex1.mp3",
    "바쁘신데 도와주셔서 정말 감사합니다.": "pat-help-100-ex2.mp3",
    "서류를 다시 작성해야 해요. 양식이 바뀌었어요.": "pat-work-79-ex1.mp3",
    "방금 전화했어요. 받으셨나요?": "pat-phone-78-ex1.mp3",
    "같은 증상이 계속돼요. 기침이 안 멈춰요.": "pat-health-78-ex1.mp3",
    "월급날이 언제예요? 이번 달은 25일이죠?": "pat-money-78-ex1.mp3",
    "휴지가 다 나갔어요. 화장지도 없어요.": "pat-home-78-ex1.mp3",
    "책을 읽으며 공부해요. 모르는 단어는 표시해요.": "pat-study-78-ex1.mp3",
    "화면을 캡처해서 보내 주세요. 오류가 보여요.": "pat-online-78-ex1.mp3",
    "너무 짜요. 덜 짜게 해 주세요.": "pat-complaints-78-ex1.mp3",
    "오랜만에 만났어요. 5년 만이었어요.": "pat-story-78-ex1.mp3",
    "생각보다 일이 생겼어요. 다음에 다시 약속해요.": "pat-suggest-78-ex1.mp3",
    "생일이 언제예요? 제가 축하해 줄게요.": "pat-greet-88-ex1.mp3",
    "생일이 언제예요? 저는 삼월이에요.": "pat-greet-88-ex2.mp3",
    "TV 소리 좀 줄여 주세요.": "pat-request-86-ex1.mp3",
    "속도 좀 줄여 주세요.": "pat-request-86-ex2.mp3",
    "직원 호출 버튼 있어요?": "pat-cafe-100-ex1.mp3",
    "직원 호출 버튼이 어디 있어요?": "pat-cafe-100-ex2.mp3",
    "생각해 보고 다음에 올게요.": "pat-shop-90-ex1.mp3",
    "오늘은 그냥 다음에 올게요.": "pat-shop-90-ex2.mp3",
    "지하철은 몇 시에 끊겨요?": "pat-directions-92-ex1.mp3",
    "이 노선 지하철은 몇 시에 끊겨요?": "pat-directions-92-ex2.mp3",
    "발표 앞이라 긴장돼요.": "pat-feelings-86-ex1.mp3",
    "면접이라 너무 긴장돼요.": "pat-feelings-86-ex2.mp3",
    "고백을 거절했어요.": "pat-love-89-ex1.mp3",
    "미안했지만 거절했어요.": "pat-love-89-ex2.mp3",
    "오늘 회사에 지각했어요.": "pat-plans-86-ex1.mp3",
    "버스가 늦어서 회사에 지각했어요.": "pat-plans-86-ex2.mp3",
    "큰 소리로 말하지 말아 주세요.": "pat-polite-89-ex1.mp3",
    "아이가 자요. 큰 소리로 말하지 말아 주세요.": "pat-polite-89-ex2.mp3",
    "감기약 주세요. 콧물이 계속 나요.": "pat-help-101-ex1.mp3",
    "도장 날인을 받아야 합니다. 대표님께 결재 올릴게요.": "pat-work-80-ex1.mp3",
    "전화 받아 주셔서 감사해요. 짧게 말씀드릴게요.": "pat-phone-79-ex1.mp3",
    "부작용이 생겼어요. 어제부터 두드러기가 났어요.": "pat-health-79-ex1.mp3",
    "아르바이트비를 받았어요. 이번 달은 많이 일했어요.": "pat-money-79-ex1.mp3",
    "장 본 것 좀 정리해 줄래? 냉장고에 넣어 줘.": "pat-home-79-ex1.mp3",
    "기초부터 시작해야 해요. 한글부터요.": "pat-study-79-ex1.mp3",
    "오류 메시지가 떴어요. 화면을 보내 드릴게요.": "pat-online-79-ex1.mp3",
    "식어서 왔어요. 다시 데워 주세요.": "pat-complaints-79-ex1.mp3",
    "우연히 만났어요. 길에서 마주쳤어요.": "pat-story-79-ex1.mp3",
    "약속을 바꿔도 될까요? 내일은 어려워요.": "pat-suggest-79-ex1.mp3",
    "혈액형이 뭐예요? 저는 A형이에요.": "pat-greet-89-ex1.mp3",
    "혈액형이 뭐예요? 성격이랑 잘 맞아요?": "pat-greet-89-ex2.mp3",
    "볼륨 좀 늘려 주세요.": "pat-request-87-ex1.mp3",
    "밝기 좀 늘려 주세요.": "pat-request-87-ex2.mp3",
    "아이스 아메리카노 한 잔 주세요. 텀블러에 받을 수 있어요?": "pat-cafe-101-ex1.mp3",
    "이거 어디에 있어요?": "pat-shop-91-ex1.mp3",
    "같은 거 어디에 있어요?": "pat-shop-91-ex2.mp3",
    "이 근처에 주유소 있어요?": "pat-directions-93-ex1.mp3",
    "근처에 주유소 있어요?": "pat-directions-93-ex2.mp3",
    "떨려요. 첫 무대라서요.": "pat-feelings-87-ex1.mp3",
    "손이 떨려요.": "pat-feelings-87-ex2.mp3",
    "사실 친구 이상으로 좋아해요.": "pat-love-90-ex1.mp3",
    "친구 이상으로 좋아해요.": "pat-love-90-ex2.mp3",
    "다음 주에 출장을 갑니다.": "pat-plans-87-ex1.mp3",
    "다음 주 부산으로 출장을 갑니다.": "pat-plans-87-ex2.mp3",
    "여기서 줄 서 주세요.": "pat-polite-90-ex1.mp3",
    "차례대로 줄 서 주세요.": "pat-polite-90-ex2.mp3",
    "감기약은 식후에 먹나요? 하루 세 번이면 돼요?": "pat-help-102-ex1.mp3",
    "서명할 곳을 알려 주세요. 여기인가요?": "pat-work-81-ex1.mp3",
    "통화 끝나고 알려 드릴게요. 지금 통화 중이에요.": "pat-phone-80-ex1.mp3",
    "약을 다 먹었어요. 더 받아야 하나요?": "pat-health-80-ex1.mp3",
    "시급이 얼마예요? 최저임금 이상인가요?": "pat-money-80-ex1.mp3",
    "냉동실에 넣어 줘. 나중에 먹으려고요.": "pat-home-80-ex1.mp3",
    "한글을 다 읽을 수 있어요. 이제 단어를 외워요.": "pat-study-80-ex1.mp3",
    "새로고침을 해 보세요. 그럼 다시 나와요.": "pat-online-80-ex1.mp3",
    "양이 너무 적어요. 사진과 너무 달라요.": "pat-complaints-80-ex1.mp3",
    "그렇게 다시 연락하게 됐어요. 지금도 연락해요.": "pat-story-80-ex1.mp3",
    "취소해야 할 것 같아요. 아파서요.": "pat-suggest-80-ex1.mp3",
    "주말에는 보통 뭐 해요?": "pat-greet-90-ex1.mp3",
    "주말에는 보통 뭐 해요? 집에 있는 편이에요?": "pat-greet-90-ex2.mp3",
    "이거 새걸로 바꿔 드릴까요?": "pat-request-88-ex1.mp3",
    "돈을 바꿔 드릴까요?": "pat-request-88-ex2.mp3",
    "따뜻한 아메리카노 주세요. 설탕은 필요 없어요.": "pat-cafe-102-ex1.mp3",
    "봉투 값이 얼마예요?": "pat-shop-92-ex1.mp3",
    "봉투 값도 내야 해요?": "pat-shop-92-ex2.mp3",
    "여기서 주차할 수 있어요?": "pat-directions-94-ex1.mp3",
    "공원 앞에서 주차할 수 있어요?": "pat-directions-94-ex2.mp3",
    "아직도 얼떨떨해요.": "pat-feelings-88-ex1.mp3",
    "갑자기 일이 생겨서 얼떨떨해요.": "pat-feelings-88-ex2.mp3",
    "우리 오래 사귀자.": "pat-love-91-ex1.mp3",
    "우리 오래 사귀자, 약속해.": "pat-love-91-ex2.mp3",
    "출장 일정을 보내 주세요.": "pat-plans-88-ex1.mp3",
    "출장 일정을 이메일로 보내 주세요.": "pat-plans-88-ex2.mp3",
    "순서를 지켜 주세요.": "pat-polite-91-ex1.mp3",
    "줄을 서서 순서를 지켜 주세요.": "pat-polite-91-ex2.mp3",
    "하루에 몇 번 먹어야 해요? 잊어버리지 않게 알려 주세요.": "pat-help-103-ex1.mp3",
    "비서실에 문의해 주세요. 일정은 그쪽에서 관리해요.": "pat-work-82-ex1.mp3",
    "통화 중에 미안해요. 잠깐만 시간 내 주세요.": "pat-phone-81-ex1.mp3",
    "약을 깜빡했어요. 지금 먹어도 될까요?": "pat-health-81-ex1.mp3",
    "수당이 붙어요? 야간 근무도 있어요.": "pat-money-81-ex1.mp3",
    "전자레인지에 데워 먹어. 2분이면 돼.": "pat-home-81-ex1.mp3",
    "읽기는 되는데 말이 안 나와요. 말할 기회가 없어서요.": "pat-study-81-ex1.mp3",
    "인터넷 연결을 확인해 주세요. 데이터를 껐다 켜 보세요.": "pat-online-81-ex1.mp3",
    "계산이 잘못됐어요. 두 번 계산됐어요.": "pat-complaints-81-ex1.mp3",
    "그 일 이후로 사이가 좋아졌어요. 서로 더 이해하게 됐어요.": "pat-story-81-ex1.mp3",
    "날짜를 다시 정해요. 다음 주는 괜찮아요?": "pat-suggest-81-ex1.mp3",
    "평소에 뭐 좋아해요? 저는 음악 듣는 게 좋아요.": "pat-greet-91-ex1.mp3",
    "평소에 뭐 좋아해요? 먹는 거 좋아해요?": "pat-greet-91-ex2.mp3",
    "도와 드릴까요?": "pat-request-89-ex1.mp3",
    "봉투 하나 드릴까요?": "pat-request-89-ex2.mp3",
    "아메리카노 큰 사이즈로 주세요. 금방 마실 거예요.": "pat-cafe-103-ex1.mp3",
    "배송비 포함이에요?": "pat-shop-93-ex1.mp3",
    "이 가격은 배송비 포함이에요?": "pat-shop-93-ex2.mp3",
    "주차비가 얼마예요?": "pat-directions-95-ex1.mp3",
    "주차비가 한 시간에 얼마예요?": "pat-directions-95-ex2.mp3",
    "어이없어요. 그런 말을 하다니.": "pat-feelings-89-ex1.mp3",
    "어이없어서 말도 못 했어요.": "pat-feelings-89-ex2.mp3",
    "데이트 코스 어디가 좋아요?": "pat-love-92-ex1.mp3",
    "이 근처에 데이트 코스 어디가 좋아요?": "pat-love-92-ex2.mp3",
    "다음 주 휴가를 신청했어요.": "pat-plans-89-ex1.mp3",
    "여름 휴가를 신청했어요.": "pat-plans-89-ex2.mp3",
    "죄송하지만 조금만 비켜 주세요.": "pat-polite-92-ex1.mp3",
    "지나갈 수 있게 조금만 비켜 주세요.": "pat-polite-92-ex2.mp3",
    "약은 몇 일분이에요? 사흘 치인가요?": "pat-help-104-ex1.mp3",
    "인사팀에 연락했어요. 서류를 이메일로 보낸다고 합니다.": "pat-work-83-ex1.mp3",
    "이따가 다시 걸게요. 지금 들어가야 해서요.": "pat-phone-82-ex1.mp3",
    "약을 다시 받고 싶어요. 만성 질환 약이에요.": "pat-health-82-ex1.mp3",
    "세금을 떼고 받아요? 3.3% 공제인가요?": "pat-money-82-ex1.mp3",
    "밥이 식었어요. 다시 데워 올게요.": "pat-home-82-ex1.mp3",
    "매일 10분이라도 하세요. 꾸준함이 중요해요.": "pat-study-82-ex1.mp3",
    "비행기 모드를 꺼 주세요. 그래도 안 되나요?": "pat-online-82-ex1.mp3",
    "돈이 이중으로 결제됐어요. 카드 문자를 보여 드릴게요.": "pat-complaints-82-ex1.mp3",
    "그때 좋았던 기억이 나요. 그 시절이 그리워요.": "pat-story-82-ex1.mp3",
    "이번 주는 어려워요. 다음 주에 만나요.": "pat-suggest-82-ex1.mp3",
    "저도 그거 좋아해요. 저랑 비슷하네요.": "pat-greet-92-ex1.mp3",
    "우와, 저랑 비슷하네요! 저도 아침형이에요.": "pat-greet-92-ex2.mp3",
    "제가 도와드릴게요.": "pat-request-90-ex1.mp3",
    "안내해 드릴게요.": "pat-request-90-ex2.mp3",
    "라떼 한 잔 주세요. 우유는 따뜻하게요.": "pat-cafe-104-ex1.mp3",
    "주소를 다시 말씀해 주세요.": "pat-shop-94-ex1.mp3",
    "받는 사람 주소를 다시 말씀해 주세요.": "pat-shop-94-ex2.mp3",
    "차가 고장 났어요.": "pat-directions-96-ex1.mp3",
    "차가 고장 나서 견인차를 불러야 해요.": "pat-directions-96-ex2.mp3",
    "화가 나요.": "pat-feelings-90-ex1.mp3",
    "그 말을 들으니 화가 나요.": "pat-feelings-90-ex2.mp3",
    "우리 사진 찍자.": "pat-love-93-ex1.mp3",
    "여기 예쁘다. 우리 사진 찍자.": "pat-love-93-ex2.mp3",
    "이번 주는 쉬어요.": "pat-plans-90-ex1.mp3",
    "몸이 안 좋아서 이번 주는 쉬어요.": "pat-plans-90-ex2.mp3",
    "죄송하지만 길 좀 비켜 주시겠어요?": "pat-polite-93-ex1.mp3",
    "짐이 많아서 그런데 길 좀 비켜 주시겠어요?": "pat-polite-93-ex2.mp3",
    "이 약은 졸릴 수 있어요? 운전해야 해서요.": "pat-help-105-ex1.mp3",
    "급여명세서를 받았어요. 야근 수당이 잘 들어왔네요.": "pat-work-84-ex1.mp3",
    "점심시간에 걸면 안 돼요? 그때가 좋아서요.": "pat-phone-83-ex1.mp3",
    "건강검진을 예약하고 싶어요. 국가 검진 대상자예요.": "pat-health-83-ex1.mp3",
    "공제 후 금액이에요? 명세서를 받을 수 있을까요?": "pat-money-83-ex1.mp3",
    "물 좀 끓여 주세요. 라면 먹고 싶어요.": "pat-home-83-ex1.mp3",
    "꾸준함이 중요해요. 매일 같은 시간에 해요.": "pat-study-83-ex1.mp3",
    "와이파이에서만 되나요? 데이터로는 안 열려요.": "pat-online-83-ex1.mp3",
    "금액이 달라요. 메뉴에 쓴 가격과 달라요.": "pat-complaints-83-ex1.mp3",
    "그리운 생각이 들어요. 고향 친구들이 보고 싶어요.": "pat-story-83-ex1.mp3",
    "다음 주에는 시간 괜찮아요? 화요일이요.": "pat-suggest-83-ex1.mp3",
    "말씀 감사합니다. 큰 힘이 되네요.": "pat-greet-93-ex1.mp3",
    "따뜻한 말씀 감사합니다.": "pat-greet-93-ex2.mp3",
    "친구를 잠깐 기다려 주세요.": "pat-request-91-ex1.mp3",
    "결과를 기다려 주세요.": "pat-request-91-ex2.mp3",
    "바닐라 라떼 주세요. 시럽은 조금만요.": "pat-cafe-105-ex1.mp3",
    "받는 사람 이름이 뭐예요?": "pat-shop-95-ex1.mp3",
    "선물 받는 분 이름이 뭐예요?": "pat-shop-95-ex2.mp3",
    "지하철과 버스 중에 뭐가 빨라요?": "pat-directions-97-ex1.mp3",
    "여기서 공항까지 지하철과 버스 중에 뭐가 빨라요?": "pat-directions-97-ex2.mp3",
    "열 받아요. 계속 무시하니까요.": "pat-feelings-91-ex1.mp3",
    "정말 열 받아요.": "pat-feelings-91-ex2.mp3",
    "같이 있어서 좋아요.": "pat-love-94-ex1.mp3",
    "이렇게 같이 있어서 좋아요.": "pat-love-94-ex2.mp3",
    "우리 팀은 몇 명이에요?": "pat-plans-91-ex1.mp3",
    "새 회사 팀은 몇 명이에요?": "pat-plans-91-ex2.mp3",
    "여기서 기다리시면 돼요.": "pat-polite-94-ex1.mp3",
    "잠시만 여기서 기다리시면 돼요.": "pat-polite-94-ex2.mp3",
    "술이랑 같이 먹어도 돼요? 저녁에 모임이 있어요.": "pat-help-106-ex1.mp3",
    "급여일은 언제예요? 이번 달은 25일이죠?": "pat-work-85-ex1.mp3",
    "언제 전화 드리는 게 좋아요? 오전은 어려우신가요?": "pat-phone-84-ex1.mp3",
    "검진 결과를 받고 싶어요. 우편으로 왔다고 들었어요.": "pat-health-84-ex1.mp3",
    "이체를 승인해 주세요. 오늘까지 보내야 해요.": "pat-money-84-ex1.mp3",
    "커피 한 잔 내려 줄게. 잠깐 앉아.": "pat-home-84-ex1.mp3",
    "포기하지 마세요. 곧 늘 거예요.": "pat-study-84-ex1.mp3",
    "데이터로 써도 돼요? 용량이 남아요.": "pat-online-84-ex1.mp3",
    "표시된 가격과 달라요. 계산서를 확인해 주세요.": "pat-complaints-84-ex1.mp3",
    "옛날 생각이 나요. 학창 시절이 떠올라요.": "pat-story-84-ex1.mp3",
    "화요일은 어때요? 저는 저녁이 좋아요.": "pat-suggest-84-ex1.mp3",
    "덕분에 잘 지내요. 항상 고마워요.": "pat-greet-94-ex1.mp3",
    "덕분에 잘 지내요. 신경 써 주셔서 감사해요.": "pat-greet-94-ex2.mp3",
    "빨리 익을 수 있게 도와주세요.": "pat-request-92-ex1.mp3",
    "혼자 할 수 있게 도와주세요.": "pat-request-92-ex2.mp3",
    "카페라떼 아이스로 주세요. 샷은 두 개로 해 주세요.": "pat-cafe-106-ex1.mp3",
    "전화번호를 남겨 주세요.": "pat-shop-96-ex1.mp3",
    "연락처를 남겨 주시면 알려 드릴게요.": "pat-shop-96-ex2.mp3",
    "걸어서 갈 수 있는 거리예요?": "pat-directions-98-ex1.mp3",
    "호텔까지 걸어서 갈 수 있는 거리예요?": "pat-directions-98-ex2.mp3",
    "눈물 나요. 너무 감동이에요.": "pat-feelings-92-ex1.mp3",
    "너무 기뻐서 눈물 나요.": "pat-feelings-92-ex2.mp3",
    "잘 다녀와요!": "pat-love-95-ex1.mp3",
    "여행 잘 다녀와요.": "pat-love-95-ex2.mp3",
    "팀장님이 누구예요?": "pat-plans-92-ex1.mp3",
    "새로 오신 팀장님이 누구예요?": "pat-plans-92-ex2.mp3",
    "문제가 있으면 직원에게 말씀해 주세요.": "pat-polite-95-ex1.mp3",
    "필요하시면 언제든지 직원에게 말씀해 주세요.": "pat-polite-95-ex2.mp3",
    "공복에 먹어도 돼요? 아침을 거를 때가 있어요.": "pat-help-107-ex1.mp3",
    "연차 잔액을 확인하고 싶어요. 시스템에서 안 보여서요.": "pat-work-86-ex1.mp3",
    "오전에 전화드릴게요. 열 시쯤이면 될까요?": "pat-phone-85-ex1.mp3",
    "금식해야 하나요? 몇 시간 전부터요?": "pat-health-85-ex1.mp3",
    "결제 승인 문자를 받았어요. 금액이 맞나요?": "pat-money-85-ex1.mp3",
    "차 마실래요? 따뜻한 녹차가 있어요.": "pat-home-85-ex1.mp3",
    "정말 잘하고 있어요. 계속 이렇게 해 보세요.": "pat-study-85-ex1.mp3",
    "자동 재생을 꺼 주세요. 배터리가 빨리 닳아요.": "pat-online-85-ex1.mp3",
    "환율이 너무 불리해요. 다시 확인해 주세요.": "pat-complaints-85-ex1.mp3",
    "그때가 그리워요. 아무 걱정이 없었는데요.": "pat-story-85-ex1.mp3",
    "오후가 좋아요. 오전에는 수업이 있어요.": "pat-suggest-85-ex1.mp3",
    "네, 잘 지내고 있어요.": "pat-greet-95-ex1.mp3",
    "별일 없이 잘 지내고 있어요.": "pat-greet-95-ex2.mp3",
    "이 부분에 대해 설명해 주시겠어요?": "pat-request-93-ex1.mp3",
    "규정에 대해 설명해 주시겠어요?": "pat-request-93-ex2.mp3",
    "카푸치노 한 잔 주세요. 시나몬 가루 좀 뿌려 주세요.": "pat-cafe-107-ex1.mp3",
    "주문 확인 문자를 받았어요.": "pat-shop-97-ex1.mp3",
    "방금 주문 확인 문자를 받았어요.": "pat-shop-97-ex2.mp3",
    "처음이라 잘 모르겠어요.": "pat-directions-99-ex1.mp3",
    "이 동네는 처음이라 잘 모르겠어요.": "pat-directions-99-ex2.mp3",
    "그 이야기를 들으니 마음이 아파요.": "pat-feelings-93-ex1.mp3",
    "보기만 해도 마음이 아파요.": "pat-feelings-93-ex2.mp3",
    "기다릴게요.": "pat-love-96-ex1.mp3",
    "늦어도 괜찮아요. 기다릴게요.": "pat-love-96-ex2.mp3",
    "회식은 몇 시에 시작해요?": "pat-plans-93-ex1.mp3",
    "오늘 회식은 몇 시에 시작해요?": "pat-plans-93-ex2.mp3",
    "제가 다시 연락드리겠습니다.": "pat-polite-96-ex1.mp3",
    "확인 후 제가 다시 연락드리겠습니다.": "pat-polite-96-ex2.mp3",
    "이 약은 얼마예요? 영수증도 주세요.": "pat-help-108-ex1.mp3",
    "승진하셨다면서요? 정말 축하드려요!": "pat-work-87-ex1.mp3",
    "오후에 다시 연락드릴게요. 결과가 나오면요.": "pat-phone-86-ex1.mp3",
    "검사 전에 물도 못 마셔요? 아침에 약이 있어요.": "pat-health-86-ex1.mp3",
    "승인 문자를 보내 주세요. 회사에 제출할게요.": "pat-money-86-ex1.mp3",
    "뭐 마실 거 있어요? 주스도 사 왔어요.": "pat-home-86-ex1.mp3",
    "이제 조금 편해졌어요. 예전보다 잘 들려요.": "pat-study-86-ex1.mp3",
    "화질을 낮춰 주세요. 데이터가 부족해요.": "pat-online-86-ex1.mp3",
    "취소가 안 됐어요. 아직 결제가 남아 있어요.": "pat-complaints-86-ex1.mp3",
    "지금도 기억나요. 그날 본 노을이요.": "pat-story-86-ex1.mp3",
    "아침은 좀 어려워요. 다른 시간으로요.": "pat-suggest-86-ex1.mp3",
    "별일 없어요. 그냥 집에서 쉬었어요.": "pat-greet-96-ex1.mp3",
    "별일 없어요. 너는 어때요?": "pat-greet-96-ex2.mp3",
    "이 근처 맛집을 추천해 주시겠어요?": "pat-request-94-ex1.mp3",
    "초보자용 책을 추천해 주시겠어요?": "pat-request-94-ex2.mp3",
    "콜드브루 한 잔 주세요. 산미가 적은 걸로요.": "pat-cafe-108-ex1.mp3",
    "이거 맞는지 확인해 주세요.": "pat-shop-98-ex1.mp3",
    "주소가 맞는지 확인해 주세요.": "pat-shop-98-ex2.mp3",
    "친절하게 알려 주셔서 감사해요.": "pat-directions-100-ex1.mp3",
    "길 알려 주셔서 정말 감사해요.": "pat-directions-100-ex2.mp3",
    "커피 마시니까 힘이 나요.": "pat-feelings-94-ex1.mp3",
    "응원해 주셔서 힘이 나요.": "pat-feelings-94-ex2.mp3",
    "조심히 가요.": "pat-love-97-ex1.mp3",
    "밤이니까 조심히 가요.": "pat-love-97-ex2.mp3",
    "죄송하지만 오늘 회식에 못 가요.": "pat-plans-94-ex1.mp3",
    "아이가 아파서 회식에 못 가요.": "pat-plans-94-ex2.mp3",
    "천천히 하셔도 돼요.": "pat-polite-97-ex1.mp3",
    "급하지 않아요. 천천히 하셔도 돼요.": "pat-polite-97-ex2.mp3",
    "처방전 없이 살 수 있어요? 가벼운 두통이에요.": "pat-help-109-ex1.mp3",
    "새 프로젝트에 참여하게 됐습니다. 잘 부탁드립니다.": "pat-work-88-ex1.mp3",
    "통화 예약할 수 있어요? 상담원님과 이야기하고 싶어요.": "pat-phone-87-ex1.mp3",
    "예약 시간에 늦었어요. 아직 진료받을 수 있을까요?": "pat-health-87-ex1.mp3",
    "결제 내역을 보내 주세요. 정산할게요.": "pat-money-87-ex1.mp3",
    "과일 좀 깎아 줄까? 사과가 맛있어.": "pat-home-87-ex1.mp3",
    "실력이 늘었어요. 발음이 좋아졌어요.": "pat-study-87-ex1.mp3",
    "자막을 켜 주세요. 한국어 자막으로요.": "pat-online-87-ex1.mp3",
    "예약이 안 돼 있어요. 이메일을 보여 드릴게요.": "pat-complaints-87-ex1.mp3",
    "잊을 수가 없어요. 정말 인상적이었어요.": "pat-story-87-ex1.mp3",
    "늦은 시간은 안 돼요. 집이 멀어서요.": "pat-suggest-87-ex1.mp3",
    "그럭저럭 지내요. 요즘 좀 바빠요.": "pat-greet-97-ex1.mp3",
    "그럭저럭 지내요. 몸만 괜찮으면 돼요.": "pat-greet-97-ex2.mp3",
    "이거 한번 확인해 보시겠어요?": "pat-request-95-ex1.mp3",
    "일정 한번 확인해 보시겠어요?": "pat-request-95-ex2.mp3",
    "콜드브루는 산미가 있어요? 부드러운 걸 좋아해요.": "pat-cafe-109-ex1.mp3",
    "사이즈 표 좀 보여 주세요.": "pat-shop-99-ex1.mp3",
    "이 옷 사이즈 표 좀 보여 주세요.": "pat-shop-99-ex2.mp3",
    "지하철 2호선 어디서 타요? 이 근처에 역이 있어요?": "pat-directions-101-ex1.mp3",
    "오늘은 의욕이 없어요.": "pat-feelings-95-ex1.mp3",
    "비 오는 날은 의욕이 없어요.": "pat-feelings-95-ex2.mp3",
    "생일 선물 뭐 받고 싶어요?": "pat-love-98-ex1.mp3",
    "다음 주 생일인데 생일 선물 뭐 받고 싶어요?": "pat-love-98-ex2.mp3",
    "일이 끝나고 연락할게요.": "pat-plans-95-ex1.mp3",
    "일이 끝나고 연락할게요. 늦을 수도 있어요.": "pat-plans-95-ex2.mp3",
    "오늘은 무리하지 마세요.": "pat-polite-98-ex1.mp3",
    "아직 몸이 안 좋으니 무리하지 마세요.": "pat-polite-98-ex2.mp3",
    "상비약 좀 추천해 주세요. 여행 갈 때 챙기려고요.": "pat-help-110-ex1.mp3",
    "업무 분담을 다시 정하죠. 이번 주 일정이 바뀌었으니까요.": "pat-work-89-ex1.mp3",
    "통역을 요청할 수 있어요? 한국어로는 잘 못해서요.": "pat-phone-88-ex1.mp3",
    "진료 예약을 취소하고 싶어요. 다음 주로 미룰게요.": "pat-health-88-ex1.mp3",
    "정산할게요. 영수증을 모아 주세요.": "pat-money-88-ex1.mp3",
    "디저트는 냉장고에 있어요. 편하게 꺼내 드세요.": "pat-home-88-ex1.mp3",
    "어려워도 해 봐요. 틀려도 괜찮아요.": "pat-study-88-ex1.mp3",
    "배속으로 들어요. 1.5배가 딱 좋아요.": "pat-online-88-ex1.mp3",
    "예약 번호가 없어요. 이름으로 찾아 주세요.": "pat-complaints-88-ex1.mp3",
    "기억이 잘 안 나요. 오래돼서요.": "pat-story-88-ex1.mp3",
    "그 시간에 맞춰 갈게요. 걱정 마세요.": "pat-suggest-88-ex1.mp3",
    "저는 한국에 유학 왔어요. 대학교에서 회계를 배워요.": "pat-greet-98-ex1.mp3",
    "저는 한국에 유학 왔어요. 내년에 졸업해요.": "pat-greet-98-ex2.mp3",
    "저를 따라와 주세요.": "pat-request-96-ex1.mp3",
    "이쪽으로 따라와 주세요.": "pat-request-96-ex2.mp3",
    "플랫 화이트 있어요? 우유 양이 많으면 좋겠어요.": "pat-cafe-110-ex1.mp3",
    "두 가지 색 다 보여 주세요.": "pat-shop-100-ex1.mp3",
    "검정이랑 흰색 다 보여 주세요.": "pat-shop-100-ex2.mp3",
    "이 역은 몇 호선이에요? 갈아타야 하나요?": "pat-directions-102-ex1.mp3",
    "집중이 안 돼요.": "pat-feelings-96-ex1.mp3",
    "너무 시끄러워서 집중이 안 돼요.": "pat-feelings-96-ex2.mp3",
    "우리 언제 만나요?": "pat-love-99-ex1.mp3",
    "이번 주에 우리 언제 만나요?": "pat-love-99-ex2.mp3",
    "죄송해요, 일정을 다시 잡읍시다.": "pat-plans-96-ex1.mp3",
    "다음 주로 일정을 다시 잡읍시다.": "pat-plans-96-ex2.mp3",
    "길이 미끄러워요. 조심해서 다녀오세요.": "pat-polite-99-ex1.mp3",
    "비가 와요. 조심해서 다녀오세요.": "pat-polite-99-ex2.mp3",
    "소화제 있어요? 배가 좀 더부룩해요.": "pat-help-111-ex1.mp3",
    "일정표를 공유드렸습니다. 확인하고 안 되는 시간 알려 주세요.": "pat-work-90-ex1.mp3",
    "1345에 전화해 보세요. 무료 통역도 있어요.": "pat-phone-89-ex1.mp3",
    "예약 날짜를 바꿀 수 있어요? 목요일로 바꾸고 싶어요.": "pat-health-89-ex1.mp3",
    "1/N로 나눠요. 총 4명이니까요.": "pat-money-89-ex1.mp3",
    "아무 데나 편하게 앉으세요. 소파도 괜찮아요.": "pat-home-89-ex1.mp3",
    "틀려도 괜찮아요. 말하는 게 더 중요해요.": "pat-study-89-ex1.mp3",
    "북마크해 두었어요. 다시 찾기 쉬워요.": "pat-online-89-ex1.mp3",
    "예약자 이름이 잘못 들어갔어요. 수정해 주세요.": "pat-complaints-89-ex1.mp3",
    "기억이 가물가물해요. 이름이 생각 안 나요.": "pat-story-89-ex1.mp3",
    "한 명 더 데려가도 돼요? 친구가 관심 있어요.": "pat-suggest-89-ex1.mp3",
    "어느 나라 사람이에요?": "pat-greet-99-ex1.mp3",
    "어느 나라 사람이에요? 억양이 멋있어요.": "pat-greet-99-ex2.mp3",
    "지금 바로 보내 주세요.": "pat-request-97-ex1.mp3",
    "지금 바로 확인해 주세요.": "pat-request-97-ex2.mp3",
    "모카 한 잔 주세요. 휘핑크림 빼고요.": "pat-cafe-111-ex1.mp3",
    "이 옷 입어봐도 될까요? 피팅룸 어디예요?": "pat-shop-101-ex1.mp3",
    "4호선으로 갈아타야 해요? 어디서 갈아타요?": "pat-directions-103-ex1.mp3",
    "생각이 많아서 머리가 복잡해요.": "pat-feelings-97-ex1.mp3",
    "일이 많아서 머리가 복잡해요.": "pat-feelings-97-ex2.mp3",
    "너 때문에 행복해.": "pat-love-100-ex1.mp3",
    "매일 너 때문에 행복해.": "pat-love-100-ex2.mp3",
    "이번 일정은 취소할게요.": "pat-plans-97-ex1.mp3",
    "다음 주 일정은 취소할게요.": "pat-plans-97-ex2.mp3",
    "불편하시면 말씀해 주세요.": "pat-polite-100-ex1.mp3",
    "불편하시면 언제든지 말씀해 주세요.": "pat-polite-100-ex2.mp3",
    "두통약 주세요. 머리가 깨질 것 같아요.": "pat-help-112-ex1.mp3",
    "체크리스트대로 확인해 주세요. 빠진 항목이 없는지 봐 주세요.": "pat-work-91-ex1.mp3",
    "1330에 전화하면 돼요. 영어 상담이 됩니다.": "pat-phone-90-ex1.mp3",
    "다음 예약이 언제예요? 문자로 받을 수 있나요?": "pat-health-90-ex1.mp3",
    "내가 얼마 내야 돼? 계산서 보여 줘.": "pat-money-90-ex1.mp3",
    "집은 어디세요? 서울이에요.": "pat-home-90-ex1.mp3",
    "자신 있게 말해 보세요. 천천히 해도 돼요.": "pat-study-90-ex1.mp3",
    "검색해 봤는데 없어요. 다른 검색어로 해 볼게요.": "pat-online-90-ex1.mp3",
    "날짜가 잘못됐어요. 토요일로 했는데요.": "pat-complaints-90-ex1.mp3",
    "까맣게 잊고 있었어요. 약속이 있었는데요.": "pat-story-90-ex1.mp3",
    "물론이에요. 더 오고 싶으면 불러요.": "pat-suggest-90-ex1.mp3",
    "오늘 정말 즐거웠어요. 감사합니다.": "pat-greet-100-ex1.mp3",
    "얘기 많이 나눠서 즐거웠어요.": "pat-greet-100-ex2.mp3",
    "연락해 주실 때까지 기다릴게요.": "pat-request-98-ex1.mp3",
    "끝내 주실 때까지 여기서 기다릴게요.": "pat-request-98-ex2.mp3",
    "휘핑크림 빼 주세요. 덜 달게 마시고 싶어요.": "pat-cafe-112-ex1.mp3",
    "피팅룸 어디에 있어요? 이거 입어보고 싶어요.": "pat-shop-102-ex1.mp3",
    "시청역에서 갈아타세요. 2호선 방향이에요.": "pat-directions-104-ex1.mp3",
    "아무 생각 없어요. 그냥 멍하니 있어요.": "pat-feelings-98-ex1.mp3",
    "지금은 아무 생각 없어요.": "pat-feelings-98-ex2.mp3",
    "주말에 시간 있어? 같이 영화 보러 갈래?": "pat-love-101-ex1.mp3",
    "미리 말해 주셔야 돼요.": "pat-plans-98-ex1.mp3",
    "일정 변경은 미리 말해 주셔야 돼요.": "pat-plans-98-ex2.mp3",
    "수고하셨습니다. 내일 뵙겠습니다.": "pat-polite-101-ex1.mp3",
    "붙이는 파스 있어요? 어깨가 아파요.": "pat-help-113-ex1.mp3",
    "이번 달 실적이 좋아요. 지난달보다 10% 늘었어요.": "pat-work-92-ex1.mp3",
    "자동 응답이 나와요. 상담원 연결은 몇 번이에요?": "pat-phone-91-ex1.mp3",
    "병원에 갈 시간이 없어요. 야간 진료가 가능한가요?": "pat-health-91-ex1.mp3",
    "이거 내가 낼게. 너는 커피 사 줘.": "pat-money-91-ex1.mp3",
    "몇 층에 사세요? 12층에 살아요.": "pat-home-91-ex1.mp3",
    "이해했어요. 이제 알 것 같아요.": "pat-study-91-ex1.mp3",
    "검색어를 다시 입력해 주세요. 띄어쓰기를 확인해요.": "pat-online-91-ex1.mp3",
    "주소가 틀렸어요. 동을 잘못 적었어요.": "pat-complaints-91-ex1.mp3",
    "그런 것 같아요. 확실하지는 않아요.": "pat-story-91-ex1.mp3",
    "당연히 괜찮아요. 언제든 환영이에요.": "pat-suggest-91-ex1.mp3",
    "어, 왔어? 다들 기다렸어.": "pat-greet-101-ex1.mp3",
    "안내문을 붙여 주면 좋을 것 같아요.": "pat-request-99-ex1.mp3",
    "다시 한번 설명해 주면 좋을 것 같아요.": "pat-request-99-ex2.mp3",
    "카라멜 마키아토 주세요. 얼음은 조금만 넣어 주세요.": "pat-cafe-113-ex1.mp3",
    "피팅룸 비어 있어요? 잠깐 기다릴게요.": "pat-shop-103-ex1.mp3",
    "반대편 승강장으로 가야 해요. 계단을 건너가세요.": "pat-directions-105-ex1.mp3",
    "기분 전환이 필요해요.": "pat-feelings-99-ex1.mp3",
    "산책하러 나갈까요? 기분 전환이 필요해요.": "pat-feelings-99-ex2.mp3",
    "이번 주에 한 번 볼까? 금요일은 어때?": "pat-love-102-ex1.mp3",
    "계획대로 될 것 같아요.": "pat-plans-99-ex1.mp3",
    "오늘은 계획대로 될 것 같아요.": "pat-plans-99-ex2.mp3",
    "수고 많으셨어요. 오늘도 고생하셨어요.": "pat-polite-102-ex1.mp3",
    "밴드 있나요? 손가락을 베었어요.": "pat-help-114-ex1.mp3",
    "목표를 달성했습니다. 팀 덕분입니다.": "pat-work-93-ex1.mp3",
    "버튼을 누르면 돼요. 2번을 누르세요.": "pat-phone-92-ex1.mp3",
    "야간 진료를 해요? 일 끝나고 갈게요.": "pat-health-92-ex1.mp3",
    "돈 문제는 확실하게 하자. 나중에 오해 없게.": "pat-money-92-ex1.mp3",
    "집에서 하는 일이 많아요. 빨래에 청소에 바빠요.": "pat-home-92-ex1.mp3",
    "이제 알 것 같아요. 설명 감사합니다.": "pat-study-92-ex1.mp3",
    "이 정보가 맞나요? 홈페이지와 달라서요.": "pat-online-92-ex1.mp3",
    "물건이 안 왔어요. 배송 완료라고 떠요.": "pat-complaints-92-ex1.mp3",
    "그럴 수도 있겠어요. 한번 확인해 볼게요.": "pat-story-92-ex1.mp3",
    "그럼요, 좋아요. 저도 보고 싶었어요.": "pat-suggest-92-ex1.mp3",
    "왔구나! 밥은 먹었니?": "pat-greet-102-ex1.mp3",
    "사진 좀 찍어 주시겠어요? 이 버튼만 누르시면 돼요.": "pat-request-101-ex1.mp3",
    "연유 라떼 주세요. 단 걸 당기네요.": "pat-cafe-114-ex1.mp3",
    "이거 한 사이즈 큰 걸로 주세요. 어깨가 좁아요.": "pat-shop-104-ex1.mp3",
    "이 방향이 서울역 쪽이에요? 노선도를 확인할게요.": "pat-directions-106-ex1.mp3",
    "오늘은 기분이 좋아요.": "pat-feelings-100-ex1.mp3",
    "일찍 일어났더니 오늘은 기분이 좋아요.": "pat-feelings-100-ex2.mp3",
    "우리 커피 한잔 마실래? 근처에 새로 생긴 카페가 있어.": "pat-love-103-ex1.mp3",
    "일정 확인 부탁드립니다.": "pat-plans-100-ex1.mp3",
    "내일 일정 확인 부탁드립니다.": "pat-plans-100-ex2.mp3",
    "고생하셨습니다. 푹 쉬세요.": "pat-polite-103-ex1.mp3",
    "소독약 좀 주세요. 상처가 작아요.": "pat-help-115-ex1.mp3",
    "일정을 다시 짜야 해요. 예산이 줄었으니까요.": "pat-work-94-ex1.mp3",
    "음성 안내를 들어 주세요. 순서대로 알려 드립니다.": "pat-phone-93-ex1.mp3",
    "주말에 진료해요? 토요일 오전이면 좋겠어요.": "pat-health-93-ex1.mp3",
    "영수증은 꼭 받아 둬. 나중에 필요할 거야.": "pat-money-93-ex1.mp3",
    "집이 너무 좁아요. 물건을 둘 곳이 없어요.": "pat-home-93-ex1.mp3",
    "다시 정리해 볼게요. 제가 맞게 이해했나요?": "pat-study-93-ex1.mp3",
    "최신 정보가 아니네요. 가격이 바뀌었어요.": "pat-online-93-ex1.mp3",
    "연락 없이 취소됐어요. 확인을 부탁드려요.": "pat-complaints-93-ex1.mp3",
    "아마 그랬을 거예요. 그때 바빴으니까요.": "pat-story-93-ex1.mp3",
    "좋아요, 그럼 예약할게요. 다섯 명이요.": "pat-suggest-93-ex1.mp3",
    "하이! 오늘 시간 있어?": "pat-greet-103-ex1.mp3",
    "우리 같이 사진 찍어요. 배경이 예뻐요.": "pat-request-102-ex1.mp3",
    "흑당 버블티 한 잔 주세요. 펄은 추가로요.": "pat-cafe-115-ex1.mp3",
    "이거 한 사이즈 작은 걸로 주세요. 허리가 커요.": "pat-shop-105-ex1.mp3",
    "승강장이 위층에 있어요? 에스컬레이터를 타야 하나요?": "pat-directions-107-ex1.mp3",
    "완전 신나요! 오늘 콘서트에 가요.": "pat-feelings-101-ex1.mp3",
    "나 오늘 퇴근하고 시간 있어. 저녁 같이 먹을래?": "pat-love-104-ex1.mp3",
    "이번 주 일정 알려 줄래? 합쳐서 한번 만나자.": "pat-plans-101-ex1.mp3",
    "먼저 들어가 보겠습니다. 수고하셨습니다.": "pat-polite-104-ex1.mp3",
    "이 약은 어떻게 먹어요? 설명서를 못 읽어서요.": "pat-help-116-ex1.mp3",
    "보고는 간결하게 해 주세요. 세 줄이면 충분합니다.": "pat-work-95-ex1.mp3",
    "신호가 약해요. 창문 쪽으로 가 볼게요.": "pat-phone-94-ex1.mp3",
    "근처에 약국이 있어요? 처방전을 받았어요.": "pat-health-94-ex1.mp3",
    "돈을 아끼려면 어떻게 해야 해요? 식비가 제일 커요.": "pat-money-94-ex1.mp3",
    "집이 마음에 들어요. 오래 살고 싶어요.": "pat-home-94-ex1.mp3",
    "질문해 주셔서 감사해요. 좋은 질문이에요.": "pat-study-94-ex1.mp3",
    "온라인으로 예약했어요. 확인 메일도 받았어요.": "pat-online-94-ex1.mp3",
    "제대로 안내해 주세요. 그래야 다음에 안 헷갈려요.": "pat-complaints-94-ex1.mp3",
    "그랬던 것 같아요. 시간이 좀 지났어요.": "pat-story-94-ex1.mp3",
    "그렇게 하기로 해요. 토요일 오후 세 시요.": "pat-suggest-94-ex1.mp3",
    "하이하이! 나 오늘 좀 늦어.": "pat-greet-104-ex1.mp3",
    "여기서 사진 찍어도 돼요? 플래시는 꺼도 될까요?": "pat-request-103-ex1.mp3",
    "펄 추가해 주세요. 양은 보통으로요.": "pat-cafe-116-ex1.mp3",
    "이거 너무 끼어요. 편한 걸로 볼게요.": "pat-shop-106-ex1.mp3",
    "에스컬레이터가 어디 있어요? 짐이 무거워서요.": "pat-directions-108-ex1.mp3",
    "너무 기뻐요! 합격했어요!": "pat-feelings-102-ex1.mp3",
    "저녁 같이 먹을래요? 제가 살게요.": "pat-love-105-ex1.mp3",
    "화요일 오전은 어때요? 저는 그때 비어 있어요.": "pat-plans-102-ex1.mp3",
    "먼저 가 보겠습니다. 내일 뵙겠습니다.": "pat-polite-105-ex1.mp3",
    "물과 같이 먹어야 해요? 우유는 안 되나요?": "pat-help-117-ex1.mp3",
    "핵심만 말씀해 주세요. 나머지는 문서로 보내 주세요.": "pat-work-96-ex1.mp3",
    "지하에서는 전화가 안 터져요. 나와서 다시 걸게요.": "pat-phone-95-ex1.mp3",
    "병원비가 비싸요. 보험으로 받을 수 있을까요?": "pat-health-95-ex1.mp3",
    "할인 정보 좀 알려 주세요. 이 동네는 어디가 싸요?": "pat-money-95-ex1.mp3",
    "방을 좀 바꿔 줄래? 우리 방을 같이 쓰자.": "pat-home-95-ex1.mp3",
    "좋은 질문이에요. 같이 생각해 봐요.": "pat-study-95-ex1.mp3",
    "예약 확인서를 보내 주세요. 이메일로 받으면 돼요.": "pat-online-95-ex1.mp3",
    "다시 확인해 주시겠어요? 제 말이 틀린 것 같지 않아요.": "pat-complaints-95-ex1.mp3",
    "이 얘기는 나중에 하죠. 지금은 다른 이야기를 해요.": "pat-story-95-ex1.mp3",
    "약속 안에 알려 주세요. 예약해야 해서요.": "pat-suggest-95-ex1.mp3",
    "반갑다! 진짜 오랜만이다.": "pat-greet-105-ex1.mp3",
    "잠깐만 들어 주시겠어요? 신발 끈을 묶을게요.": "pat-request-104-ex1.mp3",
    "당도는 덜 달게 해 주세요. 삼십 퍼센트로요.": "pat-cafe-117-ex1.mp3",
    "조금 더 여유 있는 게 있을까요? 움직이기 편해야 해요.": "pat-shop-107-ex1.mp3",
    "엘리베이터 있는 출구가 몇 번이에요? 유모차를 가지고 왔어요.": "pat-directions-109-ex1.mp3",
    "기분이 최고예요! 오늘 날씨도 좋아요.": "pat-feelings-103-ex1.mp3",
    "이번 주 토요일 비워 둘게요. 시간 되시면 연락 주세요.": "pat-love-106-ex1.mp3",
    "수요일은 안 돼요. 다른 날로 하죠.": "pat-plans-103-ex1.mp3",
    "안녕히 계십시오. 다음에 또 연락드리겠습니다.": "pat-polite-106-ex1.mp3",
    "어린이용 약도 있어요? 해열제를 찾아요.": "pat-help-118-ex1.mp3",
    "결정권이 없어서 죄송해요. 담당자분께 연결해 드릴게요.": "pat-work-97-ex1.mp3",
    "통화 중 통역을 부탁드려요. 어렵지 않아요.": "pat-phone-96-ex1.mp3",
    "보험으로 처리할 수 있어요? 외국인 건강보험입니다.": "pat-health-96-ex1.mp3",
    "돈이 생각보다 많이 들어요. 예상의 두 배예요.": "pat-money-96-ex1.mp3",
    "집에 일찍 와 줄래? 같이 저녁 먹자.": "pat-home-96-ex1.mp3",
    "오늘 수업 감사합니다. 다음 주에 뵙겠습니다.": "pat-study-96-ex1.mp3",
    "온라인 주문은 처음이에요. 어떻게 하는지 알려 주세요.": "pat-online-96-ex1.mp3",
    "한 번 더 확인 부탁드려요. 중요해서요.": "pat-complaints-96-ex1.mp3",
    "이 이야기는 여기까지 할게요. 다음에 또 해요.": "pat-story-96-ex1.mp3",
    "날짜가 정해지면 알려 주세요. 자리를 잡아 둘게요.": "pat-suggest-96-ex1.mp3",
    "반갑다, 친구야! 잘 지냈지?": "pat-greet-106-ex1.mp3",
    "이거 좀 들어 줄래? 물 좀 마시게.": "pat-request-105-ex1.mp3",
    "얼음 양은 조금만 해 주세요. 녹으면 싱거워져요.": "pat-cafe-118-ex1.mp3",
    "소매가 길어요. 수선해 주실 수 있어요?": "pat-shop-108-ex1.mp3",
    "이 출구는 어디로 나와요? 큰길인가요?": "pat-directions-110-ex1.mp3",
    "너무 감사해요! 덕분에 해냈어요.": "pat-feelings-104-ex1.mp3",
    "스케줄 좀 알려 줄래? 맞춰서 시간 만들게.": "pat-love-107-ex1.mp3",
    "목요일 저녁에 시간 있어요? 같이 저녁 먹어요.": "pat-plans-104-ex1.mp3",
    "잘 부탁드리겠습니다. 많이 배우겠습니다.": "pat-polite-107-ex1.mp3",
    "콘택트렌즈 액 있어요? 여행 가방에 넣을 거예요.": "pat-help-119-ex1.mp3",
    "상황을 다시 한번 정리해 주세요. 순서대로 말씀해 보세요.": "pat-work-98-ex1.mp3",
    "좀 크게 말씀해 주시겠어요? 잘 안 들려요.": "pat-phone-97-ex1.mp3",
    "영문 진단서가 필요해요. 학교에 제출할 거예요.": "pat-health-97-ex1.mp3",
    "이건 제가 부담할게요. 걱정하지 마세요.": "pat-money-97-ex1.mp3",
    "집 안이 조용하네요. 다들 어디 갔어요?": "pat-home-97-ex1.mp3",
    "다음 주에 뵙겠습니다. 숙제 꼭 해 올게요.": "pat-study-97-ex1.mp3",
    "같이 화면 봐 주실 수 있어요? 어디를 눌러야 할지 모르겠어요.": "pat-online-97-ex1.mp3",
    "죄송하지만 다시 말씀드릴게요. 환불이 필요합니다.": "pat-complaints-97-ex1.mp3",
    "그건 좀 아니에요. 다른 방법을 찾아봐요.": "pat-story-97-ex1.mp3",
    "그날 만나요. 연락 없으면 먼저 갈게요.": "pat-suggest-97-ex1.mp3",
    "잘 잤어? 얼굴이 좋아 보여.": "pat-greet-107-ex1.mp3",
    "잠시 자리 좀 봐 주시겠어요? 화장실에 다녀올게요.": "pat-request-106-ex1.mp3",
    "밀크티 한 잔 주세요. 진하게 해 주세요.": "pat-cafe-119-ex1.mp3",
    "바지가 길어요. 밑단을 좀 잘라 주세요.": "pat-shop-109-ex1.mp3",
    "출구 번호를 다시 확인해 주시겠어요? 안내판이 잘 안 보여요.": "pat-directions-111-ex1.mp3",
    "뿌듯해요. 힘들었는데 결과가 좋네요.": "pat-feelings-105-ex1.mp3",
    "제가 데리러 갈까요? 몇 시에 모실까요?": "pat-love-108-ex1.mp3",
    "금요일은 좀 어려워요. 다음 주로 미룰 수 있어요?": "pat-plans-105-ex1.mp3"
  };
  function b2AudioFor(text) {
    var k = sampleKey(text);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(B2_AUDIO_MAP, k)) return B2_AUDIO_BASE + B2_AUDIO_DIR + B2_AUDIO_MAP[k];
    return null;
  }
  function sampleKey(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function sampleClipFor(text) {
    var k = sampleKey(text);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(SAMPLE_AUDIO_MAP, k)) return SAMPLE_AUDIO_BASE + SAMPLE_AUDIO_MAP[k];
    if (Object.prototype.hasOwnProperty.call(CORE_AUDIO_MAP, k)) return CORE_AUDIO_BASE + CORE_AUDIO_MAP[k];
    if (Object.prototype.hasOwnProperty.call(B2_AUDIO_MAP, k)) return B2_AUDIO_BASE + B2_AUDIO_DIR + B2_AUDIO_MAP[k];
    return null;
  }
  /* Bundled MP3s exist for Slang #001–#200 (slug clips + slang-101..200.mp3) and Cinema #1–#300.
     The expanded lines — Slang 201–500 & Cinema 301–630 (incl. K-Noir 601–630) — ship without an MP3
     yet, so they get no data-clip and are spoken through the TTS chain (Web Speech ko-KR / native
     TTS): no 404 requests, no broken audio buttons. */
  function packHasAudio(it, kind) {
    var clip = (it && it.clip) || '';
    if (!clip) return false;
    if (kind === 'slang') {
      var ms = /^slang-(\d+)\.mp3$/.exec(clip);
      return !ms || Number(ms[1]) <= 200;
    }
    if (kind === 'cinema') {
      var mc = /^cinema-(\d+)\.mp3$/.exec(clip);
      return !mc || Number(mc[1]) <= 300;
    }
    return true;
  }
  var slangFilter = 'all';
  var cinemaFilter = 'all';
  var kpopFilter = 'all';
  var packAudio = null;
  var packBtn = null;
  var packCard = null;
  var packToken = 0;

  function packTag(it) { return (it.tag && (it.tag[lang] || it.tag.en)) || ''; }
  function packMeaning(it) { return (it.meaning && (it.meaning[lang] || it.meaning.en)) || ''; }
  function packPhon(it) { return lang === 'ja' ? it.kana : lang === 'zh' ? it.zhPhon : it.easy; }

  function packTone(it) { return (it.tone && (it.tone[lang] || it.tone.en)) || ''; }

  /* K-Cinema K-Noir (30 lines): 3 SAMPLE (tier 'free') stay open; 27 PRO (tier 'pro') stay locked until
     MalPop Pro — the Korean line + meaning tease, the phonetic line blurs and the lock row opens the Pro
     sheet (reason 'cinema' → proNoteCinema). Every other cinema line has no tier and stays free as before. */
  function packCardHTML(it, kind) {
    var isCinema = kind === 'cinema';
    var theme = it.theme || (isCinema ? 's-ink' : 's-coral');
    var hasAudio = packHasAudio(it, kind);
    var locked = isCinema && it.tier === 'pro' && !isPro();
    var tierBadge = '';
    if (isCinema && it.tier === 'free' && !isPro()) tierBadge = '<span class="pack-badge pack-sample">' + esc(t('cnSample')) + '</span>';
    else if (locked) tierBadge = '<span class="pack-badge pack-pro">👑 PRO</span>';
    var top = '<div class="card-top">' +
        '<span class="chip pack-tag notranslate" translate="no"><span class="pack-emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' + esc(packTag(it)) + '</span>' +
        (tierBadge || '<span class="pack-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>') +
      '</div>';
    if (locked) {
      return '<article class="card pack-card pack-cinema is-locked ' + esc(theme) + '" data-pack="cinema" data-id="' + esc(it.id) + '" data-cat="' + esc(it.cat) + '" data-pro-open="cinema" role="button" tabindex="0" aria-label="' + esc(it.ko + ' — ' + t('cnLock')) + '">' +
        top +
        '<div class="ko-row">' +
          '<h3 class="hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
          '<span class="lock-ico" aria-hidden="true">🔒</span>' +
        '</div>' +
        '<p class="phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(packPhon(it)) + '</p>' +
        '<p class="meaning notranslate" translate="no">' + esc(packMeaning(it)) + '</p>' +
        '<button class="lock-row" type="button" data-pro-open="cinema"><span>' + esc(t('cnLock')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    var toneTxt = isCinema ? packTone(it) : '';
    return '<article class="card pack-card' + (isCinema ? ' pack-cinema' : '') + ' ' + esc(theme) + '" data-pack="' + kind + '" data-id="' + esc(it.id) + '"' + (hasAudio ? ' data-clip="' + esc(it.clip) + '"' : ' data-tts="1"') + ' data-cat="' + esc(it.cat) + '">' +
      top +
      '<div class="ko-row">' +
        '<h3 class="hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
        '<button class="speak-big pack-play" type="button" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.ko) + '">🔊</button>' +
      '</div>' +
      '<p class="phonetic notranslate" translate="no">' + esc(packPhon(it)) + '</p>' +
      '<p class="meaning notranslate" translate="no">' + esc(packMeaning(it)) + '</p>' +
      (toneTxt ? '<p class="pack-tone notranslate" translate="no"><span class="pack-tone-ico" aria-hidden="true">🎭</span><span>' + esc(toneTxt) + '</span></p>' : '') +
      '<div class="actions">' +
        '<button class="act act-primary pack-play" type="button" data-rate="1">' + esc(t('actListen')) + '</button>' +
        '<button class="act act-soft pack-play" type="button" data-rate="0.75">' + esc(t('actSlow')) + '</button>' +
        srsBtnHTML('pack:' + kind + ':' + it.id) +
      '</div>' +
    '</article>';
  }

  function packPillsHTML(kind) {
    var cur = kind === 'slang' ? slangFilter : kind === 'cinema' ? cinemaFilter : kpopFilter;
    var defs = kind === 'slang'
      ? [['all', t('slAll')], ['omg', t('slOmg')], ['food', t('slFood')], ['mood', t('slMood')], ['trend', t('slTrend')]]
      : kind === 'cinema'
        ? [['all', t('cnAll')], ['romance', t('cnRomance')], ['drama', t('cnDrama')], ['comfort', t('cnComfort')], ['noir', t('cnNoir')]]
        : [['all', t('kpAll')], ['bias', t('kpBias')], ['concert', t('kpConcert')], ['stage', t('kpStage')], ['talk', t('kpTalk')]];
    return defs.map(function (d) {
      var on = cur === d[0];
      return '<button class="pill' + (on ? ' is-active' : '') + '" type="button" data-pack-cat="' + d[0] + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(d[1]) + '</button>';
    }).join('');
  }

  function renderSlang() {
    var items = CAT_SLANG.filter(function (it) { return slangFilter === 'all' || it.cat === slangFilter; });
    $('#slangPills').innerHTML = packPillsHTML('slang');
    $('#slangList').innerHTML = slicePage('slang', items).map(function (it) { return packCardHTML(it, 'slang'); }).join('');
    $('#slangCount').textContent = tFn('countExpr', items.length);
    $('#slangEmpty').hidden = items.length > 0;
    updateMore('slang', items.length);
  }

  function renderCinema() {
    var items = CAT_CINEMA.filter(function (it) { return cinemaFilter === 'all' || it.cat === cinemaFilter; });
    $('#cinemaPills').innerHTML = packPillsHTML('cinema');
    $('#cinemaList').innerHTML = slicePage('cinema', items).map(function (it) { return packCardHTML(it, 'cinema'); }).join('');
    $('#cinemaCount').textContent = tFn('countExpr', items.length);
    $('#cinemaEmpty').hidden = items.length > 0;
    updateMore('cinema', items.length);
  }

  function renderKpop() {
    var pills = $('#kpopPills');
    if (!pills) return;
    var items = CAT_KPOP.filter(function (it) { return kpopFilter === 'all' || it.cat === kpopFilter; });
    pills.innerHTML = packPillsHTML('kpop');
    $('#kpopList').innerHTML = slicePage('kpop', items).map(function (it) { return packCardHTML(it, 'kpop'); }).join('');
    $('#kpopCount').textContent = tFn('countExpr', items.length);
    $('#kpopEmpty').hidden = items.length > 0;
    updateMore('kpop', items.length);
  }

  /* ───────── 🎤 4-track K-Pop sing-along mini-player (assets/audio/kpop-song-01..04-dialects.mp3) ─────────
     Plays/Pauses the selected track, shows a thin progress bar + time (0:28 / 0:49 / 0:29 / 0:33),
     and swaps the compact sing-along lyrics (Hangul + easy romanization, translate="no"). */
  var SONG_TRACKS = [
    { clip: 'kpop-song-01.mp3', dur: 28 },
    { clip: 'kpop-song-02.mp3', dur: 49 },
    { clip: 'kpop-song-03.mp3', dur: 29 },
    { clip: 'kpop-song-04-dialects.mp3', dur: 33 }
  ];
  var songAudio = null;
  var songTrack = 0;
  var songBound = false;

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function songDuration() {
    if (songAudio && isFinite(songAudio.duration) && songAudio.duration > 0) return songAudio.duration;
    return SONG_TRACKS[songTrack].dur;
  }
  function paintSongProgress() {
    var cur = songAudio ? songAudio.currentTime : 0;
    var dur = songDuration();
    var pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    var fill = $('#songProgFill');
    if (fill) fill.style.width = pct + '%';
    var bar = $('#songProg');
    if (bar) {
      bar.setAttribute('aria-valuemax', String(Math.round(dur)));
      bar.setAttribute('aria-valuenow', String(Math.round(cur)));
      bar.setAttribute('aria-valuetext', fmtTime(cur) + ' / ' + fmtTime(dur));
    }
    var tm = $('#songTime');
    if (tm) tm.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
  }
  function paintSongButton() {
    var btn = $('#songPlay');
    if (!btn) return;
    var playing = !!(songAudio && !songAudio.paused && !songAudio.ended);
    btn.classList.toggle('is-playing', playing);
    var ico = btn.querySelector('.song-play-ico');
    if (ico) ico.textContent = playing ? '❚❚' : '▶';
    var lbl = btn.querySelector('.song-play-lbl');
    if (lbl) lbl.textContent = playing ? t('songPause') : t('songPlay');
    btn.setAttribute('aria-label', (playing ? t('songPause') : t('songPlay')) + ': ' + t('songT' + (songTrack + 1)));
  }
  function paintSongTrack() {
    $$('.song-track').forEach(function (b) {
      var on = Number(b.getAttribute('data-song-track')) === songTrack;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-song-lyrics]').forEach(function (el) {
      el.hidden = Number(el.getAttribute('data-song-lyrics')) !== songTrack;
    });
    var now = $('#songNowTitle');
    if (now) { now.setAttribute('data-i18n', 'songT' + (songTrack + 1)); now.textContent = t('songT' + (songTrack + 1)); }
    var tr = $('#songTracks');
    if (tr) tr.setAttribute('aria-label', t('songTrackLabel'));
  }
  function initSongPlayer() {
    songAudio = $('#songAudio');
    if (!songAudio || songBound) return;
    songBound = true;
    songAudio.addEventListener('timeupdate', paintSongProgress);
    songAudio.addEventListener('loadedmetadata', paintSongProgress);
    songAudio.addEventListener('play', paintSongButton);
    songAudio.addEventListener('pause', paintSongButton);
    songAudio.addEventListener('ended', function () { paintSongButton(); paintSongProgress(); });
    songAudio.addEventListener('error', function () { paintSongButton(); });
    paintSongTrack();
    paintSongProgress();
    paintSongButton();
  }
  function stopSong() {
    if (songAudio && !songAudio.paused) { try { songAudio.pause(); } catch (e) { /* ignore */ } }
    paintSongButton();
  }
  function toggleSong() {
    if (!songAudio) songAudio = $('#songAudio');
    if (!songAudio) return;
    if (!songAudio.paused && !songAudio.ended) { try { songAudio.pause(); } catch (e) { /* ignore */ } paintSongButton(); return; }
    stopAudio();
    stopPackAudio();
    try { songAudio.currentTime = 0; } catch (e) { /* ignore */ }
    var p = null;
    try { p = songAudio.play(); } catch (e) { return; }
    if (p && typeof p.then === 'function') p.catch(function () { paintSongButton(); });
  }
  function selectSongTrack(idx) {
    if (!songAudio) songAudio = $('#songAudio');
    if (!songAudio) return;
    idx = Math.max(0, Math.min(SONG_TRACKS.length - 1, idx || 0));
    var wasPlaying = !songAudio.paused && !songAudio.ended;
    songTrack = idx;
    songAudio.src = PACK_AUDIO_BASE + SONG_TRACKS[idx].clip;
    try { songAudio.load(); } catch (e) { /* ignore */ }
    paintSongTrack();
    paintSongProgress();
    if (wasPlaying) {
      stopAudio();
      stopPackAudio();
      var p = null;
      try { p = songAudio.play(); } catch (e) { /* ignore */ }
      if (p && typeof p.then === 'function') p.catch(function () { paintSongButton(); });
    } else {
      paintSongButton();
    }
  }

  /* ───────── 🎵 10-track Vocabulary Song playlist (audio/vocab-songs/vocab-01..10.mp3 · ~30s each · 100% original)
     Lives at the top of #panel-vocab. Play/pause, prev/next, 01–10 topic chips, progress bar + time,
     collapsible lyrics (Hangul + easy romanization + English hint). Filtering topics or flipping flashcards
     never pauses it — only starting another audio (TTS / K-Pop song / pack clip) or leaving the tab does. */
  var VS_BASE = 'audio/vocab-songs/';
  var VS_SONGS = [
    { file: 'vocab-01.mp3', dur: 30, topic: 'greet', icon: '👋', en: 'Greetings & Pronouns', lines: [
      ["안녕 안녕하세요, 반가워요!", "An-nyeong an-nyeong-ha-se-yo, ban-ga-wo-yo!", "Hi, hello, nice to meet you!"],
      ["감사합니다, 고마워요!", "Gam-sa-ham-ni-da, go-ma-wo-yo!", "Thank you, thanks!"],
      ["죄송합니다, 괜찮아요!", "Joe-song-ham-ni-da, gwaen-chan-a-yo!", "I'm sorry, it's okay!"],
      ["네 네 아니요, 좋아요!", "Ne ne a-ni-yo, jo-a-yo!", "Yes, yes, no, good!"],
      ["하나 둘 셋, 말팝 따라 해!", "Ha-na dul set, Mal-pop tta-ra hae!", "One, two, three — repeat after MalPop!"],
      ["사랑해요, 화이팅, 기억해!", "Sa-rang-hae-yo, hwa-i-ting, gi-eok-hae!", "I love you, fighting, remember!"],
      ["안녕 감사 좋아요, OK!", "An-nyeong gam-sa jo-a-yo, OK!", "Hi, thanks, good — OK!"],
      ["오늘도 한국어, 말팝으로 예!", "O-neul-do han-guk-eo, Mal-pop-eu-ro ye!", "Today too, Korean with MalPop — yeah!"]
    ] },
    { file: 'vocab-02.mp3', dur: 30, topic: 'numbers', icon: '🔢', en: 'Numbers, Time & Days', lines: [
      ["하나 둘 셋 넷 다섯, 손가락을 펴", "Ha-na dul set net da-seot, son-ga-rak-eul pyeo", "One, two, three, four, five — hold up your fingers"],
      ["아침 점심 저녁, 하루가 가", "A-chim jeom-sim jeo-nyeok, ha-ru-ga ga", "Morning, lunch, evening — the day goes by"],
      ["월요일 화요일 수요일, 목요일 금요일", "Wo-ryo-il hwa-yo-il su-yo-il, mo-gyo-il geum-yo-il", "Mon, Tue, Wed, Thu, Fri"],
      ["토요일 일요일, 주말이 최고", "To-yo-il il-yo-il, ju-mal-i choe-go", "Saturday, Sunday — weekends are the best"],
      ["지금 몇 시예요? 세 시 삼십 분!", "Ji-geum myeot si-ye-yo? Se si sam-sip bun!", "What time is it now? 3:30!"],
      ["오늘 어제 내일, 시간은 빨라", "O-neul eo-je nae-il, si-gan-eun pal-la", "Today, yesterday, tomorrow — time flies"],
      ["일 이 삼 사 오, 십 백 천 만", "Il i sam sa o, sip baek cheon man", "1 2 3 4 5 — 10, 100, 1,000, 10,000"],
      ["하나 둘 셋, 다 같이 세어 봐!", "Ha-na dul set, da ga-chi se-eo bwa!", "One, two, three — let's count together!"]
    ] },
    { file: 'vocab-03.mp3', dur: 30, topic: 'food', icon: '🍚', en: 'Food, Drinks & Cafe', lines: [
      ["커피 한 잔, 우유 한 잔, 아침이 상쾌해", "Keo-pi han jan, u-yu han jan, a-chim-i sang-kwae-hae", "A cup of coffee, a glass of milk — a fresh morning"],
      ["김치 불고기 비빔밥, 냄새가 솔솔", "Gim-chi bul-go-gi bi-bim-bap, naem-sae-ga sol-sol", "Kimchi, bulgogi, bibimbap — smells so good"],
      ["떡볶이 삼겹살 치킨, 참을 수 없어", "Tteok-bok-i sam-gyeop-sal chi-kin, cham-eul su eop-seo", "Tteokbokki, pork belly, fried chicken — can't resist"],
      ["라면 김밥 과일 빵, 메뉴가 너무 많아", "Ra-myeon gim-bap gwa-il ppang, me-nyu-ga neo-mu ma-na", "Ramen, gimbap, fruit, bread — too many menu items"],
      ["와! 비빔밥 맛있어, 떡볶이 매워요", "Wa! Bi-bim-bap ma-sit-eo, tteok-bok-i mae-wo-yo", "Wow! Bibimbap is delicious, tteokbokki is spicy"],
      ["물 한 잔 주세요, 아이스크림 주세요", "Mul han jan ju-se-yo, a-i-seu-keu-rim ju-se-yo", "A glass of water, please — ice cream, please"],
      ["카페에 식당에, 주문해 볼까요?", "Ka-pe-e sik-dang-e, ju-mun-hae bol-kka-yo?", "At the cafe, at the restaurant — shall we order?"],
      ["한국 음식 최고야, 한 입 더 먹어!", "Han-guk eum-sik choe-go-ya, han ip deo meo-geo!", "Korean food is the best — one more bite!"]
    ] },
    { file: 'vocab-04.mp3', dur: 31, topic: 'shop', icon: '🛍️', en: 'Shopping & Money', lines: [
      ["시장에 백화점, 편의점 마트까지", "Si-jang-e baek-hwa-jeom, pyeon-ui-jeom ma-teu-kka-ji", "Market, department store, convenience store, even the mart"],
      ["신발 가방 화장품, 이 옷 얼마예요?", "Sin-bal ga-bang hwa-jang-pum, i ot eol-ma-ye-yo?", "Shoes, bag, cosmetics — how much are these clothes?"],
      ["가격이 비싸요, 할인 세일 주세요", "Ga-gyeok-i bi-ssa-yo, hal-in se-il ju-se-yo", "The price is expensive — discount / sale, please"],
      ["카드 아니면 현금, 영수증 주세요", "Ka-deu a-ni-myeon hyeon-geum, yeong-su-jeung ju-se-yo", "Card or cash — receipt, please"],
      ["돈 돈 돈, 원 원 원", "Don don don, won won won", "Money, money, money — won, won, won"],
      ["비싸요? 싸요? 계산해 봐요", "Bi-ssa-yo? Ssa-yo? Gye-san-hae bwa-yo", "Expensive? Cheap? Let's pay"],
      ["사고 팔고, 교환 환불", "Sa-go pal-go, gyo-hwan hwan-bul", "Buy and sell — exchange and refund"],
      ["거스름돈 받아요, 쇼핑 즐거워!", "Geo-seu-reum-don ba-da-yo, syo-ping jeul-geo-wo!", "Get your change — shopping is fun!"]
    ] },
    { file: 'vocab-05.mp3', dur: 31, topic: 'travel', icon: '🚇', en: 'Travel, Transit & Places', lines: [
      ["지하철 버스 기차, 어디로 갈까요?", "Ji-ha-cheol beo-seu gi-cha, eo-di-ro gal-kka-yo?", "Subway, bus, train — where shall we go?"],
      ["공항역 정류장, 표 한 장 주세요", "Gong-hang-yeok jeong-ryu-jang, pyo han jang ju-se-yo", "Airport, station, bus stop — one ticket, please"],
      ["호텔에서 여행, 지도 펴 놓고", "Ho-tel-e-seo yeo-haeng, ji-do pyeo no-ko", "Travel from the hotel — unfold the map"],
      ["박물관 공원, 화장실 어디예요?", "Bak-mul-gwan gong-won, hwa-jang-sil eo-di-ye-yo?", "Museum, park — where is the restroom?"],
      ["서울에서 부산까지, 택시 비행기", "Seo-ul-e-seo Bu-san-kka-ji, taek-ssi bi-haeng-gi", "From Seoul to Busan — taxi, airplane"],
      ["왼쪽 오른쪽, 직진하세요", "Oen-jjok o-reun-jjok, jik-jin-ha-se-yo", "Left, right — go straight"],
      ["여권 짐 챙기고, 출발 도착", "Yeo-gwon jim chaeng-gi-go, chul-bal do-chak", "Grab your passport and luggage — departure, arrival"],
      ["여행은 설레요, 길을 잃어도 OK!", "Yeo-haeng-eun seol-le-yo, gil-eul il-eo-do OK!", "Travel is exciting — lost? OK!"]
    ] },
    { file: 'vocab-06.mp3', dur: 30, topic: 'verbs', icon: '🏃', en: 'Daily Actions · Verbs', lines: [
      ["일어나 씻어요, 밥 먹고 마셔요", "I-reo-na ssi-seo-yo, bap meok-go ma-syeo-yo", "Wake up, wash up — eat and drink"],
      ["공부하고 연습하고, 같이 배워요", "Gong-bu-ha-go yeon-seup-ha-go, ga-chi bae-wo-yo", "Study and practice — learn together"],
      ["친구를 만나서, 이야기해요", "Chin-gu-reul man-na-seo, i-ya-gi-hae-yo", "Meet a friend and talk"],
      ["웃고 울고, 말하고 들어요", "Ut-go ul-go, mal-ha-go deu-reo-yo", "Laugh and cry — speak and listen"],
      ["먹어 봐, 마셔 봐, 따라 해 봐요", "Meo-geo bwa, ma-syeo bwa, tta-ra hae bwa-yo", "Try eating, try drinking, try repeating"],
      ["보고 듣고 읽고, 쓰고 말해요", "Bo-go deut-go il-go, sseu-go mal-hae-yo", "See, hear, read, write and speak"],
      ["일어나 앉아서, 서서 기다려", "I-reo-na an-ja-seo, seo-seo gi-da-ryeo", "Get up, sit down — stand and wait"],
      ["오늘도 하나씩, 해내 봐요!", "O-neul-do ha-na-ssik, hae-nae bwa-yo!", "Today again — one step at a time!"]
    ] },
    { file: 'vocab-07.mp3', dur: 31, topic: 'adjs', icon: '✨', en: 'Adjectives & Descriptions', lines: [
      ["이 사과 맛있어, 아주 시원해", "I sa-gwa ma-sit-eo, a-ju si-won-hae", "This apple is delicious — so refreshing"],
      ["저 카페 조용해, 아주 깨끗해", "Jeo ka-pe jo-yong-hae, a-ju kkae-kkeut-hae", "That cafe is quiet — so clean"],
      ["한국어 어려워? 아니야, 쉬워!", "Han-guk-eo eo-ryeo-wo? A-ni-ya, swi-wo!", "Korean is hard? No — it's easy!"],
      ["날씨 따뜻해, 공기도 좋아", "Nal-ssi tta-tteut-hae, gong-gi-do jo-a", "The weather is warm — the air is good too"],
      ["크다 작다 길다 짧다, 빠르다 느리다", "Keu-da jak-da gil-da jjal-da, ppa-reu-da neu-ri-da", "Big, small, long, short — fast, slow"],
      ["예쁘다 귀엽다 멋있다, 정말 아름다워", "Ye-ppeu-da gwi-yeop-da meo-sit-da, jeong-mal a-reum-da-wo", "Pretty, cute, cool — really beautiful"],
      ["좋아요 나빠요? 맛있으면 OK!", "Jo-a-yo na-ppa-yo? Ma-sit-eu-myeon OK!", "Good or bad? If it's tasty — OK!"],
      ["오늘은 기분 좋은, 좋은 날이야", "O-neul-eun gi-bun jo-eun, jo-eun nal-i-ya", "Today is a good, good day"]
    ] },
    { file: 'vocab-08.mp3', dur: 31, topic: 'feelings', icon: '💛', en: 'Emotions & Personality', lines: [
      ["오늘은 기쁘고, 정말 행복해", "O-neul-eun gi-ppeu-go, jeong-mal haeng-bok-hae", "Today I'm glad — truly happy"],
      ["네가 보고 싶고, 가슴이 설레", "Ne-ga bo-go sip-go, ga-seum-i seol-le", "I miss you — my heart flutters"],
      ["화나고 슬퍼도, 괜찮아져", "Hwa-na-go seul-peo-do, gwaen-chan-a-jyeo", "Angry or sad — it all gets okay"],
      ["친절하고 착한, 네가 참 좋아", "Chin-jeol-ha-go cha-kan, ne-ga cham jo-a", "Kind and sweet — I really like you"],
      ["행복해 신나! 사랑해 고마워!", "Haeng-bok-hae sin-na! Sa-rang-hae go-ma-wo!", "Happy and excited! Love you, thank you!"],
      ["외롭고 슬펐던 밤, 이제 안녕", "Oe-rop-go seul-peot-deon bam, i-je an-nyeong", "Lonely, sad nights — goodbye now"],
      ["용기와 자신감, 배려와 정직", "Yong-gi-wa ja-sin-gam, bae-ryeo-wa jeong-jik", "Courage and confidence — care and honesty"],
      ["나는 활발해, 나는 밝아!", "Na-neun hwal-bal-hae, na-neun bal-ga!", "I'm lively — I'm bright!"]
    ] },
    { file: 'vocab-09.mp3', dur: 30, topic: 'body', icon: '🩺', en: 'Body, Health & Weather', lines: [
      ["머리부터 발끝까지, 건강이 최고야", "Meo-ri-bu-teo bal-kkeut-kka-ji, geon-gang-i choe-go-ya", "From head to toe — health is best"],
      ["눈 코 입 귀, 손과 발", "Nun ko ip gwi, son-gwa bal", "Eyes, nose, mouth, ears — hands and feet"],
      ["감기 두통 열, 약 먹고 쉬어요", "Gam-gi du-tong yeol, yak meok-go swi-eo-yo", "Cold, headache, fever — take medicine and rest"],
      ["병원에 가서, 의사 선생님", "Byeong-won-e ga-seo, ui-sa seon-saeng-nim", "Go to the hospital — the doctor"],
      ["날씨가 어때요? 비가 와요", "Nal-ssi-ga eo-ttae-yo? Bi-ga wa-yo", "How's the weather? It's raining"],
      ["우산 챙겨, 기침 조심!", "U-san chaeng-gyeo, gi-chim jo-sim!", "Grab an umbrella — watch out for coughs!"],
      ["운동하고 휴식, 잠 잘 자요", "Un-dong-ha-go hyu-sik, jam jal ja-yo", "Exercise and rest — sleep well"],
      ["몸이 좋아야, 기분도 좋아!", "Mom-i jo-a-ya, gi-bun-do jo-a!", "When your body is good, your mood is good too!"]
    ] },
    { file: 'vocab-10.mp3', dur: 30, topic: 'klife', icon: '🇰🇷', en: 'K-Life, Study & Work', lines: [
      ["안녕, 한국! 한글부터 배워요", "An-nyeong, Han-guk! Han-geul-bu-teo bae-wo-yo", "Hello, Korea! Learn Hangul first"],
      ["단어 문장 발음, 문법도 재밌어", "Dan-eo mun-jang bal-eum, mun-beop-do jae-mi-sseo", "Words, sentences, pronunciation — grammar is fun too"],
      ["도서관 교실에서, 숙제하고 시험 봐", "Do-seo-gwan gyo-sil-e-seo, suk-je-ha-go si-heom bwa", "At the library and classroom — homework and exams"],
      ["친구 선배 후배, 선생님 감사해요", "Chin-gu seon-bae hu-bae, seon-saeng-nim gam-sa-hae-yo", "Friends, seniors, juniors — thank you, teacher"],
      ["회사 직장 출근, 퇴근 야근", "Hoe-sa jik-jang chul-geun, toe-geun ya-geun", "Company, workplace, going to work — leaving work, overtime"],
      ["회의 보고서, 이메일 전화", "Hoe-ui bo-go-seo, i-me-il jeon-hwa", "Meetings, reports — email, phone"],
      ["월급 받는 날, 휴일 방학", "Wol-geup bat-neun nal, hyu-il bang-hak", "Payday — holidays, school vacation"],
      ["한국어로 살아요, 말팝과 함께!", "Han-guk-eo-ro sal-a-yo, Mal-pop-gwa ham-kke!", "Living in Korean — with MalPop!"]
    ] }
  ];
  var vsAudio = null;
  var vsTrack = 0;
  var vsBound = false;

  function vsTrackName(i) {
    var s = VS_SONGS[i];
    if (V && vocCatById[s.topic]) return vocCatName(vocCatById[s.topic]);
    return s.en;
  }
  function vsTrackTitle(i) {
    return String(i + 1).padStart(2, '0') + ' · ' + VS_SONGS[i].icon + ' ' + vsTrackName(i);
  }
  function vsDuration() {
    if (vsAudio && isFinite(vsAudio.duration) && vsAudio.duration > 0) return vsAudio.duration;
    return VS_SONGS[vsTrack].dur;
  }
  function paintVsProgress() {
    var cur = vsAudio ? vsAudio.currentTime : 0;
    var dur = vsDuration();
    var pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    var fill = $('#vsProgFill');
    if (fill) fill.style.width = pct + '%';
    var bar = $('#vsProg');
    if (bar) {
      bar.setAttribute('aria-valuemax', String(Math.round(dur)));
      bar.setAttribute('aria-valuenow', String(Math.round(cur)));
      bar.setAttribute('aria-valuetext', fmtTime(cur) + ' / ' + fmtTime(dur));
    }
    var tm = $('#vsTime');
    if (tm) tm.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
  }
  function paintVsButton() {
    var btn = $('#vsPlay');
    if (!btn) return;
    var playing = !!(vsAudio && !vsAudio.paused && !vsAudio.ended);
    btn.classList.toggle('is-playing', playing);
    var ico = btn.querySelector('.song-play-ico');
    if (ico) ico.textContent = playing ? '❚❚' : '▶';
    var lbl = btn.querySelector('.song-play-lbl');
    if (lbl) { lbl.textContent = playing ? t('songPause') : t('songPlay'); lbl.setAttribute('data-i18n', playing ? 'songPause' : 'songPlay'); }
    btn.setAttribute('aria-label', (playing ? t('songPause') : t('songPlay')) + ': ' + vsTrackTitle(vsTrack));
  }
  function paintVsTrack() {
    var chips = $('#vsChips');
    if (chips) {
      chips.innerHTML = VS_SONGS.map(function (s, i) {
        var on = i === vsTrack;
        var nm = vsTrackName(i);
        var label = String(i + 1).padStart(2, '0') + ' · ' + nm;
        return '<button class="vcs-chip' + (on ? ' is-active' : '') + '" type="button" data-vs-track="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' +
          '<span class="vcs-num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="vcs-ico" aria-hidden="true">' + s.icon + '</span>' +
          '<span class="vcs-name">' + esc(nm) + '</span></button>';
      }).join('');
      chips.setAttribute('aria-label', t('vsTrackLabel'));
    }
    var now = $('#vsNowTitle');
    if (now) now.textContent = vsTrackTitle(vsTrack);
    var ly = $('#vsLyrics');
    if (ly) {
      var lines = VS_SONGS[vsTrack].lines;
      ly.innerHTML = '<ol class="song-ly-list">' + lines.map(function (ln, k) {
        var tag = k === 0 ? '<span class="ly-tag">' + esc(t('vsVerse')) + '</span>' : (k === 4 ? '<span class="ly-tag">' + esc(t('vsChorus')) + '</span>' : '');
        return '<li>' + tag +
          '<span class="ly-ko notranslate" lang="ko" translate="no">' + esc(ln[0]) + '</span>' +
          '<span class="ly-ro notranslate" translate="no">' + esc(ln[1]) + '</span>' +
          '<span class="ly-en" lang="en" translate="no">' + esc(ln[2]) + '</span></li>';
      }).join('') + '</ol>';
    }
    var prev = $('#vsPrev'), next = $('#vsNext');
    if (prev) prev.setAttribute('aria-label', t('vsPrev'));
    if (next) next.setAttribute('aria-label', t('vsNext'));
  }
  function initVocabSongPlayer() {
    vsAudio = $('#vsAudio');
    if (!vsAudio || vsBound) return;
    vsBound = true;
    vsAudio.addEventListener('timeupdate', paintVsProgress);
    vsAudio.addEventListener('loadedmetadata', paintVsProgress);
    vsAudio.addEventListener('durationchange', paintVsProgress);
    vsAudio.addEventListener('play', paintVsButton);
    vsAudio.addEventListener('pause', paintVsButton);
    vsAudio.addEventListener('ended', function () {
      /* playlist: roll on to the next song automatically */
      selectVocabSong((vsTrack + 1) % VS_SONGS.length, true);
    });
    vsAudio.addEventListener('error', function () { paintVsButton(); });
    paintVsTrack();
    paintVsProgress();
    paintVsButton();
  }
  function stopVocabSong() {
    if (vsAudio && !vsAudio.paused) { try { vsAudio.pause(); } catch (e) { /* ignore */ } }
    paintVsButton();
  }
  function toggleVocabSong() {
    if (!vsAudio) vsAudio = $('#vsAudio');
    if (!vsAudio) return;
    if (!vsAudio.paused && !vsAudio.ended) { try { vsAudio.pause(); } catch (e) { /* ignore */ } paintVsButton(); return; }
    var srcAttr = vsAudio.getAttribute('src');
    if (!srcAttr) {
      vsAudio.src = VS_BASE + VS_SONGS[vsTrack].file;
      try { vsAudio.load(); } catch (e) { /* ignore */ }
    }
    stopSong();
    stopAudio();
    try { if (vsAudio.ended) vsAudio.currentTime = 0; } catch (e) { /* ignore */ }
    var p = null;
    try { p = vsAudio.play(); } catch (e) { return; }
    if (p && typeof p.then === 'function') p.catch(function () { paintVsButton(); });
  }
  function selectVocabSong(idx, autoplay) {
    if (!vsAudio) vsAudio = $('#vsAudio');
    idx = ((idx % VS_SONGS.length) + VS_SONGS.length) % VS_SONGS.length;
    var wasPlaying = !!(vsAudio && !vsAudio.paused && !vsAudio.ended);
    vsTrack = idx;
    if (vsAudio) {
      vsAudio.src = VS_BASE + VS_SONGS[vsTrack].file;
      try { vsAudio.load(); } catch (e) { /* ignore */ }
    }
    paintVsTrack();
    paintVsProgress();
    if (autoplay || wasPlaying) {
      stopSong();
      stopAudio();
      var p = null;
      try { p = vsAudio.play(); } catch (e) { /* ignore */ }
      if (p && typeof p.then === 'function') p.catch(function () { paintVsButton(); });
    } else {
      paintVsButton();
    }
  }
  function stepVocabSong(delta) {
    var wasPlaying = !!(vsAudio && !vsAudio.paused && !vsAudio.ended);
    selectVocabSong(vsTrack + delta, wasPlaying);
  }

  /* ───────── 🎧 100-track K-Pop Mini-Album player (Vol. 1 #05–#34 + Vol. 2 #35–#64 + Vol. 3 #65–#104 · audio/kpop-album/*.mp3 · data-kpop-album-100.js)
     Lives in #panel-kpop right below the 4-song sing-along card. The catalog (~150 KB) is lazy-loaded
     the first time the K-Pop tab opens (ensureKpopAlbum), and #kpaAudio stays preload="none" until
     Play: no MP3 is fetched on initial page load. Play/pause, prev/next, auto-play roll-on, All (100) /
     Vol. 1 (30) / Vol. 2 (30) / Vol. 3 (40) volume filter pills, track pills (#05–#104), key-phrase chips, and
     collapsible KO / Romanization / EN lyrics. */
  var KPA_BASE = 'audio/kpop-album/';
  var KPA = null; /* window.MALPOP_KR_KPOP_ALBUM once loaded */
  var kpaReady = false, kpaLoading = false, kpaWaiters = [];
  var kpaAudio = null;
  var kpaTrack = 0;
  var kpaAuto = true;
  var kpaBound = false;
  var kpaShow = { ko: true, rom: true, en: true };
  var kpaVol = 'all'; /* 'all' | '1' | '2' | '3' — album volume filter for the tracklist pills */

  function ensureKpopAlbum(cb) {
    if (kpaReady) { if (cb) cb(); return; }
    if (cb) kpaWaiters.push(cb);
    if (kpaLoading) return;
    kpaLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-kpop-album-100.js';
    sc.async = true;
    sc.onload = function () {
      kpaLoading = false;
      KPA = window.MALPOP_KR_KPOP_ALBUM || null;
      if (!KPA || !KPA.tracks || !KPA.tracks.length) { console.error('MalPop Korean: data-kpop-album-100.js invalid'); return; }
      kpaReady = true;
      initKpopAlbumPlayer();
      var ws = kpaWaiters; kpaWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[kpop-album]', e); } });
      document.dispatchEvent(new Event('malpop:kpop-album-ready'));
    };
    sc.onerror = function () { kpaLoading = false; console.error('MalPop Korean: data-kpop-album-100.js failed to load'); };
    document.head.appendChild(sc);
  }

  function kpaVisibleIndices() {
    var out = [];
    if (!KPA || !KPA.tracks) return out;
    for (var i = 0; i < KPA.tracks.length; i++) {
      if (kpaVol === 'all' || String(KPA.tracks[i].vol || 1) === String(kpaVol)) out.push(i);
    }
    return out;
  }
  function kpaNextIndex(delta) {
    var vis = kpaVisibleIndices();
    if (!vis.length) return kpaTrack;
    var pos = vis.indexOf(kpaTrack);
    if (pos < 0) pos = delta > 0 ? -1 : 0;
    return vis[((pos + delta) % vis.length + vis.length) % vis.length];
  }
  function setKpaVol(vol) {
    kpaVol = (String(vol) === '1' || String(vol) === '2' || String(vol) === '3') ? String(vol) : 'all';
    renderKpaPills();
    paintKpaTrack();
  }

  function kpaNo(i) { return '#' + String(KPA.tracks[i].track_no).padStart(2, '0'); }
  function kpaTitleText(i) { return (KPA && KPA.tracks && KPA.tracks[i]) ? (kpaNo(i) + ' · ' + KPA.tracks[i].title_en) : ''; }
  function kpaDuration() {
    if (kpaAudio && isFinite(kpaAudio.duration) && kpaAudio.duration > 0) return kpaAudio.duration;
    return (KPA && KPA.tracks[kpaTrack]) ? KPA.tracks[kpaTrack].duration_s : 28;
  }
  function paintKpaProgress() {
    var cur = kpaAudio ? kpaAudio.currentTime : 0;
    var dur = kpaDuration();
    var pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    var fill = $('#kpaProgFill');
    if (fill) fill.style.width = pct + '%';
    var bar = $('#kpaProg');
    if (bar) {
      bar.setAttribute('aria-valuemax', String(Math.round(dur)));
      bar.setAttribute('aria-valuenow', String(Math.round(cur)));
      bar.setAttribute('aria-valuetext', fmtTime(cur) + ' / ' + fmtTime(dur));
    }
    var tm = $('#kpaTime');
    if (tm) tm.textContent = fmtTime(cur) + ' / ' + fmtTime(dur);
  }
  function paintKpaButton() {
    var btn = $('#kpaPlay');
    if (!btn) return;
    var playing = !!(kpaAudio && !kpaAudio.paused && !kpaAudio.ended);
    btn.classList.toggle('is-playing', playing);
    var ico = btn.querySelector('.song-play-ico');
    if (ico) ico.textContent = playing ? '❚❚' : '▶';
    var lbl = btn.querySelector('.song-play-lbl');
    if (lbl) { lbl.textContent = playing ? t('songPause') : t('songPlay'); lbl.setAttribute('data-i18n', playing ? 'songPause' : 'songPlay'); }
    var kpaTitle = kpaTitleText(kpaTrack);
    btn.setAttribute('aria-label', (playing ? t('songPause') : t('songPlay')) + (kpaTitle ? ': ' + kpaTitle : ''));
    var au = $('#kpaAuto');
    if (au) {
      au.classList.toggle('is-on', kpaAuto);
      au.setAttribute('aria-pressed', kpaAuto ? 'true' : 'false');
    }
  }
  function paintKpaLyrics() {
    var box = $('#kpaLyrics');
    if (!box || !KPA || !KPA.tracks) return;
    var tr = KPA.tracks[kpaTrack];
    var ko = tr.lyrics_ko.split('\n');
    var rom = tr.lyrics_rom.split('\n');
    var en = tr.lyrics_en.split('\n');
    var n = Math.max(ko.length, rom.length, en.length);
    var out = [];
    for (var i = 0; i < n; i++) {
      var a = (ko[i] || '').trim(), r = (rom[i] || '').trim(), e = (en[i] || '').trim();
      if (!a && !r && !e) continue;
      var m = /^\[(.+)\]$/.exec(a);
      if (m) {
        var low = m[1].toLowerCase();
        var tag = low === 'verse' ? t('vsVerse') : (low === 'chorus' ? t('vsChorus') : m[1]);
        out.push('<div class="kpa-stanza-tag"><span class="ly-tag">' + esc(tag) + '</span></div>');
        continue;
      }
      out.push('<div class="kpa-ly-row">' +
        '<span class="ly-ko notranslate" lang="ko" translate="no">' + esc(a) + '</span>' +
        '<span class="ly-ro notranslate" translate="no">' + esc(r) + '</span>' +
        '<span class="ly-en" translate="no">' + esc(e) + '</span></div>');
    }
    box.innerHTML = out.join('');
    box.classList.toggle('hide-ko', !kpaShow.ko);
    box.classList.toggle('hide-rom', !kpaShow.rom);
    box.classList.toggle('hide-en', !kpaShow.en);
  }
  function renderKpaPills() {
    var wrap = $('#kpaTrackPills');
    if (!wrap || !KPA) return;
    var vis = kpaVisibleIndices();
    wrap.innerHTML = vis.map(function (i) {
      var tr = KPA.tracks[i];
      var no = '#' + String(tr.track_no).padStart(2, '0');
      var label = no + ' · ' + tr.title_en + ' · ' + tr.theme_en;
      return '<button class="kpa-pill" type="button" data-kpa-track="' + i + '" aria-pressed="false" title="' + esc(label) + '" aria-label="' + esc(no + ' · ' + tr.title_en) + '">' +
        '<span class="kpa-num">' + esc(no) + '</span>' +
        '<span class="kpa-name">' + esc(tr.title_en) + '</span></button>';
    }).join('');
    wrap.setAttribute('aria-label', t('kpaTrackLabel'));
    var cnt = $('#kpaTrackCount');
    if (cnt) cnt.textContent = String(vis.length);
    $$('.kpa-vol').forEach(function (b) {
      var on = (b.getAttribute('data-kpa-vol') || 'all') === kpaVol;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var volWrap = $('#kpaVolPills');
    if (volWrap) volWrap.setAttribute('aria-label', t('kpaVolLabel'));
  }
  function paintKpaTrack() {
    if (!KPA) return;
    var tr = KPA.tracks[kpaTrack];
    var now = $('#kpaNowTitle');
    if (now) now.textContent = kpaTitleText(kpaTrack);
    var meta = $('#kpaMeta');
    if (meta) meta.textContent = (tr.theme_en || tr.theme_ko) + ' · ' + tr.genre;
    var ph = $('#kpaPhrases');
    if (ph) {
      ph.innerHTML = tr.key_phrases.map(function (p) {
        return '<span class="kpa-ph"><b class="notranslate" lang="ko" translate="no">' + esc(p.ko) + '</b>' +
          '<small class="notranslate" translate="no">' + esc(p.rom) + '</small>' +
          '<em translate="no">' + esc(p.en) + '</em></span>';
      }).join('');
      ph.setAttribute('aria-label', t('kpaPhrasesLabel'));
    }
    $$('.kpa-pill').forEach(function (b) {
      var on = Number(b.getAttribute('data-kpa-track')) === kpaTrack;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pills = $('#kpaTrackPills');
    if (pills) pills.setAttribute('aria-label', t('kpaTrackLabel'));
    var volPills = $('#kpaVolPills');
    if (volPills) volPills.setAttribute('aria-label', t('kpaVolLabel'));
    var prev = $('#kpaPrev'), next = $('#kpaNext');
    if (prev) prev.setAttribute('aria-label', t('kpaPrev'));
    if (next) next.setAttribute('aria-label', t('kpaNext'));
    paintKpaLyrics();
  }
  function renderKpopAlbum() {
    if (!kpaReady || !KPA) return;
    renderKpaPills();
    paintKpaTrack();
    paintKpaProgress();
    paintKpaButton();
  }
  function initKpopAlbumPlayer() {
    kpaAudio = $('#kpaAudio');
    if (!kpaAudio || kpaBound) return;
    kpaBound = true;
    kpaAudio.addEventListener('timeupdate', paintKpaProgress);
    kpaAudio.addEventListener('loadedmetadata', paintKpaProgress);
    kpaAudio.addEventListener('durationchange', paintKpaProgress);
    kpaAudio.addEventListener('play', paintKpaButton);
    kpaAudio.addEventListener('pause', paintKpaButton);
    kpaAudio.addEventListener('ended', function () {
      if (kpaAuto && KPA && KPA.tracks.length) {
        selectKpopAlbum(kpaNextIndex(1), true);
      } else {
        paintKpaButton();
        paintKpaProgress();
      }
    });
    kpaAudio.addEventListener('error', function () { paintKpaButton(); });
    renderKpopAlbum();
  }
  function stopKpopAlbum() {
    if (kpaAudio && !kpaAudio.paused) { try { kpaAudio.pause(); } catch (e) { /* ignore */ } }
    paintKpaButton();
  }
  function toggleKpopAlbum() {
    if (!kpaReady || !KPA) return;
    if (!kpaAudio) kpaAudio = $('#kpaAudio');
    if (!kpaAudio) return;
    if (!kpaAudio.paused && !kpaAudio.ended) { try { kpaAudio.pause(); } catch (e) { /* ignore */ } paintKpaButton(); return; }
    if (!kpaAudio.getAttribute('src')) {
      kpaAudio.src = KPA_BASE + KPA.tracks[kpaTrack].filename;
      try { kpaAudio.load(); } catch (e) { /* ignore */ }
    }
    stopSong();
    stopAudio();
    try { if (kpaAudio.ended) kpaAudio.currentTime = 0; } catch (e) { /* ignore */ }
    var p = null;
    try { p = kpaAudio.play(); } catch (e) { paintKpaButton(); return; }
    if (p && typeof p.then === 'function') p.catch(function () { paintKpaButton(); });
  }
  function selectKpopAlbum(idx, autoplay) {
    if (!kpaReady || !KPA) return;
    if (!kpaAudio) kpaAudio = $('#kpaAudio');
    var n = KPA.tracks.length;
    idx = ((idx % n) + n) % n;
    var wasPlaying = !!(kpaAudio && !kpaAudio.paused && !kpaAudio.ended);
    var go = !!(autoplay || wasPlaying);
    if (go) { stopSong(); stopAudio(); }
    kpaTrack = idx;
    if (kpaAudio) {
      kpaAudio.src = KPA_BASE + KPA.tracks[idx].filename;
      try { kpaAudio.load(); } catch (e) { /* ignore */ }
    }
    paintKpaTrack();
    paintKpaProgress();
    if (go && kpaAudio) {
      var p = null;
      try { p = kpaAudio.play(); } catch (e) { /* ignore */ }
      if (p && typeof p.then === 'function') p.catch(function () { paintKpaButton(); });
    } else {
      paintKpaButton();
    }
  }
  function stepKpopAlbum(delta) {
    var wasPlaying = !!(kpaAudio && !kpaAudio.paused && !kpaAudio.ended);
    selectKpopAlbum(kpaNextIndex(delta), wasPlaying);
  }
  function toggleKpaAuto() {
    kpaAuto = !kpaAuto;
    paintKpaButton();
  }
  function toggleKpaLang(which) {
    if (!kpaShow.hasOwnProperty(which)) return;
    kpaShow[which] = !kpaShow[which];
    $$('.kpa-lang').forEach(function (btn) {
      var k = btn.getAttribute('data-kpa-lang');
      btn.classList.toggle('is-on', !!kpaShow[k]);
      btn.setAttribute('aria-pressed', kpaShow[k] ? 'true' : 'false');
    });
    paintKpaLyrics();
  }

  /* Pack cards play the real bundled MP3s (assets/audio/*.mp3) at 1.0x or 0.75x. */
  function clearPackUI() {
    if (packBtn) packBtn.classList.remove('is-playing');
    if (packCard) packCard.classList.remove('is-playing');
    packBtn = null;
    packCard = null;
  }

  function stopPackAudio() {
    packToken++;
    if (packAudio) {
      try { packAudio.pause(); } catch (e) { /* ignore */ }
    }
    clearPackUI();
  }

  function getPackAudio() {
    if (packAudio) return packAudio;
    if (typeof window.Audio === 'undefined') return null;
    packAudio = new window.Audio();
    packAudio.preload = 'auto';
    packAudio.addEventListener('ended', function () { clearPackUI(); });
    packAudio.addEventListener('error', function () {
      if (packBtn) { clearPackUI(); showToast(t('toastPackFail')); }
    });
    return packAudio;
  }

  /* Expanded lines with no bundled MP3 (Slang 201–500 · Cinema 301–630): speak with the app's TTS
     chain (native TextToSpeech → Web Speech ko-KR). No audio file is requested → no 404 error. */
  function speakPackCard(card, btn, rate) {
    var koEl = card.querySelector('.hangul');
    var text = koEl ? koEl.textContent : '';
    if (!text) return;
    if (playingBtn) playingBtn.classList.remove('is-playing');
    playingBtn = btn;
    btn.classList.add('is-playing');
    speakPhrase({ text: text, rate: rate, clip: null }, function (result) {
      if (playingBtn === btn) { btn.classList.remove('is-playing'); playingBtn = null; }
      if (result !== 'done') notifyNoVoice();
    });
  }

  function playPack(btn) {
    var card = btn.closest('.pack-card');
    if (!card) return;
    questStep('listen');
    var clip = card.getAttribute('data-clip');
    var rate = parseFloat(btn.getAttribute('data-rate') || '1') || 1;
    stopAudio();
    stopPackAudio();
    stopSong();
    if (playingBtn) { playingBtn.classList.remove('is-playing'); playingBtn = null; }
    if (!clip) { speakPackCard(card, btn, rate); return; }
    var a = getPackAudio();
    if (!a) { showToast(t('toastPackFail')); return; }
    var token = ++packToken;
    try { a.pause(); } catch (e) { /* ignore */ }
    a.src = PACK_AUDIO_BASE + clip;
    a.defaultPlaybackRate = rate;
    a.playbackRate = rate;
    try {
      a.preservesPitch = true;
      a.mozPreservesPitch = true;
      a.webkitPreservesPitch = true;
    } catch (e) { /* ignore */ }
    try { a.currentTime = 0; } catch (e) { /* ignore */ }
    packBtn = btn;
    packCard = card;
    btn.classList.add('is-playing');
    card.classList.add('is-playing');
    var p = null;
    var threw = false;
    try { p = a.play(); } catch (e) { threw = true; }
    if (threw) { clearPackUI(); showToast(t('toastPackFail')); return; }
    if (p && typeof p.then === 'function') {
      p.catch(function (err) {
        if (token !== packToken) return;
        if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) { clearPackUI(); return; }
        clearPackUI();
        showToast(t('toastPackFail'));
      });
    }
  }

  /* ───────── 👑 Korea Survival Kit — Pro Bonus (teaser always visible; download links + setup tips unlock with Pro) ───────── */
  function kitTx(app) { return app.tx[lang] || app.tx.en; }
  function kitGroupCount(gid) { return KIT_APPS.filter(function (a) { return a.group === gid; }).length; }
  function kitCardHTML(app, pro) {
    var tx = kitTx(app);
    var tips = (tx.tips || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    var links = '';
    if (pro) {
      var L = app.links || {};
      links = '<div class="kit-links">' +
        (L.play ? '<a class="kit-link is-play" href="' + esc(L.play) + '" target="_blank" rel="noopener"><span class="kl-ico" aria-hidden="true">▶</span>' + esc(t('kitPlay')) + '<span class="kl-arrow" aria-hidden="true">↗</span></a>' : '') +
        (L.ios ? '<a class="kit-link is-ios" href="' + esc(L.ios) + '" target="_blank" rel="noopener"><span class="kl-ico" aria-hidden="true"></span>' + esc(t('kitAppStore')) + '<span class="kl-arrow" aria-hidden="true">↗</span></a>' : '') +
        (L.web ? '<a class="kit-link is-web' + (L.webAffiliate ? ' is-aff' : '') + '" href="' + esc(L.web) + '" target="_blank" rel="' + (L.webAffiliate ? 'noopener noreferrer sponsored' : 'noopener') + '"' + (L.webAffiliate ? ' data-affiliate="klook"' : '') + '><span class="kl-ico" aria-hidden="true">🌐</span>' + esc(L.webAffiliate ? t('kitKlookBook') : t('kitWeb')) + '<span class="kl-arrow" aria-hidden="true">↗</span></a>' : '') +
        (L.web2 ? '<a class="kit-link is-web" href="' + esc(L.web2) + '" target="_blank" rel="noopener"><span class="kl-ico" aria-hidden="true">🌐</span>' + esc(t('kitTmoneyGuide')) + '<span class="kl-arrow" aria-hidden="true">↗</span></a>' : '') +
        '</div>';
    }
    var lockRow = pro ? '' : '<button class="lock-row kit-lock-row" type="button" data-pro-open="kit"><span>' + esc(t('kitLockRow')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>';
    return '<article class="card kit-card' + (pro ? '' : ' is-locked') + '" data-kit-app="' + esc(app.id) + '"' + (pro ? '' : ' role="button" tabindex="0" aria-label="' + esc(app.name + ' — ' + t('kitLockRow')) + '"') + '>' +
      '<div class="kit-card-head">' +
        '<span class="kit-ico" aria-hidden="true">' + app.emoji + '</span>' +
        '<div class="kit-card-txt"><b class="kit-name">' + esc(app.name) + '</b><span class="kit-tag">' + esc(tx.tag) + '</span></div>' +
        (pro ? '<span class="kit-pro-check" aria-hidden="true">✓</span>' : '<span class="kit-lock-ico" aria-hidden="true">🔒</span>') +
      '</div>' +
      '<ul class="kit-tips' + (pro ? '' : ' is-blurred') + '">' + tips + '</ul>' +
      links + lockRow +
    '</article>';
  }
  function kitGroupHTML(g, pro) {
    var apps = KIT_APPS.filter(function (a) { return a.group === g.id; });
    return '<section class="kit-group" id="kit-group-' + g.id + '" aria-labelledby="kit-gh-' + g.id + '">' +
      '<div class="kit-group-head">' +
        '<h3 class="kit-group-title" id="kit-gh-' + g.id + '"><span aria-hidden="true">' + g.emoji + '</span> ' + esc(t(g.key)) + ' <i>' + esc(tFn('kitCatCount', apps.length)) + '</i></h3>' +
        '<p class="kit-group-sub">' + esc(t(g.sub)) + '</p>' +
      '</div>' +
      '<div class="kit-list">' + apps.map(function (a) { return kitCardHTML(a, pro); }).join('') + '</div>' +
    '</section>';
  }
  function renderKit() {
    var host = $('#kitGroups');
    if (!host || !$('#panel-kit')) return;
    var pro = isPro();
    var stats = $('#kitStats');
    if (stats) stats.textContent = t('kitStats');
    var cats = $('#kitCats');
    if (cats) cats.innerHTML = KIT_GROUPS.map(function (g) {
      return '<span class="kit-cat"><span aria-hidden="true">' + g.emoji + '</span>' + esc(t(g.key)) + '<i>' + esc(tFn('kitCatCount', kitGroupCount(g.id))) + '</i></span>';
    }).join('');
    var bar = $('#kitLockBar');
    if (bar) {
      bar.innerHTML = pro
        ? '<div class="kit-pro-state" role="status">' + esc(t('kitProUnlocked')) + '</div>'
        : '<button class="kit-unlock" id="kitUnlockBtn" type="button" data-pro-open="kit"><span class="ku-ico" aria-hidden="true">👑</span><span class="ku-txt"><b>' + esc(t('kitUnlock')) + '</b><small>' + esc(t('kitUnlockSub')) + '</small></span><span class="lock-arrow" aria-hidden="true">›</span></button>';
    }
    host.innerHTML = KIT_GROUPS.map(function (g) { return kitGroupHTML(g, pro); }).join('');
    var pill = $('#kitProPill');
    if (pill) pill.setAttribute('aria-pressed', pro ? 'true' : 'false');
  }

  /* ───────── 🎭 Nunchi · Tone Slider (100 sets) — casual 반말 ↔ polite 해요체 ↔ formal 합쇼체 ─────────
     One everyday situation, spoken at three social temperatures. Data: data-tone-100.js
     (window.MALPOP_KR_TONE_SLIDER, ~74 KB) is lazy-loaded the first time the 🎭 Tone tab opens
     (ensureTone) — never on initial load. First 10 sets (kt-001–kt-010, greeting) are
     free_sample: true; the other 90 unlock with MalPop Pro.
     Audio: no MP3 files — every level speaks through the app's own TTS chain (native TTS →
     Web Speech ko-KR), so there are 0 audio requests and 0 404s. */
  var TS = null;                    /* window.MALPOP_KR_TONE_SLIDER */
  var toneById = {};
  var toneReady = false, toneLoading = false, toneWaiters = [];
  var TONE_PAGE = 12;               /* first batch + each "Show more" step */
  var TONE_LEVELS = ['casual', 'polite', 'formal'];
  var TONE_ICONS = ['😎', '🙂', '🎩'];
  var TONE_KO = ['반말', '해요체', '합쇼체'];
  var TONE_CATS = ['greeting', 'cafe', 'restaurant', 'taxi', 'shopping', 'request', 'refusal', 'apology', 'praise', 'company', 'dating'];
  var TONE_CAT_ICONS = { greeting: '👋', cafe: '☕', restaurant: '🍽️', taxi: '🚕', shopping: '🛍️', request: '🙏', refusal: '✋', apology: '🙇', praise: '👏', company: '💼', dating: '💕' };
  var TONE_CAT_KO = { greeting: '인사', cafe: '카페', restaurant: '식당', taxi: '택시·교통', shopping: '쇼핑', request: '부탁·요청', refusal: '거절', apology: '사과', praise: '칭찬·감사', company: '회사·직장', dating: '연애' };
  var toneFilter = 'all';
  var toneView = 'slider';          /* 'slider' — one temperature at a time · 'compare' — all 3 side by side */
  var toneSel = {};                 /* set id → selected level 0 | 1 | 2 */
  shownCount.tone = TONE_PAGE;

  function toneSets() { return (TS && TS.sets) ? TS.sets : []; }
  function toneUnlocked(it) { return !!(it && (it.free_sample || isPro())); }
  function toneLevelOf(it) { var v = toneSel[it.id]; return (v === 0 || v === 1 || v === 2) ? v : 1; } /* polite = safe everyday default */
  function toneLvName(lv) { return t(lv === 0 ? 'toneLvCasual' : lv === 1 ? 'toneLvPolite' : 'toneLvFormal'); }
  function toneLvSub(lv) { return t(lv === 0 ? 'toneLvCasualSub' : lv === 1 ? 'toneLvPoliteSub' : 'toneLvFormalSub'); }
  function toneCatLabel(cid) { return (TONE_CAT_ICONS[cid] || '🎭') + ' ' + t('toneCat_' + cid); }
  function toneCountText(n) { return String(t('toneCountTpl') || '{n}').replace('{n}', n); }

  function initToneData() {
    if (toneReady || !TS) return;
    toneReady = true;
    toneById = {};
    toneSets().forEach(function (it) { toneById[it.id] = it; });
  }
  function ensureTone(cb) {
    if (toneReady) { if (cb) cb(); return; }
    if (cb) toneWaiters.push(cb);
    if (toneLoading) return;
    toneLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-tone-100.js';
    sc.async = true;
    sc.onload = function () {
      toneLoading = false;
      TS = window.MALPOP_KR_TONE_SLIDER;
      initToneData();
      var ws = toneWaiters; toneWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[tone]', e); } });
      document.dispatchEvent(new Event('malpop:tone-ready'));
    };
    sc.onerror = function () { toneLoading = false; console.error('MalPop Korean: data-tone-100.js failed to load'); };
    document.head.appendChild(sc);
  }

  function toneFiltered() {
    return toneSets().filter(function (it) { return toneFilter === 'all' || it.category === toneFilter; });
  }
  function tonePillsHTML() {
    var sets = toneSets();
    var html = '<button class="pill' + (toneFilter === 'all' ? ' is-active' : '') + '" type="button" data-tone-cat="all">' + esc(t('all')) + ' · ' + sets.length + '</button>';
    TONE_CATS.forEach(function (cid) {
      var n = 0;
      for (var i = 0; i < sets.length; i++) if (sets[i].category === cid) n++;
      html += '<button class="pill' + (toneFilter === cid ? ' is-active' : '') + '" type="button" data-tone-cat="' + cid + '">' + esc(toneCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function toneDialHTML(it, lv) {
    var stops = '';
    for (var i = 0; i < 3; i++) {
      var on = i === lv;
      stops += '<button class="tone-stop lv' + i + (on ? ' is-active' : '') + '" type="button" data-tone-set="' + esc(it.id) + '" data-tone-level="' + i + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="ts-ico" aria-hidden="true">' + TONE_ICONS[i] + '</span>' +
        '<span class="ts-txt"><span class="ts-name">' + esc(toneLvName(i)) + '</span><span class="ts-ko notranslate" lang="ko" translate="no">' + TONE_KO[i] + '</span></span>' +
      '</button>';
    }
    var aria = TONE_ICONS[lv] + ' ' + toneLvName(lv) + ' · ' + TONE_KO[lv];
    return '<div class="tone-dial lv' + lv + '">' +
      '<div class="tone-track-wrap">' +
        '<span class="tone-tick t0" aria-hidden="true"></span><span class="tone-tick t1" aria-hidden="true"></span><span class="tone-tick t2" aria-hidden="true"></span>' +
        '<input class="tone-range" type="range" min="0" max="2" step="1" value="' + lv + '" data-tone-range="' + esc(it.id) + '" aria-label="' + esc(t('toneSliderAria')) + '" aria-valuetext="' + esc(aria) + '">' +
      '</div>' +
      '<div class="tone-stops" role="group" aria-label="' + esc(t('toneSliderAria')) + '">' + stops + '</div>' +
    '</div>';
  }
  function toneVibeHTML(it) {
    return '<div class="tone-vibe"><span class="tone-vibe-tag">' + esc(t('toneVibeTag')) + '</span><p lang="en" translate="no">' + esc(it.vibe_note_en || '') + '</p></div>';
  }
  function toneNowHTML(it, lv) {
    var cur = it[TONE_LEVELS[lv]] || {};
    var ko = cur.ko || '';
    return '<div class="tone-now-badge lv' + lv + '">' +
        '<span class="tnb-ico" aria-hidden="true">' + TONE_ICONS[lv] + '</span>' +
        '<b>' + esc(toneLvName(lv)) + ' · <span class="notranslate" lang="ko" translate="no">' + TONE_KO[lv] + '</span></b>' +
        '<small>' + esc(toneLvSub(lv)) + '</small>' +
      '</div>' +
      '<div class="tone-now-body">' +
        '<h3 class="tone-ko hangul notranslate" lang="ko" translate="no">' + esc(ko) + '</h3>' +
        '<p class="tone-rom phonetic notranslate" translate="no">' + esc(cur.rom || '') + '</p>' +
        '<p class="tone-en" lang="en" translate="no">' + esc(cur.en || '') + '</p>' +
      '</div>' +
      toneVibeHTML(it) +
      '<div class="actions">' +
        '<button class="act act-primary tone-play" type="button" data-speak="' + esc(ko) + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(ko) + '">' + esc(t('actListen')) + '</button>' +
        '<button class="act act-soft tone-play" type="button" data-speak="' + esc(ko) + '" data-rate="0.75" aria-label="' + esc(t('listen')) + ': ' + esc(ko) + '">' + esc(t('actSlow')) + '</button>' +
        srsBtnHTML('tone:' + it.id + ':' + TONE_LEVELS[lv]) +
      '</div>';
  }
  function toneCompareHTML(it, lv) {
    var rows = '';
    for (var i = 0; i < 3; i++) {
      var cur = it[TONE_LEVELS[i]] || {};
      var ko = cur.ko || '';
      rows += '<div class="tone-cmp-row lv' + i + (i === lv ? ' is-active' : '') + '" data-tone-row="' + esc(it.id) + '" data-tone-level="' + i + '">' +
        '<div class="tone-cmp-head">' +
          '<span class="tone-cmp-badge lv' + i + '"><span aria-hidden="true">' + TONE_ICONS[i] + '</span> ' + esc(toneLvName(i)) + ' · <span class="notranslate" lang="ko" translate="no">' + TONE_KO[i] + '</span></span>' +
          '<span class="tone-cmp-acts">' +
            '<button class="tone-mini-play" type="button" data-speak="' + esc(ko) + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(ko) + '">▶ 1.0x</button>' +
            '<button class="tone-mini-play" type="button" data-speak="' + esc(ko) + '" data-rate="0.75" aria-label="' + esc(t('actSlow')) + ': ' + esc(ko) + '">🐢 0.75x</button>' +
          '</span>' +
        '</div>' +
        '<h3 class="tone-ko hangul notranslate" lang="ko" translate="no">' + esc(ko) + '</h3>' +
        '<p class="tone-rom phonetic notranslate" translate="no">' + esc(cur.rom || '') + '</p>' +
        '<p class="tone-en" lang="en" translate="no">' + esc(cur.en || '') + '</p>' +
      '</div>';
    }
    return '<div class="tone-cmp" role="group" aria-label="' + esc(t('toneViewCompare')) + '">' + rows + '</div>' + toneVibeHTML(it);
  }
  function toneCardHTML(it) {
    var lv = toneLevelOf(it);
    var num = '#' + String(parseInt(String(it.id).split('-')[1], 10) || 0).padStart(3, '0');
    var unlocked = toneUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + num + '</span>' +
      '<span class="chip sit-chip">' + esc(toneCatLabel(it.category)) + '</span>' +
      (TONE_CAT_KO[it.category] ? '<span class="chip tone-kocat notranslate" lang="ko" translate="no">' + esc(TONE_CAT_KO[it.category]) + '</span>' : '') +
      (unlocked ? (it.free_sample && !isPro() ? '<span class="tone-sample">' + esc(t('toneSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    var sit = '<div class="tone-sit">' +
      '<p class="tone-sit-en" lang="en" translate="no">' + esc(it.situation_en || '') + '</p>' +
      '<p class="tone-sit-ko notranslate" lang="ko" translate="no">' + esc(it.situation_ko || '') + '</p>' +
    '</div>';
    if (!unlocked) {
      var bl = '';
      for (var i = 0; i < 3; i++) {
        bl += '<div class="tone-locked-row lv' + i + '" aria-hidden="true"><span class="tl-ico">' + TONE_ICONS[i] + '</span><span class="tl-blur notranslate" lang="ko" translate="no">' + esc((it[TONE_LEVELS[i]] || {}).ko || '') + '</span></div>';
      }
      return '<article class="card tone-card is-locked" data-tone-id="' + esc(it.id) + '" data-pro-open="tone" role="button" tabindex="0" aria-label="' + esc((it.situation_en || '') + ' — ' + t('toneLockRow')) + '">' +
        top + sit +
        '<div class="tone-locked-preview">' + bl + '</div>' +
        '<button class="lock-row" type="button" data-pro-open="tone"><span>' + esc(t('toneLockRow')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    var body = toneView === 'compare'
      ? toneCompareHTML(it, lv)
      : '<div class="tone-now" aria-live="polite">' + toneNowHTML(it, lv) + '</div>';
    return '<article class="card tone-card lv' + lv + '" data-tone-id="' + esc(it.id) + '" data-tone-level="' + lv + '">' +
      top + sit + toneDialHTML(it, lv) + body +
    '</article>';
  }
  function renderTonePills() {
    if (!toneReady) return;
    var host = $('#tonePills');
    if (host) host.innerHTML = tonePillsHTML();
  }
  function renderTone() {
    if (!toneReady) return;
    var items = toneFiltered();
    var list = $('#toneList');
    if (!list) return;
    list.classList.toggle('is-compare', toneView === 'compare');
    $$('.tone-view').forEach(function (b) {
      var on = b.getAttribute('data-tone-view') === toneView;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    renderTonePills();
    var cnt = $('#toneCount');
    if (cnt) cnt.textContent = toneCountText(items.length);
    var hint = $('#toneMetaHint');
    if (hint) hint.textContent = isPro() ? t('toneMetaPro') : t('toneMetaHint');
    var dn = $('#toneDataNote');
    if (dn) dn.hidden = (lang === 'en');
    var pn = $('#toneProNote');
    if (pn) {
      if (isPro()) { pn.hidden = true; pn.innerHTML = ''; }
      else {
        pn.hidden = false;
        pn.innerHTML = '<button class="tone-pro-btn" type="button" data-pro-open="tone">' +
          '<span class="tpb-ico" aria-hidden="true">👑</span>' +
          '<span class="tpb-txt"><b>' + esc(t('toneProNoteT')) + '</b><small>' + esc(t('toneProNoteS')) + '</small></span>' +
          '<span class="lock-arrow" aria-hidden="true">›</span>' +
        '</button>';
      }
    }
    list.innerHTML = items.slice(0, shownCount.tone).map(toneCardHTML).join('');
    var em = $('#toneEmpty');
    if (em) em.hidden = items.length > 0;
    updateMore('tone', items.length);
  }
  function paintToneCard(card, it, lv) {
    if (!card || !it) return;
    card.setAttribute('data-tone-level', String(lv));
    card.className = card.className.replace(/\blv[012]\b/g, '').replace(/\s+/g, ' ').trim() + ' lv' + lv;
    var dial = card.querySelector('.tone-dial');
    if (dial) dial.className = dial.className.replace(/\blv[012]\b/g, '').replace(/\s+/g, ' ').trim() + ' lv' + lv;
    var range = card.querySelector('.tone-range');
    if (range) {
      if (Number(range.value) !== lv) range.value = String(lv);
      range.setAttribute('aria-valuetext', TONE_ICONS[lv] + ' ' + toneLvName(lv) + ' · ' + TONE_KO[lv]);
    }
    card.querySelectorAll('.tone-stop').forEach(function (b) {
      var on = Number(b.getAttribute('data-tone-level')) === lv;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var now = card.querySelector('.tone-now');
    if (now) now.innerHTML = toneNowHTML(it, lv);
    card.querySelectorAll('.tone-cmp-row').forEach(function (r) {
      r.classList.toggle('is-active', Number(r.getAttribute('data-tone-level')) === lv);
    });
  }
  function setToneLevel(id, level) {
    var it = toneById[id];
    if (!it) return;
    if (!toneUnlocked(it)) { openPro('tone'); return; }
    level = Number(level);
    if (level !== 0 && level !== 1 && level !== 2) level = 1;
    if (toneSel[id] === level) return;
    toneSel[id] = level;
    try { if (hasWebSpeech()) window.speechSynthesis.cancel(); } catch (e) {}
    if (playingBtn) { try { playingBtn.classList.remove('is-playing'); } catch (e) {} playingBtn = null; }
    var card = document.querySelector('.tone-card[data-tone-id="' + id + '"]');
    if (card) paintToneCard(card, it, level);
  }

  /* ───────── 🗺️ Korea Top 30 Must-See Places (30 places · 5 regions) — Seoul 10 · Busan 5 · Jeju 4 · Gyeongju 2 · Day Trips 9 ─────────
     Data: data-places-20.js (window.MALPOP_KR_PLACES, ~29 KB) is lazy-loaded the first time the 🗺️ Places tab opens
     (ensurePlaces) — never on initial load. 4 SAMPLE places (kp-01 경복궁 · kp-10 광안리 · kp-14 성산일출봉 · kp-17 불국사)
     are open to try; the other 26 unlock with MalPop Pro (photo + name + region + tagline stay visible, only the taxi
     Korean, local tip and booking links are blurred). Images: assets/places/*.webp, loading="lazy".
     Audio: no MP3 — every taxi phrase speaks through the app's TTS chain (Web Speech ko-KR), so 0 audio requests.
     Booking links: 📍 Naver Map (map.naver.com/p/search/<map_query>) and 🎟️ Klook (Adpick affiliate
     https://saleinfo.co.kr/rO5HgH, rel="noopener noreferrer sponsored", data-affiliate="klook"), disclosed with the
     localized kitAffiliate notice at the bottom of #panel-places. */
  var PL = null;                    /* window.MALPOP_KR_PLACES */
  var placesReady = false, placesLoading = false, placesWaiters = [];
  var PLACE_REGIONS = ['seoul', 'busan', 'jeju', 'gyeongju', 'daytrip'];
  var PLACE_REGION_ICONS = { seoul: '🏙️', busan: '🌊', jeju: '🏝️', gyeongju: '🏯', daytrip: '🚄' };
  var PLACE_KLOOK_URL = 'https://saleinfo.co.kr/rO5HgH';
  var placesFilter = 'all';

  function placesList() { return (PL && PL.places) ? PL.places : []; }
  function placeUnlocked(it) { return !!(it && (it.access === 'sample' || isPro())); }
  function placeRegionLabel(rid) { return (PLACE_REGION_ICONS[rid] || '📍') + ' ' + t('placesRegion_' + rid); }
  function placesCountText(n) { return String(t('placesCountTpl') || '{n}').replace('{n}', n); }

  function initPlacesData() {
    if (placesReady || !PL) return;
    placesReady = true;
  }
  function ensurePlaces(cb) {
    if (placesReady) { if (cb) cb(); return; }
    if (cb) placesWaiters.push(cb);
    if (placesLoading) return;
    placesLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-places-20.js';
    sc.async = true;
    sc.onload = function () {
      placesLoading = false;
      PL = window.MALPOP_KR_PLACES;
      initPlacesData();
      var ws = placesWaiters; placesWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[places]', e); } });
      document.dispatchEvent(new Event('malpop:places-ready'));
    };
    sc.onerror = function () { placesLoading = false; console.error('MalPop Korean: data-places-20.js failed to load'); };
    document.head.appendChild(sc);
  }

  function placesFiltered() {
    return placesList().filter(function (it) { return placesFilter === 'all' || it.region === placesFilter; });
  }
  function placesPillsHTML() {
    var list = placesList();
    var html = '<button class="pill' + (placesFilter === 'all' ? ' is-active' : '') + '" type="button" data-place-region="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    PLACE_REGIONS.forEach(function (rid) {
      var n = 0;
      for (var i = 0; i < list.length; i++) if (list[i].region === rid) n++;
      html += '<button class="pill' + (placesFilter === rid ? ' is-active' : '') + '" type="button" data-place-region="' + rid + '">' + esc(placeRegionLabel(rid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function placeNaverUrl(it) {
    return 'https://map.naver.com/p/search/' + encodeURIComponent(it.map_query || it.name_ko || '');
  }
  function placeCardHTML(it) {
    var unlocked = placeUnlocked(it);
    var num = '#' + String(parseInt(it.rank, 10) || 0).padStart(2, '0');
    var topBadge = unlocked
      ? (it.access === 'sample' && !isPro() ? '<span class="pc-sample">' + esc(t('placesSample')) + '</span>' : '')
      : '<span class="pc-pro">👑 PRO</span>';
    var media = '<div class="pc-media">' +
        '<img class="pc-img" src="' + esc(it.image) + '" alt="' + esc(it.name_ko + ' — ' + it.name_en) + '" width="960" height="600" loading="lazy" decoding="async">' +
        '<span class="pc-rank">' + num + '</span>' +
        topBadge +
        '<span class="pc-region">' + esc(placeRegionLabel(it.region)) + '</span>' +
      '</div>';
    var head = '<div class="pc-body">' +
      '<h3 class="pc-ko hangul notranslate" lang="ko" translate="no">' + esc(it.name_ko) + '</h3>' +
      '<p class="pc-en" lang="en" translate="no">' + esc(it.name_en) + '</p>' +
      '<p class="pc-tagline" lang="en" translate="no">' + esc(it.tagline_en || '') + '</p>' +
      '<p class="pc-best" lang="en" translate="no"><span class="pc-best-tag">' + esc(t('placesBestTag')) + '</span><span>' + esc(it.best_time_en || '') + '</span></p>';
    if (!unlocked) {
      var locked = '<div class="pc-locked" aria-hidden="true">' +
          '<div class="pc-locked-block"><span class="pc-sec-tag">' + esc(t('placesTransitTag')) + '</span>' +
            '<p class="pc-blur hangul notranslate" lang="ko" translate="no">' + esc(it.transit_ko || '') + '</p>' +
            '<p class="pc-blur pc-blur-rom notranslate" translate="no">' + esc(it.transit_rom || '') + '</p>' +
          '</div>' +
          '<div class="pc-locked-block"><span class="pc-sec-tag">' + esc(t('placesTipTag')) + '</span>' +
            '<p class="pc-blur" lang="en" translate="no">' + esc(it.local_tip_en || '') + '</p>' +
          '</div>' +
          '<div class="pc-locked-links">' +
            '<span class="pc-link pc-link-map">' + esc(t('placesNaver')) + '</span>' +
            '<span class="pc-link pc-link-klook">🎟️ ' + esc(t('kitKlookBook')) + ' ↗</span>' +
          '</div>' +
        '</div>' +
        '<button class="lock-row pc-lock" type="button" data-pro-open="places"><span>' + esc(t('placesUnlock')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
        '</div>';
      return '<article class="card place-card is-locked" data-place-id="' + esc(it.id) + '" data-pro-open="places" role="button" tabindex="0" aria-label="' + esc(it.name_en + ' — ' + t('placesLockAria')) + '">' +
        media + head + locked +
      '</article>';
    }
    var klookCta = it.klook_cta_en || (t('kitKlookBook') + ' ↗');
    var body = '<div class="pc-transit">' +
        '<span class="pc-sec-tag">' + esc(t('placesTransitTag')) + '</span>' +
        '<p class="pc-ko-line hangul notranslate" lang="ko" translate="no">' + esc(it.transit_ko || '') + '</p>' +
        '<p class="pc-rom notranslate" translate="no">' + esc(it.transit_rom || '') + '</p>' +
        '<p class="pc-transit-en" lang="en" translate="no">' + esc(it.transit_en || '') + '</p>' +
        '<div class="actions pc-tts-row">' +
          '<button class="act act-primary pc-tts" type="button" data-speak="' + esc(it.transit_ko || '') + '" data-rate="1" aria-label="' + esc(t('listen')) + ': ' + esc(it.transit_ko || '') + '">▶ 1.0x</button>' +
          '<button class="act act-soft pc-tts" type="button" data-speak="' + esc(it.transit_ko || '') + '" data-rate="0.75" aria-label="' + esc(t('actSlow')) + ': ' + esc(it.transit_ko || '') + '">🐢 0.75x</button>' +
        '</div>' +
      '</div>' +
      '<div class="tip-box pc-tip"><span class="tip-tag">' + esc(t('placesTipTag')) + '</span><p lang="en" translate="no">' + esc(it.local_tip_en || '') + '</p></div>' +
      '<div class="pc-links">' +
        '<a class="pc-link pc-link-map" href="' + esc(placeNaverUrl(it)) + '" target="_blank" rel="noopener noreferrer" data-map-query="' + esc(it.map_query || '') + '">' + esc(t('placesNaver')) + ' ↗</a>' +
        '<a class="pc-link pc-link-klook" href="' + esc(it.klook_url || PLACE_KLOOK_URL) + '" target="_blank" rel="noopener noreferrer sponsored" data-affiliate="klook" data-klook-cta="' + esc(it.klook_cta_en || '') + '" title="' + esc(klookCta) + '" aria-label="' + esc(klookCta) + '">🎟️ ' + esc(t('kitKlookBook')) + ' ↗</a>' +
      '</div>' +
      '</div>';
    return '<article class="card place-card" data-place-id="' + esc(it.id) + '" data-region="' + esc(it.region) + '">' +
      media + head + body +
    '</article>';
  }
  function renderPlacesPills() {
    if (!placesReady) return;
    var host = $('#placesPills');
    if (host) host.innerHTML = placesPillsHTML();
  }
  function renderPlaces() {
    if (!placesReady) return;
    var items = placesFiltered();
    var list = $('#placesList');
    if (!list) return;
    renderPlacesPills();
    var cnt = $('#placesCount');
    if (cnt) cnt.textContent = placesCountText(items.length);
    var hint = $('#placesMetaHint');
    if (hint) hint.textContent = isPro() ? t('placesMetaPro') : t('placesMetaHint');
    var dn = $('#placesDataNote');
    if (dn) dn.hidden = (lang === 'en');
    var pn = $('#placesProNote');
    if (pn) {
      if (isPro()) { pn.hidden = true; pn.innerHTML = ''; }
      else {
        pn.hidden = false;
        pn.innerHTML = '<button class="tone-pro-btn" type="button" data-pro-open="places">' +
          '<span class="tpb-ico" aria-hidden="true">👑</span>' +
          '<span class="tpb-txt"><b>' + esc(t('placesProNoteT')) + '</b><small>' + esc(t('placesProNoteS')) + '</small></span>' +
          '<span class="lock-arrow" aria-hidden="true">›</span>' +
        '</button>';
      }
    }
    list.innerHTML = items.map(placeCardHTML).join('');
    var em = $('#placesEmpty');
    if (em) em.hidden = items.length > 0;
  }

  /* ───────── 🍜 K-Food 30 (30 dishes · 7 categories) — BBQ 4 · Soup 7 · Street 6 · Rice 2 · Noodle 4 · Meat 5 · Dessert 2 ─────────
     Data: data-kfood-20.js (window.MALPOP_KFOOD_20, ~26 KB) is lazy-loaded the first time the 🍜 K-Food tab opens
     (ensureKfood) — never on initial load. 4 SAMPLE dishes (kf-01 삼겹살 · kf-02 돼지국밥 · kf-03 떡볶이 · kf-04 치맥)
     are open to try; the other 26 unlock with MalPop Pro (photo + name + category + tagline + price + spice stay visible,
     only the order Korean, local tip and Klook booking link are blurred). Images: assets/kfood/*.webp, loading="lazy".
     Audio: no MP3 — every order phrase speaks through the app's TTS chain (Web Speech ko-KR), so 0 audio requests.
     Booking link: 🎟️ Book on Klook (Adpick affiliate https://saleinfo.co.kr/rO5HgH, rel="noopener noreferrer sponsored",
     data-affiliate="klook"), disclosed with the localized kitAffiliate notice at the bottom of #panel-kfood.
     Card markup reuses the Places card system (.place-card · .pc-*); K-Food extras are .kf-* in styles.css. */
  var KF = null;                    /* window.MALPOP_KFOOD_20 */
  var kfoodReady = false, kfoodLoading = false, kfoodWaiters = [];
  var KFOOD_CATS = ['bbq', 'soup', 'street', 'rice', 'noodle', 'meat', 'dessert'];
  var KFOOD_CAT_ICONS = { bbq: '🔥', soup: '🍲', street: '🥟', rice: '🍚', noodle: '🍜', meat: '🍖', dessert: '🍧' };
  var KFOOD_KLOOK_URL = 'https://saleinfo.co.kr/rO5HgH';
  var kfoodFilter = 'all';

  function kfoodList() { return (KF && KF.items) ? KF.items : []; }
  function kfoodCode(it) { return 'kf-' + String(parseInt(it.id, 10) || 0).padStart(2, '0'); }
  function kfoodUnlocked(it) { return !!(it && (it.tier === 'free' || isPro())); }
  function kfoodCatLabel(cid) { return (KFOOD_CAT_ICONS[cid] || '🍽️') + ' ' + t('kfoodCat_' + cid); }
  function kfoodCountText(n) { return String(t('kfoodCountTpl') || '{n}').replace('{n}', n); }

  function ensureKfood(cb) {
    if (kfoodReady) { if (cb) cb(); return; }
    if (cb) kfoodWaiters.push(cb);
    if (kfoodLoading) return;
    kfoodLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-kfood-20.js';
    sc.async = true;
    sc.onload = function () {
      kfoodLoading = false;
      KF = window.MALPOP_KFOOD_20;
      kfoodReady = true;
      var ws = kfoodWaiters; kfoodWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[kfood]', e); } });
      document.dispatchEvent(new Event('malpop:kfood-ready'));
    };
    sc.onerror = function () { kfoodLoading = false; console.error('MalPop Korean: data-kfood-20.js failed to load'); };
    document.head.appendChild(sc);
  }

  function kfoodFiltered() {
    return kfoodList().filter(function (it) { return kfoodFilter === 'all' || it.category === kfoodFilter; });
  }
  function kfoodPillsHTML() {
    var list = kfoodList();
    var html = '<button class="pill' + (kfoodFilter === 'all' ? ' is-active' : '') + '" type="button" data-kfood-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    KFOOD_CATS.forEach(function (cid) {
      var n = 0;
      for (var i = 0; i < list.length; i++) if (list[i].category === cid) n++;
      html += '<button class="pill' + (kfoodFilter === cid ? ' is-active' : '') + '" type="button" data-kfood-cat="' + cid + '">' + esc(kfoodCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function kfoodSpiceHTML(lv) {
    var n = Math.max(0, Math.min(3, parseInt(lv, 10) || 0));
    var peps = '';
    for (var i = 1; i <= 3; i++) peps += '<span class="kf-pep' + (i <= n ? ' is-on' : '') + '" aria-hidden="true">🌶️</span>';
    return '<span class="kf-chip kf-spice" aria-label="' + esc(t('kfoodSpiceTag') + ' ' + n + '/3') + '"><span class="kf-spice-tag">' + esc(t('kfoodSpiceTag')) + '</span>' + peps + '<b class="kf-spice-n">' + n + '/3</b></span>';
  }
  function kfoodCardHTML(it) {
    var unlocked = kfoodUnlocked(it);
    var num = '#' + String(parseInt(it.id, 10) || 0).padStart(2, '0');
    var code = kfoodCode(it);
    var topBadge = unlocked
      ? (it.tier === 'free' && !isPro() ? '<span class="pc-sample">' + esc(t('kfoodSample')) + '</span>' : '')
      : '<span class="pc-pro">👑 PRO</span>';
    var media = '<div class="pc-media">' +
        '<img class="pc-img" src="' + esc(it.image) + '" alt="' + esc(it.name_ko + ' — ' + it.name_en) + '" width="960" height="600" loading="lazy" decoding="async">' +
        '<span class="pc-rank">' + num + '</span>' +
        topBadge +
        '<span class="pc-region kf-cat kf-cat-' + esc(it.category) + '">' + esc(kfoodCatLabel(it.category)) + '</span>' +
      '</div>';
    var head = '<div class="pc-body">' +
      '<h3 class="pc-ko hangul notranslate" lang="ko" translate="no">' + esc(it.name_ko) + '</h3>' +
      '<p class="pc-en" lang="en" translate="no">' + esc(it.name_en) + '</p>' +
      '<p class="pc-tagline" lang="en" translate="no">' + esc(it.tagline_en || '') + '</p>' +
      (it.allergy_en ? '<p class="kf-allergy" lang="en" translate="no"><span class="kf-allergy-tag">' + esc(t('kfoodAllergyTag')) + '</span> ' + esc(it.allergy_en) + '</p>' : '') +
      '<div class="kf-meta" lang="en" translate="no">' +
        '<span class="kf-chip kf-price">💰 ' + esc(it.price_range_en || '') + '</span>' +
        kfoodSpiceHTML(it.spice_level) +
      '</div>';
    if (!unlocked) {
      var locked = '<div class="pc-locked" aria-hidden="true">' +
          '<div class="pc-locked-block"><span class="pc-sec-tag">' + esc(t('kfoodOrderTag')) + '</span>' +
            '<p class="pc-blur hangul notranslate" lang="ko" translate="no">' + esc(it.order_ko || '') + '</p>' +
            '<p class="pc-blur pc-blur-rom notranslate" translate="no">' + esc(it.order_rom || '') + '</p>' +
          '</div>' +
          '<div class="pc-locked-block"><span class="pc-sec-tag">' + esc(t('kfoodTipTag')) + '</span>' +
            '<p class="pc-blur" lang="en" translate="no">' + esc(it.local_tip_en || '') + '</p>' +
          '</div>' +
          '<div class="pc-locked-links">' +
            '<span class="pc-link pc-link-klook">🎟️ ' + esc(t('kitKlookBook')) + ' ↗</span>' +
          '</div>' +
        '</div>' +
        '<button class="lock-row pc-lock" type="button" data-pro-open="kfood"><span>' + esc(t('kfoodUnlock')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
        '</div>';
      return '<article class="card place-card kfood-card is-locked" data-kfood-id="' + code + '" data-pro-open="kfood" role="button" tabindex="0" aria-label="' + esc(it.name_en + ' — ' + t('kfoodLockAria')) + '">' +
        media + head + locked +
      '</article>';
    }
    var klookCta = it.klook_cta_en || (t('kitKlookBook') + ' ↗');
    var body = '<div class="pc-transit">' +
        '<span class="pc-sec-tag">' + esc(t('kfoodOrderTag')) + '</span>' +
        '<p class="pc-ko-line hangul notranslate" lang="ko" translate="no">' + esc(it.order_ko || '') + '</p>' +
        '<p class="pc-rom notranslate" translate="no">' + esc(it.order_rom || '') + '</p>' +
        '<p class="pc-transit-en" lang="en" translate="no">' + esc(it.order_en || '') + '</p>' +
        '<div class="actions pc-tts-row">' +
          '<button class="act act-primary pc-tts" type="button" data-speak="' + esc(it.order_ko || '') + '" data-rate="1" aria-label="' + esc(t('listen') + ': ' + (it.order_ko || '')) + '">▶ 1.0x</button>' +
          '<button class="act act-soft pc-tts" type="button" data-speak="' + esc(it.order_ko || '') + '" data-rate="0.75" aria-label="' + esc(t('actSlow') + ': ' + (it.order_ko || '')) + '">🐢 0.75x</button>' +
        '</div>' +
      '</div>' +
      '<div class="tip-box pc-tip"><span class="tip-tag">' + esc(t('kfoodTipTag')) + '</span><p lang="en" translate="no">' + esc(it.local_tip_en || '') + '</p></div>' +
      '<div class="pc-links">' +
        '<a class="pc-link pc-link-klook" href="' + esc((KF && KF.klook_url) || KFOOD_KLOOK_URL) + '" target="_blank" rel="noopener noreferrer sponsored" data-affiliate="klook" data-klook-cta="' + esc(it.klook_cta_en || '') + '" title="' + esc(klookCta) + '" aria-label="' + esc(klookCta) + '">🎟️ ' + esc(t('kitKlookBook')) + ' ↗</a>' +
      '</div>' +
      '</div>';
    return '<article class="card place-card kfood-card" data-kfood-id="' + code + '" data-category="' + esc(it.category) + '">' +
      media + head + body +
    '</article>';
  }
  function renderKfoodPills() {
    if (!kfoodReady) return;
    var host = $('#kfoodPills');
    if (host) host.innerHTML = kfoodPillsHTML();
  }
  function renderKfood() {
    if (!kfoodReady) return;
    var items = kfoodFiltered();
    var list = $('#kfoodList');
    if (!list) return;
    renderKfoodPills();
    var cnt = $('#kfoodCount');
    if (cnt) cnt.textContent = kfoodCountText(items.length);
    var hint = $('#kfoodMetaHint');
    if (hint) hint.textContent = isPro() ? t('kfoodMetaPro') : t('kfoodMetaHint');
    var dn = $('#kfoodDataNote');
    if (dn) dn.hidden = (lang === 'en');
    var pn = $('#kfoodProNote');
    if (pn) {
      if (isPro()) { pn.hidden = true; pn.innerHTML = ''; }
      else {
        pn.hidden = false;
        pn.innerHTML = '<button class="tone-pro-btn" type="button" data-pro-open="kfood">' +
          '<span class="tpb-ico" aria-hidden="true">👑</span>' +
          '<span class="tpb-txt"><b>' + esc(t('kfoodProNoteT')) + '</b><small>' + esc(t('kfoodProNoteS')) + '</small></span>' +
          '<span class="lock-arrow" aria-hidden="true">›</span>' +
        '</button>';
      }
    }
    list.innerHTML = items.map(kfoodCardHTML).join('');
    var em = $('#kfoodEmpty');
    if (em) em.hidden = items.length > 0;
  }

  /* ───────── 💼 Business Korean 140 · 😂 Humor & Hidden Meaning 300 · 🔄 Literal vs Natural 200 (2026-12-28) ─────────
     kr.malpop.com 3대 카테고리를 korean.malpop.com 의 10개 UI 언어 구조에 맞춰 추가.
     Data: data-business-140.js (window.MALPOP_KR_BUSINESS) · data-humor-300.js (window.MALPOP_KR_HUMOR) ·
     data-literal-200.js (window.MALPOP_KR_LITERAL) — lazy-loaded the first time each tab opens. Never on initial load.
     SAMPLE: first 4 lines of every Business category (20) · first 5 of every Humor category (30) · first 4 of every
     Literal category (20). The rest unlock with MalPop Pro. Each card: 🔊 1.0x · 🐢 0.8x · 🔁 3× Loop · 🔖 Bookmark ·
     ＋ Review (SRS 1·3·7·14) · SAMPLE / 👑 PRO. No MP3 — every line speaks through the app's TTS chain (Web Speech ko-KR). */
  var BZ = null, HM = null, LT = null;
  var bizReady = false, bizLoading = false, bizWaiters = [];
  var humReady = false, humLoading = false, humWaiters = [];
  var litReady = false, litLoading = false, litWaiters = [];
  var BIZ_CATS = ['email', 'meeting', 'schedule', 'negotiation', 'titles'];
  var BIZ_ICONS = { email: '✉️', meeting: '📊', schedule: '📅', negotiation: '🤝', titles: '👔' };
  var HUM_CATS = ['nunchi', 'irony', 'banter', 'softno', 'idiom', 'social'];
  var HUM_ICONS = { nunchi: '👀', irony: '🙃', banter: '😂', softno: '🙅', idiom: '💬', social: '🍻' };
  var LIT_CATS = ['grammar', 'honorific', 'wordorder', 'vocab', 'idiom'];
  var LIT_ICONS = { grammar: '🧩', honorific: '🎩', wordorder: '🔀', vocab: '📝', idiom: '💬' };
  var bizFilter = 'all', humFilter = 'all', litFilter = 'all';
  var PARITY_PAGE = 12;
  var LS_BM = 'malpop_kr_bookmarks_v1';
  shownCount.business = PARITY_PAGE; shownCount.humor = PARITY_PAGE; shownCount.literal = PARITY_PAGE;

  function bizList() { return (BZ && BZ.items) ? BZ.items : []; }
  function humList() { return (HM && HM.items) ? HM.items : []; }
  function litList() { return (LT && LT.items) ? LT.items : []; }
  function bizUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function humUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function litUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function bizCatLabel(cid) { return (BIZ_ICONS[cid] || '💼') + ' ' + t('bizCat_' + cid); }
  function humCatLabel(cid) { return (HUM_ICONS[cid] || '😂') + ' ' + t('humCat_' + cid); }
  function litCatLabel(cid) { return (LIT_ICONS[cid] || '🔄') + ' ' + t('litCat_' + cid); }
  function parityCount(tplKey, n) { return String(t(tplKey) || '{n}').replace('{n}', n); }

  function initBizData() { if (bizReady || !BZ) return; bizReady = true; }
  function ensureBusiness(cb) {
    if (bizReady) { if (cb) cb(); return; }
    if (cb) bizWaiters.push(cb);
    if (bizLoading) return;
    bizLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-business-140.js';
    sc.async = true;
    sc.onload = function () {
      bizLoading = false;
      BZ = window.MALPOP_KR_BUSINESS;
      initBizData();
      var ws = bizWaiters; bizWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[business]', e); } });
      document.dispatchEvent(new Event('malpop:business-ready'));
    };
    sc.onerror = function () { bizLoading = false; console.error('MalPop Korean: data-business-140.js failed to load'); };
    document.head.appendChild(sc);
  }
  function initHumData() { if (humReady || !HM) return; humReady = true; }
  function ensureHumor(cb) {
    if (humReady) { if (cb) cb(); return; }
    if (cb) humWaiters.push(cb);
    if (humLoading) return;
    humLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-humor-300.js';
    sc.async = true;
    sc.onload = function () {
      humLoading = false;
      HM = window.MALPOP_KR_HUMOR;
      initHumData();
      var ws = humWaiters; humWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[humor]', e); } });
      document.dispatchEvent(new Event('malpop:humor-ready'));
    };
    sc.onerror = function () { humLoading = false; console.error('MalPop Korean: data-humor-300.js failed to load'); };
    document.head.appendChild(sc);
  }
  function initLitData() { if (litReady || !LT) return; litReady = true; }
  function ensureLiteral(cb) {
    if (litReady) { if (cb) cb(); return; }
    if (cb) litWaiters.push(cb);
    if (litLoading) return;
    litLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-literal-200.js';
    sc.async = true;
    sc.onload = function () {
      litLoading = false;
      LT = window.MALPOP_KR_LITERAL;
      initLitData();
      var ws = litWaiters; litWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[literal]', e); } });
      document.dispatchEvent(new Event('malpop:literal-ready'));
    };
    sc.onerror = function () { litLoading = false; console.error('MalPop Korean: data-literal-200.js failed to load'); };
    document.head.appendChild(sc);
  }

  /* ── 🔖 Bookmarks (this browser only · localStorage malpop_kr_bookmarks_v1) ── */
  var bmSet = null;
  function readBookmarks() {
    if (bmSet) return bmSet;
    var arr = [];
    try { arr = JSON.parse(store.get(LS_BM) || '[]'); } catch (e) { arr = []; }
    if (!Array.isArray(arr)) arr = [];
    bmSet = {};
    arr.forEach(function (k) { if (typeof k === 'string' && k) bmSet[k] = true; });
    return bmSet;
  }
  function saveBookmarks() { store.set(LS_BM, JSON.stringify(Object.keys(readBookmarks()))); }
  function bmHas(key) { return !!readBookmarks()[key]; }
  function bmCount() { return Object.keys(readBookmarks()).length; }
  function refreshBmButtons() {
    $$('[data-bm]').forEach(function (b) {
      var on = bmHas(b.getAttribute('data-bm'));
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? t('pBmOn') : t('pBmAdd');
    });
  }
  function toggleBookmark(key) {
    var s = readBookmarks();
    if (s[key]) { delete s[key]; saveBookmarks(); refreshBmButtons(); showToast(t('pBmToastOff')); return false; }
    s[key] = true; saveBookmarks(); refreshBmButtons(); showToast(t('pBmToast')); questStep('save'); return true;
  }

  /* ── 🔁 3× Loop (speaks the same line 3 times in a row through the TTS chain) ── */
  var loopState = null;
  function stopLoop() {
    if (!loopState) return;
    var lb = loopState.btn;
    loopState.cancelled = true; loopState = null;
    if (lb) { lb.classList.remove('is-playing'); lb.textContent = t('pLoop'); }
  }
  function playLoop(btn) {
    var text = btn.getAttribute('data-loop-speak');
    if (!text) return;
    if (loopState && loopState.btn === btn) { stopLoop(); return; }
    stopLoop();
    stopPackAudio(); stopAudio();
    var st = { btn: btn, i: 0, cancelled: false };
    loopState = st;
    if (playingBtn) { try { playingBtn.classList.remove('is-playing'); } catch (e) {} playingBtn = null; }
    btn.classList.add('is-playing');
    questStep('listen');
    function step() {
      if (st.cancelled) return;
      st.i++;
      btn.textContent = '🔁 ' + st.i + '/3';
      speakPhrase({ text: text, rate: 1, clip: null }, function (result) {
        if (st.cancelled) return;
        if (result !== 'done') {
          btn.classList.remove('is-playing'); btn.textContent = t('pLoop'); loopState = null;
          notifyNoVoice(); return;
        }
        if (st.i >= 3) {
          btn.classList.remove('is-playing'); btn.textContent = t('pLoop'); loopState = null; return;
        }
        window.setTimeout(step, 320);
      });
    }
    step();
  }

  /* ── shared action row ── */
  function parityActsHTML(ko, key) {
    var on = bmHas(key);
    return '<div class="actions parity-acts">' +
      '<button class="act act-primary" type="button" data-speak="' + esc(ko) + '" data-rate="1" aria-label="' + esc(t('listen') + ': ' + ko) + '">' + esc(t('pListen')) + '</button>' +
      '<button class="act act-soft" type="button" data-speak="' + esc(ko) + '" data-rate="0.8" aria-label="' + esc(t('actSlow') + ': ' + ko) + '">' + esc(t('pSlow')) + '</button>' +
      '<button class="act act-ink parity-loop" type="button" data-loop-speak="' + esc(ko) + '" aria-label="' + esc(t('pLoopAria') + ': ' + ko) + '">' + esc(t('pLoop')) + '</button>' +
      '<button class="act parity-bm' + (on ? ' is-on' : '') + '" type="button" data-bm="' + esc(key) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(t('pBmAria')) + '">' + esc(on ? t('pBmOn') : t('pBmAdd')) + '</button>' +
      srsBtnHTML(key) +
    '</div>';
  }
  function parityProNoteHTML(reason, tKey, sKey) {
    return '<button class="tone-pro-btn" type="button" data-pro-open="' + esc(reason) + '">' +
      '<span class="tpb-ico" aria-hidden="true">👑</span>' +
      '<span class="tpb-txt"><b>' + esc(t(tKey)) + '</b><small>' + esc(t(sKey)) + '</small></span>' +
      '<span class="lock-arrow" aria-hidden="true">›</span>' +
    '</button>';
  }
  function parityNum(it) { return '#' + String(it.id || '').split('-')[1]; }

  /* ── 💼 Business ── */
  function bizFiltered() { return bizList().filter(function (it) { return bizFilter === 'all' || it.cat === bizFilter; }); }
  function bizPillsHTML() {
    var list = bizList();
    var html = '<button class="pill' + (bizFilter === 'all' ? ' is-active' : '') + '" type="button" data-biz-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    BIZ_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (bizFilter === cid ? ' is-active' : '') + '" type="button" data-biz-cat="' + cid + '">' + esc(bizCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function bizCardHTML(it) {
    var unlocked = bizUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(parityNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(bizCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    if (!unlocked) {
      return '<article class="card parity-card biz-card is-locked" data-biz-id="' + esc(it.id) + '" data-pro-open="business" role="button" tabindex="0" aria-label="' + esc(it.ko + ' — ' + t('bizLockAria')) + '">' +
        top +
        '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
        '<p class="parity-rom phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(it.rom) + '</p>' +
        '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
        '<button class="lock-row" type="button" data-pro-open="business"><span>' + esc(t('bizLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card biz-card" data-biz-id="' + esc(it.id) + '">' +
      top +
      '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
      '<p class="parity-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>' +
      '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
      '<div class="tip-box parity-tip"><span class="tip-tag">' + esc(t('bizTipTag')) + '</span><p lang="en" translate="no">' + esc(it.tip) + '</p></div>' +
      parityActsHTML(it.ko, 'biz:' + it.id) +
    '</article>';
  }
  function renderBizPills() { if (!bizReady) return; var host = $('#bizPills'); if (host) host.innerHTML = bizPillsHTML(); }
  function renderBusiness() {
    if (!bizReady) return;
    var items = bizFiltered();
    var list = $('#bizList'); if (!list) return;
    renderBizPills();
    var cnt = $('#bizCount'); if (cnt) cnt.textContent = parityCount('bizCountTpl', items.length);
    var hint = $('#bizMetaHint'); if (hint) hint.textContent = isPro() ? t('bizMetaPro') : t('bizMetaHint');
    var dn = $('#bizDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#bizProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('business', 'bizProNoteT', 'bizProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.business).map(bizCardHTML).join('');
    var em = $('#bizEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('business', items.length);
  }

  /* ── 😂 Humor & Hidden Meaning ── */
  function humFiltered() { return humList().filter(function (it) { return humFilter === 'all' || it.cat === humFilter; }); }
  function humPillsHTML() {
    var list = humList();
    var html = '<button class="pill' + (humFilter === 'all' ? ' is-active' : '') + '" type="button" data-hum-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    HUM_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (humFilter === cid ? ' is-active' : '') + '" type="button" data-hum-cat="' + cid + '">' + esc(humCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function humCardHTML(it) {
    var unlocked = humUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(parityNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(humCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    var head = '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
      '<p class="parity-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>';
    var surface = '<div class="hm-box hm-surface"><span class="hm-tag">' + esc(t('humSurfaceTag')) + '</span><p lang="en" translate="no">' + esc(it.literal) + '</p></div>';
    if (!unlocked) {
      return '<article class="card parity-card hum-card is-locked" data-hum-id="' + esc(it.id) + '" data-pro-open="humor" role="button" tabindex="0" aria-label="' + esc(it.ko + ' — ' + t('humLockAria')) + '">' +
        top + head + surface +
        '<div class="hm-box hm-real is-blurred" aria-hidden="true"><span class="hm-tag">' + esc(t('humRealTag')) + '</span><p lang="en" translate="no">' + esc(it.en) + '</p></div>' +
        '<button class="lock-row" type="button" data-pro-open="humor"><span>' + esc(t('humLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card hum-card" data-hum-id="' + esc(it.id) + '">' +
      top + head +
      surface +
      '<div class="hm-box hm-real"><span class="hm-tag">' + esc(t('humRealTag')) + '</span><p lang="en" translate="no">' + esc(it.en) + '</p></div>' +
      '<div class="hm-box hm-nunchi"><span class="hm-tag">' + esc(t('humNunchiTag')) + '</span><p lang="en" translate="no">' + esc(it.nunchi) + '</p></div>' +
      parityActsHTML(it.ko, 'hum:' + it.id) +
    '</article>';
  }
  function renderHumPills() { if (!humReady) return; var host = $('#humPills'); if (host) host.innerHTML = humPillsHTML(); }
  function renderHumor() {
    if (!humReady) return;
    var items = humFiltered();
    var list = $('#humList'); if (!list) return;
    renderHumPills();
    var cnt = $('#humCount'); if (cnt) cnt.textContent = parityCount('humCountTpl', items.length);
    var hint = $('#humMetaHint'); if (hint) hint.textContent = isPro() ? t('humMetaPro') : t('humMetaHint');
    var dn = $('#humDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#humProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('humor', 'humProNoteT', 'humProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.humor).map(humCardHTML).join('');
    var em = $('#humEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('humor', items.length);
  }

  /* ── 🔄 Literal vs Natural ── */
  function litFiltered() { return litList().filter(function (it) { return litFilter === 'all' || it.cat === litFilter; }); }
  function litPillsHTML() {
    var list = litList();
    var html = '<button class="pill' + (litFilter === 'all' ? ' is-active' : '') + '" type="button" data-lit-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    LIT_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (litFilter === cid ? ' is-active' : '') + '" type="button" data-lit-cat="' + cid + '">' + esc(litCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function litCardHTML(it) {
    var unlocked = litUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(parityNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(litCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    var wrong = '<div class="lit-row lit-wrong"><span class="lit-tag">' + esc(t('litWrongTag')) + '</span>' +
      '<p class="lit-ko hangul notranslate" lang="ko" translate="no">' + esc(it.wrong) + '</p>' +
      '<p class="lit-rom phonetic notranslate" translate="no">' + esc(it.wrongRom) + '</p></div>';
    if (!unlocked) {
      return '<article class="card parity-card lit-card is-locked" data-lit-id="' + esc(it.id) + '" data-pro-open="literal" role="button" tabindex="0" aria-label="' + esc(it.wrong + ' — ' + t('litLockAria')) + '">' +
        top + wrong +
        '<div class="lit-row lit-right is-blurred" aria-hidden="true"><span class="lit-tag">' + esc(t('litRightTag')) + '</span>' +
          '<p class="lit-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</p>' +
          '<p class="lit-en" lang="en" translate="no">' + esc(it.en) + '</p></div>' +
        '<button class="lock-row" type="button" data-pro-open="literal"><span>' + esc(t('litLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card lit-card" data-lit-id="' + esc(it.id) + '">' +
      top + wrong +
      '<div class="lit-arrow" aria-hidden="true">↓</div>' +
      '<div class="lit-row lit-right"><span class="lit-tag">' + esc(t('litRightTag')) + '</span>' +
        '<p class="lit-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</p>' +
        '<p class="lit-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>' +
        '<p class="lit-en" lang="en" translate="no">' + esc(it.en) + '</p></div>' +
      '<div class="tip-box parity-tip"><span class="tip-tag">' + esc(t('litWhyTag')) + '</span><p lang="en" translate="no">' + esc(it.why) + '</p></div>' +
      parityActsHTML(it.ko, 'lit:' + it.id) +
    '</article>';
  }
  function renderLitPills() { if (!litReady) return; var host = $('#litPills'); if (host) host.innerHTML = litPillsHTML(); }
  function renderLiteral() {
    if (!litReady) return;
    var items = litFiltered();
    var list = $('#litList'); if (!list) return;
    renderLitPills();
    var cnt = $('#litCount'); if (cnt) cnt.textContent = parityCount('litCountTpl', items.length);
    var hint = $('#litMetaHint'); if (hint) hint.textContent = isPro() ? t('litMetaPro') : t('litMetaHint');
    var dn = $('#litDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#litProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('literal', 'litProNoteT', 'litProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.literal).map(litCardHTML).join('');
    var em = $('#litEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('literal', items.length);
  }

  /* ───────── 💘 Love & Rizz 200 (PG-rated · 5 categories × 40 · 2026-12-28) ─────────
     Data: data-love-200.js (window.MALPOP_KR_LOVE) — lazy-loaded the first time the 💘 Love tab opens.
     cute 40 · crush 40 · flirting 40 · confess 40 · couple 40 — 100% original, PG, unique lines.
     SAMPLE: first 4 lines of every category (20) · the other 180 unlock with MalPop Pro.
     Each card: 🔊 1.0x · 🐢 0.8x · 🔁 3× Loop · 🔖 Bookmark · ＋ Review (SRS 1·3·7·14 · key 'love:<id>')
     + 💡 When to say it tip. No MP3 — TTS only (Web Speech ko-KR). Also indexed in 🔍 Global Search
     (9,130 → 9,330; Global Search now 10,330 with Vocab 3,000) and queued in 🎧 Hands-Free Radio. */
  var LV = null;
  var loveReady = false, loveLoading = false, loveWaiters = [];
  var LOVE_CATS = ['cute', 'crush', 'flirting', 'confess', 'couple'];
  var LOVE_ICONS = { cute: '🥰', crush: '💓', flirting: '😉', confess: '💌', couple: '💑' };
  var loveFilter = 'all';
  shownCount.love = PARITY_PAGE;

  function loveList() { return (LV && LV.items) ? LV.items : []; }
  function loveUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function loveCatLabel(cid) { return (LOVE_ICONS[cid] || '💘') + ' ' + t('loveCat_' + cid); }
  function loveNum(it) { return '#' + String(parseInt(String(it.id || '').replace(/\D+/g, ''), 10) || 0).padStart(3, '0'); }

  function initLoveData() { if (loveReady || !LV) return; loveReady = true; }
  function ensureLove(cb) {
    if (loveReady) { if (cb) cb(); return; }
    if (cb) loveWaiters.push(cb);
    if (loveLoading) return;
    loveLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-love-200.js';
    sc.async = true;
    sc.onload = function () {
      loveLoading = false;
      LV = window.MALPOP_KR_LOVE;
      initLoveData();
      var ws = loveWaiters; loveWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[love]', e); } });
      document.dispatchEvent(new Event('malpop:love-ready'));
    };
    sc.onerror = function () { loveLoading = false; console.error('MalPop Korean: data-love-200.js failed to load'); };
    document.head.appendChild(sc);
  }

  function loveFiltered() { return loveList().filter(function (it) { return loveFilter === 'all' || it.cat === loveFilter; }); }
  function lovePillsHTML() {
    var list = loveList();
    var html = '<button class="pill' + (loveFilter === 'all' ? ' is-active' : '') + '" type="button" data-love-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    LOVE_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (loveFilter === cid ? ' is-active' : '') + '" type="button" data-love-cat="' + cid + '">' + esc(loveCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function loveCardHTML(it) {
    var unlocked = loveUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(loveNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(loveCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    if (!unlocked) {
      return '<article class="card parity-card love-card is-locked" data-love-id="' + esc(it.id) + '" data-pro-open="love" role="button" tabindex="0" aria-label="' + esc(it.ko + ' — ' + t('loveLockAria')) + '">' +
        top +
        '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
        '<p class="parity-rom phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(it.rom) + '</p>' +
        '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
        '<button class="lock-row" type="button" data-pro-open="love"><span>' + esc(t('loveLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card love-card" data-love-id="' + esc(it.id) + '">' +
      top +
      '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
      '<p class="parity-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>' +
      '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
      '<div class="tip-box parity-tip"><span class="tip-tag">' + esc(t('loveTipTag')) + '</span><p lang="en" translate="no">' + esc(it.tip) + '</p></div>' +
      parityActsHTML(it.ko, 'love:' + it.id) +
    '</article>';
  }
  function renderLovePills() { if (!loveReady) return; var host = $('#lovePills'); if (host) host.innerHTML = lovePillsHTML(); }
  function renderLove() {
    if (!loveReady) return;
    var items = loveFiltered();
    var list = $('#loveList'); if (!list) return;
    renderLovePills();
    var cnt = $('#loveCount'); if (cnt) cnt.textContent = parityCount('loveCountTpl', items.length);
    var hint = $('#loveMetaHint'); if (hint) hint.textContent = isPro() ? t('loveMetaPro') : t('loveMetaHint');
    var dn = $('#loveDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#loveProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('love', 'loveProNoteT', 'loveProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.love).map(loveCardHTML).join('');
    var em = $('#loveEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('love', items.length);
  }


  /* ───────── 🔗 Glue Words 100 (connectors · adverbs · particles · fillers · casual↔polite pairs · 2026-12-28) ─────────
     Data: data-connectors-100.js (window.MALPOP_KR_CONNECTORS) — lazy-loaded the first time the 🔗 Glue Words tab opens.
     5 categories × 20 = 100 (15 SAMPLE / 85 PRO). Every card: one-line plain meaning + one real example +
     🔊 1.0x · 🐢 0.8x · 🔁 3× Loop · 🔖 Bookmark · ＋ Review (SRS 1·3·7·14 · key 'conn:<id>'). TTS only (no MP3).
     Indexed in 🔍 Global Search (→ 16,000 after Vocab/Patterns/Survival +3,000) and queued in 🎧 Hands-Free Radio. */
  var CN = null;
  var connReady = false, connLoading = false, connWaiters = [];
  var CONN_CATS = ['connector', 'adverb', 'particle', 'filler', 'pair'];
  var CONN_ICONS = { connector: '🔗', adverb: '✨', particle: '🏷️', filler: '🗣️', pair: '⚖️' };
  var connFilter = 'all';
  shownCount.connectors = PARITY_PAGE;

  function connList() { return (CN && CN.items) ? CN.items : []; }
  function connUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function connCatLabel(cid) { return (CONN_ICONS[cid] || '🔗') + ' ' + t('connCat_' + cid); }
  function connNum(it) { return '#' + String(parseInt(String(it.id || '').replace(/\D+/g, ''), 10) || 0).padStart(3, '0'); }
  /* main spoken text: pairs speak the polite form, every other word speaks itself */
  function connSay(it) { return (it && it.cat === 'pair' && it.polite) ? it.polite : (it ? it.ko : ''); }

  function initConnData() { if (connReady || !CN) return; connReady = true; }
  function ensureConnectors(cb) {
    if (connReady) { if (cb) cb(); return; }
    if (cb) connWaiters.push(cb);
    if (connLoading) return;
    connLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-connectors-100.js';
    sc.async = true;
    sc.onload = function () {
      connLoading = false;
      CN = window.MALPOP_KR_CONNECTORS;
      initConnData();
      var ws = connWaiters; connWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[connectors]', e); } });
      document.dispatchEvent(new Event('malpop:connectors-ready'));
    };
    sc.onerror = function () { connLoading = false; console.error('MalPop Korean: data-connectors-100.js failed to load'); };
    document.head.appendChild(sc);
  }

  function connFiltered() { return connList().filter(function (it) { return connFilter === 'all' || it.cat === connFilter; }); }
  function connPillsHTML() {
    var list = connList();
    var html = '<button class="pill' + (connFilter === 'all' ? ' is-active' : '') + '" type="button" data-conn-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    CONN_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (connFilter === cid ? ' is-active' : '') + '" type="button" data-conn-cat="' + cid + '">' + esc(connCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function connGuideHTML() {
    var html = '<span class="conn-guide-title">' + esc(t('connGuideTitle')) + '</span><ul class="conn-guide-list">';
    CONN_CATS.forEach(function (cid) {
      html += '<li><b>' + esc(connCatLabel(cid)) + '</b><span>' + esc(t('connGuide_' + cid)) + '</span></li>';
    });
    return html + '</ul>';
  }
  function connExHTML(it) {
    var ex = it.ex || {};
    return '<div class="hm-box conn-ex"><span class="hm-tag">' + esc(t('connExTag')) + '</span>' +
      '<p class="conn-ex-ko hangul notranslate" lang="ko" translate="no">' + esc(ex.ko || '') + '</p>' +
      '<p class="conn-ex-rom phonetic notranslate" translate="no">' + esc(ex.rom || '') + '</p>' +
      '<p class="conn-ex-en" lang="en" translate="no">' + esc(ex.en || '') + '</p></div>';
  }
  function connPairHTML(it, unlocked) {
    function row(cls, tag, ko, rom) {
      return '<div class="conn-pair-row ' + cls + '"><span class="conn-pair-tag">' + esc(t(tag)) + '</span>' +
        '<b class="conn-pair-ko hangul notranslate" lang="ko" translate="no">' + esc(ko) + '</b>' +
        '<span class="conn-pair-rom phonetic notranslate" translate="no">' + esc(rom) + '</span>' +
        (unlocked ? '<button class="conn-say" type="button" data-speak="' + esc(ko) + '" data-rate="1" aria-label="' + esc(t('listen') + ': ' + ko) + '">🔊</button>' : '') +
      '</div>';
    }
    return '<div class="conn-pair">' +
      row('is-casual', 'connCasualTag', it.ko, it.rom) +
      '<div class="conn-pair-arrow" aria-hidden="true">↔</div>' +
      row('is-polite', 'connPoliteTag', it.polite, it.politeRom) +
    '</div>';
  }
  function connCardHTML(it) {
    var unlocked = connUnlocked(it);
    var say = connSay(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(connNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(connCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    var head = it.cat === 'pair'
      ? connPairHTML(it, unlocked) + '<p class="parity-en conn-en" lang="en" translate="no">' + esc(it.en) + '</p>'
      : '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
        '<p class="parity-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>' +
        '<p class="parity-en conn-en" lang="en" translate="no">' + esc(it.en) + '</p>';
    var easy = '<div class="hm-box conn-easy' + (unlocked ? '' : ' is-blurred') + '"' + (unlocked ? '' : ' aria-hidden="true"') + '>' +
      '<span class="hm-tag">' + esc(t('connEasyTag')) + '</span><p lang="en" translate="no">' + esc(it.easy) + '</p></div>';
    if (!unlocked) {
      return '<article class="card parity-card conn-card is-locked" data-conn-id="' + esc(it.id) + '" data-pro-open="connectors" role="button" tabindex="0" aria-label="' + esc(say + ' — ' + t('connLockAria')) + '">' +
        top + head + easy +
        '<button class="lock-row" type="button" data-pro-open="connectors"><span>' + esc(t('connLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card conn-card" data-conn-id="' + esc(it.id) + '">' +
      top + head + easy + connExHTML(it) +
      parityActsHTML(say, 'conn:' + it.id) +
    '</article>';
  }
  function renderConnPills() { if (!connReady) return; var host = $('#connPills'); if (host) host.innerHTML = connPillsHTML(); }
  function renderConnectors() {
    if (!connReady) return;
    var items = connFiltered();
    var list = $('#connList'); if (!list) return;
    renderConnPills();
    var gd = $('#connGuide'); if (gd) gd.innerHTML = connGuideHTML();
    var cnt = $('#connCount'); if (cnt) cnt.textContent = parityCount('connCountTpl', items.length);
    var hint = $('#connMetaHint'); if (hint) hint.textContent = isPro() ? t('connMetaPro') : t('connMetaHint');
    var dn = $('#connDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#connProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('connectors', 'connProNoteT', 'connProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.connectors).map(connCardHTML).join('');
    var em = $('#connEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('connectors', items.length);
  }


  /* ───────── 🎯 Real-Life Korean 570 (6 categories × 95 · 2026-12-29) ─────────
     Data: data-real-life-570.js (window.MALPOP_KR_REALLIFE) — lazy-loaded the first time the 🎯 Real-Life tab opens.
     home 95 · bank 95 · order 95 · call 95 · repair 95 · neighbor 95 — 100% original lines, unique across every tab.
     SAMPLE: first 5 lines of every category (30) · the other 540 unlock with MalPop Pro.
     Each card: 🔊 1.0x · 🐢 0.8x · 🔁 3× Loop · 🔖 Bookmark · ＋ Review (SRS 1·3·7·14 · key 'rl:<id>')
     + 💡 When to say it tip. No MP3 — TTS only (Web Speech ko-KR). Indexed in 🔍 Global Search
     (16,000 total) and queued in 🎧 Hands-Free Radio. */
  var RL = null;
  var rlReady = false, rlLoading = false, rlWaiters = [];
  var RL_CATS = ['home', 'bank', 'order', 'call', 'repair', 'neighbor'];
  var RL_ICONS = { home: '🏠', bank: '🏦', order: '📦', call: '📞', repair: '🛠️', neighbor: '🤝' };
  var rlFilter = 'all';
  shownCount.reallife = PARITY_PAGE;

  function rlList() { return (RL && RL.items) ? RL.items : []; }
  function rlUnlocked(it) { return !!(it && (it.tier === 'sample' || isPro())); }
  function rlCatLabel(cid) { return (RL_ICONS[cid] || '🎯') + ' ' + t('rlCat_' + cid); }
  function rlNum(it) { return '#' + String(parseInt(String(it.id || '').replace(/\D+/g, ''), 10) || 0).padStart(3, '0'); }

  function initRlData() { if (rlReady || !RL) return; rlReady = true; }
  function ensureRealLife(cb) {
    if (rlReady) { if (cb) cb(); return; }
    if (cb) rlWaiters.push(cb);
    if (rlLoading) return;
    rlLoading = true;
    var sc = document.createElement('script');
    sc.src = 'data-real-life-570.js';
    sc.async = true;
    sc.onload = function () {
      rlLoading = false;
      RL = window.MALPOP_KR_REALLIFE;
      initRlData();
      var ws = rlWaiters; rlWaiters = [];
      ws.forEach(function (fn) { try { fn(); } catch (e) { console.warn('[reallife]', e); } });
      document.dispatchEvent(new Event('malpop:reallife-ready'));
    };
    sc.onerror = function () { rlLoading = false; console.error('MalPop Korean: data-real-life-570.js failed to load'); };
    document.head.appendChild(sc);
  }

  function rlFiltered() { return rlList().filter(function (it) { return rlFilter === 'all' || it.cat === rlFilter; }); }
  function rlPillsHTML() {
    var list = rlList();
    var html = '<button class="pill' + (rlFilter === 'all' ? ' is-active' : '') + '" type="button" data-rl-cat="all">' + esc(t('all')) + ' · ' + list.length + '</button>';
    RL_CATS.forEach(function (cid) {
      var n = 0; for (var i = 0; i < list.length; i++) if (list[i].cat === cid) n++;
      html += '<button class="pill' + (rlFilter === cid ? ' is-active' : '') + '" type="button" data-rl-cat="' + cid + '">' + esc(rlCatLabel(cid)) + ' · ' + n + '</button>';
    });
    return html;
  }
  function rlGuideHTML() {
    var html = '<span class="rl-guide-title">' + esc(t('rlGuideTitle')) + '</span><ul class="rl-guide-list">';
    RL_CATS.forEach(function (cid) {
      html += '<li><b>' + esc(rlCatLabel(cid)) + '</b><span>' + esc(t('rlGuide_' + cid)) + '</span></li>';
    });
    return html + '</ul>';
  }
  function rlCardHTML(it) {
    var unlocked = rlUnlocked(it);
    var top = '<div class="card-top">' +
      '<span class="chip pat-num">' + esc(rlNum(it)) + '</span>' +
      '<span class="chip sit-chip">' + esc(rlCatLabel(it.cat)) + '</span>' +
      (unlocked ? (it.tier === 'sample' && !isPro() ? '<span class="pc-sample parity-sample">' + esc(t('pSample')) + '</span>' : '') : '<span class="pro-badge">👑 PRO</span>') +
    '</div>';
    if (!unlocked) {
      return '<article class="card parity-card rl-card is-locked" data-rl-id="' + esc(it.id) + '" data-pro-open="reallife" role="button" tabindex="0" aria-label="' + esc(it.ko + ' — ' + t('rlLockAria')) + '">' +
        top +
        '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
        '<p class="parity-rom phonetic locked-phon notranslate" translate="no" aria-hidden="true">' + esc(it.rom) + '</p>' +
        '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
        '<button class="lock-row" type="button" data-pro-open="reallife"><span>' + esc(t('rlLockAria')) + '</span><span class="lock-arrow" aria-hidden="true">›</span></button>' +
      '</article>';
    }
    return '<article class="card parity-card rl-card" data-rl-id="' + esc(it.id) + '">' +
      top +
      '<h3 class="parity-ko hangul notranslate" lang="ko" translate="no">' + esc(it.ko) + '</h3>' +
      '<p class="parity-rom phonetic notranslate" translate="no">' + esc(it.rom) + '</p>' +
      '<p class="parity-en" lang="en" translate="no">' + esc(it.en) + '</p>' +
      '<div class="tip-box parity-tip"><span class="tip-tag">' + esc(t('rlTipTag')) + '</span><p lang="en" translate="no">' + esc(it.tip) + '</p></div>' +
      parityActsHTML(it.ko, 'rl:' + it.id) +
    '</article>';
  }
  function renderRlPills() { if (!rlReady) return; var host = $('#rlPills'); if (host) host.innerHTML = rlPillsHTML(); }
  function renderRealLife() {
    if (!rlReady) return;
    var items = rlFiltered();
    var list = $('#rlList'); if (!list) return;
    renderRlPills();
    var gd = $('#rlGuide'); if (gd) gd.innerHTML = rlGuideHTML();
    var cnt = $('#rlCount'); if (cnt) cnt.textContent = parityCount('rlCountTpl', items.length);
    var hint = $('#rlMetaHint'); if (hint) hint.textContent = isPro() ? t('rlMetaPro') : t('rlMetaHint');
    var dn = $('#rlDataNote'); if (dn) dn.hidden = (lang === 'en');
    var pn = $('#rlProNote');
    if (pn) { if (isPro()) { pn.hidden = true; pn.innerHTML = ''; } else { pn.hidden = false; pn.innerHTML = parityProNoteHTML('reallife', 'rlProNoteT', 'rlProNoteS'); } }
    list.innerHTML = items.slice(0, shownCount.reallife).map(rlCardHTML).join('');
    var em = $('#rlEmpty'); if (em) em.hidden = items.length > 0;
    updateMore('reallife', items.length);
  }

  /* ───────── 📱 9:16 Travel Emergency Wallpaper (client-side HTML5 canvas · 1080 × 1920 PNG) ─────────
     Survival tab, right under the 🆘 tel: bar. Draws Korea's official emergency numbers (112 · 119 · 1339 · 1330),
     the chosen allergy / diet phrases (Korean big + English small), an optional hotel address line
     ("이 주소로 가 주세요") and the MalPop watermark. The top 28% stays empty for the lock-screen clock.
     Nothing leaves the device: toBlob → download (malpop-korea-emergency-wallpaper.png) or navigator.share. */
  var WG_FONT = "'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic','NanumGothic',sans-serif";
  var WG_PHRASES = {
    peanut: { ko: '땅콩 빼주세요', en: 'No peanuts' },
    pork: { ko: '돼지고기 빼주세요', en: 'No pork' },
    seafood: { ko: '해산물 빼주세요', en: 'No seafood' },
    mild: { ko: '안 맵게 해주세요', en: 'Not spicy, please' },
    veg: { ko: '고기·생선 빼주세요', en: 'No meat or fish (vegetarian)' }
  };
  var WG_OPTS = ['peanut', 'pork', 'seafood', 'mild', 'veg'];
  var WG_NUMBERS = [
    { num: '112', ko: '경찰', en: 'Police' },
    { num: '119', ko: '소방·구급', en: 'Fire / Ambulance' },
    { num: '1339', ko: '감염·의료 상담', en: 'Medical advice' },
    { num: '1330', ko: '관광통역 24h', en: 'Travel hotline' }
  ];
  var WG_FILE = 'malpop-korea-emergency-wallpaper.png';
  var wgCanvas = null, wgPreview = null, wgBlob = null, wgImg = null, wgTriedLogo = false, wgReady = false;

  function wgRound(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function wgOptsSelected() {
    var out = [];
    WG_OPTS.forEach(function (id) {
      var cb = document.querySelector('#wgOpts input[data-wg-opt="' + id + '"]');
      if (cb && cb.checked) out.push(id);
    });
    return out;
  }
  function wgAddrText() {
    var inp = $('#wgAddr');
    return inp ? String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 64) : '';
  }
  function wgWrapLines(c, text, maxW) {
    var words = String(text || '').split(' ');
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var trial = cur ? (cur + ' ' + words[i]) : words[i];
      if (c.measureText(trial).width <= maxW || !cur) { cur = trial; }
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines.slice(0, 2);
  }
  function wgDraw() {
    if (!wgCanvas) { wgCanvas = document.createElement('canvas'); wgCanvas.width = 1080; wgCanvas.height = 1920; }
    wgPreview = wgPreview || $('#wgPreview');
    var W = 1080, H = 1920, c = wgCanvas.getContext('2d');
    var cx = W / 2;
    /* cream canvas — nothing drawn in the top 28% (clock zone) */
    c.fillStyle = '#FBF5EA'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FFF3E4'; c.fillRect(0, Math.round(H * 0.28) - 6, W, 6);
    c.fillStyle = '#FF5E1A'; c.fillRect(0, Math.round(H * 0.28), W, 8);

    var y = Math.round(H * 0.28) + 76;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#FF5E1A'; c.font = '800 38px ' + WG_FONT;
    c.fillText('KOREA EMERGENCY', cx, y);
    c.fillStyle = '#1F2A44'; c.font = '900 82px ' + WG_FONT;
    c.fillText('한국 긴급전화', cx, y + 96);
    c.fillStyle = '#6B7488'; c.font = '600 32px ' + WG_FONT;
    c.fillText('Emergency numbers · 24h', cx, y + 148);

    /* 2 × 2 number cards */
    var gx = 60, gy = y + 196, gap = 26, cw = (W - gx * 2 - gap) / 2, ch = 186;
    WG_NUMBERS.forEach(function (n, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = gx + col * (cw + gap), yy = gy + row * (ch + gap);
      wgRound(c, x, yy, cw, ch, 30);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = '#F0E1C8'; c.lineWidth = 3; c.stroke();
      c.textAlign = 'left';
      c.fillStyle = '#FF5E1A'; c.font = '900 78px ' + WG_FONT;
      c.fillText(n.num, x + 32, yy + 88);
      c.fillStyle = '#1F2A44'; c.font = '800 36px ' + WG_FONT;
      c.fillText(n.ko, x + 32, yy + 134);
      c.fillStyle = '#6B7488'; c.font = '600 25px ' + WG_FONT;
      c.fillText(n.en, x + 32, yy + 168);
    });

    /* phrase + address zone */
    var pzTop = gy + 2 * ch + gap + 44;
    var addr = wgAddrText();
    var addrH = addr ? 150 : 0;
    var pzBottom = (addr ? (1752 - addrH - 26) : 1756);
    var sel = wgOptsSelected();
    if (sel.length) {
      var rowH = Math.min(112, Math.floor((pzBottom - pzTop) / sel.length));
      var koSize = Math.max(40, Math.min(62, Math.round(rowH * 0.56)));
      var enSize = Math.max(20, Math.min(29, Math.round(rowH * 0.26)));
      for (var i = 0; i < sel.length; i++) {
        var ph = WG_PHRASES[sel[i]];
        var ry = pzTop + i * rowH;
        c.textAlign = 'left';
        c.fillStyle = '#FF5E1A'; c.beginPath();
        c.arc(76, ry + rowH * 0.42, 9, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1F2A44'; c.font = '800 ' + koSize + 'px ' + WG_FONT;
        c.fillText(ph.ko, 106, ry + rowH * 0.5);
        c.fillStyle = '#6B7488'; c.font = '600 ' + enSize + 'px ' + WG_FONT;
        c.fillText(ph.en, 106, ry + rowH * 0.84);
      }
    }
    if (addr) {
      var ax = 60, ay = 1752 - addrH, aw = W - 120;
      wgRound(c, ax, ay, aw, addrH, 28);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = '#FFD2B8'; c.lineWidth = 3; c.stroke();
      c.textAlign = 'left';
      c.fillStyle = '#FF5E1A'; c.font = '800 40px ' + WG_FONT;
      c.fillText('이 주소로 가 주세요', ax + 32, ay + 56);
      c.fillStyle = '#1F2A44'; c.font = '700 30px ' + WG_FONT;
      var lines = wgWrapLines(c, addr, aw - 64);
      for (var li = 0; li < lines.length; li++) c.fillText(lines[li], ax + 32, ay + 102 + li * 36);
    }

    /* watermark: 3D mini-Taegeukgi Malpopi logo + domain + share line */
    var wy = 1806;
    c.fillStyle = '#F0E1C8'; c.fillRect(60, wy - 46, W - 120, 2);
    if (wgImg) { try { c.drawImage(wgImg, 60, wy, 78, 78); } catch (e) {} }
    c.textAlign = 'left';
    c.fillStyle = '#FF5E1A'; c.font = '900 36px ' + WG_FONT;
    c.fillText('korean.malpop.com', wgImg ? 156 : 60, wy + 30);
    c.fillStyle = '#6B7488'; c.font = '600 24px ' + WG_FONT;
    c.fillText('Share with your travel buddy · korean.malpop.com', wgImg ? 156 : 60, wy + 66);

    if (wgPreview) {
      var pc = wgPreview.getContext('2d');
      pc.clearRect(0, 0, wgPreview.width, wgPreview.height);
      pc.drawImage(wgCanvas, 0, 0, wgPreview.width, wgPreview.height);
    }
    wgBlob = null;
    try {
      wgCanvas.toBlob(function (b) { wgBlob = b; }, 'image/png');
    } catch (e) { wgBlob = null; }
  }
  function wgEnsureLogo() {
    if (wgImg || wgTriedLogo) return;
    wgTriedLogo = true;
    var im = new Image();
    im.onload = function () { wgImg = im; wgDraw(); };
    im.onerror = function () { wgImg = null; };
    im.src = 'assets/malpop-3d-handflag-korean-256.webp';
  }
  function wgStatus(msg) {
    var el = $('#wgStatus');
    if (el) el.textContent = msg || '';
  }
  function wgFileName() { return WG_FILE; }
  function wgTriggerDownload(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = WG_FILE; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    window.setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 3000);
  }
  function wgDownload(silent) {
    if (!wgReady) initWallpaper();
    wgDraw();
    if (wgBlob) { wgTriggerDownload(wgBlob); if (!silent) wgStatus(t('wgSaved')); return true; }
    try {
      wgCanvas.toBlob(function (b) {
        if (!b) { wgStatus(t('wgFail')); return; }
        wgBlob = b; wgTriggerDownload(b); if (!silent) wgStatus(t('wgSaved'));
      }, 'image/png');
    } catch (e) { wgStatus(t('wgFail')); }
    return true;
  }
  function wgShare() {
    if (!wgReady) initWallpaper();
    wgDraw();
    var fallback = function () { wgDownload(true); wgStatus(t('wgShareFallback')); };
    function send(blob) {
      if (!blob) { wgStatus(t('wgFail')); return; }
      var file = null;
      try { file = new File([blob], WG_FILE, { type: 'image/png' }); } catch (e) { file = null; }
      if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        try {
          var p = navigator.share({ files: [file], title: t('wgShareTitle'), text: t('wgShareText') });
          if (p && p.then) p.then(function () { wgStatus(t('wgShared')); }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            fallback();
          });
          return true;
        } catch (e) { fallback(); return false; }
      }
      fallback(); return false;
    }
    if (wgBlob) return send(wgBlob);
    try {
      wgCanvas.toBlob(function (b) { wgBlob = b; send(b); }, 'image/png');
      return true;
    } catch (e) { wgStatus(t('wgFail')); return false; }
  }
  function initWallpaper() {
    var cv = $('#wgPreview');
    if (!cv) return;
    wgPreview = cv;
    wgReady = true;
    wgEnsureLogo();
    wgDraw();
  }

  /* ───────── 🔍 Global Instant Search — top-bar 🔍 Search + overlay across every tab ─────────
     Tapping the top-bar 🔍 Search opens a sheet that searches EVERY tab at once by Hangul,
     romanization (roman / easy phonetic / kana / zh phonetics) or the current + English meaning.
     A normalized index is lazily built on first open (and rebuilt whenever a lazy dataset such as
     Vocab 3,000 · Patterns 3,000 · Tone 100 · Places · K-Food · K-Pop Mini-Album finishes loading),
     so startup stays untouched. Results are ranked by match quality and capped at SEARCH_MAX. */
  var SEARCH_MAX = 40;
  var searchIndex = null;
  var searchIndexLang = null;
  var searchOpen = false;
  var searchTimer = null;
  var searchResults = [];
  var searchTotal = 0;
  var SEARCH_BADGES = {
    dialects: ['🗣️', 'seTabDialects'], survival: ['🆘', 'seTabSurvival'], patterns: ['🧩', 'seTabPatterns'],
    vocab: ['📚', 'seTabVocab'], slang: ['😎', 'seTabSlang'], cinema: ['🎬', 'seTabCinema'],
    noir: ['🕶️', 'seTabNoir'], kpop: ['🎤', 'seTabKpop'], album: ['🎧', 'seTabAlbum'],
    tone: ['🎭', 'seTabTone'], places: ['🗺️', 'seTabPlaces'], kfood: ['🍜', 'seTabKfood'],
    business: ['💼', 'seTabBusiness'], humor: ['😂', 'seTabHumor'], literal: ['🔄', 'seTabLiteral'],
    love: ['💘', 'seTabLove'],
    connectors: ['🔗', 'seTabConnectors'],
    reallife: ['🎯', 'seTabRealLife']
  };
  var SEARCH_TAB_KEYS = {
    dialects: 'seTabDialects', survival: 'seTabSurvival', patterns: 'seTabPatterns', vocab: 'seTabVocab',
    slang: 'seTabSlang', cinema: 'seTabCinema', kpop: 'seTabKpop', tone: 'seTabTone',
    places: 'seTabPlaces', kfood: 'seTabKfood',
    business: 'seTabBusiness', humor: 'seTabHumor', literal: 'seTabLiteral', love: 'seTabLove',
    connectors: 'seTabConnectors', reallife: 'seTabRealLife'
  };

  /* Lowercase, strip Latin diacritics, turn punctuation into spaces — Hangul stays composed. */
  function normSearch(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.replace(/[\u00C0-\u024F\u1E00-\u1EFF]/g, function (ch) {
      try { return ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { return ch; }
    });
    return s.replace(/[’'`"“”‘.,!?¿¡。、，！？:;()\[\]{}<>_/\\~·•…—–|+*=]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function searchAllDataReady() {
    return patReady && vocReady && kpaReady && toneReady && placesReady && kfoodReady && bizReady && humReady && litReady && loveReady && connReady && rlReady;
  }
  function searchDataArrived() {
    if (!searchIndex) return;
    searchIndex = null;
    if (searchOpen) renderSearchResults();
  }
  function ensureSearchData() {
    try { ensurePatterns(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureVocab(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureKpopAlbum(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureTone(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensurePlaces(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureKfood(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureBusiness(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureHumor(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureLiteral(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureLove(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureConnectors(searchDataArrived); } catch (e) { console.warn('[search]', e); }
    try { ensureRealLife(searchDataArrived); } catch (e) { console.warn('[search]', e); }
  }

  function buildSearchIndex() {
    var out = [];
    var seq = 0;
    function add(e) {
      if (!e.clip) {
        var sampleClip = sampleClipFor(e.speak || e.ko);
        if (sampleClip) e.clip = sampleClip;
      }
      e.nKo = normSearch(e.ko);
      e.nRom = normSearch(e.rom || '');
      e.nMean = normSearch((e.mean || '') + ' ' + (e.meanEn || ''));
      e.nExtra = normSearch(e.extra || '');
      e.hay = e.nKo + ' ' + e.nRom + ' ' + e.nMean + ' ' + e.nExtra;
      e.order = seq++;
      out.push(e);
    }

    /* ── Dialects (1,000 expressions across 5 regions) ── */
    D.regions.forEach(function (r) {
      var rExtra = [r.name_en || '', r.short_en || '', r.name_ja || '', r.name_zh || '', L(r, 'name_'), L(r, 'short_')].join(' ');
      r.items.forEach(function (it) {
        var sit = sitById[it.sit];
        add({
          kind: 'dialects', tab: 'dialects', badge: 'dialects', id: it.id,
          ko: it.ko, phon: dPhon(it),
          rom: [it.roman, it.easy_phonetic, it.kana, it.zh_phon].join(' '),
          mean: dMeaning(it), meanEn: it.en,
          sub: r.flag + ' ' + rPill(r) + (sit ? ' · ' + sit.icon + ' ' + sitShort(sit) : ''),
          speak: it.ko, clip: clipForItem(it),
          extra: rExtra + ' ' + (it.standard || '') + (sit ? ' ' + (sit.label_en || '') + ' ' + sitLabel(sit) : '')
        });
      });
    });

    /* ── Survival (800 phrases across 16 categories) ── */
    S.items.forEach(function (it) {
      var cat = catById[it.category];
      add({
        kind: 'survival', tab: 'survival', badge: 'survival', id: it.id,
        ko: it.hangul, phon: sPhon(it),
        rom: [it.easy_phonetic, it.kana, it.zh_phon].join(' '),
        mean: sMeaning(it), meanEn: it.meaning_en,
        sub: (cat ? cat.icon + ' ' + catName(cat) : '') + (it.polite_level ? ' · ' + (it.polite_level === 'polite' ? t('politeLabel') : t('casualLabel')) : ''),
        speak: it.hangul, clip: null,
        extra: cat ? [(cat.name_en || ''), (cat.tagline_en || ''), catName(cat)].join(' ') : ''
      });
    });

    /* ── Core Patterns (3,000 — lazy data-patterns.js + data-patterns-ext2k.js) ── */
    if (P && P.items) {
      P.items.forEach(function (it) {
        var pc = patCatById[it.category];
        var ex0 = it.examples && it.examples[0];
        add({
          kind: 'patterns', tab: 'patterns', badge: 'patterns', id: it.id,
          ko: it.pattern, phon: patPhon(it),
          rom: [it.easy, it.kana, it.zh_phon].join(' '),
          mean: patMeaning(it), meanEn: it.meaning_en,
          sub: pc ? pc.icon + ' ' + patCatName(pc) : '',
          speak: it.pattern, clip: null,
          extra: [(pc ? pc.name_en || '' : ''), ex0 ? (ex0.ko || '') + ' ' + (ex0.meaning_en || '') : ''].join(' ')
        });
      });
    }

    /* ── Essential Vocab (3,000 — lazy data-vocab.js, 15 topics) ── */
    if (V && V.items) {
      V.items.forEach(function (it) {
        var tp = vocCatById[it.cat];
        add({
          kind: 'vocab', tab: 'vocab', badge: 'vocab', id: it.id,
          ko: it.ko, phon: vocPhon(it),
          rom: [it.easy, it.kana, it.zh_phon].join(' '),
          mean: vocMeaning(it), meanEn: it.meaning_en,
          sub: tp ? tp.icon + ' ' + vocCatName(tp) : '',
          speak: it.ko, clip: null,
          extra: [(tp ? tp.name_en || '' : ''), it.ex_ko || '', it.ex_en || ''].join(' ')
        });
      });
    }

    /* ── Slang (500) · K-Cinema (630 incl. K-Noir 30) · K-Pop Fan (100) ── */
    function addPack(list, kind, badgeFn) {
      (list || []).forEach(function (it) {
        add({
          kind: kind, tab: kind, badge: badgeFn ? badgeFn(it) : kind, id: it.id,
          ko: it.ko, phon: packPhon(it),
          rom: [it.easy, it.kana, it.zhPhon].join(' '),
          mean: packMeaning(it), meanEn: it.meaning && it.meaning.en,
          sub: (it.emoji ? it.emoji + ' ' : '') + packTag(it),
          speak: it.ko,
          clip: packHasAudio(it, kind) ? (PACK_AUDIO_BASE + it.clip) : null,
          extra: [(it.tag && it.tag.en) || '', (it.tone && it.tone.en) || ''].join(' ')
        });
      });
    }
    addPack(CAT_SLANG, 'slang', null);
    addPack(CAT_CINEMA, 'cinema', function (it) { return it.cat === 'noir' ? 'noir' : 'cinema'; });
    addPack(CAT_KPOP, 'kpop', null);

    /* ── K-Pop Mini-Album (100 songs — titles, key phrases & lyrics · lazy data-kpop-album-100.js) ── */
    if (KPA && KPA.tracks) {
      KPA.tracks.forEach(function (tr, i) {
        var no = String(tr.track_no || (i + 1));
        var kp = (tr.key_phrases || []).map(function (k) { return (k.ko || '') + ' ' + (k.rom || '') + ' ' + (k.en || ''); }).join(' ');
        add({
          kind: 'album', tab: 'kpop', badge: 'album', id: tr.id,
          ko: tr.title_ko || tr.title_en || '', phon: tr.title_en || '',
          rom: '',
          mean: tr.theme_en || tr.title_en || '', meanEn: tr.title_en || '',
          sub: 'Vol. ' + (tr.vol || 1) + ' · #' + (no.length < 2 ? '0' + no : no) + (tr.genre ? ' · ' + tr.genre : ''),
          speak: tr.title_ko || tr.title_en || '',
          clip: tr.filename ? (KPA_BASE + tr.filename) : null,
          extra: [tr.title_en || '', tr.theme_ko || '', tr.theme_en || '', kp, tr.lyrics_ko || '', tr.lyrics_rom || '', tr.lyrics_en || ''].join(' ')
        });
      });
    }

    /* ── Nunchi · Tone Slider (100 sets × 3 temperatures — lazy data-tone-100.js) ── */
    if (TS && TS.sets) {
      var TONE_LVS = [['casual', 'toneLvCasual'], ['polite', 'toneLvPolite'], ['formal', 'toneLvFormal']];
      TS.sets.forEach(function (st) {
        TONE_LVS.forEach(function (lv) {
          var f = st[lv[0]];
          if (!f || !f.ko) return;
          add({
            kind: 'tone', tab: 'tone', badge: 'tone', id: st.id + '-' + lv[0],
            ko: f.ko, phon: f.rom || '',
            rom: f.rom || '',
            mean: f.en || '', meanEn: f.en || '',
            sub: t(lv[1]) + ' · ' + (st.situation_en || ''),
            speak: f.ko, clip: null,
            extra: [st.situation_ko || '', st.situation_en || '', t('toneCat_' + st.category) || ''].join(' ')
          });
        });
      });
    }

    /* ── Korea Top 30 Places (lazy data-places-20.js) ── */
    if (PL && PL.places) {
      PL.places.forEach(function (p) {
        add({
          kind: 'places', tab: 'places', badge: 'places', id: p.id,
          ko: p.name_ko, phon: '',
          rom: '',
          mean: p.name_en || '', meanEn: p.name_en || '',
          sub: '📍 ' + (t('placesRegion_' + p.region) || p.region || ''),
          speak: p.name_ko, clip: null,
          extra: [p.name_en || '', p.tagline_en || '', p.transit_ko || '', p.transit_rom || '', p.transit_en || '', p.region || ''].join(' ')
        });
      });
    }

    /* ── K-Food 30 (lazy data-kfood-20.js) ── */
    if (KF && KF.items) {
      KF.items.forEach(function (d) {
        add({
          kind: 'kfood', tab: 'kfood', badge: 'kfood', id: 'kf-' + String(parseInt(d.id, 10) || 0).padStart(2, '0'),
          ko: d.name_ko, phon: '',
          rom: d.order_rom || '',
          mean: d.name_en || '', meanEn: d.name_en || '',
          sub: kfoodCatLabel(d.category),
          speak: d.name_ko, clip: null,
          extra: [d.name_en || '', d.tagline_en || '', d.order_ko || '', d.order_rom || '', d.order_en || '', d.local_tip_en || '', d.allergy_en || ''].join(' ')
        });
      });
    }

    /* ── 💼 Business Korean 140 (lazy data-business-140.js) ── */
    if (BZ && BZ.items) {
      BZ.items.forEach(function (it) {
        add({
          kind: 'business', tab: 'business', badge: 'business', id: it.id,
          ko: it.ko, phon: it.rom || '',
          rom: it.rom || '',
          mean: it.en || '', meanEn: it.en || '',
          sub: '💼 ' + (t('bizCat_' + it.cat) || ''),
          speak: it.ko, clip: null,
          extra: [it.en || '', it.tip || '', t('bizCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    /* ── 😂 Humor & Hidden Meaning 300 (lazy data-humor-300.js) ── */
    if (HM && HM.items) {
      HM.items.forEach(function (it) {
        add({
          kind: 'humor', tab: 'humor', badge: 'humor', id: it.id,
          ko: it.ko, phon: it.rom || '',
          rom: it.rom || '',
          mean: it.en || '', meanEn: it.en || '',
          sub: '😂 ' + (t('humCat_' + it.cat) || ''),
          speak: it.ko, clip: null,
          extra: [it.literal || '', it.en || '', it.nunchi || '', t('humCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    /* ── 🔄 Literal vs Natural 200 (lazy data-literal-200.js) ── */
    if (LT && LT.items) {
      LT.items.forEach(function (it) {
        add({
          kind: 'literal', tab: 'literal', badge: 'literal', id: it.id,
          ko: it.ko, phon: it.rom || '',
          rom: it.rom || '',
          mean: it.en || '', meanEn: it.en || '',
          sub: '🔄 ' + (t('litCat_' + it.cat) || ''),
          speak: it.ko, clip: null,
          extra: [it.wrong || '', it.wrongRom || '', it.en || '', it.why || '', t('litCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    /* ── 💘 Love & Rizz 200 (lazy data-love-200.js) ── */
    if (LV && LV.items) {
      LV.items.forEach(function (it) {
        add({
          kind: 'love', tab: 'love', badge: 'love', id: it.id,
          ko: it.ko, phon: it.rom || '',
          rom: it.rom || '',
          mean: it.en || '', meanEn: it.en || '',
          sub: '💘 ' + (t('loveCat_' + it.cat) || ''),
          speak: it.ko, clip: null,
          extra: [it.en || '', it.tip || '', t('loveCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    /* ── 🔗 Glue Words 100 (lazy data-connectors-100.js) ── */
    if (CN && CN.items) {
      CN.items.forEach(function (it) {
        var csay = connSay(it);
        add({
          kind: 'connectors', tab: 'connectors', badge: 'connectors', id: it.id,
          ko: it.cat === 'pair' ? (it.ko + ' ↔ ' + it.polite) : it.ko,
          phon: it.cat === 'pair' ? (it.rom + ' / ' + it.politeRom) : (it.rom || ''),
          rom: it.cat === 'pair' ? (it.rom + ' ' + it.politeRom) : (it.rom || ''),
          mean: it.en || '', meanEn: it.en || '',
          sub: '🔗 ' + (t('connCat_' + it.cat) || ''),
          speak: csay, clip: null,
          extra: [it.en || '', it.easy || '', (it.ex && it.ex.ko) || '', (it.ex && it.ex.en) || '', it.polite || '', it.politeRom || '', t('connCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    /* ── 🎯 Real-Life Korean 570 (lazy data-real-life-570.js) ── */
    if (RL && RL.items) {
      RL.items.forEach(function (it) {
        add({
          kind: 'reallife', tab: 'reallife', badge: 'reallife', id: it.id,
          ko: it.ko, phon: it.rom || '',
          rom: it.rom || '',
          mean: it.en || '', meanEn: it.en || '',
          sub: '🎯 ' + (t('rlCat_' + it.cat) || ''),
          speak: it.ko, clip: null,
          extra: [it.en || '', it.tip || '', t('rlCat_' + it.cat) || ''].join(' ')
        });
      });
    }

    return out;
  }

  function searchFieldScore(text, q, wEq, wPre, wIn) {
    if (!text || !q) return 0;
    var i = text.indexOf(q);
    if (i < 0) return 0;
    if (text === q) return wEq;
    if (i === 0 || text.charAt(i - 1) === ' ') return wPre;
    return wIn;
  }

  function runSearchQuery(raw) {
    var q = normSearch(raw);
    if (!q || !searchIndex || !searchIndex.length) return { total: 0, list: [] };
    var toks = q.split(' ').filter(Boolean);
    var hits = [];
    for (var i = 0; i < searchIndex.length; i++) {
      var e = searchIndex[i];
      var sc = 0, ok = true;
      for (var k = 0; k < toks.length; k++) {
        var tk = toks[k];
        if (e.hay.indexOf(tk) < 0) { ok = false; break; }
        sc += searchFieldScore(e.nKo, tk, 120, 70, 34) +
              searchFieldScore(e.nRom, tk, 60, 36, 16) +
              searchFieldScore(e.nMean, tk, 56, 32, 14) +
              (e.nExtra.indexOf(tk) >= 0 ? 4 : 0);
      }
      if (!ok) continue;
      if (toks.length > 1) {
        sc += searchFieldScore(e.nKo, q, 150, 90, 0) + searchFieldScore(e.nMean, q, 70, 44, 0);
      }
      hits.push({ e: e, s: sc });
    }
    hits.sort(function (a, b) { return b.s - a.s || a.e.order - b.e.order; });
    return { total: hits.length, list: hits.slice(0, SEARCH_MAX).map(function (h) { return h.e; }) };
  }

  function searchBadgeLabel(b) {
    var d = SEARCH_BADGES[b] || SEARCH_BADGES.vocab;
    return d[0] + ' ' + t(d[1]);
  }
  function searchTabLabel(tab) { return t(SEARCH_TAB_KEYS[tab] || 'searchBtn'); }

  function searchRowHTML(e) {
    var nKo = normSearch(e.ko);
    var phon = e.phon && normSearch(e.phon) !== nKo ? '<span class="srch-phon notranslate" translate="no">' + esc(e.phon) + '</span>' : '';
    var mean = e.mean && normSearch(e.mean) !== nKo ? '<span class="srch-mean">' + esc(e.mean) + '</span>' : '';
    var play = e.speak
      ? '<button class="srch-play" type="button" data-speak="' + esc(e.speak) + '"' + (e.clip ? ' data-clip="' + esc(e.clip) + '"' : '') + ' data-rate="1" aria-label="' + esc(t('listen') + ': ' + e.speak) + '">🔊</button>'
      : '<span class="srch-play srch-play-off" aria-hidden="true"></span>';
    var openLbl = tFn('searchOpenIn', searchTabLabel(e.tab));
    return '<div class="srch-item" role="listitem">' + play +
      '<button class="srch-main" type="button" data-srch-go="' + esc(e.tab) + '" aria-label="' + esc(openLbl + ': ' + e.ko) + '">' +
        '<span class="srch-top"><span class="srch-badge srch-b-' + esc(e.badge) + '">' + esc(searchBadgeLabel(e.badge)) + '</span>' +
        (e.sub ? '<span class="srch-sub">' + esc(e.sub) + '</span>' : '') + '</span>' +
        '<span class="srch-ko notranslate" lang="ko" translate="no">' + esc(e.ko) + '</span>' +
        phon + mean +
      '</button></div>';
  }

  function renderSearchResults() {
    var inp = $('#searchInput');
    var box = $('#searchResults');
    if (!inp || !box) return;
    var q = inp.value || '';
    var clr = $('#searchClear');
    if (clr) clr.hidden = !q;
    var promptEl = $('#searchPrompt');
    var emptyEl = $('#searchEmpty');
    var metaEl = $('#searchMeta');
    if (!searchIndex || searchIndexLang !== lang) {
      searchIndex = buildSearchIndex();
      searchIndexLang = lang;
    }
    var nq = normSearch(q);
    if (!nq) {
      searchResults = []; searchTotal = 0;
      box.innerHTML = '';
      box.hidden = true;
      if (promptEl) promptEl.hidden = false;
      if (emptyEl) emptyEl.hidden = true;
      if (metaEl) metaEl.textContent = searchAllDataReady() ? tFn('searchIndexInfo', searchIndex.length) : t('searchLoading');
      return;
    }
    if (promptEl) promptEl.hidden = true;
    var res = runSearchQuery(q);
    searchResults = res.list; searchTotal = res.total;
    box.hidden = res.total === 0;
    box.innerHTML = res.list.map(searchRowHTML).join('');
    if (emptyEl) emptyEl.hidden = res.total > 0;
    if (metaEl) {
      if (!res.total) metaEl.textContent = '';
      else if (res.total > res.list.length) metaEl.textContent = tFn('searchTop', res.list.length, res.total);
      else metaEl.textContent = tFn('searchCount', res.total);
    }
  }

  function onSearchInput() {
    var inp = $('#searchInput');
    var clr = $('#searchClear');
    if (inp && clr) clr.hidden = !inp.value;
    if (searchTimer) window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(function () { searchTimer = null; renderSearchResults(); }, 150);
  }

  function applySearchI18n() {
    var btn = $('#globalSearchBtn');
    if (btn) btn.setAttribute('aria-label', t('searchBtnAria'));
    var inp = $('#searchInput');
    if (inp) { inp.setAttribute('placeholder', t('searchPh')); inp.setAttribute('aria-label', t('searchPh')); }
    var clr = $('#searchClear');
    if (clr) clr.setAttribute('aria-label', t('searchClear'));
    var cls = $('#searchClose');
    if (cls) cls.setAttribute('aria-label', t('searchClose'));
  }

  function openSearch() {
    var m = $('#searchModal');
    if (!m || !m.hidden) return;
    if (!$('#repeatModal').hidden) closeModal('repeatModal');
    if (!$('#proModal').hidden) closeModal('proModal');
    stopAudio();
    searchOpen = true;
    m.hidden = false;
    document.body.classList.add('modal-open');
    ensureSearchData();
    applySearchI18n();
    renderSearchResults();
    var inp = $('#searchInput');
    if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) { try { inp.focus(); } catch (e2) {} } }
  }

  function searchJump(tab) {
    closeModal('searchModal');
    if (tab) setTab(tab);
  }

  /* ═════════════ 🔥 Daily 3-Min Quest + Flame Calendar · 🔁 Review Notebook (SRS 1·3·7·14) · 🌡️ Tone Lab Quiz — 100% original MalPop UI (2026-12-28) ═════════════
     · Quest: localStorage malpop_kr_quest_v2 {date, listen, save, quiz, done[], streak, best, calendar:{YYYY-MM-DD:1|2}, freezes, freezeWeek}
       Missions: listen 3× · bookmark/review 1 · finish 1 quiz. Missing ONE day is bridged automatically by the weekly
       "flame freeze" (1 per week, refilled every Monday); otherwise the streak simply starts again — no punishment, no energy.
     · Review Notebook: localStorage malpop_kr_srs_v1 {items:{id:{box,due,wrong,right,seen,ko,rom,meaning,src}}, day:{date,count}}
       Spacing 1 → 3 → 7 → 14 days. Correct → next stage; wrong → back to 1 day. Free 10 reviews a day, unlimited with Pro.
     · Tone Lab Quiz: 🌡️ active quiz built from the existing 100 Tone sets (data-tone-100.js, lazy-loaded via ensureTone).
       5 questions a day → 3 choices (temperature or sentence) → wrong answer explains why (localized tone note + vibe note),
       1.0x / 0.8x listen, 3-temperature comparison, ⭐ save this set, and the missed sentence lands in the Review Notebook.
       Pro unlocks unlimited rounds across all 100 situations. */
  var LS_QUEST = 'malpop_kr_quest_v2';
  var LS_SRS = 'malpop_kr_srs_v1';
  var LS_TQ = 'malpop_kr_tonequiz_v1';
  var SRS_DAYS = [1, 3, 7, 14];
  var SRS_FREE_PER_DAY = 10;
  var TQ_DAILY = 5;
  var questState = null;
  var srsState = null;
  var srsSession = null;
  var tqState = null;

  /* ── date helpers (local calendar days, YYYY-MM-DD) ── */
  function ymdShift(s, n) {
    var p = String(s).split('-');
    var d = new Date(+p[0], (+p[1]) - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return todayStr(d);
  }
  function weekStartStr(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); /* Monday = 0 */
    return todayStr(x);
  }

  /* ───────── 🔥 Daily 3-Min Quest + Flame Calendar ───────── */
  function readQuest() {
    var q = null;
    try { q = JSON.parse(store.get(LS_QUEST) || 'null'); } catch (e) { q = null; }
    if (!q || typeof q !== 'object') q = {};
    q.date = typeof q.date === 'string' ? q.date : todayStr();
    q.listen = Math.max(0, Number(q.listen) || 0);
    q.save = Number(q.save) ? 1 : 0;
    q.quiz = Number(q.quiz) ? 1 : 0;
    q.calendar = (q.calendar && typeof q.calendar === 'object') ? q.calendar : {};
    q.freezes = (q.freezes === 0) ? 0 : 1;
    q.freezeWeek = typeof q.freezeWeek === 'string' ? q.freezeWeek : '';
    q.streak = Math.max(0, Number(q.streak) || 0);
    q.best = Math.max(0, Number(q.best) || 0);
    return q;
  }
  function questDoneList(q) {
    var a = [];
    if (q.listen >= 3) a.push('listen');
    if (q.save >= 1) a.push('save');
    if (q.quiz >= 1) a.push('quiz');
    return a;
  }
  function questCalcStreak(cal, today) {
    var count = 0, cur = today, guard = 0;
    if (cal[today] !== 1) cur = ymdShift(today, -1); /* today not finished yet → count the chain ending yesterday */
    while (guard++ < 400) {
      var v = cal[cur];
      if (v === 1) count += 1;
      else if (v === 2) { /* frozen day — bridges the chain without adding a day */ }
      else break;
      cur = ymdShift(cur, -1);
    }
    return count;
  }
  function questSettle(q) {
    var now = new Date(), today = todayStr(now), wk = weekStartStr(now);
    if (q.freezeWeek !== wk) { q.freezes = 1; q.freezeWeek = wk; } /* weekly automatic refill (every Monday) */
    if (q.date !== today) { q.date = today; q.listen = 0; q.save = 0; q.quiz = 0; }
    /* one missed day (yesterday) is protected automatically when a freeze is available and a streak is alive */
    var yest = ymdShift(today, -1);
    if (q.calendar[today] !== 1 && q.calendar[yest] !== 1 && q.calendar[yest] !== 2) {
      var before = q.calendar[ymdShift(today, -2)];
      if ((before === 1 || before === 2) && q.freezes > 0) { q.calendar[yest] = 2; q.freezes = 0; }
    }
    q.streak = questCalcStreak(q.calendar, today);
    q.best = Math.max(q.best || 0, q.streak);
    return q;
  }
  function questLoad() { questState = questSettle(readQuest()); return questState; }
  function questPersist() { store.set(LS_QUEST, JSON.stringify(questState)); }
  function questStep(kind) {
    if (kind !== 'listen' && kind !== 'save' && kind !== 'quiz') return;
    var q = questLoad();
    var changed = false;
    if (kind === 'listen') { if (q.listen < 3) { q.listen += 1; changed = true; } }
    else if (kind === 'save') { if (q.save < 1) { q.save = 1; changed = true; } }
    else if (kind === 'quiz') { if (q.quiz < 1) { q.quiz = 1; changed = true; } }
    if (!changed) return;
    var today = todayStr();
    var justDone = false;
    if (questDoneList(q).length >= 3 && q.calendar[today] !== 1) {
      q.calendar[today] = 1;
      q.streak = questCalcStreak(q.calendar, today);
      q.best = Math.max(q.best || 0, q.streak);
      justDone = true;
    } else if (q.calendar[today] !== 1) {
      q.streak = questCalcStreak(q.calendar, today);
    }
    questState = q;
    questPersist();
    renderQuest();
    updateStreakBadge();
    if (justDone) { showToast(t('questDoneMsg')); launchConfetti(); }
  }
  function questStepHTML(ico, label, num, ok, goTab) {
    return '<button class="quest-step' + (ok ? ' is-done' : '') + '" type="button" data-quest-go="' + esc(goTab) + '" aria-pressed="' + (ok ? 'true' : 'false') + '">' +
      '<span class="qs-ico" aria-hidden="true">' + (ok ? '✅' : ico) + '</span>' +
      '<span class="qs-txt">' + esc(label) + '</span>' +
      '<span class="qs-num">' + esc(num) + '</span>' +
    '</button>';
  }
  function renderQuest() {
    var box = $('#questBar');
    if (!box) return;
    var q = questLoad();
    questPersist();
    box.setAttribute('aria-label', t('questAria'));
    var done = questDoneList(q).length;
    var complete = done >= 3;
    var pct = Math.round((done / 3) * 100);
    var today = todayStr();
    var streakTxt = q.streak > 0 ? fmt(t('questStreak'), { n: q.streak }) : t('questStreakZero');
    var dueN = srsDueList().length;
    var dueTxt = dueN > 0 ? fmt(t('questSrsDue'), { n: dueN }) : t('questNoDue');
    var week = t('questDays').split(',');
    var daysHTML = '';
    /* 7-day flame calendar: the last 7 days ending today (today is the rightmost cell) */
    for (var i = 6; i >= 0; i--) {
      var ds = ymdShift(today, -i);
      var pds = ds.split('-');
      var dow = (new Date(+pds[0], (+pds[1]) - 1, +pds[2]).getDay() + 6) % 7;
      var v = q.calendar[ds];
      var isToday = ds === today;
      var future = false;
      var cls = 'quest-day' + (isToday ? ' is-today' : '') + (v === 1 ? ' is-done' : '') + (v === 2 ? ' is-frozen' : '');
      var ico = v === 1 ? '🔥' : v === 2 ? '🧊' : isToday ? '✨' : '·';
      daysHTML += '<div class="' + cls + '" data-date="' + ds + '">' +
        '<span class="qd-w">' + esc(week[dow] || '') + '</span>' +
        '<span class="qd-n">' + esc(String(Number(ds.slice(8)))) + '</span>' +
        '<span class="qd-ico" aria-hidden="true">' + ico + '</span>' +
      '</div>';
    }
    box.classList.toggle('is-complete', complete);
    box.innerHTML =
      '<div class="quest-top">' +
        '<span class="quest-title">' + esc(t('questTitle')) + '</span>' +
        '<span class="quest-badges">' +
          '<span class="quest-streak" id="questStreak">' + esc(streakTxt) + '</span>' +
          '<span class="quest-freeze" id="questFreeze" title="' + esc(t('questFreezeTitle')) + '" aria-label="' + esc(t('questFreezeTitle')) + '">🧊 ' + q.freezes + '</span>' +
          '<span class="quest-prog' + (complete ? ' is-done' : '') + '" id="questProgress">' + esc(fmt(t('questProgress'), { n: done })) + '</span>' +
        '</span>' +
      '</div>' +
      '<div class="quest-bar" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="' + done + '" aria-label="' + esc(t('questTitle')) + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="quest-steps">' +
        questStepHTML('🔊', t('questListen'), Math.min(q.listen, 3) + '/3', q.listen >= 3, 'dialects') +
        questStepHTML('🔖', t('questSave'), q.save >= 1 ? '1/1' : '0/1', q.save >= 1, 'vocab') +
        questStepHTML('🎮', t('questQuiz'), q.quiz >= 1 ? '1/1' : '0/1', q.quiz >= 1, 'quiz') +
      '</div>' +
      '<div class="quest-actions">' +
        '<button class="quest-act quest-act-hf' + (isPro() ? ' is-pro' : '') + '" type="button" data-hf-open="1" aria-label="' + esc(t('hfAria')) + '">' +
          '<span class="qah-main">🎧 ' + esc(t('hfBtn')) + '</span>' +
          '<span class="qah-sub">' + esc(isPro() ? t('hfBtnPro') : t('hfBtnSub')) + '</span>' +
        '</button>' +
        '<button class="quest-act quest-act-tone" type="button" data-open-tonequiz="1">' + esc(t('questToneBtn')) + '</button>' +
        '<button class="quest-act quest-act-srs" type="button" data-open-srs="1">' + esc(t('questSrsBtn')) +
          '<span class="quest-srs-badge' + (dueN ? ' is-on' : '') + '" id="questSrsBadge">' + esc(dueTxt) + '</span></button>' +
      '</div>' +
      '<div class="quest-week" id="questWeek" role="group" aria-label="' + esc(t('questWeekAria')) + '">' + daysHTML + '</div>' +
      (complete ? '<p class="quest-done" id="questDoneMsg">🎉 ' + esc(t('questDoneMsg').replace(/^🎉\s*/, '')) + '</p>' : '');
  }

  /* ───────── 🔁 Review Notebook — spaced repetition (1 · 3 · 7 · 14 days) ───────── */
  function readSrs() {
    var raw = null;
    try { raw = JSON.parse(store.get(LS_SRS) || 'null'); } catch (e) { raw = null; }
    var out = { items: {}, day: { date: todayStr(), count: 0 } };
    if (raw && raw.items && typeof raw.items === 'object') out.items = raw.items;
    if (raw && raw.day && raw.day.date === todayStr()) out.day = { date: raw.day.date, count: Math.max(0, Number(raw.day.count) || 0) };
    return out;
  }
  function srsLoad() { srsState = readSrs(); return srsState; }
  function srsPersist() { store.set(LS_SRS, JSON.stringify(srsState)); }
  function srsHas(id) {
    if (!srsState) srsLoad();
    return !!(srsState.items && srsState.items[id]);
  }
  function srsDueList() {
    if (!srsState) srsLoad();
    var today = todayStr();
    var out = [];
    Object.keys(srsState.items).forEach(function (id) {
      var it = srsState.items[id];
      if (it && it.due && it.due <= today) {
        var o = {};
        for (var k in it) o[k] = it[k];
        o.id = id;
        out.push(o);
      }
    });
    out.sort(function (a, b) {
      if (a.due !== b.due) return a.due < b.due ? -1 : 1;
      return (Number(a.added) || 0) - (Number(b.added) || 0);
    });
    return out;
  }
  function srsSrcLabel(src) {
    var map = { dialects: 'srcDialects', survival: 'srcSurvival', patterns: 'srcPatterns', vocab: 'srcVocab', tone: 'srcTone', slang: 'srcSlang', cinema: 'srcCinema', kpop: 'srcKpop', quiz: 'srcQuiz', hangul: 'srcHangul', business: 'srcBusiness', humor: 'srcHumor', literal: 'srcLiteral', love: 'srcLove', connectors: 'srcConnectors', reallife: 'srcRealLife' };
    return t(map[src] || 'srcQuiz');
  }
  /* resolve a card / example / tone set / pack line into a Review Notebook snapshot */
  function srsSnapshot(key) {
    var p = String(key || '').split(':');
    var kind = p[0];
    if (kind === 'd') {
      var dit = dialectById[p[1]];
      if (!dit) return null;
      return { id: key, ko: dit.ko, rom: dPhon(dit), meaning: dMeaning(dit), src: 'dialects' };
    }
    if (kind === 's') {
      var sit = survById[p[1]];
      if (!sit) return null;
      return { id: key, ko: sit.hangul, rom: sPhon(sit), meaning: sMeaning(sit), src: 'survival' };
    }
    if (kind === 'p') {
      var pit = patById[p[1]];
      var pex = pit && pit.examples ? (pit.examples[Number(p[2]) || 0] || pit.examples[0]) : null;
      if (!pex) return null;
      return { id: key, ko: pex.ko, rom: exPhon(pex), meaning: exMeaning(pex), src: 'patterns' };
    }
    if (kind === 'v') {
      var vit = vocById[p[1]];
      if (!vit) return null;
      return { id: key, ko: vit.ko, rom: vocPhon(vit), meaning: vocMeaning(vit), src: 'vocab' };
    }
    if (kind === 'tone') {
      var tset = toneById[p[1]];
      var lv = p[2];
      if (!tset || (lv !== 'casual' && lv !== 'polite' && lv !== 'formal')) return null;
      var part = tset[lv] || {};
      return { id: key, ko: part.ko || '', rom: part.rom || '', meaning: part.en || '', src: 'tone' };
    }
    if (kind === 'pack') {
      var pk = p[1], pid = p[2];
      var arr = pk === 'slang' ? CAT_SLANG : pk === 'cinema' ? CAT_CINEMA : pk === 'kpop' ? CAT_KPOP : null;
      var pit2 = null;
      if (arr) for (var i = 0; i < arr.length; i++) if (arr[i].id === pid) { pit2 = arr[i]; break; }
      if (!pit2) return null;
      return { id: key, ko: pit2.ko, rom: packPhon(pit2), meaning: packMeaning(pit2), src: pk };
    }
    if (kind === 'biz' || kind === 'hum' || kind === 'lit') {
      var arr2 = kind === 'biz' ? bizList() : kind === 'hum' ? humList() : litList();
      var found = null;
      for (var si = 0; si < arr2.length; si++) if (arr2[si].id === p[1]) { found = arr2[si]; break; }
      if (!found) return null;
      return { id: key, ko: found.ko || '', rom: found.rom || '', meaning: found.en || '',
        src: kind === 'biz' ? 'business' : kind === 'hum' ? 'humor' : 'literal' };
    }
    if (kind === 'love') {
      var larr = loveList();
      var lfound = null;
      for (var li = 0; li < larr.length; li++) if (larr[li].id === p[1]) { lfound = larr[li]; break; }
      if (!lfound) return null;
      return { id: key, ko: lfound.ko || '', rom: lfound.rom || '', meaning: lfound.en || '', src: 'love' };
    }
    if (kind === 'conn') {
      var carr = connList();
      var cfound = null;
      for (var ci = 0; ci < carr.length; ci++) if (carr[ci].id === p[1]) { cfound = carr[ci]; break; }
      if (!cfound) return null;
      return { id: key, ko: connSay(cfound), rom: cfound.cat === 'pair' ? (cfound.politeRom || '') : (cfound.rom || ''), meaning: cfound.en || '', src: 'connectors' };
    }
    if (kind === 'rl') {
      var rarr = rlList();
      var rfound = null;
      for (var ri = 0; ri < rarr.length; ri++) if (rarr[ri].id === p[1]) { rfound = rarr[ri]; break; }
      if (!rfound) return null;
      return { id: key, ko: rfound.ko || '', rom: rfound.rom || '', meaning: rfound.en || '', src: 'reallife' };
    }
    return null;
  }
  function srsDisplay(item) {
    if (!item) return item;
    var fresh = srsSnapshot(item.id);
    if (fresh && fresh.ko) return fresh;
    return item;
  }
  function refreshSrsButtons() {
    $$('[data-srs-add]').forEach(function (b) {
      var on = srsHas(b.getAttribute('data-srs-add'));
      b.classList.toggle('is-added', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var round = b.classList.contains('vc-srs-btn');
      b.textContent = on ? (round ? '✓' : t('srsAdded')) : (round ? '＋' : t('srsAdd'));
    });
  }
  function srsAdd(snap, opts) {
    opts = opts || {};
    if (!snap || !snap.id || !snap.ko) return false;
    var s = srsLoad();
    var today = todayStr();
    var cur = s.items[snap.id];
    if (cur) {
      if (opts.wrong) {
        cur.box = 0;
        cur.due = ymdShift(today, SRS_DAYS[0]);
        cur.wrong = (Number(cur.wrong) || 0) + 1;
        cur.ko = snap.ko; cur.rom = snap.rom || ''; cur.meaning = snap.meaning || ''; cur.src = snap.src || cur.src;
        srsPersist();
        refreshSrsButtons();
        renderQuest();
        if (opts.toast !== false) showToast(opts.toast || t('srsToast'));
        questStep('save');
        return true;
      }
      if (opts.toast !== false) showToast(t('srsAlready'));
      return false;
    }
    s.items[snap.id] = {
      ko: snap.ko, rom: snap.rom || '', meaning: snap.meaning || '', src: snap.src || 'quiz',
      box: 0, due: ymdShift(today, SRS_DAYS[0]),
      wrong: opts.wrong ? 1 : 0, right: 0, seen: 0, added: Date.now()
    };
    srsPersist();
    refreshSrsButtons();
    renderQuest();
    if (opts.toast !== false) showToast(opts.toast || t('srsToast'));
    questStep('save');
    return true;
  }
  function srsAddFromKey(key) {
    var snap = srsSnapshot(key);
    if (!snap) return;
    srsAdd(snap, {});
  }
  function openSrs() {
    if (!$('#repeatModal').hidden) closeModal('repeatModal');
    if (!$('#proModal').hidden) closeModal('proModal');
    if (!$('#toneQuizModal').hidden) closeModal('toneQuizModal');
    stopAudio();
    var s = srsLoad();
    var due = srsDueList();
    var pro = isPro();
    var left = pro ? due.length : Math.max(0, SRS_FREE_PER_DAY - (s.day.count || 0));
    srsSession = {
      queue: due.slice(0, left), idx: 0, revealed: false, rated: null, nextDays: 0,
      reviewed: 0, correct: 0, totalDue: due.length, limited: !pro && due.length > left,
      limitHit: due.length > 0 && left === 0, done: false
    };
    $('#srsModal').hidden = false;
    document.body.classList.add('modal-open');
    renderSrs();
    var c = $('#srsModal .sheet-close');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }
  function srsRate(ok) {
    if (!srsSession || srsSession.rated !== null) return;
    var cur = srsSession.queue[srsSession.idx];
    if (!cur) return;
    var s = srsLoad();
    var it = s.items[cur.id];
    if (!it) return;
    var today = todayStr();
    it.seen = (Number(it.seen) || 0) + 1;
    if (ok) {
      it.right = (Number(it.right) || 0) + 1;
      it.box = Math.min((Number(it.box) || 0) + 1, SRS_DAYS.length - 1);
      it.due = ymdShift(today, SRS_DAYS[it.box]);
    } else {
      it.wrong = (Number(it.wrong) || 0) + 1;
      it.box = 0;
      it.due = ymdShift(today, SRS_DAYS[0]);
    }
    s.day = { date: today, count: (s.day.count || 0) + 1 };
    srsPersist();
    srsSession.rated = ok ? 'good' : 'bad';
    srsSession.nextDays = SRS_DAYS[it.box];
    srsSession.reviewed += 1;
    if (ok) srsSession.correct += 1;
    renderSrs();
    refreshSrsButtons();
    questStep('save');
  }
  function srsNext() {
    if (!srsSession || srsSession.rated === null) return;
    if (srsSession.idx + 1 < srsSession.queue.length) {
      srsSession.idx += 1; srsSession.revealed = false; srsSession.rated = null;
      renderSrs();
      return;
    }
    srsSession.done = true;
    renderSrs();
  }
  function renderSrs() {
    var host = $('#srsStage');
    if (!host || !srsSession) return;
    var ss = srsSession;
    if (ss.queue.length === 0 && !ss.done) {
      if (ss.limitHit) {
        host.innerHTML = '<div class="srs-empty">' +
          '<div class="srs-empty-ico" aria-hidden="true">🧊</div>' +
          '<h3>' + esc(fmt(t('srsDue'), { n: ss.totalDue })) + '</h3>' +
          '<p>' + esc(fmt(t('srsLimit'), { n: SRS_FREE_PER_DAY })) + '</p>' +
          '<button class="btn-primary" type="button" data-pro-open="srs"><span aria-hidden="true">👑</span> MalPop Pro</button>' +
          '<button class="btn-secondary" type="button" data-close="srsModal">' + esc(t('srsClose')) + '</button>' +
        '</div>';
      } else {
        host.innerHTML = '<div class="srs-empty">' +
          '<div class="srs-empty-ico" aria-hidden="true">🔁</div>' +
          '<h3>' + esc(t('srsEmptyTitle')) + '</h3>' +
          '<p>' + esc(t('srsEmptyBody')) + '</p>' +
          '<button class="btn-secondary" type="button" data-close="srsModal">' + esc(t('srsClose')) + '</button>' +
        '</div>';
      }
      return;
    }
    if (ss.done) {
      var extra = ss.totalDue > ss.queue.length && !isPro()
        ? '<p class="srs-limit-note">' + esc(fmt(t('srsLimit'), { n: ss.reviewed })) + '</p>' +
          '<button class="btn-primary" type="button" data-pro-open="srs"><span aria-hidden="true">👑</span> MalPop Pro</button>'
        : '<button class="btn-secondary" type="button" data-srs-reopen="1">' + esc(t('srsMore')) + '</button>';
      host.innerHTML = '<div class="srs-done">' +
        '<div class="srs-done-emoji" aria-hidden="true">🎉</div>' +
        '<h3>' + esc(t('srsDoneTitle')) + '</h3>' +
        '<p>' + esc(fmt(t('srsDoneBody'), { n: ss.reviewed })) + '</p>' +
        '<div class="srs-done-actions">' + extra + '</div>' +
        '<button class="btn-ink" type="button" data-close="srsModal">' + esc(t('srsClose')) + '</button>' +
      '</div>';
      return;
    }
    var cur = ss.queue[ss.idx];
    var d = srsDisplay(cur);
    var ko = esc(d.ko || '');
    var totalNote = fmt(t('srsTotal'), { n: Object.keys(srsState.items).length });
    var top = '<div class="srs-top">' +
        '<span class="srs-prog" id="srsProgress">' + esc(fmt(t('srsProgress'), { i: ss.idx + 1, n: ss.queue.length })) + '</span>' +
        '<span class="srs-total">' + esc(totalNote) + '</span>' +
      '</div>' +
      '<div class="srs-card">' +
        '<div class="srs-card-top">' +
          '<span class="chip srs-src">' + esc(srsSrcLabel(d.src)) + '</span>' +
          '<span class="chip pat-num">' + esc(fmt(t('srsStep'), { b: Math.min((Number(cur.box) || 0) + 1, SRS_DAYS.length), d: SRS_DAYS[Math.min((Number(cur.box) || 0) + 1, SRS_DAYS.length - 1)] })) + '</span>' +
        '</div>' +
        '<h3 class="srs-ko hangul notranslate" lang="ko" translate="no">' + ko + '</h3>' +
        '<div class="srs-listen">' +
          '<button class="act act-primary" type="button" data-speak="' + ko + '" data-rate="1">' + esc(t('actListen')) + '</button>' +
          '<button class="act act-soft" type="button" data-speak="' + ko + '" data-rate="0.75">' + esc(t('actSlow')) + '</button>' +
        '</div>';
    if (!ss.revealed) {
      top += '<p class="srs-hint">' + esc(t('srsFront')) + '</p>' +
        '<button class="btn-primary big" type="button" data-srs-show="1">' + esc(t('srsShow')) + '</button>';
    } else {
      top += '<p class="srs-rom phonetic notranslate" translate="no">' + esc(d.rom || '') + '</p>' +
        '<p class="srs-mean notranslate" translate="no">' + esc(d.meaning || '') + '</p>';
      if (ss.rated === null) {
        top += '<div class="srs-rate">' +
          '<button class="btn-primary" type="button" data-srs-good="1">' + esc(t('srsGood')) + '</button>' +
          '<button class="btn-secondary" type="button" data-srs-bad="1">' + esc(t('srsForgot')) + '</button>' +
        '</div>';
      } else {
        top += '<p class="srs-fb ' + (ss.rated === 'good' ? 'is-good' : 'is-bad') + '" id="srsFb">' +
          esc(ss.rated === 'good' ? fmt(t('srsNext'), { n: ss.nextDays }) : t('srsWrongNote')) + '</p>' +
          '<button class="btn-primary big" type="button" data-srs-next="1">' + esc(t('tqNext')) + '</button>';
      }
    }
    top += '</div>';
    host.innerHTML = top;
  }

  /* ───────── 🌡️ Tone Lab Quiz — active quiz on the 100 Tone sets ───────── */
  function tqHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function tqRng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tqShuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function readTqDay() {
    var d = null;
    try { d = JSON.parse(store.get(LS_TQ) || 'null'); } catch (e) { d = null; }
    if (d && d.date === todayStr()) {
      return { date: d.date, count: Math.max(0, Number(d.count) || 0), correct: Math.max(0, Number(d.correct) || 0), best: Math.max(0, Number(d.best) || 0) };
    }
    return { date: todayStr(), count: 0, correct: 0, best: 0 };
  }
  function writeTqDay(d) { store.set(LS_TQ, JSON.stringify(d)); }
  function tqBuildQueue(practice) {
    var sets = toneSets();
    if (!sets.length) return [];
    var seedStr = todayStr() + (practice ? ':p' + Date.now() + Math.floor(Math.random() * 1e6) : '');
    var rng = tqRng(tqHash(seedStr));
    var idxs = [];
    for (var i = 0; i < sets.length; i++) idxs.push(i);
    idxs = tqShuffle(idxs, rng);
    var out = [];
    for (var k = 0; k < TQ_DAILY; k++) {
      var set = sets[idxs[k % idxs.length]];
      var mode = (k % 2 === 0) ? 'temp' : 'say';
      var target = Math.floor(rng() * 3) % 3;
      var opts = mode === 'say' ? tqShuffle([0, 1, 2], rng) : [0, 1, 2];
      out.push({ set: set, mode: mode, target: target, opts: opts, key: set.id + ':' + target });
    }
    return out;
  }
  function tqOptionLevel(q, i) { return q.mode === 'say' ? q.opts[i] : i; }
  function tqIsCorrect(q, i) { return tqOptionLevel(q, i) === q.target; }
  function tqSnapshot(q) {
    var part = q.set[TONE_LEVELS[q.target]] || {};
    return { id: 'tone:' + q.set.id + ':' + TONE_LEVELS[q.target], ko: part.ko || '', rom: part.rom || '', meaning: part.en || '', src: 'tone' };
  }
  function openToneQuiz() {
    ensureTone(function () { tqStart(false); });
  }
  function tqStart(practice) {
    if (!$('#srsModal').hidden) closeModal('srsModal');
    if (!$('#proModal').hidden) closeModal('proModal');
    if (!$('#repeatModal').hidden) closeModal('repeatModal');
    stopAudio();
    var day = readTqDay();
    var pro = isPro();
    if (!pro && !practice && day.count >= TQ_DAILY) {
      tqState = { gated: true, practice: false, day: day };
    } else {
      var isPractice = !!practice || (pro && day.count >= TQ_DAILY);
      var queue = tqBuildQueue(isPractice);
      var startIdx = (!isPractice && day.count < TQ_DAILY) ? Math.min(day.count, Math.max(0, queue.length - 1)) : 0;
      tqState = {
        gated: false, practice: isPractice, queue: queue, idx: startIdx, picked: -1, answered: false,
        correct: (!isPractice ? day.correct : 0), saved: {}, done: false, day: day
      };
    }
    $('#toneQuizModal').hidden = false;
    document.body.classList.add('modal-open');
    renderTq();
    var c = $('#toneQuizModal .sheet-close');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }
  function tqPick(i) {
    if (!tqState || tqState.gated || tqState.done || tqState.answered) return;
    var q = tqState.queue[tqState.idx];
    if (!q || i < 0 || i > 2) return;
    var ok = tqIsCorrect(q, i);
    tqState.picked = i;
    tqState.answered = true;
    if (ok) tqState.correct += 1;
    if (!tqState.practice) {
      var day = readTqDay();
      day.count += 1;
      if (ok) day.correct += 1;
      writeTqDay(day);
      tqState.day = day;
    }
    if (!ok) srsAdd(tqSnapshot(q), { wrong: true, toast: t('tqWrongAdded') });
    renderTq();
  }
  function tqSaveSet() {
    if (!tqState || tqState.gated || tqState.done) return;
    var q = tqState.queue[tqState.idx];
    if (!q) return;
    srsAdd(tqSnapshot(q), { toast: t('tqSaveToast') });
    tqState.saved[q.key] = true;
    renderTq();
  }
  function tqNext() {
    if (!tqState || tqState.gated || tqState.done || !tqState.answered) return;
    if (tqState.idx + 1 < tqState.queue.length) {
      tqState.idx += 1; tqState.picked = -1; tqState.answered = false;
      renderTq();
      return;
    }
    tqState.done = true;
    if (!tqState.practice) {
      var day = readTqDay();
      day.best = Math.max(day.best, tqState.correct);
      writeTqDay(day);
      tqState.day = day;
    }
    if (tqState.correct >= tqState.queue.length) launchConfetti();
    questStep('quiz');
    renderTq();
  }
  function tqPracticeMore() {
    if (!isPro()) { openPro('tonequiz'); return; }
    tqStart(true);
  }
  function tqLevelBadge(lv) {
    return '<span class="tq-lv lv' + lv + '"><span aria-hidden="true">' + TONE_ICONS[lv] + '</span> ' + esc(toneLvName(lv)) +
      ' · <span class="notranslate" lang="ko" translate="no">' + TONE_KO[lv] + '</span></span>';
  }
  function tqCompareRow(q, lv) {
    var cur = q.set[TONE_LEVELS[lv]] || {};
    var ko = esc(cur.ko || '');
    var on = lv === q.target;
    return '<div class="tq-cmp-row lv' + lv + (on ? ' is-target' : '') + '">' +
      '<div class="tq-cmp-head">' + tqLevelBadge(lv) +
        '<span class="tq-mini-acts">' +
          '<button class="tone-mini-play" type="button" data-speak="' + ko + '" data-rate="1" aria-label="' + esc(t('actListen') + ': ' + ko) + '">▶ 1.0x</button>' +
          '<button class="tone-mini-play" type="button" data-speak="' + ko + '" data-rate="0.8" aria-label="' + esc(t('actSlow') + ': ' + ko) + '">🐢 0.8x</button>' +
        '</span>' +
      '</div>' +
      '<p class="tq-cmp-ko hangul notranslate" lang="ko" translate="no">' + ko + '</p>' +
      '<p class="tq-cmp-rom phonetic notranslate" translate="no">' + esc(cur.rom || '') + '</p>' +
      '<p class="tq-cmp-en notranslate" lang="en" translate="no">' + esc(cur.en || '') + '</p>' +
    '</div>';
  }
  function renderTq() {
    var host = $('#tqStage');
    if (!host || !tqState) return;
    var st = tqState;
    if (st.gated) {
      host.innerHTML = '<div class="tq-gate">' +
        '<div class="tq-done-emoji" aria-hidden="true">🌡️</div>' +
        '<h3>' + esc(t('tqLimitTitle')) + '</h3>' +
        '<p>' + esc(t('tqLimitBody')) + '</p>' +
        '<button class="btn-primary" type="button" data-pro-open="tonequiz"><span aria-hidden="true">👑</span> MalPop Pro</button>' +
        '<button class="btn-secondary" type="button" data-close="toneQuizModal">' + esc(t('tqClose')) + '</button>' +
      '</div>';
      return;
    }
    if (st.done) {
      var total = st.queue.length;
      var pracLabel = t('tqPractice').replace(/\s*[（(]Pro[)）]\s*/, '');
      host.innerHTML = '<div class="tq-done">' +
        '<div class="tq-done-emoji" aria-hidden="true">🎉</div>' +
        '<h3>' + esc(t('tqDoneTitle')) + '</h3>' +
        '<p class="tq-score">' + esc(fmt(t('tqDoneScore'), { s: st.correct, n: total })) + '</p>' +
        '<p class="tq-best">' + esc(fmt(t('tqDoneBest'), { n: st.practice ? st.correct : (st.day.best || st.correct) })) + '</p>' +
        '<div class="tq-done-actions">' +
          '<button class="btn-primary" type="button" data-tq-practice="1">' + esc(pracLabel) + '</button>' +
          '<button class="btn-secondary" type="button" data-close="toneQuizModal">' + esc(t('tqClose')) + '</button>' +
        '</div>' +
      '</div>';
      return;
    }
    var q = st.queue[st.idx];
    if (!q) return;
    var set = q.set;
    var num = '#' + String(parseInt(String(set.id).split('-')[1], 10) || 0).padStart(3, '0');
    var sitKo = esc(set.situation_ko || '');
    var sitEn = esc(set.situation_en || '');
    var html = '<div class="tq-top">' +
        '<span class="tq-prog" id="tqProgress">' + esc(fmt(t('tqProgress'), { i: st.idx + 1, n: st.queue.length })) + '</span>' +
        '<span class="tq-daily">' + esc(st.practice ? '👑 Pro' : fmt(t('tqDaily'), { n: st.day.count })) + '</span>' +
      '</div>' +
      '<div class="tq-sit">' +
        '<div class="tq-chips"><span class="chip pat-num">' + esc(num) + '</span><span class="chip sit-chip">' + esc(toneCatLabel(set.category)) + '</span></div>' +
        '<p class="tq-sit-ko notranslate" lang="ko" translate="no">' + sitKo + '</p>' +
        '<p class="tq-sit-en notranslate" lang="en" translate="no">' + sitEn + '</p>' +
      '</div>';
    var optsHTML = '';
    if (q.mode === 'temp') {
      var sent = set[TONE_LEVELS[q.target]] || {};
      var sentKo = esc(sent.ko || '');
      html += '<div class="tq-q">' +
        '<p class="tq-q-ask">' + esc(t('tqQTemp')) + '</p>' +
        '<p class="tq-q-ko hangul notranslate" lang="ko" translate="no">' + sentKo + '</p>' +
        '<div class="tq-q-listen">' +
          '<button class="act act-primary" type="button" data-speak="' + sentKo + '" data-rate="1">' + esc(t('actListen')) + '</button>' +
          '<button class="act act-soft" type="button" data-speak="' + sentKo + '" data-rate="0.8" aria-label="' + esc(t('actSlow')) + '">🐢 0.8x</button>' +
        '</div>' +
      '</div>';
      for (var i = 0; i < 3; i++) {
        var cls = 'tq-opt lv' + i;
        var mark = '';
        if (st.answered) {
          if (i === q.target) { cls += ' is-correct'; mark = '✓'; }
          else if (i === st.picked) { cls += ' is-wrong'; mark = '✕'; }
          else cls += ' is-dim';
        }
        optsHTML += '<button class="' + cls + '" type="button" data-tq-pick="' + i + '"' + (st.answered ? ' disabled' : '') + '>' +
          '<span class="tq-opt-ico" aria-hidden="true">' + TONE_ICONS[i] + '</span>' +
          '<span class="tq-opt-txt"><b>' + esc(toneLvName(i)) + '</b><small>' + esc(toneLvSub(i)) + '</small></span>' +
          '<span class="tq-opt-mark" aria-hidden="true">' + mark + '</span>' +
        '</button>';
      }
    } else {
      html += '<div class="tq-q">' +
        '<p class="tq-q-ask">' + esc(t('tqQPick')) + '</p>' +
        '<p class="tq-q-target">' + tqLevelBadge(q.target) + '</p>' +
      '</div>';
      for (var j = 0; j < 3; j++) {
        var lv = q.opts[j];
        var part = set[TONE_LEVELS[lv]] || {};
        var ocls = 'tq-opt tq-opt-say lv' + lv;
        var omark = '';
        if (st.answered) {
          if (lv === q.target) { ocls += ' is-correct'; omark = '✓'; }
          else if (j === st.picked) { ocls += ' is-wrong'; omark = '✕'; }
          else ocls += ' is-dim';
        }
        optsHTML += '<button class="' + ocls + '" type="button" data-tq-pick="' + j + '"' + (st.answered ? ' disabled' : '') + '>' +
          '<span class="tq-opt-ko hangul notranslate" lang="ko" translate="no">' + esc(part.ko || '') + '</span>' +
          '<span class="tq-opt-rom phonetic notranslate" translate="no">' + esc(part.rom || '') + '</span>' +
          '<span class="tq-opt-mark" aria-hidden="true">' + omark + '</span>' +
        '</button>';
      }
    }
    html += '<div class="tq-opts" role="group" aria-label="' + esc(t('tqTitle')) + '">' + optsHTML + '</div>';
    if (st.answered) {
      var wasOk = st.picked >= 0 && tqIsCorrect(q, st.picked);
      var targetPart = set[TONE_LEVELS[q.target]] || {};
      var savedOn = !!st.saved[q.key] || srsHas(tqSnapshot(q).id);
      html += '<div class="tq-fb ' + (wasOk ? 'is-good' : 'is-bad') + '" id="tqFb" aria-live="polite">' +
        '<p class="tq-fb-head">' + esc(wasOk ? ('✅ ' + t('tqCorrect')) : ('💡 ' + t('tqWrong'))) + '</p>' +
        (wasOk ? '' : '<p class="tq-fb-answer"><b>' + esc(toneLvName(q.target)) + ' · ' + esc(TONE_KO[q.target]) + '</b> — <span class="hangul notranslate" lang="ko" translate="no">' + esc(targetPart.ko || '') + '</span></p>') +
        '<div class="tq-why">' +
          '<span class="tq-why-tag">' + esc(t('tqWhy')) + '</span>' +
          '<p class="tq-why-line">' + esc(toneLvName(q.target)) + ' (' + esc(TONE_KO[q.target]) + ') — ' + esc(toneLvSub(q.target)) + '</p>' +
          '<p class="tq-why-note notranslate" lang="en" translate="no">' + esc(set.vibe_note_en || '') + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="tq-cmp">' + [0, 1, 2].map(function (lv) { return tqCompareRow(q, lv); }).join('') + '</div>' +
      '<div class="tq-actions">' +
        '<button class="act act-srs tq-save' + (savedOn ? ' is-added' : '') + '" type="button" data-tq-save="1" aria-pressed="' + (savedOn ? 'true' : 'false') + '">' + esc(savedOn ? t('tqSavedSet') : t('tqSaveSet')) + '</button>' +
        '<button class="btn-primary tq-next" type="button" data-tq-next="1">' + esc(st.idx + 1 >= st.queue.length ? t('tqSeeResult') : t('tqNext')) + '</button>' +
      '</div>';
    }
    host.innerHTML = html;
  }

  /* ── "+ Review" button markup reused on cards ── */
  function srsBtnHTML(id, cls) {
    var on = srsHas(id);
    return '<button class="' + (cls || 'act act-srs') + ' srs-add' + (on ? ' is-added' : '') + '" type="button" data-srs-add="' + esc(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(t('srsAddAria')) + '">' + esc(on ? t('srsAdded') : t('srsAdd')) + '</button>';
  }

  /* ═════════════ 🎧 Hands-Free Radio — eyes-free continuous listening (2026-12-28) ═════════════
     Zero running cost: the whole player rides on the existing TTS chain (Web Speech ko-KR / native TTS) — no MP3, no API.
     Entry: the 🎧 Hands-Free button in the 🔥 Daily 3-Min Quest bar (renderQuest → [data-hf-open]).
     Queue: the ACTIVE tab's sentences in its current filter order (Dialects · Survival · Patterns · Compare · Vocab ·
     Slang · Cinema · K-Pop · Tone · Places · K-Food · Business · Humor · Natural · 💘 Love & Rizz); tabs without sentences
     (Hangul · Quiz · Survival Kit) fall back to Dialects. Loops back to the first line after the last one.
     Flow per line: Korean at base speed (1.0x) → 0.8s pause → meaning in the UI language (only when a TTS voice for
     that language exists) → 0.8s pause → Korean slow 0.8x → next line automatically.
     Non-Pro: 3 lines a day to preview (localStorage malpop_kr_hf_day_v1) → Pro modal (reason 'handsfree').
     Pro: endless continuous listening. Any other audio (card 🔊, song, tab/language switch) pauses Hands-Free first. */
  var HF_FREE_LINES_PER_DAY = 3;
  var LS_HF_DAY = 'malpop_kr_hf_day_v1';
  var HF_PAUSE_MS = 800;
  var HF_LANG_TTS = { en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', es: 'es-ES', id: 'id-ID', vi: 'vi-VN', th: 'th-TH', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE' };
  var HF_TAB_KEYS = { dialects: 'tabDialects', survival: 'tabSurvival', patterns: 'tabPatterns', compare: 'tabCompare', vocab: 'vocabBannerTitle', slang: 'tabSlang', cinema: 'tabCinema', kpop: 'tabKpop', tone: 'tabTone', places: 'tabPlaces', kfood: 'tabKfood', business: 'tabBusiness', humor: 'tabHumor', literal: 'tabLiteral', love: 'tabLove', connectors: 'tabConnectors', reallife: 'tabRealLife' };
  var hf = {
    open: false, playing: false, tab: 'dialects', items: [], idx: 0,
    speed: 1, phase: 0, steps: [], timer: null, token: 0,
    started: false, curCounted: false, limitHit: false,
    activeKind: 'ready', meaningSkipped: false
  };
  var hfGuard = false;   /* true while Hands-Free itself calls the TTS chain / stopAudio() — keeps stopAudio() from pausing it */

  function hfUsedToday() {
    var d = null;
    try { d = JSON.parse(store.get(LS_HF_DAY) || 'null'); } catch (e) { d = null; }
    if (!d || d.date !== todayStr()) return 0;
    var n = Number(d.count) || 0;
    return n < 0 ? 0 : n;
  }
  function hfLeftToday() { return Math.max(0, HF_FREE_LINES_PER_DAY - hfUsedToday()); }
  function hfBumpToday() { store.set(LS_HF_DAY, JSON.stringify({ date: todayStr(), count: hfUsedToday() + 1 })); }

  /* voice lookup — smart pickVoice (exact locale › quality · same language prefix fallback) */
  function hfVoiceFor(langCode) {
    return pickVoice(getVoices(), langCode || 'ko-KR');
  }
  /* the meaning step exists only when a TTS voice can actually speak the learner's UI language */
  function hfMeaningSupported() {
    if (isNativeApp() && ttsPlugin()) return true;
    if (!hasWebSpeech()) return false;
    return !!hfVoiceFor(HF_LANG_TTS[lang] || 'en-US');
  }

  function hfTabLabel(tab) {
    var k = HF_TAB_KEYS[tab];
    var s = k ? String(t(k) || '') : '';
    s = s.replace(/\s*\([^)]*\)\s*$/, '');
    try { s = s.replace(new RegExp('^[^\\p{L}\\p{N}]+', 'u'), ''); }
    catch (e) { s = s.replace(/^[^A-Za-z0-9\u00C0-\u024F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]+/, ''); }
    return s.trim();
  }

  /* Build the sentence queue for a tab in its current filter order → { tab, items:[{ko, meaning, id}] } */
  function hfCollect(tab) {
    var out = [];
    function push(ko, meaning, id) {
      ko = (ko == null ? '' : String(ko)).trim();
      meaning = (meaning == null ? '' : String(meaning)).replace(/\s+/g, ' ').trim();
      if (ko) out.push({ ko: ko, meaning: meaning, id: id || '' });
    }
    var eff = tab;
    if (tab === 'dialects') {
      dialectFiltered().forEach(function (it) { push(it.ko, dMeaning(it), it.id); });
    } else if (tab === 'survival') {
      S.items.filter(function (it) { return it.category === catFilter; }).forEach(function (it) { push(it.hangul, sMeaning(it), it.id); });
    } else if (tab === 'patterns') {
      if (patReady && P) P.items.filter(function (it) { return it.category === patCatFilter; }).forEach(function (it) { push(it.pattern, patMeaning(it), it.id); });
    } else if (tab === 'compare') {
      D.sets.forEach(function (s) { push(s.standard, setMeaning(s), 'set' + s.setId); });
    } else if (tab === 'vocab') {
      vocFiltered().forEach(function (it) { if (it.ex_ko) push(it.ex_ko, vocExMeaning(it), it.id); else push(it.ko, vocMeaning(it), it.id); });
    } else if (tab === 'slang') {
      CAT_SLANG.filter(function (it) { return slangFilter === 'all' || it.cat === slangFilter; }).forEach(function (it) { push(it.ko, packMeaning(it), it.id); });
    } else if (tab === 'cinema') {
      CAT_CINEMA.filter(function (it) { return cinemaFilter === 'all' || it.cat === cinemaFilter; }).forEach(function (it) { push(it.ko, packMeaning(it), it.id); });
    } else if (tab === 'kpop') {
      CAT_KPOP.filter(function (it) { return kpopFilter === 'all' || it.cat === kpopFilter; }).forEach(function (it) { push(it.ko, packMeaning(it), it.id); });
    } else if (tab === 'tone') {
      toneFiltered().forEach(function (it) {
        var part = it[TONE_LEVELS[toneLevelOf(it)]] || {};
        push(part.ko, part.en, it.id);
      });
    } else if (tab === 'places') {
      placesFiltered().forEach(function (it) { push(it.transit_ko, it.transit_en, it.id); });
    } else if (tab === 'kfood') {
      kfoodFiltered().forEach(function (it) { push(it.order_ko, it.order_en, String(it.id)); });
    } else if (tab === 'business') {
      bizFiltered().forEach(function (it) { push(it.ko, it.en, it.id); });
    } else if (tab === 'humor') {
      humFiltered().forEach(function (it) { push(it.ko, it.en, it.id); });
    } else if (tab === 'literal') {
      litFiltered().forEach(function (it) { push(it.ko, it.en, it.id); });
    } else if (tab === 'love') {
      loveFiltered().forEach(function (it) { push(it.ko, it.en, it.id); });
    } else if (tab === 'connectors') {
      connFiltered().forEach(function (it) { push(connSay(it), it.en, it.id); });
    } else if (tab === 'reallife') {
      rlFiltered().forEach(function (it) { push(it.ko, it.en, it.id); });
    } else {
      /* tabs without sentences (Hangul · Quiz · Survival Kit) → Dialects */
      eff = 'dialects';
      D.regions.forEach(function (r) { r.items.forEach(function (it) { push(it.ko, dMeaning(it), it.id); }); });
    }
    return { tab: eff, items: out };
  }

  function hfEnsureData(tab, cb) {
    if (tab === 'patterns') { if (patReady) return cb(); ensurePatterns(cb); return; }
    if (tab === 'vocab') { if (vocReady) return cb(); ensureVocab(cb); return; }
    if (tab === 'kpop') { ensureKpopAlbum(cb); return; }
    if (tab === 'tone') { if (toneReady) return cb(); ensureTone(cb); return; }
    if (tab === 'places') { if (placesReady) return cb(); ensurePlaces(cb); return; }
    if (tab === 'kfood') { if (kfoodReady) return cb(); ensureKfood(cb); return; }
    if (tab === 'business') { if (bizReady) return cb(); ensureBusiness(cb); return; }
    if (tab === 'humor') { if (humReady) return cb(); ensureHumor(cb); return; }
    if (tab === 'literal') { if (litReady) return cb(); ensureLiteral(cb); return; }
    if (tab === 'love') { if (loveReady) return cb(); ensureLove(cb); return; }
    if (tab === 'connectors') { if (connReady) return cb(); ensureConnectors(cb); return; }
    if (tab === 'reallife') { if (rlReady) return cb(); ensureRealLife(cb); return; }
    cb();
  }

  /* Steps for one line: Korean@speed → 0.8s → meaning (when supported) → 0.8s → Korean@0.8x */
  function hfStepsFor(i) {
    var it = hf.items[i];
    if (!it) return [];
    var steps = [{ kind: 'ko', rate: hf.speed, lang: 'ko-KR', text: it.ko, slow: false }];
    var useMeaning = !!it.meaning && hfMeaningSupported();
    hf.meaningSkipped = !!it.meaning && !useMeaning;
    steps.push({ kind: 'pause', ms: HF_PAUSE_MS });
    if (useMeaning) {
      steps.push({ kind: 'meaning', rate: 1, lang: HF_LANG_TTS[lang] || 'en-US', text: it.meaning });
      steps.push({ kind: 'pause', ms: HF_PAUSE_MS });
    }
    steps.push({ kind: 'ko', rate: 0.8, lang: 'ko-KR', text: it.ko, slow: true });
    return steps;
  }

  function hfStopTimer() {
    hf.token++;
    if (hf.timer) { try { window.clearTimeout(hf.timer); } catch (e) {} hf.timer = null; }
  }
  function hfSilenceAudio() {
    hfGuard = true;
    try { stopAudio(); } catch (e) {}
    hfGuard = false;
  }

  function hfOpen() {
    if (hf.open) { if (!hf.playing) hfPlay(); return; }
    var srcTab = HF_TAB_KEYS[activeTab] ? activeTab : 'dialects';
    hfEnsureData(srcTab, function () {
      var got = hfCollect(srcTab);
      if (!got.items.length) { showToast(t('hfEmpty')); return; }
      hf.tab = got.tab;
      hf.items = got.items;
      hf.idx = 0;
      hf.playing = false;
      hf.open = true;
      hf.started = false;
      hf.curCounted = false;
      hf.limitHit = false;
      hf.phase = 0;
      hf.activeKind = 'ready';
      hf.steps = hfStepsFor(0);
      hfStopTimer();
      hfSilenceAudio();
      renderHf();
      hfPlay();
    });
  }

  function hfPlay() {
    if (!hf.open || hf.playing) return;
    if (!hf.items.length) { showToast(t('hfEmpty')); return; }
    if (!hf.curCounted) {
      if (!isPro() && hfUsedToday() >= HF_FREE_LINES_PER_DAY) { hfGate(); return; }
      if (!isPro()) hfBumpToday();
      hf.curCounted = true;
    }
    hf.limitHit = false;
    hf.started = true;
    hf.playing = true;
    hfStopTimer();
    hfSilenceAudio();
    hf.steps = hfStepsFor(hf.idx);
    if (hf.phase >= hf.steps.length) hf.phase = 0;
    renderHf();
    hfRunStep();
  }

  function hfRunStep() {
    if (!hf.playing) return;
    var steps = hf.steps;
    if (hf.phase >= steps.length) { hfSentenceDone(); return; }
    var st = steps[hf.phase];
    var my = ++hf.token;
    if (st.kind === 'pause') {
      hf.timer = window.setTimeout(function () {
        hf.timer = null;
        if (my !== hf.token || !hf.playing) return;
        hf.phase++;
        hfRunStep();
      }, st.ms);
      return;
    }
    hf.activeKind = st.kind === 'meaning' ? 'meaning' : (st.slow ? 'slow' : 'listen');
    renderHf();
    hfGuard = true;
    speakPhrase({ text: st.text, rate: st.rate, lang: st.lang, clip: null }, function (result) {
      hfGuard = false;
      if (my !== hf.token || !hf.playing) return;
      if (result !== 'done') {
        hf.playing = false;
        hfStopTimer();
        hf.activeKind = 'ready';
        renderHf();
        notifyNoVoice();
        return;
      }
      hf.phase++;
      hfRunStep();
    });
    hfGuard = false;
  }

  function hfSentenceDone() {
    hf.curCounted = false;
    hf.playing = false;
    if (!isPro() && hfUsedToday() >= HF_FREE_LINES_PER_DAY) { hfGate(); return; }
    hf.idx = (hf.idx + 1) % hf.items.length;
    hf.phase = 0;
    hf.steps = hfStepsFor(hf.idx);
    hfPlay();
  }

  function hfGate() {
    hf.playing = false;
    hf.started = true;
    hfStopTimer();
    hf.curCounted = false;
    hf.limitHit = true;
    hf.activeKind = 'limit';
    hfSilenceAudio();
    renderHf();
    openPro('handsfree');
  }

  function hfPause() {
    if (!hf.playing) return;
    hf.playing = false;
    hfStopTimer();
    hf.activeKind = 'paused';
    hfSilenceAudio();
    renderHf();
  }

  function hfToggle() { if (hf.playing) hfPause(); else hfPlay(); }

  function hfStep(delta) {
    if (!hf.open || !hf.items.length) return;
    var wasPlaying = hf.playing;
    hf.playing = false;
    hfStopTimer();
    hfSilenceAudio();
    hf.idx = (hf.idx + delta + hf.items.length) % hf.items.length;
    hf.phase = 0;
    hf.curCounted = false;
    hf.limitHit = false;
    hf.steps = hfStepsFor(hf.idx);
    hf.activeKind = wasPlaying ? 'listen' : 'ready';
    renderHf();
    if (wasPlaying) hfPlay();
  }

  function hfToggleSpeed() {
    if (!hf.open) return;
    hf.speed = (hf.speed === 1) ? 0.8 : 1;
    var wasPlaying = hf.playing;
    hf.playing = false;
    hfStopTimer();
    hfSilenceAudio();
    hf.phase = 0;
    hf.steps = hfStepsFor(hf.idx);
    renderHf();
    if (wasPlaying) hfPlay();   /* curCounted is still true → no extra preview line is spent */
  }

  function hfClose() {
    if (!hf.open) return;
    hf.playing = false;
    hfStopTimer();
    hfSilenceAudio();
    hf.open = false;
    hf.limitHit = false;
    hf.curCounted = false;
    hf.activeKind = 'ready';
    renderHf();
  }

  /* language switched while the bar is open → re-collect meanings in the new UI language, keep the line */
  function hfOnLangChange() {
    if (!hf.open) return;
    hf.playing = false;
    hfStopTimer();
    hfSilenceAudio();
    var got = hfCollect(hf.tab);
    if (got.items.length) hf.items = got.items;
    if (hf.idx >= hf.items.length) hf.idx = 0;
    hf.phase = 0;
    hf.curCounted = false;
    hf.activeKind = 'ready';
    hf.limitHit = (!isPro() && hfUsedToday() >= HF_FREE_LINES_PER_DAY);
    hf.steps = hfStepsFor(hf.idx);
    renderHf();
  }

  function hfSpeedTxt(v) { return v === 1 ? '1.0x' : '0.8x'; }

  function renderHf() {
    var bar = $('#hfBar');
    if (!bar) return;
    bar.hidden = !hf.open;
    document.body.classList.toggle('hf-open', hf.open);
    var vq = document.querySelector('.vc-hf-btn small');
    if (vq) vq.textContent = isPro() ? t('hfBtnPro') : t('hfBtnSub');
    if (!hf.open) return;
    var total = hf.items.length;
    var it = hf.items[hf.idx] || null;
    bar.setAttribute('aria-label', t('hfAria'));
    var kick = $('#hfKicker'); if (kick) kick.textContent = t('hfKicker') + ' · ' + hfTabLabel(hf.tab);
    var cnt = $('#hfCount'); if (cnt) cnt.textContent = total ? ((hf.idx + 1) + ' / ' + total) : '0 / 0';
    var ko = $('#hfKo'); if (ko) ko.textContent = it ? it.ko : '';
    var mn = $('#hfMean'); if (mn) { mn.textContent = it ? (it.meaning || '') : ''; mn.hidden = !(it && it.meaning); }
    var ph = $('#hfPhase');
    if (ph) {
      if (hf.playing) {
        if (hf.activeKind === 'meaning') ph.textContent = t('hfPhaseMeaning');
        else if (hf.activeKind === 'slow') ph.textContent = t('hfPhaseSlow');
        else if (hf.activeKind === 'listen') ph.textContent = '🔊 ' + hfSpeedTxt(hf.speed);
        else ph.textContent = '';
      } else if (hf.limitHit) {
        ph.textContent = '🔒';
      } else if (hf.activeKind === 'paused') {
        ph.textContent = t('hfPhasePaused');
      } else {
        ph.textContent = t('hfPhaseReady');
      }
    }
    var pp = $('#hfProgFill');
    if (pp) pp.style.width = total ? (((hf.idx + (hf.playing ? 0.5 : 0)) / total) * 100).toFixed(2) + '%' : '0%';
    var play = $('#hfPlay');
    var ico = $('#hfPlayIco'); var ptxt = $('#hfPlayTxt');
    if (play) play.setAttribute('aria-label', hf.playing ? t('hfPause') : t('hfPlay'));
    if (ico) ico.textContent = hf.playing ? '⏸' : '▶';
    if (ptxt) ptxt.textContent = hf.playing ? t('hfPause') : t('hfPlay');
    var pv = $('#hfPrev'); if (pv) pv.setAttribute('aria-label', t('hfPrev'));
    var pt = $('#hfPrevTxt'); if (pt) pt.textContent = t('hfPrev');
    var nx = $('#hfNext'); if (nx) nx.setAttribute('aria-label', t('hfNext'));
    var nt = $('#hfNextTxt'); if (nt) nt.textContent = t('hfNext');
    var cl = $('#hfClose'); if (cl) { cl.setAttribute('aria-label', t('hfClose')); cl.title = t('hfClose'); }
    var sp = $('#hfSpeed');
    if (sp) {
      sp.textContent = hfSpeedTxt(hf.speed);
      sp.setAttribute('aria-label', fmt(t('hfSpeedAria'), { s: hfSpeedTxt(hf.speed), n: hfSpeedTxt(hf.speed === 1 ? 0.8 : 1) }));
      sp.title = t('hfSpeed');
    }
    var q = $('#hfQuota');
    if (q) {
      if (isPro()) { q.textContent = t('hfQuotaPro'); q.classList.remove('is-limit'); }
      else if (hf.limitHit || hfUsedToday() >= HF_FREE_LINES_PER_DAY) {
        if (hf.limitHit) { q.textContent = t('hfLimitNote'); q.classList.add('is-limit'); }
        else { q.textContent = fmt(t('hfQuota'), { n: hfUsedToday(), max: HF_FREE_LINES_PER_DAY }); q.classList.remove('is-limit'); }
      } else {
        q.textContent = fmt(t('hfQuota'), { n: hfUsedToday(), max: HF_FREE_LINES_PER_DAY });
        q.classList.remove('is-limit');
      }
    }
  }

  /* ───────── Tabs & language ───────── */
  /* v1.8 core tabs + 2 web-exclusive pack tabs (Slang 500 · Cinema 630) */
  var TABS = ['dialects', 'survival', 'patterns', 'compare', 'hangul', 'quiz', 'slang', 'cinema', 'kpop', 'tone', 'places', 'kfood', 'business', 'humor', 'literal', 'love', 'connectors', 'reallife', 'kit'];
  function setTab(tab) {
    if (TABS.indexOf(tab) === -1 && tab !== 'vocab') return;
    if (vocFlashAuto) stopVocabFlashAuto();
    if (tab === 'quiz' && activeTab !== 'quiz') quizReturnTab = activeTab || 'dialects';
    if (tab === 'vocab' && activeTab !== 'vocab') vocReturnTab = activeTab || 'dialects';
    if (tab === 'kit' && activeTab !== 'kit') kitReturnTab = activeTab || 'dialects';
    if (hf.open && tab !== activeTab) hfClose();   /* 🎧 Hands-Free belongs to the tab it was opened on */
    stopAudio();
    stopPackAudio();
    stopSong();
    stopLoop();
    activeTab = tab;
    document.body.classList.toggle('quiz-open', tab === 'quiz');
    document.body.classList.toggle('vocab-open', tab === 'vocab');
    document.body.classList.toggle('kit-open', tab === 'kit');
    $$('.mode-tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    TABS.concat(['vocab']).forEach(function (id) {
      $('#panel-' + id).hidden = (id !== tab);
    });
    window.scrollTo(0, 0);
    if (tab === 'patterns') ensurePatterns(function () { renderPatternPills(); renderPatterns(); });
    if (tab === 'vocab') ensureVocab(function () { renderVocabPills(); renderVocab(); });
    if (tab === 'kpop') ensureKpopAlbum(function () { renderKpopAlbum(); });
    if (tab === 'tone') ensureTone(function () { renderTone(); });
    if (tab === 'places') ensurePlaces(function () { renderPlaces(); });
    if (tab === 'kfood') ensureKfood(function () { renderKfood(); });
    if (tab === 'business') ensureBusiness(function () { renderBusiness(); });
    if (tab === 'humor') ensureHumor(function () { renderHumor(); });
    if (tab === 'literal') ensureLiteral(function () { renderLiteral(); });
    if (tab === 'love') ensureLove(function () { renderLove(); });
    if (tab === 'connectors') ensureConnectors(function () { renderConnectors(); });
    if (tab === 'reallife') ensureRealLife(function () { renderRealLife(); });
    if (tab === 'kit') renderKit();
  }

  function setLang(next) {
    if (vocFlashAuto) stopVocabFlashAuto();
    lang = LANGS.indexOf(next) >= 0 ? next : 'en';
    store.set(LS_LANG, lang);
    stopAudio();
    stopPackAudio();
    applyStaticI18n();
    if (searchOpen) { searchIndex = null; renderSearchResults(); }
    renderRegionPills();
    renderSitPills();
    renderDialects();
    renderCatPills();
    renderSurvival();
    if (patReady) { patLimit = PAT_PAGE; renderPatternPills(); renderPatterns(); }
    if (vocReady) { vocLimit = VOC_PAGE; renderVocabPills(); renderVocab(); }
    renderCompare();
    renderHangul();
    renderSlang();
    renderCinema();
    renderKpop();
    if (toneReady) renderTone();
    if (placesReady) renderPlaces();
    if (kfoodReady) renderKfood();
    if (bizReady) renderBusiness();
    if (humReady) renderHumor();
    if (litReady) renderLiteral();
    if (loveReady) renderLove();
    if (connReady) renderConnectors();
    if (rlReady) renderRealLife();
    renderKit();
    refreshBmButtons();
    if (songAudio) { paintSongTrack(); paintSongButton(); }
    if (vsBound) { paintVsTrack(); paintVsButton(); }
    if (kpaReady) { paintKpaTrack(); paintKpaButton(); paintKpaProgress(); }
    updateStreakBadge();
    renderQuizBanner();
    syncQuizLang();
    renderQuest();
    refreshSrsButtons();
    if (!$('#repeatModal').hidden) renderRepeat();
    if (!$('#proModal').hidden) updateProView();
    if (!$('#srsModal').hidden) renderSrs();
    if (!$('#toneQuizModal').hidden) renderTq();
    if (hf.open) hfOnLangChange(); else renderHf();   /* re-collect the queue in the new UI language · keep the ⚡ Vocab Hands-Free button label current */
  }

  /* ───────── Streak ───────── */
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function getStreak() {
    var st = null;
    try { st = JSON.parse(store.get(LS_STREAK) || 'null'); } catch (e) { st = null; }
    var today = todayStr();
    if (!st || !st.last) {
      st = { last: today, count: 1 };
      store.set(LS_STREAK, JSON.stringify(st));
      return st;
    }
    if (st.last !== today) {
      var y = new Date(); y.setDate(y.getDate() - 1);
      st.count = (st.last === todayStr(y)) ? ((Number(st.count) || 1) + 1) : 1;
      st.last = today;
      store.set(LS_STREAK, JSON.stringify(st));
    }
    return st;
  }
  function updateStreakBadge() {
    var badge = $('#streakBadge');
    if (!badge) return;
    /* once the daily 3-min course has a streak, the hero flame follows it (flame calendar · freeze bridges) */
    var qs = questState ? Number(questState.streak) || 0 : 0;
    var n = qs > 0 ? qs : getStreak().count;
    badge.textContent = n <= 1 ? t('streakOne') : tFn('streakMany', n);
  }

  /* ───────── Pro entitlement (gating now; Google Play Billing connects at release) ───────── */
  function readPro() {
    try {
      var p = JSON.parse(store.get(LS_PRO) || 'null');
      return (p && p.pro) ? p : null;
    } catch (e) { return null; }
  }
  function isPro() { return !!readPro(); }
  function setProForTest(on) {
    if (on) store.set(LS_PRO, JSON.stringify({ pro: true, plan: 'test', checkedAt: Date.now() }));
    else store.remove(LS_PRO);
    renderDialects();
    renderSurvival();
    if (patReady) renderPatterns();
    if (vocReady) renderVocab();
    if (toneReady) renderTone();
    if (placesReady) renderPlaces();
    if (kfoodReady) renderKfood();
    if (bizReady) renderBusiness();
    if (humReady) renderHumor();
    if (litReady) renderLiteral();
    if (loveReady) renderLove();
    if (connReady) renderConnectors();
    if (rlReady) renderRealLife();
    renderCinema();
    renderCompare();
    renderKit();
    if (!$('#repeatModal').hidden) renderRepeat();
    if (!$('#proModal').hidden) updateProView();
    if (!$('#srsModal').hidden) renderSrs();
    if (!$('#toneQuizModal').hidden) renderTq();
    refreshSrsButtons();
    renderQuest();
    if (hf.open) hf.limitHit = (!isPro() && hfUsedToday() >= HF_FREE_LINES_PER_DAY);
    renderHf();
  }

  /* ───────── Audio: bundled MP3 clips → native TTS → Web Speech → honest fallback ─────────
     Android WebView has no speechSynthesis and no SpeechRecognition. Native TTS goes through
     @capacitor-community/text-to-speech (Capacitor.Plugins.TextToSpeech); the browser preview
     keeps the Web Speech API. 15 human-recorded clips (compare sets #01/#09/#10, word-for-word
     identical to malpop.com/assets/audio set1–set3) are bundled for reliable 1.0x / 0.75x playback. */
  var CLIP_SETS = { 1: 'set1', 9: 'set3', 10: 'set2' };
  var CLIP_REGION = { seoul: 'seoul', gyeongsang: 'busan', jeolla: 'jeolla', chungcheong: 'chungcheong', jeju: 'jeju' };
  function clipForItem(it) {
    if (!it || !it.region || !CLIP_SETS[it.setId]) return null;
    var slug = CLIP_REGION[it.region];
    return slug ? ('audio/' + CLIP_SETS[it.setId] + '-' + slug + '.mp3') : null;
  }
  function clipAttr(clip) { return clip ? ' data-clip="' + esc(clip) + '"' : ''; }
  function tipUnlocked(it) { return isPro() || (Number(it.setId) >= 1 && Number(it.setId) <= FREE_SET_COUNT); }

  function isNativeApp() {
    var C = window.Capacitor;
    return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  }
  function ttsPlugin() {
    var C = window.Capacitor;
    return (C && C.Plugins && C.Plugins.TextToSpeech) || null;
  }
  function hasWebSpeech() {
    return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  }
  function getVoices() {
    if (!hasWebSpeech()) return [];
    try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; }
  }
  /* ───────── 🔊 Smart voice ranking (exact locale › quality · ko-KR first) ─────────
     점수 = 로케일 일치(요청 로케일 정확 100 > 같은 언어 우선 지역 70-… > 언어만 45 / 다른 지역 35) + 품질 가산점.
     고품질: Natural · Neural · Premium · Enhanced · Wavenet · Siri · Google · Online / 로봇 보이스(eSpeak·compact·novelty…)는 감점.
     요청한 언어 접두사 보이스가 아예 없을 때만 세션당 1회 가벼운 토스트 안내 후 기본 음성으로 조용히 폴백. */
  var VOICE_FALLBACK = {
    en: ['en-us', 'en-gb', 'en-au', 'en-ca'], ko: ['ko-kr'], ja: ['ja-jp'], zh: ['zh-cn', 'zh-tw', 'zh-hk'],
    es: ['es-es', 'es-mx', 'es-419', 'es-us'], fr: ['fr-fr', 'fr-ca', 'fr-be', 'fr-ch'], de: ['de-de', 'de-at', 'de-ch'],
    it: ['it-it', 'it-ch'], vi: ['vi-vn'], th: ['th-th'], id: ['id-id'], pt: ['pt-br', 'pt-pt']
  };
  var VOICE_BAD = /espeak|compact|novelty|eloquence|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|organ|superstar|trinoids|whisper|zarvox/i;
  var noVoiceNoticeShown = false;
  function voiceQuality(v) {
    var n = String((v && v.name) || '');
    if (VOICE_BAD.test(n)) return -200;
    var q = 0;
    if (/natural/i.test(n)) q += 60;
    if (/neural/i.test(n)) q += 55;
    if (/premium/i.test(n)) q += 50;
    if (/enhanced/i.test(n)) q += 45;
    if (/wavenet/i.test(n)) q += 45;
    if (/siri/i.test(n)) q += 40;
    if (/google/i.test(n)) q += 35;
    if (/online/i.test(n)) q += 25;
    if (v && v.localService === false) q += 10;
    if (v && v.default) q += 5;
    return q;
  }
  function pickVoice(vs, lang) {
    if (!vs || !vs.length) return null;
    var want = String(lang || 'ko-KR').toLowerCase().replace(/_/g, '-');
    var base = want.split('-')[0];
    var pref = VOICE_FALLBACK[base] || [want];
    var best = null, bestScore = -1e9;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      var vl = String((v && v.lang) || '').toLowerCase().replace(/_/g, '-');
      if (!vl || vl.split('-')[0] !== base) continue;
      var s = voiceQuality(v);
      if (vl === want) s += 100;
      else { var fi = pref.indexOf(vl); if (fi >= 0) s += 70 - fi * 3; else if (vl === base) s += 45; else s += 35; }
      if (s > bestScore) { bestScore = s; best = v; }
    }
    return best;
  }
  /* 음성 없음 안내 — 세션당 1회만 가볍게 토스트 (alert 금지 · 이후 클릭은 조용히 폴백) */
  function notifyNoVoice() {
    if (noVoiceNoticeShown) return;
    noVoiceNoticeShown = true;
    try { showToast(t('toastNoVoice')); } catch (e) {}
  }
  function engineFor(clip) {
    if (clip) return 'clip';
    if (isNativeApp() && ttsPlugin()) return 'native';
    if (hasWebSpeech() && getVoices().length > 0) return 'web';
    return null;
  }
  if (hasWebSpeech()) {
    try {
      window.speechSynthesis.onvoiceschanged = function () {
        if (!$('#repeatModal').hidden) renderRepeat();
      };
      window.speechSynthesis.getVoices();
    } catch (e) { /* ignore */ }
  }

  var audioSeq = 0;
  var playingAudio = null;

  function stopAudio() {
    /* any other audio (card 🔊, song, tab / language switch, sheet) pauses the 🎧 Hands-Free Radio first —
       unless Hands-Free itself is the caller (hfGuard). hfPause() flips hf.playing off before it stops audio. */
    if (typeof hf !== 'undefined' && hf && hf.playing && !hfGuard) hfPause();
    audioSeq++;
    stopPackAudio();
    stopVocabSong();
    stopKpopAlbum();
    if (playingAudio) { try { playingAudio.pause(); } catch (e) {} playingAudio = null; }
    try { if (hasWebSpeech()) window.speechSynthesis.cancel(); } catch (e) {}
    var tp = ttsPlugin();
    if (tp && tp.stop) { try { Promise.resolve(tp.stop()).catch(function () {}); } catch (e) {} }
  }

  function playClip(url, rate, done) {
    try {
      var a = new window.Audio(url);
      a.preload = 'auto';
      try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
      a.defaultPlaybackRate = rate;
      a.playbackRate = rate;
      playingAudio = a;
      var fin = false;
      function end(ok) {
        if (fin) return;
        fin = true;
        if (playingAudio === a) playingAudio = null;
        done(ok ? 'done' : 'error');
      }
      a.addEventListener('ended', function () { end(true); });
      a.addEventListener('error', function () { end(false); });
      a.addEventListener('loadedmetadata', function () { try { a.playbackRate = rate; } catch (e) {} });
      var p = a.play();
      if (p && p.catch) p.catch(function () { end(false); });
      window.setTimeout(function () { end(true); }, 15000);
    } catch (e) { done('error'); }
  }

  function playNativeTts(text, rate, done, langCode) {
    var tp = ttsPlugin();
    if (!tp || !tp.speak) { done('unavailable'); return; }
    var fin = false;
    function end(r) { if (fin) return; fin = true; done(r); }
    try {
      Promise.resolve(tp.speak({ text: text, lang: langCode || 'ko-KR', rate: rate, pitch: 1.0, volume: 1.0, queueStrategy: 0 }))
        .then(function () { end('done'); })
        .catch(function (err) { console.warn('[TTS]', err); end('unavailable'); });
    } catch (e) { end('unavailable'); }
    window.setTimeout(function () { end('done'); }, 15000);
  }

  function playWebSpeech(text, rate, done, langCode) {
    if (!hasWebSpeech()) { done('unavailable'); return; }
    var fin = false;
    function end(r) { if (fin) return; fin = true; done(r); }
    try {
      window.speechSynthesis.cancel();
      var want = String(langCode || 'ko-KR');
      var base = want.toLowerCase().split('-')[0];
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = want;
      u.rate = rate;
      u.pitch = 1;
      var v = pickVoice(getVoices(), want);
      if (v) u.voice = v; else notifyNoVoice();
      u.onend = function () { end('done'); };
      u.onerror = function (ev) {
        var code = ev && ev.error;
        end(code === 'interrupted' || code === 'canceled' ? 'done' : 'unavailable');
      };
      window.speechSynthesis.speak(u);
      window.setTimeout(function () { end('done'); }, Math.max(2500, Math.round(text.length * 190 / rate) + 2500));
    } catch (e) { end('unavailable'); }
  }

  /* Speak one phrase. cb gets 'done' once audio finished, or 'unavailable' when no engine could
     play it — callers must NOT auto-advance on 'unavailable'. */
  function speakPhrase(opts, cb) {
    stopPackAudio();
    stopAudio();
    var my = audioSeq;
    function done(result) { if (my !== audioSeq) return; cb && cb(result); }
    var rate = opts.rate || 1;
    var langCode = opts.lang || 'ko-KR';   /* ko-KR for Korean lines · the learner's UI language for a meaning (🎧 Hands-Free) */
    /* 🎧 Free-sample MP3s (audio/sample/*.mp3): resolved by the exact Korean text when the button carries no data-clip. */
    var clip = opts.clip || (/^ko/i.test(String(langCode)) ? sampleClipFor(opts.text) : null);
    var engine = engineFor(clip);
    if (engine === 'clip') {
      playClip(clip, rate, function (r) {
        if (r === 'done') return done('done');
        var fallback = (isNativeApp() && ttsPlugin()) ? 'native' : (hasWebSpeech() && getVoices().length > 0 ? 'web' : null);
        if (fallback === 'native') return playNativeTts(opts.text, rate, done, langCode);
        if (fallback === 'web') return playWebSpeech(opts.text, rate, done, langCode);
        notifyNoVoice();
        done('unavailable');
      });
      return;
    }
    if (engine === 'native') return playNativeTts(opts.text, rate, done, langCode);
    if (engine === 'web') return playWebSpeech(opts.text, rate, done, langCode);
    notifyNoVoice();
    done('unavailable');
  }

  var playingBtn = null;
  function playFromButton(btn) {
    var text = btn.getAttribute('data-speak');
    if (!text) return;
    var rate = parseFloat(btn.getAttribute('data-rate') || '1') || 1;
    var clip = btn.getAttribute('data-clip') || null;
    if (playingBtn) playingBtn.classList.remove('is-playing');
    playingBtn = btn;
    btn.classList.add('is-playing');
    questStep('listen');
    speakPhrase({ text: text, rate: rate, clip: clip }, function (result) {
      if (playingBtn === btn) { btn.classList.remove('is-playing'); playingBtn = null; }
      if (result !== 'done') notifyNoVoice();
    });
  }

  /* Bridge for add-on modules (🎮 Today's 1-Min Quiz): window.MalPopTTS.speak({text, lang, rate}) → Promise.
     Routes through the app's own TTS chain (bundled clips → native @capacitor-community/text-to-speech → Web Speech). */
  window.MalPopTTS = {
    speak: function (o) {
      o = o || {};
      return new Promise(function (resolve) {
        try {
          speakPhrase({ text: String(o.text || ''), rate: Number(o.rate) || 1, lang: o.lang || 'ko-KR', clip: null }, function (result) {
            if (result !== 'done') { try { notifyNoVoice(); } catch (e) {} }
            resolve(result);
          });
        } catch (e) { resolve('unavailable'); }
      });
    }
  };

  /* ───────── Repeat modal ───────── */
  var rep = { phrase: null, step: 1, busy: false, complete: false, lastCount: 0, audioFail: false };

  function resolvePhrase(key) {
    var parts = String(key).split(':');
    var kind = parts.length > 1 ? parts[0] : 'd';
    var id = parts.length > 1 ? parts[1] : parts[0];
    if (kind === 's') {
      var it = survById[id];
      var cat = catById[it.category];
      return {
        kind: 's', id: id, ko: it.hangul, clip: sampleClipFor(it.hangul), tint: '',
        phon: function () { return sPhon(it); },
        meaning: function () { return sMeaning(it); },
        chips: function () {
          return '<span class="chip sit-chip">' + cat.icon + ' ' + esc(catName(cat)) + '</span>' +
            '<span class="chip level-' + it.polite_level + '">' + esc(it.polite_level === 'polite' ? t('politeLabel') : t('casualLabel')) + '</span>';
        }
      };
    }
    if (kind === 'p') {
      var pit = patById[id];
      var pc = patCatById[pit.category];
      var exIdx = Number(parts[2]) || 0;
      var pex = pit.examples[exIdx] || pit.examples[0];
      return {
        kind: 'p', id: id + ':' + exIdx, ko: pex.ko, clip: sampleClipFor(pex.ko), tint: '',
        phon: function () { return exPhon(pex); },
        meaning: function () { return exMeaning(pex); },
        chips: function () {
          return '<span class="chip sit-chip">' + pc.icon + ' ' + esc(patCatName(pc)) + '</span>' +
            '<span class="chip pat-chip notranslate" translate="no" lang="ko">' + esc(pit.pattern) + '</span>';
        }
      };
    }
    var d = dialectById[id];
    var r = regionById[d.region];
    var sit = sitById[d.sit];
    return {
      kind: 'd', id: id, ko: d.ko, clip: clipForItem(d), tint: ' r-' + d.region,
      phon: function () { return dPhon(d); },
      meaning: function () { return dMeaning(d); },
      chips: function () {
        return '<span class="chip region-chip r-' + d.region + '">' + r.flag + ' ' + esc(rPill(r)) + '</span>' +
          '<span class="chip sit-chip">' + sit.icon + ' ' + esc(sitLabel(sit)) + '</span>';
      }
    };
  }

  function readRepeatTotal() {
    var n = parseInt(store.get(LS_REPEAT) || '0', 10);
    return isNaN(n) ? 0 : n;
  }

  /* Free 3× Repeat Loops per day (resets at local midnight); unlimited with Pro. */
  function repeatUsedToday() {
    var d = null;
    try { d = JSON.parse(store.get(LS_REPEAT_DAY) || 'null'); } catch (e) { d = null; }
    if (!d || d.date !== todayStr()) return 0;
    var n = Number(d.count) || 0;
    return n < 0 ? 0 : n;
  }
  function repeatLeftToday() { return Math.max(0, FREE_REPEATS_PER_DAY - repeatUsedToday()); }
  function bumpRepeatToday() {
    store.set(LS_REPEAT_DAY, JSON.stringify({ date: todayStr(), count: repeatUsedToday() + 1 }));
  }

  function openRepeat(key) {
    if (!isPro() && repeatLeftToday() <= 0) { openPro('repeat'); return; }
    rep = { phrase: resolvePhrase(key), step: 1, busy: false, complete: false, lastCount: repeatTotal, audioFail: false };
    stopMic();
    stopAudio();
    $('#repeatModal').hidden = false;
    document.body.classList.add('modal-open');
    renderRepeat();
    var c = $('#repeatModal .sheet-close');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }

  function renderRepeat() {
    var p = rep.phrase;
    if (!p) return;
    $('#repChips').innerHTML = p.chips();
    $('#repCard').className = 'rep-card' + (p.tint || '');
    $('#repHangul').textContent = p.ko;
    $('#repPhon').textContent = p.phon();
    $('#repMeaning').textContent = p.meaning();
    $$('#repSteps .rep-step').forEach(function (el) {
      var n = Number(el.getAttribute('data-step'));
      el.classList.toggle('is-active', !rep.complete && n === rep.step);
      el.classList.toggle('is-done', rep.complete || n < rep.step);
    });
    var stage = $('#repStage');
    var audioOk = !!engineFor(p.clip) && !rep.audioFail;
    if (rep.complete) {
      stage.innerHTML = '<div class="rep-done">' +
        '<div class="rep-done-emoji">🎉</div>' +
        '<h3>' + esc(t('repDoneTitle')) + '</h3>' +
        '<p>' + tFn('repDoneP', esc(p.ko), rep.lastCount) + '</p>' +
        '<div class="rep-done-actions">' +
          '<button class="btn-secondary" type="button" data-rep-again="1">' + esc(t('repAgain')) + '</button>' +
          '<button class="btn-primary" type="button" data-close="repeatModal">' + esc(t('repDoneBtn')) + '</button>' +
        '</div>' +
      '</div>';
    } else if (rep.step === 1) {
      stage.innerHTML = audioOk
        ? '<button class="btn-primary big" type="button" data-rep-play="1">' + esc(t('repPlay1')) + '</button>' +
          '<p class="rep-hint">' + esc(t('repHint1')) + '</p>' +
          '<button class="rep-skip" type="button" data-rep-skip="1">' + esc(t('repSkip')) + '</button>'
        : '<button class="btn-primary big" type="button" data-rep-skip="1">' + esc(t('repNext')) + '</button>';
    } else if (rep.step === 2) {
      stage.innerHTML = audioOk
        ? '<button class="btn-primary big" type="button" data-rep-play="0.75">' + esc(t('repPlay2')) + '</button>' +
          '<p class="rep-hint">' + esc(t('repHint2')) + '</p>' +
          '<button class="rep-skip" type="button" data-rep-skip="1">' + esc(t('repSkip')) + '</button>'
        : '<button class="btn-primary big" type="button" data-rep-skip="1">' + esc(t('repNext')) + '</button>';
    } else {
      stage.innerHTML = '<div class="rep-turn">' +
        '<div class="rep-turn-title">' + esc(t('repTurnTitle')) + '</div>' +
        '<div class="rep-mic-row">' +
          '<button class="btn-primary" type="button" data-rep-mic="1">' + esc(t('repMic')) + '</button>' +
          '<button class="btn-ink" type="button" data-rep-said="1">' + esc(t('repSaid')) + '</button>' +
        '</div>' +
        '<p class="rep-mic-note" id="repMicNote"></p>' +
      '</div>';
    }
    var note = $('#repAudioNote');
    if (note) note.hidden = audioOk;
    updateRepCount();
  }

  function updateRepCount() {
    var el = $('#repCount');
    if (el) el.textContent = tFn('repCount', repeatTotal);
    var leftEl = $('#repLeft');
    if (leftEl) {
      if (isPro()) { leftEl.hidden = true; }
      else { leftEl.hidden = false; leftEl.textContent = tFn('repLeft', repeatLeftToday()); }
    }
  }

  function repPlay(rate) {
    if (rep.busy || !rep.phrase || rep.complete) return;
    rep.busy = true;
    var btn = $('#repStage [data-rep-play]');
    if (btn) btn.classList.add('is-playing');
    questStep('listen');
    speakPhrase({ text: rep.phrase.ko, rate: rate, clip: rep.phrase.clip }, function (result) {
      rep.busy = false;
      if ($('#repeatModal').hidden || rep.complete) return;
      if (result !== 'done') {
        /* No silent skip: stay on this step, show the honest note and a Next button */
        rep.audioFail = true;
        notifyNoVoice();
        renderRepeat();
        return;
      }
      if (rep.step === 1) { rep.step = 2; renderRepeat(); }
      else if (rep.step === 2) { rep.step = 3; renderRepeat(); }
    });
  }

  function repSkip() {
    if (rep.complete) return;
    if (rep.step < 3) { rep.step += 1; renderRepeat(); }
  }

  function completeRepeat() {
    if (rep.complete) return;
    rep.complete = true;
    rep.step = 3;
    repeatTotal = readRepeatTotal() + 1;
    rep.lastCount = repeatTotal;
    store.set(LS_REPEAT, String(repeatTotal));
    bumpRepeatToday();
    stopMic();
    renderRepeat();
    launchConfetti();
    showToast(tFn('toastRepeat', repeatTotal));
    var badge = $('#streakBadge');
    if (badge) {
      badge.classList.remove('is-bump');
      void badge.offsetWidth;
      badge.classList.add('is-bump');
    }
  }

  /* ───────── Mic (Web Speech Recognition, optional) ───────── */
  var micRec = null;
  var micActive = false;
  function setMicNote(text, kind) {
    var n = $('#repMicNote');
    if (!n) return;
    n.textContent = text;
    n.className = 'rep-mic-note' + (kind === 'warn' ? ' is-warn' : kind === 'good' ? ' is-good' : '');
  }
  function stopMic() {
    micActive = false;
    if (micRec) {
      try { micRec.onresult = null; micRec.onerror = null; micRec.onend = null; micRec.abort(); } catch (e) {}
      micRec = null;
    }
  }
  function startMic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMicNote(t('repUnsupported'), 'warn'); return; }
    if (micActive) { stopMic(); setMicNote(t('repError'), 'warn'); return; }
    var rec;
    try { rec = new SR(); } catch (e) { setMicNote(t('repUnsupported'), 'warn'); return; }
    micRec = rec;
    micActive = true;
    try {
      rec.lang = 'ko-KR';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      rec.onresult = function () {
        var wasActive = micActive;
        stopMic();
        if (!wasActive) return;
        setMicNote(t('repHeard'), 'good');
        window.setTimeout(function () {
          if (!$('#repeatModal').hidden && !rep.complete && rep.step === 3) completeRepeat();
        }, 500);
      };
      rec.onerror = function () {
        var wasActive = micActive;
        stopMic();
        if (wasActive) setMicNote(t('repError'), 'warn');
      };
      rec.onend = function () {
        if (micActive) {
          stopMic();
          var n = $('#repMicNote');
          if (n && !n.classList.contains('is-good')) setMicNote(t('repError'), 'warn');
        }
      };
      rec.start();
      setMicNote(t('repListening'), '');
      window.setTimeout(function () {
        if (micActive && micRec === rec) {
          stopMic();
          var n = $('#repMicNote');
          if (n && !n.classList.contains('is-good')) setMicNote(t('repError'), 'warn');
        }
      }, 6000);
    } catch (e) {
      stopMic();
      setMicNote(t('repUnsupported'), 'warn');
    }
  }

  /* ───────── Pro modal ───────── */
  var proReason = null;
  var REASON_KEY = { repeat: 'proNoteRepeat', compare: 'proNoteCompare', tip: 'proNoteTip', survival: 'proNoteSurvival', patterns: 'proNotePatterns', quiz: 'proNoteQuiz', vocab: 'proNoteVocab', kit: 'proNoteKit', tone: 'proNoteTone', places: 'proNotePlaces', kfood: 'proNoteKfood', cinema: 'proNoteCinema', srs: 'proNoteSrs', tonequiz: 'proNoteToneQuiz', business: 'bizProNoteS', humor: 'humProNoteS', literal: 'litProNoteS', love: 'loveProNoteS', connectors: 'proNoteConnectors', reallife: 'proNoteRealLife', handsfree: 'proNoteHandsFree' };
  function openPro(reason) {
    proReason = reason || null;
    $('#proModal').hidden = false;
    document.body.classList.add('modal-open');
    updateProView();
    selectPlan(selectedPlan);
    var c = $('#proModal .sheet-close');
    if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} }
  }
  function updateProView() {
    var note = $('#proNote');
    if (note) {
      var k = proReason && REASON_KEY[proReason];
      if (k) { note.textContent = t(k); note.hidden = false; }
      else { note.hidden = true; note.textContent = ''; }
    }
    updateProCta();
  }
  function updateProCta() {
    var btn = $('#proCtaBtn');
    var fine = $('#proFine');
    if (btn) btn.textContent = t(selectedPlan === 'lifetime' ? 'proCtaLifetime' : 'proCtaTrial');
    if (fine) fine.textContent = t(selectedPlan === 'yearly' ? 'proFineYearly' : selectedPlan === 'monthly' ? 'proFineMonthly' : 'proFineLifetime');
  }
  function selectPlan(plan) {
    selectedPlan = (plan === 'monthly' || plan === 'yearly' || plan === 'lifetime') ? plan : 'yearly';
    $$('#proModal .price-card').forEach(function (c) {
      var on = c.getAttribute('data-plan') === selectedPlan;
      c.classList.toggle('is-selected', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateProCta();
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    if (!m || m.hidden) return;
    m.hidden = true;
    if (id === 'repeatModal') { stopMic(); stopAudio(); rep.busy = false; }
    if (id === 'searchModal') {
      searchOpen = false;
      if (searchTimer) { window.clearTimeout(searchTimer); searchTimer = null; }
      stopAudio();
      var gb = $('#globalSearchBtn');
      if (gb) { try { gb.focus({ preventScroll: true }); } catch (e) {} }
    }
    if (id === 'srsModal' || id === 'toneQuizModal') stopAudio();
    if ($('#repeatModal').hidden && $('#proModal').hidden && $('#searchModal').hidden && $('#srsModal').hidden && $('#toneQuizModal').hidden) document.body.classList.remove('modal-open');
  }

  /* ───────── Toast ───────── */
  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); }, 2500);
  }

  /* ───────── Confetti ───────── */
  var confettiRaf = null;
  function launchConfetti() {
    var cvs = $('#confetti');
    if (!cvs || !cvs.getContext) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ctx = cvs.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    cvs.style.display = 'block';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var colors = ['#FF6B57', '#FFB199', '#4C8DD9', '#2EAF86', '#E5A13A', '#15243F'];
    var parts = [];
    for (var i = 0; i < 110; i++) {
      parts.push({
        x: W * (0.15 + Math.random() * 0.7),
        y: -20 - Math.random() * H * 0.35,
        vx: (Math.random() - 0.5) * 3.2,
        vy: 2.4 + Math.random() * 3.6,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.28,
        color: colors[i % colors.length],
        round: Math.random() < 0.4
      });
    }
    var start = null;
    if (confettiRaf) window.cancelAnimationFrame(confettiRaf);
    function frame(ts) {
      if (start === null) start = ts;
      var elapsed = ts - start;
      ctx.clearRect(0, 0, W, H);
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.vx *= 0.995;
        p.rot += p.vr;
        if (p.y > H + 24) continue;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        }
        ctx.restore();
      }
      if (elapsed < 2400) {
        confettiRaf = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        cvs.style.display = 'none';
        confettiRaf = null;
      }
    }
    confettiRaf = window.requestAnimationFrame(frame);
  }

  /* ───────── Phonetic toggle ───────── */
  function onPhonChange() {
    var toggle = $('#phonToggle');
    phonOn = !!toggle.checked;
    store.set(LS_PHON, phonOn ? '1' : '0');
    document.body.classList.toggle('phon-off', !phonOn);
    showToast(phonOn ? t('toastPhonOn') : t('toastPhonOff'));
  }

  /* ───────── Global click handling ───────── */
  document.addEventListener('click', function (ev) {
    var tgt = ev.target instanceof Element ? ev.target : null;
    if (!tgt) return;

    var langBtn = tgt.closest('.lang-btn[data-lang]');
    if (langBtn) { setLang(langBtn.getAttribute('data-lang')); return; }

    var closeEl = tgt.closest('[data-close]');
    if (closeEl) { closeModal(closeEl.getAttribute('data-close')); return; }

    /* 🔥 Daily 3-Min Quest · 🔁 Review Notebook (SRS) · 🌡️ Tone Lab Quiz */
    var qGo = tgt.closest('[data-quest-go]');
    if (qGo) { setTab(qGo.getAttribute('data-quest-go')); return; }
    if (tgt.closest('[data-open-srs]')) { openSrs(); return; }
    if (tgt.closest('[data-open-tonequiz]') || tgt.closest('#toneLabBtn')) { openToneQuiz(); return; }
    /* 🎧 Hands-Free Radio — quest-bar entry + mini-player controls */
    if (tgt.closest('[data-hf-open]')) { hfOpen(); return; }
    if (tgt.closest('#hfClose')) { hfClose(); return; }
    if (tgt.closest('#hfPlay')) { hfToggle(); return; }
    if (tgt.closest('#hfNext')) { hfStep(1); return; }
    if (tgt.closest('#hfPrev')) { hfStep(-1); return; }
    if (tgt.closest('#hfSpeed')) { hfToggleSpeed(); return; }
    var srsAddBtn = tgt.closest('[data-srs-add]');
    if (srsAddBtn) { srsAddFromKey(srsAddBtn.getAttribute('data-srs-add')); return; }
    if (tgt.closest('[data-srs-show]')) { if (srsSession) { srsSession.revealed = true; renderSrs(); } return; }
    if (tgt.closest('[data-srs-good]')) { srsRate(true); return; }
    if (tgt.closest('[data-srs-bad]')) { srsRate(false); return; }
    if (tgt.closest('[data-srs-next]')) { srsNext(); return; }
    if (tgt.closest('[data-srs-reopen]')) { openSrs(); return; }
    var tqPickBtn = tgt.closest('[data-tq-pick]');
    if (tqPickBtn) { tqPick(Number(tqPickBtn.getAttribute('data-tq-pick'))); return; }
    if (tgt.closest('[data-tq-next]')) { tqNext(); return; }
    if (tgt.closest('[data-tq-save]')) { tqSaveSet(); return; }
    if (tgt.closest('[data-tq-practice]')) { tqPracticeMore(); return; }

    /* 🔍 Global Instant Search */
    if (tgt.closest('#globalSearchBtn')) { openSearch(); return; }
    if (tgt.closest('#searchClear')) {
      var sclrInp = $('#searchInput');
      if (sclrInp) { sclrInp.value = ''; onSearchInput(); try { sclrInp.focus(); } catch (e) {} }
      return;
    }
    var srchGo = tgt.closest('[data-srch-go]');
    if (srchGo) { searchJump(srchGo.getAttribute('data-srch-go')); return; }
    var srchSug = tgt.closest('[data-srch-suggest]');
    if (srchSug) {
      var sugInp = $('#searchInput');
      if (sugInp) { sugInp.value = srchSug.getAttribute('data-srch-suggest') || ''; onSearchInput(); try { sugInp.focus(); } catch (e) {} }
      return;
    }

    var tabBtn = tgt.closest('.mode-tab');
    if (tabBtn) { setTab(tabBtn.getAttribute('data-tab')); return; }

    if (tgt.closest('#quizBanner')) { setTab('quiz'); return; }
    if (tgt.closest('#quizBackBtn')) { setTab(quizReturnTab || 'dialects'); return; }

    /* 📚 Essential Korean Vocabulary 3,000 (v2.1) */
    if (tgt.closest('#vocabBanner')) { setTab('vocab'); return; }
    if (tgt.closest('#vocabBackBtn')) { setTab(vocReturnTab || 'dialects'); return; }
    if (tgt.closest('#vocabProPill')) { openPro('vocab'); return; }

    /* 👑 Korea Survival Kit — Pro Bonus */
    if (tgt.closest('#kitBanner')) { setTab('kit'); return; }
    if (tgt.closest('#kitBackBtn')) { setTab(kitReturnTab || 'dialects'); return; }
    if (tgt.closest('#kitProPill')) { openPro('kit'); return; }
    var vocSave = tgt.closest('[data-vocab-save]');
    if (vocSave) { toggleVocabSave(vocSave.getAttribute('data-vocab-save')); return; }
    var vocModeBtn = tgt.closest('[data-vocab-mode]');
    if (vocModeBtn) { setVocabMode(vocModeBtn.getAttribute('data-vocab-mode')); return; }
    var vocPill = tgt.closest('#vocabTopicPills .pill');
    if (vocPill) { setVocabFilter(vocPill.getAttribute('data-vocfilter')); return; }
    var vocMore = tgt.closest('[data-vocab-more]');
    if (vocMore) { vocLimit += VOC_PAGE; renderVocab(); return; }

    var regPill = tgt.closest('#regionPills .pill');
    if (regPill) { regionFilter = regPill.getAttribute('data-region'); resetShown('dialects'); renderRegionPills(); renderDialects(); return; }

    var sitPill = tgt.closest('#sitPills .pill');
    if (sitPill) { sitFilter = sitPill.getAttribute('data-sit'); resetShown('dialects'); renderSitPills(); renderDialects(); return; }

    var catPill = tgt.closest('#catPills .pill');
    if (catPill) { catFilter = catPill.getAttribute('data-cat'); resetShown('survival'); renderCatPills(); renderSurvival(); return; }

    var patMoreBtn = tgt.closest('[data-pat-more]');
    if (patMoreBtn) { patLimit += PAT_PAGE; renderPatterns(); return; }

    var patPill = tgt.closest('#patternCatPills .pill');
    if (patPill) { patCatFilter = patPill.getAttribute('data-patcat'); patLimit = PAT_PAGE; renderPatternPills(); renderPatterns(); return; }

    var packCatPill = tgt.closest('#slangPills .pill, #cinemaPills .pill, #kpopPills .pill');
    if (packCatPill) {
      var packCat = packCatPill.getAttribute('data-pack-cat') || 'all';
      stopPackAudio();
      if (tgt.closest('#slangPills')) { slangFilter = packCat; resetShown('slang'); renderSlang(); }
      else if (tgt.closest('#cinemaPills')) { cinemaFilter = packCat; resetShown('cinema'); renderCinema(); }
      else { kpopFilter = packCat; resetShown('kpop'); renderKpop(); }
      return;
    }

    var moreBtn = tgt.closest('.more-btn[data-more]');
    if (moreBtn) {
      var moreKey = moreBtn.getAttribute('data-more');
      if (moreKey && shownCount[moreKey] !== undefined) {
        shownCount[moreKey] += pageSizeFor(moreKey);
        if (moreKey === 'dialects') renderDialects();
        else if (moreKey === 'survival') renderSurvival();
        else if (moreKey === 'patterns') renderPatterns();
        else if (moreKey === 'compare') renderCompare();
        else if (moreKey === 'slang') renderSlang();
        else if (moreKey === 'cinema') renderCinema();
        else if (moreKey === 'kpop') renderKpop();
        else if (moreKey === 'tone') renderTone();
        else if (moreKey === 'business') renderBusiness();
        else if (moreKey === 'humor') renderHumor();
        else if (moreKey === 'literal') renderLiteral();
        else if (moreKey === 'love') renderLove();
        else if (moreKey === 'connectors') renderConnectors();
        else if (moreKey === 'reallife') renderRealLife();
      }
      return;
    }

    var songPlayBtn = tgt.closest('#songPlay');
    if (songPlayBtn) { toggleSong(); return; }

    var songTrackBtn = tgt.closest('.song-track');
    if (songTrackBtn) { selectSongTrack(Number(songTrackBtn.getAttribute('data-song-track')) || 0); return; }

    /* 🎵 10-track Vocabulary Song playlist (top of #panel-vocab) */
    var vsPlayBtn = tgt.closest('#vsPlay');
    if (vsPlayBtn) { toggleVocabSong(); return; }
    var vsStepBtn = tgt.closest('#vsPrev, #vsNext');
    if (vsStepBtn) { stepVocabSong(vsStepBtn.id === 'vsNext' ? 1 : -1); return; }
    var vsChip = tgt.closest('.vcs-chip[data-vs-track]');
    if (vsChip) { selectVocabSong(Number(vsChip.getAttribute('data-vs-track')) || 0, true); return; }

    /* 🎧 100-track K-Pop Mini-Album player (inside #panel-kpop) */
    if (tgt.closest('#kpaPlay')) { toggleKpopAlbum(); return; }
    var kpaStepBtn = tgt.closest('#kpaPrev, #kpaNext');
    if (kpaStepBtn) { stepKpopAlbum(kpaStepBtn.id === 'kpaNext' ? 1 : -1); return; }
    var kpaVolBtn = tgt.closest('.kpa-vol[data-kpa-vol]');
    if (kpaVolBtn) { setKpaVol(kpaVolBtn.getAttribute('data-kpa-vol')); return; }
    var kpaPill = tgt.closest('.kpa-pill[data-kpa-track]');
    if (kpaPill) { selectKpopAlbum(Number(kpaPill.getAttribute('data-kpa-track')) || 0, true); return; }
    if (tgt.closest('#kpaAuto')) { toggleKpaAuto(); return; }
    var kpaLangBtn = tgt.closest('.kpa-lang[data-kpa-lang]');
    if (kpaLangBtn) { toggleKpaLang(kpaLangBtn.getAttribute('data-kpa-lang')); return; }

    var packPlayBtn = tgt.closest('.pack-play');
    if (packPlayBtn) { playPack(packPlayBtn); return; }

    /* 💼 Business 140 · 😂 Humor 300 · 🔄 Literal 200 — category pills */
    var bizCatPill = tgt.closest('#bizPills .pill');
    if (bizCatPill) { bizFilter = bizCatPill.getAttribute('data-biz-cat') || 'all'; resetShown('business'); renderBusiness(); return; }
    var humCatPill = tgt.closest('#humPills .pill');
    if (humCatPill) { humFilter = humCatPill.getAttribute('data-hum-cat') || 'all'; resetShown('humor'); renderHumor(); return; }
    var litCatPill = tgt.closest('#litPills .pill');
    if (litCatPill) { litFilter = litCatPill.getAttribute('data-lit-cat') || 'all'; resetShown('literal'); renderLiteral(); return; }
    /* 💘 Love & Rizz 200 — category pills */
    var loveCatPill = tgt.closest('#lovePills .pill');
    if (loveCatPill) { loveFilter = loveCatPill.getAttribute('data-love-cat') || 'all'; resetShown('love'); renderLove(); return; }
    /* 🔗 Glue Words 100 — category pills */
    var connCatPill = tgt.closest('#connPills .pill');
    if (connCatPill) { connFilter = connCatPill.getAttribute('data-conn-cat') || 'all'; resetShown('connectors'); renderConnectors(); return; }
    /* 🎯 Real-Life Korean 570 — category pills */
    var rlCatPill = tgt.closest('#rlPills .pill');
    if (rlCatPill) { rlFilter = rlCatPill.getAttribute('data-rl-cat') || 'all'; resetShown('reallife'); renderRealLife(); return; }
    /* 📱 9:16 emergency wallpaper — download + share */
    if (tgt.closest('#wgDownload')) { wgDownload(); return; }
    if (tgt.closest('#wgShare')) { wgShare(); return; }
    /* 🔖 Bookmark + 🔁 3× Loop (before [data-speak] so the loop button never triggers a single play) */
    var bmBtn = tgt.closest('[data-bm]');
    if (bmBtn) { toggleBookmark(bmBtn.getAttribute('data-bm')); return; }
    var loopBtn = tgt.closest('[data-loop-speak]');
    if (loopBtn) { playLoop(loopBtn); return; }

    /* 🎭 Nunchi · Tone Slider (inside #panel-tone) — placed before [data-speak] so row taps select a tone while play taps still speak */
    var toneCatPill = tgt.closest('#tonePills .pill');
    if (toneCatPill) { toneFilter = toneCatPill.getAttribute('data-tone-cat') || 'all'; resetShown('tone'); renderTone(); return; }
    var placePill = tgt.closest('#placesPills .pill');
    if (placePill) { placesFilter = placePill.getAttribute('data-place-region') || 'all'; renderPlaces(); return; }
    var kfoodPill = tgt.closest('#kfoodPills .pill');
    if (kfoodPill) { kfoodFilter = kfoodPill.getAttribute('data-kfood-cat') || 'all'; renderKfood(); return; }
    var toneViewBtn = tgt.closest('.tone-view[data-tone-view]');
    if (toneViewBtn) { toneView = toneViewBtn.getAttribute('data-tone-view') === 'compare' ? 'compare' : 'slider'; renderTone(); return; }
    var toneStop = tgt.closest('.tone-stop[data-tone-set]');
    if (toneStop) { setToneLevel(toneStop.getAttribute('data-tone-set'), Number(toneStop.getAttribute('data-tone-level'))); return; }
    var toneRow = tgt.closest('.tone-cmp-row[data-tone-level]');
    if (toneRow && !tgt.closest('[data-speak]')) { setToneLevel(toneRow.getAttribute('data-tone-row'), Number(toneRow.getAttribute('data-tone-level'))); return; }

    var hgConBtn = tgt.closest('[data-hg-con]');
    if (hgConBtn) { hgCon = hgConBtn.getAttribute('data-hg-con'); renderHangul(); hgPlaySyllable(); return; }

    var hgVowBtn = tgt.closest('[data-hg-vow]');
    if (hgVowBtn) { hgVow = hgVowBtn.getAttribute('data-hg-vow'); renderHangul(); hgPlaySyllable(); return; }

    var hgOptBtn = tgt.closest('[data-hg-opt]');
    if (hgOptBtn) { hgAnswer(Number(hgOptBtn.getAttribute('data-hg-opt'))); return; }

    var hgNextBtn = tgt.closest('[data-hg-next]');
    if (hgNextBtn) { hgNext(); return; }

    var hgAgainBtn = tgt.closest('[data-hg-again]');
    if (hgAgainBtn) { hgResetQuiz(); return; }

    var cmpToggle = tgt.closest('[data-cmp-toggle]');
    if (cmpToggle) {
      var cmpCard = cmpToggle.closest('.cmp-card');
      if (cmpCard && cmpCard.classList.contains('is-locked')) { openPro('compare'); return; }
      toggleCompare(Number(cmpToggle.getAttribute('data-cmp-toggle')));
      return;
    }

    var repAgain = tgt.closest('[data-rep-again]');
    if (repAgain) { rep.complete = false; rep.step = 1; renderRepeat(); return; }

    var repPlayBtn = tgt.closest('[data-rep-play]');
    if (repPlayBtn) { repPlay(parseFloat(repPlayBtn.getAttribute('data-rep-play'))); return; }

    var repSkipBtn = tgt.closest('[data-rep-skip]');
    if (repSkipBtn) { repSkip(); return; }

    var repMicBtn = tgt.closest('[data-rep-mic]');
    if (repMicBtn) { startMic(); return; }

    var repSaidBtn = tgt.closest('[data-rep-said]');
    if (repSaidBtn) { completeRepeat(); return; }

    var repBtn = tgt.closest('[data-repeat]');
    if (repBtn) { ev.preventDefault(); openRepeat(repBtn.getAttribute('data-repeat')); return; }

    if (tgt.closest('#proTopBtn')) { openPro(); return; }
    if (tgt.closest('.kit-card.is-locked')) { openPro('kit'); return; }
    var proOpen = tgt.closest('[data-pro-open]');
    if (proOpen) { openPro(proOpen.getAttribute('data-pro-open') || null); return; }

    var priceCard = tgt.closest('.price-card');
    if (priceCard) { selectPlan(priceCard.getAttribute('data-plan')); return; }

    if (tgt.closest('#proCtaBtn') || tgt.closest('#restoreBtn') || tgt.closest('#manageBtn')) { showToast(t('soonToast')); return; }

    var spk = tgt.closest('[data-speak]');
    if (spk) { stopLoop(); playFromButton(spk); return; }

    /* 🃏 Vocab flashcard 3.0: shuffle · auto-play · Hands-Free · flip + prev/next (after [data-speak] so the TTS button inside the card stays a TTS tap) */
    if (tgt.closest('[data-vocab-flash-shuffle]')) { toggleVocFlashShuffle(); return; }
    if (tgt.closest('[data-vocab-flash-auto]')) { toggleVocFlashAuto(); return; }
    if (tgt.closest('[data-vocab-flash-hf]')) { if (vocFlashAuto) stopVocabFlashAuto(); hfOpen(); return; }
    var vFlip = tgt.closest('[data-vocab-flip]');
    if (vFlip) { if (Date.now() - vocLastSwipeAt < 350) return; flipVocabCard(); return; }
    if (tgt.closest('[data-vocab-prev]')) { stepVocabFlash(-1); return; }
    if (tgt.closest('[data-vocab-next]')) { stepVocabFlash(1); return; }
  });

  document.addEventListener('input', function (ev) {
    var tgt = ev.target instanceof Element ? ev.target : null;
    if (!tgt) return;
    var tr = tgt.closest('.tone-range[data-tone-range]');
    if (tr) setToneLevel(tr.getAttribute('data-tone-range'), Number(tr.value));
    if (tgt.id === 'searchInput') onSearchInput();
    if (tgt.id === 'wgAddr') wgDraw();
  });

  document.addEventListener('change', function (ev) {
    var tgt = ev.target instanceof Element ? ev.target : null;
    if (tgt && tgt.matches && tgt.matches('#wgOpts input[data-wg-opt]')) wgDraw();
  });

  document.addEventListener('keydown', function (ev) {
    /* 🃏 Flashcard 3.0 keyboard: ← = Still confused (SRS), → = Got it!, Space = flip */
    var kEl = ev.target instanceof Element ? ev.target : null;
    if ((ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && activeTab === 'vocab' && vocMode === 'flash' && vocReady
        && $('#proModal').hidden && $('#srsModal').hidden && $('#toneQuizModal').hidden && $('#searchModal').hidden) {
      var kTag = kEl ? String(kEl.tagName || '').toLowerCase() : '';
      if (kTag !== 'input' && kTag !== 'textarea' && !(kEl && kEl.isContentEditable)) {
        ev.preventDefault();
        vocFlashSwipe(ev.key === 'ArrowLeft' ? 'left' : 'right');
        return;
      }
    }
    if (ev.key === 'Enter' && ev.target instanceof Element && ev.target.id === 'searchInput') {
      if (searchResults.length) { ev.preventDefault(); searchJump(searchResults[0].tab); }
      return;
    }
    if (ev.key === 'Escape') {
      if (!$('#searchModal').hidden) closeModal('searchModal');
      else if (!$('#repeatModal').hidden) closeModal('repeatModal');
      else if (!$('#proModal').hidden) closeModal('proModal');
      else if (!$('#srsModal').hidden) closeModal('srsModal');
      else if (!$('#toneQuizModal').hidden) closeModal('toneQuizModal');
      else if (hf.open) hfClose();
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      var tgt = ev.target instanceof Element ? ev.target : null;
      if (ev.key === ' ' && activeTab === 'vocab' && vocMode === 'flash' && vocReady
          && !(tgt && tgt.closest && tgt.closest('button, a, input, textarea, select, [contenteditable]'))) {
        ev.preventDefault(); flipVocabCard(); return;
      }
      var tipLock = tgt && tgt.closest('.tip-box.is-locked');
      if (tipLock) { ev.preventDefault(); openPro('tip'); }
      else if (tgt && tgt.closest('.kit-card.is-locked')) { ev.preventDefault(); openPro('kit'); }
      else if (tgt && tgt.closest('.tone-card.is-locked')) { ev.preventDefault(); openPro('tone'); }
      else if (tgt && tgt.closest('.kfood-card.is-locked')) { ev.preventDefault(); openPro('kfood'); }
      else if (tgt && tgt.closest('.parity-card.is-locked')) { ev.preventDefault(); openPro(tgt.closest('.parity-card.is-locked').getAttribute('data-pro-open') || 'business'); }
      else if (tgt && tgt.closest('.place-card.is-locked')) { ev.preventDefault(); openPro('places'); }
      else if (tgt && tgt.closest('.pack-card.is-locked')) { ev.preventDefault(); openPro('cinema'); }
      else if (tgt && tgt.matches && tgt.matches('[data-vocab-flip]')) { ev.preventDefault(); flipVocabCard(); }
    }
  });

  /* ───────── Android hardware back button (@capacitor/app) ─────────
     back → close the open sheet → back to the Real Dialects tab → exit from the home tab. */
  function initBackButton() {
    var C = window.Capacitor;
    if (!isNativeApp() || !C.Plugins || !C.Plugins.App || !C.Plugins.App.addListener) return;
    try {
      C.Plugins.App.addListener('backButton', function () {
        if (!$('#searchModal').hidden) { closeModal('searchModal'); return; }
        if (!$('#proModal').hidden) { closeModal('proModal'); return; }
        if (!$('#repeatModal').hidden) { closeModal('repeatModal'); return; }
        if (!$('#srsModal').hidden) { closeModal('srsModal'); return; }
        if (!$('#toneQuizModal').hidden) { closeModal('toneQuizModal'); return; }
        if (activeTab === 'quiz') { setTab(quizReturnTab || 'dialects'); return; }
        if (activeTab === 'vocab') { setTab(vocReturnTab || 'dialects'); return; }
        if (activeTab === 'kit') { setTab(kitReturnTab || 'dialects'); return; }
        if (activeTab !== 'dialects') { setTab('dialects'); return; }
        try {
          if (C.Plugins.App.exitApp) C.Plugins.App.exitApp();
          else if (C.Plugins.App.minimizeApp) C.Plugins.App.minimizeApp();
        } catch (e) {}
      });
    } catch (e) { console.warn('[App] backButton listener failed', e); }
  }

  /* ───────── init ───────── */
  function init() {
    var savedLang = store.get(LS_LANG);
    lang = LANGS.indexOf(savedLang) >= 0 ? savedLang : 'en';
    phonOn = store.get(LS_PHON) !== '0';
    var toggle = $('#phonToggle');
    toggle.checked = phonOn;
    document.body.classList.toggle('phon-off', !phonOn);
    toggle.addEventListener('change', onPhonChange);

    repeatTotal = readRepeatTotal();
    srsLoad();
    applyStaticI18n();
    renderQuest();
    renderRegionPills();
    renderSitPills();
    renderDialects();
    renderCatPills();
    renderSurvival();
    renderCompare();
    renderHangul();
    renderSlang();
    renderCinema();
    renderKpop();
    renderKit();
    initWallpaper();
    initSongPlayer();
    initVocabSongPlayer();
    updateStreakBadge();
    renderQuizBanner();
    updateRepCount();
    document.addEventListener('malpop:quiz-ready', function () { syncQuizLang(); renderQuizBanner(); });
    document.addEventListener('malpop:quiz-complete', function () { renderQuizBanner(); questStep('quiz'); });
    document.addEventListener('malpop:quiz-practice-complete', function () { renderQuizBanner(); questStep('quiz'); });
    document.addEventListener('malpop:quiz-answer', function (ev) {
      var d = ev.detail || {};
      if (!d.correct && d.item) srsAdd(d.item, { wrong: true, toast: t('srsToast') });
    });
    initBackButton();
    bindVocFlashGestures();
  }

  /* ══════════════ AdMob banner (native app only) ══════════════ */
  // MalPop Korean (kr.onvia.malpopkorean) dedicated banner unit — created in AdMob 2026-12-25.
  // App ID ca-app-pub-9415453869852267~2531125995 goes into AndroidManifest via the build input admob_app_id.
  var ADMOB_BANNER_ID = 'ca-app-pub-9415453869852267/9986944187';
  var ADMOB_TESTING = false;
  var admobTried = false;
  function initAdMob() {
    if (admobTried) return;
    var C = window.Capacitor;
    if (!isNativeApp() || !C.Plugins || !C.Plugins.AdMob) return;
    if (isPro()) return; /* Pro removes ads */
    if (!/^ca-app-pub-\d{16}\/\d{10}$/.test(ADMOB_BANNER_ID)) return;
    admobTried = true;
    try {
      var AdMob = C.Plugins.AdMob;
      Promise.resolve(AdMob.initialize({})).then(function () {
        return AdMob.showBanner({
          adId: ADMOB_BANNER_ID,
          adSize: 'BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
          isTesting: ADMOB_TESTING
        });
      }).then(function () {
        document.body.classList.add('admob-on');
      }).catch(function (err) { console.warn('[AdMob]', err); });
    } catch (e) { console.warn('[AdMob] init skipped', e); }
  }

  init();
  window.__malpopKr = {
    getLang: function () { return lang; },
    _patternsReady: function () { return patReady; },
    _ensurePatterns: ensurePatterns,
    _vocabReady: function () { return vocReady; },
    _vocabExtReady: function () { return vocExtReady; },
    _ensureVocab: ensureVocab,
    _vocab: function () { return V; },
    _vocSaved: readVocSaved,
    _vocMode: function () { return { mode: vocMode, filter: vocFilter, limit: vocLimit, flashIdx: vocFlashIdx, flipped: vocFlipped, shuffle: vocFlashShuffle, auto: vocFlashAuto }; },
    _vocabFlash: function () {
      var items = vocFlashItems();
      var it = items[vocFlashIdx] || null;
      var prog = $('#vocabFlashProg'), fill = $('#vocabFlashProgFill');
      return {
        mode: vocMode, filter: vocFilter, total: items.length, idx: vocFlashIdx, flipped: vocFlipped,
        shuffle: vocFlashShuffle, auto: vocFlashAuto, autoTimer: !!vocFlashAutoTimer, swipeBusy: vocSwipeBusy,
        count: $('#vocabFlashCount') ? $('#vocabFlashCount').textContent.trim() : '',
        cur: it ? { id: it.id, ko: it.ko, cat: it.cat, free: !!it.free, unlocked: vocUnlocked(it) } : null,
        firstId: items.length ? items[0].id : null,
        progNow: prog ? Number(prog.getAttribute('aria-valuenow')) : null,
        progMax: prog ? Number(prog.getAttribute('aria-valuemax')) : null,
        progWidth: fill ? fill.style.width : '',
        srsHasCur: it ? srsHas('v:' + it.id) : false
      };
    },
    _vocFlashSwipe: vocFlashSwipe,
    _vocFlashShuffle: toggleVocFlashShuffle,
    _vocFlashAuto: toggleVocFlashAuto,
    _kit: function () { return { pro: isPro(), apps: KIT_APPS.length, groups: KIT_GROUPS.length, lockedCards: document.querySelectorAll('.kit-card.is-locked').length, linkCount: document.querySelectorAll('#kitGroups .kit-link').length, activeTab: activeTab, returnTab: kitReturnTab }; },
    _tone: function () {
      return {
        ready: toneReady, filter: toneFilter, view: toneView, pro: isPro(), activeTab: activeTab,
        total: toneSets().length, shown: shownCount.tone, visibleCards: document.querySelectorAll('#toneList .tone-card').length,
        unlockedCards: document.querySelectorAll('#toneList .tone-card:not(.is-locked)').length, lockedCards: document.querySelectorAll('#toneList .tone-card.is-locked').length,
        sel: Object.assign({}, toneSel), rangeCount: document.querySelectorAll('#toneList .tone-range').length,
        stopCount: document.querySelectorAll('#toneList .tone-stop').length, cmpRows: document.querySelectorAll('#toneList .tone-cmp-row').length
      };
    },
    _places: function () {
      return {
        ready: placesReady, filter: placesFilter, pro: isPro(), activeTab: activeTab,
        total: placesList().length, visibleCards: document.querySelectorAll('#placesList .place-card').length,
        unlockedCards: document.querySelectorAll('#placesList .place-card:not(.is-locked)').length,
        lockedCards: document.querySelectorAll('#placesList .place-card.is-locked').length,
        sampleBadges: document.querySelectorAll('#placesList .pc-sample').length,
        ttsButtons: document.querySelectorAll('#placesList [data-speak]').length,
        mapLinks: document.querySelectorAll('#placesList a.pc-link-map').length,
        klookLinks: document.querySelectorAll('#placesList a[data-affiliate="klook"]').length,
        images: document.querySelectorAll('#placesList .pc-img').length
      };
    },
    _kfood: function () {
      return {
        ready: kfoodReady, filter: kfoodFilter, pro: isPro(), activeTab: activeTab,
        total: kfoodList().length, visibleCards: document.querySelectorAll('#kfoodList .kfood-card').length,
        unlockedCards: document.querySelectorAll('#kfoodList .kfood-card:not(.is-locked)').length,
        lockedCards: document.querySelectorAll('#kfoodList .kfood-card.is-locked').length,
        sampleBadges: document.querySelectorAll('#kfoodList .pc-sample').length,
        ttsButtons: document.querySelectorAll('#kfoodList [data-speak]').length,
        klookLinks: document.querySelectorAll('#kfoodList a[data-affiliate="klook"]').length,
        images: document.querySelectorAll('#kfoodList .pc-img').length
      };
    },
    _parity: function () {
      return {
        biz: { ready: bizReady, filter: bizFilter, pro: isPro(), total: bizList().length, visible: document.querySelectorAll('#bizList .biz-card').length,
          unlocked: document.querySelectorAll('#bizList .biz-card:not(.is-locked)').length, locked: document.querySelectorAll('#bizList .biz-card.is-locked').length,
          samples: document.querySelectorAll('#bizList .parity-sample').length, rows: document.querySelectorAll('#bizList .parity-acts').length,
          loopButtons: document.querySelectorAll('#bizList [data-loop-speak]').length, bmButtons: document.querySelectorAll('#bizList [data-bm]').length,
          srsButtons: document.querySelectorAll('#bizList [data-srs-add]').length },
        hum: { ready: humReady, filter: humFilter, pro: isPro(), total: humList().length, visible: document.querySelectorAll('#humList .hum-card').length,
          unlocked: document.querySelectorAll('#humList .hum-card:not(.is-locked)').length, locked: document.querySelectorAll('#humList .hum-card.is-locked').length,
          samples: document.querySelectorAll('#humList .parity-sample').length, rows: document.querySelectorAll('#humList .parity-acts').length,
          loopButtons: document.querySelectorAll('#humList [data-loop-speak]').length, bmButtons: document.querySelectorAll('#humList [data-bm]').length,
          srsButtons: document.querySelectorAll('#humList [data-srs-add]').length },
        lit: { ready: litReady, filter: litFilter, pro: isPro(), total: litList().length, visible: document.querySelectorAll('#litList .lit-card').length,
          unlocked: document.querySelectorAll('#litList .lit-card:not(.is-locked)').length, locked: document.querySelectorAll('#litList .lit-card.is-locked').length,
          samples: document.querySelectorAll('#litList .parity-sample').length, rows: document.querySelectorAll('#litList .parity-acts').length,
          loopButtons: document.querySelectorAll('#litList [data-loop-speak]').length, bmButtons: document.querySelectorAll('#litList [data-bm]').length,
          srsButtons: document.querySelectorAll('#litList [data-srs-add]').length },
        bookmarks: bmCount(), tab: activeTab,
        shown: { business: shownCount.business, humor: shownCount.humor, literal: shownCount.literal }
      };
    },
    _love: function () {
      return {
        ready: loveReady, filter: loveFilter, pro: isPro(), activeTab: activeTab,
        total: loveList().length, visible: document.querySelectorAll('#loveList .love-card').length,
        unlocked: document.querySelectorAll('#loveList .love-card:not(.is-locked)').length,
        locked: document.querySelectorAll('#loveList .love-card.is-locked').length,
        samples: document.querySelectorAll('#loveList .parity-sample').length,
        rows: document.querySelectorAll('#loveList .parity-acts').length,
        loopButtons: document.querySelectorAll('#loveList [data-loop-speak]').length,
        bmButtons: document.querySelectorAll('#loveList [data-bm]').length,
        srsButtons: document.querySelectorAll('#loveList [data-srs-add]').length,
        pills: document.querySelectorAll('#lovePills .pill').length,
        shown: shownCount.love
      };
    },
    _connectors: function () {
      return {
        ready: connReady, filter: connFilter, pro: isPro(), activeTab: activeTab,
        total: connList().length, visible: document.querySelectorAll('#connList .conn-card').length,
        unlocked: document.querySelectorAll('#connList .conn-card:not(.is-locked)').length,
        locked: document.querySelectorAll('#connList .conn-card.is-locked').length,
        samples: document.querySelectorAll('#connList .parity-sample').length,
        rows: document.querySelectorAll('#connList .parity-acts').length,
        loopButtons: document.querySelectorAll('#connList [data-loop-speak]').length,
        bmButtons: document.querySelectorAll('#connList [data-bm]').length,
        srsButtons: document.querySelectorAll('#connList [data-srs-add]').length,
        pairCards: document.querySelectorAll('#connList .conn-pair').length,
        easyBoxes: document.querySelectorAll('#connList .conn-easy').length,
        exBoxes: document.querySelectorAll('#connList .conn-ex').length,
        pills: document.querySelectorAll('#connPills .pill').length,
        guideRows: document.querySelectorAll('#connGuide .conn-guide-list li').length,
        shown: shownCount.connectors
      };
    },
    _reallife: function () {
      return {
        ready: rlReady, filter: rlFilter, pro: isPro(), activeTab: activeTab,
        total: rlList().length, visible: document.querySelectorAll('#rlList .rl-card').length,
        unlocked: document.querySelectorAll('#rlList .rl-card:not(.is-locked)').length,
        locked: document.querySelectorAll('#rlList .rl-card.is-locked').length,
        samples: document.querySelectorAll('#rlList .parity-sample').length,
        rows: document.querySelectorAll('#rlList .parity-acts').length,
        loopButtons: document.querySelectorAll('#rlList [data-loop-speak]').length,
        bmButtons: document.querySelectorAll('#rlList [data-bm]').length,
        srsButtons: document.querySelectorAll('#rlList [data-srs-add]').length,
        pills: document.querySelectorAll('#rlPills .pill').length,
        guideRows: document.querySelectorAll('#rlGuide .rl-guide-list li').length,
        shown: shownCount.reallife
      };
    },
    _hf: function () {
      return {
        open: hf.open, playing: hf.playing, tab: hf.tab, idx: hf.idx, total: hf.items.length,
        speed: hf.speed, phase: hf.phase, steps: hf.steps.length, activeKind: hf.activeKind,
        started: hf.started, curCounted: hf.curCounted, limitHit: hf.limitHit,
        usedToday: hfUsedToday(), leftToday: hfLeftToday(), maxPerDay: HF_FREE_LINES_PER_DAY,
        meaningSupported: hfMeaningSupported(), meaningSkipped: hf.meaningSkipped,
        stepList: hf.steps.map(function (s) { return { kind: s.kind, rate: s.rate || 0, lang: s.lang || '', text: s.text || '', ms: s.ms || 0 }; }),
        cur: hf.items[hf.idx] ? { ko: hf.items[hf.idx].ko, meaning: hf.items[hf.idx].meaning, id: hf.items[hf.idx].id } : null,
        barHidden: $('#hfBar') ? $('#hfBar').hidden : true,
        barText: ($('#hfBar') && !$('#hfBar').hidden) ? $('#hfBar').innerText : ''
      };
    },
    _hfOpen: hfOpen, _hfClose: hfClose, _hfPlay: hfPlay, _hfPause: hfPause, _hfToggleSpeed: hfToggleSpeed,
    _bookmarks: function () { return Object.keys(readBookmarks()); },
    _loop: function () { return loopState ? { active: true, i: loopState.i, text: loopState.btn ? loopState.btn.getAttribute('data-loop-speak') : '' } : { active: false }; },
    _pLoop: playLoop,
    _wallpaper: function () {
      var cv = $('#wgPreview');
      return {
        ready: wgReady, canvasW: wgCanvas ? wgCanvas.width : 0, canvasH: wgCanvas ? wgCanvas.height : 0,
        previewW: cv ? cv.width : 0, previewH: cv ? cv.height : 0, blob: !!wgBlob, logo: !!wgImg,
        opts: wgOptsSelected(), addr: wgAddrText(), status: ($('#wgStatus') && $('#wgStatus').textContent) || '',
        telLinks: $$('#emgBar a[href^="tel:"]').map(function (a) { return a.getAttribute('href'); })
      };
    },
    _wgDraw: wgDraw,
    _wgDownload: wgDownload,
    _wgShare: wgShare,
    _langs: LANGS,
    _i18n: I18N,
    setLang: setLang,
    setTab: setTab,
    openRepeat: openRepeat,
    openPro: openPro,
    closeModal: closeModal,
    getPack: function () {
      return {
        slang: CAT_SLANG.length,
        cinema: CAT_CINEMA.length,
        kpop: CAT_KPOP.length,
        slangFilter: slangFilter,
        cinemaFilter: cinemaFilter,
        kpopFilter: kpopFilter,
        shown: { dialects: shownCount.dialects, survival: shownCount.survival, patterns: patLimit, compare: shownCount.compare, slang: shownCount.slang, cinema: shownCount.cinema, kpop: shownCount.kpop },
        song: { track: songTrack, playing: !!(songAudio && !songAudio.paused && !songAudio.ended), src: songAudio ? songAudio.src : '', time: songAudio ? songAudio.currentTime : 0 },
        vocabSong: { track: vsTrack, total: VS_SONGS.length, playing: !!(vsAudio && !vsAudio.paused && !vsAudio.ended), ended: !!(vsAudio && vsAudio.ended), src: vsAudio ? vsAudio.src : '', time: vsAudio ? vsAudio.currentTime : 0, dur: vsDuration() },
        kpopAlbum: { ready: kpaReady, track: kpaTrack, total: (KPA && KPA.tracks) ? KPA.tracks.length : 0, vol: kpaVol, visible: kpaVisibleIndices().length, playing: !!(kpaAudio && !kpaAudio.paused && !kpaAudio.ended), ended: !!(kpaAudio && kpaAudio.ended), src: kpaAudio ? kpaAudio.src : '', time: kpaAudio ? kpaAudio.currentTime : 0, dur: kpaDuration(), auto: kpaAuto, lang: { ko: kpaShow.ko, rom: kpaShow.rom, en: kpaShow.en } },
        src: packAudio ? packAudio.src : '',
        rate: packAudio ? packAudio.playbackRate : null,
        paused: packAudio ? packAudio.paused : true,
        playing: !!packBtn
      };
    },
    isPro: isPro,
    _search: function () {
      return {
        open: searchOpen, lang: searchIndexLang, ready: searchAllDataReady(),
        indexed: searchIndex ? searchIndex.length : 0,
        total: searchTotal, shown: searchResults.length, max: SEARCH_MAX,
        modalHidden: $('#searchModal') ? $('#searchModal').hidden : true,
        results: searchResults.slice(0, 12).map(function (e) { return { kind: e.kind, tab: e.tab, id: e.id, ko: e.ko, mean: e.mean, clip: e.clip || null }; })
      };
    },
    _searchQuery: function (q) {
      if (!searchIndex || searchIndexLang !== lang) { searchIndex = buildSearchIndex(); searchIndexLang = lang; }
      var r = runSearchQuery(q);
      return { total: r.total, shown: r.list.length, list: r.list.map(function (e) { return { kind: e.kind, tab: e.tab, id: e.id, ko: e.ko, mean: e.mean, clip: e.clip || null }; }) };
    },
    openSearch: openSearch,
    speak: speakPhrase,
    _sampleAudio: function () { return { count: Object.keys(SAMPLE_AUDIO_MAP).length, base: SAMPLE_AUDIO_BASE, map: SAMPLE_AUDIO_MAP }; },
    _sampleClipFor: sampleClipFor,
    _coreAudio: function () { return { count: Object.keys(CORE_AUDIO_MAP).length, base: CORE_AUDIO_BASE, map: CORE_AUDIO_MAP }; },
    _coreClipFor: sampleClipFor,
    _b2Audio: function () { return { count: Object.keys(B2_AUDIO_MAP).length, base: B2_AUDIO_BASE, dir: B2_AUDIO_DIR, map: B2_AUDIO_MAP }; },
    _b2ClipFor: b2AudioFor,
    toast: showToast,
    t: t,
    tFn: tFn,
    syncQuizLang: syncQuizLang,
    repeatLeftToday: repeatLeftToday,
    _setPro: setProForTest,
    _hangul: function () { return { hasData: !!H, con: hgCon, vow: hgVow, quiz: { idx: hgQuiz.idx, score: hgQuiz.score, answered: hgQuiz.answered, picked: hgQuiz.picked, wrongPick: hgQuiz.wrongPick, done: hgQuiz.done } }; },
    _hangulReset: function () { hgCon = 'ㄱ'; hgVow = 'ㅏ'; hgResetQuiz(); },
    _quest: function () {
      var q = questLoad();
      return {
        date: q.date, listen: q.listen, save: q.save, quiz: q.quiz, done: questDoneList(q), complete: questDoneList(q).length >= 3,
        streak: q.streak, best: q.best, freezes: q.freezes, freezeWeek: q.freezeWeek, calendar: q.calendar,
        dueCount: srsDueList().length, widgetRendered: !!$('#questBar .quest-top'), stepButtons: document.querySelectorAll('#questBar .quest-step').length,
        weekDays: document.querySelectorAll('#questBar .quest-day').length
      };
    },
    _srs: function () {
      var s = srsLoad();
      return {
        total: Object.keys(s.items).length, due: srsDueList().length, dayCount: s.day.count,
        items: Object.keys(s.items).reduce(function (o, id) { var it = s.items[id]; o[id] = { box: it.box, due: it.due, wrong: it.wrong, right: it.right, seen: it.seen, src: it.src, ko: it.ko }; return o; }, {}),
        modalHidden: $('#srsModal') ? $('#srsModal').hidden : true,
        session: srsSession ? { queue: srsSession.queue.length, idx: srsSession.idx, revealed: srsSession.revealed, rated: srsSession.rated, reviewed: srsSession.reviewed, done: srsSession.done, limitHit: srsSession.limitHit } : null,
        addButtons: document.querySelectorAll('[data-srs-add]').length
      };
    },
    _srsAddKey: srsAddFromKey,
    openSrs: openSrs,
    _tq: function () {
      return {
        ready: toneReady, modalHidden: $('#toneQuizModal') ? $('#toneQuizModal').hidden : true,
        gated: tqState ? !!tqState.gated : null, done: tqState ? !!tqState.done : null, practice: tqState ? !!tqState.practice : null,
        idx: tqState && tqState.queue ? tqState.idx : -1, total: tqState && tqState.queue ? tqState.queue.length : 0,
        answered: tqState ? !!tqState.answered : false, picked: tqState ? tqState.picked : -1, correct: tqState ? tqState.correct : 0,
        day: readTqDay(), optionCount: document.querySelectorAll('#tqStage [data-tq-pick]').length,
        current: (tqState && tqState.queue && tqState.queue[tqState.idx]) ? {
          key: tqState.queue[tqState.idx].key, mode: tqState.queue[tqState.idx].mode, target: tqState.queue[tqState.idx].target,
          set: tqState.queue[tqState.idx].set.id, opts: (tqState.queue[tqState.idx].opts || []).slice(), answered: !!tqState.answered, picked: tqState.picked
        } : null
      };
    },
    openToneQuiz: openToneQuiz,
    ADMOB_BANNER_ID: ADMOB_BANNER_ID,
    initAdMob: initAdMob
  };
  initAdMob();
})();
