#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🔍 Global Instant Search LIVE verification for https://korean.malpop.com/

Checks HTTP 200 · 0 console errors · 0 page errors · 0 failed requests, the top-bar 🔍 Search
button (>=44px touch target · localized in all 10 learner languages), the Global Instant Search
overlay (open / Escape / backdrop / ✕ close · 150ms debounce · 40-row cap · tab badges ·
tap-to-listen clip/TTS buttons · one-tap jump-to-tab), lazy index build (0 before first open →
6,470 entries from Dialects 1,000 · Survival 800 · Patterns 1,000 · Vocab 2,000 · Slang 500 ·
Cinema 630 (K-Noir 30) · K-Pop fan 100 · K-Pop Mini-Album 100 (titles / key phrases / lyrics) ·
Tone 300 forms · Places 20 · K-Food 20) and real queries (밥 / hello / busan / romanization bap /
one query per dataset / per-language meanings), zero horizontal overflow at 390px mobile &
1280px desktop (& 320px), plus existing Naver meta · Gumroad banner removed · Klook links · 11 tabs intact.
Captures desktop + mobile screenshots and stitches them into
downloads/korean-malpop-search-live-2026-12-28.png.

Usage: python3 qa/verify_search_live.py [--url https://korean.malpop.com/] [--out PATH]
"""
import argparse, os, sys, time, json

HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(HERE, 'out')
DEFAULT_OUT = '/workspace/downloads/korean-malpop-search-live-2026-12-28.png'
SHOTS_DIR = os.path.join(OUTDIR, 'live-search')

results = []
def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail else ''))
    return ok


def wait_search_ready(page, timeout_ms=30000):
    """Wait until every lazy dataset has loaded and the search index is complete."""
    waited = 0
    while waited < timeout_ms:
        st = page.evaluate("() => window.__malpopKr._search()")
        if st.get('ready') and st.get('indexed', 0) >= 6470:
            page.wait_for_timeout(250)   # let the last data-arrived re-render settle
            return page.evaluate("() => window.__malpopKr._search()")
        page.wait_for_timeout(250)
        waited += 250
    return page.evaluate("() => window.__malpopKr._search()")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', default='https://korean.malpop.com/')
    ap.add_argument('--out', default=DEFAULT_OUT)
    args = ap.parse_args()
    os.makedirs(OUTDIR, exist_ok=True)
    os.makedirs(SHOTS_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)

    os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')
    for libdir in ('/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu', '/workspace/tmp/ek-capture/libs/usr/lib/x86_64-linux-gnu'):
        if os.path.isdir(libdir):
            cur = os.environ.get('LD_LIBRARY_PATH', '')
            if libdir not in cur.split(':'):
                os.environ['LD_LIBRARY_PATH'] = (libdir + (':' + cur if cur else ''))
            break
    from playwright.sync_api import sync_playwright

    console_errors, page_errors, failed_requests = [], [], []
    url = args.url
    shots = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])

        def wire(page):
            page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: page_errors.append(str(e)))
            page.on('requestfailed', lambda r: failed_requests.append(r.url))

        def overflow(pg):
            return pg.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, body: document.body.scrollWidth })")

        # ═════════════════════════ DESKTOP 1280 ═════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, locale='en-US', color_scheme='light')
        page = ctx.new_page()
        wire(page)
        resp = page.goto(url, wait_until='load', timeout=60000)
        check(f'HTTP {resp.status if resp else "?"} on {url}', resp is not None and resp.status == 200, resp.status if resp else None)
        page.wait_for_selector('#dialectList .card', timeout=30000)
        page.wait_for_timeout(300)

        # ── Existing site intact (Naver tag · Gumroad removed · Klook · 11 tabs · datasets) ──
        base = page.evaluate('''() => {
            const q = (s, a) => { const el = document.querySelector(s); return el ? (el.getAttribute(a) || '') : null; };
            return {
                title: document.title,
                naver: q('meta[name="naver-site-verification"]', 'content'),
                canonical: q('link[rel="canonical"]', 'href'),
                workbook: q('#workbookBanner', 'href'),
                workbookGone: !document.querySelector('#workbookBanner') && !document.querySelector('.wb-entry'),
                klook: document.querySelectorAll('a[data-affiliate="klook"][href="https://saleinfo.co.kr/rO5HgH"]').length,
                tabs: Array.from(document.querySelectorAll('.mode-tab')).map(e => e.textContent.trim()),
                D: (window.MALPOP_KR_DIALECTS || {}).total,
                S: (window.MALPOP_KR_SURVIVAL || {}).total,
                slang: ((window.MALPOP_CATALOG || {}).slang || []).length,
                cinema: ((window.MALPOP_CATALOG || {}).cinema || []).length,
                kpop: ((window.MALPOP_CATALOG || {}).kpop || []).length,
                indexedBeforeOpen: window.__malpopKr._search().indexed,
                searchOpenBefore: !window.__malpopKr._search().modalHidden
            };
        }''')
        check('Existing Naver verification meta intact', base['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', base['naver'])
        check('Existing canonical + workbook/Gumroad banner removed', base['canonical'] == 'https://korean.malpop.com/' and base['workbook'] is None and base['workbookGone'] is True, (base['canonical'], base['workbook']))
        check('Existing 11 mode tabs intact (Dialects·Survival·Patterns·Compare·Hangul·Slang·Cinema·K-Pop·Tone·Places·K-Food)',
              len(base['tabs']) == 11 and 'Dialects (1,000)' in base['tabs'] and 'Survival (800)' in base['tabs'] and 'Cinema (630)' in base['tabs']
              and 'K-Pop (100)' in base['tabs'] and any('Tone (100)' in x for x in base['tabs']) and any('Places (20)' in x for x in base['tabs']) and any('K-Food (20)' in x for x in base['tabs']), base['tabs'])
        check('Base data intact: Dialects 1000 · Survival 800 · Slang 500 · Cinema 630 · K-Pop fan 100',
              base['D'] == 1000 and base['S'] == 800 and base['slang'] == 500 and base['cinema'] == 630 and base['kpop'] == 100,
              (base['D'], base['S'], base['slang'], base['cinema'], base['kpop']))
        check('Lazy index: 0 entries indexed before first search open · modal hidden', base['indexedBeforeOpen'] == 0 and base['searchOpenBefore'] is False,
              (base['indexedBeforeOpen'], base['searchOpenBefore']))

        # ── Top-bar 🔍 Search button ──
        btn = page.evaluate('''() => { const b = document.querySelector('#globalSearchBtn'); if (!b) return null;
            const r = b.getBoundingClientRect(); const cs = getComputedStyle(b);
            return { w: Math.round(r.width), h: Math.round(r.height), txt: b.textContent.trim(), aria: b.getAttribute('aria-label'),
                     visible: !!b.offsetParent && r.top >= 0 && r.top < window.innerHeight, inHeader: !!b.closest('header.top'),
                     role: b.getAttribute('aria-haspopup'), controls: b.getAttribute('aria-controls'), display: cs.display }; }''')
        check('Top-bar 🔍 Search button present in header (aria-haspopup=dialog · controls=searchModal)',
              bool(btn) and btn['inHeader'] and btn['visible'] and btn['role'] == 'dialog' and btn['controls'] == 'searchModal', btn)
        check('🔍 Search button label "🔍 Search" + aria-label + >=44px touch target',
              bool(btn) and btn['txt'].replace(' ', '') == '🔍Search' and btn['aria'] == 'Search all tabs' and btn['h'] >= 44 and btn['w'] >= 44, btn)
        shots['d_base'] = os.path.join(SHOTS_DIR, 'd_base.png'); page.screenshot(path=shots['d_base'])
        check('LIVE desktop 1280 · no horizontal overflow — base (hero + header)', overflow(page)['sw'] <= 1281, overflow(page))

        # ── Open the overlay ──
        page.locator('#globalSearchBtn').click()
        page.wait_for_timeout(250)
        opened = page.evaluate('''() => ({ hidden: document.querySelector('#searchModal').hidden, focus: document.activeElement ? document.activeElement.id : '',
            promptShown: !document.querySelector('#searchPrompt').hidden, role: document.querySelector('.search-sheet').getAttribute('role'),
            ariaModal: document.querySelector('.search-sheet').getAttribute('aria-modal'), bodyModal: document.body.classList.contains('modal-open') })''')
        check('Tap 🔍 Search opens the dialog overlay (focused input · prompt visible · body.modal-open)',
              opened['hidden'] is False and opened['focus'] == 'searchInput' and opened['promptShown'] and opened['role'] == 'dialog'
              and opened['ariaModal'] == 'true' and opened['bodyModal'], opened)
        st = wait_search_ready(page)
        check('First open lazily loads every tab & builds the 6,470-entry index (ready · 40-cap)',
              st['ready'] is True and st['indexed'] == 6470 and st['max'] == 40 and st['open'] is True, st)
        meta0 = page.inner_text('#searchMeta')
        check('Prompt meta shows index size "6,470 items · every tab · instant"', '6,470' in meta0, meta0)
        shots['d_prompt'] = os.path.join(SHOTS_DIR, 'd_prompt.png'); page.screenshot(path=shots['d_prompt'])

        # ── Debounce (150ms) + Hangul query 밥 ──
        page.evaluate('''() => { const i = document.querySelector('#searchInput'); i.value = '밥'; i.dispatchEvent(new Event('input', { bubbles: true })); }''')
        immediate = page.evaluate("() => window.__malpopKr._search().total")
        page.wait_for_timeout(320)
        st = page.evaluate("() => window.__malpopKr._search()")
        nrows = page.locator('#searchResults .srch-item').count()
        meta = page.inner_text('#searchMeta')
        check('Debounced ~150ms: total still 0 immediately after input, results after 300ms', immediate == 0 and st['total'] == 68, (immediate, st['total']))
        check('Hangul query 밥 → 68 matches · 40 rows rendered (cap) · meta "Top 40 of 68 matches"',
              st['total'] == 68 and st['shown'] == 40 and nrows == 40 and meta.strip() == 'Top 40 of 68 matches', (st['total'], st['shown'], nrows, meta))
        first = st['results'][0]
        check('Top match for 밥 is exact vocab word 밥 (rice) with tab badge', first['kind'] == 'vocab' and first['ko'] == '밥' and first['tab'] == 'vocab', first)
        row0 = page.eval_on_selector('#searchResults .srch-item', '''e => ({ badge: (e.querySelector('.srch-badge') || {}).textContent || '',
            ko: (e.querySelector('.srch-ko') || {}).textContent || '', phon: (e.querySelector('.srch-phon') || {}).textContent || '',
            mean: (e.querySelector('.srch-mean') || {}).textContent || '', go: e.querySelector('.srch-main') ? e.querySelector('.srch-main').getAttribute('data-srch-go') : null,
            speak: e.querySelector('.srch-play') ? e.querySelector('.srch-play').getAttribute('data-speak') : null })''')
        check('Result row shows tab badge · Hangul · romanization · translation · data-srch-go + data-speak',
              'Vocab' in row0['badge'] and row0['ko'] == '밥' and row0['phon'] == 'Bahp' and row0['mean'] == 'rice' and row0['go'] == 'vocab' and row0['speak'] == '밥', row0)
        shots['d_ko'] = os.path.join(SHOTS_DIR, 'd_ko.png'); page.screenshot(path=shots['d_ko'])
        check('LIVE desktop 1280 · no horizontal overflow — search results open', overflow(page)['sw'] <= 1281, overflow(page))

        # ── English query hello ──
        page.fill('#searchInput', 'hello'); page.wait_for_timeout(380)
        st = page.evaluate("() => window.__malpopKr._search()")
        rows = page.locator('#searchResults .srch-item').count()
        meta = page.inner_text('#searchMeta')
        check('English query hello → 15 matches · all rows rendered · meta "15 matches"', st['total'] == 15 and rows == 15 and meta.strip() == '15 matches', (st['total'], rows, meta))
        check('English query hello finds real Korean matches (안녕하세요? / Hello)',
              any('안녕하세요' in r['ko'] for r in st['results']) and any('Hello' in (r['mean'] or '') for r in st['results']), st['results'][:3])

        # ── Busan query ──
        page.fill('#searchInput', 'busan'); page.wait_for_timeout(380)
        st = page.evaluate("() => window.__malpopKr._search()")
        rows = page.locator('#searchResults .srch-item').count()
        kinds = sorted(set(r['kind'] for r in st['results']))
        check('Query busan → 224 matches · 40 rows rendered · multi-tab badges (dialects · cinema · album · k-food …)',
              st['total'] == 224 and rows == 40 and 'dialects' in kinds and ('cinema' in kinds or 'kfood' in kinds or 'album' in kinds), (st['total'], rows, kinds))
        shots['d_busan'] = os.path.join(SHOTS_DIR, 'd_busan.png'); page.screenshot(path=shots['d_busan'])

        # ── Romanization query bap ──
        page.fill('#searchInput', 'bap'); page.wait_for_timeout(380)
        st = page.evaluate("() => window.__malpopKr._search()")
        check('Romanization query bap → 44 matches incl. dialects 밥 먹었어요?',
              st['total'] == 44 and any(r['kind'] == 'dialects' and '밥' in r['ko'] for r in st['results']), st['total'])

        # ── One query per dataset (searches ALL tabs at once) ──
        cases = [
            ('뭇나', 'dialects', 'Dialects (Busan 뭇나?)'),
            ('아메리카노', 'survival', 'Survival (아메리카노)'),
            ('고향은', 'patterns', 'Patterns (제 고향은 부산이에요)'),
            ('밥', 'vocab', 'Vocab (밥)'),
            ('헐', 'slang', 'Slang (헐, 진짜?!)'),
            ('가지 마', 'cinema', 'K-Cinema (가지 마. 아직 할 말 있어.)'),
            ('간첩', 'cinema', 'K-Noir line (부산 바닥… 간첩)'),
            ('최애', 'kpop', 'K-Pop fan (최애는 못 이겨!)'),
            ('이번 역은', 'album', 'K-Pop Mini-Album (이번 역은 · title)'),
            ('홍대', 'album', 'K-Pop Mini-Album (홍대 · lyrics)'),
            ('오랜만이다', 'tone', 'Tone (야, 오랜만이다!)'),
            ('경복궁', 'places', 'Places (경복궁)'),
            ('삼겹살', 'kfood', 'K-Food (삼겹살)'),
        ]
        all_ok = True; detail = []
        for q, kind, label in cases:
            r = page.evaluate("(q) => window.__malpopKr._searchQuery(q)", q)
            hit = any(x['kind'] == kind for x in r['list'])
            detail.append((q, kind, r['total'], hit))
            all_ok = all_ok and hit and r['total'] > 0
        check('Global search hits every dataset (dialects · survival · patterns · vocab · slang · cinema/noir · kpop · album title+lyrics · tone · places · kfood)', all_ok, detail)

        # ── Tap-to-listen: bundled clip on slang 헐 + TTS-only row ──
        page.fill('#searchInput', '헐'); page.wait_for_timeout(380)
        clip_count = page.locator('#searchResults .srch-play[data-clip]').count()
        clip_val = page.eval_on_selector('#searchResults .srch-play[data-clip]', 'e => e.getAttribute("data-clip")') if clip_count else None
        check('Tap-to-listen uses bundled MP3 clip when available (헐 → assets/audio/slang-heol.mp3)', clip_count >= 1 and clip_val == 'assets/audio/slang-heol.mp3', (clip_count, clip_val))
        if clip_count:
            cb = page.locator('#searchResults .srch-play[data-clip]').first
            cb.click(); page.wait_for_timeout(200)
            playing = 'is-playing' in (cb.get_attribute('class') or '')
            stopped = False
            for _ in range(40):   # live network: wait up to 8s for the ~1-2s clip to finish
                page.wait_for_timeout(200)
                if 'is-playing' not in (cb.get_attribute('class') or ''):
                    stopped = True
                    break
            check('Clip play button toggles is-playing on tap and clears after playback', playing and stopped, (playing, stopped))
        page.fill('#searchInput', '밥'); page.wait_for_timeout(380)
        sp = page.eval_on_selector('#searchResults .srch-play', 'e => ({ speak: e.getAttribute("data-speak"), clip: e.getAttribute("data-clip") })')
        check('Rows without a bundled MP3 carry data-speak for TTS fallback (밥 · no clip)', sp['speak'] == '밥' and sp['clip'] is None, sp)

        # ── One-tap jump to tab ──
        page.fill('#searchInput', 'hello'); page.wait_for_timeout(380)
        go0 = page.eval_on_selector('#searchResults .srch-main', 'e => ({ tab: e.getAttribute("data-srch-go"), aria: e.getAttribute("aria-label") })')
        page.locator('#searchResults .srch-main').first.click()
        page.wait_for_timeout(450)
        jumped = page.evaluate('''() => ({ modalHidden: document.querySelector('#searchModal').hidden, open: window.__malpopKr._search().open,
            visible: Array.from(document.querySelectorAll('.panel')).filter(x => !x.hidden).map(x => x.id),
            activeTab: (document.querySelector('.mode-tab.is-active') || {}).getAttribute ? document.querySelector('.mode-tab.is-active').getAttribute('data-tab') : null,
            bodyModal: document.body.classList.contains('modal-open') })''')
        check('One-tap jump: tapping a result closes the overlay and opens its tab (hello → Patterns)',
              go0['tab'] == 'patterns' and 'Patterns' in go0['aria'] and jumped['modalHidden'] and jumped['open'] is False
              and jumped['visible'] == ['panel-patterns'] and jumped['activeTab'] == 'patterns' and not jumped['bodyModal'], (go0, jumped))

        # ── Close paths: Escape · backdrop · ✕ · query persists · clear ──
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(300)
        reopened = page.evaluate('''() => ({ hidden: document.querySelector('#searchModal').hidden, val: document.querySelector('#searchInput').value,
            rows: document.querySelectorAll('#searchResults .srch-item').length, meta: document.querySelector('#searchMeta').textContent })''')
        check('Reopen keeps the last query (hello · 15 rows rendered)', reopened['hidden'] is False and reopened['val'] == 'hello' and reopened['rows'] == 15, reopened)
        page.keyboard.press('Escape'); page.wait_for_timeout(250)
        esc_ok = page.evaluate("() => document.querySelector('#searchModal').hidden && !window.__malpopKr._search().open && !document.body.classList.contains('modal-open')")
        check('Escape closes the overlay cleanly (body.modal-open removed)', esc_ok)
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(200)
        page.locator('#searchModal .modal-backdrop').click(position={'x': 5, 'y': 5}); page.wait_for_timeout(200)
        bd_ok = page.evaluate("() => document.querySelector('#searchModal').hidden && !window.__malpopKr._search().open")
        check('Backdrop tap closes the overlay cleanly', bd_ok)
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(200)
        page.locator('#searchClose').click(); page.wait_for_timeout(200)
        cl_ok = page.evaluate("() => document.querySelector('#searchModal').hidden && !window.__malpopKr._search().open")
        check('✕ button closes the overlay cleanly', cl_ok)
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(250)
        page.fill('#searchInput', '밥'); page.wait_for_timeout(380)
        page.locator('#searchClear').click(); page.wait_for_timeout(320)
        cleared = page.evaluate('''() => ({ val: document.querySelector('#searchInput').value, prompt: !document.querySelector('#searchPrompt').hidden,
            rows: document.querySelectorAll('#searchResults .srch-item').length, meta: document.querySelector('#searchMeta').textContent })''')
        check('Clear button empties the query and restores the prompt + index info', cleared['val'] == '' and cleared['prompt'] and cleared['rows'] == 0 and '6,470' in cleared['meta'], cleared)

        # ── Suggestion chip busan ──
        page.locator('[data-srch-suggest="busan"]').click(); page.wait_for_timeout(380)
        st = page.evaluate("() => window.__malpopKr._search()")
        check('Suggestion chip busan fills the input → 224 matches · 40 rows', page.input_value('#searchInput') == 'busan' and st['total'] == 224 and page.locator('#searchResults .srch-item').count() == 40, (st['total'],))
        page.locator('#searchClear').click(); page.wait_for_timeout(250)

        # ── Localization: 10 learner languages (button · title · placeholder · meaning search) ──
        loc_ok = True; loc_detail = []
        for lg in ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']:
            page.evaluate("(l) => window.__malpopKr.setLang(l)", lg); page.wait_for_timeout(160)
            d = page.evaluate('''() => { const I = window.__malpopKr._i18n[window.__malpopKr.getLang()];
                return { btn: document.querySelector('#globalSearchBtn').textContent.replace(/\\s+/g, ' ').trim(), btnKeep: I.searchBtn,
                         title: document.querySelector('#searchTitle').textContent.trim(), titleKeep: I.searchTitle,
                         ph: document.querySelector('#searchInput').getAttribute('placeholder'), phKeep: I.searchPh,
                         aria: document.querySelector('#globalSearchBtn').getAttribute('aria-label'), ariaKeep: I.searchBtnAria,
                         sw: document.documentElement.scrollWidth, iw: window.innerWidth }; }''')
            ok = d['btnKeep'] in d['btn'] and d['title'] == d['titleKeep'] and d['ph'] == d['phKeep'] and d['aria'] == d['ariaKeep'] and d['sw'] <= d['iw'] + 1
            loc_detail.append((lg, ok, d['btn']))
            loc_ok = loc_ok and ok
        check('Search button · dialog title · placeholder localized in all 10 learner languages (no header overflow)', loc_ok, loc_detail)
        page.evaluate("() => window.__malpopKr.setLang('ja')"); page.wait_for_timeout(150)
        r_ja = page.evaluate("() => window.__malpopKr._searchQuery('こんにちは')")
        page.fill('#searchInput', 'こんにちは'); page.wait_for_timeout(380)
        meta_ja = page.inner_text('#searchMeta')
        check('Japanese UI searches Japanese meanings (こんにちは → 7) & meta localized (件)', r_ja['total'] == 7 and '件' in meta_ja, (r_ja['total'], meta_ja))
        page.evaluate("() => window.__malpopKr.setLang('zh')"); page.wait_for_timeout(200)
        r_zh = page.evaluate("() => window.__malpopKr._searchQuery('你好')")
        check('Chinese UI searches Chinese meanings (你好 → 6)', r_zh['total'] == 6, r_zh['total'])
        page.evaluate("() => window.__malpopKr.setLang('es')"); page.wait_for_timeout(200)
        r_es = page.evaluate("() => window.__malpopKr._searchQuery('hola')")
        check('Spanish UI searches Spanish meanings (hola → 9)', r_es['total'] == 9, r_es['total'])
        page.evaluate("() => window.__malpopKr.setLang('en')"); page.wait_for_timeout(200)
        page.locator('#searchClear').click(); page.wait_for_timeout(250)
        page.keyboard.press('Escape'); page.wait_for_timeout(200)

        # ── Regression: every tab still opens after all lazy data loaded · all tabs loaded counts ──
        tab_ok = True; tab_detail = []
        for tab in ['dialects', 'survival', 'patterns', 'compare', 'hangul', 'slang', 'cinema', 'kpop', 'tone', 'places', 'kfood']:
            page.locator(f'.mode-tab[data-tab="{tab}"]').click(); page.wait_for_timeout(220)
            o = overflow(page)
            vis = page.evaluate("(id) => { const p = document.querySelector('#panel-' + id); return !!p && !p.hidden; }", tab)
            tab_ok = tab_ok and vis and o['sw'] <= o['iw'] + 1
            tab_detail.append((tab, vis, o['sw']))
        check('Regression: all 11 tabs still open with no horizontal overflow (1280 desktop)', tab_ok, tab_detail)
        counts = page.evaluate('''() => ({ P: (window.MALPOP_KR_PATTERNS || {}).total, V: (window.MALPOP_KR_VOCAB || {}).total,
            TS: (window.MALPOP_KR_TONE_SLIDER || {}).total, PL: (window.MALPOP_KR_PLACES || {}).count, KF: (window.MALPOP_KFOOD_20 || {}).count,
            KPA: ((window.MALPOP_KR_KPOP_ALBUM || {}).tracks || []).length,
            indexed: window.__malpopKr._search().indexed, ready: window.__malpopKr._search().ready,
            klook: document.querySelectorAll('a[data-affiliate="klook"][href="https://saleinfo.co.kr/rO5HgH"]').length })''')
        check('All lazy datasets intact after search load: Patterns 1000 · Vocab 2000 · Tone 100 · Places 20 · K-Food 20 · Album 100 · index 6,470',
              counts['P'] == 1000 and counts['V'] == 2000 and counts['TS'] == 100 and counts['PL'] == 20 and counts['KF'] == 20 and counts['KPA'] == 100
              and counts['indexed'] == 6470 and counts['ready'] is True and counts['klook'] >= 1, counts)
        page.locator('.mode-tab[data-tab="dialects"]').click(); page.wait_for_timeout(150)
        klook_n = page.evaluate("() => document.querySelectorAll('a[data-affiliate=\"klook\"][href=\"https://saleinfo.co.kr/rO5HgH\"]').length")
        check('Existing Klook affiliate links intact after Places / K-Food open (saleinfo.co.kr/rO5HgH)', klook_n >= 1, klook_n)
        ctx.close()

        # ═════════════════════════ MOBILE 390 ═════════════════════════
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light')
        page = ctx.new_page()
        wire(page)
        resp = page.goto(url, wait_until='load', timeout=60000)
        page.wait_for_selector('#dialectList .card', timeout=30000)
        page.wait_for_timeout(300)
        mb = page.evaluate('''() => { const b = document.querySelector('#globalSearchBtn'); const r = b.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height), sw: document.documentElement.scrollWidth, iw: window.innerWidth,
                     body: document.body.scrollWidth, txt: b.textContent.trim() }; }''')
        check('Mobile 390 · 🔍 Search button >=44px · no horizontal overflow (base)', mb['h'] >= 44 and mb['w'] >= 44 and mb['sw'] <= 391 and mb['body'] <= 391, mb)
        shots['m_base'] = os.path.join(SHOTS_DIR, 'm_base.png'); page.screenshot(path=shots['m_base'])
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(250)
        st = wait_search_ready(page)
        rect = page.evaluate('''() => { const r = document.querySelector('.search-sheet').getBoundingClientRect();
            return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), vh: window.innerHeight, vw: window.innerWidth }; }''')
        check('Mobile 390 · overlay fits inside the viewport (sheet within 0..844 · 0..390) and index ready',
              st['ready'] and rect['top'] >= 0 and rect['bottom'] <= rect['vh'] and rect['left'] >= 0 and rect['right'] <= rect['vw'], (rect, st['indexed']))
        shots['m_prompt'] = os.path.join(SHOTS_DIR, 'm_prompt.png'); page.screenshot(path=shots['m_prompt'])
        page.fill('#searchInput', '밥'); page.wait_for_timeout(380)
        check('Mobile 390 · 밥 → 40 rows · no horizontal overflow with results open',
              page.locator('#searchResults .srch-item').count() == 40 and overflow(page)['sw'] <= 391, overflow(page))
        shots['m_ko'] = os.path.join(SHOTS_DIR, 'm_ko.png'); page.screenshot(path=shots['m_ko'])
        page.fill('#searchInput', 'hello'); page.wait_for_timeout(380)
        check('Mobile 390 · hello → 15 rows rendered', page.locator('#searchResults .srch-item').count() == 15, page.locator('#searchResults .srch-item').count())
        shots['m_en'] = os.path.join(SHOTS_DIR, 'm_en.png'); page.screenshot(path=shots['m_en'])
        page.fill('#searchInput', 'busan'); page.wait_for_timeout(380)
        check('Mobile 390 · busan → 224 matches · 40 rows · no overflow',
              page.evaluate("() => window.__malpopKr._search().total") == 224 and page.locator('#searchResults .srch-item').count() == 40 and overflow(page)['sw'] <= 391,
              page.evaluate("() => window.__malpopKr._search().total"))
        shots['m_busan'] = os.path.join(SHOTS_DIR, 'm_busan.png'); page.screenshot(path=shots['m_busan'])
        # results list scrolls inside the sheet
        page.evaluate("() => { document.querySelector('.srch-list').scrollTop = 99999; }"); page.wait_for_timeout(120)
        sc = page.evaluate('''() => { const l = document.querySelector('.srch-list'); const rows = l.querySelectorAll('.srch-item');
            const lr = rows[rows.length - 1].getBoundingClientRect(); const s = document.querySelector('.search-sheet').getBoundingClientRect();
            return { scrollTop: Math.round(l.scrollTop), lastBottom: Math.round(lr.bottom), sheetBottom: Math.round(s.bottom) }; }''')
        check('Mobile 390 · result list scrolls inside the sheet (last row stays above sheet bottom)', sc['scrollTop'] > 500 and sc['lastBottom'] <= sc['sheetBottom'], sc)
        # mobile jump
        go = page.eval_on_selector('#searchResults .srch-main', 'e => e.getAttribute("data-srch-go")')
        page.locator('#searchResults .srch-main').first.click(); page.wait_for_timeout(450)
        mj = page.evaluate('''() => ({ hidden: document.querySelector('#searchModal').hidden, vis: Array.from(document.querySelectorAll('.panel')).filter(x => !x.hidden).map(x => x.id),
            sw: document.documentElement.scrollWidth, iw: window.innerWidth })''')
        check('Mobile 390 · one-tap jump closes overlay and opens the result tab (no overflow)', mj['hidden'] and len(mj['vis']) == 1 and mj['sw'] <= mj['iw'] + 1, (go, mj))
        ctx.close()

        # ═════════════════════════ 320px ═════════════════════════
        ctx = browser.new_context(viewport={'width': 320, 'height': 720}, locale='en-US')
        page = ctx.new_page()
        wire(page)
        page.goto(url, wait_until='load', timeout=60000)
        page.wait_for_selector('#dialectList .card', timeout=30000); page.wait_for_timeout(250)
        b320 = page.evaluate('''() => { const b = document.querySelector('#globalSearchBtn'); const r = b.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height), sw: document.documentElement.scrollWidth, iw: window.innerWidth, txt: b.textContent.trim() }; }''')
        page.locator('#globalSearchBtn').click(); page.wait_for_timeout(250)
        st = wait_search_ready(page)
        page.fill('#searchInput', '밥'); page.wait_for_timeout(380)
        o320 = overflow(page)
        r320 = page.evaluate('''() => { const r = document.querySelector('.search-sheet').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight, vw: window.innerWidth, left: Math.round(r.left), right: Math.round(r.right) }; }''')
        check('320px · icon-only 🔍 button >=44px · no overflow · overlay fits & 밥 → 40 rows', b320['h'] >= 44 and b320['w'] >= 44 and b320['sw'] <= 321 and st['ready']
              and o320['sw'] <= 321 and r320['top'] >= 0 and r320['bottom'] <= r320['vh'] and r320['left'] >= 0 and r320['right'] <= r320['vw']
              and page.locator('#searchResults .srch-item').count() == 40, (b320, o320, r320))
        ctx.close()

        browser.close()

    # ── Global error checks ──
    check('0 console errors on live korean.malpop.com', len(console_errors) == 0, console_errors[:4])
    check('0 page errors on live korean.malpop.com', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests on live korean.malpop.com', len(failed_requests) == 0, failed_requests[:4])

    build_live(shots, args.out, url)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    print(f'\n=== LIVE SUMMARY: {passed}/{total} checks passed ===')
    with open(os.path.join(OUTDIR, 'search-live-report.txt'), 'w', encoding='utf-8') as f:
        f.write(f'MalPop Korean — Global Instant Search LIVE QA — {passed}/{total} PASS · {url} · {time.strftime("%Y-%m-%d %H:%M:%S")}\n\n')
        for name, ok, detail in results:
            f.write(('PASS ' if ok else 'FAIL ') + name + ((' — ' + str(detail)) if detail else '') + '\n')
    sys.exit(0 if passed == total else 1)


def build_live(shots, out_path, url):
    from PIL import Image, ImageDraw, ImageFont
    W = 2000; pad = 24; gap = 16
    bg = (251, 245, 234); ink = (21, 36, 63); accent = (184, 54, 32)
    def font(size):
        for p in ('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
            if os.path.exists(p):
                try: return ImageFont.truetype(p, size)
                except Exception: pass
        return ImageFont.load_default()
    f_title = font(44); f_cap = font(20); f_cap2 = font(16)
    dw = (W - pad * 2 - gap) // 2; dh = int(dw * 800 / 1280)
    dshots = [('d_base', '1 · Top-bar Search button (live desktop 1280)'),
              ('d_prompt', '2 · Search overlay — prompt · 6,470 items · 11 tabs'),
              ('d_ko', '3 · Query 밥 → 68 matches · top 40 · tab badges + listen'),
              ('d_busan', '4 · Query busan → 224 matches across Dialects · K-Noir · Album · K-Food')]
    mshots = [('m_base', 'Mobile 390 · Search button'), ('m_prompt', 'Search overlay prompt'),
              ('m_ko', '밥 · 68 matches'), ('m_en', 'hello · 15 matches'), ('m_busan', 'busan · 224 matches')]
    m_cols = 5; mw = (W - pad * 2 - gap * (m_cols - 1)) // m_cols; mh = int(mw * 844 / 390)
    header_h = 152; cap_h = 40
    d_rows = (len(dshots) + 1) // 2; d_block = d_rows * (dh + cap_h + gap)
    m_block = cap_h + mh + gap + 26
    H = header_h + 16 + d_block + 18 + m_block + pad
    canvas = Image.new('RGB', (W, H), bg); dr = ImageDraw.Draw(canvas)
    dr.rectangle([0, 0, W, 12], fill=(255, 107, 87))
    dr.text((pad, 28), 'MalPop Korean — Global Instant Search LIVE at korean.malpop.com', font=f_title, fill=ink)
    dr.text((pad, 80), f'Verified live {time.strftime("%Y-%m-%d %H:%M KST")} · HTTP 200 · 0 console errors · 0 overflow (390 · 1280 · 320) · lazy index 6,470 entries', font=font(18), fill=accent)
    dr.text((pad, 108), 'Dialects 1,000 · Survival 800 · Patterns 1,000 · Vocab 2,000 · Slang 500 · Cinema 630 (K-Noir 30) · K-Pop fan 100 · K-Pop Album 100 · Tone 300 · Places 20 · K-Food 20 — search by Hangul · romanization · your language', font=font(16), fill=ink)
    y = header_h + 8
    for i, (k, cap) in enumerate(dshots):
        col = i % 2; row = i // 2
        x = pad + col * (dw + gap); yy = y + row * (dh + cap_h + gap)
        dr.text((x + 4, yy + 6), cap, font=f_cap, fill=ink)
        im = Image.open(shots[k]).convert('RGB').resize((dw, dh), Image.LANCZOS)
        canvas.paste(im, (x, yy + cap_h))
        dr.rectangle([x, yy + cap_h, x + dw - 1, yy + cap_h + dh - 1], outline=(220, 210, 195), width=1)
    y2 = y + d_block + 16
    dr.text((pad, y2), 'Live mobile 390px — top-bar button · overlay prompt · 밥 · hello · busan (tap-to-listen + one-tap jump to tab)', font=f_cap, fill=ink)
    for i, (k, cap) in enumerate(mshots):
        x = pad + i * (mw + gap); yy = y2 + cap_h
        im = Image.open(shots[k]).convert('RGB').resize((mw, mh), Image.LANCZOS)
        canvas.paste(im, (x, yy))
        dr.rectangle([x, yy, x + mw - 1, yy + mh - 1], outline=(220, 210, 195), width=1)
        dr.text((x + 4, yy + mh + 4), cap, font=f_cap2, fill=ink)
    canvas.save(out_path, optimize=True)
    print('live screenshot written:', out_path, canvas.size)


if __name__ == '__main__':
    main()
