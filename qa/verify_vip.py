#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""👑 MalPop Chairman VIP pass QA — korean.malpop.com (malpop-korean-web)

Opening https://korean.malpop.com/?vip=<TOKEN> or #vip=<TOKEN> unlocks every Pro item on THIS device only
(writes localStorage malpop_kr_pro_v1 = {pro:true, plan:'vip'} → isPro() true for every module).

Checks (local Playwright by default · --live runs the same checks against https://korean.malpop.com/):
  A. Guest, no token          → isPro() false · locked cards still render on every checked tab (regular visitors unchanged)
  B. ?vip=<TOKEN>             → isPro() true · localStorage pro record · token gone from address bar · 0 locked cards
  C. Reload without token     → stays unlocked (localStorage, this device only)
  D. #vip=<TOKEN>             → unlocked · hash stripped
  E. ?vip=wrong-token         → nothing unlocked · secret still stripped
  F. ?keep=1&vip=<TOKEN>#sec  → other query/hash kept · unlocked
  G. Pro sheet shows the 👑 VIP PASS chip · _setPro(false) still locks again
  H. Console / page errors 0

The token is NEVER stored in this repo — pass it in the env var MALPOP_VIP_TOKEN.
Usage: MALPOP_VIP_TOKEN=<token> python3 qa/verify_vip.py [--live]
"""
import argparse, functools, http.server, os, socketserver, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIVE = 'https://korean.malpop.com/'

# tab → locked-card selector (data-tab click → wait for cards → count)
LISTS = {
    'patterns':   '#patternList .is-locked',
    'survival':   '#survivalList .is-locked',
    'dialects':   '#dialectList .is-locked',
    'compare':    '#compareList .is-locked',
    'tone':       '#toneList .is-locked',
    'places':     '#placesList .is-locked',
    'kfood':      '#kfoodList .is-locked',
    'business':   '#bizList .is-locked',
    'humor':      '#humList .is-locked',
    'literal':    '#litList .is-locked',
    'love':       '#loveList .is-locked',
    'connectors': '#connList .is-locked',
    'reallife':   '#rlList .is-locked',
}

results = []


def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)[:260]) if detail != '' else ''))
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


def run(live=False, token=''):
    sync_playwright = load_playwright()
    srv = None
    if live:
        base = LIVE
    else:
        srv, port = start_server()
        base = 'http://127.0.0.1:%d/index.html' % port

    errors = []

    idx_src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    appsrc = ''
    for fn in os.listdir(ROOT):
        if fn.endswith('.js'):
            appsrc += open(os.path.join(ROOT, fn), encoding='utf-8', errors='ignore').read()
    check('repo: index.html carries the VIP pass bootstrap (id="vipPass") with the SHA-256 digest', 'id="vipPass"' in idx_src and 'be1abe52fc9a6fb5c47601b64fd18938aa7525a67919aa77b9894645ca09b349' in idx_src, '')
    check('repo: plaintext token absent from all site source (index.html + *.js)', token not in idx_src and token not in appsrc, '')

    def new_ctx(b):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('console', lambda m: errors.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)[:300]))
        return ctx, pg

    def settle(pg):
        pg.wait_for_function('() => document.readyState === "complete" && window.__malpopKr && typeof window.__malpopKr.isPro === "function"', timeout=15000)
        pg.wait_for_timeout(900)

    def pro_state(pg):
        return pg.evaluate('() => window.__malpopKr.isPro()')

    def stored(pg):
        return pg.evaluate("() => { try { return localStorage.getItem('malpop_kr_pro_v1'); } catch (e) { return null; } }")

    def locked_counts(pg):
        out = {}
        for tab, sel in LISTS.items():
            try:
                root = sel.split(' .')[0]
                pg.locator('[data-tab="%s"]' % tab).first.click(timeout=3000)
                try:
                    pg.wait_for_function("(r) => document.querySelectorAll(r + ' .card, ' + r + ' article').length > 0", arg=root, timeout=8000)
                except Exception:
                    pass
                pg.wait_for_timeout(350)
                out[tab] = pg.evaluate("(s) => document.querySelectorAll(s).length", sel)
            except Exception as e:
                out[tab] = 'ERR ' + str(e)[:50]
        return out

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ── A. Guest (no token) — Pro stays locked ──
        ctx, pg = new_ctx(b)
        pg.goto(base)
        settle(pg)
        a_pro = pro_state(pg)
        a_ls = stored(pg)
        a_locked = locked_counts(pg)
        check('A. Guest (no ?vip) — isPro() stays false (Pro LOCKED)', a_pro is False and not a_ls, {'pro': a_pro, 'ls': a_ls})
        check('A. Guest — locked cards still render on every checked tab (regular visitor version unchanged)', all(isinstance(v, int) for v in a_locked.values()) and a_locked.get('patterns', 0) > 0 and a_locked.get('survival', 0) > 0, a_locked)
        ctx.close()

        # ── B. ?vip=<TOKEN> → unlocked · token stripped · localStorage written ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?vip=' + token)
        settle(pg)
        b_pro = pro_state(pg)
        b_ls = stored(pg)
        b_url = pg.url
        check('B. ?vip=<TOKEN> — isPro() true · Pro unlocked on this device', b_pro is True, {'pro': b_pro})
        check('B. ?vip=<TOKEN> — Pro record written to localStorage (malpop_kr_pro_v1)', (b_ls is not None) and ('"pro":true' in b_ls.replace(' ', '')), str(b_ls)[:80])
        check('B. ?vip=<TOKEN> — token stripped from the address bar (history.replaceState)', ('vip=' not in b_url) and (token not in b_url), b_url)

        # ── G. Pro sheet shows the 👑 VIP PASS chip ──
        pg.locator('#proTopBtn').first.click()
        pg.wait_for_timeout(400)
        chip = pg.evaluate("() => { const c = document.getElementById('vipChip'); return c ? { text: c.textContent, visible: c.offsetParent !== null } : null; }")
        check('G. Pro sheet shows the 👑 VIP PASS chip', chip is not None and 'VIP' in chip['text'] and chip['visible'], chip)
        pg.locator('#proModal .sheet-close').first.click()
        pg.wait_for_timeout(250)

        b_locked = locked_counts(pg)
        check('B. ?vip=<TOKEN> — 0 locked cards on every checked tab', all(v == 0 for v in b_locked.values()), b_locked)

        # ── C. Reload without token → stays unlocked ──
        pg.goto(base)
        settle(pg)
        c_pro = pro_state(pg)
        c_locked = locked_counts(pg)
        check('C. Reload without token — Pro stays unlocked (localStorage, this device only)', c_pro is True and all(v == 0 for v in c_locked.values()), {'pro': c_pro, 'locked': c_locked})

        # ── G2. Existing QA hook still locks again ──
        pg.evaluate('() => window.__malpopKr._setPro(false)')
        pg.wait_for_timeout(400)
        g2_pro = pro_state(pg)
        g2_locked = locked_counts(pg)
        check('G. _setPro(false) still locks again (existing QA hook ↔ VIP pass do not conflict)', g2_pro is False and g2_locked.get('patterns', 0) > 0 and g2_locked.get('survival', 0) > 0, {'pro': g2_pro, 'locked': g2_locked})
        ctx.close()

        # ── D. #vip=<TOKEN> → unlocked · hash stripped ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '#vip=' + token)
        settle(pg)
        d_pro = pro_state(pg)
        d_url = pg.url
        check('D. #vip=<TOKEN> — Pro unlocked · hash stripped', d_pro is True and ('vip' not in d_url) and (token not in d_url), d_url)
        ctx.close()

        # ── E. Wrong token → nothing unlocked · secret still stripped ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?vip=wrong-token-000000000000')
        settle(pg)
        e_pro = pro_state(pg)
        e_url = pg.url
        e_locked = locked_counts(pg)
        check('E. ?vip=wrong-token — nothing unlocked · token stripped', e_pro is False and ('vip' not in e_url) and e_locked.get('patterns', 0) > 0 and e_locked.get('survival', 0) > 0, {'pro': e_pro, 'url': e_url, 'locked': e_locked})
        ctx.close()

        # ── F. Other query + hash kept ──
        ctx, pg = new_ctx(b)
        pg.goto(base + '?keep=1&vip=' + token + '#sec')
        settle(pg)
        f_pro = pro_state(pg)
        f_url = pg.url
        check('F. ?keep=1&vip=<TOKEN>#sec — unlocked · other params kept · token stripped', f_pro is True and ('keep=1' in f_url) and ('#sec' in f_url) and ('vip' not in f_url) and (token not in f_url), f_url)
        ctx.close()

        # ── H. Console / page errors ──
        check('H. Console errors 0 · page errors 0 (all contexts)', len(errors) == 0, errors[:4])
        b.close()

    if srv:
        srv.shutdown()

    fails = [r for r in results if not r[1]]
    print('\n%d/%d PASS' % (len(results) - len(fails), len(results)))
    return len(fails) == 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', action='store_true')
    a = ap.parse_args()
    tok = os.environ.get('MALPOP_VIP_TOKEN', '').strip()
    if not tok:
        print('Set MALPOP_VIP_TOKEN (the VIP token is never stored in this repo).')
        sys.exit(2)
    ok = run(live=a.live, token=tok)
    sys.exit(0 if ok else 1)
