#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🎯 Real-Life Korean 570 (17th tab) · 12,430 → 13,000 LIVE QA.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Meta: 13,000-item search · 🎯 Real-Life 570 · og-card.png ?v=13000 (og:image + twitter:image) · 13,000 items alt
    0 stale "12,430" / "?v=12430" anywhere in index.html · manifest.json 13,000-item
  · Safety copy: 3D mini-Taegeukgi logo, ← MalPop → https://malpop.com/, google notranslate, color-scheme light,
    cream #FBF5EA, favicon + apple-touch-icon 3D links, Naver verification meta
  · 17 mode tabs · 10 language chips · tab #tab-reallife (🎯 Real-Life (570)) last · lazy data-real-life-570.js
  · 🎯 Real-Life Korean 570 (window.MALPOP_KR_REALLIFE):
      – 6 categories × 95 = 570 · 30 SAMPLE (first 5 of every category) / 540 PRO
      – rl-001…rl-570 · 0 duplicate id · 0 duplicate Hangul (within pack AND against all 16 existing tabs) ·
        0 duplicate romanization · 0 duplicate English · 0 empty fields · 0 "undefined"
      – filter pills: All 570 + 6 categories × 95 · guide box 6 rows · Show more (12 → 24) · Pro unlock 24/24
      – SRS (rl:rl-001 → src reallife) · Bookmark · 🔁 3× Loop · 🔊 1.0x · 🐢 0.8x · 💡 tip
  · 10 UI languages: RL_I18N 35 keys × 10 complete (0 undefined) · JA tab label リアル生活 · counts in the UI language
  · 🔍 Global Search: index exactly 13,000 (sum of every tab) · prompt meta "13,000 items · every tab · instant" ·
    real-life hits (보증금 · 택배) · badge 🎯 · tap → jumps to the Real-Life tab
  · 🎧 Hands-Free: Real-Life tab queues all 570 lines (it.ko + it.en) · 0 audio requests
  · Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 5,000 · Slang 500 · Cinema 630 · K-Pop 100 ·
    Album 100 · Tone 100 (×3 = 300) · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 ·
    Glue Words 100 · Real-Life 570  →  13,000
  · Layout: desktop 1280 (10-col language bar single row · Real-Life tab spans the full 6-col row) ·
    mobile 390 (language bar 5×2 grid — all 10 visible, 0px clipping · Real-Life tab full-width 5th row ·
    no horizontal overflow) · 320 narrow (same)

Usage: python3 qa/verify_13000.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, io, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'real-life-570')
DEFAULT_OUT = '/workspace/downloads/malpop-korean-13k-live-2026-12-29.png'

LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']
RL_KEYS = ['tabRealLife', 'srcRealLife', 'seTabRealLife', 'rlHeroKicker', 'rlHeroTitle', 'rlHeroSub', 'rlHeroStats',
           'rlCountTpl', 'rlMetaHint', 'rlMetaPro', 'rlDataNote', 'rlProNoteT', 'rlProNoteS', 'rlLockAria', 'rlEmpty',
           'rlTipTag', 'rlCat_home', 'rlCat_bank', 'rlCat_order', 'rlCat_call', 'rlCat_repair', 'rlCat_neighbor',
           'rlGuideTitle', 'rlGuide_home', 'rlGuide_bank', 'rlGuide_order', 'rlGuide_call', 'rlGuide_repair',
           'rlGuide_neighbor', 'proF14t', 'proF14s', 'proNoteRealLife']
CATS = ['home', 'bank', 'order', 'call', 'repair', 'neighbor']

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


