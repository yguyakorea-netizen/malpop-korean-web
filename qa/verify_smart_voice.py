#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean (korean.malpop.com) — Smart voice QA (Playwright local + --live).

Checks the smart ko-KR voice picker + once-per-session no-voice notice (no MP3 changes):
  A. quality mix      — eSpeak / plain / Google / Microsoft Natural (ko-KR) → picks the Natural voice
  B. robot vs quality — eSpeak ko-KR vs Google ko-KR → Google picked
  C. exact beats alt  — Google ko vs Google ko-KR → ko-KR wins
  D. empty voices []  — one toast (toastNoVoice) per session, no alert, result 'unavailable', 2nd call quiet
  E. wrong language   — only en-US voices → one toast per session, silent fallback (voice = null)
  F. voiceschanged    — voices arrive later → next speak picks the smart voice
  G. normal load      — no console/page errors, 16,000 intact, MP3 clip button click safe (895 sample MP3 untouched)
  --live : same A/D/E against https://korean.malpop.com/ + app.js ??voiceQuality proof + screenshot
"""
import argparse, functools, http.server, json, os, re, socketserver, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SITE = 'korean'
LIVE = 'https://korean.malpop.com/'
TARGET = 'ko-KR'
ALT = 'ko'
HERO_TOTAL = '16,000'
TOAST_EN = "🔇 No matching voice on this device yet — read it aloud for now. You can add voices in your device's text-to-speech settings."
LIVE_SHOT = '/workspace/downloads/malpop-smart-voice-korean-live-2026-12-30.png'
TEST_TEXT = '테스트 문장입니다'

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:300]) if detail != '' else ''))
    return ok


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = TS(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def load_playwright():
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright
    return sync_playwright


FAKE_TTS = r'''
(() => {
  if (window.__FAKE_TTS_INSTALLED) return;
  window.__FAKE_TTS_INSTALLED = true;
  window.__ttsLog = [];
  window.__toastLog = [];
  if (!window.__FAKE_TTS_CFG) window.__FAKE_TTS_CFG = { voices: [] };
  function FakeUtterance(text) { this.text = text; this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; }
  const fake = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: function () { return (window.__FAKE_TTS_CFG.voices || []).slice(); },
    speak: function (u) {
      window.__ttsLog.push({ text: String(u.text), lang: u.lang, voice: u.voice ? u.voice.name : null, voiceLang: u.voice ? u.voice.lang : null });
      setTimeout(function () { try { if (typeof u.onend === 'function') u.onend({}); } catch (e) {} }, 20);
    },
    cancel: function () {}, pause: function () {}, resume: function () {},
    addEventListener: function () {}, removeEventListener: function () {}
  };
  window.__setVoices = function (vs) {
    window.__FAKE_TTS_CFG.voices = vs;
    try { if (typeof fake.onvoiceschanged === 'function') fake.onvoiceschanged({}); } catch (e) {}
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: function () { return fake; } });
  window.SpeechSynthesisUtterance = FakeUtterance;
  window.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('toast');
    if (!el) return;
    var last = null;
    function snap() {
      if (el.classList.contains('show')) {
        var t = el.textContent || '';
        if (t !== last) { last = t; window.__toastLog.push(t); }
      } else { last = null; }
    }
    new MutationObserver(snap).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
  });
})();
'''


def ctx_with_fake(b, voices, viewport=(390, 844)):
    ctx = b.new_context(viewport={'width': viewport[0], 'height': viewport[1]})
    ctx.add_init_script("window.__FAKE_TTS_CFG = " + json.dumps({'voices': voices}) + ";")
    ctx.add_init_script(FAKE_TTS)
    pg = ctx.new_page()
    cerr, perr = [], []
    pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: perr.append(str(e)))
    return ctx, pg, cerr, perr


SPEAK_JS = """(text) => new Promise(function (resolve) {
  window.__malpopKr.speak({ text: text, rate: 1, lang: 'ko-KR', clip: null }, function (result) { resolve(result || 'none'); });
})"""


def speak(pg, text=TEST_TEXT):
    return pg.evaluate(SPEAK_JS, text)


def voices_mix():
    return [
        {'name': 'eSpeak NG 1.51 Korean', 'lang': 'ko-KR', 'localService': True, 'default': True},
        {'name': 'Microsoft Heami - Korean', 'lang': 'ko-KR', 'localService': True},
        {'name': 'Google 한국의', 'lang': 'ko-KR', 'localService': False},
        {'name': 'Microsoft SunHi Online (Natural) - Korean (Korea)', 'lang': 'ko-KR', 'localService': False},
        {'name': 'Samantha', 'lang': 'en-US', 'localService': True},
    ]


def run(live=False, report_name='report-smart-voice.txt'):
    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs('/workspace/downloads', exist_ok=True)
    sync_playwright = load_playwright()
    srv = None
    if live:
        base = LIVE + '?v=20270102biz200rl600'
    else:
        srv, port = start_server()
        base = 'http://127.0.0.1:%d/index.html' % port
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()

            # ── A. quality mix → Natural Online ko-KR wins ──
            ctx, pg, cerr, perr = ctx_with_fake(b, voices_mix())
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg)
            log = pg.evaluate('() => window.__ttsLog')
            exp = 'Microsoft SunHi Online (Natural) - Korean (Korea)'
            check('A1 quality mix → picks Natural Online ko-KR', bool(log) and log[-1]['voice'] == exp, log[-1] if log else None)
            check('A2 speak result done · utterance lang ko-KR', res == 'done' and bool(log) and log[-1]['lang'] == 'ko-KR', (res, log[-1]['lang'] if log else None))
            check('A3 no toast when a voice exists', pg.evaluate('() => window.__toastLog.length') == 0, pg.evaluate('() => window.__toastLog'))
            check('A4 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── B. eSpeak exact vs Google ko → Google ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'eSpeak NG 1.51 Korean', 'lang': 'ko-KR', 'localService': True, 'default': True},
                {'name': 'Google 한국의', 'lang': 'ko', 'localService': False},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            speak(pg)
            log = pg.evaluate('() => window.__ttsLog')
            check('B1 eSpeak vs Google ko → Google picked', bool(log) and log[-1]['voice'] == 'Google 한국의', log[-1] if log else None)
            check('B2 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── C. exact ko-KR beats plain ko (both Google) ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'Google 한국의', 'lang': 'ko', 'localService': False},
                {'name': 'Google ko-KR', 'lang': 'ko-KR', 'localService': False},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            speak(pg)
            log = pg.evaluate('() => window.__ttsLog')
            check('C1 exact ko-KR beats plain ko', bool(log) and log[-1]['voice'] == 'Google ko-KR', log[-1] if log else None)
            ctx.close()

            # ── D. empty voices [] → one toast per session, no alert, quiet fallback ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [])
            dialogs = []
            pg.on('dialog', lambda d: (dialogs.append(d.message), d.dismiss()))
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg)
            tlogs = pg.evaluate('() => window.__toastLog')
            check('D1 empty voices → toastNoVoice toast once', tlogs == [TOAST_EN], tlogs)
            check('D2 speak returns unavailable without error', res == 'unavailable', res)
            check('D3 no alert() dialog', not dialogs, dialogs)
            pg.wait_for_timeout(2800)
            speak(pg)
            tlogs2 = pg.evaluate('() => window.__toastLog')
            check('D4 2nd speak → no repeat toast (session once)', tlogs2 == [TOAST_EN], tlogs2)
            check('D5 console/page errors 0', not cerr and not perr, (cerr[:2], perr[:2]))
            ctx.close()

            # ── E. wrong language only (en-US) → toast once, silent fallback (voice null) ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [
                {'name': 'Google US English', 'lang': 'en-US', 'localService': False},
                {'name': 'Samantha', 'lang': 'en-US', 'localService': True},
            ])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            res = speak(pg)
            tlogs = pg.evaluate('() => window.__toastLog')
            log = pg.evaluate('() => window.__ttsLog')
            check('E1 only en-US voices → toastNoVoice toast once', tlogs == [TOAST_EN], tlogs)
            check('E2 wrong language → no mismatched voice attached', bool(log) and log[-1]['voice'] is None, log[-1] if log else None)
            pg.wait_for_timeout(2800)
            speak(pg)
            check('E3 2nd speak → still only 1 toast', pg.evaluate('() => window.__toastLog') == [TOAST_EN], pg.evaluate('() => window.__toastLog'))
            ctx.close()

            # ── F. voices arrive after load → next speak picks smart voice ──
            ctx, pg, cerr, perr = ctx_with_fake(b, [])
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(900)
            speak(pg)
            check('F1 before voices load: no web utterance (no engine → quiet unavailable)', pg.evaluate('() => window.__ttsLog.length') == 0, pg.evaluate('() => window.__ttsLog.length'))
            pg.evaluate("(vs) => window.__setVoices(vs)", [
                {'name': 'eSpeak NG 1.51 Korean', 'lang': 'ko-KR', 'localService': True},
                {'name': 'Google 한국의', 'lang': 'ko-KR', 'localService': False},
            ])
            pg.wait_for_timeout(150)
            speak(pg)
            log = pg.evaluate('() => window.__ttsLog')
            check('F2 after voices arrive → smart voice picked', bool(log) and log[-1]['voice'] == 'Google 한국의', log[-1] if log else None)
            ctx.close()

            # ── G. normal load — no errors, 16,000 intact, click a data-speak (MP3 clip) is safe ──
            ctx = b.new_context(viewport={'width': 390, 'height': 844})
            pg = ctx.new_page()
            cerr, perr = [], []
            pg.on('console', lambda m: cerr.append(m.text) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: perr.append(str(e)))
            pg.goto(base, wait_until='load'); pg.wait_for_timeout(1200)
            desc = pg.evaluate("() => ((document.querySelector('meta[property=\"og:description\"]') || {}).content || '') + ' ' + ((document.querySelector('meta[name=\"twitter:description\"]') || {}).content || '')")
            check('G1 16,000 og/twitter description intact', HERO_TOTAL in desc, desc[:90])
            pg.evaluate("() => { const els = Array.from(document.querySelectorAll('[data-speak]')); const el = els.find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); if (el) { el.scrollIntoView({ block: 'center' }); el.click(); } }")
            pg.wait_for_timeout(500)
            check('G2 normal load → console errors 0', not cerr, cerr[:3])
            check('G3 normal load → page errors 0', not perr, perr[:3])
            n_mp3 = len([f for f in os.listdir(os.path.join(ROOT, 'audio', 'sample')) if f.endswith('.mp3')])
            check('G4 sample MP3 files untouched (146)', n_mp3 == 146, n_mp3)
            if live:
                pg.screenshot(path=LIVE_SHOT, full_page=False)
                check('G5 live evidence screenshot saved', os.path.exists(LIVE_SHOT), LIVE_SHOT)
            ctx.close()

            if live:
                c2 = b.new_context()
                p2 = c2.new_page()
                p2.goto(LIVE + 'app.js?v=20270102biz200rl600', wait_until='load')
                txt = p2.evaluate('() => document.body.innerText')
                check('L1 live app.js has smart voice picker', 'voiceQuality' in txt and 'pickVoice' in txt, len(txt))
                c2.close()

            b.close()
    finally:
        if srv:
            srv.shutdown()

    ok = sum(1 for _, o, _ in results if o)
    tot = len(results)
    head = 'MalPop %s · smart voice %s QA — %d/%d PASS · %s' % (SITE, 'LIVE' if live else 'LOCAL', ok, tot, time.strftime('%Y-%m-%d %H:%M:%S'))
    lines = [head, ''] + [('PASS ' if o else 'FAIL ') + n + ((' — ' + str(dt)[:300]) if dt != '' else '') for n, o, dt in results]
    open(os.path.join(OUTDIR, report_name), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n' + head)
    return ok == tot, ok, tot


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true')
    ap.add_argument('--report', default=None)
    a = ap.parse_args()
    good, ok, n = run(live=a.live, report_name=a.report or ('report-smart-voice-live.txt' if a.live else 'report-smart-voice.txt'))
    sys.exit(0 if good else 1)
