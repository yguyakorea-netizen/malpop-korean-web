#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🚀 v3.1 LIVE QA: korean.malpop.com 13,000 → 16,000 + workbook/Gumroad banner removed.

Runs on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Meta: 16,000-item search · 6,000 words × 35 topics · 4,000 core patterns · 1,800 survival × 26 categories ·
    og-card.png ?v=16000 (og:image + twitter:image) · 16,000 items alt · 0 stale "13,000" / "13000" in index.html / manifest.json
  · Workbook / Gumroad banner removed: #workbookBanner absent · .wb-entry/.wb-strip 0 · WORKBOOK_I18N 0 ·
    "gumroad" 0 in index.html · app.js · styles.css · (external Gumroad / Etsy / Littly shops untouched)
  · Survival 800 → 1,800 (+1,000 · 10 new categories × 100 · first 3 free → 78 SAMPLE / 1,722 PRO · 26 categories)
  · Patterns 3,000 → 4,000 (+1,000 · 10 new categories × 100 · 1 example each → 5,000 examples · 1st of each free →
    20 SAMPLE / 3,980 PRO · 20 categories)
  · Vocab 5,000 → 6,000 (+1,000 · 10 new topics × 100 · first 20 free → 700 SAMPLE / 5,300 PRO · 35 topics)
  · 100% original: 0 dup id / 0 dup Hangul / 0 dup pattern / 0 empty field · 10 learner languages complete
  · Dynamic category banners: catFreeFmt (survival) / catFreePatFmt (patterns) — "3 free · 97 pro" / "1 free · 99 pro"
    in all 10 UI languages
  · 🔍 Global Search: index exactly 16,000 (sum of every tab) · meta "16,000 items · every tab · instant" ·
    new-pack hits (유심 · 캠핑 · 전세 · 회의) · tap → jump
  · 🎧 Hands-Free: survival bank 100 · patterns work 100 · vocab camping 100 · vocab all 6,000
  · MP3 895 untouched (audio/sample 146 + HTTP 200 spot check) · smart voice pickVoice kept · privacy.html 200 ·
    Pro lock structure + Pro modal copy updated

Usage: python3 qa/verify_16000.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, io, glob, threading, http.server, socketserver, functools, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'v31-16k')
DEFAULT_OUT = '/workspace/downloads/malpop-korean-16k-nowb-live-2026-12-30.png'

LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']
I18N_KEYS = ['heroSub', 'tabSurvival', 'tabPatterns', 'proSub', 'proF0t', 'proF0s', 'proF1t', 'proF1s', 'proF6t', 'proF6s',
             'proNoteSurvival', 'proNotePatterns', 'proNoteVocab', 'vocabBannerTitle', 'vocabBannerBadge', 'vocabBannerSub',
             'vocabBrandSub', 'vocabTitle', 'vocabIntro']
CATFREE_KEYS = ['catFree', 'catFreeFmt', 'catFreePatFmt', 'catFreePatterns']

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

