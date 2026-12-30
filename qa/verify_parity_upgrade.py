#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — kr급 빈틈 3종 (💼 Business 140 · 😂 Humor 300 · 🔄 Literal 200) + 🆘 Emergency tel: bar
+ 📱 9:16 Emergency Wallpaper LIVE QA.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Regressions intact: 14 tabs · Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 2,000 · Slang 500 ·
    Cinema 630 · K-Pop 100 · Tone 100 · Places 30 · K-Food 30 · Quest widget · Review Notebook (SRS) · Tone Lab Quiz ·
    3D mini-Taegeukgi logo · ← MalPop → https://malpop.com/ · google notranslate · color-scheme light only · cream in dark mode ·
    Naver meta · workbook/Gumroad banner removed
  · 💼 Business 140: lazy load · 140 total · 20 SAMPLE / 120 PRO · 5 category filters · Show more · locked → Pro modal ·
    Pro unlock · 🔊 1.0x / 🐢 0.8x / 🔁 3× Loop (real TTS chain called 3×) · 🔖 Bookmark (localStorage) · ＋ Review (SRS 1·3·7·14)
  · 😂 Humor 300: 300 total · 30 SAMPLE / 270 PRO · 6 filters · surface vs hidden meaning + nunchi point · same action row
  · 🔄 Literal 200: 200 total · 20 SAMPLE / 180 PRO · 5 filters · ❌ literal → ✅ natural + why · same action row
  · 🆘 Emergency tel: bar in Survival: tel:112 · tel:119 · tel:1339 · tel:1330 (+82-2-1330 note) · tel:114 · ≥44px targets
  · 📱 9:16 Emergency Wallpaper: 1080×1920 canvas · live preview · top 28% clock zone clear · checklist phrases · address line
    ("이 주소로 가 주세요") · watermark (logo + korean.malpop.com + "Share with your travel buddy · korean.malpop.com") ·
    PNG download malpop-korea-emergency-wallpaper.png · navigator.share file share (stubbed) · share fallback (PNG saved)
  · 🔍 Global Search index 8,490 → 9,130 (+640) · real hits for 모두 3 new datasets · one-tap jump to the new tab
  · 10 UI languages (en·ja·zh·es·id·vi·th·pt·fr·de): every new key present, rendered, no undefined, no banned FREE/무료 wording
  · 1280×900 desktop + 390×844 mobile · stitched proof screenshot → downloads/korean-kr-parity-upgrade-live-2026-12-28.png

