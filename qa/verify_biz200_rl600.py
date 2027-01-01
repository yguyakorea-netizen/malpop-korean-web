#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MalPop Korean — 💼 Business Korean 200 (+60) · 🎯 Real-Life Korean 600 (+30) · ☁️ B2 16,523 QA (2027-01-02)

Checks (repo + browser):
  A. data : data-business-200.js = 200 (5 × 40 · 20 SAMPLE / 180 PRO · kb-141…kb-200 = 60 new PRO) ·
            data-real-life-600.js = 600 (6 × 100 · 30 SAMPLE / 570 PRO · rl-571…rl-600 = 30 new PRO) ·
            empty fields 0 · duplicates 0 (within + vs old packs + new-vs-new) · old data files gone
  B. app  : B2_AUDIO_MAP 16,523 keys (old 16,433 preserved + 90 new) · audio/b2_map.json 16,523 ·
            10-language tab labels Business (200) / Real-Life (600) · hints 180 / 570 more · loader filenames ·
            index.html app.js?v=20270102biz200rl600 · 16,090 search meta · no old 140/570 labels
  C. ui   : guest → Business total 200 (5 pills × 40) · 20 unlocked / 180 locked · Real-Life total 600
            (6 pills × 100) · 30 unlocked / 570 locked · Pro → kb-141 & kb-200 & rl-571 & rl-600 play their B2 MP3s ·
            Global Search index = 16,090 · desktop 1280 & mobile 390 overflow 0 · console errors 0

