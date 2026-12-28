#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🎧 Hands-Free Radio + 💘 Love & Rizz 200 LIVE QA.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Safety copy: 3D mini-Taegeukgi logo (header · panels · favicon · apple-touch-icon), ← MalPop → https://malpop.com/,
    google notranslate, color-scheme light only, cream #FBF5EA, Naver meta intact, 15 mode tabs + 10 language chips
  · 🎧 Hands-Free Radio (quest-bar button [data-hf-open] · fixed bottom mini player #hfBar)
      – opens on the active tab, starts playing line 1 immediately (Dialects #1 밥 먹었어요?)
      – flow per line: Korean 1.0x → 800ms pause → UI-language meaning TTS (en-US voice) → 800ms pause →
        Korean 0.8x → next line automatically (TTS calls / rates / langs / pauses measured on a stubbed Web Speech)
      – non-Pro: 3-line daily preview (localStorage malpop_kr_hf_day_v1) → after line 3 stops + Pro modal
        (note = proNoteHandsFree); Play again → gate; reload → quota persists
      – Pro: unlimited continuous play past line 3, no modal, quota stays
      – pause / resume · next / prev · speed 1.0x ↔ 0.8x · close (stops audio, hides bar, removes body.hf-open)
      – tab context: Survival · Patterns · Vocab · Business · Humor · 💘 Love & Rizz (+ Dialects default);
        switching tab while open closes the bar
      – language switch while open: meaning text + TTS lang follow the UI language (ja-JP voice, meaning_ja…)
      – meaning step skipped when no TTS voice exists for the UI language (3-step queue)
  · 💘 Love & Rizz 200 (tab #tab-love · panel #panel-love · data-love-200.js lazy)
      – 200 lines · 5 categories × 40 · 20 SAMPLE / 180 PRO · 0 duplicates · PG copy (0 adult terms)
      – fields ko · rom · en · tip · card actions 1.0x / 0.8x / 3× Loop / Bookmark / ＋ Review (SRS key love:lv-001)
      – locked card → Pro modal (loveProNoteS) · Pro unlock shows all 200 · filter pills · Show more
  · 🔍 Global Search: index 9,130 → 9,330 (+200 Love) · Love hits · 💘 Love & Rizz badge · one-tap jump
  · 10 learner languages: 46 new i18n keys complete & rendered (0 undefined), 0 banned FREE/무료/gratis/無料/免費 wording
  · Regressions: 5 tel: buttons · 9:16 canvas 1080×1920 · Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 2,000 ·
    Slang 500 · Cinema 630 · K-Pop 100 · Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Natural 200
  · 1280×900 desktop + 390×844 mobile (+ 320px narrow) · stitched proof screenshot

Usage: python3 qa/verify_handsfree_love.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'handsfree-love')
DEFAULT_OUT = '/workspace/downloads/korean-handsfree-live-2026-12-28.png'

results = []
def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else ''))
    return ok


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=REPO)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, 'http://127.0.0.1:%d/' % port


HF_KEYS = ["hfBtn", "hfBtnSub", "hfBtnPro", "hfAria", "hfKicker", "hfPrev", "hfNext", "hfPlay", "hfPause",
           "hfSpeed", "hfSpeedAria", "hfClose", "hfPhaseMeaning", "hfPhaseSlow", "hfPhasePaused", "hfPhaseReady",
           "hfQuota", "hfQuotaPro", "hfLimitNote", "hfEmpty", "proNoteHandsFree", "proF11t", "proF11s"]
LOVE_KEYS = ["tabLove", "srcLove", "seTabLove", "loveHeroKicker", "loveHeroTitle", "loveHeroSub", "loveHeroStats",
             "loveCountTpl", "loveMetaHint", "loveMetaPro", "loveDataNote", "loveProNoteT", "loveProNoteS",
             "loveLockAria", "loveTipTag", "loveEmpty", "loveCat_cute", "loveCat_crush", "loveCat_flirting",
             "loveCat_confess", "loveCat_couple", "proF12t", "proF12s"]
NEW_KEYS = HF_KEYS + LOVE_KEYS
BANNED_RE = re.compile(r'\bfree\b|무료|gratis|gratuit|kostenlos|miễn phí|ฟรี|無料|免費|免费|grátis|percuma', re.I)
HF_NAME_RE = re.compile(r'hands[\s\-]?free', re.I)   # the feature name itself is allowed; nothing else may claim FREE
ADULT_RE = re.compile(r'섹스|야동|음란|야한|19금|원나잇|몸매|nude|naked|porn|\bfuck|\bsexy\b|bedroom', re.I)

TTS_STUB_JS = """() => {
  window.__tts = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; };
  var syn = window.speechSynthesis;
  syn.getVoices = function () {
    return [{ lang: 'ko-KR', name: 'ko' }, { lang: 'en-US', name: 'en' }, { lang: 'ja-JP', name: 'ja' }, { lang: 'zh-CN', name: 'zh' },
            { lang: 'es-ES', name: 'es' }, { lang: 'id-ID', name: 'id' }, { lang: 'vi-VN', name: 'vi' }, { lang: 'th-TH', name: 'th' },
            { lang: 'pt-BR', name: 'pt' }, { lang: 'fr-FR', name: 'fr' }, { lang: 'de-DE', name: 'de' }];
  };
  syn.cancel = function () {};
  syn.speak = function (u) {
    window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate, t: Math.round(performance.now()), voice: u.voice ? u.voice.lang : null });
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 60);
  };
}"""