Usage: python3 qa/verify_parity_upgrade.py [--local] [--url https://korean.malpop.com/] [--out PATH]
"""
import argparse, os, sys, json, time, threading, http.server, socketserver, functools, re

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'parity-upgrade')
DEFAULT_OUT = '/workspace/downloads/korean-kr-parity-upgrade-live-2026-12-28.png'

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


NEW_KEY_RE = r'^(tabBusiness|tabHumor|tabLiteral|seTabBusiness|seTabHumor|seTabLiteral|pListen|pSlow|pLoop|pLoopAria|pBmAdd|pBmOn|pBmAria|pBmToast|pBmToastOff|pSample|srcBusiness|srcHumor|srcLiteral|biz|hum|lit|emg|wg)'
BANNED_RE = re.compile(r'\bfree\b|무료|gratis|gratuit|kostenlos|miễn phí|ฟรี|無料|免費|免费|grátis|percuma', re.I)

TTS_STUB_JS = """() => {
  window.__ttsCalls = 0; window.__ttsRates = [];
  try {
    window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; };
    var syn = window.speechSynthesis;
    syn.getVoices = function () { return [{ lang: 'ko-KR', name: 'Test Voice' }]; };
    syn.cancel = function () {};
    syn.speak = function (u) {
      window.__ttsCalls++; window.__ttsRates.push(u.rate);
      setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 110);
    };
  } catch (e) { window.__ttsStubErr = String(e); }
}"""

SHARE_STUB_JS = """() => {
  window.__shared = null;
  try {
    navigator.canShare = function (d) { return !!(d && d.files && d.files.length); };
    navigator.share = function (d) {
      window.__shared = { title: d.title, text: d.text, files: (d.files || []).map(function (f) { return { name: f.name, type: f.type, size: f.size }; }) };
      return Promise.resolve();
    };
  } catch (e) {}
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
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
            pg.wait_for_timeout(350)

        def scroll_tabs(pg):
            pg.evaluate("() => { var e = document.querySelector('.tabs-wrap'); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 8); }")
            pg.wait_for_timeout(200)

        def parity(pg):
            return pg.evaluate("() => window.__malpopKr._parity()")

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light', accept_downloads=True)
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())

        # ── 1) existing safety + structure intact ──
        head = pg.evaluate("""() => ({
          logo: document.querySelector('.logo-img') ? document.querySelector('.logo-img').getAttribute('src') : '',
          logoOk: (function(){var i=document.querySelector('.logo-img'); return !!(i && i.complete && i.naturalWidth > 0);})(),
          vcLogos: Array.from(document.querySelectorAll('.vc-logo, .mpq-logo')).map(i => i.getAttribute('src')),
          backTxt: document.querySelector('.wp-back') ? document.querySelector('.wp-back').textContent.trim() : '',
          backHref: document.querySelector('.wp-back') ? document.querySelector('.wp-back').getAttribute('href') : '',
          google: document.querySelector('meta[name="google"]') ? document.querySelector('meta[name="google"]').content : null,
          colorMeta: document.querySelector('meta[name="color-scheme"]') ? document.querySelector('meta[name="color-scheme"]').content : null,
          colorCss: getComputedStyle(document.documentElement).colorScheme,
          icons: Array.from(document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')).map(l => l.href),
          naver: document.querySelector('meta[name="naver-site-verification"]') ? document.querySelector('meta[name="naver-site-verification"]').content : null,
          wb: document.querySelector('#workbookBanner') ? document.querySelector('#workbookBanner').getAttribute('href') : null,
          wbGone: !document.querySelector('#workbookBanner') && !document.querySelector('.wb-entry'),
          tabs: Array.from(document.querySelectorAll('.mode-tab')).map(b => b.getAttribute('data-tab')),
          tabTxt: Array.from(document.querySelectorAll('.mode-tab')).map(b => b.textContent.trim()),
          langBtns: document.querySelectorAll('.lang-btn').length,
          quest: !!document.querySelector('#questBar .quest-top'),
          srsBtn: !!document.querySelector('[data-open-srs]'),
          toneLabBtn: !!document.querySelector('#toneLabBtn'),
          bg: getComputedStyle(document.body).backgroundColor
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('panel header logos = 3D mini-Taegeukgi', len(head['vcLogos']) == 3 and all('malpop-3d-handflag-korean' in s for s in head['vcLogos']), head['vcLogos'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        cream = pg.evaluate("() => ({ html: getComputedStyle(document.documentElement).backgroundColor, app: getComputedStyle(document.querySelector('.app')).backgroundColor })")
        check('cream background (#FBF5EA app · #F4ECDD outer)', cream['html'] == 'rgb(251, 245, 234)' and cream['app'] == 'rgb(251, 245, 234)' and head['bg'] in ('rgb(244, 236, 221)', 'rgb(251, 245, 234)'), (cream, head['bg']))
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        for u in head['icons']:
            rr = pg.request.get(u)
            check('icon HTTP 200 ' + u.split('/')[-1], rr.status == 200 and len(rr.body()) > 500, rr.status)
        check('Naver meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('Workbook / Gumroad banner removed (no #workbookBanner)', head['wbGone'] is True and head['wb'] is None, head['wb'])
        check('14 mode tabs + 10 language chips', len(head['tabs']) == 14 and head['langBtns'] == 10, (len(head['tabs']), head['langBtns']))
        check('new tab buttons: business · humor · literal (in order after kfood)',
              head['tabs'][11:] == ['business', 'humor', 'literal'] and head['tabs'][10] == 'kfood', head['tabs'])
        check('new tab labels EN: 💼 Business (140) · 😂 Humor (300) · 🔄 Literal→Natural (200)',
              head['tabTxt'][11:14] == ['💼 Business (140)', '😂 Humor (300)', '🔄 Literal→Natural (200)'], head['tabTxt'][11:14])
        check('quest widget · Review button · Tone Lab button intact', head['quest'] and head['srsBtn'] and head['toneLabBtn'], (head['quest'], head['srsBtn'], head['toneLabBtn']))
        check('no horizontal overflow 1280 initial', overflow(pg)['sw'] <= 1280, overflow(pg))
        ls0 = pg.evaluate("() => localStorage.getItem('malpop_kr_bookmarks_v1')")
        check('bookmarks localStorage empty on first visit', ls0 is None or ls0 == '[]', ls0)

        # ── 2) Survival: 🆘 emergency tel: bar + 📱 9:16 wallpaper ──
        pg.click('.mode-tab[data-tab="survival"]')
        pg.wait_for_timeout(350)
        emg = pg.evaluate("""() => {
          var bar = document.querySelector('#emgBar');
          if (!bar) return null;
          var links = Array.from(bar.querySelectorAll('a[href^="tel:"]'));
          return {
            hrefs: links.map(a => a.getAttribute('href')),
            nums: links.map(a => (a.querySelector('.emg-num') || {}).textContent || ''),
            heights: links.map(a => Math.round(a.getBoundingClientRect().height)),
            widths: links.map(a => Math.round(a.getBoundingClientRect().width)),
            text: bar.innerText,
            beforePills: (function () { var p = document.querySelector('#catPills'); return !!(bar.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING); })(),
            wgAfter: (function () { var w = document.querySelector('#wgCard'); return !!(bar.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING); })()
          };
        }""")
        check('Survival 🆘 emergency bar rendered at the top of the tab', emg is not None and emg['beforePills'], (emg or {}).get('hrefs'))
        check('tel: links exact — 112 · 119 · 1339 · 1330 · 114', emg['hrefs'] == ['tel:112', 'tel:119', 'tel:1339', 'tel:1330', 'tel:114'], emg['hrefs'])
        check('number text 112 · 119 · 1339 · 1330 · 114', emg['nums'] == ['112', '119', '1339', '1330', '114'], emg['nums'])
        check('all 5 tel: targets ≥ 44px tall', all(h >= 44 for h in emg['heights']), emg['heights'])
        check('emergency names EN (Police · Fire & Ambulance · Disease & Medical Advice · Korea Travel Hotline · Local Directory)',
              all(s in emg['text'] for s in ['Police', 'Fire & Ambulance', 'Disease & Medical Advice', 'Korea Travel Hotline', 'Local Directory Assistance']), emg['text'].replace('\n', ' | ')[:200])
        check('+82-2-1330 abroad note shown under 1330', 'From abroad: +82-2-1330' in emg['text'], 'From abroad' in emg['text'])
        check('1330 language note (한/영/일/중/러/베/태/말레이)', 'Russian, Vietnamese, Thai and Malay' in emg['text'], emg['text'].replace('\n', ' | ')[-120:])
        check('📱 wallpaper generator sits right under the tel: bar', emg['wgAfter'] is True, emg['wgAfter'])

        wg0 = pg.evaluate("() => window.__malpopKr._wallpaper()")
        check('wallpaper canvas 1080×1920 + preview 270×480 drawn', wg0['ready'] and wg0['canvasW'] == 1080 and wg0['canvasH'] == 1920 and wg0['previewW'] == 270 and wg0['previewH'] == 480, wg0)
        check('wallpaper PNG blob ready + 3D logo watermark loaded', wg0['blob'] is True and wg0['logo'] is True, (wg0['blob'], wg0['logo']))
        check('wallpaper default phrases = peanut · pork · seafood', wg0['opts'] == ['peanut', 'pork', 'seafood'], wg0['opts'])
        top_clear = pg.evaluate("""() => {
          var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
          var cv = document.querySelector('#wgPreview'); c.getContext('2d').drawImage(cv, 0, 0, 1080, 1920);
          var d = c.getContext('2d').getImageData(0, 0, 1080, 520).data;
          var off = 0, cream = [251, 245, 234];
          for (var i = 0; i < d.length; i += 4 * 97) { if (Math.abs(d[i]-cream[0]) + Math.abs(d[i+1]-cream[1]) + Math.abs(d[i+2]-cream[2]) > 30) off++; }
          return off;
        }""")
        check('top 28% (clock zone) stays clear — cream only', top_clear == 0, top_clear)
        durl0 = pg.evaluate("() => document.querySelector('#wgPreview').toDataURL().length + ':' + document.querySelector('#wgPreview').toDataURL().slice(-64)")
        pg.check('#wgOpts input[data-wg-opt="mild"]')
        pg.wait_for_timeout(250)
        wg1 = pg.evaluate("() => window.__malpopKr._wallpaper()")
        durl1 = pg.evaluate("() => document.querySelector('#wgPreview').toDataURL().length + ':' + document.querySelector('#wgPreview').toDataURL().slice(-64)")
        check('checkbox adds 🌶️ Not spicy → canvas redraws', 'mild' in wg1['opts'] and durl1 != durl0, (wg1['opts'], durl1 != durl0))
        pg.fill('#wgAddr', '123 Sejong-daero, Jung-gu, Seoul')
        pg.wait_for_timeout(250)
        wg2 = pg.evaluate("() => window.__malpopKr._wallpaper()")
        durl2 = pg.evaluate("() => document.querySelector('#wgPreview').toDataURL().length + ':' + document.querySelector('#wgPreview').toDataURL().slice(-64)")
        check('address input → stored + canvas redraws (이 주소로 가 주세요 line)', wg2['addr'] == '123 Sejong-daero, Jung-gu, Seoul' and durl2 != durl1, (wg2['addr'], durl2 != durl1))
        dark_px = pg.evaluate("""() => {
          var cv = document.querySelector('#wgPreview'); var c = cv.getContext('2d');
          var d = c.getImageData(0, Math.round(cv.height * 0.855), cv.width, 40).data;
          var warm = 0; for (var i = 0; i < d.length; i += 40) { if (d[i] > d[i+2] + 20) warm++; }
          return warm;
        }""")
        check('orange accent present in the preview (address box + numbers)', dark_px > 0, dark_px)
        # screenshot the survival top (emergency bar + wallpaper) — taller viewport so both fit
        pg.set_viewport_size({'width': 1280, 'height': 1120})
        pg.wait_for_timeout(200)
        scroll_tabs(pg)
        pg.evaluate("() => window.scrollBy(0, 70)")
        pg.wait_for_timeout(250)
        shots['d_emg'] = os.path.join(SHOTS, 'desk-emergency-wallpaper.png')
        pg.screenshot(path=shots['d_emg'])
        pg.set_viewport_size({'width': 1280, 'height': 900})
        pg.wait_for_timeout(200)
        pg.evaluate("() => window.scrollTo(0, 0)")

        # download PNG
        with pg.expect_download(timeout=15000) as dl:
            pg.click('#wgDownload')
        d = dl.value
        wpath = os.path.join(SHOTS, 'malpop-korea-emergency-wallpaper.png')
        d.save_as(wpath)
        check('download filename = malpop-korea-emergency-wallpaper.png', d.suggested_filename == 'malpop-korea-emergency-wallpaper.png', d.suggested_filename)
        wg_size = None
        try:
            from PIL import Image
            im = Image.open(wpath)
            wg_size = im.size
        except Exception as e:  # noqa: BLE001
            wg_size = str(e)
        check('downloaded PNG is 1080×1920 (9:16)', wg_size == (1080, 1920), wg_size)
        stxt = pg.inner_text('#wgStatus')
        check('download status message (wgSaved)', stxt == 'Wallpaper saved as malpop-korea-emergency-wallpaper.png', stxt)

        # share fallback (no navigator.share in headless chromium)
        has_share = pg.evaluate("() => typeof navigator.share")
        with pg.expect_download(timeout=15000) as dl2:
            pg.click('#wgShare')
        d2 = dl2.value
        stxt2 = pg.inner_text('#wgStatus')
        check('Share without navigator.share → PNG saved fallback + status', d2.suggested_filename == 'malpop-korea-emergency-wallpaper.png' and stxt2 == "Sharing isn't available on this device, so the PNG was saved instead.", (has_share, d2.suggested_filename, stxt2))

        # share with navigator.share stub
        pg.evaluate(SHARE_STUB_JS)
        pg.click('#wgShare')
        pg.wait_for_timeout(400)
        shared = pg.evaluate("() => window.__shared")
        stxt3 = pg.inner_text('#wgStatus')
        check('navigator.share receives the PNG file + title + text (1-tap share to KakaoTalk/WhatsApp/Stories)',
              bool(shared) and shared['title'] == 'MalPop Korea Emergency Wallpaper' and 'korean.malpop.com' in (shared['text'] or '')
              and len(shared['files']) == 1 and shared['files'][0]['name'] == 'malpop-korea-emergency-wallpaper.png'
              and shared['files'][0]['type'] == 'image/png' and shared['files'][0]['size'] > 10000,
              shared)
        check('share success status message', stxt3 == 'Wallpaper ready — choose who to send it to.', stxt3)
        pg.reload(wait_until='load')
        pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pg.wait_for_timeout(300)
        pg.evaluate(TTS_STUB_JS)

        # ── 3) 💼 Business 140 ──
        pg.click('.mode-tab[data-tab="business"]')
        pg.wait_for_function("() => { var p = window.__malpopKr._parity(); return p.biz.ready && p.biz.visible > 0; }", timeout=20000)
        pg.wait_for_timeout(300)
        scroll_tabs(pg)
        pg.evaluate("() => window.scrollBy(0, 70)")
        pg.wait_for_timeout(200)
        shots['d_biz'] = os.path.join(SHOTS, 'desk-business.png')
        pg.screenshot(path=shots['d_biz'])
        b = parity(pg)['biz']
        check('💼 Business lazy-loaded: 140 total · 12 visible · 4 SAMPLE open · 8 locked', b['total'] == 140 and b['visible'] == 12 and b['unlocked'] == 4 and b['locked'] == 8 and b['samples'] == 4, b)
        check('Business cards carry loop · bookmark · SRS buttons (4 unlocked cards × 3)', b['loopButtons'] == 4 and b['bmButtons'] == 4 and b['srsButtons'] == 4, (b['loopButtons'], b['bmButtons'], b['srsButtons']))
        btxt = pg.inner_text('#panel-business')
        check('Business hero + meta EN copy', 'BUSINESS KOREAN · 140 LINES' in btxt and '140 lines · 5 categories · 20 sample lines' in btxt and '20 sample lines open to try · 120 more with Pro' in btxt, btxt[:180].replace('\n', ' | '))
        check('Business filters: 5 categories + All', pg.locator('#bizPills .pill').count() == 6, pg.locator('#bizPills .pill').count())
        first_card = pg.evaluate("""() => { var c = document.querySelector('#bizList .biz-card'); return { txt: c.innerText, ko: c.querySelector('.parity-ko').textContent, rom: c.querySelector('.parity-rom').textContent, en: c.querySelector('.parity-en').textContent, tip: c.querySelector('.parity-tip') ? c.querySelector('.parity-tip').innerText : '', acts: Array.from(c.querySelectorAll('.act')).map(x => x.textContent.trim()) }; }""")
        check('Business card #001 (ko · rom · en · tip · actions)', first_card['ko'] == '안녕하세요, 지난주에 문의드린 건으로 연락드립니다.' and first_card['rom'].startswith('annyeonghaseyo') and 'following up' in first_card['en'] and '문의드리다' in first_card['tip'], first_card['ko'])
        check('action labels 🔊 1.0x · 🐢 0.8x · 🔁 3× Loop · 🔖 Bookmark · ＋ Review',
              first_card['acts'] == ['🔊 1.0x', '🐢 0.8x', '🔁 3× Loop', '🔖 Bookmark', '＋ Review'], first_card['acts'])
        # filter
        pg.click('#bizPills .pill[data-biz-cat="meeting"]')
        pg.wait_for_timeout(250)
        bf = parity(pg)['biz']
        chips = pg.evaluate("() => Array.from(document.querySelectorAll('#bizList .biz-card .sit-chip')).map(x => x.textContent)")
        check('Business filter → Meetings & Reports: 28 lines · 12 visible · 4 SAMPLE · all meeting', bf['filter'] == 'meeting' and pg.inner_text('#bizCount') == '28 lines' and bf['visible'] == 12 and bf['unlocked'] == 4 and all('Meetings' in c for c in chips), (bf['filter'], pg.inner_text('#bizCount'), bf['visible'], chips[:2]))
        more_txt = pg.inner_text('#businessMore')
        pg.click('#businessMore')
        pg.wait_for_timeout(250)
        bf2 = parity(pg)['biz']
        check('Business Show more: "Show more (16 left)" → 24 cards', '16' in more_txt and bf2['visible'] == 24, (more_txt, bf2['visible']))
        pg.click('#bizPills .pill[data-biz-cat="all"]')
        pg.wait_for_timeout(200)
        # locked → Pro modal
        pg.locator('#bizList .biz-card.is-locked').first.click()
        pg.wait_for_timeout(250)
        pro_open = pg.evaluate("() => ({hidden: document.querySelector('#proModal').hidden, note: (document.querySelector('#proNote') || {}).textContent || ''})")
        check('locked Business card → MalPop Pro modal (with localized note)', pro_open['hidden'] is False and 'sample' in pro_open['note'], pro_open)
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(200)
        # Pro unlock
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(300)
        bp = parity(pg)['biz']
        check('Pro → all visible Business cards unlocked (0 locked · 0 SAMPLE chips)', bp['pro'] is True and bp['locked'] == 0 and bp['unlocked'] == bp['visible'] and bp['samples'] == 0, bp)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(300)
        # loop 3×
        pg.evaluate(TTS_STUB_JS)
        loop_btn = pg.locator('#bizList .parity-loop').first
        loop_btn.click()
        pg.wait_for_timeout(55)
        mid_txt = loop_btn.inner_text()
        pg.wait_for_timeout(1100)
        tts = pg.evaluate("() => ({calls: window.__ttsCalls, rates: window.__ttsRates})")
        end_txt = loop_btn.inner_text()
        check('🔁 3× Loop plays the same line 3 times and resets the label', tts['calls'] == 3 and mid_txt.startswith('🔁 1/3') and end_txt == '🔁 3× Loop', (tts, mid_txt, end_txt))
        # listen 1.0x / 0.8x rates
        pg.evaluate(TTS_STUB_JS)
        pg.locator('#bizList .biz-card [data-speak][data-rate="1"]').first.click()
        pg.wait_for_timeout(200)
        pg.locator('#bizList .biz-card [data-speak][data-rate="0.8"]').first.click()
        pg.wait_for_timeout(200)
        rates = pg.evaluate("() => window.__ttsRates")
        check('Listen 1.0x + Slow 0.8x send rate 1 and 0.8 to the TTS chain', rates[:2] == [1, 0.8], rates)
        # bookmark
        bm = pg.locator('#bizList [data-bm]').first
        bm_key = bm.get_attribute('data-bm')
        bm.click()
        pg.wait_for_timeout(200)
        bm_state = pg.evaluate("() => ({ls: localStorage.getItem('malpop_kr_bookmarks_v1'), count: window.__malpopKr._parity().bookmarks})")
        check('🔖 Bookmark toggles + saves to localStorage (biz:kb-001)', bm_key == 'biz:kb-001' and bm.get_attribute('aria-pressed') == 'true' and 'Bookmarked' in bm.inner_text() and 'biz:kb-001' in (bm_state['ls'] or '') and bm_state['count'] == 1, (bm_key, bm.inner_text(), bm_state))
        check('bookmark button reflects state class is-on', 'is-on' in (bm.get_attribute('class') or ''), bm.get_attribute('class'))
        # SRS
        srs_btn = pg.locator('#bizList [data-srs-add]').first
        srs_key = srs_btn.get_attribute('data-srs-add')
        srs_btn.click()
        pg.wait_for_timeout(250)
        srs = pg.evaluate("() => window.__malpopKr._srs()")
        it = srs['items'].get(srs_key, {})
        check('＋ Review adds Business card to SRS (src business · box 0 · tomorrow)', srs_key == 'biz:kb-001' and it.get('src') == 'business' and it.get('box') == 0 and it.get('due') and it.get('ko') == '안녕하세요, 지난주에 문의드린 건으로 연락드립니다.', (srs_key, it))
        check('＋ Review button becomes ✓ Review', 'is-added' in (srs_btn.get_attribute('class') or '') and '✓' in srs_btn.inner_text(), srs_btn.inner_text())
        # bookmark persistence after reload
        pg.reload(wait_until='load')
        pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pg.wait_for_timeout(300)
        pg.evaluate(TTS_STUB_JS)
        pg.click('.mode-tab[data-tab="business"]')
        pg.wait_for_function("() => window.__malpopKr._parity().biz.visible > 0", timeout=15000)
        pg.wait_for_timeout(250)
        bm_after = pg.locator('#bizList [data-bm]').first
        check('bookmark persists after reload (🔖 Bookmarked, aria-pressed)', bm_after.get_attribute('aria-pressed') == 'true' and 'Bookmarked' in bm_after.inner_text() and 'is-on' in (bm_after.get_attribute('class') or ''), bm_after.inner_text())
        pg.locator('#bizList [data-bm]').first.click()
        pg.wait_for_timeout(200)
        ls_off = pg.evaluate("() => localStorage.getItem('malpop_kr_bookmarks_v1')")
        check('bookmark toggles off (localStorage [])', ls_off == '[]' and pg.locator('#bizList [data-bm]').first.get_attribute('aria-pressed') == 'false', ls_off)

        # ── 4) 😂 Humor 300 ──
        pg.click('.mode-tab[data-tab="humor"]')
        pg.wait_for_function("() => { var p = window.__malpopKr._parity(); return p.hum.ready && p.hum.visible > 0; }", timeout=20000)
        pg.wait_for_timeout(300)
        scroll_tabs(pg)
        pg.evaluate("() => window.scrollBy(0, 70)")
        pg.wait_for_timeout(200)
        shots['d_hum'] = os.path.join(SHOTS, 'desk-humor.png')
        pg.screenshot(path=shots['d_hum'])
        h = parity(pg)['hum']
        check('😂 Humor lazy-loaded: 300 total · 12 visible · 5 SAMPLE open · 7 locked', h['total'] == 300 and h['visible'] == 12 and h['unlocked'] == 5 and h['locked'] == 7 and h['samples'] == 5, h)
        check('Humor cards carry loop · bookmark · SRS buttons (5 unlocked × 3)', h['loopButtons'] == 5 and h['bmButtons'] == 5 and h['srsButtons'] == 5, (h['loopButtons'], h['bmButtons'], h['srsButtons']))
        check('Humor filters: 6 categories + All', pg.locator('#humPills .pill').count() == 7, pg.locator('#humPills .pill').count())
        h_first = pg.evaluate("""() => { var c = document.querySelector('#humList .hum-card'); return { ko: c.querySelector('.parity-ko').textContent, rom: c.querySelector('.parity-rom').textContent, surface: c.querySelector('.hm-surface').innerText, real: c.querySelector('.hm-real').innerText, nunchi: c.querySelector('.hm-nunchi') ? c.querySelector('.hm-nunchi').innerText : '', acts: Array.from(c.querySelectorAll('.act')).map(x => x.textContent.trim()) }; }""")
        check('Humor card #001 = 밥 한번 먹자 (surface vs hidden meaning vs nunchi point)', h_first['ko'] == '밥 한번 먹자.' and 'Surface meaning' in h_first['surface'] and "Let's eat together sometime." in h_first['surface'] and 'What they really mean' in h_first['real'] and 'polite way to wrap up' in h_first['real'] and 'Nunchi point' in h_first['nunchi'] and h_first['acts'] == ['🔊 1.0x', '🐢 0.8x', '🔁 3× Loop', '🔖 Bookmark', '＋ Review'], h_first)
        locked_hum = pg.evaluate("""() => { var c = document.querySelector('#humList .hum-card.is-locked'); return { blurred: !!c.querySelector('.hm-real.is-blurred'), lock: (c.querySelector('.lock-row') || {}).textContent || '', surface: !!c.querySelector('.hm-surface') }; }""")
        check('locked Humor card: surface visible · hidden meaning blurred · lock row', locked_hum['blurred'] and locked_hum['surface'] and 'Unlock' in locked_hum['lock'], locked_hum)
        pg.click('#humPills .pill[data-hum-cat="softno"]')
        pg.wait_for_timeout(250)
        hf = parity(pg)['hum']
        check('Humor filter → Soft refusal: 50 lines · 12 visible · 5 SAMPLE', hf['filter'] == 'softno' and pg.inner_text('#humCount') == '50 lines' and hf['unlocked'] == 5, (hf['filter'], pg.inner_text('#humCount'), hf['unlocked']))
        pg.click('#humPills .pill[data-hum-cat="irony"]')
        pg.wait_for_timeout(200)
        check('Humor filter → Irony: 50 lines', pg.inner_text('#humCount') == '50 lines' and parity(pg)['hum']['filter'] == 'irony', pg.inner_text('#humCount'))
        pg.click('#humPills .pill[data-hum-cat="all"]')
        pg.wait_for_timeout(200)
        pg.click('#humorMore')
        pg.wait_for_timeout(250)
        check('Humor Show more → 24 cards', parity(pg)['hum']['visible'] == 24, parity(pg)['hum']['visible'])
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        hp = parity(pg)['hum']
        check('Pro → all visible Humor cards unlocked (0 locked)', hp['locked'] == 0 and hp['unlocked'] == 24 and hp['samples'] == 0, hp)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(250)

        # ── 5) 🔄 Literal vs Natural 200 ──
        pg.click('.mode-tab[data-tab="literal"]')
        pg.wait_for_function("() => { var p = window.__malpopKr._parity(); return p.lit.ready && p.lit.visible > 0; }", timeout=20000)
        pg.wait_for_timeout(300)
        scroll_tabs(pg)
        pg.evaluate("() => window.scrollBy(0, 70)")
        pg.wait_for_timeout(200)
        shots['d_lit'] = os.path.join(SHOTS, 'desk-literal.png')
        pg.screenshot(path=shots['d_lit'])
        l = parity(pg)['lit']
        check('🔄 Literal vs Natural lazy-loaded: 200 total · 12 visible · 4 SAMPLE open · 8 locked', l['total'] == 200 and l['visible'] == 12 and l['unlocked'] == 4 and l['locked'] == 8 and l['samples'] == 4, l)
        check('Literal cards carry loop · bookmark · SRS buttons (4 unlocked × 3)', l['loopButtons'] == 4 and l['bmButtons'] == 4 and l['srsButtons'] == 4, (l['loopButtons'], l['bmButtons'], l['srsButtons']))
        check('Literal filters: 5 categories + All', pg.locator('#litPills .pill').count() == 6, pg.locator('#litPills .pill').count())
        l_first = pg.evaluate("""() => { var c = document.querySelector('#litList .lit-card'); return { wrong: c.querySelector('.lit-wrong .lit-ko').textContent, wrongTag: c.querySelector('.lit-wrong .lit-tag').textContent, right: c.querySelector('.lit-right .lit-ko').textContent, rightTag: c.querySelector('.lit-right .lit-tag').textContent, en: c.querySelector('.lit-right .lit-en').textContent, why: c.querySelector('.parity-tip').innerText, arrow: !!c.querySelector('.lit-arrow'), acts: Array.from(c.querySelectorAll('.act')).map(x => x.textContent.trim()) }; }""")
        check('Literal card #001: ❌ 나는 학생이다 → ✅ 저는 학생이에요 + why + acts', l_first['wrong'] == '나는 학생이다' and l_first['right'] == '저는 학생이에요' and 'I am a student.' == l_first['en'] and 'Why' in l_first['why'] and '~이에요' in l_first['why'] and l_first['arrow'] and l_first['acts'] == ['🔊 1.0x', '🐢 0.8x', '🔁 3× Loop', '🔖 Bookmark', '＋ Review'], l_first)
        pg.click('#litPills .pill[data-lit-cat="honorific"]')
        pg.wait_for_timeout(250)
        lf = parity(pg)['lit']
        check('Literal filter → Honorifics: 40 pairs · 4 SAMPLE', lf['filter'] == 'honorific' and pg.inner_text('#litCount') == '40 pairs' and lf['unlocked'] == 4, (lf['filter'], pg.inner_text('#litCount'), lf['unlocked']))
        pg.click('#litPills .pill[data-lit-cat="all"]')
        pg.wait_for_timeout(200)
        # SRS for humor + literal too (snapshot kinds hum/lit)
        pg.click('.mode-tab[data-tab="humor"]')
        pg.wait_for_timeout(300)
        pg.locator('#humList [data-srs-add]').first.click()
        pg.click('.mode-tab[data-tab="literal"]')
        pg.wait_for_timeout(300)
        pg.locator('#litList [data-srs-add]').first.click()
        pg.wait_for_timeout(250)
        srs2 = pg.evaluate("() => window.__malpopKr._srs()")
        hi = srs2['items'].get('hum:kh-001', {})
        li = srs2['items'].get('lit:kl-001', {})
        check('＋ Review works on Humor (src humor) and Literal (src literal) cards', hi.get('src') == 'humor' and hi.get('ko') == '밥 한번 먹자.' and li.get('src') == 'literal' and li.get('ko') == '저는 학생이에요', (hi, li))
        # open SRS modal: due list starts tomorrow — just confirm modal opens & closes
        pg.evaluate("() => window.__malpopKr.openSrs()")
        pg.wait_for_timeout(250)
        srs_open = pg.evaluate("() => ({hidden: document.querySelector('#srsModal').hidden, txt: document.querySelector('#srsModal').innerText.slice(0, 120)})")
        pg.locator('#srsModal .sheet-close').first.click()
        pg.wait_for_timeout(200)
        check('Review Notebook modal opens (SRS intact)', srs_open['hidden'] is False, srs_open['txt'].replace('\n', ' | '))

        # ── 6) 🔍 Global search: 9,130 entries · hits · jump ──
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.ready && s.indexed >= 9130; }", timeout=40000)
        pg.wait_for_timeout(350)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = 9,130 entries (8,490 → 9,130 · +640)', srch['indexed'] == 9130, srch['indexed'])
        check('Search prompt meta shows 9,130 items', '9,130' in pg.inner_text('#searchMeta'), pg.inner_text('#searchMeta'))
        q_biz = pg.evaluate("() => window.__malpopKr._searchQuery('문의드린')")
        q_hum = pg.evaluate("() => window.__malpopKr._searchQuery('밥 한번 먹자')")
        q_hum2 = pg.evaluate("() => window.__malpopKr._searchQuery('nunchi')")
        q_lit = pg.evaluate("() => window.__malpopKr._searchQuery('학생이에요')")
        q_lit2 = pg.evaluate("() => window.__malpopKr._searchQuery('polite speech')")
        check('search hit in 💼 Business (문의드린 → business)', q_biz['total'] >= 1 and any(x['kind'] == 'business' for x in q_biz['list']), (q_biz['total'], [x['kind'] for x in q_biz['list'][:3]]))
        check('search hit in 😂 Humor (밥 한번 먹자 → humor)', q_hum['total'] >= 1 and q_hum['list'][0]['kind'] == 'humor', (q_hum['total'], [x['kind'] for x in q_hum['list'][:3]]))
        check('search hit by English nunchi (→ humor)', q_hum2['total'] >= 1 and any(x['kind'] == 'humor' for x in q_hum2['list']), q_hum2['total'])
        check('search hit in 🔄 Literal (학생이에요 → literal)', q_lit['total'] >= 1 and any(x['kind'] == 'literal' for x in q_lit['list']), (q_lit['total'], [x['kind'] for x in q_lit['list'][:3]]))
        check('search hit in Literal explanation (polite speech → literal)', q_lit2['total'] >= 1 and any(x['kind'] == 'literal' for x in q_lit2['list']), q_lit2['total'])
        # UI search + jump
        pg.fill('#searchInput', '밥 한번 먹자')
        pg.wait_for_timeout(450)
        rows = pg.evaluate("() => Array.from(document.querySelectorAll('#searchResults .srch-item')).slice(0, 3).map(r => ({ badge: r.querySelector('.srch-badge').textContent, ko: r.querySelector('.srch-ko').textContent, go: r.querySelector('[data-srch-go]').getAttribute('data-srch-go') }))")
        check('search overlay renders Humor badge + result', len(rows) >= 1 and 'Humor' in rows[0]['badge'] and rows[0]['go'] == 'humor', rows[:2])
        pg.locator('#searchResults [data-srch-go]').first.click()
        pg.wait_for_timeout(400)
        jumped = pg.evaluate("() => ({hidden: document.querySelector('#searchModal').hidden, tab: window.__malpopKr._parity().tab})")
        check('one-tap jump from search result → 😂 Humor tab (modal closed)', jumped['hidden'] is True and jumped['tab'] == 'humor', jumped)
        # jump via literal result too
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_timeout(250)
        pg.fill('#searchInput', '학생이에요')
        pg.wait_for_timeout(450)
        pg.locator('#searchResults [data-srch-go="literal"]').first.click()
        pg.wait_for_timeout(400)
        jumped2 = pg.evaluate("() => ({hidden: document.querySelector('#searchModal').hidden, tab: window.__malpopKr._parity().tab})")
        check('one-tap jump from search result → 🔄 Literal tab', jumped2['hidden'] is True and jumped2['tab'] == 'literal', jumped2)

        # ── 7) regression data counts ──
        pg.evaluate("() => { window.__malpopKr._ensurePatterns(function(){}); window.__malpopKr._ensureVocab(function(){}); }")
        pg.wait_for_function("() => window.__malpopKr._patternsReady() && window.__malpopKr._vocabReady()", timeout=40000)
        pg.wait_for_timeout(300)
        counts = pg.evaluate("""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, C = window.MALPOP_CATALOG;
          var dial = D.regions.reduce(function (n, r) { return n + r.items.length; }, 0);
          var P = null; try { P = window.MALPOP_KR_PATTERNS; } catch (e) {}
          return {
            dialects: dial, survival: S.items.length, slang: (C.slang || []).length, cinema: (C.cinema || []).length, kpop: (C.kpop || []).length,
            vocab: window.__malpopKr._vocab() ? window.__malpopKr._vocab().items.length : 0,
            patternsDom: window.__malpopKr._patternsReady(),
            tone: window.__malpopKr._tone().total, places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            indexed: window.__malpopKr._search().indexed
          };
        }""")
        check('regression: Dialects 1,000 intact', counts['dialects'] == 1000, counts['dialects'])
        check('regression: Survival 800 intact', counts['survival'] == 800, counts['survival'])
        check('regression: Slang 500 · Cinema 630 · K-Pop 100 intact', counts['slang'] == 500 and counts['cinema'] == 630 and counts['kpop'] == 100, (counts['slang'], counts['cinema'], counts['kpop']))
        check('regression: Vocab 2,000 intact', counts['vocab'] == 2000, counts['vocab'])
        check('regression: Tone 100 · Places 30 · K-Food 30 intact', counts['tone'] == 100 and counts['places'] == 30 and counts['kfood'] == 30, (counts['tone'], counts['places'], counts['kfood']))
        pg.click('.mode-tab[data-tab="patterns"]')
        pg.wait_for_timeout(600)
        pat_cards = pg.evaluate("() => document.querySelectorAll('#patternList .pattern-card').length")
        pat_pills = pg.evaluate("() => Array.from(document.querySelectorAll('#patternCatPills .pill')).map(b => b.textContent)")
        pat_total = pg.evaluate("() => (window.MALPOP_KR_PATTERNS && window.MALPOP_KR_PATTERNS.items) ? window.MALPOP_KR_PATTERNS.items.length : 0")
        check('regression: Patterns 3,000 (1,000 + 2,000 ext) tab opens (pills + cards render)', pat_total == 3000 and pat_cards >= 1 and len(pat_pills) >= 10, (pat_total, pat_cards, len(pat_pills)))
        # Tone tab still works (100 sets) & Tone Lab opens (5 questions)
        pg.click('.mode-tab[data-tab="tone"]')
        pg.wait_for_function("() => window.__malpopKr._tone().ready && window.__malpopKr._tone().visibleCards > 0", timeout=20000)
        pg.wait_for_timeout(300)
        tstate = pg.evaluate("() => window.__malpopKr._tone()")
        check('regression: 🎭 Tone tab renders 100 sets · slider intact', tstate['total'] == 100 and tstate['visibleCards'] > 0 and tstate['rangeCount'] > 0, (tstate['total'], tstate['visibleCards'], tstate['rangeCount']))
        pg.click('#toneLabBtn')
        pg.wait_for_function("() => { var t = window.__malpopKr._tq(); return t.ready && !t.modalHidden; }", timeout=15000)
        pg.wait_for_timeout(250)
        tq = pg.evaluate("() => window.__malpopKr._tq()")
        check('regression: 🌡️ Tone Lab Quiz opens (5 questions · 3 options)', tq['total'] == 5 and tq['optionCount'] == 3, (tq['total'], tq['optionCount']))
        pg.locator('#toneQuizModal .sheet-close').first.click()
        pg.wait_for_timeout(200)

        # ── 8) 10-language sweep on the new UI ──
        langs = pg.evaluate("() => window.__malpopKr._langs")
        key_audit = pg.evaluate("""() => {
          var I = window.__malpopKr._i18n, re = new RegExp(%s);
          var keys = Object.keys(I.en).filter(function (k) { return re.test(k); });
          var miss = [];
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function (l) {
            keys.forEach(function (k) { if (typeof I[l][k] !== 'string' || !I[l][k].trim()) miss.push(l + ':' + k); });
          });
          return { n: keys.length, missing: miss, langs: Object.keys(I) };
        }""" % json.dumps(NEW_KEY_RE))
        check('116 new i18n keys × 10 languages present & non-empty (0 missing)', key_audit['n'] == 116 and len(key_audit['missing']) == 0 and sorted(langs) == sorted(['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']), (key_audit['n'], key_audit['missing'][:5]))

        lang_fail, banned_hits, undef_hits = [], [], []
        for code in langs:
            pg.evaluate("(c) => window.__malpopKr.setLang(c)", code)
            pg.wait_for_timeout(140)
            probe = pg.evaluate("""(c) => {
              var I = window.__malpopKr._i18n[c];
              function T(sel) { var e = document.querySelector(sel); return e ? e.textContent.trim() : '__MISSING__'; }
              function D(k) { var e = document.querySelector('[data-i18n="' + k + '"]'); return e ? e.textContent.trim() : '__MISSING__'; }
              var texts = [T('#tab-business'), T('#tab-humor'), T('#tab-literal'), D('bizHeroTitle'), T('#bizMetaHint'), D('humHeroTitle'), T('#humMetaHint'),
                           D('litHeroTitle'), T('#litMetaHint'), T('#emgTitle'), D('emgPolice'), D('emgFire'), D('emgMedical'), D('emgTravel'), D('emgDirectory'), D('emgTravelAbroad'),
                           T('#wgTitle'), T('#wgDownload'), T('#wgShare'), D('wgOptPeanut'), D('wgOptPork'), D('wgOptSeafood'), D('wgOptMild'), D('wgOptVeg'), D('wgAddrLabel')];
              var exp = [I.tabBusiness, I.tabHumor, I.tabLiteral, I.bizHeroTitle, I.bizMetaHint, I.humHeroTitle, I.humMetaHint, I.litHeroTitle, I.litMetaHint, I.emgTitle, I.emgPolice, I.emgFire, I.emgMedical, I.emgTravel, I.emgDirectory, I.emgTravelAbroad, I.wgTitle, I.wgDownload, I.wgShare, I.wgOptPeanut, I.wgOptPork, I.wgOptSeafood, I.wgOptMild, I.wgOptVeg, I.wgAddrLabel];
              var panels = ['#panel-business', '#panel-humor', '#panel-literal', '#emgBar', '#wgCard'].map(function (s) { return (document.querySelector(s) || {}).innerText || ''; }).join('\\n');
              var phone = document.querySelector('#wgAddr') ? document.querySelector('#wgAddr').getAttribute('placeholder') : '';
              return {
                tabs: [T('#tab-business'), T('#tab-humor'), T('#tab-literal')],
                expTabs: [I.tabBusiness, I.tabHumor, I.tabLiteral],
                texts: texts, phone: phone, expPh: I.wgAddrPh,
                panels: panels,
                aria: (document.querySelector('#wgPreview') || {}).getAttribute ? document.querySelector('#wgPreview').getAttribute('aria-label') : '',
                emptyErr: panels.indexOf('undefined') >= 0 || panels.indexOf('[object Object]') >= 0 || texts.some(function (x, i) { return x !== exp[i]; }) || phone !== I.wgAddrPh
              };
            }""", code)
            if probe['tabs'] != probe['expTabs'] or probe['phone'] != probe['expPh'] or any(x in ('__MISSING__', '') or 'undefined' in x for x in probe['texts']) or probe['emptyErr']:
                lang_fail.append((code, probe['tabs'], probe['expTabs'], probe['phone']))
            if 'undefined' in probe['panels'] or '[object Object]' in probe['panels']:
                undef_hits.append(code)
            m = BANNED_RE.search(probe['panels'])
            if m:
                banned_hits.append((code, m.group(0)))
        check('10-language switch: new tabs / hero / emergency / wallpaper labels all localized (0 undefined)', len(lang_fail) == 0, lang_fail[:3])
        check('10-language switch: rendered new panels contain 0 "undefined" / "[object Object]"', len(undef_hits) == 0, undef_hits)
        check('10-language switch: 0 banned FREE / 무료 / gratis / 無料 / 免費 wording in the new UI', len(banned_hits) == 0, banned_hits[:3])
        # spot-check a few translations
        pg.evaluate("() => window.__malpopKr.setLang('ja')")
        pg.wait_for_timeout(200)
        ja = pg.evaluate("() => ({ biz: document.querySelector('[data-i18n=\"bizHeroTitle\"]').textContent, hum: document.querySelector('#tab-humor').textContent, emg: document.querySelector('[data-i18n=\"emgPolice\"]').textContent, wg: document.querySelector('#wgDownload').textContent })")
        check('JA spot-check: ビジネス / ユーモア / 警察 / ロック画面', 'ビジネス' in ja['biz'] and 'ユーモア' in ja['hum'] and ja['emg'] == '警察' and 'ロック画面' in ja['wg'], ja)
        pg.evaluate("() => window.__malpopKr.setLang('zh')")
        pg.wait_for_timeout(200)
        zh = pg.evaluate("() => ({ hum: document.querySelector('#tab-humor').textContent, emg: document.querySelector('[data-i18n=\"emgFire\"]').textContent, wg: document.querySelector('#wgShare').textContent })")
        check('ZH spot-check: 幽默 / 消防與救護車 / 分享', '幽默' in zh['hum'] and '消防' in zh['emg'] and '分享' in zh['wg'], zh)
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)

        # ── 9) desktop end-state checks ──
        pg.click('.mode-tab[data-tab="survival"]')
        pg.wait_for_timeout(300)
        over_d = overflow(pg)
        check('no horizontal overflow 1280 (after all tabs)', over_d['sw'] <= 1280, over_d)
        check('no broken images 1280 (after all lazy tabs)', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        ctx.close()

        # ════════════════════════════ DARK-MODE CREAM ════════════════════════════
        ctx_dark = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='dark')
        pgd = ctx_dark.new_page()
        wire(pgd, 'dark')
        boot(pgd)
        dark = pgd.evaluate("""() => ({ body: getComputedStyle(document.body).backgroundColor, html: getComputedStyle(document.documentElement).backgroundColor, scheme: getComputedStyle(document.documentElement).colorScheme, meta: document.querySelector('meta[name="color-scheme"]') ? document.querySelector('meta[name="color-scheme"]').content : null })""")
        check('dark OS preference → page stays cream (light only)', dark['body'] == 'rgb(251, 245, 234)' and dark['html'] == 'rgb(251, 245, 234)' and dark['scheme'] == 'light only', dark)
        pgd.click('.mode-tab[data-tab="survival"]')
        pgd.wait_for_timeout(350)
        dark_wg = pgd.evaluate("() => ({ emg: getComputedStyle(document.querySelector('#emgBar')).backgroundImage.slice(0, 60), wg: getComputedStyle(document.querySelector('#wgCard')).backgroundColor })")
        check('dark OS preference → emergency bar + wallpaper card stay light cream', 'gradient' in dark_wg['emg'] and dark_wg['wg'] == 'rgb(255, 255, 255)', dark_wg)
        ctx_dark.close()

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', accept_downloads=True, is_mobile=True, has_touch=True)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        check('mobile: 14 tabs + no horizontal overflow on load', pgm.locator('.mode-tab').count() == 14 and overflow(pgm)['sw'] <= 390, (pgm.locator('.mode-tab').count(), overflow(pgm)))
        # survival on mobile
        pgm.click('.mode-tab[data-tab="survival"]')
        pgm.wait_for_timeout(400)
        scroll_tabs(pgm)
        pgm.evaluate("() => window.scrollBy(0, 60)")
        pgm.wait_for_timeout(250)
        shots['m_emg'] = os.path.join(SHOTS, 'mob-emergency.png')
        pgm.screenshot(path=shots['m_emg'])
        memg = pgm.evaluate("""() => { var links = Array.from(document.querySelectorAll('#emgBar a[href^="tel:"]')); var cv = document.querySelector('#wgPreview'); var r = cv.getBoundingClientRect(); return { hrefs: links.map(a => a.getAttribute('href')), hs: links.map(a => Math.round(a.getBoundingClientRect().height)), cv: [Math.round(r.width), Math.round(r.height)], sw: document.documentElement.scrollWidth, iw: window.innerWidth }; }""")
        check('mobile: 5 tel: buttons ≥44px · wallpaper preview visible · no overflow', memg['hrefs'] == ['tel:112', 'tel:119', 'tel:1339', 'tel:1330', 'tel:114'] and all(h >= 44 for h in memg['hs']) and memg['cv'][0] > 100 and memg['cv'][1] > 200 and memg['sw'] <= memg['iw'], memg)
        with pgm.expect_download(timeout=15000) as mdl:
            pgm.click('#wgDownload')
        check('mobile: wallpaper download works', mdl.value.suggested_filename == 'malpop-korea-emergency-wallpaper.png', mdl.value.suggested_filename)
        # new tabs on mobile
        mob = {}
        for tab, key in [('business', 'biz'), ('humor', 'hum'), ('literal', 'lit')]:
            pgm.click('.mode-tab[data-tab="%s"]' % tab)
            pgm.wait_for_function("() => { var p = window.__malpopKr._parity(); return p.%s.ready && p.%s.visible > 0; }" % (key, key), timeout=20000)
            pgm.wait_for_timeout(350)
            scroll_tabs(pgm)
            pgm.evaluate("() => window.scrollBy(0, 70)")
            pgm.wait_for_timeout(250)
            shots['m_' + tab] = os.path.join(SHOTS, 'mob-%s.png' % tab)
            pgm.screenshot(path=shots['m_' + tab])
            ov = overflow(pgm)
            mob[tab] = {'ov': ov, 'imgs': broken_imgs(pgm), 'p': parity(pgm)[key]}
        check('mobile: 💼 Business renders (140 · 12 visible · 4 SAMPLE · no overflow)',
              mob['business']['p']['total'] == 140 and mob['business']['p']['visible'] == 12 and mob['business']['p']['unlocked'] == 4 and mob['business']['ov']['sw'] <= 390, mob['business']['ov'])
        check('mobile: 😂 Humor renders (300 · 12 visible · 5 SAMPLE · no overflow)',
              mob['humor']['p']['total'] == 300 and mob['humor']['p']['visible'] == 12 and mob['humor']['p']['unlocked'] == 5 and mob['humor']['ov']['sw'] <= 390, mob['humor']['ov'])
        check('mobile: 🔄 Literal renders (200 · 12 visible · 4 SAMPLE · no overflow)',
              mob['literal']['p']['total'] == 200 and mob['literal']['p']['visible'] == 12 and mob['literal']['p']['unlocked'] == 4 and mob['literal']['ov']['sw'] <= 390, mob['literal']['ov'])
        check('mobile: no broken images on any new tab', all(len(mob[t]['imgs']) == 0 for t in mob), {t: mob[t]['imgs'] for t in mob})
        # 320px narrow check
        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        ov320 = overflow(pgm)
        check('320px narrow: no horizontal overflow on Literal tab', ov320['sw'] <= 320, ov320)
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    check('0 console errors (desktop + mobile + dark)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile + dark)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile + dark)', len(failed_requests) == 0, failed_requests[:4])

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image
            def load(k):
                return Image.open(shots[k]).convert('RGB')
            imgs = [load('d_biz'), load('d_hum'), load('d_lit'), load('d_emg'), load('m_emg'), load('m_business')]
            H = 900
            scaled = []
            for im in imgs:
                scaled.append(im if im.height == H else im.resize((int(im.width * H / im.height), H)))
            gap = 14
            W = sum(i.width for i in scaled) + gap * (len(scaled) - 1)
            canvas = Image.new('RGB', (W, H), (245, 238, 224))
            x = 0
            for im in scaled:
                canvas.paste(im, (x, 0)); x += im.width + gap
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
    rep = os.path.join(OUTDIR, 'parity-upgrade-report.json')
    with open(rep, 'w', encoding='utf-8') as fh:
        json.dump({'target': url, 'passed': passed, 'total': total, 'results': [{'name': n, 'ok': o, 'detail': d} for n, o, d in results]}, fh, ensure_ascii=False, indent=1)
    print('report →', rep)
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
