#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🔗 Glue Words 100 (연결어·접속사·부사) LIVE QA · 16 tabs · search 10,430 · 15 SAMPLE / 85 PRO.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · data-connectors-100.js 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Safety copy: 3D mini-Taegeukgi logo, ← MalPop → https://malpop.com/, google notranslate, color-scheme light only,
    cream #FBF5EA, favicon links, Naver meta intact, 16 mode tabs + 10 language chips
  · 🔗 Glue Words 100 (tab #tab-connectors · panel #panel-connectors · data-connectors-100.js lazy · window.MALPOP_KR_CONNECTORS)
      – 100 items · 5 categories × 20 (connector · adverb · particle · filler · pair) · 15 SAMPLE (first 3 of each cat) / 85 PRO
      – 0 duplicate ids · 0 duplicate within-category ko · 0 duplicate examples · pair casual ≠ polite · 0 empty/undefined · 0 banned/adult copy
      – beginner guide box #connGuide (5 rows: connectors · adverbs · particles · fillers · casual↔polite)
      – card fields ko · rom · en · easy (plain words) · ex{ko,rom,en} · acts 1.0x / 0.8x / 3× Loop / Bookmark / ＋ Review (SRS conn:cn-001)
      – pair card: 😎 Casual ↔ 🙇 Polite rows with mini 🔊 · main acts speak the polite form · SRS snapshot = polite
      – locked card → Pro modal (proNoteConnectors) · Pro unlock shows all 100 · Show more 12 → 100 · category pills 6
      – TTS stub: 1.0x speaks ko-KR · mini 🔊 speaks the casual form
  · 🎧 Hands-Free Radio on the connectors tab (queue 100 · first 그런데 · pair filter first 그런데요 polite)
  · 🔍 Global Search: index 10,330 → 10,430 (+100 Glue Words) · 🔗 badge · hits by Hangul & romanization · one-tap jump
  · 10 learner languages: 33 CONN keys × 10 complete & rendered (0 undefined) · 0 banned FREE/무료/gratis/無料/免費 wording
  · Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 3,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100 ·
    Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · tel: 5 buttons · 9:16 wallpaper canvas
  · 1280×900 desktop + 390×844 mobile (+ 320px narrow) · clean 4×4 (mobile) / 6-col (desktop) tab grid · stitched proof screenshot

Usage: python3 qa/verify_connectors.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'connectors')
DEFAULT_OUT = '/workspace/downloads/korean-connectors-live-2026-12-28.png'