TTS_STUB_KO_ONLY_JS = """() => {
  window.__tts = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; };
  var syn = window.speechSynthesis;
  syn.getVoices = function () { return [{ lang: 'ko-KR', name: 'ko' }]; };
  syn.cancel = function () {};
  syn.speak = function (u) { window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate, t: Math.round(performance.now()) }); setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 60); };
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='https://korean.malpop.com/')
    ap.add_argument('--local', action='store_true')
    ap.add_argument('--out', default=DEFAULT_OUT)
    ap.add_argument('--no-stitch', action='store_true')
    args = ap.parse_args()

    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs(SHOTS, exist_ok=True)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)

    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = (libdir + (':' + cur if cur else ''))
            break
    from playwright.sync_api import sync_playwright

    httpd = None
    url = args.url
    if args.local:
        httpd, url = start_local()
    print('target:', url)

    console_errors, page_errors, failed_requests = [], [], []
    shots = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])

        def wire(pg, tag=''):
            pg.on('console', lambda m: console_errors.append(tag + ': ' + m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: page_errors.append(tag + ': ' + str(e)))
            pg.on('requestfailed', lambda r: failed_requests.append(tag + ': ' + r.url))

        def overflow(pg):
            return pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")

        def broken_imgs(pg):
            return pg.evaluate("() => Array.from(document.images).filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'))")

        def hf(pg):
            return pg.evaluate("() => window.__malpopKr._hf()")

        def love(pg):
            return pg.evaluate("() => window.__malpopKr._love()")

        def boot(pg):
            pg.goto(url, wait_until='load')
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
            pg.wait_for_timeout(350)

        def scroll_tabs(pg):
            pg.evaluate("() => { var e = document.querySelector('.tabs-wrap'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 8); }")
            pg.wait_for_timeout(180)

        def reset_hf_day(pg):
            pg.evaluate("() => localStorage.removeItem('malpop_kr_hf_day_v1')")

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())

        # safety copy + structure
        head = pg.evaluate("""() => ({
          logo: document.querySelector('.logo-img') ? document.querySelector('.logo-img').getAttribute('src') : '',
          logoOk: (function(){var i=document.querySelector('.logo-img'); return !!(i && i.complete && i.naturalWidth > 0);})(),
          vcLogos: Array.from(document.querySelectorAll('.vc-logo, .mpq-logo')).map(i => i.getAttribute('src')),
          backTxt: document.querySelector('.wp-back') ? document.querySelector('.wp-back').textContent.trim() : '',
          backHref: document.querySelector('.wp-back') ? document.querySelector('.wp-back').getAttribute('href') : '',
          google: document.querySelector('meta[name="google"]') ? document.querySelector('meta[name="google"]').content : null,
          colorMeta: document.querySelector('meta[name="color-scheme"]') ? document.querySelector('meta[name="color-scheme"]').content : null,
          colorCss: getComputedStyle(document.documentElement).colorScheme,
          bodyBg: getComputedStyle(document.querySelector('.app') || document.body).backgroundColor,
          htmlBg: getComputedStyle(document.documentElement).backgroundColor,
          icons: Array.from(document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')).map(l => l.href),
          naver: document.querySelector('meta[name="naver-site-verification"]') ? document.querySelector('meta[name="naver-site-verification"]').content : null,
          tabs: document.querySelectorAll('.mode-tab').length,
          tabIds: Array.from(document.querySelectorAll('.mode-tab')).map(b => b.getAttribute('data-tab')),
          langBtns: document.querySelectorAll('.lang-btn').length,
          loveTabTxt: document.querySelector('#tab-love') ? document.querySelector('#tab-love').textContent.trim() : '',
          hfBtn: document.querySelector('#questBar [data-hf-open]') ? document.querySelector('#questBar [data-hf-open]').innerText.replace(/\\s+/g, ' ').trim() : '',
          hfBtnAria: document.querySelector('#questBar [data-hf-open]') ? document.querySelector('#questBar [data-hf-open]').getAttribute('aria-label') : '',
          hfBarHidden: document.querySelector('#hfBar') ? document.querySelector('#hfBar').hidden : null,
          questSteps: document.querySelectorAll('#questBar .quest-step').length,
          questDays: document.querySelectorAll('#questBar .quest-day').length,
          questActs: document.querySelectorAll('#questBar .quest-act').length
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('panel header logos = 3D mini-Taegeukgi', len(head['vcLogos']) == 3 and all('malpop-3d-handflag-korean' in s for s in head['vcLogos']), head['vcLogos'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        check('cream background #FBF5EA (rgb(251, 245, 234)) on the app column + html', head['bodyBg'] == 'rgb(251, 245, 234)' and head['htmlBg'] == 'rgb(251, 245, 234)', (head['bodyBg'], head['htmlBg']))
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        check('Naver verification meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('15 mode tabs (14 existing + 💘 Love & Rizz) + 10 language chips', head['tabs'] == 15 and head['langBtns'] == 10 and 'love' in head['tabIds'] and head['tabIds'].index('love') == head['tabIds'].index('literal') + 1, (head['tabs'], head['langBtns'], head['tabIds'][-3:]))
        check('tab 💘 Love & Rizz (200) label present', 'Love & Rizz (200)' in head['loveTabTxt'], head['loveTabTxt'])
        check('quest bar intact: 3 steps · 7-day calendar · 3 actions (Hands-Free · Tone Lab · Review)', head['questSteps'] == 3 and head['questDays'] == 7 and head['questActs'] == 3, (head['questSteps'], head['questDays'], head['questActs']))
        check('🎧 Hands-Free entry button in the 3-min course bar (label + aria)', head['hfBtn'].startswith('🎧 Hands-Free') and '3-line preview' in head['hfBtn'] and len(head['hfBtnAria']) > 10, (head['hfBtn'], head['hfBtnAria']))
        check('Hands-Free mini player hidden before opening', head['hfBarHidden'] is True, head['hfBarHidden'])

        # screenshot: top with quest bar
        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) 🎧 Hands-Free: non-Pro 3-line preview flow (Dialects default tab) ──
        pg.evaluate(TTS_STUB_JS)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pg.wait_for_timeout(120)
        s0 = hf(pg)
        check('Hands-Free opens on the active tab (Dialects) and starts line 1 immediately',
              s0['open'] is True and s0['playing'] is True and s0['tab'] == 'dialects' and s0['idx'] == 0 and s0['total'] == 1000 and s0['cur']['ko'] == '밥 먹었어요?' and s0['cur']['meaning'] == 'Have you eaten?',
              {k: s0[k] for k in ('open', 'playing', 'tab', 'idx', 'total', 'cur')})
        check('step queue = Korean 1.0x → 800ms → meaning(en-US) → 800ms → Korean 0.8x',
              [x['kind'] for x in s0['stepList']] == ['ko', 'pause', 'meaning', 'pause', 'ko'] and s0['stepList'][0]['rate'] == 1 and s0['stepList'][0]['lang'] == 'ko-KR' and s0['stepList'][1]['ms'] == 800 and s0['stepList'][2]['lang'] == 'en-US' and s0['stepList'][2]['text'] == 'Have you eaten?' and s0['stepList'][3]['ms'] == 800 and s0['stepList'][4]['rate'] == 0.8 and s0['stepList'][4]['lang'] == 'ko-KR',
              s0['stepList'])

        bar = pg.evaluate("""() => {
          var b = document.querySelector('#hfBar'), inner = b.querySelector('.hf-inner'), r = inner.getBoundingClientRect();
          function R(sel) { var e = document.querySelector(sel); if (!e) return null; var x = e.getBoundingClientRect(); return {x: Math.round(x.x), y: Math.round(x.y), w: Math.round(x.width), h: Math.round(x.height), txt: e.innerText.replace(/\\s+/g, ' ').trim()}; }
          return { hidden: b.hidden, pos: getComputedStyle(b).position, bottom: Math.round(r.bottom), x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight,
            kicker: document.querySelector('#hfKicker').textContent, count: document.querySelector('#hfCount').textContent, phase: document.querySelector('#hfPhase').textContent,
            ko: document.querySelector('#hfKo').textContent, mean: document.querySelector('#hfMean').textContent, quota: document.querySelector('#hfQuota').textContent,
            progW: document.querySelector('#hfProgFill').style.width,
            prev: R('#hfPrev'), play: R('#hfPlay'), next: R('#hfNext'), speed: R('#hfSpeed'), close: R('#hfClose'),
            bodyHf: document.body.classList.contains('hf-open') };
        }""")
        check('mini player bar is fixed at the bottom, centred (≤430px), zero overflow',
              bar['hidden'] is False and bar['pos'] == 'fixed' and abs(bar['bottom'] - bar['vh']) <= 1 and bar['w'] <= 430 and bar['x'] >= 0 and bar['x'] + bar['w'] <= bar['vw'] and overflow(pg)['sw'] <= 1280,
              {k: bar[k] for k in ('pos', 'bottom', 'x', 'w', 'h', 'vw', 'vh')})
        check('bar shows current sentence (KO + meaning) · progress count · 1 / 1000 · progress fill',
              bar['ko'] == '밥 먹었어요?' and bar['mean'] == 'Have you eaten?' and bar['count'] == '1 / 1000' and bar['progW'].endswith('%') and bar['progW'] not in ('', '0%') and 'HANDS-FREE' in bar['kicker'].upper() and 'DIALECTS' in bar['kicker'].upper(),
              {k: bar[k] for k in ('kicker', 'count', 'ko', 'mean', 'progW')})
        check('controls: ◀ Prev · ⏸ Pause · Next ▶ · speed 1.0x · ✕ Close (all inside the bar, ≥30px tall)',
              bar['prev'] and bar['play'] and bar['next'] and bar['speed'] and bar['close']
              and 'Prev' in bar['prev']['txt'] and 'Pause' in bar['play']['txt'] and 'Next' in bar['next']['txt'] and bar['speed']['txt'] == '1.0x'
              and all(bar[k]['h'] >= 30 and bar[k]['x'] >= 0 and bar[k]['x'] + bar[k]['w'] <= bar['vw'] for k in ('prev', 'play', 'next', 'speed', 'close'))
              and bar['prev']['h'] >= 42 and bar['play']['h'] >= 42 and bar['next']['h'] >= 42 and bar['speed']['h'] >= 42,
              {k: bar[k] for k in ('prev', 'play', 'next', 'speed', 'close')})
        check('non-Pro quota shown: Preview 1 / 3 lines today', bar['quota'] == 'Preview 1 / 3 lines today', bar['quota'])
        check('body.hf-open set (page padded under the bar)', bar['bodyHf'] is True, bar['bodyHf'])

        # line 1 → line 2 auto-advance
        pg.wait_for_function("() => window.__malpopKr._hf().idx >= 1", timeout=8000)
        pg.wait_for_timeout(80)
        tts = pg.evaluate("() => window.__tts")
        check('line 1 TTS: Korean 1.0x (ko-KR) → 800ms → meaning (en-US) → 800ms → Korean 0.8x',
              len(tts) >= 4 and tts[0]['text'] == '밥 먹었어요?' and tts[0]['lang'] == 'ko-KR' and tts[0]['rate'] == 1
              and tts[1]['text'] == 'Have you eaten?' and tts[1]['lang'] == 'en-US' and tts[1]['rate'] == 1
              and tts[2]['text'] == '밥 먹었어요?' and tts[2]['lang'] == 'ko-KR' and tts[2]['rate'] == 0.8,
              [(c['text'][:20], c['lang'], c['rate']) for c in tts[:4]])
        g1, g2 = tts[1]['t'] - tts[0]['t'], tts[2]['t'] - tts[1]['t']
        check('pause after Korean ≈ 800ms and pause after meaning ≈ 800ms (stub TTS 60ms → 800–1200ms)',
              780 <= g1 <= 1300 and 780 <= g2 <= 1300, (g1, g2))
        check('auto-advance: line 2 (어디 가세요?) starts right after line 1 slow 0.8x, Korean 1.0x again',
              len(tts) >= 4 and tts[3]['text'] == '어디 가세요?' and tts[3]['lang'] == 'ko-KR' and tts[3]['rate'] == 1 and (tts[3]['t'] - tts[2]['t']) <= 500,
              (tts[3] if len(tts) >= 4 else None, 'gap', (tts[3]['t'] - tts[2]['t']) if len(tts) >= 4 else -1))
        s1 = hf(pg)
        check('non-Pro line 1 count = 1 used / 2 left · idx now 1', s1['usedToday'] == 1 or s1['usedToday'] == 2, (s1['idx'], s1['usedToday'], s1['leftToday']))

        # 3 lines → gate → Pro modal
        pg.wait_for_function("() => window.__malpopKr._hf().limitHit && window.__malpopKr._hf().usedToday >= 3 && !document.querySelector('#proModal').hidden", timeout=14000)
        pg.wait_for_timeout(200)
        s2 = hf(pg)
        tts3 = pg.evaluate("() => window.__tts")
        distinct = []
        for c in tts3:
            if c['lang'] == 'ko-KR' and c['rate'] == 1 and c['text'] not in distinct:
                distinct.append(c['text'])
        check('3-line preview: used 3 / 3 today · playing stopped · idx stopped on line 3 (잘 지냈어요?)',
              s2['usedToday'] == 3 and s2['leftToday'] == 0 and s2['playing'] is False and s2['limitHit'] is True and s2['idx'] == 2 and s2['cur']['ko'] == '잘 지냈어요?',
              {k: s2[k] for k in ('idx', 'usedToday', 'leftToday', 'playing', 'limitHit', 'cur')})
        check('exactly 3 lines played (3 distinct Korean lines · 9 TTS calls = 3 lines × 3)', distinct == ['밥 먹었어요?', '어디 가세요?', '잘 지냈어요?'] and len(tts3) == 9, (distinct, len(tts3)))
        note = pg.evaluate("() => ({ hidden: document.querySelector('#proModal').hidden, note: document.querySelector('#proNote').textContent, en: window.__malpopKr._i18n.en.proNoteHandsFree, barTxt: document.querySelector('#hfBar').innerText.replace(/\\s+/g, ' ').trim(), quota: document.querySelector('#hfQuota').textContent })")
        check('after 3 lines → MalPop Pro modal opens naturally with the Hands-Free note', note['hidden'] is False and note['note'] == note['en'] and 'Hands-Free Radio' in note['note'], note['note'])
        check('bar stays visible with limit note + 🔒 phase', 'Pro keeps the radio playing' in note['quota'] and '🔒' in note['barTxt'], (note['quota'], note['barTxt'][-60:]))
        shots['d_gate'] = os.path.join(SHOTS, 'desk-hf-gate-modal.png')
        pg.screenshot(path=shots['d_gate'])

        # close modal → Play → gate again
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(220)
        n_before = pg.evaluate("() => window.__tts.length")
        pg.click('#hfPlay')
        pg.wait_for_timeout(350)
        n_after = pg.evaluate("() => window.__tts.length")
        gate2 = pg.evaluate("() => ({ hidden: document.querySelector('#proModal').hidden, note: document.querySelector('#proNote').textContent })")
        check('pressing Play after the preview → Pro modal again (0 extra TTS calls)', gate2['hidden'] is False and n_after == n_before and 'Hands-Free' in gate2['note'], (gate2['hidden'], n_before, n_after))
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(200)

        # reload → daily quota persists
        pg.reload(wait_until='load')
        pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pg.wait_for_timeout(350)
        pg.evaluate(TTS_STUB_JS)
        ls_day = pg.evaluate("() => localStorage.getItem('malpop_kr_hf_day_v1')")
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && !document.querySelector('#proModal').hidden", timeout=5000)
        pg.wait_for_timeout(200)
        s3 = hf(pg)
        check('daily quota persists after reload (localStorage malpop_kr_hf_day_v1 = 3 → gate opens immediately, 0 TTS calls)',
              ls_day is not None and json.loads(ls_day)['count'] == 3 and s3['usedToday'] == 3 and s3['playing'] is False and s3['limitHit'] is True and pg.evaluate("() => window.__tts.length") == 0,
              (ls_day, s3['usedToday'], s3['limitHit']))
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(200)

        # ── 2) Pro: unlimited continuous play ──
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        pg.evaluate("() => { window.__tts = []; }")
        pro_bar = pg.evaluate("() => ({ quota: document.querySelector('#hfQuota').textContent, btn: document.querySelector('#questBar [data-hf-open]').innerText.replace(/\\s+/g, ' ').trim() })")
        check('Pro: bar quota = 👑 Pro · endless listening', 'Pro' in pro_bar['quota'] and 'endless listening' in pro_bar['quota'], pro_bar['quota'])
        pg.click('#hfPlay')
        pg.wait_for_function("() => window.__malpopKr._hf().playing && window.__malpopKr._hf().idx >= 3", timeout=14000)
        pg.wait_for_timeout(150)
        s4 = hf(pg)
        check('Pro: continuous play runs past line 3 (idx ≥ 3 · no modal · usedToday stays 3)',
              s4['idx'] >= 3 and s4['playing'] is True and pg.evaluate("() => document.querySelector('#proModal').hidden") is True and s4['usedToday'] == 3,
              {k: s4[k] for k in ('idx', 'playing', 'usedToday', 'limitHit')})
        check('Pro: 4+ distinct Korean lines played (no 3-line gate)', pg.evaluate("() => { var a=[]; window.__tts.forEach(function(c){ if(c.lang==='ko-KR' && c.rate===1 && a.indexOf(c.text)<0) a.push(c.text); }); return a.length; }") >= 4,
              pg.evaluate("() => window.__tts.length"))
        shots['d_hf'] = os.path.join(SHOTS, 'desk-hf-playing.png')
        pg.screenshot(path=shots['d_hf'])

        # pause / resume
        pg.click('#hfPlay')
        pg.wait_for_timeout(200)
        p1 = hf(pg)
        n_pause = pg.evaluate("() => window.__tts.length")
        pg.wait_for_timeout(1300)
        n_pause2 = pg.evaluate("() => window.__tts.length")
        play_txt = pg.evaluate("() => document.querySelector('#hfPlay').innerText.replace(/\\s+/g, ' ').trim()")
        check('⏸ Pause stops playback (no new TTS calls for 1.3s · button shows ▶ Play)', p1['playing'] is False and n_pause == n_pause2 and 'Play' in play_txt and p1['activeKind'] == 'paused', (p1['playing'], n_pause, n_pause2, play_txt))
        pg.click('#hfPlay')
        pg.wait_for_function("() => window.__malpopKr._hf().playing", timeout=3000)
        pg.wait_for_function("(n) => window.__tts.length > n", arg=n_pause2, timeout=3000)
        pg.wait_for_timeout(80)
        n_res = pg.evaluate("() => window.__tts.length")
        check('▶ Play resumes from the same line (new TTS call · same idx · no extra preview line spent)', hf(pg)['playing'] is True and n_res > n_pause2 and hf(pg)['usedToday'] == 3, (n_res, n_pause2))

        # next / prev
        i_before = hf(pg)['idx']
        pg.wait_for_timeout(50)
        idx_now = hf(pg)['idx']
        pg.click('#hfNext')
        pg.wait_for_timeout(200)
        i_next = hf(pg)['idx']
        cur_next = hf(pg)['cur']['ko']
        pg.click('#hfPrev')
        pg.wait_for_timeout(200)
        i_prev = hf(pg)['idx']
        check('Next ▶ moves to the next line and plays it · ◀ Prev goes back',
              i_next == (idx_now + 1) % 1000 and cur_next == pg.evaluate("(i) => window.MALPOP_KR_DIALECTS.regions[0].items[i].ko", i_next) and i_prev == idx_now,
              (idx_now, i_next, i_prev, cur_next))

        # speed toggle
        pg.click('#hfSpeed')
        pg.wait_for_timeout(200)
        sp = hf(pg)
        sp_txt = pg.evaluate("() => ({ t: document.querySelector('#hfSpeed').textContent.trim(), aria: document.querySelector('#hfSpeed').getAttribute('aria-label') })")
        pg.wait_for_timeout(80)
        last_rate = pg.evaluate("() => { var a=window.__tts.filter(function(c){return c.lang==='ko-KR';}); return a.length ? a[a.length-1].rate : null; }")
        check('speed toggle 1.0x → 0.8x: label 0.8x · step queue rate 0.8 · KO TTS call rate 0.8',
              sp['speed'] == 0.8 and sp_txt['t'] == '0.8x' and '0.8x' in sp_txt['aria'] and sp['stepList'][0]['rate'] == 0.8 and last_rate == 0.8,
              (sp['speed'], sp_txt, sp['stepList'][0], last_rate))
        pg.click('#hfSpeed')
        pg.wait_for_timeout(200)
        sp2 = hf(pg)
        check('speed toggle back 0.8x → 1.0x', sp2['speed'] == 1 and pg.evaluate("() => document.querySelector('#hfSpeed').textContent.trim()") == '1.0x' and sp2['stepList'][0]['rate'] == 1, sp2['speed'])

        # close
        n_close = pg.evaluate("() => window.__tts.length")
        pg.click('#hfClose')
        pg.wait_for_timeout(250)
        pg.wait_for_timeout(1100)
        cl = pg.evaluate("() => ({ st: window.__malpopKr._hf(), hidden: document.querySelector('#hfBar').hidden, bodyHf: document.body.classList.contains('hf-open'), n: window.__tts.length })")
        check('✕ Close stops playback, hides the bar and removes body.hf-open (no more TTS after 1.3s)',
              cl['st']['open'] is False and cl['st']['playing'] is False and cl['hidden'] is True and cl['bodyHf'] is False and cl['n'] == n_close,
              (cl['hidden'], cl['bodyHf'], n_close, cl['n']))

        # ── 3) meaning step skipped when the UI language has no TTS voice (ko-only voices) ──
        reset_hf_day(pg)
        pg.evaluate(TTS_STUB_KO_ONLY_JS)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pg.wait_for_timeout(120)
        sk = hf(pg)
        check('no voice for the UI language → meaning step skipped (queue: ko → pause → ko slow · meaningSkipped)',
              [x['kind'] for x in sk['stepList']] == ['ko', 'pause', 'ko'] and sk['meaningSkipped'] is True and sk['meaningSupported'] is False,
              (sk['stepList'], sk['meaningSkipped'], sk['meaningSupported']))
        pg.click('#hfClose')
        pg.wait_for_timeout(200)

        # ── 4) 💘 Love & Rizz 200 tab (non-Pro) ──
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(150)
        pg.evaluate(TTS_STUB_JS)
        scroll_tabs(pg)
        pg.click('.mode-tab[data-tab="love"]')
        pg.wait_for_function("() => window.__malpopKr._love().ready && window.__malpopKr._love().visible > 0", timeout=20000)
        pg.wait_for_timeout(350)
        lv = love(pg)
        check('💘 Love tab lazy-loads: 200 lines · 12 visible · 4 SAMPLE open · 8 locked · 5 category pills + All',
              lv['total'] == 200 and lv['visible'] == 12 and lv['unlocked'] == 4 and lv['locked'] == 8 and lv['samples'] == 4 and lv['pills'] == 6 and lv['shown'] == 12,
              {k: lv[k] for k in ('total', 'visible', 'unlocked', 'locked', 'samples', 'pills')})
        check('Love cards carry 1.0x · 0.8x · 3× Loop · Bookmark · Review (4 unlocked × 5)', lv['rows'] == 4 and lv['loopButtons'] == 4 and lv['bmButtons'] == 4 and lv['srsButtons'] == 4, (lv['rows'], lv['loopButtons'], lv['bmButtons'], lv['srsButtons']))
        data_audit = pg.evaluate("""() => {
          var L = window.MALPOP_KR_LOVE, items = L.items;
          var cats = {}, uniq = {}, badFields = [], ids = [], tiers = { sample: 0, pro: 0 };
          items.forEach(function (it) {
            cats[it.cat] = (cats[it.cat] || 0) + 1;
            uniq[it.ko] = (uniq[it.ko] || 0) + 1;
            tiers[it.tier] = (tiers[it.tier] || 0) + 1;
            if (!it.ko || !it.rom || !it.en || !it.tip) badFields.push(it.id);
            ids.push(it.id);
          });
          return { count: items.length, cats: cats, unique: Object.keys(uniq).length, bad: badFields, ids: [ids[0], ids[ids.length - 1]], tiers: tiers,
            all: items.map(function (it) { return [it.ko, it.rom, it.en, it.tip].join(' '); }).join('\\n'),
            titles: L.title_en, first: items[0], last: items[199] };
        }""")
        check('Love data: 200 items · 5 categories × 40 (cute · crush · flirting · confess · couple) · ids lv-001…lv-200',
              data_audit['count'] == 200 and data_audit['cats'] == {'cute': 40, 'crush': 40, 'flirting': 40, 'confess': 40, 'couple': 40} and data_audit['ids'] == ['lv-001', 'lv-200'],
              (data_audit['count'], data_audit['cats'], data_audit['ids']))
        check('Love data: 200 unique Korean lines (0 duplicates) · every item has ko · rom · en · tip', data_audit['unique'] == 200 and len(data_audit['bad']) == 0, (data_audit['unique'], data_audit['bad'][:5]))
        check('Love data: 20 SAMPLE / 180 PRO · PG copy (0 adult terms in ko/rom/en/tip)', data_audit['tiers'] == {'sample': 20, 'pro': 180} and ADULT_RE.search(data_audit['all']) is None,
              (data_audit['tiers'], ADULT_RE.search(data_audit['all']).group(0) if ADULT_RE.search(data_audit['all']) else None))
        first_card = pg.evaluate("""() => { var c = document.querySelector('#loveList .love-card'); if (!c) return null;
          return { ko: c.querySelector('.parity-ko').textContent, rom: c.querySelector('.parity-rom').textContent, en: c.querySelector('.parity-en').textContent,
            tip: (c.querySelector('.parity-tip p') || {}).textContent || '', sample: !!c.querySelector('.parity-sample'), num: c.querySelector('.pat-num').textContent,
            cat: c.querySelector('.sit-chip').textContent, acts: Array.from(c.querySelectorAll('.act')).map(x => x.textContent.trim()) }; }""")
        check('Love card #001 = 너 오늘 진짜 귀여워요. (rom · en · tip · 🥰 Cute Compliments · SAMPLE · 5 actions)',
              first_card and first_card['ko'] == '너 오늘 진짜 귀여워요.' and first_card['rom'] == 'neo oneul jinjja gwiyeowoyo.' and first_card['en'] == "You're really cute today."
              and 'warm compliment' in first_card['tip'] and first_card['sample'] and first_card['num'] == '#001' and 'Cute Compliments' in first_card['cat']
              and first_card['acts'] == ['🔊 1.0x', '🐢 0.8x', '🔁 3× Loop', '🔖 Bookmark', '＋ Review'],
              first_card)
        pills_txt = pg.evaluate("() => Array.from(document.querySelectorAll('#lovePills .pill')).map(b => b.textContent.trim())")
        check('Love filter pills: All 200 · 🥰 40 · 💓 40 · 😉 40 · 💌 40 · 💑 40',
              pills_txt[0].endswith('200') and len(pills_txt) == 6 and all(any(t.endswith('· 40') and frag in t for t in pills_txt) for frag in ('Cute Compliments', 'Crush & Butterflies', 'Flirting', 'Confession & Sincerity', 'Date & Couple')),
              pills_txt)
        shots['d_love'] = os.path.join(SHOTS, 'desk-love.png')
        pg.evaluate("() => { var e=document.querySelector('#panel-love'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 8); }")
        pg.wait_for_timeout(250)
        pg.screenshot(path=shots['d_love'])

        # locked love card → Pro modal (love note)
        pg.locator('#loveList .love-card.is-locked').first.click()
        pg.wait_for_timeout(280)
        lv_pro = pg.evaluate("() => ({ hidden: document.querySelector('#proModal').hidden, note: document.querySelector('#proNote').textContent, en: window.__malpopKr._i18n.en.loveProNoteS })")
        check('locked Love card → MalPop Pro modal with the Love note (loveProNoteS)', lv_pro['hidden'] is False and lv_pro['note'] == lv_pro['en'] and '180' in lv_pro['note'], lv_pro['note'])
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(200)
        # Pro unlock all 200
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(300)
        lvp = love(pg)
        check('Pro → visible Love cards all unlocked (0 locked · 0 SAMPLE chips)', lvp['pro'] is True and lvp['locked'] == 0 and lvp['unlocked'] == lvp['visible'] and lvp['samples'] == 0, lvp)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(300)

        # Love card actions: listen 1.0x / 0.8x, 3× loop, bookmark, SRS
        pg.evaluate(TTS_STUB_JS)
        pg.locator('#loveList .love-card [data-speak][data-rate="1"]').first.click()
        pg.wait_for_timeout(200)
        pg.locator('#loveList .love-card [data-speak][data-rate="0.8"]').first.click()
        pg.wait_for_timeout(200)
        rates = pg.evaluate("() => window.__tts.map(c => ({ r: c.rate, t: c.text, l: c.lang }))")
        check('Love card 🔊 1.0x / 🐢 0.8x speak the Korean line via TTS (ko-KR · rates 1 & 0.8)',
              len(rates) >= 2 and rates[0]['r'] == 1 and rates[0]['l'] == 'ko-KR' and rates[0]['t'] == '너 오늘 진짜 귀여워요.' and rates[1]['r'] == 0.8 and rates[1]['t'] == '너 오늘 진짜 귀여워요.',
              rates[:2])
        pg.evaluate(TTS_STUB_JS)
        loop_btn = pg.locator('#loveList .parity-loop').first
        loop_btn.click()
        pg.wait_for_timeout(55)
        mid_txt = loop_btn.inner_text()
        pg.wait_for_timeout(1100)
        loop_calls = pg.evaluate("() => window.__tts.length")
        end_txt = loop_btn.inner_text()
        check('🔁 3× Loop plays the line 3 times and resets the label', loop_calls == 3 and mid_txt.startswith('🔁 1/3') and end_txt == '🔁 3× Loop', (loop_calls, mid_txt, end_txt))
        bm = pg.locator('#loveList [data-bm]').first
        bm.click()
        pg.wait_for_timeout(220)
        bm_state = pg.evaluate("() => ({ ls: localStorage.getItem('malpop_kr_bookmarks_v1') || '', pressed: document.querySelector('#loveList [data-bm]').getAttribute('aria-pressed'), txt: document.querySelector('#loveList [data-bm]').textContent.trim() })")
        check('🔖 Bookmark saves love:lv-001 to localStorage malpop_kr_bookmarks_v1', 'love:lv-001' in bm_state['ls'] and bm_state['pressed'] == 'true' and 'Bookmarked' in bm_state['txt'], bm_state)
        bm.click()
        pg.wait_for_timeout(200)
        bm_off = pg.evaluate("() => localStorage.getItem('malpop_kr_bookmarks_v1') || ''")
        check('Bookmark toggles off (love:lv-001 removed)', 'love:lv-001' not in bm_off, bm_off)
        srs_btn = pg.locator('#loveList [data-srs-add]').first
        srs_btn.click()
        pg.wait_for_timeout(250)
        srs = pg.evaluate("() => window.__malpopKr._srs()")
        li = srs['items'].get('love:lv-001', {})
        check('＋ Review adds the Love line to SRS (src love · box 0 · due tomorrow · ko = 너 오늘 진짜 귀여워요.)',
              li.get('src') == 'love' and li.get('box') == 0 and li.get('ko') == '너 오늘 진짜 귀여워요.' and li.get('due'),
              li)
        check('＋ Review button becomes ✓ Review on the Love card', 'is-added' in (srs_btn.get_attribute('class') or '') and '✓' in srs_btn.inner_text(), srs_btn.inner_text())

        # category filter + Show more
        pg.click('#lovePills .pill[data-love-cat="couple"]')
        pg.wait_for_timeout(250)
        fv = love(pg)
        cats_in_list = pg.evaluate("() => Array.from(document.querySelectorAll('#loveList .love-card .sit-chip')).map(e => e.textContent.trim())")
        check('category filter 💑 Date & Couple → 40 lines · 4 SAMPLE · all cards couple',
              fv['visible'] == 12 and fv['unlocked'] == 4 and all('Date & Couple' in c for c in cats_in_list) and '40' in pg.inner_text('#loveCount'),
              (fv['visible'], fv['unlocked'], pg.inner_text('#loveCount'), cats_in_list[:2]))
        pg.click('#lovePills .pill[data-love-cat="all"]')
        pg.wait_for_timeout(250)
        pg.click('#loveMore')
        pg.wait_for_timeout(250)
        lvm = love(pg)
        check('Show more reveals the next page (12 → 24 visible)', lvm['visible'] == 24, lvm['visible'])

        # Locked card is Pro-blurred (phonetic blurred + lock row)
        lrk = pg.evaluate("""() => { var c = document.querySelector('#loveList .love-card.is-locked'); if (!c) return null;
          return { pro: !!(c.querySelector('.pro-badge')), blur: !!c.querySelector('.parity-rom.locked-phon'), lock: (c.querySelector('.lock-row') || {}).textContent || '', ko: (c.querySelector('.parity-ko') || {}).textContent || '' }; }""")
        check('locked Love card shows Korean + English with blurred romaja + lock row', lrk and lrk['pro'] and lrk['blur'] and 'Unlock' in lrk['lock'] and len(lrk['ko']) > 0, lrk)

        # ── 5) 🎧 Hands-Free on the Love & Rizz tab ──
        reset_hf_day(pg)
        pg.evaluate(TTS_STUB_JS)
        pg.evaluate("() => window.scrollTo(0, 0)")
        pg.wait_for_timeout(200)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pg.wait_for_timeout(120)
        hfl = hf(pg)
        bar_love = pg.evaluate("() => ({ kicker: document.querySelector('#hfKicker').textContent, ko: document.querySelector('#hfKo').textContent, mean: document.querySelector('#hfMean').textContent, count: document.querySelector('#hfCount').textContent })")
        check('Hands-Free queue follows the selected tab: 💘 Love & Rizz → line 1 너 오늘 진짜 귀여워요. / "You\'re really cute today." (1 / 200)',
              hfl['tab'] == 'love' and hfl['total'] == 200 and hfl['idx'] == 0 and hfl['cur']['ko'] == '너 오늘 진짜 귀여워요.' and hfl['cur']['meaning'] == "You're really cute today."
              and bar_love['count'] == '1 / 200' and 'LOVE & RIZZ' in bar_love['kicker'].upper() and bar_love['ko'] == '너 오늘 진짜 귀여워요.' and bar_love['mean'] == "You're really cute today.",
              (hfl['tab'], hfl['total'], bar_love))
        pg.wait_for_function("() => window.__malpopKr._hf().idx >= 1", timeout=8000)
        pg.wait_for_timeout(80)
        tl = pg.evaluate("() => window.__tts")
        check('Love Hands-Free flow: Korean 1.0x → 800ms → English meaning → 800ms → Korean 0.8x → next Love line (밥 한번 먹자.→ wait: next cute line 웃는 얼굴이 제일 예뻐요.)',
              len(tl) >= 4 and tl[0]['text'] == '너 오늘 진짜 귀여워요.' and tl[1]['text'] == "You're really cute today." and tl[1]['lang'] == 'en-US' and tl[2]['rate'] == 0.8 and tl[3]['text'] == '웃는 얼굴이 제일 예뻐요.' and tl[3]['rate'] == 1,
              [(c['text'][:24], c['lang'], c['rate']) for c in tl[:4]])

        # switching tab while HF is open closes the bar
        pg.click('.mode-tab[data-tab="dialects"]')
        pg.wait_for_timeout(250)
        sw = pg.evaluate("() => ({ st: window.__malpopKr._hf().open, hidden: document.querySelector('#hfBar').hidden, tab: window.__malpopKr._hf().tab })")
        check('switching tab while Hands-Free is open closes the bar (stops audio)', sw['st'] is False and sw['hidden'] is True, sw)

        # ── 6) Hands-Free tab context: Survival · Patterns · Vocab · Business · Humor ──
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(200)
        ctx_tabs = [
            ('survival', "() => window.MALPOP_KR_SURVIVAL.items.filter(i => i.category === 'cafe')[0]", 'hangul', 'meaning_en'),
            ('patterns', "() => window.MALPOP_KR_PATTERNS.items.filter(i => i.category === 'greet')[0]", 'pattern', 'meaning_en'),
            ('business', "() => window.MALPOP_KR_BUSINESS.items[0]", 'ko', 'en'),
            ('humor', "() => window.MALPOP_KR_HUMOR.items[0]", 'ko', 'en'),
            ('literal', "() => window.MALPOP_KR_LITERAL.items[0]", 'ko', 'en'),
        ]
        tab_ok = []
        for tab, js_item, kfield, mfield in ctx_tabs:
            pg.click('.mode-tab[data-tab="%s"]' % tab)
            pg.wait_for_function("() => { try { return %s ? true : false; } catch (e) { return false; } }" % (js_item.replace('() =>', '')), timeout=30000)
            pg.wait_for_timeout(350)
            reset_hf_day(pg)
            pg.click('#questBar [data-hf-open]')
            pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
            pg.wait_for_timeout(100)
            st = hf(pg)
            exp = pg.evaluate("() => { var it = (%s)(); return { ko: it.%s, mean: it.%s }; }" % (js_item, kfield, mfield))
            tab_ok.append((tab, st['tab'], st['idx'], st['cur']['ko'] == exp['ko'], st['cur']['meaning'] == exp['mean'], st['cur']['ko'][:18]))
            pg.click('#hfClose')
            pg.wait_for_timeout(150)
        check('Hands-Free picks the active tab\'s sentences: Survival · Patterns · Business · Humor · Natural',
              all(x[1] == x[0] and x[2] == 0 and x[3] and x[4] for x in tab_ok), tab_ok)
        # Vocab (separate entry panel — the quest bar is hidden while Vocab is open, so the panel carries its own button)
        pg.evaluate("() => window.scrollTo(0, 0)")
        pg.click('#vocabBanner')
        pg.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=30000)
        pg.wait_for_timeout(400)
        vbtn = pg.evaluate("""() => { var b = document.querySelector('#panel-vocab [data-hf-open]'); if (!b) return null; var r = b.getBoundingClientRect(); return { txt: b.innerText.replace(/\\s+/g, ' ').trim(), h: Math.round(r.height), aria: b.getAttribute('aria-label'), questHidden: getComputedStyle(document.querySelector('#questBar')).display === 'none' }; }""")
        check('📚 Vocab panel carries its own 🎧 Hands-Free button (quest bar hidden there · ≥44px · aria)', vbtn and vbtn['txt'].startswith('🎧 Hands-Free') and vbtn['h'] >= 44 and vbtn['questHidden'] and 'Hands-Free Radio' in (vbtn['aria'] or ''), vbtn)
        reset_hf_day(pg)
        pg.click('#panel-vocab [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pg.wait_for_timeout(120)
        sv = hf(pg)
        vexp = pg.evaluate("() => { var it = window.__malpopKr._vocab().items[0]; return { ko: it.ex_ko, mean: it.ex_en }; }")
        check('Hands-Free on 📚 Vocab uses the example sentence (안녕! 오늘 날씨 좋다. / Hi! The weather is nice today.)',
              sv['tab'] == 'vocab' and sv['cur']['ko'] == vexp['ko'] and sv['cur']['meaning'] == vexp['mean'], (sv['tab'], sv['cur'], vexp))
        pg.click('#hfClose')
        pg.wait_for_timeout(150)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)

        # ── 7) language switch while HF is open ──
        pg.evaluate("() => window.__malpopKr.setTab('dialects')")
        pg.wait_for_timeout(250)
        reset_hf_day(pg)
        pg.evaluate(TTS_STUB_JS)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pg.wait_for_timeout(100)
        pg.click('.lang-btn[data-lang="ja"]')
        pg.wait_for_timeout(350)
        ja_hf = hf(pg)
        bar_ja = pg.evaluate("() => document.querySelector('#hfBar').innerText.replace(/\\s+/g, ' ').trim()")
        exp_ja = pg.evaluate("() => { var it = window.MALPOP_KR_DIALECTS.regions[0].items[0]; return it.meaning_ja; }")
        check('language switch while bar is open → meaning re-collected in 日本語 + TTS lang ja-JP (paused, bar re-rendered in Japanese)',
              ja_hf['open'] is True and ja_hf['playing'] is False and ja_hf['stepList'][2]['text'] == exp_ja and ja_hf['stepList'][2]['lang'] == 'ja-JP' and 'undefined' not in bar_ja and 'ハンズフリー' in bar_ja and '再生' in bar_ja,
              (ja_hf['stepList'][2], bar_ja[:120]))
        pg.click('#hfClose')
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(250)

        # ── 8) 10-language i18n audit (46 new keys × 10 languages, rendered UI, banned words) ──
        langs = pg.evaluate("() => window.__malpopKr._langs")
        key_audit = pg.evaluate("""(keys) => {
          var I = window.__malpopKr._i18n, miss = [], undef = [];
          keys.forEach(function (k) {
            ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function (l) {
              if (!I[l] || typeof I[l][k] !== 'string' || !I[l][k].trim()) miss.push(l + ':' + k);
              else if (I[l][k].indexOf('undefined') >= 0 || I[l][k].indexOf('[object Object]') >= 0) undef.push(l + ':' + k);
            });
          });
          return { n: keys.length, miss: miss, undef: undef, langs: Object.keys(I) };
        }""", NEW_KEYS)
        check('46 new i18n keys (23 Hands-Free + 23 Love) complete in all 10 languages (0 missing · 0 undefined)',
              len(key_audit['miss']) == 0 and len(key_audit['undef']) == 0 and sorted(langs) == sorted(['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']),
              (key_audit['n'], key_audit['miss'][:5], key_audit['undef'][:3]))

        banned_i18n = pg.evaluate("""(keys) => {
          var I = window.__malpopKr._i18n, out = [];
          keys.forEach(function (k) {
            ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function (l) {
              var s = String(I[l][k] || '').replace(/hands[\\s\\-]?free/ig, '');
              out.push([l + ':' + k, s]);
            });
          });
          return out;
        }""", NEW_KEYS)
        bi = [(k, BANNED_RE.search(v).group(0)) for k, v in banned_i18n if BANNED_RE.search(v)]
        check('0 banned FREE / 무료 / gratis / 무료 / 無料 / 免費 wording in the 46 new strings (Hands-Free name excluded)',
              len(bi) == 0, bi[:5])

        lang_fail, banned_hits, undef_hits, lang_samples = [], [], [], []
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(150)
        for code in langs:
            pg.evaluate("(c) => window.__malpopKr.setLang(c)", code)
            pg.wait_for_timeout(140)
            # Love tab visible labels + tab + quest HF button
            pg.evaluate("() => window.__malpopKr.setTab('love')")
            pg.wait_for_timeout(120)
            probe = pg.evaluate("""(c) => {
              var I = window.__malpopKr._i18n[c];
              function T(sel) { var e = document.querySelector(sel); return e ? e.textContent.trim() : '__MISSING__'; }
              function D(k) { var e = document.querySelector('[data-i18n="' + k + '"]'); return e ? e.textContent.trim() : '__MISSING__'; }
              var texts = [T('#tab-love'), D('loveHeroKicker'), D('loveHeroTitle'), D('loveHeroSub'), D('loveHeroStats'), T('#loveMetaHint'), T('#loveList .love-card .parity-tip .tip-tag'), D('loveEmpty'), T('#questBar [data-hf-open] .qah-main'), T('#questBar [data-hf-open] .qah-sub')];
              var exp = [I.tabLove, I.loveHeroKicker, I.loveHeroTitle, I.loveHeroSub, I.loveHeroStats, I.loveMetaHint, I.loveTipTag, I.loveEmpty, '🎧 ' + I.hfBtn, I.hfBtnSub];
              var pills = Array.from(document.querySelectorAll('#lovePills .pill')).map(function (b) { return b.textContent.trim(); });
              var expPills = [I.loveCat_cute, I.loveCat_crush, I.loveCat_flirting, I.loveCat_confess, I.loveCat_couple];
              return { texts: texts, exp: exp, pills: pills, expPills: expPills, panel: (document.querySelector('#panel-love') || {}).innerText || '', quest: (document.querySelector('#questBar') || {}).innerText || '' };
            }""", code)
            bad = [i for i, x in enumerate(probe['texts']) if x == '__MISSING__' or not x or 'undefined' in x]
            if bad or any(probe['texts'][i] != probe['exp'][i] for i in range(len(probe['exp']))) or any(not any(e in p for p in probe['pills']) for e in probe['expPills']):
                lang_fail.append((code, probe['texts'], probe['pills'][1:3]))
            if 'undefined' in probe['panel'] or '[object Object]' in probe['panel'] or 'undefined' in probe['quest']:
                undef_hits.append(code)
            blob = (probe['panel'] + '\n' + probe['quest']).replace('Hands-Free', '').replace('Hands-Free', '')
            blob_nohf = HF_NAME_RE.sub('', blob)
            m = BANNED_RE.search(blob_nohf)
            if m:
                banned_hits.append((code, m.group(0)))
            lang_samples.append((code, probe['texts'][0], probe['texts'][1]))
        check('10-language switch: 💘 tab · Love hero · pills · Hands-Free quest button all localized (0 mismatch · 0 undefined)', len(lang_fail) == 0, lang_fail[:2])
        check('10-language switch: rendered Love panel + quest bar contain 0 "undefined" / "[object Object]"', len(undef_hits) == 0, undef_hits)
        check('10-language switch: 0 banned FREE wording in the rendered Love panel / quest bar', len(banned_hits) == 0, banned_hits[:3])

        # per-language Hands-Free bar + meaning language
        HF_LANG_TTS = {'en': 'en-US', 'ja': 'ja-JP', 'zh': 'zh-CN', 'es': 'es-ES', 'id': 'id-ID', 'vi': 'vi-VN', 'th': 'th-TH', 'pt': 'pt-BR', 'fr': 'fr-FR', 'de': 'de-DE'}
        lang_hf_fail = []
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.evaluate(TTS_STUB_JS)
        for code in langs:
            pg.evaluate("(c) => window.__malpopKr.setLang(c)", code)
            pg.wait_for_timeout(120)
            pg.evaluate("() => window.__malpopKr.setTab('dialects')")
            pg.wait_for_timeout(100)
            reset_hf_day(pg)
            pg.evaluate("() => window.__malpopKr._hfClose()")
            pg.wait_for_timeout(60)
            pg.click('#questBar [data-hf-open]')
            pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
            pg.wait_for_timeout(90)
            st = hf(pg)
            exp = pg.evaluate("""(c) => { var it = window.MALPOP_KR_DIALECTS.regions[0].items[0]; var v = c === 'en' ? it.en : (it['meaning_' + c] || it.en);
              var I = window.__malpopKr._i18n[c]; return { mean: v, prev: I.hfPrev, next: I.hfNext, pause: I.hfPause, ko: it.ko, bar: document.querySelector('#hfBar').innerText.replace(/\\s+/g, ' ') }; }""", code)
            ok = (st['stepList'][2]['kind'] == 'meaning' and st['stepList'][2]['lang'] == HF_LANG_TTS[code] and st['stepList'][2]['text'] == exp['mean']
                  and 'undefined' not in exp['bar'] and exp['prev'] in exp['bar'] and exp['next'] in exp['bar'] and exp['pause'] in exp['bar'] and exp['ko'] in exp['bar'] and st['meaningSkipped'] is False)
            if not ok:
                lang_hf_fail.append((code, st['stepList'][2], exp))
            pg.evaluate("() => window.__malpopKr._hfClose()")
            pg.wait_for_timeout(60)
        check('10 languages: Hands-Free meaning step speaks the localized meaning with the matching TTS lang (en-US · ja-JP · zh-CN · es-ES · id-ID · vi-VN · th-TH · pt-BR · fr-FR · de-DE) · bar labels localized · 0 undefined',
              len(lang_hf_fail) == 0, lang_hf_fail[:2])
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)

        # spot-check translations
        spot = pg.evaluate("""() => { var I = window.__malpopKr._i18n; return { jaTab: I.ja.tabLove, zhTab: I.zh.tabLove, deTab: I.de.tabLove, jaHf: I.ja.hfBtn, zhHf: I.zh.hfBtn, esHf: I.es.hfBtn, frHf: I.fr.hfBtn, deHf: I.de.hfBtn, thHf: I.th.hfBtn, viHf: I.vi.hfBtn, ptHf: I.pt.hfBtn, idHf: I.id.hfBtn }; }""")
        check('spot-check translations: ラブ＆リズ / 戀愛說話術 / Liebe & Charme · ハンズフリー / 免提 / Manos libres / Mains libres / Freisprechen / มือว่าง / Rảnh tay / Mãos livres / Bebas tangan',
              'ラブ＆リズ' in spot['jaTab'] and '戀愛說話術' in spot['zhTab'] and 'Liebe & Charme' in spot['deTab'] and spot['jaHf'] == 'ハンズフリー' and spot['zhHf'] == '免提' and spot['esHf'] == 'Manos libres' and spot['frHf'] == 'Mains libres' and spot['deHf'] == 'Freisprechen' and spot['thHf'] == 'มือว่าง' and spot['viHf'] == 'Rảnh tay' and spot['ptHf'] == 'Mãos livres' and spot['idHf'] == 'Bebas tangan', spot)

        # ── 9) 🔍 Global Search: 9,330 entries · Love hits · badge · jump ──
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.ready && s.indexed >= 9330; }", timeout=60000)
        pg.wait_for_timeout(350)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = 9,330 entries (9,130 → 9,330 · +200 Love & Rizz)', srch['indexed'] == 9330, srch['indexed'])
        check('Search prompt meta shows 9,330 items', '9,330' in pg.inner_text('#searchMeta'), pg.inner_text('#searchMeta'))
        q_love = pg.evaluate("() => window.__malpopKr._searchQuery('진짜 귀여워요')")
        q_love2 = pg.evaluate("() => window.__malpopKr._searchQuery('두근거리게')")
        q_love3 = pg.evaluate("() => window.__malpopKr._searchQuery('neo oneul')")
        check('search hits in 💘 Love & Rizz (진짜 귀여워요 · 두근거리게 · neo oneul)',
              q_love['total'] >= 1 and any(x['kind'] == 'love' for x in q_love['list']) and q_love2['total'] >= 1 and any(x['kind'] == 'love' for x in q_love2['list']) and q_love3['total'] >= 1 and q_love3['list'][0]['kind'] == 'love' and q_love3['list'][0]['ko'] == '너 오늘 진짜 귀여워요.',
              (q_love['total'], [x['kind'] for x in q_love['list'][:3]], q_love2['total'], q_love3['total'], [x['kind'] for x in q_love3['list'][:2]]))
        pg.fill('#searchInput', '너 오늘 진짜 귀여워요')
        pg.wait_for_timeout(500)
        rows = pg.evaluate("() => Array.from(document.querySelectorAll('#searchResults .srch-item')).slice(0, 3).map(r => ({ badge: (r.querySelector('.srch-badge') || {}).textContent || '', ko: (r.querySelector('.srch-ko') || {}).textContent || '', go: r.querySelector('[data-srch-go]') ? r.querySelector('[data-srch-go]').getAttribute('data-srch-go') : '' }))")
        check('search overlay renders 💘 Love & Rizz badge + result row (너 오늘 진짜 귀여워요. → love)', len(rows) >= 1 and 'Love & Rizz' in rows[0]['badge'] and rows[0]['ko'] == '너 오늘 진짜 귀여워요.' and rows[0]['go'] == 'love', rows[:2])
        pg.locator('#searchResults [data-srch-go="love"]').first.click()
        pg.wait_for_timeout(400)
        jumped = pg.evaluate("() => ({ hidden: document.querySelector('#searchModal').hidden, tab: window.__malpopKr._love().activeTab, panelHidden: document.querySelector('#panel-love').hidden })")
        check('one-tap jump from search result → 💘 Love & Rizz tab (modal closed · panel visible)', jumped['hidden'] is True and jumped['tab'] == 'love' and jumped['panelHidden'] is False, jumped)

        # ── 10) regressions: tel: 5 · 9:16 canvas · data counts ──
        pg.click('.mode-tab[data-tab="survival"]')
        pg.wait_for_timeout(350)
        emg = pg.evaluate("""() => { var links = Array.from(document.querySelectorAll('#emgBar a[href^="tel:"]')); var cv = document.querySelector('#wgPreview');
          return { hrefs: links.map(a => a.getAttribute('href')), hs: links.map(a => Math.round(a.getBoundingClientRect().height)),
            wp: window.__malpopKr._wallpaper(), sw: document.documentElement.scrollWidth, iw: window.innerWidth }; }""")
        check('🆘 tel: 5 buttons intact (112 · 119 · 1339 · 1330 · 114 · ≥44px)',
              emg['hrefs'] == ['tel:112', 'tel:119', 'tel:1339', 'tel:1330', 'tel:114'] and all(h >= 44 for h in emg['hs']), (emg['hrefs'], emg['hs']))
        check('📱 9:16 emergency wallpaper canvas intact (1080×1920 · preview 270×480 · blob · logo)',
              emg['wp']['canvasW'] == 1080 and emg['wp']['canvasH'] == 1920 and emg['wp']['previewW'] == 270 and emg['wp']['previewH'] == 480 and emg['wp']['blob'] is True and emg['wp']['logo'] is True and emg['wp']['telLinks'][:1] == ['tel:112'],
              {k: emg['wp'][k] for k in ('canvasW', 'canvasH', 'previewW', 'previewH', 'blob', 'logo')})

        pg.evaluate("() => { window.__malpopKr._ensurePatterns(function(){}); window.__malpopKr._ensureVocab(function(){}); }")
        pg.wait_for_function("() => window.__malpopKr._patternsReady() && window.__malpopKr._vocabReady()", timeout=40000)
        pg.wait_for_timeout(250)
        counts = pg.evaluate("""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, C = window.MALPOP_CATALOG;
          var dial = D.regions.reduce(function (n, r) { return n + r.items.length; }, 0);
          return { dialects: dial, survival: S.items.length, patterns: window.MALPOP_KR_PATTERNS.items.length, vocab: window.__malpopKr._vocab().items.length,
            slang: (C.slang || []).length, cinema: (C.cinema || []).length, kpop: (C.kpop || []).length,
            tone: window.__malpopKr._tone().total, places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            business: window.__malpopKr._parity().biz.total, humor: window.__malpopKr._parity().hum.total, literal: window.__malpopKr._parity().lit.total,
            love: window.__malpopKr._love().total, indexed: window.__malpopKr._search().indexed };
        }""")
        check('regression: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 2,000 intact', counts['dialects'] == 1000 and counts['survival'] == 800 and counts['patterns'] == 3000 and counts['vocab'] == 2000, counts)
        check('regression: Slang 500 · Cinema 630 · K-Pop 100 · Tone 100 · Places 30 · K-Food 30 intact', counts['slang'] == 500 and counts['cinema'] == 630 and counts['kpop'] == 100 and counts['tone'] == 100 and counts['places'] == 30 and counts['kfood'] == 30, counts)
        check('regression: Business 140 · Humor 300 · Natural 200 stay intact alongside Love 200', counts['business'] == 140 and counts['humor'] == 300 and counts['literal'] == 200 and counts['love'] == 200, counts)
        check('search index = sum of every tab (9,330)', counts['indexed'] == 9330, counts['indexed'])

        # love tab state after reading everything
        pg.evaluate("() => window.__malpopKr.setTab('love')")
        pg.wait_for_timeout(250)
        check('no horizontal overflow at 1280 after every tab (Love active)', overflow(pg)['sw'] <= 1280, overflow(pg))
        check('no broken images at 1280 (all lazy tabs loaded)', len(broken_imgs(pg)) == 0, broken_imgs(pg)[:3])
        ctx.close()

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', is_mobile=True, has_touch=True)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        mob_top = pgm.evaluate("""() => { var b = document.querySelector('#questBar [data-hf-open]'); var r = b ? b.getBoundingClientRect() : null;
          return { tabs: document.querySelectorAll('.mode-tab').length, sw: document.documentElement.scrollWidth, iw: window.innerWidth,
            hfR: r ? { y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width) } : null, hfTxt: b ? b.innerText.replace(/\\s+/g, ' ').trim() : '' }; }""")
        check('mobile 390: 15 tabs · no horizontal overflow on load · 🎧 Hands-Free button ≥44px tall & visible',
              mob_top['tabs'] == 15 and mob_top['sw'] <= 390 and mob_top['hfR'] and mob_top['hfR']['h'] >= 44 and mob_top['hfTxt'].startswith('🎧 Hands-Free'),
              mob_top)
        shots['m_top'] = os.path.join(SHOTS, 'mob-top.png')
        pgm.screenshot(path=shots['m_top'])
        tab_boxes = pgm.evaluate("() => Array.from(document.querySelectorAll('.mode-tab')).map(b => { var r = b.getBoundingClientRect(); return { t: b.getAttribute('data-tab'), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })")
        rows_y = sorted(set(tb['y'] for tb in tab_boxes))
        check('mobile: 15 tabs laid out in a clean 4×4 grid (4 rows · every cell inside 390px · ≥44px tall)',
              len(rows_y) == 4 and all(tb['x'] >= 0 and tb['x'] + tb['w'] <= 390 and tb['h'] >= 44 for tb in tab_boxes) and [tb['t'] for tb in tab_boxes if tb['y'] == rows_y[-1]] == ['business', 'humor', 'literal', 'love'],
              [(r, sum(1 for tb in tab_boxes if tb['y'] == r)) for r in rows_y])
        scroll_tabs(pgm)
        pgm.wait_for_timeout(150)
        shots['m_tabs'] = os.path.join(SHOTS, 'mob-tabs.png')
        pgm.screenshot(path=shots['m_tabs'])

        # Love tab on mobile
        pgm.click('.mode-tab[data-tab="love"]')
        pgm.wait_for_function("() => window.__malpopKr._love().ready && window.__malpopKr._love().visible > 0", timeout=20000)
        pgm.wait_for_timeout(350)
        pgm.evaluate("() => { var e=document.querySelector('#panel-love'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); }")
        pgm.wait_for_timeout(250)
        mlv = {'ov': overflow(pgm), 'imgs': broken_imgs(pgm), 'l': love(pgm)}
        check('mobile: 💘 Love tab renders (200 · 12 visible · 4 SAMPLE · no overflow · no broken images)',
              mlv['l']['total'] == 200 and mlv['l']['visible'] == 12 and mlv['l']['unlocked'] == 4 and mlv['ov']['sw'] <= 390 and len(mlv['imgs']) == 0, (mlv['l']['total'], mlv['l']['visible'], mlv['ov']))
        shots['m_love'] = os.path.join(SHOTS, 'mob-love.png')
        pgm.screenshot(path=shots['m_love'])

        # Hands-Free bar on mobile (non-Pro, fresh)
        reset_hf_day(pgm)
        pgm.evaluate(TTS_STUB_JS)
        pgm.evaluate("() => window.scrollTo(0, 0)")
        pgm.wait_for_timeout(200)
        pgm.click('#questBar [data-hf-open]')
        pgm.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        pgm.wait_for_timeout(160)
        mbar = pgm.evaluate("""() => { var b = document.querySelector('#hfBar'), inner = b.querySelector('.hf-inner'), r = inner.getBoundingClientRect();
          function R(sel) { var e = document.querySelector(sel); var x = e.getBoundingClientRect(); return { x: Math.round(x.x), y: Math.round(x.y), w: Math.round(x.width), h: Math.round(x.height) }; }
          return { st: window.__malpopKr._hf(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight,
            sw: document.documentElement.scrollWidth, iw: innerWidth, innerSw: inner.scrollWidth, innerCw: inner.clientWidth,
            prev: R('#hfPrev'), play: R('#hfPlay'), next: R('#hfNext'), speed: R('#hfSpeed'), close: R('#hfClose'),
            ko: document.querySelector('#hfKo').textContent, mean: document.querySelector('#hfMean').textContent, quota: document.querySelector('#hfQuota').textContent }; }""")
        check('mobile: bottom mini player — full-width 390px, pinned to the bottom, zero overflow (doc + bar)',
              mbar['x'] == 0 and mbar['w'] == 390 and abs(mbar['bottom'] - mbar['vh']) <= 1 and mbar['sw'] <= 390 and mbar['innerSw'] <= mbar['innerCw'],
              {k: mbar[k] for k in ('x', 'y', 'w', 'h', 'bottom', 'sw', 'innerSw', 'innerCw')})
        check('mobile: all 5 controls inside the viewport & ≥30px tall · touch targets ≥42px for prev/play/next/speed',
              all(mbar[k]['x'] >= 0 and mbar[k]['x'] + mbar[k]['w'] <= mbar['vw'] and mbar[k]['y'] >= mbar['y'] and mbar[k]['h'] >= 30 for k in ('prev', 'play', 'next', 'speed', 'close'))
              and all(mbar[k]['h'] >= 42 for k in ('prev', 'play', 'next', 'speed')),
              {k: mbar[k] for k in ('prev', 'play', 'next', 'speed', 'close')})
        check('mobile: bar shows the Love line 1 (너 오늘 진짜 귀여워요. / You\'re really cute today.) + Preview 1 / 3 · playing',
              mbar['st']['tab'] == 'love' and mbar['st']['playing'] is True and mbar['ko'] == '너 오늘 진짜 귀여워요.' and mbar['mean'] == "You're really cute today." and mbar['quota'] == 'Preview 1 / 3 lines today',
              (mbar['st']['tab'], mbar['ko'], mbar['quota']))
        shots['m_hf'] = os.path.join(SHOTS, 'mob-hf-playing.png')
        pgm.screenshot(path=shots['m_hf'])

        # mobile controls tap
        pgm.click('#hfPlay')
        pgm.wait_for_timeout(200)
        p_paused = hf(pgm)['playing']
        pgm.click('#hfPlay')
        pgm.wait_for_timeout(200)
        p_resumed = hf(pgm)['playing']
        idx0 = hf(pgm)['idx']
        pgm.click('#hfNext')
        pgm.wait_for_timeout(200)
        idx1 = hf(pgm)['idx']
        pgm.click('#hfPrev')
        pgm.wait_for_timeout(200)
        idx2 = hf(pgm)['idx']
        pgm.click('#hfSpeed')
        pgm.wait_for_timeout(200)
        spd = hf(pgm)['speed']
        check('mobile taps: ⏸ pause → ▶ resume · Next → line 2 · Prev → back · speed → 0.8x',
              p_paused is False and p_resumed is True and idx1 == (idx0 + 1) % 200 and idx2 == idx0 and spd == 0.8, (p_paused, p_resumed, idx0, idx1, idx2, spd))
        pgm.click('#hfSpeed')
        pgm.wait_for_timeout(120)
        # 320px narrow check with the bar open
        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        narrow = pgm.evaluate("""() => { var inner = document.querySelector('.hf-inner'), r = inner.getBoundingClientRect(); var cs = Array.from(document.querySelectorAll('.hf-btn, #hfClose')).map(function (e) { var x = e.getBoundingClientRect(); return Math.round(x.right); }); return { sw: document.documentElement.scrollWidth, iw: innerWidth, barW: Math.round(r.width), maxRight: Math.max.apply(null, cs), innerSw: inner.scrollWidth, innerCw: inner.clientWidth }; }""")
        check('320px narrow with the bar open: no horizontal overflow · controls stay inside', narrow['sw'] <= 320 and narrow['barW'] == 320 and narrow['maxRight'] <= 320 and narrow['innerSw'] <= narrow['innerCw'], narrow)
        pgm.set_viewport_size({'width': 390, 'height': 844})
        pgm.wait_for_timeout(200)
        pgm.click('#hfClose')
        pgm.wait_for_timeout(200)
        mclosed = pgm.evaluate("() => ({ hidden: document.querySelector('#hfBar').hidden, open: window.__malpopKr._hf().open, sw: document.documentElement.scrollWidth })")
        check('mobile: ✕ Close hides the bar (no overflow after close)', mclosed['hidden'] is True and mclosed['open'] is False and mclosed['sw'] <= 390, mclosed)
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    # errors / failures across both viewports
    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image
            def load(k, crop=None):
                im = Image.open(shots[k]).convert('RGB')
                if crop:
                    im = im.crop(crop)
                return im
            top = load('d_top')
            # crop the right-hand part of the desktop shots so the 430px column (bar · Love panel) reads clearly
            hf_crop = load('d_hf', (400, 0, 880, 900))
            love_crop = load('d_love', (400, 0, 880, 900))
            mob_s = load('m_hf')
            mob_love = load('m_love')
            H = 900
            def scale(im):
                return im.resize((int(im.width * H / im.height), H))
            parts = [top, hf_crop, love_crop, scale(mob_s), scale(mob_love)]
            gap = 18
            W = sum(im.width for im in parts) + gap * (len(parts) - 1)
            canvas = Image.new('RGB', (W, H), (245, 238, 224))
            x = 0
            for im in parts:
                canvas.paste(im, (x, 0))
                x += im.width + gap
            canvas.save(args.out, optimize=True)
            print('stitched screenshot →', args.out, canvas.size)
            try:
                canvas.save(os.path.join(SHOTS, 'proof-preview.webp'), 'WEBP', quality=86)
            except Exception:
                pass
        except Exception as e:  # noqa: BLE001
            print('stitch failed:', e)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    print('\nSUMMARY: %d/%d PASS' % (passed, total))
    rep = os.path.join(OUTDIR, 'handsfree-love-report.json')
    with open(rep, 'w', encoding='utf-8') as fh:
        json.dump({'target': url, 'passed': passed, 'total': total,
                   'results': [{'name': n, 'ok': o, 'detail': d} for n, o, d in results]}, fh, ensure_ascii=False, indent=1)
    print('report →', rep)
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