# JS: integrity checks for the three ext3k packs + cross-dup against the whole site
EXT_JS = r"""(kind) => {
  var L = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'];
  function norm(s) { return String(s || '').toLowerCase().replace(/[^0-9a-z\uac00-\ud7af]/g, ''); }
  var E, unitKey, unitField, srcField, freeRule, per, catKey, idRe;
  if (kind === 'vocab') {
    E = window.MALPOP_KR_VOCAB_EXT3K; unitKey = 'topics'; catKey = 'cat'; unitField = 'ko'; freeRule = 20; idRe = /^voc-[a-z]+-\d{2,3}$/;
  } else if (kind === 'survival') {
    E = window.MALPOP_KR_SURVIVAL_EXT3K; unitKey = 'categories'; catKey = 'category'; unitField = 'hangul'; freeRule = 3; idRe = /^[a-z]+-\d{2,3}$/;
  } else {
    E = window.MALPOP_KR_PATTERNS_EXT3K; unitKey = 'categories'; catKey = 'category'; unitField = 'pattern'; freeRule = 1; idRe = /^pat-[a-z]+-\d{2,3}$/;
  }
  var items = E.items, units = E[unitKey], ids = {}, seen = {}, dupId = 0, dupKo = 0, empty = 0, bad = [], per = {}, freeN = 0, freeOk = true;
  function need(it, f) {
    var v = it[f];
    if (typeof v !== 'string' || !v.trim() || v.indexOf('undefined') >= 0 || v.indexOf('[object') >= 0) { empty++; if (bad.length < 6) bad.push(it.id + '.' + f); }
  }
  items.forEach(function (it) {
    if (!idRe.test(it.id)) { empty++; if (bad.length < 6) bad.push(it.id + '.id-format'); }
    if (ids[it.id]) dupId++; ids[it.id] = 1;
    var k = norm(it[unitField]); if (seen[k]) dupKo++; seen[k] = 1;
    per[it[catKey]] = (per[it[catKey]] || 0) + 1;
    if (it.free) freeN++;
    need(it, 'id'); if (kind !== 'survival') need(it, 'easy');
    if (kind === 'vocab') {
      need(it, 'ko'); need(it, 'pos'); need(it, 'kana'); need(it, 'zh_phon'); need(it, 'ex_ko'); need(it, 'ex_easy'); need(it, 'ex_kana'); need(it, 'ex_zh_phon');
      L.forEach(function (l) { need(it, 'meaning_' + l); need(it, 'ex_' + l); });
      if (!/[\uac00-\ud7af]/.test(it.ko) && !/[A-Za-z]/.test(it.ko)) { empty++; if (bad.length < 6) bad.push(it.id + '.ko-hangul'); }
    } else if (kind === 'survival') {
      need(it, 'hangul'); need(it, 'easy_phonetic'); need(it, 'kana'); need(it, 'zh_phon'); need(it, 'polite_level'); need(it, 'cat_icon');
      L.forEach(function (l) { need(it, 'meaning_' + l); need(it, 'tip_' + l); });
      if (!/[\uac00-\ud7af]/.test(it.hangul)) { empty++; if (bad.length < 6) bad.push(it.id + '.hangul'); }
    } else {
      need(it, 'pattern'); need(it, 'kana'); need(it, 'zh_phon');
      L.forEach(function (l) { need(it, 'meaning_' + l); need(it, 'tip_' + l); });
      if (!it.examples || it.examples.length !== 1) { empty++; if (bad.length < 6) bad.push(it.id + '.examples-len'); }
      else { var ex = it.examples[0]; need(ex, 'ko'); need(ex, 'easy'); need(ex, 'kana'); need(ex, 'zh_phon'); L.forEach(function (l) { need(ex, 'meaning_' + l); }); }
    }
  });
  units.forEach(function (u) {
    var list = items.filter(function (it) { return it[catKey] === u.id; });
    if (list.length !== 100) freeOk = false;
    for (var i = 0; i < list.length; i++) { if (!!list[i].free !== (i < freeRule)) freeOk = false; }
    ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'].forEach(function (l) { if (!u['name_' + l] || !u['tagline_' + l]) { empty++; if (bad.length < 6) bad.push(u.id + '.name_' + l); } });
  });
  // cross-dup against every other dataset on the site (new items only)
  var other = {};
  function addS(s) { var n = norm(s); if (n) other[n] = 1; }
  var D = window.MALPOP_KR_DIALECTS; if (D) D.regions.forEach(function (r) { r.items.forEach(function (it) { addS(it.ko); }); });
  // use object identity to exclude the pack itself
  var inPack = new Set(items);
  window.MALPOP_KR_SURVIVAL.items.forEach(function (it) { if (!inPack.has(it)) { addS(it.hangul); addS(it.meaning_en); } });
  var C = window.MALPOP_CATALOG; if (C) ['slang', 'cinema', 'kpop'].forEach(function (k) { C[k].forEach(function (it) { addS(it.ko); }); });
  var T = window.MALPOP_KR_TONE_SLIDER; if (T) T.sets.forEach(function (st) { ['casual', 'polite', 'formal'].forEach(function (lv) { if (st[lv]) addS(st[lv].ko); }); });
  var BZ = window.MALPOP_KR_BUSINESS; if (BZ) BZ.items.forEach(function (it) { addS(it.ko); });
  var HM = window.MALPOP_KR_HUMOR; if (HM) HM.items.forEach(function (it) { addS(it.ko); });
  var LT = window.MALPOP_KR_LITERAL; if (LT) LT.items.forEach(function (it) { addS(it.ko); addS(it.wrong); });
  var LV = window.MALPOP_KR_LOVE; if (LV) LV.items.forEach(function (it) { addS(it.ko); });
  var CN = window.MALPOP_KR_CONNECTORS; if (CN) CN.items.forEach(function (it) { addS(it.ko); if (it.polite) addS(it.polite); if (it.ex) addS(it.ex.ko); });
  [window.MALPOP_KR_PATTERNS, window.MALPOP_KR_PATTERNS_EXT, window.MALPOP_KR_PATTERNS_EXT3K].forEach(function (pp) { if (pp) pp.items.forEach(function (it) { if (inPack.has(it)) return; addS(it.pattern); (it.examples || []).forEach(function (ex) { addS(ex.ko); }); }); });
  [window.MALPOP_KR_VOCAB, window.MALPOP_KR_VOCAB_EXT2K, window.MALPOP_KR_VOCAB_EXT3K].forEach(function (vv) { if (vv) vv.items.forEach(function (it) { if (inPack.has(it)) return; addS(it.ko); addS(it.ex_ko); }); });
  var KF = window.MALPOP_KFOOD_20; if (KF) KF.items.forEach(function (it) { addS(it.order_ko); });
  var RL = window.MALPOP_KR_REALLIFE; if (RL) RL.items.forEach(function (it) { addS(it.ko); });
  var cross = 0, list = [];
  items.forEach(function (it) { if (other[norm(it[unitField])]) { cross++; if (list.length < 5) list.push(it.id + ':' + it[unitField]); } });
  return {
    n: items.length, units: units.length, per: per, dupId: dupId, dupKo: dupKo, empty: empty, bad: bad, freeN: freeN, freeOk: freeOk,
    cross: cross, crossList: list, corpus: Object.keys(other).length,
    firstId: items[0].id, lastId: items[items.length - 1].id, lastUnit: items[items.length - 1][catKey],
    firstFree: !!items[0].free, firstKo: items[0][unitField],
    unitIds: units.map(function (u) { return u.id; }).join(',')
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

    # ── repo-level checks ──
    mp3_all = glob.glob(os.path.join(REPO, '**', '*.mp3'), recursive=True)
    mp3_audio = glob.glob(os.path.join(REPO, 'audio', '**', '*.mp3'), recursive=True)
    mp3_sample = glob.glob(os.path.join(REPO, 'audio', 'sample', '*.mp3'))
    mp3_core = glob.glob(os.path.join(REPO, 'audio', 'core200', '*.mp3'))
    check('repo: 1,095 MP3 total (audio/ 471 = sample 146 + core200 200 + 125, assets 624) — original 895 preserved + 200 core',
          len(mp3_all) == 1095 and len(mp3_audio) == 471 and len(mp3_sample) == 146 and len(mp3_core) == 200,
          (len(mp3_all), len(mp3_audio), len(mp3_sample), len(mp3_core)))
    try:
        st = subprocess.run(['git', 'diff', '--name-only', 'HEAD', '--', 'audio', 'assets/audio'], cwd=REPO, capture_output=True, text=True).stdout.strip()
        st2 = subprocess.run(['git', 'status', '--short', '--', 'audio', 'assets/audio'], cwd=REPO, capture_output=True, text=True).stdout.strip()
        st2 = '\n'.join(l for l in st2.splitlines() if 'audio/core200/' not in l).strip()
    except Exception:  # noqa: BLE001
        st = st2 = ''
    check('repo: git diff/status — 0 legacy audio/ asset MP3 modified (new audio/core200/ additions allowed)', st == '' and st2 == '', (st[:80], st2[:80]))

    for fn in ('index.html', 'app.js', 'styles.css', 'manifest.json'):
        try:
            tx = open(os.path.join(REPO, fn), encoding='utf-8').read()
        except Exception:  # noqa: BLE001
            tx = ''
        bad = [t for t in ('gumroad', 'workbookBanner', 'WORKBOOK_I18N', 'wb-entry', 'wb-strip', '워크북') if t.lower() in tx.lower()]
        check('repo %s: workbook/Gumroad code 0 (gumroad · workbookBanner · WORKBOOK_I18N · wb-entry · wb-strip)' % fn, len(bad) == 0, bad)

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
            pg.wait_for_timeout(400)

        def langbar_metrics(pg):
            return pg.evaluate(r"""() => {
              var sw = document.querySelector('.lang-switch');
              if (!sw) return null;
              var swr = sw.getBoundingClientRect();
              var btn = Array.from(document.querySelectorAll('.lang-btn'));
              var rects = btn.map(function (b) { var r = b.getBoundingClientRect(); return { t: Math.round(r.top), l: Math.round(r.left), r: Math.round(r.right), sw: b.scrollWidth, cw: b.clientWidth, sh: b.scrollHeight, ch: b.clientHeight }; });
              var tops = []; rects.forEach(function (r) { if (tops.indexOf(r.t) < 0) tops.push(r.t); });
              var cols = getComputedStyle(sw).gridTemplateColumns.split(' ').filter(Boolean).length;
              var clipped = rects.filter(function (r) { return r.l < Math.floor(swr.left) - 1 || r.r > Math.ceil(swr.right) + 1 || r.sw > r.cw + 1 || r.sh > r.ch + 1; }).length;
              return { n: btn.length, cols: cols, rows: tops.length, clipped: clipped, swScroll: sw.scrollWidth, swClient: sw.clientWidth };
            }""")

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)
        pg.evaluate(TTS_STUB_JS)

        r = pg.request.get(url)
        raw = r.text()
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())
        check('index.html: 0 stale "13,000" / "13000" (incl. ?v=13000)', ('13,000' not in raw) and ('13000' not in raw), (raw.count('13,000'), raw.count('13000')))
        check('index.html carries 16,000-item search · 16,000 items · og-card.png?v=16000', '16,000-item search' in raw and '16,000 items' in raw and 'og-card.png?v=16000' in raw,
              (raw.count('16,000-item search'), raw.count('16,000 items'), raw.count('og-card.png?v=16000')))
        check('index.html: 0 gumroad / workbook / wb-entry / wb-strip / 워크북', all(t not in raw.lower() for t in ('gumroad', 'workbookbanner', 'workbook_i18n', 'wb-entry', 'wb-strip', '워크북')),
              [t for t in ('gumroad', 'workbookbanner', 'workbook_i18n', 'wb-entry', 'wb-strip', '워크북') if t in raw.lower()])

        appjs = pg.request.get(url.rstrip('/') + '/app.js?v=20270102biz200rl600').text()
        cssjs = pg.request.get(url.rstrip('/') + '/styles.css').text()
        check('app.js: 0 WORKBOOK_I18N / gumroad / wb- · smart voice pickVoice kept · mergeVocabExt3/mergePatternExt3/mergeSurvivalExt3 present',
              all(t not in appjs for t in ('WORKBOOK_I18N', 'gumroad', 'wb-entry', 'wb-strip')) and 'function pickVoice(' in appjs
              and 'function mergeVocabExt3(' in appjs and 'function mergePatternExt3(' in appjs and 'function mergeSurvivalExt3(' in appjs,
              (appjs.count('gumroad'), appjs.count('WORKBOOK_I18N'), 'pickVoice(' in appjs))
        check('styles.css: 0 .wb-entry / .wb-strip rules', '.wb-entry' not in cssjs and '.wb-strip' not in cssjs, (cssjs.count('.wb-entry'), cssjs.count('.wb-strip')))

        meta = pg.evaluate(r"""() => ({
          desc: document.querySelector('meta[name="description"]').content,
          ogDesc: document.querySelector('meta[property="og:description"]').content,
          ogImg: document.querySelector('meta[property="og:image"]').content,
          ogAlt: document.querySelector('meta[property="og:image:alt"]').content,
          twDesc: document.querySelector('meta[name="twitter:description"]').content,
          twImg: document.querySelector('meta[name="twitter:image"]').content
        })""")
        check('meta description: 6,000 words × 35 topics · 4,000 patterns × 5,000 examples · 1,800 survival × 26 categories · 16,000-item instant search',
              all(x in meta['desc'] for x in ('6,000 essential Korean words across 35 topics', '4,000 core Korean patterns with 5,000 examples', '1,800 survival phrases across 26 everyday categories', '16,000-item instant search')),
              meta['desc'][:170])
        check('og/twitter description: 6,000 words · 4,000 patterns · 1,800 survival · 16,000-item search',
              all(x in meta['ogDesc'] for x in ('6,000 Korean words', '4,000 core patterns', '1,800 survival phrases', '16,000-item search'))
              and all(x in meta['twDesc'] for x in ('6,000 Korean words', '4,000 core patterns', '1,800 survival phrases', '16,000-item search')),
              (meta['ogDesc'][-100:], meta['twDesc'][-100:]))
        check('og-card.png ?v=16000 cache tag (og:image + twitter:image)', meta['ogImg'].endswith('/assets/og-card.png?v=16000') and meta['twImg'].endswith('/assets/og-card.png?v=16000'), (meta['ogImg'], meta['twImg']))
        check('og:image:alt: 16,000 items · 6,000 Vocab · 4,000 Patterns · 1,800 Survival · 3D Swipe Flashcards',
              all(x in meta['ogAlt'] for x in ('16,000 items', '6,000 Vocab', '4,000 Patterns', '1,800 Survival', '3D Swipe Flashcards')), meta['ogAlt'][:150])
        ogr = pg.request.get(url.rstrip('/') + '/assets/og-card.png?v=16000')
        og_ok, og_size = (ogr.status == 200), 0
        try:
            from PIL import Image
            og_size = Image.open(io.BytesIO(ogr.body())).size
        except Exception as exc:  # noqa: BLE001
            og_size = str(exc)
        check('og-card.png ?v=16000 → HTTP 200 · 1200×630', og_ok and og_size == (1200, 630), (ogr.status, og_size, len(ogr.body())))

        man = pg.request.get(url.rstrip('/') + '/manifest.json')
        man_txt = man.text()
        man_json = {}
        try:
            man_json = json.loads(man_txt)
        except Exception:  # noqa: BLE001
            pass
        md = man_json.get('description', '')
        check('manifest.json → 16,000-item search · 6,000 words × 35 topics · 4,000 patterns · 1,800 survival · 0 stale 13,000',
              man.status == 200 and all(x in md for x in ('6,000 essential words across 35 topics', '4,000 core patterns with 5,000 examples', '1,800 survival phrases', '16,000-item search')) and '13,000' not in man_txt,
              (man.status, md[:90]))

        head = pg.evaluate(r"""() => ({
          wb: !!document.querySelector('#workbookBanner') || document.querySelectorAll('.wb-entry, .wb-strip').length > 0,
          wbLinks: Array.from(document.querySelectorAll('a[href*="gumroad"]')).length,
          bodyHasGumroad: (document.body.innerText || '').toLowerCase().indexOf('gumroad') >= 0,
          logo: (document.querySelector('.logo-img') || {}).getAttribute ? document.querySelector('.logo-img').getAttribute('src') : '',
          backTxt: document.querySelector('.wp-back') ? document.querySelector('.wp-back').textContent.trim() : '',
          google: document.querySelector('meta[name="google"]') ? document.querySelector('meta[name="google"]').content : null,
          colorMeta: document.querySelector('meta[name="color-scheme"]') ? document.querySelector('meta[name="color-scheme"]').content : null,
          bodyBg: getComputedStyle(document.querySelector('.app') || document.body).backgroundColor,
          naver: document.querySelector('meta[name="naver-site-verification"]') ? document.querySelector('meta[name="naver-site-verification"]').content : null,
          tabs: document.querySelectorAll('.mode-tab').length,
          tabTexts: Array.from(document.querySelectorAll('.mode-tab')).map(function (b) { return b.textContent.trim(); }),
          langBtns: document.querySelectorAll('.lang-btn').length,
          survivalTxt: document.querySelector('#tab-survival').textContent.trim(),
          patternsTxt: document.querySelector('#tab-patterns').textContent.trim(),
          hero: document.querySelector('#heroSub').textContent.trim(),
          vbt: document.querySelector('#vocabBanner .qb-title').textContent.trim(),
          vbb: document.querySelector('#vocabBanner .qb-badge').textContent.trim(),
          vbs: document.querySelector('#vocabBannerSub').textContent.trim(),
          proF0t: document.querySelector('[data-i18n="proF0t"]') ? document.querySelector('[data-i18n="proF0t"]').textContent.trim() : '',
          proF0s: document.querySelector('[data-i18n="proF0s"]') ? document.querySelector('[data-i18n="proF0s"]').textContent.trim() : '',
          proF1t: document.querySelector('[data-i18n="proF1t"]') ? document.querySelector('[data-i18n="proF1t"]').textContent.trim() : '',
          proF1s: document.querySelector('[data-i18n="proF1s"]') ? document.querySelector('[data-i18n="proF1s"]').textContent.trim() : '',
          proF6t: document.querySelector('[data-i18n="proF6t"]') ? document.querySelector('[data-i18n="proF6t"]').textContent.trim() : '',
          proF6s: document.querySelector('[data-i18n="proF6s"]') ? document.querySelector('[data-i18n="proF6s"]').textContent.trim() : ''
        })""")
        check('DOM: #workbookBanner absent · .wb-entry/.wb-strip 0 · gumroad links 0 · "gumroad" not in body text', head['wb'] is False and head['wbLinks'] == 0 and head['bodyHasGumroad'] is False, (head['wb'], head['wbLinks'], head['bodyHasGumroad']))
        check('safety copy intact: 3D logo · ← MalPop · google notranslate · color-scheme light · cream #FBF5EA · Naver meta',
              'malpop-3d-handflag-korean' in head['logo'] and head['backTxt'] == '← MalPop' and head['google'] == 'notranslate' and head['colorMeta'] == 'light' and head['bodyBg'] == 'rgb(251, 245, 234)' and head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca',
              (head['logo'], head['bodyBg'], head['naver']))
        check('17 mode tabs + 10 language chips · tab labels Survival (1,800) · Patterns (4,000)',
              head['tabs'] == 17 and head['langBtns'] == 10 and head['survivalTxt'] == 'Survival (1,800)' and head['patternsTxt'] == 'Patterns (4,000)',
              (head['tabs'], head['langBtns'], head['survivalTxt'], head['patternsTxt']))
        check('hero sub: 4,000 core patterns · 1,000 dialects · 1,800 survival · 3-min Hangul',
              head['hero'] == '4,000 core patterns · 1,000 dialects · 1,800 survival · 3-min Hangul', head['hero'])
        check('Vocab banner: Essential Vocab 6,000 · 700 free · 35 topics · 6,000 words · 10 languages · flashcards',
              head['vbt'] == 'Essential Vocab 6,000' and head['vbb'] == '700 free' and head['vbs'] == '35 topics · 6,000 words · 10 languages · flashcards',
              (head['vbt'], head['vbb'], head['vbs']))
        check('Pro modal static rows: Core Patterns 4,000 (3,980 unlocked) · 20 categories · All 1,800 Survival · 1,702 · Vocab 6,000 · 700 free · 5,300',
              head['proF0t'] == 'Core Patterns 4,000 (3,980 unlocked)' and head['proF0s'] == '1st pattern in each of the 20 categories free · unlock the other 3,980'
              and head['proF1t'] == 'All 1,800 Survival Korean phrases' and head['proF1s'] == '3 free in every category · unlock the other 1,702'
              and head['proF6t'] == 'Essential Korean Vocabulary 6,000' and head['proF6s'] == 'First 20 words in every topic free (700 free) · unlock the other 5,300',
              (head['proF0t'], head['proF1s'], head['proF6s']))

        check('desktop: no horizontal overflow at 1280 before open', overflow(pg)['sw'] <= 1280, overflow(pg))
        check('desktop: 0 broken images before open', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        pg.locator('.tabs-wrap').scroll_into_view_if_needed()
        pg.wait_for_timeout(300)
        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) Survival 800 → 1,800 ──
        pg.click('#tab-survival')
        pg.wait_for_timeout(350)
        sv0 = pg.evaluate(r"""() => ({
          total: window.MALPOP_KR_SURVIVAL.total, items: window.MALPOP_KR_SURVIVAL.items.length, cats: window.MALPOP_KR_SURVIVAL.categories.length,
          catIds: window.MALPOP_KR_SURVIVAL.categories.map(function (c) { return c.id; }),
          pills: document.querySelectorAll('#catPills .pill').length,
          ext: !!window.MALPOP_KR_SURVIVAL_EXT3K
        })""")
        check('Survival: total 1,800 · items 1,800 · 26 categories · 26 pills · ext3k loaded',
              sv0['total'] == 1800 and sv0['items'] == 1800 and sv0['cats'] == 26 and sv0['pills'] == 26 and sv0['ext'] is True
              and all(c in sv0['catIds'] for c in ['bank', 'housing', 'parcels', 'cityhall', 'gym', 'campus', 'pets', 'car', 'telecom', 'camping']),
              (sv0['total'], sv0['items'], sv0['cats'], sv0['pills']))
        svx = pg.evaluate(EXT_JS, 'survival')
        check('Survival ext3k: 1,000 items · 10 categories × 100 · ids <cat>-01..100 · first 3 free (30 SAMPLE / 970 PRO) · site 78 free / 1,722 PRO',
              svx['n'] == 1000 and svx['units'] == 10 and all(v == 100 for v in svx['per'].values()) and svx['freeN'] == 30 and svx['freeOk'] is True
              and svx['firstId'] == 'bank-01' and svx['lastId'] == 'camping-100' and svx['unitIds'] == 'bank,housing,parcels,cityhall,gym,campus,pets,car,telecom,camping'
              , (svx['n'], svx['units'], svx['freeN'], svx['freeOk'], svx['firstId'], svx['lastId']))
        site_free = pg.evaluate("() => ({free: window.MALPOP_KR_SURVIVAL.items.filter(function (x) { return !!x.free; }).length, pro: window.MALPOP_KR_SURVIVAL.items.filter(function (x) { return !x.free; }).length})")
        check('Survival site-wide free/PRO: 78 SAMPLE (16×3 + 10×3) / 1,722 PRO', site_free['free'] == 78 and site_free['pro'] == 1722, site_free)
        check('Survival ext3k: 0 dup id · 0 dup Hangul · 0 empty field across 10 languages (meaning_* · tip_* · easy/phonetics)',
              svx['dupId'] == 0 and svx['dupKo'] == 0 and svx['empty'] == 0 and svx['bad'] == [], (svx['dupId'], svx['dupKo'], svx['empty'], svx['bad']))
        check('Survival ext3k: 0 cross-duplicate Hangul against the full site corpus', svx['cross'] == 0, (svx['cross'], svx['crossList'], svx['corpus']))

        pg.click('#catPills .pill[data-cat="bank"]')
        pg.wait_for_timeout(300)
        sb = pg.evaluate(r"""() => ({
          banner: document.querySelector('#catBanner').innerText.replace(/\s+/g, ' ').trim(),
          free: (document.querySelector('#catBanner .cat-free') || {}).textContent || '',
          cards: document.querySelectorAll('#survivalList .card').length,
          locked: document.querySelectorAll('#survivalList .card.is-locked').length,
          samples: document.querySelectorAll('#survivalList .surv-card:not(.is-locked)').length,
          firstKo: (document.querySelector('#survivalList .surv-card .hangul') || {}).textContent || '',
          firstEn: (document.querySelector('#survivalList .surv-card .meaning') || {}).textContent || '',
          firstTip: (document.querySelector('#survivalList .surv-card .tip-box p') || {}).textContent || '',
          fourth: (function () { var c = document.querySelectorAll('#survivalList .card')[3]; return c ? c.classList.contains('is-locked') : null; })()
        })""")
        check('Survival 🏦 Bank & ATM: banner "3 free · 97 pro" · 24 cards · 3 free / 21 locked · first 계좌를 만들려면 뭐가 필요해요? · 4th locked',
              'Bank & ATM' in sb['banner'] and sb['free'] == '3 free · 97 pro' and sb['cards'] == 24 and sb['locked'] == 21 and sb['samples'] == 3
              and sb['firstKo'] == '계좌를 만들려면 뭐가 필요해요?' and sb['firstEn'] and 'passport' in sb['firstTip'].lower() and sb['fourth'] is True, sb)
        shots['d_surv'] = os.path.join(SHOTS, 'desk-survival-bank.png')
        pg.screenshot(path=shots['d_surv'])
        pg.locator('#survivalList .card.is-locked').first.click()
        pg.wait_for_timeout(350)
        pm = pg.evaluate("() => ({hidden: document.querySelector('#proModal').hidden, txt: (document.querySelector('#proModal').innerText || '').replace(/\\s+/g, ' ')})")
        check('Locked Survival card → Pro modal opens with 1,702 note (Survival)', pm['hidden'] is False and '1,702' in pm['txt'] and 'Survival' in pm['txt'], pm['txt'][:180])
        pg.evaluate("() => window.__malpopKr.closeModal('proModal')")
        pg.wait_for_timeout(200)
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        svpro = pg.evaluate("() => ({locked: document.querySelectorAll('#survivalList .card.is-locked').length, shown: document.querySelectorAll('#survivalList .card').length})")
        check('Pro unlock: Survival bank 24/24 unlocked · 0 locked', svpro['locked'] == 0 and svpro['shown'] == 24, svpro)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(200)

        # ── 2) Patterns 3,000 → 4,000 ──
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(400)
        pt0 = pg.evaluate(r"""() => ({
          total: window.MALPOP_KR_PATTERNS.total, items: window.MALPOP_KR_PATTERNS.items.length, cats: window.MALPOP_KR_PATTERNS.categories.length,
          ex: window.MALPOP_KR_PATTERNS.exampleTotal, pills: document.querySelectorAll('#patternCatPills .pill').length,
          ext: !!window.MALPOP_KR_PATTERNS_EXT3K
        })""")
        check('Patterns: total 4,000 · items 4,000 · 20 categories · 20 pills · 5,000 examples · ext3k loaded',
              pt0['total'] == 4000 and pt0['items'] == 4000 and pt0['cats'] == 20 and pt0['pills'] == 20 and pt0['ex'] == 5000 and pt0['ext'] is True, pt0)
        ptx = pg.evaluate(EXT_JS, 'patterns')
        check('Patterns ext3k: 1,000 items · 10 categories × 100 · ids pat-<cat>-01..100 · 1st free (10 SAMPLE) · 1 example each',
              ptx['n'] == 1000 and ptx['units'] == 10 and all(v == 100 for v in ptx['per'].values()) and ptx['freeN'] == 10 and ptx['freeOk'] is True
              and ptx['firstId'] == 'pat-work-01' and ptx['lastId'] == 'pat-suggest-100' and ptx['unitIds'] == 'work,phone,health,money,home,study,online,complaints,story,suggest',
              (ptx['n'], ptx['units'], ptx['freeN'], ptx['freeOk'], ptx['firstId'], ptx['lastId']))
        site_p_free = pg.evaluate("() => ({free: window.MALPOP_KR_PATTERNS.items.filter(function (x) { return !!x.free; }).length, pro: window.MALPOP_KR_PATTERNS.items.filter(function (x) { return !x.free; }).length})")
        check('Patterns site-wide free/PRO: 20 SAMPLE (10 legacy + 10 new) / 3,980 PRO', site_p_free['free'] == 20 and site_p_free['pro'] == 3980, site_p_free)
        check('Patterns ext3k: 0 dup id · 0 dup pattern · 0 empty field across 10 languages + example 10 languages',
              ptx['dupId'] == 0 and ptx['dupKo'] == 0 and ptx['empty'] == 0 and ptx['bad'] == [], (ptx['dupId'], ptx['dupKo'], ptx['empty'], ptx['bad']))
        check('Patterns ext3k: 0 cross-duplicate pattern against the full site corpus', ptx['cross'] == 0, (ptx['cross'], ptx['crossList'], ptx['corpus']))

        pg.click('#patternCatPills .pill[data-patcat="work"]')
        pg.wait_for_timeout(300)
        pw = pg.evaluate(r"""() => ({
          banner: document.querySelector('#patternBanner').innerText.replace(/\s+/g, ' ').trim(),
          free: (document.querySelector('#patternBanner .cat-free') || {}).textContent || '',
          cards: document.querySelectorAll('#patternList .pattern-card, #patternList .card').length,
          locked: document.querySelectorAll('#patternList .card.is-locked').length,
          samples: document.querySelectorAll('#patternList .free-badge').length,
          firstPat: (document.querySelector('#patternList .pat-hangul') || {}).textContent || '',
          exCount: document.querySelectorAll('#patternList .card .ex-item').length
        })""")
        check('Patterns 💼 Work & Office: banner "1 free · 99 pro" · 20 cards · 1 free / 19 locked · 1 example per card',
              'Work & Office' in pw['banner'] and pw['free'] == '1 free · 99 pro' and pw['cards'] == 20 and pw['locked'] == 19 and pw['samples'] == 1 and pw['exCount'] == 1 and pw['firstPat'] == '회의를 시작하겠습니다.', pw)
        shots['d_pat'] = os.path.join(SHOTS, 'desk-patterns-work.png')
        pg.screenshot(path=shots['d_pat'])

        # ── 3) Vocab 5,000 → 6,000 ──
        pg.evaluate("() => document.getElementById('vocabBanner').click()")
        pg.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=60000)
        pg.wait_for_timeout(400)
        vo0 = pg.evaluate(r"""() => ({
          total: window.MALPOP_KR_VOCAB.total, items: window.MALPOP_KR_VOCAB.items.length, topics: window.MALPOP_KR_VOCAB.topics.length,
          free: window.MALPOP_KR_VOCAB.freeTotal, pills: document.querySelectorAll('#vocabTopicPills .pill').length,
          count: document.querySelector('#vocabCount').textContent.trim(), title: document.querySelector('#vocabTitle').textContent.trim(),
          intro: document.querySelector('#vocabIntro').textContent.trim(), brand: document.querySelector('[data-i18n="vocabBrandSub"]').textContent.trim(),
          allPill: document.querySelector('#vocabTopicPills .pill').textContent.trim(), ext: !!window.MALPOP_KR_VOCAB_EXT3K,
          hasBank: !!document.querySelector('#vocabTopicPills .pill[data-vocfilter="bank"]'), hasTelecom: !!document.querySelector('#vocabTopicPills .pill[data-vocfilter="telecom"]')
        })""")
        check('Vocab: total 6,000 · items 6,000 · 35 topics · 700 free · 37 pills (All + 35 + Saved) · ext3k loaded · bank/telecom pills present',
              vo0['total'] == 6000 and vo0['items'] == 6000 and vo0['topics'] == 35 and vo0['free'] == 700 and vo0['pills'] == 37 and vo0['ext'] is True and vo0['hasBank'] and vo0['hasTelecom'],
              (vo0['total'], vo0['items'], vo0['topics'], vo0['free'], vo0['pills']))
        check('Vocab panel copy: Essential Korean Vocabulary 6,000 · 35 topics · 700 free · 5,300 Pro · Vocab 6,000 · All · 6,000',
              vo0['title'] == 'Essential Korean Vocabulary 6,000' and vo0['intro'] == '35 topics · 700 free · 5,300 Pro' and vo0['brand'] == 'Vocab 6,000' and vo0['allPill'] == 'All · 6,000',
              (vo0['title'], vo0['intro'], vo0['brand'], vo0['allPill']))
        vx = pg.evaluate(EXT_JS, 'vocab')
        check('Vocab ext3k: 1,000 items · 10 topics × 100 · ids voc-<cat>-01..100 · first 20 free (200 SAMPLE / 800 PRO)',
              vx['n'] == 1000 and vx['units'] == 10 and all(v == 100 for v in vx['per'].values()) and vx['freeN'] == 200 and vx['freeOk'] is True
              and vx['firstId'] == 'voc-bank-01' and vx['lastId'] == 'voc-telecom-100' and vx['unitIds'] == 'bank,housing,parcels,pets,clinic,fitness,driving,campus,camping,telecom',
              (vx['n'], vx['units'], vx['freeN'], vx['freeOk'], vx['firstId'], vx['lastId'], vx['unitIds']))
        site_v_free = pg.evaluate("() => ({free: window.MALPOP_KR_VOCAB.items.filter(function (x) { return !!x.free; }).length, pro: window.MALPOP_KR_VOCAB.items.filter(function (x) { return !x.free; }).length})")
        check('Vocab site-wide free/PRO: 700 SAMPLE (25×20 + 10×20) / 5,300 PRO', site_v_free['free'] == 700 and site_v_free['pro'] == 5300, site_v_free)
        check('Vocab ext3k: 0 dup id · 0 dup ko · 0 empty field across 10 languages (meaning_* · ex_*)',
              vx['dupId'] == 0 and vx['dupKo'] == 0 and vx['empty'] == 0 and vx['bad'] == [], (vx['dupId'], vx['dupKo'], vx['empty'], vx['bad']))
        check('Vocab ext3k: 0 cross-duplicate word against the full site corpus', vx['cross'] == 0, (vx['cross'], vx['crossList'], vx['corpus']))

        pg.click('#vocabTopicPills .pill[data-vocfilter="camping"]')
        pg.wait_for_timeout(350)
        vc = pg.evaluate(r"""() => ({
          count: document.querySelector('#vocabCount').textContent.trim(),
          cards: document.querySelectorAll('#vocabList .vocab-card').length,
          locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length,
          free: document.querySelectorAll('#vocabList .free-badge').length,
          firstKo: (document.querySelector('#vocabList .vocab-card .hangul') || {}).textContent || '',
          firstMeaning: (document.querySelector('#vocabList .vocab-card .meaning') || {}).textContent || '',
          firstEx: (document.querySelector('#vocabList .vocab-card .ex-ko') || {}).textContent || '',
        })""")
        check('Vocab ⛺ camping topic: 100 words · 24 cards on page 1 · 20 free / 4 locked · ko + meaning + example rendered',
              ('100 words' in vc['count']) and vc['cards'] == 24 and vc['locked'] == 4 and vc['free'] == 20 and vc['firstKo'] and vc['firstMeaning'] and vc['firstEx'],
              (vc['count'], vc['cards'], vc['locked'], vc['free'], vc['firstKo'], vc['firstEx'][:30]))
        shots['d_voc'] = os.path.join(SHOTS, 'desk-vocab-camping.png')
        pg.screenshot(path=shots['d_voc'])
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__malpopKr._setPro(false)")

        # ── 4) 10 UI languages: counts + dynamic cat-free labels ──
        i18n = pg.evaluate(r"""(keys) => {
          var I = window.__malpopKr._i18n; var out = {};
          var oldRe = /(3,000|3\.000|3 000|2,990|2\.990|2 990|4,500|5,000|5\.000|752|(?<![\d.,\s])800(?!\d))/;
          ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de'].forEach(function (l) {
            var s = I[l]; var missing = [], stale = [], nonstr = [];
            keys.forEach(function (k) { if (typeof s[k] !== 'string' || !s[k].trim()) missing.push(l + '.' + k); else if (oldRe.test(s[k])) stale.push(l + '.' + k + '=' + s[k].slice(0, 60)); });
            ['catFreeFmt', 'catFreePatFmt'].forEach(function (k) { if (typeof s[k] !== 'function') nonstr.push(l + '.' + k); });
            out[l] = { missing: missing, stale: stale, nonstr: nonstr, heroSub: s.heroSub, tabS: s.tabSurvival, tabP: s.tabPatterns, vbt: s.vocabBannerTitle, vbb: s.vocabBannerBadge, pf1s: s.proF1s, pf0t: s.proF0t };
          });
          return out;
        }""", I18N_KEYS)
        all_missing = [x for l in i18n.values() for x in l['missing']]
        all_stale = [x for l in i18n.values() for x in l['stale']]
        all_nonstr = [x for l in i18n.values() for x in l['nonstr']]
        check('I18N × 10 languages: 19 count keys present · 0 old count (3,000 / 2,990 / 4,500 / 5,000 / 752 / 800) · catFreeFmt + catFreePatFmt functions in all 10',
              len(all_missing) == 0 and len(all_stale) == 0 and len(all_nonstr) == 0, (all_missing[:5], all_stale[:5], all_nonstr[:5]))
        def _d(x):
            return x.replace(',', '').replace('.', '').replace(' ', '')
        check('I18N heroSub/tab/pro rows carry 4,000 · 1,800 · 6,000 · 3,980 · 1,702 · 700 in every language',
              all('4000' in _d(l['heroSub']) and '1800' in _d(l['heroSub']) and '6000' in _d(l['vbt']) and '700' in _d(l['vbb']) and '1702' in _d(l['pf1s']) and '3980' in _d(l['pf0t']) for l in i18n.values()),
              {k: (v['heroSub'], v['vbt'], v['pf1s']) for k, v in i18n.items()})

        pg.evaluate("() => window.__malpopKr.setTab('dialects')")
        pg.wait_for_timeout(200)
        pg.evaluate("() => window.__malpopKr.setLang('ja')")
        pg.wait_for_timeout(250)
        pg.click('#tab-survival')
        pg.wait_for_timeout(200)
        ja_s = pg.evaluate("() => ({pill: (document.querySelector('#catPills .pill[data-cat=\"bank\"]') || {}).textContent || '', banner: (document.querySelector('#catBanner .cat-free') || {}).textContent || '', name: (document.querySelector('#catBanner .cat-txt b') || {}).textContent || ''})")
        check('JA Survival 🏦: 銀行・ATM · banner 3つ無料 · 97 Pro · tab サバイバル (1,800)', ja_s['name'] == '銀行・ATM' and ja_s['banner'] == '3つ無料 · 97 Pro' and pg.evaluate("() => document.querySelector('#tab-survival').textContent.trim()") == 'サバイバル (1,800)', ja_s)
        pg.click('#tab-patterns')
        pg.wait_for_timeout(250)
        pg.click('#patternCatPills .pill[data-patcat="work"]')
        pg.wait_for_timeout(250)
        ja_p = pg.evaluate("() => ({banner: (document.querySelector('#patternBanner .cat-free') || {}).textContent || '', name: (document.querySelector('#patternBanner .cat-txt b') || {}).textContent || '', tab: document.querySelector('#tab-patterns').textContent.trim(), hero: document.querySelector('#heroSub').textContent.trim()})")
        check('JA Patterns 💼: 仕事・オフィス · banner 1つ無料 · 99 Pro · tab パターン (4,000)', ja_p['name'] == '仕事・オフィス' and ja_p['banner'] == '1つ無料 · 99 Pro' and ja_p['tab'] == 'パターン (4,000)', ja_p)
        pg.evaluate("() => window.__malpopKr.setLang('zh')")
        pg.wait_for_timeout(250)
        zh_p = pg.evaluate("() => ({banner: (document.querySelector('#patternBanner .cat-free') || {}).textContent || '', name: (document.querySelector('#patternBanner .cat-txt b') || {}).textContent || ''})")
        check('ZH Patterns: 工作與辦公室 · banner 1 個免費 · 99 個 Pro', zh_p['name'] == '工作與辦公室' and zh_p['banner'] == '1 個免費 · 99 個 Pro', zh_p)
        pg.evaluate("() => window.__malpopKr.setLang('de')")
        pg.wait_for_timeout(250)
        de_s = pg.evaluate("() => ({pill: document.querySelector('#tab-patterns').textContent.trim(), hero: document.querySelector('#heroSub').textContent.trim(), vbt: (document.querySelector('#vocabBanner .qb-title') || {}).textContent || ''})")
        check('DE UI: Muster (4.000) · hero 4.000 Kernmuster · 1.800 Survival · Vocab 6.000', de_s['pill'] == 'Muster (4.000)' and _d('4.000 Kernmuster') in _d(de_s['hero']) and _d('1.800') in _d(de_s['hero']) and _d('6.000') in _d(de_s['vbt']), de_s)
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(250)
        pg.click('#tab-survival')
        pg.wait_for_timeout(150)
        pg.click('#catPills .pill[data-cat="bank"]')
        pg.wait_for_timeout(200)

        # ── 5) Hands-Free (current category queues) ──
        pg.evaluate("() => window.__malpopKr._hfOpen()")
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        hf1 = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free Survival bank: queues 100 phrases · tab survival · first = bank-01', hf1['tab'] == 'survival' and hf1['total'] == 100 and hf1['cur'] and hf1['cur']['ko'] == '계좌를 만들려면 뭐가 필요해요?', (hf1['tab'], hf1['total'], hf1['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(250)
        pg.click('#tab-patterns')
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__malpopKr._hfOpen()")
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        hf2 = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free Patterns work: queues 100 patterns · first = 회의를 시작하겠습니다.', hf2['tab'] == 'patterns' and hf2['total'] == 100 and hf2['cur'] and hf2['cur']['ko'] == '회의를 시작하겠습니다.', (hf2['tab'], hf2['total'], hf2['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(250)
        pg.evaluate("() => document.getElementById('vocabBanner').click()")
        pg.wait_for_timeout(350)
        pg.click('#vocabTopicPills .pill[data-vocfilter="camping"]')
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__malpopKr._hfOpen()")
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=5000)
        hf3 = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free Vocab camping: queues 100 words (examples) · tab vocab', hf3['tab'] == 'vocab' and hf3['total'] == 100, (hf3['tab'], hf3['total'], hf3['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(250)

        # ── 6) 🔍 Global Search: index 16,000 ──
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=180000)
        pg.wait_for_timeout(300)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = exactly 16,000 entries (sum of every tab)', srch['indexed'] == 16000, srch['indexed'])
        meta0 = pg.inner_text('#searchMeta')
        check('Search prompt meta shows "16,000 items · every tab · instant"', '16,000 items' in meta0 and '13,000' not in meta0, meta0)
        for q, kind in (('유심', 'vocab'), ('캠핑', 'vocab'), ('전세', 'vocab'), ('회의', 'patterns')):
            qq = pg.evaluate("(q) => window.__malpopKr._searchQuery(q)", q)
            hit = [x for x in qq['list'] if x['kind'] == kind]
            check('Search "%s" → %s hits present (%d total)' % (q, kind, qq['total']), qq['total'] >= 1 and len(hit) >= 1, [(x['id'], x['ko'][:20]) for x in qq['list'][:3]])
        pg.fill('#searchInput', '캠핑')
        pg.wait_for_timeout(450)
        shots['d_search'] = os.path.join(SHOTS, 'desk-search.png')
        pg.screenshot(path=shots['d_search'])
        # tap a camping result → jumps to its tab
        pg.evaluate(r"""() => {
          var rows = Array.from(document.querySelectorAll('#searchResults .srch-item'));
          for (var i = 0; i < rows.length; i++) { var b = rows[i].querySelector('.srch-main'); if (b && b.getAttribute('data-srch-go') === 'vocab') { b.click(); return; } }
        }""")
        pg.wait_for_timeout(400)
        jumped = pg.evaluate("() => ({tab: window.__malpopKr._tab ? window.__malpopKr._tab() : (document.body.classList.contains('vocab-open') ? 'vocab' : 'other'), modalHidden: document.querySelector('#searchModal').hidden})")
        check('Tap a camping search result → closes search · jumps to vocab', jumped['modalHidden'] is True and jumped['tab'] == 'vocab', jumped)

        # ── 7) Regressions: every tab sums to 16,000 ──
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_function("() => window.__malpopKr._search().open && window.__malpopKr._search().ready", timeout=30000)
        reg = pg.evaluate(r"""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, P = window.MALPOP_KR_PATTERNS;
          return {
            dialects: D.regions.reduce(function (n, r) { return n + r.items.length; }, 0),
            survival: S.items.length, patterns: P.items.length, vocab: window.__malpopKr._vocab().items.length,
            packs: window.__malpopKr.getPack(),
            tone: window.__malpopKr._tone().total, places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            biz: window.__malpopKr._parity().biz.total, hum: window.__malpopKr._parity().hum.total, lit: window.__malpopKr._parity().lit.total,
            love: window.__malpopKr._love().total, conn: window.__malpopKr._connectors().total, rl: window.__malpopKr._reallife().total,
            indexed: window.__malpopKr._search().indexed
          };
        }""")
        pack = reg['packs']
        check('Regressions: Dialects 1,000 · Survival 1,800 · Patterns 4,000 · Vocab 6,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100',
              reg['dialects'] == 1000 and reg['survival'] == 1800 and reg['patterns'] == 4000 and reg['vocab'] == 6000 and reg['indexed'] == 16000
              and pack['slang'] == 500 and pack['cinema'] == 630 and pack['kpop'] == 100 and pack['kpopAlbum']['total'] == 100,
              (reg['dialects'], reg['survival'], reg['patterns'], reg['vocab'], pack['slang'], pack['cinema'], pack['kpop'], pack['kpopAlbum']['total']))
        check('Regressions: Tone 100 (×3 = 300) · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · Glue 100 · Real-Life 570',
              reg['tone'] == 100 and reg['places'] == 30 and reg['kfood'] == 30 and reg['biz'] == 140 and reg['hum'] == 300 and reg['lit'] == 200 and reg['love'] == 200 and reg['conn'] == 100 and reg['rl'] == 570,
              (reg['tone'], reg['places'], reg['kfood'], reg['biz'], reg['hum'], reg['lit'], reg['love'], reg['conn'], reg['rl']))
        check('Sum: 1,000 + 1,800 + 4,000 + 6,000 + 500 + 630 + 100 + 100 + 300 + 30 + 30 + 140 + 300 + 200 + 200 + 100 + 570 = 16,000 → search index 16,000',
              reg['indexed'] == 16000, reg['indexed'])
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        # ── 8) MP3 · smart voice · privacy ──
        sa = pg.evaluate("() => { try { return window.__malpopKr._sampleAudio(); } catch (e) { return { count: -1 }; } }")
        check('sample audio bridge intact: _sampleAudio().count == 146 · base audio/sample/', sa.get('count') == 146 and sa.get('base') == 'audio/sample/', sa.get('count'))
        ca = pg.evaluate("() => { try { return window.__malpopKr._coreAudio(); } catch (e) { return { count: -1 }; } }")
        check('core audio bridge intact: _coreAudio().count == 200 · base audio/core200/', ca.get('count') == 200 and ca.get('base') == 'audio/core200/', ca.get('count'))
        spot = ['audio/sample/rl-001.mp3', 'audio/sample/sv-cafe-01.mp3', 'audio/sample/voc-greet-01.mp3', 'audio/set1-seoul.mp3', 'audio/vocab-songs/vocab-01.mp3']
        bad_http = []
        for s in spot:
            rr = pg.request.get(url.rstrip('/') + '/' + s)
            if rr.status != 200 or len(rr.body()) < 1000:
                bad_http.append((s, rr.status))
        check('MP3 spot check (sample rl-001 · sv-cafe-01 · voc-greet-01 · dialect set1-seoul · vocab song 01) → HTTP 200', len(bad_http) == 0, bad_http)
        pv = pg.evaluate("() => { try { return window.__malpopKr._pv ? window.__malpopKr._pv() : null; } catch (e) { return null; } }")
        check('smart voice intact: app.js pickVoice() present (exact locale › quality · fallback)', 'function pickVoice(' in appjs, pv)
        pr = pg.request.get(url.rstrip('/') + '/privacy.html')
        prt = pr.text()
        check('privacy.html → HTTP 200 · 개인정보 text present', pr.status == 200 and ('개인정보' in prt or 'privacy' in prt.lower()), pr.status)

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
        check('mobile 390 language bar: 5×2 grid (5 cols · 2 rows · 10 buttons) · 0 clipped', lb_m and lb_m['n'] == 10 and lb_m['cols'] == 5 and lb_m['rows'] == 2 and lb_m['clipped'] == 0 and lb_m['swScroll'] <= lb_m['swClient'], lb_m)
        shots['m_top'] = os.path.join(SHOTS, 'mob-top.png')
        pgm.screenshot(path=shots['m_top'])
        pgm.locator('.tabs-wrap').scroll_into_view_if_needed()
        pgm.wait_for_timeout(250)
        tabs_m = pgm.evaluate(r"""() => {
          var tabs = Array.from(document.querySelectorAll('.mode-tab')).map(function (b) { return { t: b.textContent.trim(), sw: b.scrollWidth, cw: b.clientWidth, r: Math.round(b.getBoundingClientRect().right) }; });
          return { n: tabs.length, clipped: tabs.filter(function (x) { return x.sw > x.cw + 1 || x.r > innerWidth + 1; }).length, s: tabs.filter(function (x) { return /Survival|Patterns/.test(x.t); }).map(function (x) { return x.t; }) };
        }""")
        check('mobile 390: 17 tabs · 0 clipped labels · Survival (1,800) & Patterns (4,000) labels', tabs_m['n'] == 17 and tabs_m['clipped'] == 0 and tabs_m['s'] == ['Survival (1,800)', 'Patterns (4,000)'], tabs_m)

        pgm.click('#tab-survival')
        pgm.wait_for_timeout(300)
        pgm.click('#catPills .pill[data-cat="camping"]')
        pgm.wait_for_timeout(300)
        ms = pgm.evaluate("() => ({pillCount: document.querySelectorAll('#catPills .pill').length, banner: (document.querySelector('#catBanner .cat-free') || {}).textContent || '', cards: document.querySelectorAll('#survivalList .card').length, sw: document.documentElement.scrollWidth, iw: innerWidth})")
        check('mobile 390 Survival ⛺ camping: 26 pills · banner "3 free · 97 pro" · 24 cards · no overflow', ms['pillCount'] == 26 and ms['banner'] == '3 free · 97 pro' and ms['cards'] == 24 and ms['sw'] <= 390, ms)
        pgm.locator('#catBanner').scroll_into_view_if_needed()
        pgm.wait_for_timeout(200)
        shots['m_surv'] = os.path.join(SHOTS, 'mob-survival-camping.png')
        pgm.screenshot(path=shots['m_surv'])

        pgm.evaluate("() => window.scrollTo(0, 0)")
        pgm.evaluate("() => document.getElementById('vocabBanner').click()")
        pgm.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=60000)
        pgm.wait_for_timeout(400)
        pgm.click('#vocabTopicPills .pill[data-vocfilter="camping"]')
        pgm.wait_for_timeout(300)
        mv = pgm.evaluate("() => ({pills: document.querySelectorAll('#vocabTopicPills .pill').length, count: document.querySelector('#vocabCount').textContent.trim(), cards: document.querySelectorAll('#vocabList .vocab-card').length, locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length, sw: document.documentElement.scrollWidth, iw: innerWidth})")
        check('mobile 390 Vocab ⛺ camping: 37 pills · 100 words · 24 cards · 4 locked · no overflow', mv['pills'] == 37 and ('100 words' in mv['count']) and mv['cards'] == 24 and mv['locked'] == 4 and mv['sw'] <= 390, mv)
        pgm.locator('#vocabTopicPills').scroll_into_view_if_needed()
        pgm.wait_for_timeout(200)
        shots['m_voc'] = os.path.join(SHOTS, 'mob-vocab-camping.png')
        pgm.screenshot(path=shots['m_voc'])

        # mobile search 16,000
        pgm.evaluate("() => { window.scrollTo(0, 0); }")
        pgm.click('#globalSearchBtn')
        pgm.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=180000)
        mmeta = pgm.inner_text('#searchMeta')
        check('mobile 390: search meta shows 16,000 items · index 16,000', '16,000 items' in mmeta and pgm.evaluate("() => window.__malpopKr._search().indexed") == 16000, mmeta)
        pgm.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pgm.wait_for_timeout(200)

        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        lb_n = langbar_metrics(pgm)
        narrow = pgm.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: innerWidth})")
        check('320px narrow: language bar 5×2 · 0 clipped · no horizontal overflow', lb_n and lb_n['cols'] == 5 and lb_n['rows'] == 2 and lb_n['clipped'] == 0 and narrow['sw'] <= 320, (lb_n and (lb_n['cols'], lb_n['rows'], lb_n['clipped']), narrow))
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
            d_surv = load('d_surv', (0, 0, 1280, 900)).resize((768, 540))
            d_pat = load('d_pat', (0, 0, 1280, 900)).resize((768, 540))
            d_voc = load('d_voc', (0, 0, 1280, 900)).resize((768, 540))
            d_search = load('d_search', (0, 0, 1280, 900)).resize((768, 540))
            m_top = load('m_top', (0, 0, 780, 1688)).resize((250, 541))
            m_surv = load('m_surv', (0, 0, 780, 1688)).resize((250, 541))
            m_voc = load('m_voc', (0, 0, 780, 1688)).resize((250, 541))
            W = 768 + 250 * 3 + 50 + 10
            col1 = [d_top, d_surv, d_pat, d_voc, d_search]
            H = 540 * len(col1) + 60
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                f20 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 21)
                f14 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 14)
            except Exception:  # noqa: BLE001
                f20 = ImageFont.load_default()
                f14 = ImageFont.load_default()
            dr.text((16, 7), 'MalPop Korean · 16,000 items — v3.1: Vocab 6,000 · Patterns 4,000 · Survival 1,800 · workbook/Gumroad banner removed', fill=(31, 42, 68), font=f20)
            dr.text((16, 34), 'Desktop 1280: tabs Survival (1,800) · Patterns (4,000) · Vocab banner 6,000 · search 16,000  |  RIGHT: mobile 390×844 — language bar 5×2 · Survival camping · Vocab camping', fill=(95, 100, 110), font=f14)
            labels = ['1) Home — hero 4,000 patterns · 1,800 survival · bookmark banner: Essential Vocab 6,000 / 700 free / 35 topics (no workbook strip)',
                      '2) Survival 🏦 Bank & ATM — banner "3 free · 97 pro" · 24 cards · 3 free / 21 PRO · first 계좌를 만들려면 뭐가 필요해요?',
                      '3) Patterns 💼 Work & Office — banner "1 free · 99 pro" · 20 cards · 1 free / 19 PRO · 1 example each',
                      '4) Vocab ⛺ camping — 100 words · 24 cards · 20 free / 4 PRO · ko · meaning · example · 37 topic pills (All · 6,000)',
                      '5) 🔍 Global Search — "16,000 items · every tab · instant" · 캠핑 hits across vocab / survival / patterns']
            for i, im in enumerate(col1):
                yy = 60 + i * 540
                canvas.paste(im, (16, yy))
                dr.rectangle((16, yy, 16 + 768, yy + 24), fill=(31, 42, 68))
                dr.text((22, yy + 4), labels[i], fill=(255, 244, 232), font=f14)
            for i, im in enumerate([m_top, m_surv, m_voc]):
                xx = 768 + 30 + i * 260
                canvas.paste(im, (xx, 60))
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, '16000-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