results = []
def _safe(x):
    try:
        return str(x).encode('utf-8', 'replace').decode('utf-8')
    except Exception:
        return str(x)


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(_safe(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else '')))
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
    window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate });
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 30);
  };
}"""

LANG_TABS = {
    'en': '🔗 Glue Words (100)', 'ja': '🔗 つなぎ言葉 (100)', 'zh': '🔗 連接詞 (100)', 'es': '🔗 Palabras de enlace (100)',
    'id': '🔗 Kata Sambung (100)', 'vi': '🔗 Từ nối (100)', 'th': '🔗 คำเชื่อม (100)', 'pt': '🔗 Conectivos (100)',
    'fr': '🔗 Mots-liens (100)', 'de': '🔗 Bindewörter (100)'
}
CONN_KEYS = ["tabConnectors", "srcConnectors", "seTabConnectors", "connHeroKicker", "connHeroTitle", "connHeroSub", "connHeroStats",
             "connCountTpl", "connMetaHint", "connMetaPro", "connDataNote", "connProNoteT", "connProNoteS", "connLockAria", "connEmpty",
             "connCat_connector", "connCat_adverb", "connCat_particle", "connCat_filler", "connCat_pair",
             "connGuideTitle", "connGuide_connector", "connGuide_adverb", "connGuide_particle", "connGuide_filler", "connGuide_pair",
             "connEasyTag", "connExTag", "connCasualTag", "connPoliteTag", "proF13t", "proF13s", "proNoteConnectors"]
BANNED_RE = re.compile(r'\bfree\b|무료|gratis|gratuit|kostenlos|miễn phí|ฟรี|無料|免費|免费|grátis|percuma', re.I)
ADULT_RE = re.compile(r'섹스|야동|음란|야한|19금|원나잇|몸매|nude|naked|porn|\bfuck|\bsexy\b|bedroom', re.I)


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

        def open_conn(pg):
            pg.click('#tab-connectors')
            pg.wait_for_function("() => window.__malpopKr._connectors().ready", timeout=40000)
            pg.wait_for_timeout(300)

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        data_resp = pg.request.get(url.rstrip('/') + '/data-connectors-100.js')
        check('data-connectors-100.js HTTP 200', data_resp.status == 200, (data_resp.status, len(data_resp.body())))
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())
        meta_desc = pg.evaluate("() => document.querySelector('meta[name=\"description\"]').content")
        check('meta description mentions Glue Words 100', 'Glue Words 100' in meta_desc and 'connectors' in meta_desc, meta_desc[-160:])

        head = pg.evaluate("""() => ({
          logo: document.querySelector('.logo-img') ? document.querySelector('.logo-img').getAttribute('src') : '',
          logoOk: (function(){var i=document.querySelector('.logo-img'); return !!(i && i.complete && i.naturalWidth > 0);})(),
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
          connTabTxt: document.querySelector('#tab-connectors') ? document.querySelector('#tab-connectors').textContent.trim() : '',
          panelHidden: document.querySelector('#panel-connectors') ? document.querySelector('#panel-connectors').hidden : null,
          hfBtn: document.querySelector('#questBar [data-hf-open]') ? document.querySelector('#questBar [data-hf-open]').innerText.replace(/\\s+/g, ' ').trim() : '',
          hfBarHidden: document.querySelector('#hfBar') ? document.querySelector('#hfBar').hidden : null,
          questSteps: document.querySelectorAll('#questBar .quest-step').length,
          questDays: document.querySelectorAll('#questBar .quest-day').length,
          questActs: document.querySelectorAll('#questBar .quest-act').length
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        check('cream background #FBF5EA (rgb(251, 245, 234)) on the app column + html', head['bodyBg'] == 'rgb(251, 245, 234)' and head['htmlBg'] == 'rgb(251, 245, 234)', (head['bodyBg'], head['htmlBg']))
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        check('Naver verification meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('16 mode tabs + 10 language chips · last tab = connectors', head['tabs'] == 16 and head['langBtns'] == 10 and head['tabIds'][-2:] == ['love', 'connectors'], (head['tabs'], head['langBtns'], head['tabIds'][-3:]))
        check('tab 🔗 Glue Words (100) label present', head['connTabTxt'] == '🔗 Glue Words (100)', head['connTabTxt'])
        check('connectors panel hidden before open', head['panelHidden'] is True, head['panelHidden'])
        check('quest bar intact: 3 steps · 7-day calendar · 3 actions', head['questSteps'] == 3 and head['questDays'] == 7 and head['questActs'] == 3, (head['questSteps'], head['questDays'], head['questActs']))
        check('🎧 Hands-Free entry button in the 3-min course bar', head['hfBtn'].startswith('🎧 Hands-Free') and head['hfBarHidden'] is True, head['hfBtn'])
        check('0 broken images before open', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('no horizontal overflow at 1280 before open', overflow(pg)['sw'] <= 1280, overflow(pg))

        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) 🔗 data integrity (window.MALPOP_KR_CONNECTORS) ──
        open_conn(pg)
        pg.evaluate(TTS_STUB_JS)
        cdata = pg.evaluate("""() => {
          var C = window.MALPOP_KR_CONNECTORS;
          if (!C) return { missing: true };
          var items = C.items || [];
          var ids = {}, koWithin = {}, exko = {}, exen = {}, koCross = {};
          var dupId = 0, dupKoWithin = 0, dupExKo = 0, dupExEn = 0, empty = 0, undef = 0, pairBad = 0, nonPairPolite = 0;
          var cross = [];
          var perCat = {}, samplePerCat = {}, sampleOk = true;
          var cats = ['connector', 'adverb', 'particle', 'filler', 'pair'];
          var badItems = [], banned = [], adult = [];
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (ids[it.id]) dupId++; ids[it.id] = 1;
            koWithin[it.cat] = koWithin[it.cat] || {};
            if (koWithin[it.cat][it.ko]) dupKoWithin++; koWithin[it.cat][it.ko] = 1;
            if (koCross[it.ko] && koCross[it.ko] !== it.id) cross.push([it.ko, koCross[it.ko], it.id]); else koCross[it.ko] = it.id;
            if (it.ex && it.ex.ko) { if (exko[it.ex.ko]) dupExKo++; exko[it.ex.ko] = 1; }
            if (it.ex && it.ex.en) { if (exen[it.ex.en]) dupExEn++; exen[it.ex.en] = 1; }
            var fields = ['id', 'cat', 'ko', 'rom', 'en', 'easy'];
            for (var f = 0; f < fields.length; f++) {
              var v = it[fields[f]];
              if (typeof v !== 'string' || !v.trim()) { empty++; if (badItems.length < 5) badItems.push(it.id + '.' + fields[f]); }
              else if (v.indexOf('undefined') >= 0 || v.indexOf('[object') >= 0) { undef++; if (badItems.length < 5) badItems.push(it.id + '.' + fields[f]); }
            }
            var ex = it.ex || {};
            ['ko', 'rom', 'en'].forEach(function (k) {
              var v = ex[k];
              if (typeof v !== 'string' || !v.trim()) { empty++; if (badItems.length < 5) badItems.push(it.id + '.ex.' + k); }
            });
            if (it.cat === 'pair') {
              if (!it.polite || !it.politeRom || it.polite === it.ko) pairBad++;
              if (koCross[it.polite] && koCross[it.polite] !== it.id) cross.push([it.polite, koCross[it.polite], it.id]); else koCross[it.polite] = it.id;
            } else if (it.polite) { nonPairPolite++; }
            perCat[it.cat] = (perCat[it.cat] || 0) + 1;
            if (it.tier === 'sample') samplePerCat[it.cat] = (samplePerCat[it.cat] || 0) + 1;
            if (it.tier !== 'sample' && it.tier !== 'pro') sampleOk = false;
            if (/\\bfree\\b|무료|gratis|gratuit|kostenlos|miễn phí|ฟรี|無料|免費|免费|grátis|percuma/i.test(JSON.stringify(it))) banned.push(it.id);
            if (/섹스|야동|음란|야한|19금|원나잇|몸매|nude|naked|porn|\\bfuck|\\bsexy\\b|bedroom/i.test(JSON.stringify(it))) adult.push(it.id);
          }
          cats.forEach(function (cid, ci) {
            var list = items.filter(function (it) { return it.cat === cid; });
            for (var k = 0; k < list.length; k++) {
              var want = k < 3;
              if ((list[k].tier === 'sample') !== want) sampleOk = false;
            }
            if (list.length !== 20 || (samplePerCat[cid] || 0) !== 3) sampleOk = false;
            if (list[0] && list[0].id !== 'cn-' + String(ci * 20 + 1).padStart(3, '0')) sampleOk = false;
          });
          return {
            missing: false, count: C.count, nItems: items.length, sampleCount: C.sampleCount, categories: C.categories,
            perCat: perCat, samplePerCat: samplePerCat, sampleOk: sampleOk,
            samples: items.filter(function (it) { return it.tier === 'sample'; }).length,
            pro: items.filter(function (it) { return it.tier === 'pro'; }).length,
            dupId: dupId, dupKoWithin: dupKoWithin, dupExKo: dupExKo, dupExEn: dupExEn, empty: empty, undef: undef, badItems: badItems,
            pairBad: pairBad, nonPairPolite: nonPairPolite, cross: cross, banned: banned, adult: adult,
            first: { id: items[0].id, ko: items[0].ko, rom: items[0].rom, en: items[0].en, easy: items[0].easy, ex: items[0].ex },
            firstPair: (function () { var x = items[80]; return { id: x.id, ko: x.ko, rom: x.rom, polite: x.polite, politeRom: x.politeRom, en: x.en, easy: x.easy, ex: x.ex }; })(),
            last: (function () { var x = items[99]; return { id: x.id, ko: x.ko, polite: x.polite }; })()
          };
        }""")
        check('data: MALPOP_KR_CONNECTORS present · count 100 · 100 items · 5 categories × 20 · sampleRule 15 / 85',
              not cdata.get('missing') and cdata['count'] == 100 and cdata['nItems'] == 100 and cdata['sampleCount'] == 15
              and cdata['categories'] == {'connector': 20, 'adverb': 20, 'particle': 20, 'filler': 20, 'pair': 20}
              and cdata['samples'] == 15 and cdata['pro'] == 85,
              (cdata.get('count'), cdata.get('nItems'), cdata.get('categories'), cdata.get('samples')))
        check('data: first 3 of every category SAMPLE (sampleOk) · 15 SAMPLE / 85 PRO',
              cdata['sampleOk'] is True and cdata['samplePerCat'] == {'connector': 3, 'adverb': 3, 'particle': 3, 'filler': 3, 'pair': 3}, cdata['samplePerCat'])
        check('data: 0 duplicate id · 0 duplicate ko within category · 0 duplicate ex.ko · 0 duplicate ex.en',
              cdata['dupId'] == 0 and cdata['dupKoWithin'] == 0 and cdata['dupExKo'] == 0 and cdata['dupExEn'] == 0,
              (cdata['dupId'], cdata['dupKoWithin'], cdata['dupExKo'], cdata['dupExEn']))
        check('data: 0 empty · 0 undefined across 100 items (ko·rom·en·easy + ex ko·rom·en)',
              cdata['empty'] == 0 and cdata['undef'] == 0, (cdata['empty'], cdata['undef'], cdata['badItems']))
        check('data: 20 pair cards have polite + politeRom (casual ≠ polite) · 80 other words have no polite field',
              cdata['pairBad'] == 0 and cdata['nonPairPolite'] == 0, (cdata['pairBad'], cdata['nonPairPolite']))
        check('data: 0 banned FREE wording · 0 adult wording', len(cdata['banned']) == 0 and len(cdata['adult']) == 0, (cdata['banned'][:3], cdata['adult'][:3]))
        check('data: cross-category identical forms only the 3 intentional brief pairs (근데·그래서·진짜요?)',
              sorted(c[0] for c in cdata['cross']) == sorted(['근데', '그래서', '진짜요?']), cdata['cross'])
        check('data: first item cn-001 그런데 · geureonde · ex 그런데 이거 얼마예요?',
              cdata['first']['id'] == 'cn-001' and cdata['first']['ko'] == '그런데' and cdata['first']['rom'] == 'geureonde'
              and cdata['first']['en'] == 'but / by the way' and cdata['first']['ex']['ko'] == '그런데 이거 얼마예요?', cdata['first'])
        check('data: first pair cn-081 근데 ↔ 그런데요 (geunde / geureondeyo)',
              cdata['firstPair']['id'] == 'cn-081' and cdata['firstPair']['ko'] == '근데' and cdata['firstPair']['polite'] == '그런데요'
              and cdata['firstPair']['rom'] == 'geunde' and cdata['firstPair']['politeRom'] == 'geureondeyo', cdata['firstPair'])
        check('data: last item cn-100 만나서 반가워 ↔ 만나서 반가워요', cdata['last']['id'] == 'cn-100' and cdata['last']['ko'] == '만나서 반가워' and cdata['last']['polite'] == '만나서 반가워요', cdata['last'])

        # ── 2) 🔗 panel UI (EN · non-Pro) ──
        ui = pg.evaluate("""() => ({
          count: document.querySelector('#connCount').textContent.trim(),
          hint: document.querySelector('#connMetaHint').textContent.trim(),
          dataNoteHidden: document.querySelector('#connDataNote').hidden,
          heroKicker: document.querySelector('#panel-connectors .places-hero-kicker').textContent.trim(),
          heroTitle: document.querySelector('#panel-connectors .places-hero-title').textContent.trim(),
          stats: document.querySelector('#connHeroStats').textContent.trim(),
          pills: Array.from(document.querySelectorAll('#connPills .pill')).map(function (b) { return b.textContent.trim(); }),
          activePill: (document.querySelector('#connPills .pill.is-active') || {}).textContent,
          guideTitle: (document.querySelector('#connGuide .conn-guide-title') || {}).textContent || '',
          guideRows: Array.from(document.querySelectorAll('#connGuide .conn-guide-list li')).map(function (li) { return li.innerText.replace(/\\s+/g, ' ').trim(); }),
          cards: document.querySelectorAll('#connList .conn-card').length,
          unlocked: document.querySelectorAll('#connList .conn-card:not(.is-locked)').length,
          locked: document.querySelectorAll('#connList .conn-card.is-locked').length,
          samples: document.querySelectorAll('#connList .parity-sample').length,
          proBadges: document.querySelectorAll('#connList .pro-badge').length,
          rows: document.querySelectorAll('#connList .parity-acts').length,
          loops: document.querySelectorAll('#connList [data-loop-speak]').length,
          bms: document.querySelectorAll('#connList [data-bm]').length,
          srss: document.querySelectorAll('#connList [data-srs-add]').length,
          easy: document.querySelectorAll('#connList .conn-easy').length,
          ex: document.querySelectorAll('#connList .conn-ex').length,
          proNoteHidden: document.querySelector('#connProNote').hidden,
          proNoteText: document.querySelector('#connProNote').innerText.replace(/\\s+/g, ' ').trim(),
          more: document.querySelector('#connectorsMore') ? { hidden: document.querySelector('#connectorsMore').hidden, text: document.querySelector('#connectorsMore').textContent.trim() } : null,
          firstCard: (function () { var c = document.querySelector('#connList .conn-card'); return c ? Array.from(c.innerText.replace(/\\s+/g, ' ').trim()).slice(0, 260).join('') : ''; })(),
          undefinedInPanel: document.querySelector('#panel-connectors').innerText.indexOf('undefined') >= 0 || document.querySelector('#panel-connectors').innerText.indexOf('[object') >= 0
        })""")
        check('panel EN: count 100 words · hint 15 sample / 85 Pro · data note hidden in EN',
              ui['count'] == '100 words' and ui['hint'] == '15 sample words open to try · 85 more with Pro' and ui['dataNoteHidden'] is True, (ui['count'], ui['hint']))
        check('hero: 🔗 GLUE WORDS · 100 CONNECTORS, ADVERBS & PARTICLES · 15 sample words',
              'GLUE WORDS' in ui['heroKicker'] and 'CONNECTORS' in ui['heroKicker'] and ui['stats'] == '100 glue words · 5 categories · 15 sample words', (ui['heroKicker'], ui['stats']))
        check('guide box: title + 5 rows (Connectors · Adverbs · Particles & Endings · Fillers · Casual ↔ Polite) with plain wording',
              len(ui['guideRows']) == 5 and 'plain and simple' in ui['guideTitle'] and 'Sentence glue' in ui['guideRows'][0] and 'role tag' in ui['guideRows'][2]
              and 'cushion word' in ui['guideRows'][3] and 'casual and polite' in ui['guideRows'][4], ui['guideRows'])
        check('category pills = 6: All · 100 + 5 × 20',
              len(ui['pills']) == 6 and ui['pills'][0] == 'All · 100' and all(p.endswith('· 20') for p in ui['pills'][1:]), ui['pills'])
        check('page 1: 12 cards · 3 unlocked SAMPLE · 9 locked PRO · 3 sample badges · 9 pro badges',
              ui['cards'] == 12 and ui['unlocked'] == 3 and ui['locked'] == 9 and ui['samples'] == 3 and ui['proBadges'] == 9,
              (ui['cards'], ui['unlocked'], ui['locked'], ui['samples'], ui['proBadges']))
        check('cards: 3 action rows · 3× Loop / Bookmark / SRS on each unlocked card · 12 easy boxes · 3 example boxes',
              ui['rows'] == 3 and ui['loops'] == 3 and ui['bms'] == 3 and ui['srss'] == 3 and ui['easy'] == 12 and ui['ex'] == 3,
              (ui['rows'], ui['loops'], ui['bms'], ui['srss'], ui['easy'], ui['ex']))
        check('card #001: #001 🔗 Connectors SAMPLE 그런데 geureonde but / by the way · starts a twist · example 그런데 이거 얼마예요?',
              '#001' in ui['firstCard'] and 'Connectors' in ui['firstCard'] and 'SAMPLE' in ui['firstCard'] and '그런데' in ui['firstCard']
              and 'geureonde' in ui['firstCard'] and 'but / by the way' in ui['firstCard'] and "Starts a twist" in ui['firstCard']
              and '그런데 이거 얼마예요?' in ui['firstCard'], ui['firstCard'])
        check('Pro note visible for non-Pro (connProNoteT/S) · Show more visible',
              ui['proNoteHidden'] is False and 'Unlock the other 85 glue words with Pro' in ui['proNoteText'] and ui['more'] and ui['more']['hidden'] is False and '88' in ui['more']['text'],
              (ui['proNoteText'][:90], ui['more']))
        check('0 undefined in connectors panel', ui['undefinedInPanel'] is False)

        shots['d_conn'] = os.path.join(SHOTS, 'desk-conn.png')
        pg.screenshot(path=shots['d_conn'])

        # locked card → Pro modal
        pg.click('#connList .conn-card.is-locked')
        pg.wait_for_timeout(250)
        pm = pg.evaluate("() => ({ hidden: document.querySelector('#proModal').hidden, note: document.querySelector('#proNote').textContent, feat: document.querySelector('#proModal [data-i18n=\"proF13t\"]').textContent })")
        check('locked card → Pro modal with proNoteConnectors note + proF13 feature row',
              pm['hidden'] is False and 'Glue Words: 15 sample words are open to try' in pm['note'] and 'Glue Words 100' in pm['feat'], pm)
        pg.evaluate("() => window.__malpopKr.closeModal('proModal')")
        pg.wait_for_timeout(150)

        # Show more → all 100
        clicks = 0
        while clicks < 12:
            if pg.evaluate("() => document.querySelector('#connectorsMore').hidden"):
                break
            pg.click('#connectorsMore')
            pg.wait_for_timeout(120)
            clicks += 1
        after = pg.evaluate("() => window.__malpopKr._connectors()")
        check('Show more unfolds the list from 12 to all 100 cards (15 unlocked SAMPLE / 85 locked PRO)',
              after['visible'] == 100 and after['unlocked'] == 15 and after['locked'] == 85 and after['samples'] == 15 and after['rows'] == 15,
              (clicks, after['visible'], after['unlocked'], after['locked'], after['samples']))

        # filter pills
        pg.click('#connPills .pill[data-conn-cat="connector"]')
        pg.wait_for_timeout(250)
        cf = pg.evaluate("""() => ({ st: window.__malpopKr._connectors(), count: document.querySelector('#connCount').textContent.trim(),
          active: document.querySelector('#connPills .pill.is-active').textContent.trim(),
          first: Array.from(document.querySelector('#connList .conn-card').innerText.replace(/\\s+/g, ' ')).slice(0, 120).join(''),
          moreHidden: document.querySelector('#connectorsMore').hidden })""")
        check('filter 🔗 Connectors → 20 words · 12 cards (3 SAMPLE / 9 PRO) · Show more visible (8 left)',
              cf['count'] == '20 words' and cf['st']['visible'] == 12 and cf['st']['unlocked'] == 3 and cf['st']['locked'] == 9
              and cf['st']['pairCards'] == 0 and cf['moreHidden'] is False and 'Connectors' in cf['active'] and '그런데' in cf['first'], cf)

        pg.click('#connPills .pill[data-conn-cat="pair"]')
        pg.wait_for_timeout(250)
        pf = pg.evaluate("""() => ({ st: window.__malpopKr._connectors(), count: document.querySelector('#connCount').textContent.trim(),
          pairFirst: Array.from(document.querySelector('#connList .conn-card').innerText.replace(/\\s+/g, ' ')).slice(0, 300).join(''),
          casual: (document.querySelector('#connList .conn-card .conn-pair-row.is-casual') || {}).innerText || '',
          polite: (document.querySelector('#connList .conn-card .conn-pair-row.is-polite') || {}).innerText || '',
          miniSay: Array.from(document.querySelectorAll('#connList .conn-card:not(.is-locked) .conn-say')).map(function (b) { return b.getAttribute('data-speak'); }),
          lockedMiniSay: document.querySelectorAll('#connList .conn-card.is-locked .conn-say').length,
          mainActs: Array.from(document.querySelectorAll('#connList .conn-card:not(.is-locked) .parity-acts [data-speak]')).map(function (b) { return b.getAttribute('data-speak'); }) })""")
        check('filter ⚖️ Casual ↔ Polite → 20 words · 12 pair cards · first pair 😎 근데 ↔ 🙇 그런데요',
              pf['count'] == '20 words' and pf['st']['visible'] == 12 and pf['st']['pairCards'] == 12 and pf['st']['unlocked'] == 3
              and '근데' in pf['casual'] and '그런데요' in pf['polite'] and 'But / by the way' in pf['pairFirst'], (pf['count'], pf['st']['pairCards'], pf['casual'], pf['polite']))
        check('pair cards: unlocked pairs have 2 mini 🔊 (casual + polite) · locked pairs have none · main acts speak the polite form',
              pf['miniSay'][:4] == ['근데', '그런데요', '그래서', '그래서요'] and len(pf['miniSay']) == 6 and pf['lockedMiniSay'] == 0
              and pf['mainActs'][:2] == ['그런데요', '그런데요'] and pf['mainActs'][2:4] == ['그래서요', '그래서요'], (pf['miniSay'], pf['lockedMiniSay'], pf['mainActs'][:4]))
        shots['d_pair'] = os.path.join(SHOTS, 'desk-pair.png')
        pg.screenshot(path=shots['d_pair'])

        # TTS: mini 🔊 casual + main 1.0x polite
        pg.evaluate("() => { window.__tts = []; }")
        pg.click('#connList .conn-card .conn-pair-row.is-casual .conn-say')
        pg.wait_for_timeout(250)
        pg.click('#connList .conn-card .parity-acts [data-speak]')
        pg.wait_for_timeout(250)
        tts = pg.evaluate("() => window.__tts")
        check('TTS: mini 🔊 speaks the casual 근데 (ko-KR) · main 1.0x speaks the polite 그런데요 (ko-KR)',
              len(tts) >= 2 and any(t['text'] == '근데' and t['lang'] == 'ko-KR' for t in tts) and any(t['text'] == '그런데요' and t['lang'] == 'ko-KR' and abs((t['rate'] or 0) - 1) < 0.01 for t in tts), tts[:4])

        # SRS on pair (polite snapshot) + on connector
        pg.click('#connList [data-srs-add="conn:cn-081"]')
        pg.wait_for_timeout(200)
        pg.click('#connPills .pill[data-conn-cat="all"]')
        pg.wait_for_timeout(250)
        pg.click('#connList [data-srs-add="conn:cn-001"]')
        pg.wait_for_timeout(200)
        srs = pg.evaluate("() => window.__malpopKr._srs()")
        check('SRS: conn:cn-001 (그런데) and conn:cn-081 (polite 그런데요) added with src connectors · box 0 · due tomorrow',
              srs['total'] == 2 and srs['items'].get('conn:cn-001', {}).get('ko') == '그런데' and srs['items'].get('conn:cn-001', {}).get('src') == 'connectors'
              and srs['items'].get('conn:cn-081', {}).get('ko') == '그런데요' and srs['items'].get('conn:cn-081', {}).get('src') == 'connectors'
              and srs['items'].get('conn:cn-001', {}).get('box') == 0, srs['items'])

        # Bookmark + 3× Loop
        pg.click('#connList [data-bm="conn:cn-001"]')
        pg.wait_for_timeout(200)
        bms = pg.evaluate("() => window.__malpopKr._bookmarks()")
        pressed = pg.evaluate("() => document.querySelector('#connList [data-bm=\"conn:cn-001\"]').getAttribute('aria-pressed')")
        pg.click('#connList [data-loop-speak]')
        pg.wait_for_timeout(250)
        lp = pg.evaluate("() => window.__malpopKr._loop()")
        check('Bookmark: conn:cn-001 saved (malpop_kr_bookmarks_v1) · aria-pressed=true', 'conn:cn-001' in bms and pressed == 'true', (bms, pressed))
        check('🔁 3× Loop starts on the first card (그런데)', lp['active'] is True and lp['text'] == '그런데', lp)
        pg.evaluate("() => window.__malpopKr._pLoop(document.querySelector('#connList [data-loop-speak]'))")
        pg.wait_for_timeout(120)
        pg.click('#connList [data-bm="conn:cn-001"]')
        pg.wait_for_timeout(150)

        # Pro unlock
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(300)
        pro = pg.evaluate("() => ({ st: window.__malpopKr._connectors(), noteHidden: document.querySelector('#connProNote').hidden, hint: document.querySelector('#connMetaHint').textContent.trim(), ex: document.querySelectorAll('#connList .conn-ex').length })")
        check('Pro ON: 12 visible cards all unlocked (0 locked · 0 SAMPLE badges) · 12 example boxes · Pro note hidden · hint 100 unlocked',
              pro['st']['unlocked'] == 12 and pro['st']['locked'] == 0 and pro['st']['samples'] == 0 and pro['ex'] == 12
              and pro['noteHidden'] is True and pro['hint'] == 'All 100 glue words unlocked with Pro', pro)
        clicks = 0
        while clicks < 12:
            if pg.evaluate("() => document.querySelector('#connectorsMore').hidden"):
                break
            pg.click('#connectorsMore')
            pg.wait_for_timeout(120)
            clicks += 1
        pro2 = pg.evaluate("() => window.__malpopKr._connectors()")
        check('Pro ON: all 100 unlocked · 0 locked · 100 action rows', pro2['visible'] == 100 and pro2['unlocked'] == 100 and pro2['locked'] == 0 and pro2['rows'] == 100, (pro2['visible'], pro2['unlocked'], pro2['locked'], pro2['rows']))
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(300)
        back = pg.evaluate("() => window.__malpopKr._connectors()")
        check('Pro OFF: returns to 15 unlocked / 85 locked', back['unlocked'] == 15 and back['locked'] == 85 and back['samples'] == 15, (back['unlocked'], back['locked'], back['samples']))

        # ── 3) 🔍 Search: 10,430 ──
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 10430; }", timeout=90000)
        pg.wait_for_timeout(300)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        meta0 = pg.inner_text('#searchMeta')
        check('Global Search index = 10,430 entries (10,330 → 10,430 · +100 Glue Words)', srch['indexed'] == 10430, srch['indexed'])
        check('Search prompt meta shows 10,430 items', '10,430' in meta0, meta0)
        pg.fill('#searchInput', 'geureondeyo')
        pg.wait_for_timeout(450)
        hit = pg.evaluate("""() => ({ q: window.__malpopKr._searchQuery('geureondeyo'),
          rows: Array.from(document.querySelectorAll('#searchResults .srch-item')).map(function (e) { return { ko: (e.querySelector('.srch-ko') || {}).textContent || '', badge: (e.querySelector('.srch-badge') || {}).textContent || '', go: (e.querySelector('.srch-main') || {}).getAttribute ? e.querySelector('.srch-main').getAttribute('data-srch-go') : null }; }),
          meta: document.querySelector('#searchMeta').textContent })""")
        check('Search geureondeyo → 🔗 Glue Words hit cn-081 (근데 ↔ 그런데요) · data-srch-go=connectors',
              hit['q']['total'] >= 1 and hit['q']['list'][0]['kind'] == 'connectors' and hit['q']['list'][0]['id'] == 'cn-081'
              and '🔗' in hit['rows'][0]['badge'] and hit['rows'][0]['go'] == 'connectors', (hit['q']['list'][:2], hit['rows'][:1]))
        shots['d_search'] = os.path.join(SHOTS, 'desk-search.png')
        pg.screenshot(path=shots['d_search'])
        pg.fill('#searchInput', '그런데')
        pg.wait_for_timeout(450)
        q1 = pg.evaluate("() => window.__malpopKr._searchQuery('그런데')")
        check('Search 그런데 → Glue Words connectors cn-001 and pair cn-081 both found',
              any(r['kind'] == 'connectors' and r['id'] == 'cn-001' for r in q1['list']) and any(r['kind'] == 'connectors' and r['id'] == 'cn-081' for r in q1['list']), q1['list'][:4])
        pg.fill('#searchInput', 'buys')
        pg.wait_for_timeout(450)
        q2 = pg.evaluate("() => window.__malpopKr._searchQuery('buys')")
        check('Search buys (easy explanation word) → Glue Words filler cn-061 hit', any(r['kind'] == 'connectors' and r['id'] == 'cn-061' for r in q2['list']), q2['list'][:3])
        pg.fill('#searchInput', 'geureondeyo')
        pg.wait_for_timeout(450)
        pg.click('#searchResults .srch-main')
        pg.wait_for_timeout(450)
        jumped = pg.evaluate("() => ({ modalHidden: document.querySelector('#searchModal').hidden, activeTab: document.querySelector('.mode-tab.is-active') ? document.querySelector('.mode-tab.is-active').getAttribute('data-tab') : null, panelHidden: document.querySelector('#panel-connectors').hidden })")
        check('Search tap-to-jump → closes search and opens the 🔗 Glue Words tab', jumped['modalHidden'] is True and jumped['activeTab'] == 'connectors' and jumped['panelHidden'] is False, jumped)

        # ── 4) 🎧 Hands-Free on connectors ──
        pg.click('#connPills .pill[data-conn-cat="all"]')
        pg.wait_for_timeout(250)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_timeout(450)
        hf = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free opens on the connectors tab: queue 100 · first 그런데 · meaning "but / by the way"',
              hf['open'] is True and hf['tab'] == 'connectors' and hf['total'] == 100 and hf['cur'] and hf['cur']['ko'] == '그런데' and hf['cur']['meaning'] == 'but / by the way', (hf['tab'], hf['total'], hf['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(250)
        pg.click('#connPills .pill[data-conn-cat="pair"]')
        pg.wait_for_timeout(250)
        pg.click('#questBar [data-hf-open]')
        pg.wait_for_timeout(450)
        hf2 = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free on pair filter: queue 20 · first polite 그런데요', hf2['open'] is True and hf2['total'] == 20 and hf2['cur'] and hf2['cur']['ko'] == '그런데요', (hf2['total'], hf2['cur']))
        pg.evaluate("() => window.__malpopKr._hfClose()")
        pg.wait_for_timeout(200)
        pg.click('#connPills .pill[data-conn-cat="all"]')
        pg.wait_for_timeout(250)

        # ── 5) 10 learner languages ──
        lang_fail, undef_hits, banned_hits = [], [], []
        for l, want_tab in LANG_TABS.items():
            pg.evaluate("(l) => window.__malpopKr.setLang(l)", l)
            pg.wait_for_timeout(160)
            st = pg.evaluate("""(l) => ({
              tab: document.querySelector('#tab-connectors').textContent.trim(),
              hero: document.querySelector('#connHeroStats').textContent.trim(),
              hint: document.querySelector('#connMetaHint').textContent.trim(),
              guideRows: document.querySelectorAll('#connGuide .conn-guide-list li').length,
              badge: (document.querySelector('#connList .conn-card .sit-chip') || {}).textContent || '',
              note: document.querySelector('#connProNote') ? document.querySelector('#connProNote').innerText : '',
              panel: document.querySelector('#panel-connectors').innerText,
              i18n: (function () { try { return window.__malpopKr._i18n[l]; } catch (e) { return null; } })()
            })""", l)
            missing = [k for k in CONN_KEYS if not (st['i18n'] and isinstance(st['i18n'].get(k), str) and st['i18n'].get(k).strip())]
            if st['tab'] != want_tab or st['guideRows'] != 5 or missing or 'undefined' in st['panel'] or '[object' in st['panel'] or 'connHero' in st['hero'] or 'connMeta' in st['hint']:
                lang_fail.append((l, st['tab'], want_tab, st['guideRows'], missing[:3], st['hero'], st['hint'][:40]))
            if 'undefined' in (st['panel'] + st['tab'] + st['hero'] + st['hint'] + st['badge'] + st['note']) or '[object' in st['panel']:
                undef_hits.append(l)
            blob = st['panel'] + ' ' + st['tab'] + ' ' + st['hero'] + ' ' + st['hint'] + ' ' + st['badge'] + ' ' + st['note']
            m = BANNED_RE.search(blob)
            if m:
                banned_hits.append((l, m.group(0)))
        check('10 learner languages: tab label + hero stats + hint + 5 guide rows + badge switch cleanly (33 keys × 10 complete)',
              len(lang_fail) == 0, lang_fail[:2])
        check('10 learner languages: 0 "undefined" / [object Object] in tab, hero, hint, guide, cards, notes', len(undef_hits) == 0, undef_hits[:3])
        check('10 learner languages: 0 banned FREE/무료/gratis/無料/免費 wording in the Glue Words UI', len(banned_hits) == 0, banned_hits[:3])
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(250)

        # ── 6) regressions (all lazy data loaded by the search index) ──
        reg = pg.evaluate("""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, P = window.MALPOP_KR_PATTERNS;
          var packs = window.__malpopKr.getPack();
          return {
            dialects: D.regions.reduce(function (n, r) { return n + r.items.length; }, 0),
            survival: S.items.length, patterns: P.items.length,
            vocab: window.__malpopKr._vocab().items.length,
            slang: packs.slang, cinema: packs.cinema, kpop: packs.kpop, album: packs.kpopAlbum.total,
            tone: window.__malpopKr._tone().total, places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            biz: window.__malpopKr._parity().biz.total, hum: window.__malpopKr._parity().hum.total, lit: window.__malpopKr._parity().lit.total,
            love: window.__malpopKr._love().total, conn: window.__malpopKr._connectors().total,
            indexed: window.__malpopKr._search().indexed
          };
        }""")
        check('Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 3,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100',
              reg['dialects'] == 1000 and reg['survival'] == 800 and reg['patterns'] == 3000 and reg['vocab'] == 3000 and reg['slang'] == 500
              and reg['cinema'] == 630 and reg['kpop'] == 100 and reg['album'] == 100, reg)
        check('Regressions: Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · Glue Words 100',
              reg['tone'] == 100 and reg['places'] == 30 and reg['kfood'] == 30 and reg['biz'] == 140 and reg['hum'] == 300 and reg['lit'] == 200
              and reg['love'] == 200 and reg['conn'] == 100, reg)
        check('Search index = sum of every tab (10,430)', reg['indexed'] == 10430, reg['indexed'])

        pg.evaluate("() => window.__malpopKr.setTab('survival')")
        pg.wait_for_timeout(450)
        misc = pg.evaluate("""() => ({
          tel: Array.from(document.querySelectorAll('#emgBar a[href^="tel:"]')).map(function (a) { return a.getAttribute('href'); }),
          wp: window.__malpopKr._wallpaper(),
          love: window.__malpopKr._love(),
          tabs: document.querySelectorAll('.mode-tab').length,
          connPanelHidden: document.querySelector('#panel-connectors').hidden
        })""")
        check('Survival tel: 5 buttons intact (112 · 119 · 1339 · 1330 · 114)', misc['tel'] == ['tel:112', 'tel:119', 'tel:1339', 'tel:1330', 'tel:114'], misc['tel'])
        check('📱 9:16 wallpaper canvas 1080×1920 intact', misc['wp']['canvasW'] == 1080 and misc['wp']['canvasH'] == 1920 and misc['wp']['previewW'] == 270, (misc['wp']['canvasW'], misc['wp']['canvasH']))
        check('💘 Love & Rizz 200 intact (200 total · 16 tabs · connectors panel hidden on other tabs)', misc['love']['total'] == 200 and misc['tabs'] == 16 and misc['connPanelHidden'] is True, (misc['love']['total'], misc['tabs'], misc['connPanelHidden']))

        pg.click('#tab-connectors')
        pg.wait_for_timeout(300)
        check('desktop: 0 broken images (full run)', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('desktop: no horizontal overflow at 1280', overflow(pg)['sw'] <= 1280, overflow(pg))
        geo = pg.evaluate("""() => { var rows = {}; Array.from(document.querySelectorAll('.mode-tab')).forEach(function (b) { var r = b.getBoundingClientRect(); var y = Math.round(r.y); (rows[y] = rows[y] || []).push(Math.round(r.width)); }); return Object.keys(rows).sort(function (a, b) { return a - b; }).map(function (y) { return rows[y]; }); }""")
        check('desktop: 16 tabs in a clean 6-col grid — 4 rows (6 · 5 with kfood ×2 · 3 × span 2 · love 3 + connectors 3)',
              len(geo) == 4 and len(geo[0]) == 6 and len(geo[1]) == 5 and len(geo[2]) == 3 and len(geo[3]) == 2
              and abs(geo[1][-1] - geo[1][0] * 2) <= 5 and all(abs(w - geo[2][0]) <= 2 for w in geo[2]) and abs(geo[2][0] - geo[0][0] * 2) <= 5
              and geo[3][0] == geo[3][1] and abs(geo[3][0] - geo[0][0] * 3) <= 6, geo)
        ctx.close()

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', is_mobile=True, has_touch=True, device_scale_factor=2)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        check('mobile: no horizontal overflow at 390 on load', overflow(pgm)['sw'] <= 390, overflow(pgm))
        shots['m_top'] = os.path.join(SHOTS, 'mob-top.png')
        pgm.screenshot(path=shots['m_top'])
        mgeo = pgm.evaluate("""() => { var rows = {}; Array.from(document.querySelectorAll('.mode-tab')).forEach(function (b) { var r = b.getBoundingClientRect(); var y = Math.round(r.y); (rows[y] = rows[y] || []).push({ w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x) }); }); return Object.keys(rows).sort(function (a, b) { return a - b; }).map(function (y) { return rows[y]; }); }""")
        check('mobile: 16 tabs laid out in a clean 4×4 grid (4 rows × 4 · equal width · ≥44px tall · inside 390px)',
              len(mgeo) == 4 and all(len(r) == 4 for r in mgeo)
              and all(abs(c['w'] - mgeo[0][0]['w']) <= 1 and c['h'] >= 44 and c['x'] >= 0 and c['x'] + c['w'] <= 390 for r in mgeo for c in r),
              [[c['w'] for c in r] for r in mgeo])
        open_conn(pgm)
        mv = pgm.evaluate("""() => ({ st: window.__malpopKr._connectors(), count: document.querySelector('#connCount').textContent.trim(),
          pills: document.querySelectorAll('#connPills .pill').length, guideRows: document.querySelectorAll('#connGuide .conn-guide-list li').length,
          cards: document.querySelectorAll('#connList .conn-card').length, sw: document.documentElement.scrollWidth, iw: innerWidth })""")
        check('mobile: 🔗 Glue Words panel — 100 words · 12 cards · 6 pills · 5 guide rows · no overflow',
              mv['count'] == '100 words' and mv['cards'] == 12 and mv['pills'] == 6 and mv['guideRows'] == 5 and mv['st']['unlocked'] == 3 and mv['st']['locked'] == 9 and mv['sw'] <= 390, mv)
        pgm.evaluate("() => document.querySelector('#connGuide').scrollIntoView({ block: 'start' })")
        pgm.wait_for_timeout(250)
        shots['m_conn'] = os.path.join(SHOTS, 'mob-conn.png')
        pgm.screenshot(path=shots['m_conn'])
        pgm.click('#connPills .pill[data-conn-cat="pair"]')
        pgm.wait_for_timeout(300)
        mp = pgm.evaluate("""() => ({ st: window.__malpopKr._connectors(), count: document.querySelector('#connCount').textContent.trim(),
          first: Array.from(document.querySelector('#connList .conn-card').innerText.replace(/\\s+/g, ' ')).slice(0, 180).join(''), sw: document.documentElement.scrollWidth })""")
        check('mobile: ⚖️ pair filter → 20 words · 12 pair cards · first 근데 ↔ 그런데요 · no overflow',
              mp['count'] == '20 words' and mp['st']['pairCards'] == 12 and mp['st']['visible'] == 12 and '근데' in mp['first'] and '그런데요' in mp['first'] and mp['sw'] <= 390, mp)
        pgm.evaluate("() => document.querySelector('#connList').scrollIntoView({ block: 'start' })")
        pgm.wait_for_timeout(250)
        shots['m_pair'] = os.path.join(SHOTS, 'mob-pair.png')
        pgm.screenshot(path=shots['m_pair'])

        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(350)
        narrow = pgm.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, cards: document.querySelectorAll('#connList .conn-card').length })")
        check('320px narrow: connectors panel no horizontal overflow · cards rendered', narrow['sw'] <= 320 and narrow['cards'] > 0, narrow)
        pgm.set_viewport_size({'width': 390, 'height': 844})
        pgm.wait_for_timeout(200)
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

            d_top = load('d_top', (0, 0, 1280, 900)).resize((896, 630))
            d_conn = load('d_conn', (0, 0, 1280, 900)).resize((896, 630))
            d_pair = load('d_pair', (0, 0, 1280, 900)).resize((896, 630))
            d_search = load('d_search', (0, 0, 1280, 900)).resize((896, 630))
            m1 = load('m_top', (0, 0, 780, 1688)).resize((300, 649))
            m2 = load('m_conn', (0, 0, 780, 1688)).resize((300, 649))
            m3 = load('m_pair', (0, 0, 780, 1688)).resize((300, 649))
            W = 896 + 300 + 300 + 300 + 50
            H = 630 * 4 + 80
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
            except Exception:
                font = ImageFont.load_default()
            title = 'MalPop Korean · 🔗 Glue Words 100 (connectors · adverbs · particles · fillers · pairs) · 16 tabs · Search 10,430 · 15 SAMPLE / 85 PRO'
            dr.text((20, 18), title, fill=(31, 42, 68), font=font)
            canvas.paste(d_top, (20, 70))
            canvas.paste(d_conn, (20, 70 + 630))
            canvas.paste(d_pair, (20, 70 + 1260))
            canvas.paste(d_search, (20, 70 + 1890))
            canvas.paste(m1, (896 + 30, 70))
            canvas.paste(m2, (896 + 30 + 300 + 10, 70))
            canvas.paste(m3, (896 + 30 + 600 + 20, 70))
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, 'connectors-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