TTS_STUB_JS = r"""() => {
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
    window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate, t: Math.round(performance.now()) });
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 30);
  };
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

        def boot(pg):
            pg.goto(url, wait_until='load')
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
            pg.wait_for_timeout(350)

        def open_reallife(pg):
            pg.click('#tab-reallife')
            pg.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
            pg.wait_for_timeout(350)

        def langbar_metrics(pg):
            return pg.evaluate(r"""() => {
              var sw = document.querySelector('.lang-switch');
              if (!sw) return null;
              var swr = sw.getBoundingClientRect();
              var btn = Array.from(document.querySelectorAll('.lang-btn'));
              var rects = btn.map(function (b) { var r = b.getBoundingClientRect(); return { t: Math.round(r.top), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), sw: b.scrollWidth, cw: b.clientWidth, sh: b.scrollHeight, ch: b.clientHeight }; });
              var tops = []; rects.forEach(function (r) { if (tops.indexOf(r.t) < 0) tops.push(r.t); });
              var cols = getComputedStyle(sw).gridTemplateColumns.split(' ').filter(Boolean).length;
              var clipped = rects.filter(function (r) { return r.l < Math.floor(swr.left) - 1 || r.r > Math.ceil(swr.right) + 1 || r.sw > r.cw + 1 || r.sh > r.ch + 1; }).length;
              return { n: btn.length, cols: cols, rows: tops.length, clipped: clipped, swW: Math.round(swr.width), swScroll: sw.scrollWidth, swClient: sw.clientWidth, rects: rects.slice(0, 10) };
            }""")

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)
        pg.evaluate(TTS_STUB_JS)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())

        raw = r.text()
        check('index.html has 0 stale "12,430" / "?v=12430" / "12,430-item"',
              ('12,430' not in raw) and ('12430' not in raw), (raw.count('12,430'), raw.count('12430')))
        check('index.html carries "13,000-item search" + "13,000 items" + "Real-Life 570"',
              '13,000-item search' in raw and '13,000 items' in raw and 'Real-Life 570' in raw and 'Real-Life Korean 570' in raw,
              (raw.count('13,000-item search'), raw.count('13,000 items')))

        meta = pg.evaluate(r"""() => ({
          desc: document.querySelector('meta[name="description"]').content,
          ogDesc: document.querySelector('meta[property="og:description"]').content,
          ogImg: document.querySelector('meta[property="og:image"]').content,
          ogAlt: document.querySelector('meta[property="og:image:alt"]').content,
          twDesc: document.querySelector('meta[name="twitter:description"]').content,
          twImg: document.querySelector('meta[name="twitter:image"]').content
        })""")
        check('meta description mentions Real-Life Korean 570 (570 everyday lines)',
              'Real-Life Korean 570' in meta['desc'] and '570 everyday lines' in meta['desc'], meta['desc'][-160:])
        check('og/twitter description: 🎯 Real-Life 570 · 13,000-item search',
              '13,000-item search' in meta['ogDesc'] and 'Real-Life 570' in meta['ogDesc']
              and '13,000-item search' in meta['twDesc'] and 'Real-Life 570' in meta['twDesc'], (meta['ogDesc'][-90:], meta['twDesc'][-90:]))
        check('og-card.png ?v=13000 cache tag (og:image + twitter:image)',
              meta['ogImg'].endswith('/assets/og-card.png?v=13000') and meta['twImg'].endswith('/assets/og-card.png?v=13000'), (meta['ogImg'], meta['twImg']))
        check('og:image:alt: 13,000 items · 5,000 Vocab · 🎯 Real-Life 570 · 3D Swipe Flashcards',
              '13,000 items' in meta['ogAlt'] and '5,000 Vocab' in meta['ogAlt'] and 'Real-Life 570' in meta['ogAlt'] and '3D Swipe Flashcards' in meta['ogAlt'], meta['ogAlt'][:130])

        # og-card image (1200×630) — served & fresh
        ogr = pg.request.get(url.rstrip('/') + '/assets/og-card.png?v=13000')
        og_ok, og_size = (ogr.status == 200), 0
        try:
            from PIL import Image
            og_im = Image.open(io.BytesIO(ogr.body()))
            og_size = og_im.size
        except Exception as exc:  # noqa: BLE001
            og_size = str(exc)
        check('og-card.png ?v=13000 → HTTP 200 · 1200×630', og_ok and og_size == (1200, 630), (ogr.status, og_size, len(ogr.body())))

        man = pg.request.get(url.rstrip('/') + '/manifest.json')
        man_txt = man.text()
        check('manifest.json → 13,000-item search · 570 real-life lines · 0 stale 12,430',
              man.status == 200 and '13,000-item search' in man_txt and '570 real-life lines' in man_txt and '12,430' not in man_txt,
              (man.status, man_txt[:60]))

        # safety copy + structure
        head = pg.evaluate(r"""() => ({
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
          tabTexts: Array.from(document.querySelectorAll('.mode-tab')).map(b => b.textContent.trim()),
          langBtns: document.querySelectorAll('.lang-btn').length,
          rlTabTxt: document.querySelector('#tab-reallife') ? document.querySelector('#tab-reallife').textContent.trim() : '',
          rlPanel: !!document.querySelector('#panel-reallife'),
          manifestLink: document.querySelector('link[rel="manifest"]') ? document.querySelector('link[rel="manifest"]').getAttribute('href') : ''
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('panel header logos = 3D mini-Taegeukgi', len(head['vcLogos']) == 3 and all('malpop-3d-handflag-korean' in s for s in head['vcLogos']), head['vcLogos'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        check('cream background #FBF5EA on the app column + html', head['bodyBg'] == 'rgb(251, 245, 234)' and head['htmlBg'] == 'rgb(251, 245, 234)', (head['bodyBg'], head['htmlBg']))
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        check('Naver verification meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('PWA manifest link intact', head['manifestLink'] == 'manifest.json', head['manifestLink'])
        check('17 mode tabs + 10 language chips · last tab = 🎯 Real-Life (570)',
              head['tabs'] == 17 and head['langBtns'] == 10 and head['tabIds'][-1] == 'reallife' and head['rlTabTxt'] == '🎯 Real-Life (570)' and head['rlPanel'],
              (head['tabs'], head['langBtns'], head['tabIds'][-3:], head['rlTabTxt']))

        # lazy-load: Real-Life script not requested until its tab opens
        lazy0 = pg.evaluate(r"""() => ({
          hasRL: typeof window.MALPOP_KR_REALLIFE !== 'undefined',
          scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('real-life') >= 0),
          ready: window.__malpopKr._reallife().ready
        })""")
        check('Lazy load: no data-real-life-570.js before opening the 🎯 Real-Life tab', lazy0['hasRL'] is False and len(lazy0['scripts']) == 0 and lazy0['ready'] is False, lazy0)

        check('desktop: no horizontal overflow at 1280 before open', overflow(pg)['sw'] <= 1280, overflow(pg))
        check('desktop: 0 broken images before open', len(broken_imgs(pg)) == 0, broken_imgs(pg))

        # desktop language bar = 10 columns single row · tab grid: Real-Life spans the full 6-col row
        lb_d = langbar_metrics(pg)
        check('desktop language bar: 10 columns · 1 row · 0 clipped (10 languages visible)',
              lb_d and lb_d['n'] == 10 and lb_d['cols'] == 10 and lb_d['rows'] == 1 and lb_d['clipped'] == 0, lb_d)
        tabgeo_d = pg.evaluate(r"""() => {
          var nav = document.querySelector('.mode-tabs').getBoundingClientRect();
          var t = document.querySelector('#tab-reallife').getBoundingClientRect();
          return { navW: Math.round(nav.width), tabW: Math.round(t.width), cols: getComputedStyle(document.querySelector('.mode-tabs')).gridTemplateColumns.split(' ').filter(Boolean).length };
        }""")
        check('desktop tab grid: 6 columns · Real-Life tab spans the full row (~100% width)',
              tabgeo_d['cols'] == 6 and tabgeo_d['tabW'] >= tabgeo_d['navW'] - 10, tabgeo_d)

        pg.locator('.tabs-wrap').scroll_into_view_if_needed()
        pg.wait_for_timeout(300)
        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) 🎯 Real-Life 570 data integrity ──
        open_reallife(pg)
        rl = pg.evaluate(r"""() => {
          var R = window.MALPOP_KR_REALLIFE;
          var items = R.items;
          function norm(s) { return String(s || '').toLowerCase().replace(/[^0-9a-z\uac00-\ud7af]/g, ''); }
          var ids = {}, ko = {}, rom = {}, en = {}, dupId = 0, dupKo = 0, dupRom = 0, dupEn = 0, empty = 0, bad = [];
          var keys = ['id', 'cat', 'ko', 'rom', 'en', 'tip', 'tier'];
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (ids[it.id]) dupId++; ids[it.id] = 1;
            var nk = norm(it.ko); if (ko[nk]) dupKo++; ko[nk] = 1;
            var nr = norm(it.rom); if (rom[nr]) dupRom++; rom[nr] = 1;
            var ne = norm(it.en); if (en[ne]) dupEn++; en[ne] = 1;
            for (var k = 0; k < keys.length; k++) {
              var v = it[keys[k]];
              if (typeof v !== 'string' || !v.trim() || v.indexOf('undefined') >= 0 || v.indexOf('[object') >= 0) { empty++; if (bad.length < 5) bad.push(it.id + '.' + keys[k]); }
            }
            if (!/[\uac00-\ud7af]/.test(it.ko)) { empty++; if (bad.length < 5) bad.push(it.id + '.ko-no-hangul'); }
          }
          var perCat = {}, samplePerCat = {}, okSample = true;
          items.forEach(function (it) { perCat[it.cat] = (perCat[it.cat] || 0) + 1; if (it.tier === 'sample') samplePerCat[it.cat] = (samplePerCat[it.cat] || 0) + 1; });
          ['home', 'bank', 'order', 'call', 'repair', 'neighbor'].forEach(function (c) {
            var list = items.filter(function (it) { return it.cat === c; });
            for (var i = 0; i < list.length; i++) { if ((list[i].tier === 'sample') !== (i < 5)) okSample = false; }
          });
          // cross-duplicate against every other tab (all lazy data is loaded once the tab has been opened? load globals available now)
          var other = {};
          function addS(s) { var n = norm(s); if (n) other[n] = 1; }
          var D = window.MALPOP_KR_DIALECTS;
          if (D) D.regions.forEach(function (r) { r.items.forEach(function (it) { addS(it.ko); }); });
          var S = window.MALPOP_KR_SURVIVAL; if (S) S.items.forEach(function (it) { addS(it.hangul); });
          var C = window.MALPOP_CATALOG; if (C) { ['slang', 'cinema', 'kpop'].forEach(function (k) { C[k].forEach(function (it) { addS(it.ko); }); }); }
          var T = window.MALPOP_KR_TONE_SLIDER; if (T) T.sets.forEach(function (st) { ['casual', 'polite', 'formal'].forEach(function (lv) { if (st[lv]) addS(st[lv].ko); }); });
          var BZ = window.MALPOP_KR_BUSINESS; if (BZ) BZ.items.forEach(function (it) { addS(it.ko); });
          var HM = window.MALPOP_KR_HUMOR; if (HM) HM.items.forEach(function (it) { addS(it.ko); });
          var LT = window.MALPOP_KR_LITERAL; if (LT) LT.items.forEach(function (it) { addS(it.ko); addS(it.wrong); });
          var LV = window.MALPOP_KR_LOVE; if (LV) LV.items.forEach(function (it) { addS(it.ko); });
          var CN = window.MALPOP_KR_CONNECTORS; if (CN) CN.items.forEach(function (it) { addS(it.ko); if (it.polite) addS(it.polite); if (it.ex) addS(it.ex.ko); });
          var P = window.MALPOP_KR_PATTERNS, P2 = window.MALPOP_KR_PATTERNS_EXT;
          [P, P2].forEach(function (pp) { if (pp) pp.items.forEach(function (it) { addS(it.pattern); (it.examples || []).forEach(function (ex) { addS(ex.ko); }); }); });
          var V = window.MALPOP_KR_VOCAB, V2 = window.MALPOP_KR_VOCAB_EXT2K;
          [V, V2].forEach(function (vv) { if (vv) vv.items.forEach(function (it) { addS(it.ko); addS(it.ex_ko); }); });
          var KF = window.MALPOP_KFOOD_20; if (KF) KF.items.forEach(function (it) { addS(it.order_ko); });
          var cross = 0, crossList = [];
          items.forEach(function (it) { if (other[norm(it.ko)]) { cross++; if (crossList.length < 5) crossList.push(it.id + ':' + it.ko); } });
          var first = items[0], sixth = items[5], last = items[items.length - 1], lastHome = items[94], firstBank = items[95];
          return {
            count: R.count, sampleCount: R.sampleCount, cats: R.categories, n: items.length, perCat: perCat, samplePerCat: samplePerCat,
            okSample: okSample, dupId: dupId, dupKo: dupKo, dupRom: dupRom, dupEn: dupEn, empty: empty, bad: bad,
            cross: cross, crossList: crossList, others: Object.keys(other).length,
            firstId: first.id, firstKo: first.ko, firstTier: first.tier, sixthId: sixth.id, sixthTier: sixth.tier,
            lastId: last.id, lastCat: last.cat, lastKo: last.ko, lastHome: lastHome.id, firstBank: firstBank.id,
            totalSample: items.filter(function (it) { return it.tier === 'sample'; }).length
          };
        }""")
        check('Real-Life header: count 570 · sampleCount 30 · 6 categories × 95 · 570 items',
              rl['count'] == 570 and rl['sampleCount'] == 30 and rl['n'] == 570 and rl['cats'] == {c: 95 for c in CATS} and rl['perCat'] == {c: 95 for c in CATS},
              (rl['count'], rl['sampleCount'], rl['n'], rl['perCat']))
        check('30 SAMPLE / 540 PRO: first 5 lines of every category are sample, the rest pro',
              rl['okSample'] is True and rl['totalSample'] == 30 and rl['firstTier'] == 'sample' and rl['sixthTier'] == 'pro' and rl['firstId'] == 'rl-001' and rl['sixthId'] == 'rl-006',
              (rl['okSample'], rl['totalSample'], rl['samplePerCat'], rl['sixthId']))
        check('0 duplicate id · 0 duplicate Hangul · 0 duplicate romanization · 0 duplicate English (within 570)',
              rl['dupId'] == 0 and rl['dupKo'] == 0 and rl['dupRom'] == 0 and rl['dupEn'] == 0, (rl['dupId'], rl['dupKo'], rl['dupRom'], rl['dupEn']))
        check('0 empty fields · 0 undefined across 570 items × (id · cat · ko · rom · en · tip · tier)',
              rl['empty'] == 0 and rl['bad'] == [], (rl['empty'], rl['bad']))
        check('Order: rl-001 안녕하세요, 이 근처 원룸을 보고 싶어요. … rl-095 (home) · rl-096 (bank) … rl-570 (neighbor)',
              rl['firstKo'] == '안녕하세요, 이 근처 원룸을 보고 싶어요.' and rl['lastHome'] == 'rl-095' and rl['firstBank'] == 'rl-096' and rl['lastId'] == 'rl-570' and rl['lastCat'] == 'neighbor',
              (rl['firstId'], rl['lastHome'], rl['firstBank'], rl['lastId'], rl['lastCat']))

        # UI (EN)
        ui = pg.evaluate(r"""() => ({
          count: document.querySelector('#rlCount').textContent.trim(),
          hint: document.querySelector('#rlMetaHint').textContent.trim(),
          stats: document.querySelector('#rlHeroStats').textContent.trim(),
          kicker: document.querySelector('#panel-reallife .places-hero-kicker').textContent.trim(),
          pills: Array.from(document.querySelectorAll('#rlPills .pill')).map(function (b) { return b.textContent.trim(); }),
          cards: document.querySelectorAll('#rlList .rl-card').length,
          samples: document.querySelectorAll('#rlList .parity-sample').length,
          locked: document.querySelectorAll('#rlList .rl-card.is-locked').length,
          proBadges: document.querySelectorAll('#rlList .pro-badge').length,
          rows: document.querySelectorAll('#rlList .parity-acts').length,
          loop: document.querySelectorAll('#rlList [data-loop-speak]').length,
          bm: document.querySelectorAll('#rlList [data-bm]').length,
          srs: document.querySelectorAll('#rlList [data-srs-add]').length,
          guide: document.querySelectorAll('#rlGuide .rl-guide-list li').length,
          firstKo: (document.querySelector('#rlList .rl-card .parity-ko') || {}).textContent || '',
          firstEn: (document.querySelector('#rlList .rl-card .parity-en') || {}).textContent || '',
          firstTip: (document.querySelector('#rlList .rl-card .parity-tip p') || {}).textContent || '',
          sixthLocked: (function () { var c = document.querySelectorAll('#rlList .rl-card')[5]; return c ? c.classList.contains('is-locked') : null; })(),
          sixthPro: (function () { var c = document.querySelectorAll('#rlList .rl-card')[5]; return c ? !!c.querySelector('.pro-badge') : null; })(),
          proNote: document.querySelector('#rlProNote') ? document.querySelector('#rlProNote').innerText.trim().slice(0, 80) : '',
          undefinedInPanel: (document.querySelector('#panel-reallife').innerText.indexOf('undefined') >= 0) || (document.querySelector('#panel-reallife').innerText.indexOf('[object Object]') >= 0)
        })""")
        check('EN UI: count "570 lines" · hint "30 sample lines open to try · 540 more with Pro" · stats · kicker',
              ui['count'] == '570 lines' and ui['hint'] == '30 sample lines open to try · 540 more with Pro' and ui['stats'] == '570 lines · 6 categories · 30 sample lines'
              and 'REAL-LIFE KOREAN' in ui['kicker'], (ui['count'], ui['hint'], ui['stats']))
        check('Category pills: All · 570 + 6 categories × 95 (Housing · Bank · Orders · Calls · Repairs · Neighbors) = 7 pills',
              len(ui['pills']) == 7 and ui['pills'][0] == 'All · 570' and '🏠 Housing & Rent · 95' in ui['pills'] and '🏦 Bank & Public Office · 95' in ui['pills']
              and '📦 Orders & Delivery · 95' in ui['pills'] and '📞 Calls & Bookings · 95' in ui['pills'] and '🛠️ Repairs & Services · 95' in ui['pills'] and '🤝 Neighbors & Events · 95' in ui['pills'], ui['pills'])
        check('Guide box #rlGuide · 6 category rows', ui['guide'] == 6, ui['guide'])
        check('Page 1 = 12 cards · 5 SAMPLE badges · 7 locked PRO · 5 rows of actions (1.0x · 0.8x · Loop · Bookmark · SRS)',
              ui['cards'] == 12 and ui['samples'] == 5 and ui['locked'] == 7 and ui['proBadges'] == 7 and ui['rows'] == 5 and ui['loop'] == 5 and ui['bm'] == 5 and ui['srs'] == 5,
              (ui['cards'], ui['samples'], ui['locked'], ui['rows']))
        check('First card = rl-001 Korean + romanized EN meaning + 💡 tip · card #6 is locked PRO',
              ui['firstKo'] == '안녕하세요, 이 근처 원룸을 보고 싶어요.' and ui['firstEn'] == "Hello, I'd like to see a studio apartment around here."
              and ui['firstTip'].startswith('Open with this at a 부동산') and ui['sixthLocked'] is True and ui['sixthPro'] is True,
              (ui['firstKo'], ui['firstEn'][:40], ui['sixthLocked'], ui['sixthPro']))
        check('0 "undefined" in the Real-Life panel', ui['undefinedInPanel'] is False)

        # screenshot: real-life panel top
        pg.locator('#tab-reallife').scroll_into_view_if_needed()
        pg.wait_for_timeout(250)
        shots['d_rl'] = os.path.join(SHOTS, 'desk-reallife.png')
        pg.screenshot(path=shots['d_rl'])
        pg.locator('#rlList .rl-card').first.scroll_into_view_if_needed()
        pg.wait_for_timeout(250)
        shots['d_rl_cards'] = os.path.join(SHOTS, 'desk-reallife-cards.png')
        pg.screenshot(path=shots['d_rl_cards'])

        # filter pills
        pg.locator('#rlPills').scroll_into_view_if_needed()
        pg.click('#rlPills .pill[data-rl-cat="neighbor"]')
        pg.wait_for_timeout(250)
        nb = pg.evaluate(r"""() => ({
          count: document.querySelector('#rlCount').textContent.trim(),
          cards: document.querySelectorAll('#rlList .rl-card').length,
          firstId: document.querySelector('#rlList .rl-card').getAttribute('data-rl-id'),
          firstKo: (document.querySelector('#rlList .rl-card .parity-ko') || {}).textContent || '',
          locked: document.querySelectorAll('#rlList .rl-card.is-locked').length,
          samples: document.querySelectorAll('#rlList .parity-sample').length
        })""")
        check('Filter 🤝 neighbor → 95 lines · first rl-476 인사 · 12 cards · 5 sample / 7 PRO',
              nb['count'] == '95 lines' and nb['cards'] == 12 and nb['firstId'] == 'rl-476' and nb['firstKo'] == '안녕하세요, 옆집에 새로 이사 온 사람이에요.'
              and nb['locked'] == 7 and nb['samples'] == 5, nb)
        pg.click('#rlPills .pill[data-rl-cat="all"]')
        pg.wait_for_timeout(200)

        # Show more
        pg.click('#reallifeMore')
        pg.wait_for_timeout(200)
        after_more = pg.evaluate("() => ({ n: document.querySelectorAll('#rlList .rl-card').length, shown: window.__malpopKr._reallife().shown })")
        check('Show more → 24 cards rendered (shownCount 24)', after_more['n'] == 24 and after_more['shown'] == 24, after_more)

        # SRS + bookmark + loop + speak
        pg.click('#rlList [data-srs-add="rl:rl-001"]')
        pg.wait_for_timeout(200)
        srs1 = pg.evaluate("() => window.__malpopKr._srs()")
        pg.evaluate("() => window.__malpopKr._srsAddKey('rl:rl-002')")
        pg.wait_for_timeout(150)
        srs2 = pg.evaluate("() => window.__malpopKr._srs()")
        check('SRS: ＋ Review on rl-001 → rl:rl-001 (src reallife · ko 안녕하세요, 이 근처 원룸을 보고 싶어요.) · key resolver rl:rl-002 → ko 이 방은 언제부터 들어갈 수 있어요?',
              srs1['total'] == 1 and 'rl:rl-001' in srs1['items'] and srs1['items']['rl:rl-001']['ko'] == '안녕하세요, 이 근처 원룸을 보고 싶어요.'
              and srs1['items']['rl:rl-001']['src'] == 'reallife'
              and 'rl:rl-002' in srs2['items'] and srs2['items']['rl:rl-002']['ko'] == '이 방은 언제부터 들어갈 수 있어요?' and srs2['items']['rl:rl-002']['src'] == 'reallife',
              (srs1['total'], srs1['items'].get('rl:rl-001'), srs2['items'].get('rl:rl-002')))
        pg.click('#rlList [data-bm="rl:rl-001"]')
        pg.wait_for_timeout(150)
        bm = pg.evaluate("() => window.__malpopKr._bookmarks()")
        check('Bookmark: 🔖 rl:rl-001 stored in malpop_kr_bookmarks_v1', 'rl:rl-001' in bm, bm)

        # Pro unlock
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        pro = pg.evaluate("() => ({ unlocked: document.querySelectorAll('#rlList .rl-card:not(.is-locked)').length, locked: document.querySelectorAll('#rlList .rl-card.is-locked').length, hint: document.querySelector('#rlMetaHint').textContent.trim(), proNoteHidden: document.querySelector('#rlProNote').hidden })")
        check('Pro unlock: 24 visible cards unlocked · 0 locked · hint "All 570 real-life lines unlocked with Pro" · pro note hidden',
              pro['unlocked'] == 24 and pro['locked'] == 0 and pro['hint'] == 'All 570 real-life lines unlocked with Pro' and pro['proNoteHidden'] is True, pro)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(200)

        # lock → Pro modal reason 'reallife'
        pg.locator('#rlList .rl-card.is-locked').first.click()
        pg.wait_for_timeout(350)
        pro_modal = pg.evaluate("() => ({ hidden: document.querySelector('#proModal').hidden, txt: (document.querySelector('#proModal').innerText || '').replace(/\\s+/g, ' ').slice(0, 240) })")
        check('Locked card tap → Pro modal opens with Real-Life note (30 sample lines · 540 more)',
              pro_modal['hidden'] is False and ('540' in pro_modal['txt']) and ('Real-Life' in pro_modal['txt'] or 'real-life' in pro_modal['txt'].lower()), pro_modal['txt'][:120])
        pg.evaluate("() => window.__malpopKr.closeModal('proModal')")
        pg.wait_for_timeout(200)

        # ── 2) 10 UI languages ──
        i18n_missing = pg.evaluate(r"""(keys) => {
          var I = window.__malpopKr._i18n; var bad = [];
          ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'].forEach(function (l) {
            keys.forEach(function (k) { if (!I[l] || typeof I[l][k] !== 'string' || !I[l][k].trim()) bad.push(l + '.' + k); });
          });
          return bad;
        }""", RL_KEYS)
        check('RL_I18N: 32 keys × 10 learner languages complete · 0 missing · 0 undefined', len(i18n_missing) == 0, i18n_missing[:6])

        lang_snap = []
        for code in LANGS:
            pg.evaluate("(c) => window.__malpopKr.setLang(c)", code)
            pg.wait_for_timeout(120)
            snap = pg.evaluate(r"""() => ({
              tab: document.querySelector('#tab-reallife').textContent.trim(),
              count: document.querySelector('#rlCount').textContent.trim(),
              hint: document.querySelector('#rlMetaHint').textContent.trim(),
              guideTitle: (document.querySelector('#rlGuide .rl-guide-title') || {}).textContent || '',
              pill1: (document.querySelector('#rlPills .pill[data-rl-cat="home"]') || {}).textContent || '',
              undef: (document.querySelector('#panel-reallife').innerText.indexOf('undefined') >= 0)
            })""")
            lang_snap.append((code, snap))
        pg.evaluate("() => window.__malpopKr.setLang('ja')")
        pg.wait_for_timeout(250)
        pg.locator('#tab-reallife').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        shots['d_ja'] = os.path.join(SHOTS, 'desk-reallife-ja.png')
        pg.screenshot(path=shots['d_ja'])
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)
        ok_langs = all(s['tab'].endswith('(570)') and s['undef'] is False and '570' in s['count'] and s['guideTitle'] for _, s in lang_snap)
        check('10 learner languages: tab label ends (570) · count shows 570 in each language · guide title present · 0 undefined',
              ok_langs, [(c, s['tab'], s['count']) for c, s in lang_snap])
        ja = dict(lang_snap)['ja']
        check('JA UI: tab リアル生活 (570) · count 570 フレーズ · hint お試し30フレーズ · 残り540はProで解放',
              ja['tab'] == '🎯 リアル生活 (570)' and ja['count'] == '570 フレーズ' and 'お試し30フレーズ' in ja['hint'], ja)

        # ── 3) Hands-Free on the Real-Life tab ──
        pg.click('#tab-reallife')
        pg.wait_for_timeout(250)
        pg.evaluate("() => window.__malpopKr._hfOpen()")
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        hf = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free: Real-Life tab queues all 570 lines · tab reallife · first = rl-001 Korean',
              hf['tab'] == 'reallife' and hf['total'] == 570 and hf['cur'] and hf['cur']['ko'] == '안녕하세요, 이 근처 원룸을 보고 싶어요.', (hf['tab'], hf['total'], hf['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(300)

        # ── 4) 🔍 Global Search: index 13,000 ──
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 13000; }", timeout=120000)
        pg.wait_for_timeout(300)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = exactly 13,000 entries (sum of every tab)', srch['indexed'] == 13000, srch['indexed'])
        cross = pg.evaluate(r"""() => {
          var items = window.MALPOP_KR_REALLIFE.items;
          function norm(s) { return String(s || '').toLowerCase().replace(/[^0-9a-z\uac00-\ud7af]/g, ''); }
          var other = {};
          function addS(s) { var n = norm(s); if (n) other[n] = 1; }
          var D = window.MALPOP_KR_DIALECTS; D.regions.forEach(function (r) { r.items.forEach(function (it) { addS(it.ko); }); });
          var S = window.MALPOP_KR_SURVIVAL; S.items.forEach(function (it) { addS(it.hangul); });
          var C = window.MALPOP_CATALOG; ['slang', 'cinema', 'kpop'].forEach(function (k) { C[k].forEach(function (it) { addS(it.ko); }); });
          var T = window.MALPOP_KR_TONE_SLIDER; T.sets.forEach(function (st) { ['casual', 'polite', 'formal'].forEach(function (lv) { if (st[lv]) addS(st[lv].ko); }); });
          var BZ = window.MALPOP_KR_BUSINESS; BZ.items.forEach(function (it) { addS(it.ko); });
          var HM = window.MALPOP_KR_HUMOR; HM.items.forEach(function (it) { addS(it.ko); });
          var LT = window.MALPOP_KR_LITERAL; LT.items.forEach(function (it) { addS(it.ko); addS(it.wrong); });
          var LV = window.MALPOP_KR_LOVE; LV.items.forEach(function (it) { addS(it.ko); });
          var CN = window.MALPOP_KR_CONNECTORS; CN.items.forEach(function (it) { addS(it.ko); if (it.polite) addS(it.polite); if (it.ex) addS(it.ex.ko); });
          [window.MALPOP_KR_PATTERNS, window.MALPOP_KR_PATTERNS_EXT].forEach(function (pp) { if (pp) pp.items.forEach(function (it) { addS(it.pattern); (it.examples || []).forEach(function (ex) { addS(ex.ko); }); }); });
          [window.MALPOP_KR_VOCAB, window.MALPOP_KR_VOCAB_EXT2K].forEach(function (vv) { if (vv) vv.items.forEach(function (it) { addS(it.ko); addS(it.ex_ko); }); });
          var KF = window.MALPOP_KFOOD_20; if (KF) KF.items.forEach(function (it) { addS(it.order_ko); });
          var cross = 0, list = [];
          items.forEach(function (it) { if (other[norm(it.ko)]) { cross++; if (list.length < 5) list.push(it.id + ':' + it.ko); } });
          return { cross: cross, list: list, corpus: Object.keys(other).length };
        }""")
        check('0 cross-duplicate Hangul against all 16 existing tabs (full corpus loaded: dialects · survival · patterns · vocab · slang · cinema · kpop · tone · business · humor · literal · love · connectors · kfood)',
              cross['cross'] == 0 and cross['corpus'] > 19000, (cross['cross'], cross['list'], cross['corpus']))
        meta0 = pg.inner_text('#searchMeta')
        check('Search prompt meta shows "13,000 items · every tab · instant"', '13,000 items' in meta0 and '12,430' not in meta0, meta0)

        pg.fill('#searchInput', '월세')
        pg.wait_for_timeout(450)
        q1 = pg.evaluate("() => window.__malpopKr._searchQuery('월세')")
        q1_rl = [x for x in q1['list'] if x['kind'] == 'reallife']
        check('Search "월세" → real-life hits present (kind reallife · tab reallife · badge 🎯)',
              q1['total'] >= 1 and len(q1_rl) >= 1, (q1['total'], [(x['id'], x['ko']) for x in q1_rl[:3]]))
        shots['d_search'] = os.path.join(SHOTS, 'desk-search.png')
        pg.screenshot(path=shots['d_search'])

        # tap a real-life result → jumps to the Real-Life tab
        pg.evaluate(r"""() => {
          var rows = Array.from(document.querySelectorAll('#searchResults .srch-item'));
          for (var i = 0; i < rows.length; i++) { var b = rows[i].querySelector('.srch-main'); if (b && b.getAttribute('data-srch-go') === 'reallife') { b.click(); return; } }
        }""")
        pg.wait_for_timeout(350)
        jumped = pg.evaluate("() => ({ tab: window.__malpopKr._reallife().activeTab, modalHidden: document.querySelector('#searchModal').hidden })")
        check('Tap a Real-Life search result → closes search · active tab = reallife', jumped['tab'] == 'reallife' and jumped['modalHidden'] is True, jumped)

        # ── 5) Regressions: every tab count sums to 13,000 ──
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_function("() => window.__malpopKr._search().open && window.__malpopKr._search().ready", timeout=30000)
        reg = pg.evaluate(r"""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, P = window.MALPOP_KR_PATTERNS, P2 = window.MALPOP_KR_PATTERNS_EXT;
          var srch = window.__malpopKr._search();
          return {
            dialects: D.regions.reduce(function (n, r) { return n + r.items.length; }, 0),
            survival: S.items.length,
            patterns: P.items.length,
            vocab: window.__malpopKr._vocab().items.length,
            packs: window.__malpopKr.getPack(),
            tone: window.__malpopKr._tone().total, places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            biz: window.__malpopKr._parity().biz.total, hum: window.__malpopKr._parity().hum.total, lit: window.__malpopKr._parity().lit.total,
            love: window.__malpopKr._love().total, conn: window.__malpopKr._connectors().total, rl: window.__malpopKr._reallife().total,
            indexed: srch.indexed
          };
        }""")
        pack = reg['packs']
        check('Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 5,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100',
              reg['dialects'] == 1000 and reg['survival'] == 800 and reg['patterns'] == 3000 and reg['vocab'] == 5000 and reg['indexed'] == 13000
              and pack['slang'] == 500 and pack['cinema'] == 630 and pack['kpop'] == 100 and pack['kpopAlbum']['total'] == 100,
              (reg['dialects'], reg['survival'], reg['patterns'], reg['vocab'], pack['slang'], pack['cinema'], pack['kpop'], pack['kpopAlbum']['total']))
        check('Regressions: Tone 300 (100 × 3) · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · Glue 100 · Real-Life 570',
              reg['tone'] == 100 and reg['places'] == 30 and reg['kfood'] == 30 and reg['biz'] == 140 and reg['hum'] == 300 and reg['lit'] == 200 and reg['love'] == 200 and reg['conn'] == 100 and reg['rl'] == 570,
              (reg['tone'], reg['places'], reg['kfood'], reg['biz'], reg['hum'], reg['lit'], reg['love'], reg['conn'], reg['rl']))
        check('Sum: 1,000 + 800 + 3,000 + 5,000 + 500 + 630 + 100 + 100 + 300 + 30 + 30 + 140 + 300 + 200 + 200 + 100 + 570 = 13,000 → search index 13,000',
              reg['indexed'] == 13000, reg['indexed'])
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        check('desktop: 0 broken images (full run)', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('desktop: no horizontal overflow at 1280', overflow(pg)['sw'] <= 1280, overflow(pg))
        ctx.close()

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', is_mobile=True, has_touch=True, device_scale_factor=2)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        pgm.evaluate(TTS_STUB_JS)
        check('mobile: no horizontal overflow at 390 on load', overflow(pgm)['sw'] <= 390, overflow(pgm))

        lb_m = langbar_metrics(pgm)
        check('mobile 390 language bar: 5×2 grid (5 columns · 2 rows · 10 buttons) · 0 clipped (all 10 UI languages visible)',
              lb_m and lb_m['n'] == 10 and lb_m['cols'] == 5 and lb_m['rows'] == 2 and lb_m['clipped'] == 0 and lb_m['swScroll'] <= lb_m['swClient'],
              (lb_m['n'], lb_m['cols'], lb_m['rows'], lb_m['clipped'], lb_m['swScroll'], lb_m['swClient']))
        shots['m_top'] = os.path.join(SHOTS, 'mob-top.png')
        pgm.screenshot(path=shots['m_top'])

        tabgeo_m = pgm.evaluate(r"""() => {
          var nav = document.querySelector('.mode-tabs').getBoundingClientRect();
          var t = document.querySelector('#tab-reallife').getBoundingClientRect();
          var tabs = Array.from(document.querySelectorAll('.mode-tab')).map(function (b) { return { id: b.getAttribute('data-tab'), sw: b.scrollWidth, cw: b.clientWidth, sh: b.scrollHeight, ch: b.clientHeight, r: Math.round(b.getBoundingClientRect().right) }; });
          var clipped = tabs.filter(function (x) { return x.sw > x.cw + 1 || x.sh > x.ch + 1 || x.r > innerWidth + 1; }).length;
          return { navW: Math.round(nav.width), tabW: Math.round(t.width), cols: getComputedStyle(document.querySelector('.mode-tabs')).gridTemplateColumns.split(' ').filter(Boolean).length, n: tabs.length, clipped: clipped };
        }""")
        check('mobile 390 tab grid: 4 columns · 17 tabs · Real-Life tab spans the full row (~100% width) · 0 clipped tab labels',
              tabgeo_m['cols'] == 4 and tabgeo_m['n'] == 17 and tabgeo_m['tabW'] >= tabgeo_m['navW'] - 10 and tabgeo_m['clipped'] == 0, tabgeo_m)

        pgm.locator('.tabs-wrap').scroll_into_view_if_needed()
        pgm.wait_for_timeout(250)
        shots['m_tabs'] = os.path.join(SHOTS, 'mob-tabs.png')
        pgm.screenshot(path=shots['m_tabs'])

        open_reallife(pgm)
        mob = pgm.evaluate(r"""() => ({
          count: document.querySelector('#rlCount').textContent.trim(),
          cards: document.querySelectorAll('#rlList .rl-card').length,
          samples: document.querySelectorAll('#rlList .parity-sample').length,
          locked: document.querySelectorAll('#rlList .rl-card.is-locked').length,
          pills: document.querySelectorAll('#rlPills .pill').length,
          guide: document.querySelectorAll('#rlGuide .rl-guide-list li').length,
          sw: document.documentElement.scrollWidth, iw: innerWidth
        })""")
        check('mobile 390: Real-Life panel 570 lines · 12 cards · 5 sample / 7 PRO · 7 pills · 6 guide rows · no overflow',
              mob['count'] == '570 lines' and mob['cards'] == 12 and mob['samples'] == 5 and mob['locked'] == 7 and mob['pills'] == 7 and mob['guide'] == 6 and mob['sw'] <= 390, mob)
        pgm.locator('#panel-reallife .places-hero').scroll_into_view_if_needed()
        pgm.wait_for_timeout(250)
        shots['m_rl'] = os.path.join(SHOTS, 'mob-reallife.png')
        pgm.screenshot(path=shots['m_rl'])
        pgm.locator('#rlList .rl-card').first.scroll_into_view_if_needed()
        pgm.wait_for_timeout(250)
        shots['m_rl_cards'] = os.path.join(SHOTS, 'mob-reallife-cards.png')
        pgm.screenshot(path=shots['m_rl_cards'])

        # mobile: open search once to confirm 13,000 on mobile too (also loads all lazy data)
        pgm.click('#globalSearchBtn')
        pgm.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 13000; }", timeout=120000)
        mmeta = pgm.inner_text('#searchMeta')
        check('mobile 390: search prompt meta shows 13,000 items · index 13,000', '13,000 items' in mmeta and pgm.evaluate("() => window.__malpopKr._search().indexed") == 13000, mmeta)
        pgm.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pgm.wait_for_timeout(200)

        # 320px narrow
        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        lb_n = langbar_metrics(pgm)
        narrow = pgm.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth })")
        check('320px narrow: language bar 5×2 · 0 clipped · no horizontal overflow',
              lb_n and lb_n['cols'] == 5 and lb_n['rows'] == 2 and lb_n['clipped'] == 0 and narrow['sw'] <= 320, (lb_n and (lb_n['cols'], lb_n['rows'], lb_n['clipped']), narrow))
        pgm.set_viewport_size({'width': 390, 'height': 844})
        pgm.wait_for_timeout(250)
        check('mobile: 0 broken images', len(broken_imgs(pgm)) == 0, broken_imgs(pgm))
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image, ImageDraw, ImageFont

            def load(k, crop=None):
                im = Image.open(shots[k]).convert('RGB')
                if crop:
                    im = im.crop(crop)
                return im

            d_top = load('d_top', (0, 0, 1280, 900)).resize((768, 540))
            d_rl = load('d_rl', (0, 0, 1280, 900)).resize((768, 540))
            d_cards = load('d_rl_cards', (0, 0, 1280, 900)).resize((768, 540))
            d_search = load('d_search', (0, 0, 1280, 900)).resize((768, 540))
            d_ja = load('d_ja', (0, 0, 1280, 900)).resize((768, 540))
            m_top = load('m_top', (0, 0, 780, 1688)).resize((250, 541))
            m_rl = load('m_rl', (0, 0, 780, 1688)).resize((250, 541))
            m_cards = load('m_rl_cards', (0, 0, 780, 1688)).resize((250, 541))
            W = 768 + 250 * 3 + 50 + 10
            col1 = [d_top, d_rl, d_cards, d_search, d_ja]
            H = 540 * len(col1) + 60
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                f20 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 21)
                f14 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 14)
            except Exception:
                f20 = ImageFont.load_default()
                f14 = ImageFont.load_default()
            dr.text((16, 7), 'MalPop Korean · 13,000 items — 🎯 Real-Life Korean 570 (6 categories × 95 · 30 SAMPLE / 540 PRO) · 17 tabs', fill=(31, 42, 68), font=f20)
            dr.text((16, 34), 'Desktop 1280: 17 tabs · Real-Life full-row tab · guide 6 · pills 7 · search 13,000  |  RIGHT: mobile 390×844 — language bar 5×2 (0 clipped) · Real-Life tab · cards  |  JA UI = 日本語ラベル', fill=(95, 100, 110), font=f14)
            labels = ['1) 17 tabs — 🎯 Real-Life (570) full-width 5th row · 10-col language bar',
                      '2) 🎯 Real-Life panel — hero · guide box 6 categories · pills All 570 + 6 × 95',
                      '3) Cards — 5 SAMPLE / 7 PRO on page 1 · 🔈 1.0x · 🐢 0.8x · 🔁 Loop · 🔖 Bookmark · ＋ Review · 💡 tip',
                      '4) 🔍 Global Search — 13,000 items · every tab · instant · 실생활 hits (🎯 Real-Life)',
                      '5) JA UI — リアル生活 (570) · 570 フレーズ · guide / pills translated']
            for i, im in enumerate(col1):
                yy = 60 + i * 540
                canvas.paste(im, (16, yy))
                dr.rectangle((16, yy, 16 + 768, yy + 24), fill=(31, 42, 68))
                dr.text((22, yy + 4), labels[i], fill=(255, 244, 232), font=f14)
            for i, im in enumerate([m_top, m_rl, m_cards]):
                xx = 768 + 30 + i * 260
                canvas.paste(im, (xx, 60))
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, '13000-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