Usage: python3 qa/verify_biz200_rl600.py --local      (serves the repo directory)
       python3 qa/verify_biz200_rl600.py              (live https://korean.malpop.com/)
"""
import argparse
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VER = 'app.js?v=20270102biz200rl600'
LIVE = 'https://korean.malpop.com/'
B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/korean/audio/b2/'
CLIPS = ['kb-141', 'kb-150', 'kb-152', 'kb-153', 'kb-164', 'kb-165', 'kb-176', 'kb-177', 'kb-188', 'kb-189', 'kb-200',
         'rl-571', 'rl-575', 'rl-576', 'rl-580', 'rl-581', 'rl-585', 'rl-586', 'rl-590', 'rl-591', 'rl-595', 'rl-596', 'rl-600']
results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:200]) if detail != '' else ''), flush=True)
    return ok


def read(p):
    return open(p, encoding='utf-8').read()


def check_repo():
    biz_p = os.path.join(ROOT, 'data-business-200.js')
    rl_p = os.path.join(ROOT, 'data-real-life-600.js')
    check('data-business-200.js exists (old data-business-140.js gone)', os.path.exists(biz_p) and not os.path.exists(os.path.join(ROOT, 'data-business-140.js')))
    check('data-real-life-600.js exists (old data-real-life-570.js gone)', os.path.exists(rl_p) and not os.path.exists(os.path.join(ROOT, 'data-real-life-570.js')))
    bz = json.loads(re.search(r'window\.MALPOP_KR_BUSINESS\s*=\s*(\{.*\});\s*$', read(biz_p), re.S).group(1))
    rl = json.loads(re.search(r'window\.MALPOP_KR_REALLIFE\s*=\s*(\{.*\});\s*$', read(rl_p), re.S).group(1))
    bi, ri = bz['items'], rl['items']
    check('Business count 200 · categories 5 × 40', len(bi) == 200 and bz['count'] == 200 and bz['categories'] == {'email': 40, 'meeting': 40, 'schedule': 40, 'negotiation': 40, 'titles': 40}, len(bi))
    check('Real-Life count 600 · categories 6 × 100', len(ri) == 600 and rl['count'] == 600 and rl['categories'] == {'home': 100, 'bank': 100, 'order': 100, 'call': 100, 'repair': 100, 'neighbor': 100}, len(ri))
    bn, rn = bi[140:], ri[570:]
    check('Business new kb-141…kb-200 = 60 · all PRO · 12 per category', [x['id'] for x in bn] == ['kb-%03d' % i for i in range(141, 201)] and all(x['tier'] == 'pro' for x in bn) and all(sum(1 for x in bn if x['cat'] == c) == 12 for c in ('email', 'meeting', 'schedule', 'negotiation', 'titles')))
    check('Real-Life new rl-571…rl-600 = 30 · all PRO · 5 per category', [x['id'] for x in rn] == ['rl-%03d' % i for i in range(571, 601)] and all(x['tier'] == 'pro' for x in rn) and all(sum(1 for x in rn if x['cat'] == c) == 5 for c in ('home', 'bank', 'order', 'call', 'repair', 'neighbor')))
    check('SAMPLE rule kept: Business 20 · Real-Life 30', sum(1 for x in bi if x['tier'] == 'sample') == 20 and sum(1 for x in ri if x['tier'] == 'sample') == 30 and all(x['tier'] == 'sample' for x in bi[:4]) and bi[4]['tier'] == 'pro' and ri[503]['tier'] == 'pro')
    def norm(s):
        return re.sub(r'[\s\W_]+', '', str(s).lower())
    check('empty fields 0 (new 90)', all(str(x.get(k, '')).strip() for x in bn + rn for k in ('id', 'cat', 'ko', 'rom', 'en', 'tip')))
    check('duplicates 0 (within new / vs old packs)', len({norm(x['ko']) for x in bn + rn}) == 90 and not ({norm(x['ko']) for x in bn + rn} & {norm(x['ko']) for x in bi[:140] + ri[:570]}))
    check('all 90 new ko keys present in audio/b2_map.json', all(x['ko'] in json.load(open(os.path.join(ROOT, 'audio', 'b2_map.json'), encoding='utf-8'))['map'] for x in bn + rn))

    app = read(os.path.join(ROOT, 'app.js'))
    m = re.search(r'  var B2_AUDIO_MAP = \{\n(.*?)\n  \};', app, re.S)
    b2 = json.loads('{' + m.group(1) + '\n  }')
    check('B2_AUDIO_MAP = 16,523 keys', len(b2) == 16523, len(b2))
    check('B2_AUDIO_MAP has kb-141…kb-200 (60) + rl-571…rl-600 (30)', all(b2[c['key']] == c['file_id'] + '.mp3' for c in json.load(open('/workspace/work-korean-biz200-rl600/clips.json', encoding='utf-8'))['clips']))
    check('B2_AUDIO_MAP preserved old anchors', b2.get('남은 거 포장해 주세요.') == 'sv-cafe-09.mp3' and b2.get('국이 식었어요.') == 'voc-food-196-ex.mp3')
    bm = json.load(open(os.path.join(ROOT, 'audio', 'b2_map.json'), encoding='utf-8'))
    check('audio/b2_map.json count 16523 · waves 18 · business 60 · reallife 30 · built 2027-01-02', bm['count'] == 16523 and len(bm['map']) == 16523 and len(bm['waves']) == 18 and len(bm['business']) == 60 and len(bm['reallife']) == 30 and bm['built'] == '2027-01-02')
    check('audio/b2_map.json layers kept (survival 1,631 · patterns 4,802 · vocab 500)', len(bm['survival']) == 1631 and len(bm['patterns']) == 4802 and len(bm['vocab']) == 500 and len(bm['vocab_examples']) == 500)
    check('app.js loads data-business-200.js / data-real-life-600.js', "sc.src = 'data-business-200.js';" in app and "sc.src = 'data-real-life-600.js';" in app)
    tabs = re.findall(r'"tabBusiness":"([^"]*)"', app)
    rlt = re.findall(r'"tabRealLife":\s*"([^"]*)"', app)
    check('10-language tabBusiness = (200) · tabRealLife = (600)', len(tabs) == 10 and all('200' in x for x in tabs) and len(rlt) >= 10 and all('600' in x for x in rlt), (tabs[:2], rlt[:2]))
    check('10-language Business hint 180 more · Pro 180 · lock 179', len(re.findall(r'"bizMetaHint":"[^"]*180', app)) == 10 and len(re.findall(r'"bizProNoteT":"[^"]*180', app)) == 10 and len(re.findall(r'"bizLockAria":"[^"]*179', app)) == 10)
    check('10-language Real-Life hint 570 more · Pro 570 · lock 569', len(re.findall(r'"rlMetaHint":\s*"[^"]*570', app)) == 10 and len(re.findall(r'"rlProNoteT":\s*"[^"]*570', app)) == 10 and len(re.findall(r'"rlLockAria":\s*"[^"]*569', app)) == 10)
    idx = read(os.path.join(ROOT, 'index.html'))
    check('index.html app.js?v=20270102biz200rl600 + 16,090 meta', idx.count(VER) == 1 and '16,090-item instant search' in idx and '🎯 Real-Life 600 · 16,090-item search' in idx and '· 16,090 items ·' in idx)
    check('index.html static Business 200 / Real-Life 600 labels', '💼 Business (200)' in idx and '🎯 Real-Life (600)' in idx and 'BUSINESS KOREAN · 200 LINES' in idx and 'REAL-LIFE KOREAN · 600 EVERYDAY LINES' in idx and '180 more with Pro' in idx and '570 more with Pro' in idx)
    stale = [s for s in ('Business (140)', 'Business Korean 140', 'Real-Life (570)', 'Real-Life Korean 570', 'Real-Life 570', '16,000-item', 'data-business-140.js', 'data-real-life-570.js') if s in idx]
    check('index.html old 140 / 570 / 16,000 labels 0', not stale, stale)
    mf = json.load(open(os.path.join(ROOT, 'manifest.json'), encoding='utf-8'))['description']
    check('manifest description: 200 business packs · 600 real-life lines · 16,090-item search', '200 business packs' in mf and '600 real-life lines' in mf and '30 sample / 570 Pro' in mf and '16,090-item search' in mf)
    return True


def load_pw():
    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = libdir + (':' + cur if cur else '')
            break
    from playwright.sync_api import sync_playwright
    return sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root):
    h = functools.partial(Quiet, directory=root)

    class TS(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    srv = TS(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


HOOK = """
  window.__lastAudio = null;
  (function(){ var o = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function(){ window.__lastAudio = this; return o.apply(this, arguments); }; })();
"""


def click_tab(pg, tab):
    sel = '#tab-' + tab
    if not pg.locator(sel).is_visible():
        pg.click('#hxMoreBtn')
        pg.wait_for_timeout(350)
    pg.click(sel)
    pg.wait_for_timeout(200)


def wait_audio(pg, ms=12000):
    t0 = time.time(); info = None
    while time.time() - t0 < ms / 1000:
        info = pg.evaluate("() => { const a = window.__lastAudio; if (!a) return null; return {src:a.src, t:a.currentTime, paused:a.paused, dur:a.duration, rate:a.playbackRate, err:a.error?a.error.code:null}; }")
        if info and info['t'] > 0.04:
            break
        pg.wait_for_timeout(200)
    return info


def check_browser(live):
    srv = None
    if live:
        base = LIVE + '?qa=qa' + str(int(time.time()))
    else:
        srv, port = serve(ROOT)
        base = 'http://127.0.0.1:%d/?qa=qa%d' % (port, int(time.time()))
    sync_playwright = load_pw()
    errs, badreq = [], []
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 1280, 'height': 900})
        ctx.add_init_script(HOOK)
        pg = ctx.new_page()
        pg.on('console', lambda m: errs.append('console: ' + m.text[:180]) if m.type == 'error' else None)
        pg.on('pageerror', lambda x: errs.append('pageerror: ' + str(x)[:180]))
        pg.on('requestfailed', lambda r: badreq.append(r.url[:140]))
        pg.goto(base, wait_until='networkidle')
        pg.wait_for_function('() => !!window.__malpopKr', timeout=30000)
        res['script'] = pg.evaluate("() => Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('app.js') === 0)[0] || ''")
        check('browser serves ' + VER, res['script'] == VER, res['script'])
        res['b2keys'] = pg.evaluate('() => window.__malpopKr._b2Audio().count')
        check('live B2_AUDIO_MAP = 16,523', res['b2keys'] == 16523, res['b2keys'])

        click_tab(pg, 'business')
        pg.wait_for_function('() => window.__malpopKr._parity().biz.ready', timeout=25000)
        pg.wait_for_timeout(400)
        guest = pg.evaluate("""() => ({total: window.__malpopKr._parity().biz.total, count: document.getElementById('bizCount').textContent.trim(),
            hint: document.getElementById('bizMetaHint').textContent.trim(),
            pills: Array.from(document.querySelectorAll('#bizPills .pill')).map(x => x.textContent.trim())})""")
        check('guest Business total 200 · count "200 lines" · 5 pills × 40', guest['total'] == 200 and guest['count'] == '200 lines' and len(guest['pills']) == 6 and all(x.endswith('· 40') for x in guest['pills'][1:]), guest['pills'])
        for _ in range(20):
            btn = pg.locator('#businessMore')
            if btn.count() and btn.is_visible():
                btn.click(); pg.wait_for_timeout(70)
            else:
                break
        gb = pg.evaluate("() => ({unlocked: document.querySelectorAll('#bizList .biz-card:not(.is-locked)').length, locked: document.querySelectorAll('#bizList .biz-card.is-locked').length, cards: document.querySelectorAll('#bizList .biz-card').length})")
        check('guest Business 200 cards: 20 unlocked / 180 locked (kb-141 locked)', gb['cards'] == 200 and gb['unlocked'] == 20 and gb['locked'] == 180)

        click_tab(pg, 'reallife')
        pg.wait_for_function('() => window.__malpopKr._reallife().ready', timeout=25000)
        pg.wait_for_timeout(400)
        gr = pg.evaluate("""() => ({total: window.__malpopKr._reallife().total, count: document.getElementById('rlCount').textContent.trim(),
            hint: document.getElementById('rlMetaHint').textContent.trim(),
            pills: Array.from(document.querySelectorAll('#rlPills .pill')).map(x => x.textContent.trim())})""")
        check('guest Real-Life total 600 · count "600 lines" · 6 pills × 100', gr['total'] == 600 and gr['count'] == '600 lines' and len(gr['pills']) == 7 and all(x.endswith('· 100') for x in gr['pills'][1:]), gr['pills'])
        for _ in range(62):
            btn = pg.locator('#reallifeMore')
            if btn.count() and btn.is_visible():
                btn.click(); pg.wait_for_timeout(55)
            else:
                break
        gR = pg.evaluate("() => ({unlocked: document.querySelectorAll('#rlList .rl-card:not(.is-locked)').length, locked: document.querySelectorAll('#rlList .rl-card.is-locked').length, cards: document.querySelectorAll('#rlList .rl-card').length})")
        check('guest Real-Life 600 cards: 30 unlocked / 570 locked (rl-571 locked)', gR['cards'] == 600 and gR['unlocked'] == 30 and gR['locked'] == 570)

        # Pro
        pg.evaluate('() => window.__malpopKr._setPro(true)')
        click_tab(pg, 'business')
        pg.wait_for_timeout(300)
        pg.evaluate("() => { const b = document.getElementById('businessMore'); if (b && !b.hidden) b.click(); }")
        for _ in range(22):
            idv = pg.locator('#bizList .biz-card[data-biz-id="kb-200"]')
            if idv.count():
                break
            btn = pg.locator('#businessMore')
            if btn.count() and btn.is_visible():
                btn.click(); pg.wait_for_timeout(70)
            else:
                break
        pg.evaluate("() => document.querySelector('#bizList .biz-card[data-biz-id=\"kb-141\"]').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.click('#bizList .biz-card[data-biz-id="kb-141"] .act-primary')
        a1 = wait_audio(pg)
        check('Pro kb-141 → B2 kb-141.mp3 plays', bool(a1) and a1['src'].endswith('/korean/audio/b2/kb-141.mp3') and a1['t'] > 0.04 and not a1['err'], a1)
        pg.evaluate("() => document.querySelector('#bizList .biz-card[data-biz-id=\"kb-200\"]').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.click('#bizList .biz-card[data-biz-id="kb-200"] .act-soft')
        a2 = wait_audio(pg)
        check('Pro kb-200 🐢 0.8x → B2 kb-200.mp3 plays', bool(a2) and a2['src'].endswith('/korean/audio/b2/kb-200.mp3') and abs(a2['rate'] - 0.8) < 0.01 and a2['t'] > 0.02 and not a2['err'], a2)

        click_tab(pg, 'reallife')
        pg.wait_for_timeout(300)
        for _ in range(62):
            idv = pg.locator('#rlList .rl-card[data-rl-id="rl-600"]')
            if idv.count():
                break
            btn = pg.locator('#reallifeMore')
            if btn.count() and btn.is_visible():
                btn.click(); pg.wait_for_timeout(55)
            else:
                break
        pg.evaluate("() => document.querySelector('#rlList .rl-card[data-rl-id=\"rl-571\"]').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.click('#rlList .rl-card[data-rl-id="rl-571"] .act-primary')
        a3 = wait_audio(pg)
        check('Pro rl-571 → B2 rl-571.mp3 plays', bool(a3) and a3['src'].endswith('/korean/audio/b2/rl-571.mp3') and a3['t'] > 0.04 and not a3['err'], a3)
        pg.evaluate("() => document.querySelector('#rlList .rl-card[data-rl-id=\"rl-600\"]').scrollIntoView({block:'center'})")
        pg.wait_for_timeout(200)
        pg.click('#rlList .rl-card[data-rl-id="rl-600"] .act-primary')
        a4 = wait_audio(pg)
        check('Pro rl-600 → B2 rl-600.mp3 plays', bool(a4) and a4['src'].endswith('/korean/audio/b2/rl-600.mp3') and a4['t'] > 0.04 and not a4['err'], a4)

        # search index
        pg.evaluate('() => window.__malpopKr.openSearch()')
        t0 = time.time(); sr = {'ready': False, 'indexed': 0}
        while time.time() - t0 < 60:
            sr = pg.evaluate("() => { const r = window.__malpopKr._search(); return {ready: r.ready, indexed: r.indexed}; }")
            if sr['ready'] and sr['indexed'] > 0:
                break
            pg.wait_for_timeout(400)
        check('Global Search index = 16,090', sr['ready'] and sr['indexed'] == 16090, sr)
        sm = pg.evaluate("() => { const e = document.querySelector('.search-meta, #searchMeta'); return e ? e.textContent.trim() : ''; }")
        check('Search meta shows "16,090 items · every tab · instant"', '16,090 items' in sm, sm)
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(200)

        ov = pg.evaluate("() => ({w: document.documentElement.scrollWidth, vw: window.innerWidth, obj: document.body.innerText.indexOf('[object Object]') >= 0})")
        check('desktop 1280 overflow 0 · no [object Object]', ov['w'] <= ov['vw'] + 1 and not ov['obj'], ov)
        ctx.close()

        # mobile 390
        c = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        c.add_init_script(HOOK)
        m = c.new_page()
        m.on('console', lambda mm: errs.append('console(m): ' + mm.text[:180]) if mm.type == 'error' else None)
        m.on('pageerror', lambda x: errs.append('pageerror(m): ' + str(x)[:180]))
        m.goto(base + '&m=1', wait_until='networkidle')
        m.wait_for_function('() => !!window.__malpopKr', timeout=30000)
        m.evaluate('() => window.__malpopKr._setPro(true)')
        click_tab(m, 'business')
        m.wait_for_function('() => window.__malpopKr._parity().biz.ready', timeout=25000)
        m.wait_for_timeout(300)
        m.evaluate("() => document.querySelector('.biz-hero').scrollIntoView({block:'start'})")
        m.wait_for_timeout(200)
        mo = m.evaluate("() => ({w: document.documentElement.scrollWidth, vw: window.innerWidth, obj: document.body.innerText.indexOf('[object Object]') >= 0, count: document.getElementById('bizCount').textContent.trim()})")
        check('mobile 390 Business 200 overflow 0', mo['w'] <= mo['vw'] + 1 and not mo['obj'] and mo['count'] == '200 lines', mo)
        m.screenshot(path='/workspace/work-korean-biz200-rl600/qa_mobile_business.png')
        click_tab(m, 'reallife')
        m.wait_for_function('() => window.__malpopKr._reallife().ready', timeout=25000)
        m.wait_for_timeout(300)
        m.evaluate("() => document.querySelector('.rl-hero').scrollIntoView({block:'start'})")
        m.wait_for_timeout(200)
        mo2 = m.evaluate("() => ({w: document.documentElement.scrollWidth, vw: window.innerWidth, obj: document.body.innerText.indexOf('[object Object]') >= 0, count: document.getElementById('rlCount').textContent.trim()})")
        check('mobile 390 Real-Life 600 overflow 0', mo2['w'] <= mo2['vw'] + 1 and not mo2['obj'] and mo2['count'] == '600 lines', mo2)
        m.screenshot(path='/workspace/work-korean-biz200-rl600/qa_mobile_reallife.png')
        c.close()
        b.close()
    if srv:
        srv.shutdown()
    app_errs = [e for e in errs if 'Failed to load resource' not in e and 'ERR_FAILED' not in e]
    check('console errors 0 · pageerror 0', not app_errs, app_errs[:3])
    check('failed requests 0', not badreq, badreq[:3])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--local', action='store_true')
    ap.add_argument('--report', default='')
    a = ap.parse_args()
    print('MalPop Korean — Business 200 + Real-Life 600 QA ·', 'LOCAL ' + ROOT if a.local else 'LIVE')
    check_repo()
    check_browser(live=not a.local)
    ok = sum(1 for _, o, _ in results if o)
    bad = len(results) - ok
    print('\nTOTAL %d/%d PASS · %d FAIL' % (ok, len(results), bad))
    if a.report:
        rd = os.path.dirname(a.report)
        if rd:
            os.makedirs(rd, exist_ok=True)
        with open(a.report, 'w', encoding='utf-8') as f:
            for n, o, d in results:
                f.write(('PASS\t' if o else 'FAIL\t') + n + ('\t' + str(d) if d != '' else '') + '\n')
            f.write('\nTOTAL %d/%d PASS · %d FAIL\n' % (ok, len(results), bad))
    sys.exit(0 if bad == 0 else 1)


if __name__ == '__main__':
    main()
