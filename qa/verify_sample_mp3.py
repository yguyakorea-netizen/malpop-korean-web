#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🎧 Free-sample native Korean MP3s (146 clips · audio/sample/*.mp3) QA.

Runs on https://korean.malpop.com/ or --local (working copy):
  · 146 sample MP3 HTTP 200 (byte size matches qa/sample_mp3_manifest.json)
  · 749 pre-existing MP3s untouched (assets/audio 624 · audio/ 15 · kpop-album 100 · vocab-songs 10)
  · window.__malpopKr._sampleAudio().count == 146 · map matches the manifest (file + text, 0 missing)
  · speak 1.0x / 0.8x / 0.75x on a sample line → <audio> MP3 src + playbackRate (pitch preserved)
  · UI click per area: 🎯 Real-Life (rl-001) · 🛟 Survival (sv-cafe-01) · 🔁 Patterns free (ex1 + ex2) ·
    📚 Vocab (voc-greet-01 + example) · 🐢 slow 0.75x · 🔁 3× Loop · Repeat modal · 🔍 Search clip
  · Fallback: unmapped text → TTS chain (speechSynthesis ko-KR stub) · 404 sample clip → TTS fallback
  · Regressions: 16,000 search index · Pro locks intact · 0 console/page errors · 0 failed requests ·
    0 horizontal overflow at 1280×900 and 390×844
  · Proof screenshot (stitched) → /workspace/downloads/korean-sample-mp3-live-2026-12-30.png

