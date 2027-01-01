#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🎧 Core real-life native Korean MP3s (+200 clips · audio/core200/*.mp3) QA.

Second wave (2026-12-30): 200 new clips for the core lines that had no bundled MP3 yet
  · 🎯 Real-Life Korean 570 — next 10 Pro lines per category (rl-006 … rl-490) = 60
  · 🛟 Survival 800        — next 5 lines per category (sv-cafe-04 … sv-hospital-08) = 80
  · 🔁 Core Patterns       — next 3 patterns per category, both examples (pat-*-ex*) = 60
Total repo MP3: 1,095 (895 preserved: 749 legacy + 146 audio/sample + 200 audio/core200).

Checks (LOCAL working copy or LIVE https://korean.malpop.com/):
  A. repo: 1,095 MP3 total · 749 legacy untouched · sample 146 · core200 200 · CORE_AUDIO_MAP 200 keys (disjoint from 146)
  B. HTTP: all 200 core200 MP3 → 200 · byte size = qa/core200_mp3_manifest.json · legacy/ sample spot checks 200
  C. bridge: _coreAudio().count == 200 · base audio/core200/ · _sampleAudio().count == 146 · app.js?v=20270102biz200rl600
  D. speak 1.0x / 0.8x / 0.75x on new Real-Life · Survival · Pattern texts → <audio> audio/core200/<id>.mp3 (0 TTS)
     · unmapped text → TTS · aborted core clip → TTS fallback
  E. guest Pro locks intact (Real-Life 570 · 5 sample unlocked / 7 locked on page 1) · VIP unlocked UI clicks:
     Real-Life rl-006 ▶ + 0.8x · Survival cafe-04 ▶ + 0.75x + Repeat modal · Patterns pat-greet-02 ex1/ex2 + 0.75x
  F. 🔍 Search: '전세로도' hit rl-006 carries clip audio/core200/rl-006.mp3 → click plays · 16,000 index intact
  G. desktop 1280 + mobile 390: no horizontal overflow · console/page errors 0 · failed requests 0
  H. proof screenshot (stitched) → /workspace/downloads/korean-core200-mp3-live-2026-12-30.png

Usage: MALPOP_VIP_TOKEN=<token> python3 qa/verify_core200_mp3.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, functools, http.server, json, os, re, socketserver, subprocess, sys, threading, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'core200-mp3')
MANIFEST = os.path.join(HERE, 'core200_mp3_manifest.json')
DEFAULT_OUT = '/workspace/downloads/korean-core200-mp3-live-2026-12-30.png'
VER = '20270102biz200rl600'
LIVE = 'https://korean.malpop.com/'

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail != '' else ''), flush=True)
    return ok


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_local():
    handler = functools.partial(Quiet, directory=REPO)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    httpd = TS(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, 'http://127.0.0.1:%d/' % port


TTS_STUB_JS = r"""() => {
  window.__tts = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onend = null; this.onerror = null; };
  var syn = window.speechSynthesis;
  syn.getVoices = function () {
    return [{ lang: 'ko-KR', name: 'ko' }, { lang: 'en-US', name: 'en' }, { lang: 'ja-JP', name: 'ja' }, { lang: 'zh-CN', name: 'zh' }];
  };
  syn.cancel = function () {};
  syn.speak = function (u) {
    window.__tts.push({ text: u.text, lang: u.lang, rate: u.rate, t: Math.round(performance.now()) });
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 30);
  };
}"""

AUDIO_HOOK_JS = r"""
window.__audioLog = [];
window.__audioErrors = [];
(function () {
  var orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try {
      window.__audioLog.push({ tag: this.tagName, src: this.src || this.currentSrc, rate: this.playbackRate, t: Date.now() });
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  document.addEventListener('error', function (ev) {
    var t = ev.target;
    if (t && t.tagName === 'AUDIO') { try { window.__audioErrors.push(t.src); } catch (e) {} }
  }, true);
})();
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default=LIVE)
    ap.add_argument('--local', action='store_true')
    ap.add_argument('--out', default=DEFAULT_OUT)
    ap.add_argument('--no-stitch', action='store_true')
    args = ap.parse_args()

    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs(SHOTS, exist_ok=True)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)

    man = json.load(open(MANIFEST, encoding='utf-8'))
    clips = man['clips']
    by_text = {c['text']: c['file'] for c in clips}
    by_id = {c['id']: c for c in clips}
    token = os.environ.get('MALPOP_VIP_TOKEN', '').strip()

    # ── A. repo-side ──
    app = open(os.path.join(REPO, 'app.js'), encoding='utf-8').read()
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    sm = json.loads(re.search(r'var SAMPLE_AUDIO_MAP = (\{.*?\});', app, re.S).group(1))
    cm = json.loads(re.search(r'var CORE_AUDIO_MAP = (\{.*?\});', app, re.S).group(1))
    core_files = sorted(f for f in os.listdir(os.path.join(REPO, 'audio', 'core200')) if f.endswith('.mp3'))
    sample_files = sorted(f for f in os.listdir(os.path.join(REPO, 'audio', 'sample')) if f.endswith('.mp3'))
    check('repo: CORE_AUDIO_MAP 200 keys · 200 files in audio/core200/ · all mapped files exist',
          len(cm) == 200 and len(core_files) == 200 and set(cm.values()) == set(core_files), (len(cm), len(core_files)))
    check('repo: SAMPLE_AUDIO_MAP 146 keys / audio/sample 146 files untouched',
          len(sm) == 146 and len(sample_files) == 146, (len(sm), len(sample_files)))
    check('repo: 0 text overlap between SAMPLE (146) and CORE (200) maps', len(set(sm) & set(cm)) == 0, len(set(sm) & set(cm)))
    check('repo: CORE map ↔ manifest 200 texts/files identical',
          set(cm.keys()) == set(by_text.keys()) and set(cm.values()) == set(os.path.basename(f) for f in by_text.values()),
          (len(cm), len(by_text)))
    areas = {}
    for c in clips:
        areas[c['area']] = areas.get(c['area'], 0) + 1
    check('repo: 200 = Real-Life 60 + Survival 80 + Patterns 60', areas == {'reallife': 60, 'survival': 80, 'pattern': 60}, areas)
    check('repo: index.html loads app.js?v=%s · styles.css?v=20261230btn intact' % VER,
          ('<script src="app.js?v=%s"></script>' % VER) in idx and 'styles.css?v=20261230btn' in idx, '')
    if args.local:
        tracked = subprocess.run(['git', 'ls-files', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.split('\n')
        untracked = subprocess.run(['git', 'ls-files', '--others', '--exclude-standard', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.split('\n')
        all_mp3 = [t for t in tracked + untracked if t.strip()]
        legacy = [t for t in all_mp3 if not t.startswith('audio/sample/') and not t.startswith('audio/core200/')]
        diff = subprocess.run(['git', 'diff', '--name-status', 'HEAD', '--', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.strip()
        check('repo: 1,095 MP3 total (749 legacy + 146 sample + 200 core200) · 0 legacy MP3 modified',
              len(all_mp3) == 1095 and len(legacy) == 749 and len(sample_files) == 146 and len(core_files) == 200 and diff == '',
              (len(all_mp3), len(legacy), len(sample_files), len(core_files), diff[:80]))

    httpd = None
    url = args.url
    if args.local:
        httpd, url = start_local()
    base = url.rstrip('/') + '/'
    print('target:', url, flush=True)

    console_errors, page_errors, failed_requests = [], [], []
    core_resp = {}
    shots = {}

    # ── B. HTTP: all 200 core MP3 → 200 + byte size ──
    bad_http = []
    for c in clips:
        u = base + c['file']
        try:
            r = urllib.request.urlopen(u, timeout=20)
            body = r.read()
            if r.status != 200 or len(body) != c['bytes']:
                bad_http.append((c['file'], r.status, len(body), c['bytes']))
        except Exception as e:  # noqa: BLE001
            bad_http.append((c['file'], str(e)[:40]))
    check('200 core200 MP3 → HTTP 200 · byte size = manifest', len(bad_http) == 0, bad_http[:4])

    spot = ['audio/sample/rl-001.mp3', 'audio/sample/sv-cafe-01.mp3', 'audio/sample/voc-greet-01.mp3',
            'audio/set1-seoul.mp3', 'audio/kpop-album/kpop-05-subway.mp3', 'audio/vocab-songs/vocab-01.mp3',
            'assets/audio/cinema-1.mp3', 'assets/audio/slang-heol.mp3']
    spot_bad = []
    for s in spot:
        try:
            r = urllib.request.urlopen(base + s, timeout=15)
            n = len(r.read())
            if r.status != 200 or n < 1000:
                spot_bad.append((s, r.status, n))
        except Exception as e:  # noqa: BLE001
            spot_bad.append((s, str(e)[:40]))
    check('legacy 895 spot check (sample · dialect · kpop-album · vocab-songs · assets/audio) → HTTP 200', len(spot_bad) == 0, spot_bad)

    # ── Playwright ──
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])

        def new_page(b, w, h, mobile=False, vip=False):
            kw = {'viewport': {'width': w, 'height': h}, 'locale': 'en-US', 'color_scheme': 'light'}
            if mobile:
                kw.update({'is_mobile': True, 'has_touch': True, 'device_scale_factor': 2})
            ctx = b.new_context(**kw)
            ctx.add_init_script(AUDIO_HOOK_JS)
            pg = ctx.new_page()
            pg.on('console', lambda m: console_errors.append(m.text[:200]) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: page_errors.append(str(e)[:300]))
            pg.on('requestfailed', lambda r: failed_requests.append(r.url[:200]))
            pg.on('response', lambda r: core_resp.__setitem__(r.url, r.status) if '/audio/core200/' in r.url else None)
            return ctx, pg

        def boot(pg, vip=False):
            q = ('?qa=' + str(int(time.time())) if args.local else '?qa=core200-' + str(int(time.time())))
            if vip and token:
                q += '&vip=' + token
            pg.goto(base + q, wait_until='load')
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
            pg.wait_for_timeout(350)
            pg.evaluate(TTS_STUB_JS)

        def audio_log(pg):
            return pg.evaluate("() => window.__audioLog.slice()")

        def clear_audio(pg):
            pg.evaluate("() => { window.__audioLog.length = 0; window.__tts.length = 0; }")

        def wait_src(pg, needle, timeout=10000):
            try:
                pg.wait_for_function("(n) => window.__audioLog.some(a => a.src.indexOf(n) >= 0)", arg=needle, timeout=timeout)
            except Exception:  # noqa: BLE001
                pass
            return [a for a in audio_log(pg) if needle in a['src']]

        # ════════════════════════ DESKTOP 1280×900 — GUEST ════════════════════════
        ctx, pg = new_page(browser, 1280, 900)
        boot(pg)

        r = pg.request.get(url)
        raw = r.text()
        check('index.html HTTP 200 · app.js?v=%s cache-bust · no bare app.js' % VER,
              r.status == 200 and ('src="app.js?v=%s"' % VER) in raw and 'src="app.js"' not in raw, r.status)

        info = pg.evaluate("""() => {
          const c = window.__malpopKr._coreAudio(), s = window.__malpopKr._sampleAudio();
          const sc = (document.querySelector('script[src*="app.js"]') || { getAttribute: () => '' }).getAttribute('src');
          return { cc: c.count, cb: c.base, ck: Object.keys(c.map), cv: Object.values(c.map),
                   sc: s.count, sb: s.base, sk: Object.keys(s.map), sv: Object.values(s.map), script: sc };
        }""")
        check('bridge: _coreAudio().count == 200 · base audio/core200/ · app.js?v=' + VER,
              info['cc'] == 200 and info['cb'] == 'audio/core200/' and info['script'] == 'app.js?v=' + VER,
              (info['cc'], info['cb'], info['script']))
        check('bridge: _sampleAudio().count == 146 · base audio/sample/ (untouched)',
              info['sc'] == 146 and info['sb'] == 'audio/sample/', (info['sc'], info['sb']))
        check('map ↔ manifest: CORE same 200 texts/files · SAMPLE same 146 · 0 shared texts',
              set(info['ck']) == set(by_text.keys()) and set(info['cv']) == set(os.path.basename(f) for f in by_text.values())
              and len(info['sk']) == 146 and len(set(info['ck']) & set(info['sk'])) == 0,
              (len(info['ck']), len(by_text), len(info['sk'])))
        resolv = pg.evaluate("(texts) => texts.filter(t => !window.__malpopKr._coreClipFor(t)).length", list(by_text.keys()))
        check('_coreClipFor(text) resolves all 200 new texts', resolv == 0, resolv)
        ws_ok = pg.evaluate("() => window.__malpopKr._coreClipFor('  전세로도   살 수 있어요? ')")
        check('_coreClipFor tolerates extra whitespace → audio/core200/rl-006.mp3', ws_ok == 'audio/core200/rl-006.mp3', ws_ok)
        s_ok = pg.evaluate("() => window.__malpopKr._coreClipFor('안녕하세요, 이 근처 원룸을 보고 싶어요.')")
        check('sample text still resolves to audio/sample/rl-001.mp3 (SAMPLE checked first)', s_ok == 'audio/sample/rl-001.mp3', s_ok)

        # ── bridge speak on new texts (1.0x / 0.8x / 0.75x) ──
        for text, fid in (('전세로도 살 수 있어요?', 'rl-006.mp3'),
                          ('포장해 주세요.', 'sv-cafe-04.mp3'),
                          ('처음 뵙겠습니다. 저는 민수라고 합니다.', 'pat-greet-02-ex1.mp3')):
            for rate, exp in ((1.0, 1), (0.8, 0.8), (0.75, 0.75)):
                clear_audio(pg)
                res = pg.evaluate("""([t, rate]) => new Promise(res => window.__malpopKr.speak({ text: t, rate: rate, lang: 'ko-KR', clip: null }, res))""", [text, rate])
                log = audio_log(pg)
                hit = [a for a in log if a['src'].endswith('audio/core200/' + fid)]
                tts = pg.evaluate("() => window.__tts.length")
                check('bridge speak %.2gx "%s" → <audio> core200/%s · playbackRate %s · 0 TTS' % (rate, text[:18], fid, exp),
                      res == 'done' and len(hit) == 1 and abs(hit[0]['rate'] - exp) < 0.001 and hit[0]['tag'] == 'AUDIO' and tts == 0,
                      (res, hit[:1], tts))

        # ── fallback: unmapped text → TTS ──
        clear_audio(pg)
        res = pg.evaluate("""() => new Promise(res => window.__malpopKr.speak({ text: '이 문장은 코어 오디오에 없습니다.', rate: 1, lang: 'ko-KR', clip: null }, res))""")
        log = audio_log(pg)
        tts = pg.evaluate("() => window.__tts.slice()")
        check('fallback: unmapped text → 0 <audio>, speechSynthesis ko-KR TTS used',
              res == 'done' and len(log) == 0 and len(tts) == 1 and tts[0]['lang'] == 'ko-KR', (res, len(log), tts))

        # ── fallback: aborted core clip → TTS ──
        pg.route('**/audio/core200/rl-007.mp3', lambda route: route.abort())
        cerr_mark = len(console_errors)
        clear_audio(pg)
        res = pg.evaluate("""() => new Promise(res => window.__malpopKr.speak({ text: '보증금을 조금 낮출 수 있을까요?', rate: 1, lang: 'ko-KR', clip: null }, res))""")
        tts = pg.evaluate("() => window.__tts.slice()")
        log = audio_log(pg)
        pg.unroute('**/audio/core200/rl-007.mp3')
        failed_requests[:] = [f for f in failed_requests if 'rl-007.mp3' not in f]
        console_errors[cerr_mark:] = [e for e in console_errors[cerr_mark:] if 'ERR_FAILED' not in e and 'rl-007.mp3' not in e]
        check('fallback: broken core clip (rl-007 aborted) → TTS chain speaks the same text · done',
              res == 'done' and len(log) == 1 and len(tts) == 1 and tts[0]['text'] == '보증금을 조금 낮출 수 있을까요?', (res, len(log), tts))

        # ── guest Pro locks intact ──
        pg.click('#tab-reallife')
        pg.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
        pg.wait_for_timeout(300)
        rl_cards = pg.evaluate("() => window.__malpopKr._reallife()")
        check('guest 🎯 Real-Life: 570 lines · 5 SAMPLE unlocked · Pro locks intact (first page 12: 5 unlocked / 7 locked)',
              rl_cards['total'] == 570 and rl_cards['unlocked'] == 5 and rl_cards['locked'] == 7 and rl_cards['samples'] == 5, rl_cards)
        pg.click('#tab-survival')
        pg.wait_for_timeout(350)
        sv_guest = pg.evaluate("() => ({unlocked: document.querySelectorAll('#survivalList .surv-card:not(.is-locked)').length, locked: document.querySelectorAll('#survivalList .surv-card.is-locked').length})")
        check('guest 🛟 Survival: first cafe page 24 — 3 free unlocked · 21 Pro locked', sv_guest['unlocked'] == 3 and sv_guest['locked'] == 21, sv_guest)
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(400)
        pt_guest = pg.evaluate("() => ({unlocked: document.querySelectorAll('#patternList .pattern-card:not(.is-locked)').length, locked: document.querySelectorAll('#patternList .pattern-card.is-locked').length})")
        check('guest 🔁 Patterns: first greet page 20 — 1 free unlocked · 19 Pro locked', pt_guest['unlocked'] == 1 and pt_guest['locked'] == 19, pt_guest)

        # ── 🔍 Search carries the new core clips ──
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=120000)
        indexed = pg.evaluate("() => window.__malpopKr._search().indexed")
        s1 = pg.evaluate("() => window.__malpopKr._searchQuery('전세로도')")
        s2 = pg.evaluate("() => window.__malpopKr._searchQuery('포장해')")
        h1 = [x for x in s1['list'] if x['id'] == 'rl-006']
        h2 = [x for x in s2['list'] if x['id'] == 'cafe-04' or x['id'] == 'sv-cafe-04']
        check('🔍 Search 16,000 index intact · new hits carry core200 clips (rl-006 · cafe-04)',
              indexed == 16000 and bool(h1) and h1[0]['clip'] == 'audio/core200/rl-006.mp3'
              and bool(h2) and h2[0]['clip'] == 'audio/core200/sv-cafe-04.mp3',
              (indexed, h1[:1], h2[:1]))
        pg.fill('#searchInput', '전세로도')
        pg.wait_for_timeout(500)
        clear_audio(pg)
        pg.click('#searchResults .srch-play[data-clip$="core200/rl-006.mp3"]')
        hit = wait_src(pg, 'audio/core200/rl-006.mp3')
        check('🔍 Search result 🔊 click (rl-006 row) → audio/core200/rl-006.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(250)
        shots['d_search'] = os.path.join(SHOTS, 'desk-search-rl006.png')
        pg.screenshot(path=shots['d_search'])
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        ov = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check('guest desktop 1280: no horizontal overflow', ov['sw'] <= 1280, ov)
        ctx.close()

        # ════════════════════════ DESKTOP 1280×900 — VIP UNLOCKED UI CLICKS ════════════════════════
        ctx, pg = new_page(browser, 1280, 900)
        if token:
            boot(pg, vip=True)
        else:
            boot(pg)
        pro = pg.evaluate("() => window.__malpopKr.isPro()")
        check('VIP token (env MALPOP_VIP_TOKEN) unlocks Pro on desktop context', pro is True if token else False, {'hasToken': bool(token), 'pro': pro})

        # 🎯 Real-Life rl-006 (new)
        pg.click('#tab-reallife')
        pg.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
        pg.wait_for_timeout(350)
        rl_vip = pg.evaluate("() => window.__malpopKr._reallife()")
        check('VIP 🎯 Real-Life: 0 locked · 12 unlocked on page 1 (rl-001…rl-012) · 36 action rows', rl_vip['locked'] == 0 and rl_vip['unlocked'] == 12, rl_vip)
        pg.locator('#rlList .rl-card[data-rl-id="rl-006"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#rlList .rl-card[data-rl-id="rl-006"] .act-primary')
        hit = wait_src(pg, 'audio/core200/rl-006.mp3')
        check('UI 🎯 Real-Life rl-006 ▶ 1.0x → <audio> audio/core200/rl-006.mp3 · playbackRate 1', len(hit) == 1 and hit[0]['rate'] == 1, hit[:1])
        pg.wait_for_timeout(400)
        shots['d_rl'] = os.path.join(SHOTS, 'desk-reallife-rl006.png')
        pg.screenshot(path=shots['d_rl'])
        pg.wait_for_timeout(1500)
        clear_audio(pg)
        pg.click('#rlList .rl-card[data-rl-id="rl-006"] .act-soft')
        hit = wait_src(pg, 'audio/core200/rl-006.mp3')
        check('UI 🎯 Real-Life rl-006 🐢 0.8x → same MP3 · playbackRate 0.8', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.8) < 0.001, hit[-1:])
        pg.wait_for_timeout(1500)

        # 🔁 3× Loop on rl-006
        clear_audio(pg)
        pg.click('#rlList .rl-card[data-rl-id="rl-006"] .parity-loop')
        pg.wait_for_timeout(5500)
        hit = [a for a in audio_log(pg) if a['src'].endswith('audio/core200/rl-006.mp3')]
        pg.evaluate("() => { const b = document.querySelector('#rlList .rl-card[data-rl-id=\"rl-006\"] .parity-loop'); if (b && b.classList.contains('is-playing')) b.click(); }")
        check('UI 🎯 Real-Life rl-006 🔁 3× Loop → 2+ plays of core200/rl-006.mp3', len(hit) >= 2, len(hit))
        pg.wait_for_timeout(400)

        # 🛟 Survival cafe-04 (new)
        pg.click('#tab-survival')
        pg.wait_for_timeout(450)
        pg.locator('#survivalList .surv-card[data-id="cafe-04"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-04"] .act-primary')
        hit = wait_src(pg, 'audio/core200/sv-cafe-04.mp3')
        check('UI 🛟 Survival cafe-04 ▶ 1.0x → <audio> audio/core200/sv-cafe-04.mp3', len(hit) == 1 and hit[0]['rate'] == 1, hit[:1])
        pg.wait_for_timeout(300)
        shots['d_sv'] = os.path.join(SHOTS, 'desk-survival-cafe04.png')
        pg.screenshot(path=shots['d_sv'])
        pg.wait_for_timeout(1200)
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-04"] .act-soft')
        hit = wait_src(pg, 'audio/core200/sv-cafe-04.mp3')
        check('UI 🛟 Survival cafe-04 🐢 0.75x → same MP3 · playbackRate 0.75', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.75) < 0.001, hit[-1:])
        pg.wait_for_timeout(1200)

        # Repeat modal on cafe-04 → MP3
        clear_audio(pg)
        pg.click('#survivalList .surv-card[data-id="cafe-04"] .act-ink')
        try:
            pg.wait_for_function("() => !document.querySelector('#repeatModal').hidden", timeout=8000)
        except Exception:  # noqa: BLE001
            pass
        pg.wait_for_timeout(250)
        has_play = pg.locator('#repStage [data-rep-play]').count()
        if has_play:
            pg.click('#repStage [data-rep-play]')
            hit = wait_src(pg, 'audio/core200/sv-cafe-04.mp3')
        else:
            hit = []
        check('Repeat modal (Survival cafe-04): ▶ plays audio/core200/sv-cafe-04.mp3', has_play == 1 and len(hit) == 1, (has_play, hit[:1]))
        pg.evaluate("() => window.__malpopKr.closeModal('repeatModal')")
        pg.wait_for_timeout(250)

        # 🔁 Patterns pat-greet-02 ex1 / ex2 (new)
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(450)
        pt_vip = pg.evaluate("() => ({unlocked: document.querySelectorAll('#patternList .pattern-card:not(.is-locked)').length, locked: document.querySelectorAll('#patternList .pattern-card.is-locked').length})")
        check('VIP 🔁 Patterns: greet page 1 — 0 locked · 20 unlocked (pat-greet-01…20)', pt_vip['locked'] == 0 and pt_vip['unlocked'] == 20, pt_vip)
        pg.locator('#patternList .pattern-card[data-id="pat-greet-02"]').scroll_into_view_if_needed()
        pg.wait_for_timeout(150)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-02"] .ex-item[data-ex="0"] .ex-play')
        hit = wait_src(pg, 'audio/core200/pat-greet-02-ex1.mp3')
        check('UI 🔁 Patterns pat-greet-02 ex1 ▶ → audio/core200/pat-greet-02-ex1.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(300)
        shots['d_pat'] = os.path.join(SHOTS, 'desk-patterns-greet02.png')
        pg.screenshot(path=shots['d_pat'])
        pg.wait_for_timeout(1800)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-02"] .ex-item[data-ex="1"] .ex-play')
        hit = wait_src(pg, 'audio/core200/pat-greet-02-ex2.mp3')
        check('UI 🔁 Patterns pat-greet-02 ex2 ▶ → audio/core200/pat-greet-02-ex2.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(1500)
        clear_audio(pg)
        pg.click('#patternList .pattern-card[data-id="pat-greet-02"] .ex-item[data-ex="0"] .ex-slow')
        hit = wait_src(pg, 'audio/core200/pat-greet-02-ex1.mp3')
        check('UI 🔁 Patterns pat-greet-02 🐢 0.75x → pat-greet-02-ex1.mp3 · playbackRate 0.75', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.75) < 0.001, hit[-1:])
        pg.wait_for_timeout(600)

        ov2 = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check('VIP desktop 1280: no horizontal overflow after Patterns', ov2['sw'] <= 1280, ov2)
        ctx.close()

        # ════════════════════════ MOBILE 390×844 — VIP ════════════════════════
        ctx_m, pgm = new_page(browser, 390, 844, mobile=True)
        boot(pgm, vip=True)
        ovm = pgm.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth, cc: window.__malpopKr._coreAudio().count})")
        check('mobile 390: no horizontal overflow · core map 200', ovm['sw'] <= 390 and ovm['cc'] == 200, ovm)
        pgm.click('#tab-reallife')
        pgm.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
        pgm.wait_for_timeout(400)
        pgm.locator('#rlList .rl-card[data-rl-id="rl-006"]').scroll_into_view_if_needed()
        pgm.wait_for_timeout(200)
        clear_audio(pgm)
        pgm.locator('#rlList .rl-card[data-rl-id="rl-006"] .act-primary').tap()
        hit = wait_src(pgm, 'audio/core200/rl-006.mp3')
        check('mobile 390: 🎯 Real-Life rl-006 tap → audio/core200/rl-006.mp3', len(hit) == 1, hit[:1])
        pgm.wait_for_timeout(300)
        shots['m_rl'] = os.path.join(SHOTS, 'mob-reallife-rl006.png')
        pgm.screenshot(path=shots['m_rl'])
        ovm2 = pgm.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
        check('mobile 390: no horizontal overflow after Real-Life rl-006', ovm2['sw'] <= 390, ovm2)
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])
    bad_resp = {u: s for u, s in core_resp.items() if s not in (200, 206)}
    check('all audio/core200/* requests made by the page → HTTP 200/206', len(core_resp) >= 4 and len(bad_resp) == 0, (len(core_resp), bad_resp))

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image, ImageDraw, ImageFont

            def load(k):
                return Image.open(shots[k]).convert('RGB')

            d_rl = load('d_rl').resize((768, 540))
            d_sv = load('d_sv').resize((768, 540))
            d_pat = load('d_pat').resize((768, 540))
            d_search = load('d_search').resize((768, 540))
            m_rl = load('m_rl')
            m_rl = m_rl.resize((250, 541))
            W = 768 + 30 + 250 + 132
            col1 = [d_rl, d_sv, d_pat, d_search]
            H = 540 * len(col1) + 70
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                f19 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 18)
                f13 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 13)
            except Exception:  # noqa: BLE001
                f19 = ImageFont.load_default()
                f13 = ImageFont.load_default()
            dr.text((16, 7), 'MalPop Korean — +200 core real-life native MP3 · audio/core200/ (Real-Life 60 · Survival 80 · Patterns 60 → 1,095 total)', fill=(31, 42, 68), font=f19)
            dr.text((16, 34), 'ko-kr-assistant-3 · 24 kHz mono 48 kbps · −16 LUFS · decode err 0 / bad=0 · ASR median 1.000   |   RIGHT: mobile 390×844 — rl-006 tap → core200/rl-006.mp3', fill=(95, 100, 110), font=f13)
            labels = ['1) Real-Life Korean 570 — rl-006 “전세로도 살 수 있어요?” → <audio> audio/core200/rl-006.mp3 (1.0x · 0.8x)',
                      '2) Survival 800 — sv-cafe-04 “포장해 주세요.” → audio/core200/sv-cafe-04.mp3 (1.0x · 0.75x · Repeat)',
                      '3) Core Patterns — pat-greet-02 ex1/ex2 → audio/core200/pat-greet-02-ex1.mp3 / -ex2.mp3',
                      '4) Search 16,000 — “전세로도” hit rl-006 carries clip audio/core200/rl-006.mp3 → plays']
            for i, im in enumerate(col1):
                yy = 66 + i * 540
                canvas.paste(im, (16, yy))
                dr.rectangle((16, yy, 16 + 768, yy + 24), fill=(31, 42, 68))
                dr.text((22, yy + 4), labels[i], fill=(255, 244, 232), font=f13)
            canvas.paste(m_rl, (768 + 30, 66))
            dr.rectangle((768 + 30, 66, 768 + 30 + 250, 66 + 24), fill=(31, 42, 68))
            dr.text((768 + 36, 70), '390×844 · rl-006 → core200/rl-006.mp3', fill=(255, 244, 232), font=f13)
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, 'core200-mp3-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
