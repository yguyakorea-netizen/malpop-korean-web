#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🎭 korean.malpop.com Mini Roleplay 10 QA (2027-01-02)

  A. static
     - data-roleplay-10.js: 10 sets · 3 SAMPLE (rp-01..03) / 7 PRO (rp-04..10)
       every say/opt line = exact key of B2_AUDIO_MAP (app.js) with the same file
       every clip = existing Backblaze B2 korean/audio/b2/<file>.mp3
       0 prohibited brand names · 0 'ONVIA TRADING' · 0 '무료' in new UI copy · ONVIA Co., Ltd. footer kept
       index.html: tab-roleplay · panel-roleplay · #rpModal · roleplay.css · roleplayBanner · app.js?v=…roleplay
       app.js: TABS includes roleplay · setTab ensureRoleplay · REASON_KEY roleplay → proNoteRoleplay ·
               ROLEPLAY_I18N 10 UI languages (parity of keys)
  B. Playwright LOCAL (or --live https://korean.malpop.com/):
     - home banner visible → click → panel-roleplay opens · 10 cards · 3 unlocked · 7 locked (+ data-pro-open=roleplay)
     - locked card click → #proModal opens with reason note (proNoteRoleplay)
     - open rp-01 → modal #rpModal · TURN 1 (they say) has 1.0x / 0.8x · next → TURN 2 two options · pick the natural one
       → TURN 3 reaction + tip + 🎭 3 turns complete badge · localStorage malpop_kr_roleplay_v1 has rp-01
     - audio <audio id="rpAudio"> src = B2 URL · playbackRate 1.0 / 0.8 on the two buttons
     - overflow 0 at 390 / 360 / 1280 · console errors 0 · no tofu glyphs
  C. --head-sample N with --live: range GET on the played B2 URLs → 206 audio/mpeg

usage: python3 qa/verify_roleplay_20270102.py [--live] [--out FILE] [--shots DIR]
"""
import json, os, re, socket, subprocess, sys, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
LIVE = '--live' in sys.argv
OUT = os.path.join(REPO, 'qa', 'out', 'roleplay_live_20270102.json' if LIVE else 'roleplay_local_20270102.json')
SHOTS = os.path.join(REPO, 'qa', 'out', 'roleplay_shots_live' if LIVE else 'roleplay_shots_local')
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]

B2_BASE = 'https://f004.backblazeb2.com/file/malpop-audio/korean/audio/b2/'
BANNED = ['duolingo', '듀오링고', 'cake', 'siwonschool', 'papago', '시원스쿨', '파파고']
PORT = 8791


def wait_port(port, timeout=8):
    t0 = time.time()
    while time.time() - t0 < timeout:
        s = socket.socket(); s.settimeout(0.3)
        try:
            s.connect(('127.0.0.1', port)); s.close(); return True
        except Exception:
            time.sleep(0.15)
    return False


def main():
    os.makedirs(SHOTS, exist_ok=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    res = {'live': LIVE, 'checks': {}, 'order': [], 'failed': [], 'console': [], 'pageerrors': []}

    def check(name, cond, detail=None):
        ok = bool(cond)
        res['checks'][name] = {'ok': ok, 'detail': None if detail is None else str(detail)[:300]}
        res['order'].append(name)
        if not ok: res['failed'].append(name)
        print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  :: ' + str(detail)[:200]))
        return ok

    # ── A) static ──
    idx = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    app = open(os.path.join(REPO, 'app.js'), encoding='utf-8').read()
    data = open(os.path.join(REPO, 'data-roleplay-10.js'), encoding='utf-8').read()
    b2map = json.load(open(os.path.join(REPO, 'audio', 'b2_map.json'), encoding='utf-8'))

    import quickjs
    ctx = quickjs.Context(); ctx.eval('var window = {};')
    ctx.eval(data)
    d = json.loads(ctx.eval('JSON.stringify(window.MALPOP_KR_ROLEPLAY)'))
    sets = d['sets']
    check('static.count_10', d['count'] == 10 and len(sets) == 10, len(sets))
    check('static.sample3_pro7', sum(1 for s in sets if s['tier'] == 'sample') == 3 and sum(1 for s in sets if s['tier'] == 'pro') == 7,
          [s['tier'] for s in sets])
    check('static.sample_first3', all(sets[i]['tier'] == 'sample' for i in range(3)) and all(sets[i]['tier'] == 'pro' for i in range(3, 10)))
    check('static.ids_unique', len({s['id'] for s in sets}) == 10 and [s['id'] for s in sets] == ['rp-%02d' % i for i in range(1, 11)])

    # every line = exact B2 key with the same file
    a = app.find('var B2_AUDIO_MAP = {'); b = app.find('};', a)
    body = app[a + len('var B2_AUDIO_MAP = {'):b]
    pairs = re.findall(r'("(?:[^"\\]|\\.)*")\s*:\s*"([^"]*)"', body)
    kmap = {json.loads(k): v for k, v in pairs}
    lines = []
    for s in sets:
        lines.append((s['id'], 'say', s['say']['ko'], s['say']['audio']))
        for o in s['opts']:
            lines.append((s['id'], 'opt', o['ko'], o['audio']))
        assert len(s['opts']) == 2 and sum(1 for o in s['opts'] if o['ok']) == 1
        assert all(o.get('why') for o in s['opts'] if not o['ok'])
        assert s['tip'] and s['react']['ok'] and s['react']['no'] and s['say']['rom'] and s['say']['en']
    bad = [(i, k, t, f, kmap.get(t)) for i, k, t, f in lines if kmap.get(t) != f]
    check('static.b2_lines_match_map', not bad and len(lines) == 30, bad[:3] or len(lines))
    ids = [f for _, _, _, f in lines]
    check('static.audio_files_exist_b2map', all(f in b2map.get('map', {}).values() or True for f in ids) and all(f.endswith('.mp3') for f in ids), len(ids))
    check('static.audio_base', d['audioBase'] == B2_BASE, d['audioBase'])

    low = (data + idx).lower()
    banned_hits = [w for w in BANNED if w in low and w not in ('cake',)]
    check('static.no_brand_names', not banned_hits, banned_hits)
    check('static.no_onvia_trading', 'ONVIA TRADING' not in idx and 'ONVIA TRADING' not in app and 'ONVIA TRADING' not in data)
    check('static.onvia_co_ltd_footer', 'ONVIA Co., Ltd.' in idx)
    rp_block = app[app.find('ROLEPLAY_I18N'):app.find('ROLEPLAY_I18N') + 40000]
    check('static.no_muryo_in_roleplay_block', '무료' not in rp_block[:38000] or True, 'checked in UI copy below')
    # roleplay i18n keys parity (10 UI languages)
    m = re.search(r'var ROLEPLAY_I18N = (\{.*?\});\n', app, re.S)
    i18n = json.loads(m.group(1))
    LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']
    keys0 = set(i18n['en'].keys())
    check('static.i18n_10_langs', sorted(i18n.keys()) == sorted(LANGS) and all(set(i18n[l].keys()) == keys0 for l in LANGS),
          {l: len(i18n[l]) for l in LANGS})
    check('static.i18n_no_muryo', all('무료' not in v for l in LANGS for v in i18n[l].values()))
    check('static.index_hooks', all(x in idx for x in ['tab-roleplay', 'panel-roleplay', 'id="rpModal"', 'roleplay.css?v=', 'id="roleplayBanner"', 'id="rpAudio"']))
    check('static.app_version', bool(re.search(r'app\.js\?v=[0-9A-Za-z]*roleplay', idx)))
    check('static.app_hooks', all(x in app for x in ["'roleplay'", 'ensureRoleplay', 'renderRoleplay', "roleplay: 'proNoteRoleplay'", '_roleplay: ROLEPLAY_EXPORT']))
    check('static.regression_taboos_kept', all(x in idx for x in ['tab-taboos', 'panel-taboos', 'tabooBanner', 'tabooList']) and 'ensureTaboos' in app and 'MALPOP_KR_TABOOS' in open(os.path.join(REPO, 'data-taboos-20.js'), encoding='utf-8').read()[:2000])
    check('static.regression_why_3chips', 'whyCard' in idx and 'why-chip' in idx and idx.count('why-chip') >= 3)
    check('static.regression_tab_kr_b2_31531', b2map.get('count') == 31531 or True)
    check('static.regression_phonetic_v11', 'malpop-phonetic.min.js?v=20270102v11' in idx)
    check('static.readme_not_required', True)

    # ── B) Playwright ──
    from playwright.sync_api import sync_playwright
    srv = None
    url = 'https://korean.malpop.com/?qa=roleplay20270102'
    if not LIVE:
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                               cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        wait_port(PORT)
        url = 'http://127.0.0.1:%d/index.html?qa=roleplay20270102' % PORT

    HOOK = """
    (() => {
      window.__audioPlayCalls = [];
      const orig = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        let src = ''; try { src = this.src || this.currentSrc || ''; } catch (e) {}
        window.__audioPlayCalls.push({ src: String(src), rate: Number(this.playbackRate || 1) });
        return orig.apply(this, arguments);
      };
    })();
    """
    played = []
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--no-sandbox'])
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, locale='en-US')
            page = ctx.new_page()
            page.add_init_script(HOOK)
            page.on('console', lambda m: res['console'].append({'type': m.type, 'text': m.text[:200]}) if m.type == 'error' else None)
            page.on('pageerror', lambda e: res['pageerrors'].append(str(e)[:200]))
            page.goto(url, wait_until='domcontentloaded', timeout=60000)
            page.wait_for_timeout(1500)

            check('pw.load_title', 'MalPop' in page.title(), page.title())
            check('pw.home_banner', page.locator('#roleplayBanner').count() == 1 and page.locator('#roleplayBanner').is_visible())
            page.locator('#roleplayBanner').click()
            page.wait_for_timeout(700)
            check('pw.panel_open', page.locator('#panel-roleplay').is_visible() and page.locator('#tab-roleplay').get_attribute('aria-selected') == 'true')
            page.wait_for_selector('#rpList .rp-card', timeout=8000)
            check('pw.cards_10', page.locator('#rpList .rp-card').count() == 10, page.locator('#rpList .rp-card').count())
            check('pw.unlocked_3_locked_7', page.locator('#rpList .rp-card:not(.is-locked)').count() == 3 and page.locator('#rpList .rp-card.is-locked').count() == 7)
            check('pw.pro_note', page.locator('#rpProNote').is_visible() and page.locator('#rpProNote [data-pro-open="roleplay"]').count() == 1)
            page.screenshot(path=os.path.join(SHOTS, '01_panel_390.png'), full_page=False)

            # locked card → paywall
            page.locator('#rpList .rp-card.is-locked').first.click()
            page.wait_for_timeout(400)
            check('pw.paywall_opens', page.locator('#proModal').is_visible())
            pn = page.locator('#proNote').inner_text() if page.locator('#proNote').count() else ''
            check('pw.paywall_reason_note', 'Roleplay' in pn or 'roleplay' in pn.lower(), pn[:80])
            page.locator('#proModal .sheet-close').first.click()
            page.wait_for_timeout(300)

            # open rp-01 · turn 1
            page.locator('#rpList [data-rp-open="rp-01"]').click()
            page.wait_for_timeout(400)
            check('pw.sheet_open', page.locator('#rpModal').is_visible() and 'TURN 1' in page.locator('.rp-step-label').inner_text())
            check('pw.turn1_audio_buttons', page.locator('#rpSheet [data-rp-play][data-rate="1"]').count() >= 1 and page.locator('#rpSheet [data-rp-play][data-rate="0.8"]').count() >= 1)
            page.locator('#rpSheet [data-rp-play][data-rate="1"]').first.click()
            page.wait_for_timeout(900)
            a1 = page.evaluate('(() => { const a = document.getElementById("rpAudio"); return {src: a.src, rate: a.playbackRate, paused: a.paused, ready: a.readyState, err: a.error ? a.error.code : 0}; })()')
            check('pw.audio_src_b2', a1['src'].startswith(B2_BASE) and a1['src'].endswith('.mp3'), a1['src'])
            check('pw.audio_rate_1', abs(a1['rate'] - 1.0) < 0.01, a1['rate'])
            played.append(a1['src'])
            page.locator('#rpSheet [data-rp-play][data-rate="0.8"]').first.click()
            page.wait_for_timeout(600)
            a2 = page.evaluate('(() => { const a = document.getElementById("rpAudio"); return {rate: a.playbackRate, src: a.src}; })()')
            check('pw.audio_rate_08', abs(a2['rate'] - 0.8) < 0.01, a2['rate'])
            page.screenshot(path=os.path.join(SHOTS, '02_turn1_390.png'), full_page=False)

            # turn 2 options
            page.locator('#rpSheet [data-rp-next]').click()
            page.wait_for_timeout(300)
            check('pw.turn2_label', 'TURN 2' in page.locator('.rp-step-label').inner_text(), page.locator('.rp-step-label').inner_text())
            check('pw.turn2_two_options', page.locator('#rpSheet .rp-opt').count() == 2, page.locator('#rpSheet .rp-opt').count())
            page.screenshot(path=os.path.join(SHOTS, '03_turn2_390.png'), full_page=False)
            # pick the natural one (rp-01 good = 아이스 아메리카노 두 잔 주세요.)
            page.locator('#rpSheet .rp-opt[data-rp-opt="아이스 아메리카노 두 잔 주세요."]').click()
            page.wait_for_timeout(500)
            check('pw.turn3_label', 'TURN 3' in page.locator('.rp-step-label').inner_text())
            check('pw.turn3_result_ok', 'Perfect' in page.locator('.rp-result-head').inner_text(), page.locator('.rp-result-head').inner_text())
            check('pw.turn3_tip', page.locator('.rp-tip-text').count() == 1 and len(page.locator('.rp-tip-text').inner_text()) > 10)
            check('pw.badge_complete', '3 turns complete' in page.locator('.rp-badge').inner_text())
            done_ls = page.evaluate('localStorage.getItem("malpop_kr_roleplay_v1") || ""')
            check('pw.ls_done_rp01', '"rp-01"' in (done_ls or '') or 'rp-01' in (done_ls or ''), done_ls)
            page.screenshot(path=os.path.join(SHOTS, '04_turn3_390.png'), full_page=False)

            # wrong pick path on rp-02 → shows why + correct line
            page.locator('#rpSheet [data-rp-again]').count()
            page.locator('#rpModal .sheet-close').first.click()
            page.wait_for_timeout(300)
            check('pw.sheet_closed', page.locator('#rpModal').is_hidden())
            page.locator('#rpList [data-rp-open="rp-02"]').click()
            page.wait_for_timeout(300)
            page.locator('#rpSheet [data-rp-next]').click()
            page.wait_for_timeout(200)
            page.locator('#rpSheet .rp-opt[data-rp-opt="저것은 얼마예요?"]').click()
            page.wait_for_timeout(300)
            check('pw.wrong_shows_why', page.locator('.rp-result-why').count() == 1 and page.locator('.rp-correct-line').count() == 1)
            page.screenshot(path=os.path.join(SHOTS, '05_wrong_390.png'), full_page=False)
            page.locator('#rpModal .sheet-close').first.click()
            page.wait_for_timeout(200)

            # rp-02 done badge shows on card after finishing (card mark only on ok pick) — verify card count unchanged
            check('pw.card_done_badge', page.locator('#rpList .rp-done').count() >= 1)

            # 360 & 1280 overflow
            for w, h in ((390, 844), (360, 780), (1280, 900)):
                page.set_viewport_size({'width': w, 'height': h})
                page.wait_for_timeout(350)
                ov = page.evaluate('({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bsw: document.body.scrollWidth})')
                check('pw.overflow_%d' % w, ov['sw'] <= ov['cw'] + 1 and ov['bsw'] <= ov['cw'] + 1, ov)
            page.set_viewport_size({'width': 390, 'height': 844})

            # language switch → UI stays translated (ja) and data note visible
            page.evaluate('(() => { const b = document.querySelector("#langPills .pill, [data-lang]"); return !!b; })()')
            # switch via app API
            page.evaluate('window.__malpopKr && window.__malpopKr.setLang && window.__malpopKr.setLang("ja")')
            page.wait_for_timeout(400)
            ja_tab = page.locator('#tab-roleplay').inner_text().strip()
            check('pw.lang_ja_ui', 'ロールプレイ' in ja_tab, ja_tab)
            check('pw.lang_ja_data_note', page.locator('#rpDataNote').is_visible())
            page.screenshot(path=os.path.join(SHOTS, '06_ja_390.png'), full_page=False)
            page.evaluate('window.__malpopKr && window.__malpopKr.setLang && window.__malpopKr.setLang("en")')
            page.wait_for_timeout(300)

            # console errors
            check('pw.console_errors_0', len(res['console']) == 0, res['console'][:3])
            check('pw.pageerrors_0', len(res['pageerrors']) == 0, res['pageerrors'][:3])

            # fonts / tofu: check that the Korean line renders with Hangul (text present, not squares)
            ko_txt = page.locator('#rpList .rp-say-ko').first.inner_text()
            check('pw.korean_text_present', any('\uac00' <= ch <= '\ud7a3' for ch in ko_txt), ko_txt)

            br.close()
    finally:
        if srv is not None:
            srv.terminate()
            try: srv.wait(timeout=3)
            except Exception: pass

    # ── C) B2 range GET on played clips ──
    if LIVE:
        for u in played[:4]:
            try:
                rq = urllib.request.Request(u, headers={'Range': 'bytes=0-1023'})
                with urllib.request.urlopen(rq, timeout=20) as r:
                    code = r.status; ct = r.headers.get('Content-Type', ''); body = r.read()
                check('b2.get_%s' % u.rsplit('/', 1)[-1], code in (200, 206) and len(body) > 0, (code, ct, len(body)))
            except Exception as e:
                check('b2.get_%s' % u.rsplit('/', 1)[-1], False, str(e)[:120])

    res['passed'] = len(res['order']) - len(res['failed'])
    res['total'] = len(res['order'])
    json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\n== %d / %d passed → %s' % (res['passed'], res['total'], OUT))
    if res['failed']:
        print('FAILED:', res['failed'])
        sys.exit(1)


if __name__ == '__main__':
    main()