Usage: python3 qa/verify_sample_mp3.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, functools, http.server, io, json, os, socketserver, sys, threading, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'sample-mp3')
MANIFEST = os.path.join(HERE, 'sample_mp3_manifest.json')
DEFAULT_OUT = '/workspace/downloads/korean-sample-mp3-live-2026-12-30.png'
VER = '20270102biz200rl600'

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

    man = json.load(open(MANIFEST, encoding='utf-8'))
    clips = man['clips']
    by_id = {c['id']: c for c in clips}
    by_text = {c['text']: c['file'] for c in clips}

    # ── repo-side: 749 legacy MP3s untouched (git-tracked) ──
    if args.local:
        import subprocess
        tracked = subprocess.run(['git', 'ls-files', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.split('\n')
        untracked = subprocess.run(['git', 'ls-files', '--others', '--exclude-standard', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.split('\n')
        all_mp3 = [t for t in tracked + untracked if t.strip()]
        legacy = [t for t in all_mp3 if not t.startswith('audio/sample/') and not t.startswith('audio/core200/')]
        on_disk_sample = [f for f in os.listdir(os.path.join(REPO, 'audio', 'sample')) if f.endswith('.mp3')]
        diff = subprocess.run(['git', 'diff', '--name-status', 'HEAD', '--', '*.mp3'], cwd=REPO, capture_output=True, text=True).stdout.strip()
        check('repo: 749 pre-existing MP3 untouched (0 modified/deleted in git diff) · +146 audio/sample/*.mp3 (core200 excluded)',
              len(legacy) == 749 and len(on_disk_sample) == 146 and diff == '', (len(legacy), len(on_disk_sample), diff[:120]))

    httpd = None
    url = args.url
    if args.local:
        httpd, url = start_local()
    base = url.rstrip('/') + '/'
    print('target:', url, flush=True)

    console_errors, page_errors, failed_requests = [], [], []
    sample_resp = {}   # url path -> status
    shots = {}

    # ── 1) all 146 sample MP3 → HTTP 200 + size matches manifest ──
    bad_http = []
    for c in clips:
        u = base + c['file']
        try:
            r = urllib.request.urlopen(u, timeout=15)
            body = r.read()
            if r.status != 200 or len(body) != c['bytes']:
                bad_http.append((c['file'], r.status, len(body), c['bytes']))
        except Exception as e:  # noqa: BLE001
            bad_http.append((c['file'], str(e)[:40]))
    check('146 sample MP3 → HTTP 200 · byte size = manifest', len(bad_http) == 0, bad_http[:4])

    # legacy spot checks (existing 749 preserved & served)
    legacy_urls = ['assets/audio/cinema-1.mp3', 'assets/audio/slang-heol.mp3', 'assets/audio/kpop-01.mp3',
                   'assets/audio/kpop-song-01.mp3', 'audio/set1-seoul.mp3', 'audio/kpop-album/kpop-05-subway.mp3',
                   'audio/vocab-songs/vocab-01.mp3']
    legacy_bad = []
    for lu in legacy_urls:
        try:
            r = urllib.request.urlopen(base + lu, timeout=15)
            n = len(r.read())
            if r.status != 200 or n < 1000:
                legacy_bad.append((lu, r.status, n))
        except Exception as e:  # noqa: BLE001
            legacy_bad.append((lu, str(e)[:40]))
    check('legacy MP3 spot check (assets/audio · audio/ · kpop-album · vocab-songs) → HTTP 200', len(legacy_bad) == 0, legacy_bad)

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])

        def wire(pg, tag=''):
            pg.on('console', lambda m: console_errors.append(tag + ': ' + m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: page_errors.append(tag + ': ' + str(e)))
            pg.on('requestfailed', lambda r: failed_requests.append(tag + ': ' + r.url))

        def overflow(pg):
            return pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")

        def boot(pg):
            pg.goto(url if not args.local else base + '?qa=' + str(int(time.time())), wait_until='load')
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
            pg.wait_for_timeout(300)
            pg.evaluate(TTS_STUB_JS)

        def audio_log(pg):
            return pg.evaluate("() => window.__audioLog.slice()")

        def clear_audio(pg):
            pg.evaluate("() => { window.__audioLog.length = 0; window.__tts.length = 0; }")

        def wait_src(pg, needle, timeout=12000):
            try:
                pg.wait_for_function("(n) => window.__audioLog.some(a => a.src.indexOf(n) >= 0)", arg=needle, timeout=timeout)
            except Exception:
                pass
            return [a for a in audio_log(pg) if needle in a['src']]

        # ════════════════════════ DESKTOP 1280×900 ════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        ctx.add_init_script(AUDIO_HOOK_JS)
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)
        pg.on('response', lambda r: sample_resp.__setitem__(r.url, r.status) if '/audio/sample/' in r.url else None)

        r = pg.request.get(url)
        raw = r.text()
        check('index.html HTTP 200 · app.js?v=%s cache-bust · no bare app.js' % VER,
              r.status == 200 and ('src="app.js?v=%s"' % VER) in raw and 'src="app.js"' not in raw, r.status)

        info = pg.evaluate("""() => {
          const s = window.__malpopKr._sampleAudio();
          return { count: s.count, base: s.base, keys: Object.keys(s.map), vals: Object.values(s.map),
                   script: (document.querySelector('script[src*="app.js"]') || {}).getAttribute ? document.querySelector('script[src*="app.js"]').getAttribute('src') : '' };
        }""")
        check('bridge: _sampleAudio().count == 146 · base audio/sample/ · app.js?v=' + VER,
              info['count'] == 146 and info['base'] == 'audio/sample/' and info['script'] == 'app.js?v=' + VER, (info['count'], info['base'], info['script']))
        check('map ↔ manifest: same 146 texts and files (0 missing, 0 extra)',
              set(info['keys']) == set(by_text.keys()) and set(info['vals']) == set(os.path.basename(f) for f in by_text.values()),
              (len(info['keys']), len(by_text)))
        resolv = pg.evaluate("""(texts) => texts.filter(t => !window.__malpopKr._sampleClipFor(t)).length""", list(by_text.keys()))
        check('_sampleClipFor(text) resolves all 146 texts', resolv == 0, resolv)
        # whitespace-tolerant lookup
        ws_ok = pg.evaluate("""() => window.__malpopKr._sampleClipFor('  안녕하세요,  이 근처 원룸을 보고 싶어요. ')""")
        check('_sampleClipFor tolerates extra whitespace (key normalize)', ws_ok == 'audio/sample/rl-001.mp3', ws_ok)

        # ── speak via bridge: MP3 at 1.0x / 0.8x / 0.75x (await completion) ──
        for rate, expect_rate in ((1.0, 1), (0.8, 0.8), (0.75, 0.75)):
            clear_audio(pg)
            res = pg.evaluate("""(rate) => new Promise(res => window.__malpopKr.speak({ text: '안녕하세요, 이 근처 원룸을 보고 싶어요.', rate: rate, lang: 'ko-KR', clip: null }, res))""", rate)
            log = audio_log(pg)
            hit = [a for a in log if a['src'].endswith('audio/sample/rl-001.mp3')]
            tts = pg.evaluate("() => window.__tts.length")
            check('bridge speak %.2gx → <audio> rl-001.mp3 · playbackRate %s · done · 0 TTS' % (rate, expect_rate),
                  res == 'done' and len(hit) == 1 and abs(hit[0]['rate'] - expect_rate) < 0.001 and hit[0]['tag'] == 'AUDIO' and tts == 0,
                  (res, hit[:1], tts))

        # ── fallback: unmapped Korean text → TTS chain (ko-KR) ──
        clear_audio(pg)
        res = pg.evaluate("""() => new Promise(res => window.__malpopKr.speak({ text: '이 문장은 샘플 오디오에 없습니다.', rate: 1, lang: 'ko-KR', clip: null }, res))""")
        log = audio_log(pg)
        tts = pg.evaluate("() => window.__tts.slice()")
        check('fallback: unmapped text → 0 <audio>, speechSynthesis ko-KR TTS used (engine chain kept)',
              res == 'done' and len(log) == 0 and len(tts) == 1 and tts[0]['lang'] == 'ko-KR' and tts[0]['text'].startswith('이 문장은'),
              (res, len(log), tts))

        # ── fallback: a mapped clip that fails to load (route abort) → TTS ──
        pg.route('**/audio/sample/rl-002.mp3', lambda route: route.abort())
        cerr_mark = len(console_errors)
        clear_audio(pg)
        res = pg.evaluate("""() => new Promise(res => window.__malpopKr.speak({ text: '이 방은 언제부터 들어갈 수 있어요?', rate: 1, lang: 'ko-KR', clip: null }, res))""")
        tts = pg.evaluate("() => window.__tts.slice()")
        log = audio_log(pg)
        pg.unroute('**/audio/sample/rl-002.mp3')
        failed_requests[:] = [f for f in failed_requests if 'rl-002.mp3' not in f]
        # the deliberately aborted request logs one ERR_FAILED console line — drop just that one
        console_errors[cerr_mark:] = [e for e in console_errors[cerr_mark:] if 'ERR_FAILED' not in e and 'rl-002.mp3' not in e]
        check('fallback: broken/missing sample clip (rl-002 aborted) → TTS chain speaks the same text, result done',
              res == 'done' and len(log) == 1 and len(tts) == 1 and tts[0]['text'] == '이 방은 언제부터 들어갈 수 있어요?', (res, len(log), tts))

        # ════════════════════════ UI: 🎯 Real-Life ════════════════════════
        pg.click('#tab-reallife')
        pg.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
        pg.wait_for_timeout(350)
        rl_cards = pg.evaluate("""() => ({
          total: window.__malpopKr._reallife().total,
          visible: window.__malpopKr._reallife().visible,
          unlocked: window.__malpopKr._reallife().unlocked,
          locked: window.__malpopKr._reallife().locked,
          samples: window.__malpopKr._reallife().samples,
          firstKo: document.querySelector('#rlList .rl-card .parity-ko').textContent.trim()
        })""")
        check('UI 🎯 Real-Life: 570 lines · first page sample cards unlocked · Pro locks intact',
              rl_cards['total'] == 570 and rl_cards['unlocked'] >= 5 and rl_cards['locked'] >= 1 and rl_cards['samples'] >= 5, rl_cards)

        clear_audio(pg)
        pg.click('#rlList .rl-card:not(.is-locked) .act-primary')
        hit = wait_src(pg, 'audio/sample/rl-001.mp3')
        check('UI 🎯 Real-Life first SAMPLE card ▶ → <audio> audio/sample/rl-001.mp3 · playbackRate 1',
              len(hit) == 1 and hit[0]['rate'] == 1, hit[:1])
        pg.wait_for_timeout(300)
        shots['d_rl'] = os.path.join(SHOTS, 'desk-reallife-playing.png')
        pg.screenshot(path=shots['d_rl'])

        clear_audio(pg)
        pg.click('#rlList .rl-card:not(.is-locked) .act-soft')
        hit = wait_src(pg, 'audio/sample/rl-001.mp3')
        check('UI 🎯 Real-Life 🐢 0.8x button → same MP3 · playbackRate 0.8', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.8) < 0.001, hit[-1:])

        # loop button (🔁 3×) should also run on the MP3 (3 plays of the same file)
        pg.wait_for_timeout(4200)
        clear_audio(pg)
        pg.click('#rlList .rl-card:not(.is-locked) .parity-loop')
        pg.wait_for_timeout(6500)
        hit = [a for a in audio_log(pg) if a['src'].endswith('audio/sample/rl-001.mp3')]
        pg.evaluate("() => { const b = document.querySelector('#rlList .rl-card .parity-loop'); if (b && b.classList.contains('is-playing')) b.click(); }")
        check('UI 🎯 Real-Life 🔁 3× Loop → 2+ plays of rl-001.mp3 via <audio>', len(hit) >= 2, len(hit))

        # ════════════════════════ UI: 🛟 Survival ════════════════════════
        pg.click('#tab-survival')
        pg.wait_for_timeout(400)
        clear_audio(pg)
        pg.click('#survivalList .surv-card:not(.is-locked) .speak-big')
        hit = wait_src(pg, 'audio/sample/sv-cafe-01.mp3')
        check('UI 🛟 Survival first free card 🔊 → audio/sample/sv-cafe-01.mp3', len(hit) == 1 and hit[0]['rate'] == 1, hit[:1])
        pg.wait_for_timeout(200)
        clear_audio(pg)
        pg.click('#survivalList .surv-card:not(.is-locked) .act-soft')
        hit = wait_src(pg, 'audio/sample/sv-cafe-01.mp3')
        check('UI 🛟 Survival 🐢 0.75x → same MP3 · playbackRate 0.75', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.75) < 0.001, hit[-1:])

        # Repeat modal on survival card (🔁 Repeat) → clip resolved → MP3
        pg.wait_for_timeout(2500)
        pg.evaluate("() => localStorage.removeItem('malpop_kr_repeat_day_v1')")
        pg.click('#survivalList .surv-card:not(.is-locked) .act-ink')
        pg.wait_for_function("() => !document.querySelector('#repeatModal').hidden", timeout=8000)
        pg.wait_for_timeout(200)
        clear_audio(pg)
        has_play = pg.locator('#repStage [data-rep-play]').count()
        if has_play:
            pg.click('#repStage [data-rep-play]')
            hit = wait_src(pg, 'audio/sample/sv-cafe-01.mp3')
        else:
            hit = []
        check('Repeat modal (Survival cafe-01): audioOk → ▶ plays sv-cafe-01.mp3 via <audio>', has_play == 1 and len(hit) == 1, (has_play, hit[:1]))
        pg.evaluate("() => window.__malpopKr.closeModal('repeatModal')")
        pg.wait_for_timeout(200)

        # ════════════════════════ UI: 🔁 Patterns ════════════════════════
        pg.click('#tab-patterns')
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=60000)
        pg.wait_for_timeout(500)
        clear_audio(pg)
        pg.click('#patternList .pattern-card:not(.is-locked) .ex-play')
        hit = wait_src(pg, 'audio/sample/pat-greet-01-ex1.mp3')
        check('UI 🔁 Patterns free pattern #1 example 1 ▶ → audio/sample/pat-greet-01-ex1.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(300)
        clear_audio(pg)
        pg.click('#patternList .pattern-card:not(.is-locked) .ex-item:nth-child(2) .ex-play')
        hit = wait_src(pg, 'audio/sample/pat-greet-01-ex2.mp3')
        check('UI 🔁 Patterns free pattern #1 example 2 ▶ → audio/sample/pat-greet-01-ex2.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(2500)
        clear_audio(pg)
        pg.click('#patternList .pattern-card:not(.is-locked) .ex-slow')
        hit = wait_src(pg, 'audio/sample/pat-greet-01-ex1.mp3')
        check('UI 🔁 Patterns 🐢 0.75x → pat-greet-01-ex1.mp3 · playbackRate 0.75', len(hit) >= 1 and abs(hit[-1]['rate'] - 0.75) < 0.001, hit[-1:])

        # ════════════════════════ UI: 📚 Vocab ════════════════════════
        pg.click('#vocabBanner')
        pg.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=60000)
        pg.wait_for_timeout(500)
        clear_audio(pg)
        pg.click('#vocabList .vocab-card:not(.is-locked) .vc-tts-btn')
        hit = wait_src(pg, 'audio/sample/voc-greet-01.mp3')
        check('UI 📚 Vocab first free card 🔊 (안녕) → audio/sample/voc-greet-01.mp3', len(hit) == 1, hit[:1])
        pg.wait_for_timeout(200)
        pg.evaluate("() => { document.querySelector('#vocabList .vocab-card:not(.is-locked)').scrollIntoView({block: 'center'}); }")
        pg.wait_for_timeout(250)
        shots['d_vocab'] = os.path.join(SHOTS, 'desk-vocab-playing.png')
        pg.screenshot(path=shots['d_vocab'])
        clear_audio(pg)
        pg.click('#vocabList .vocab-card:not(.is-locked) .vc-ex .ex-play')
        hit = wait_src(pg, 'audio/sample/voc-greet-01-ex.mp3')
        check('UI 📚 Vocab free card example ▶ (안녕! 오늘 날씨 좋다.) → audio/sample/voc-greet-01-ex.mp3', len(hit) == 1, hit[:1])
        voc_locks = pg.evaluate("() => document.querySelectorAll('#vocabList .vocab-card.is-locked').length")
        check('UI 📚 Vocab Pro locks intact (locked cards on first page)', voc_locks >= 1, voc_locks)

        # ════════════════════════ 🔍 Search ════════════════════════
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(150)
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 16000; }", timeout=120000)
        smeta = pg.inner_text('#searchMeta')
        sres = pg.evaluate("() => window.__malpopKr._searchQuery('보증금')")
        hit_rl = [x for x in sres['list'] if x['id'] == 'rl-003']
        sres2 = pg.evaluate("() => window.__malpopKr._searchQuery('안녕')")
        hit_vc = [x for x in sres2['list'] if x['id'] == 'voc-greet-01']
        check('🔍 Search index 16,000 · meta intact · 0 stale counts',
              pg.evaluate("() => window.__malpopKr._search().indexed") == 16000 and '16,000 items' in smeta, (smeta, pg.evaluate("() => window.__malpopKr._search().indexed")))
        check('🔍 Search hits carry sample clip: rl-003 → audio/sample/rl-003.mp3 · voc-greet-01 → voc-greet-01.mp3',
              bool(hit_rl) and hit_rl[0]['clip'] == 'audio/sample/rl-003.mp3' and bool(hit_vc) and hit_vc[0]['clip'] == 'audio/sample/voc-greet-01.mp3',
              (hit_rl[:1], hit_vc[:1]))
        pg.fill('#searchInput', '보증금은 얼마나')
        pg.wait_for_timeout(500)
        srows = pg.evaluate("""() => Array.from(document.querySelectorAll('#searchResults .srch-play')).slice(0, 5).map(b => ({clip: b.getAttribute('data-clip'), speak: b.getAttribute('data-speak')}))""")
        clear_audio(pg)
        pg.click('#searchResults .srch-play[data-clip$="rl-003.mp3"]')
        hit = wait_src(pg, 'audio/sample/rl-003.mp3')
        check('🔍 Search result 🔊 click (rl-003 row) → audio/sample/rl-003.mp3', len(hit) == 1, (srows[:2], hit[:1]))
        pg.wait_for_timeout(250)
        shots['d_search'] = os.path.join(SHOTS, 'desk-search.png')
        pg.screenshot(path=shots['d_search'])
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.wait_for_timeout(200)

        # ── leave the Vocab panel → back to the mode tabs ──
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(300)

        # ── 🎧 Hands-Free on Real-Life: first ko step uses the sample MP3 ──
        pg.evaluate("() => { try { localStorage.removeItem('malpop_kr_hf_day_v1'); } catch (e) {} }")
        pg.click('#tab-reallife')
        pg.wait_for_timeout(300)
        clear_audio(pg)
        pg.evaluate("async () => { window.__malpopKr._hfOpen(); }")
        pg.wait_for_timeout(700)
        try:
            pg.evaluate("async () => { window.__malpopKr._hfPlay(); }")
        except Exception:
            pass
        hit = wait_src(pg, 'audio/sample/rl-001.mp3', timeout=8000)
        hf = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free Role: Real-Life first ko step → audio/sample/rl-001.mp3 (MP3-first, meaning step still TTS)',
              len(hit) >= 1 and hf['total'] == 570, (len(hit), hf['total'], hf['steps']))
        try:
            pg.evaluate("() => window.__malpopKr._hfClose()")
        except Exception:
            pass
        pg.wait_for_timeout(300)

        # ── desktop layout / errors ──
        ov = overflow(pg)
        check('desktop 1280: no horizontal overflow', ov['sw'] <= 1280, ov)
        pg.evaluate("() => window.scrollTo(0, 0)")
        pg.wait_for_timeout(250)
        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])
        ctx.close()

        # ════════════════════════ MOBILE 390×844 ════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='en-US')
        ctx_m.add_init_script(AUDIO_HOOK_JS)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        ovm = overflow(pgm)
        mcnt = pgm.evaluate("() => ({ count: window.__malpopKr._sampleAudio().count, sw: document.documentElement.scrollWidth, iw: innerWidth, badge: document.querySelector('#searchBtn') ? document.querySelector('#searchBtn').innerText.trim() : '' })")
        check('mobile 390: no horizontal overflow · sample map 146', ovm['sw'] <= 390 and mcnt['count'] == 146, (ovm, mcnt['count']))
        pgm.click('#tab-reallife')
        pgm.wait_for_function("() => window.__malpopKr._reallife().ready", timeout=30000)
        pgm.wait_for_timeout(400)
        clear_audio(pgm)
        pgm.locator('#rlList .rl-card:not(.is-locked) .act-primary').first.tap()
        hit = wait_src(pgm, 'audio/sample/rl-001.mp3')
        check('mobile 390: 🎯 Real-Life first SAMPLE card tap → rl-001.mp3', len(hit) == 1, hit[:1])
        pgm.locator('#rlList .rl-card').first.scroll_into_view_if_needed()
        pgm.wait_for_timeout(300)
        shots['m_rl'] = os.path.join(SHOTS, 'mob-reallife-playing.png')
        pgm.screenshot(path=shots['m_rl'])
        ovm2 = overflow(pgm)
        check('mobile 390: no horizontal overflow after Real-Life open', ovm2['sw'] <= 390, ovm2)
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    # report console / page errors / failed requests (route-abort for rl-002 was filtered above)
    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])
    # every sample request the page actually made answered 200
    bad_resp = {u: s for u, s in sample_resp.items() if s not in (200, 206)}
    check('all audio/sample/* requests made by the page → HTTP 200/206 (range ok)', len(sample_resp) >= 6 and len(bad_resp) == 0, (len(sample_resp), bad_resp))

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image, ImageDraw, ImageFont

            def load(k):
                return Image.open(shots[k]).convert('RGB')

            d_top = load('d_top').resize((768, 540))
            d_rl = load('d_rl').resize((768, 540))
            d_vocab = load('d_vocab').resize((768, 540))
            d_search = load('d_search').resize((768, 540))
            m_rl = load('m_rl')
            m_rl = m_rl.resize((int(m_rl.width * 540 / m_rl.height), 540)) if abs(m_rl.width / m_rl.height - 390 / 844) > 0.02 else m_rl.resize((250, 541))
            W = 768 + 30 + 250 + 132
            col1 = [d_top, d_rl, d_vocab, d_search]
            H = 540 * len(col1) + 70
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                f19 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 18)
                f13 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 13)
            except Exception:
                f19 = ImageFont.load_default()
                f13 = ImageFont.load_default()
            dr.text((16, 7), 'MalPop Korean — Free-sample native Korean MP3 · 146 clips in audio/sample/ (ko-kr-assistant-3 · 24 kHz mono 48 kbps · −16 LUFS)', fill=(31, 42, 68), font=f19)
            dr.text((16, 34), 'Desktop 1280: Real-Life SAMPLE rl-001.mp3 (1.0x / 0.8x) · Vocab voc-greet-01.mp3 + example · Search hit rl-003.mp3   |   RIGHT: mobile 390×844 — card tap → rl-001.mp3', fill=(95, 100, 110), font=f13)
            labels = ['1) Real-Life Korean 570 — 30 SAMPLE now native MP3 (rl-001.mp3 playing · 1.0x / 0.8x playbackRate)',
                      '2) Real-Life first SAMPLE card → <audio> audio/sample/rl-001.mp3 (is-playing state)',
                      '3) Vocab 5,000 — first word of all 25 topics + example now MP3 (voc-greet-01.mp3)',
                      '4) Global Search — 16,000 items intact · 보증금 hit carries clip rl-003.mp3']
            for i, im in enumerate(col1):
                yy = 66 + i * 540
                canvas.paste(im, (16, yy))
                dr.rectangle((16, yy, 16 + 768, yy + 24), fill=(31, 42, 68))
                dr.text((22, yy + 4), labels[i], fill=(255, 244, 232), font=f13)
            canvas.paste(m_rl, (768 + 30, 66))
            dr.rectangle((768 + 30, 66, 768 + 30 + 250, 66 + 24), fill=(31, 42, 68))
            dr.text((768 + 36, 70), '390×844 · card tap → rl-001.mp3', fill=(255, 244, 232), font=f13)
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, 'sample-mp3-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
