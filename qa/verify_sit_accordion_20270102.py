#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🧳 MalPop Korean · Wave 3 — Survival v3.0 · 검색창 + 1줄 카테고리 아코디언 UX (2027-01-02)

  A. static
     · sit-accordion.js · sit-accordion.css 존재 · index.html 이 css/js?v=20270102acc1 로드
     · SITE_GROUPS: korean 의 26개 상황 카테고리를 100% 한 번씩 (중복 0 · 누락 0) → 8개 묶음 (+ ⭐ 저장됨 행)
     · 11개 UI 언어(ko·ja·zh·es·vi·th·fr·de·id·pt·en) 그룹명·1줄 요약·검색결과·빈 결과·⭐ 저장 문구 모두 존재 (하드코딩 0)
     · index.html: #sitSearchInput · #sitSearchClear · #sitAccordion · #sitSearchPanel · 🎧 핸즈프리
                   · 🚨 긴급번호(#emgBar) · 🖼️ 비상 배경화면(#wgCard) 유지 · 옛 #catPills/#catBanner/#survivalList 제거
     · app.js: renderSurvival → MalPopSitAcc.render 위임 · _survCard/_survSaved/exports · ⭐ toggleSurvSaved
     · B2_AUDIO_MAP · audio/ · audio/b2_map.json 무변경 (git diff) · 타사 이름 0건
  B. Playwright LOCAL(로컬 http) / --live(https://korean.malpop.com/)
     · 390×844 모바일 · 1280×800 데스크톱 · 검색창 + 카테고리 9줄(8+⭐) 전부 보임 · 기본 전체 접힘
     · 접힘 높이(전 → 후) · 펼침(1개만) → 하위 상황 칩 → 카드 12 → 더 보기 24 → 접힘
     · 검색 즉시 결과(한글 '아메리카노' · 'cafe') · 상황 칩 점프 · 빈 결과 · × 지우기 · 더 보기
     · ja/zh UI 전환: 그룹명·칩·placeholder·빈 결과 모두 해당 언어 (영어/한국어 혼입 0)
     · ⭐ 저장 → 저장됨 행 · PRO 잠금 모달 · 🔊 재생(SAMPLE MP3) · 🎧 핸즈프리 · WHY 3칩 · Commute · 문화·금기
       · Tone 슬라이더 · 통합검색 · ↑ 맨 위로 유지
     · 콘솔 에러 0 · 가로 오버플로 0

usage: python3 qa/verify_sit_accordion_20270102.py [--live] [--out FILE] [--shots DIR]
"""
import functools, http.server, json, os, re, socketserver, subprocess, sys, threading, time, urllib.request

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/sysroot/usr/lib/x86_64-linux-gnu')
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/workspace/.cache/ms-playwright')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
SITE = 'korean'
LIVE = '--live' in sys.argv
WORK = '/workspace/work-sit-accordion-wave3'
os.makedirs(WORK, exist_ok=True)
OUT = os.path.join(WORK, 'qa_acc_korean_%s.json' % ('live' if LIVE else 'local'))
SHOTS = os.path.join(WORK, 'shots_korean_%s' % ('live' if LIVE else 'local'))
for i, a in enumerate(sys.argv):
    if a == '--out' and i + 1 < len(sys.argv): OUT = sys.argv[i + 1]
    if a == '--shots' and i + 1 < len(sys.argv): SHOTS = sys.argv[i + 1]
os.makedirs(SHOTS, exist_ok=True)

VER_JS = 'sit-accordion.js?v=20270102acc1'
VER_CSS = 'sit-accordion.css?v=20270102acc1'
LANGS11 = ['ko', 'ja', 'zh', 'es', 'vi', 'th', 'fr', 'de', 'id', 'pt', 'en']
API = '__malpopKr'

CFG = {
    'locale': 'en-US', 'lang': 'en', 'total': 1800, 'cats': 26,
    'before': {'390x844': 9931, '1280x800': 5893},
    'first': {'en': 'Arrival & first steps', 'ja': '到着・最初の手続き', 'zh': '抵达与入境手续'},
    'app_ver': 'app.js?v=20270102p0sample5',
    'kept': ['id="emgBar"', 'id="wgCard"', 'data-hf-open="1"', 'id="proModal"'],
    'zh_more': '显示更多',
    'cats_expected': ['cafe', 'travel', 'drama', 'flirting', 'polite', 'airport', 'hotel', 'store', 'emergency',
                      'nightlife', 'shopping', 'beauty', 'work', 'phone', 'sightseeing', 'hospital', 'bank',
                      'housing', 'parcels', 'cityhall', 'gym', 'campus', 'pets', 'car', 'telecom', 'camping'],
}
result = {'run': 'live' if LIVE else 'local', 'site': SITE, 'checks': [], 'facts': {}, 'console': [], 'pageerrors': []}


def check(name, ok, detail=None):
    ok = bool(ok)
    result['checks'].append({'name': name, 'ok': ok, 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + ('' if detail is None else '  ' + str(detail)[:180]), flush=True)
    return ok


def read(p):
    return open(p, encoding='utf-8').read()


def js_data(src, varname):
    m = re.search(r'var ' + re.escape(varname) + r' = (\{.*?\});\n', src, re.S)
    assert m, varname
    return json.loads(m.group(1))


# ───────────── A. static ─────────────
def static_checks():
    js_p = os.path.join(REPO, 'sit-accordion.js')
    css_p = os.path.join(REPO, 'sit-accordion.css')
    check('static.files.exist', os.path.exists(js_p) and os.path.exists(css_p))
    js = read(js_p); css = read(css_p)
    idx = read(os.path.join(REPO, 'index.html'))
    app = read(os.path.join(REPO, 'app.js'))

    sg = js_data(js, 'SITE_GROUPS')
    gt = js_data(js, 'GROUP_TEXT_ALL')
    ui = js_data(js, 'UI')
    groups = sg[SITE]
    keys = [g['key'] for g in groups]
    all_cats = [c for g in groups for c in g['cats']]
    check('static.groups.8', len(groups) == 8 and len(set(keys)) == 8 and keys == ['arrive', 'stay', 'food', 'move', 'shop', 'help', 'fun', 'daily'], keys)
    check('static.groups.cats_covered_once', len(all_cats) == len(set(all_cats)) == len(CFG['cats_expected'])
          and set(all_cats) == set(CFG['cats_expected']), [len(all_cats), len(set(all_cats)), len(CFG['cats_expected'])])

    miss = []
    for l in LANGS11:
        if l not in gt.get(SITE, {}): miss.append('%s:site' % l); continue
        for k in keys:
            row = gt[SITE][l].get(k)
            if not row or len(row) != 2 or not row[0] or not row[1]: miss.append('%s:%s' % (l, k))
        for k in ['all', 'catAria', 'searchAria', 'chipsAria', 'panelAria', 'resTitle', 'resCount', 'resCatsAria',
                  'emptyTitle', 'emptyBody', 'resNone', 'savedName', 'savedSub', 'moreBtn', 'emptySaved', 'emptyCat',
                  'searchPh', 'clearAria', 'starAria', 'starAriaOn', 'starToastOn', 'starToastOff']:
            if not ui.get(l, {}).get(k): miss.append('%s:ui.%s' % (l, k))
    check('static.i18n.11langs.complete', not miss, miss[:8])
    bad = [l + ':' + k for l in LANGS11 for k in keys if not str(gt[SITE][l][k][1]).endswith('…')]
    check('static.i18n.subs_ellipsis', not bad, bad[:5])
    same = [k for k in ['all', 'chipsAria', 'resTitle', 'resCount', 'emptyTitle', 'emptyBody', 'savedSub'] if ui['ko'][k] == ui['ja'][k]]
    check('static.i18n.ko_ne_ja', not same, same)
    names_by_lang = {l: gt[SITE][l]['arrive'][0] for l in LANGS11}
    check('static.i18n.names_distinct', len(set(names_by_lang.values())) >= 10, names_by_lang)
    check('static.js.api', all(x in js for x in ['function renderSearch(', 'function renderPanel(', 'function buildItem(',
                                                  'function currentItems(', 'function initSearchInput(', 'window.MalPopSitAcc =']))
    check('static.js.site', ("var SITE = 'korean';" % ()) in js and 'window.__malpopKr;' in js)
    check('static.js.no_leftovers', all(x not in js for x in ['MalPopDE', 'MalPopES', 'MalPopEN', 'API.state', 'syncState']))
    check('static.css.tokens', all(x in css for x in ['var(--card)', 'var(--ink)', 'var(--line)', 'var(--sand)', 'grid-template-rows:0fr',
                                                      'grid-template-rows:1fr', 'text-overflow:ellipsis']))
    check('static.css.no_accent_tokens', '--accent-' not in css and 'var(--pink)' not in css and 'var(--violet)' not in css)
    check('static.css.accordion', '#sitAccordion' in css and '.sit-item.open > .sit-panel{grid-template-rows:1fr}' in css
          and '.sit-tag{' in css and '.card-top .star-btn{' in css)

    # index.html
    check('static.index.css_js', VER_CSS in idx and VER_JS in idx and 'commute.js?v=20270102cm3' in idx)
    check('static.index.search_box', 'id="sitSearchInput"' in idx and 'id="sitSearchClear"' in idx)
    check('static.index.accordion', 'id="sitAccordion"' in idx and 'id="sitSearchPanel"' in idx)
    check('static.index.old_list_removed', 'id="catPills"' not in idx and 'id="catBanner"' not in idx
          and 'id="survivalList"' not in idx and 'id="survivalMore"' not in idx and 'id="survivalCount"' not in idx)
    check('static.index.kept', all(x in idx for x in CFG['kept']), [x for x in CFG['kept'] if x not in idx])
    order_tokens = ['id="panel-survival"', 'class="sit-search"', 'id="sitAccordion"', 'id="sitSearchPanel"',
                    'data-hf-open="1"', 'id="emgBar"', 'id="wgCard"']
    order = [idx.find(x) for x in order_tokens]
    check('static.index.order', all(x > 0 for x in order) and order == sorted(order), order)
    surv_panel = idx[idx.find('id="panel-survival"'):idx.find('id="panel-patterns"')]
    check('static.index.hf_once', surv_panel.count('data-hf-open="1"') == 1)

    # app.js
    check('static.app.delegate', 'window.MalPopSitAcc.render()' in app)
    check('static.app.exports', all(x in app for x in ['_survCard: survCardHTML', '_survSavedCount: survSavedCount',
                                                       'survival: function () { return S; }', '_survSaved: readSurvSaved']))
    check('static.app.star', 'function toggleSurvSaved(' in app and "tgt.closest('[data-star]')" in app
          and 'data-star="' in app and 'LS_SURV_SAVED' in app)
    check('static.app.hf_current', 'MalPopSitAcc.currentItems' in app)
    check('static.app.dead_pills_removed', "tgt.closest('#catPills .pill')" not in app and "getElementById('catPills')" not in app)

    # B2_AUDIO_MAP · audio/ 무변경 (git)
    r = subprocess.run(['git', '-C', REPO, 'diff', '-U0', 'HEAD', '--', 'app.js'], capture_output=True, text=True)
    touched = [l for l in r.stdout.split('\n') if (l.startswith('+') or l.startswith('-')) and not l.startswith('+++') and not l.startswith('---')]
    check('static.audio_map_untouched', not any(('B2_AUDIO_MAP' in l or 'B2_AUDIO_BASE' in l or 'b2AudioMap' in l or 'b2AudioBase' in l) for l in touched), len(touched))
    r2 = subprocess.run(['git', '-C', REPO, 'diff', '--name-only', 'HEAD', '--', 'audio/'], capture_output=True, text=True)
    check('static.audio_dir_untouched', not r2.stdout.strip(), r2.stdout.strip()[:80])
    check('static.app_version_same', CFG['app_ver'] in idx)
    # 26 categories in data are all covered by the 8 groups (live data files)
    ds = read(os.path.join(REPO, 'data-survival.js')) + read(os.path.join(REPO, 'data-survival-ext3k.js'))
    data_cats = re.findall(r'"id":"([a-z]+)","icon":"[^"]+","tint"', ds)
    check('static.data.cats_26_match_groups', len(data_cats) == 26 and set(data_cats) == set(all_cats), [len(data_cats), len(set(data_cats) & set(all_cats))])

    banned = ['Duolingo', '듀오링고', 'Babbel', 'Rosetta', 'Busuu', 'Memrise', 'Quizlet', '카카오', 'Kakao']
    hit = [(f, b) for f in ['sit-accordion.js', 'sit-accordion.css'] for b in banned if b in read(os.path.join(REPO, f))]
    check('static.banned_names.0', not hit, hit[:5])


# ───────────── local server ─────────────
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def serve_local():
    handler = functools.partial(Quiet, directory=REPO)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/index.html' % port


HOOK = """
(() => {
  window.__speaks = []; window.__plays = [];
  try {
    const orig = window.speechSynthesis && window.speechSynthesis.speak;
    if (window.speechSynthesis && orig) window.speechSynthesis.speak = function (u) { window.__speaks.push(String(u && u.text || '')); return orig.apply(this, arguments); };
  } catch (e) {}
  try {
    const op = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { try { window.__plays.push({ src: String(this.src || this.currentSrc || ''), rate: Number(this.playbackRate || 1) }); } catch (e) {} return op.apply(this, arguments); };
  } catch (e) {}
})();
"""

WAIT_LOADED = "() => { try { return window.__malpopKr.survival().items.length; } catch (e) { return 0; } }"


def wait_survival(pg, want=1800, tries=60):
    for _ in range(tries):
        try:
            n = pg.evaluate(WAIT_LOADED)
            if n >= want: return n
        except Exception:
            pass
        pg.wait_for_timeout(500)
    return 0


# ───────────── B. Playwright ─────────────
def run_playwright(base):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'])
        # ───────── mobile 390×844 ─────────
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale=CFG['locale'])
        ctx.add_init_script(HOOK)
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: (errs.append(m.text), result['console'].append(m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: (errs.append(str(e)), result['pageerrors'].append(str(e))))
        pg.goto(base, wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(1200 if not LIVE else 2200)
        pg.evaluate("window.__malpopKr.setTab('survival')")
        loaded = wait_survival(pg, CFG['total'])
        pg.wait_for_timeout(900)
        result['facts']['loaded_items'] = loaded

        f = pg.evaluate("""() => {
          const acc = document.getElementById('sitAccordion');
          const items = [...acc.querySelectorAll('.sit-item')];
          const rows = items.map(i => i.querySelector('.sit-row'));
          const inp = document.getElementById('sitSearchInput');
          const s = window.__malpopKr.survival();
          return {
            total: s.items.length, cats: s.categories.length,
            docH: document.documentElement.scrollHeight, vh: innerHeight,
            items: items.length, keys: items.map(i => i.dataset.group),
            names: items.map(i => i.querySelector('.sit-name').textContent),
            subs: items.map(i => i.querySelector('.sit-sub').textContent),
            ns: items.map(i => parseInt(i.querySelector('.sit-n').textContent.replace(/,/g, ''), 10)),
            open: document.querySelectorAll('.sit-item.open').length,
            cards: document.querySelectorAll('#panel-survival .surv-card').length,
            rowHs: rows.map(r => Math.round(r.getBoundingClientRect().height)),
            accH: Math.round(acc.getBoundingClientRect().height),
            ph: inp ? inp.placeholder : '', phApi: window.MalPopSitAcc.t('searchPh'),
            clearHidden: document.getElementById('sitSearchClear').hidden,
            lang: window.__malpopKr.getLang(),
            overflowX: document.documentElement.scrollWidth - innerWidth,
            site: window.MalPopSitAcc.site
          };
        }""")
        result['facts']['m.collapsed'] = f
        check('pw.m.site', f['site'] == SITE, f['site'])
        check('pw.m.total', f['total'] == CFG['total'] and f['cats'] == CFG['cats'], (f['total'], f['cats']))
        check('pw.m.rows9_collapsed', f['items'] == 9 and f['keys'][:8] == ['arrive', 'stay', 'food', 'move', 'shop', 'help', 'fun', 'daily']
              and f['keys'][8] == '__saved' and f['open'] == 0 and f['cards'] == 0, f['keys'])
        check('pw.m.group_sum_equals_total', sum(f['ns'][:8]) == CFG['total'] and min(f['ns'][:8]) > 0, f['ns'])
        check('pw.m.rows_single_line', all(h <= 58 for h in f['rowHs']), f['rowHs'])
        check('pw.m.subs_ellipsis', all(s.endswith('…') and len(s) >= 8 for s in f['subs']), f['subs'][:3])
        check('pw.m.placeholder_i18n', bool(f['ph']) and f['ph'] == f['phApi'], (f['ph'], f['phApi']))
        check('pw.m.lang_default', f['lang'] == CFG['lang'], f['lang'])
        check('pw.m.no_overflow_x', f['overflowX'] == 0, f['overflowX'])
        before = CFG['before']['390x844']
        result['facts']['m.before_docH'] = before
        check('pw.m.docH.compressed', f['docH'] < before * 0.5, '%d -> %d (-%.1f%%)' % (before, f['docH'], 100 * (1 - f['docH'] / before)))
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_m390.png'))

        # 첫 화면: 스티키 탭바 바로 아래로 검색창을 맞추면 카테고리 9줄이 한 화면에
        pg.evaluate("""() => { const box = document.querySelector('#panel-survival .sit-search');
          window.scrollTo(0, Math.max(0, box.getBoundingClientRect().top + scrollY - 112)); }""")
        pg.wait_for_timeout(600)
        vis = pg.evaluate("""() => { const rows = [...document.querySelectorAll('#sitAccordion .sit-row')]; const vh = innerHeight;
          const bar = document.querySelector('.tabs-wrap'); const cs = getComputedStyle(bar);
          let bt = 0; if (!bar.classList.contains('is-hidden') && cs.position === 'sticky') bt = Math.max(0, Math.round(bar.getBoundingClientRect().bottom));
          const inp = document.getElementById('sitSearchInput'); const ir = inp.getBoundingClientRect();
          return { vis: rows.filter(r => { const b = r.getBoundingClientRect(); return b.top >= bt - 2 && b.bottom <= vh + 1; }).length,
                   barBottom: bt, inpTop: Math.round(ir.top), inpVis: ir.top >= bt - 2 && ir.bottom <= vh,
                   rowsBottom: Math.round(rows[rows.length - 1].getBoundingClientRect().bottom) }; }""")
        result['facts']['m.firstscreen'] = vis
        check('pw.m.firstscreen.search+rows9', vis['vis'] >= 9 and vis['inpVis'], vis)
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_m390_screen.png'))

        # 모바일 스크롤 UX 유지: ↑ 맨 위로
        pg.evaluate("window.scrollTo(0, 900)"); pg.wait_for_timeout(700)
        st = pg.evaluate("() => { const t = document.getElementById('stTop') || document.getElementById('toTop'); return { id: t ? t.id : null, exists: !!t, show: !!(t && t.classList.contains('show')) }; }")
        check('pw.m.scrollux.to_top', st['exists'] and st['show'], st)
        pg.evaluate("window.scrollTo(0, 0)"); pg.wait_for_timeout(400)

        # 펼침 (하위 상황 5개인 그룹 = shop: All + 4)
        grp = 'shop'
        pg.locator('#sitAccordion .sit-item[data-group="%s"] .sit-row' % grp).scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        pg.locator('#sitAccordion .sit-item[data-group="%s"] .sit-row' % grp).click()
        pg.wait_for_timeout(900)
        o = pg.evaluate("""() => { const it = document.querySelector('#sitAccordion .sit-item[data-group="shop"]');
          const pn = it.querySelector('.sit-panel'); const pin = it.querySelector('.sit-panel-in');
          return { open: document.querySelectorAll('.sit-item.open').length, aria: it.querySelector('.sit-row').getAttribute('aria-expanded'),
            inert: pn.inert, vis: getComputedStyle(pin).visibility, cards: it.querySelectorAll('.surv-card').length,
            chips: [...it.querySelectorAll('.sit-tag')].map(c => c.textContent.trim()),
            chipOn: it.querySelector('.sit-tag.on') ? it.querySelector('.sit-tag.on').textContent.trim() : '',
            more: it.querySelector('.sit-more') ? it.querySelector('.sit-more').textContent : '',
            st: window.MalPopSitAcc.getState(),
            overflowX: document.documentElement.scrollWidth - innerWidth }; }""")
        result['facts']['m.open_shop'] = o
        check('pw.m.open.one_only', o['open'] == 1 and o['aria'] == 'true' and o['inert'] is False and o['vis'] == 'visible', o['aria'])
        check('pw.m.open.cards12', o['cards'] == 12, o['cards'])
        check('pw.m.open.chips', len(o['chips']) == 5 and o['chipOn'] == o['chips'][0], o['chips'])
        check('pw.m.open.more', o['more'] != '' and re.search(r'\d', o['more']) is not None, o['more'])
        check('pw.m.open.no_overflow_x', o['overflowX'] == 0, o['overflowX'])
        pg.screenshot(path=os.path.join(SHOTS, 'open_m390.png'))

        # 하위 상황 칩 전환 (2번째 칩 = shopping)
        chip2 = pg.evaluate("""() => { const c = document.querySelectorAll('#sitAccordion .sit-item.open .sit-tag')[1]; return c ? { tag: c.getAttribute('data-tag'), n: parseInt(c.querySelector('.sit-tag-n').textContent.replace(/,/g, ''), 10) } : null; }""")
        pg.locator('#sitAccordion .sit-item.open .sit-tag').nth(1).click()
        pg.wait_for_timeout(700)
        o2 = pg.evaluate("""() => ({ cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-tag.on').getAttribute('data-tag'),
          st: window.MalPopSitAcc.getState(), cur: (window.MalPopSitAcc.currentItems() || []).length,
          chipTag: null })""")
        o2['chipTag'] = chip2['tag']
        check('pw.m.chip.filter', o2['chipOn'] == chip2['tag'] and o2['cards'] == min(12, chip2['n']) and o2['st']['sub'] == chip2['tag']
              and o2['cur'] == chip2['n'], (o2, chip2))

        # 전체 칩 → 더 보기 24장
        pg.locator('#sitAccordion .sit-item.open .sit-tag').nth(0).click(); pg.wait_for_timeout(600)
        pg.locator('#sitAccordion .sit-item.open .sit-more').click(); pg.wait_for_timeout(700)
        n24 = pg.evaluate("""() => ({ cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          pages: window.MalPopSitAcc.getState().pages, more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '' })""")
        check('pw.m.more.24', n24['cards'] == 24 and n24['pages'] == 2, n24)

        # 다른 그룹 열면 기존 닫힘
        pg.locator('#sitAccordion .sit-item[data-group="stay"] .sit-row').click(); pg.wait_for_timeout(800)
        o3 = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          shopInert: document.querySelector('#sitAccordion .sit-item[data-group="shop"] .sit-panel').inert,
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          st: window.MalPopSitAcc.getState() })""")
        check('pw.m.accordion.exclusive', o3['open'] == ['stay'] and o3['shopInert'] is True and o3['cards'] == 12 and o3['st']['pages'] == 1, o3)

        # 접힘
        pg.locator('#sitAccordion .sit-item.open .sit-row').click(); pg.wait_for_timeout(700)
        o4 = pg.evaluate("""() => ({ open: document.querySelectorAll('.sit-item.open').length, accH: Math.round(document.getElementById('sitAccordion').getBoundingClientRect().height),
          st: window.MalPopSitAcc.getState() })""")
        check('pw.m.collapse.back', o4['open'] == 0 and o4['accH'] <= 56 * 9 + 24 and o4['st']['open'] is None, o4)

        # 검색 ① 한글 원문 '아메리카노' → 즉시 결과
        pg.evaluate("window.scrollTo(0, document.querySelector('#panel-survival .sit-search').getBoundingClientRect().top + scrollY - 110)"); pg.wait_for_timeout(300)
        pg.fill('#sitSearchInput', '아메리카노'); pg.wait_for_timeout(1000)
        s = pg.evaluate("""() => ({ accHidden: document.getElementById('sitAccordion').hidden, panelShown: !document.getElementById('sitSearchPanel').hidden,
          head: document.querySelector('.sit-res-head b') ? document.querySelector('.sit-res-head b').textContent : '',
          n: document.querySelector('.sit-res-n') ? document.querySelector('.sit-res-n').textContent : '',
          cards: document.querySelectorAll('#sitSearchPanel .surv-card').length,
          firstKo: document.querySelector('#sitSearchPanel .surv-card .hangul') ? document.querySelector('#sitSearchPanel .surv-card .hangul').textContent : '',
          clearShown: !document.getElementById('sitSearchClear').hidden, st: window.MalPopSitAcc.getState(),
          overflowX: document.documentElement.scrollWidth - innerWidth })""")
        result['facts']['m.search_hangul'] = s
        check('pw.m.search.hangul', s['accHidden'] and s['panelShown'] and '아메리카노' in s['head'] and s['cards'] >= 1 and s['cards'] <= 12
              and '아메리카노' in s['firstKo'] and s['clearShown'], (s['head'], s['n'], s['cards']))
        check('pw.m.search.hangul.no_overflow_x', s['overflowX'] == 0, s['overflowX'])
        pg.screenshot(path=os.path.join(SHOTS, 'search_ko_m390.png'))

        # 검색 ② 'cafe' → 상황 칩 + 문장 결과 + 더 보기 24
        pg.fill('#sitSearchInput', 'cafe'); pg.wait_for_timeout(1000)
        sc = pg.evaluate("""() => ({ cats: [...document.querySelectorAll('#sitSearchPanel .sit-tag')].map(c => c.textContent.trim()),
          cards: document.querySelectorAll('#sitSearchPanel .surv-card').length,
          more: document.querySelector('#sitSearchPanel .sit-more') ? document.querySelector('#sitSearchPanel .sit-more').textContent : '',
          n: document.querySelector('.sit-res-n') ? document.querySelector('.sit-res-n').textContent : '' })""")
        result['facts']['m.search_cafe'] = sc
        check('pw.m.search.instant', len(sc['cats']) >= 1 and sc['cards'] == 12 and sc['more'] != '' and 'phrases' in sc['n'], (sc['n'], sc['cats'][:3], sc['cards']))
        pg.screenshot(path=os.path.join(SHOTS, 'search_m390.png'))
        pg.locator('#sitSearchPanel .sit-more').click(); pg.wait_for_timeout(700)
        n24s = pg.evaluate("document.querySelectorAll('#sitSearchPanel .surv-card').length")
        check('pw.m.search.more24', n24s == 24, n24s)

        # 결과 칩 → 해당 카테고리 열림 + 검색 지우기
        cj = pg.evaluate("""() => { const c = document.querySelector('#sitSearchPanel .sit-tag'); return { g: c.getAttribute('data-group'), tag: c.getAttribute('data-tag') }; }""")
        pg.locator('#sitSearchPanel .sit-tag').first.click(); pg.wait_for_timeout(1000)
        s2 = pg.evaluate("""() => ({ q: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden,
          open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          chipOn: document.querySelector('#sitAccordion .sit-item.open .sit-tag.on') ? document.querySelector('#sitAccordion .sit-item.open .sit-tag.on').getAttribute('data-tag') : '',
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length, st: window.MalPopSitAcc.getState() })""")
        check('pw.m.search.cat_jump', s2['q'] == '' and s2['accHidden'] is False and s2['open'] == [cj['g']] and s2['chipOn'] == cj['tag'] and s2['cards'] == 12, (s2, cj))

        # 빈 결과 + × 지우기
        pg.fill('#sitSearchInput', 'zzzzqqq'); pg.wait_for_timeout(700)
        e = pg.evaluate("""() => ({ empty: document.querySelector('.sit-empty') ? document.querySelector('.sit-empty').textContent : '',
          cards: document.querySelectorAll('#sitSearchPanel .surv-card').length,
          head: document.querySelector('.sit-res-head b') ? document.querySelector('.sit-res-head b').textContent : '' })""")
        check('pw.m.search.empty_state', 'zzzzqqq' in e['empty'] and e['cards'] == 0 and 'zzzzqqq' in e['head'], e['empty'][:60])
        pg.locator('#sitSearchClear').click(); pg.wait_for_timeout(700)
        e2 = pg.evaluate("""() => ({ v: document.getElementById('sitSearchInput').value, accHidden: document.getElementById('sitAccordion').hidden,
          clearHidden: document.getElementById('sitSearchClear').hidden, rows: document.querySelectorAll('#sitAccordion .sit-item').length,
          open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group) })""")
        check('pw.m.search.clear_btn', e2['v'] == '' and e2['accHidden'] is False and e2['clearHidden'] is True and e2['rows'] == 9 and e2['open'] == ['food'], e2)

        # ⭐ 저장 → 저장됨 행 (지금 열린 food 안의 첫 카드는 free → 별 버튼 있음)
        sv = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          star: !!document.querySelector('#sitAccordion .sit-item.open .star-btn') })""")
        assert sv['star'], sv
        pg.locator('#sitAccordion .sit-item.open .star-btn').first.click(); pg.wait_for_timeout(800)
        sv = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length,
          on: document.querySelectorAll('#sitAccordion .sit-item.open .star-btn.is-on').length,
          nSaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-n').textContent,
          saved: Object.keys(window.__malpopKr._survSaved()).length, ls: localStorage.getItem('malpop_kr_surv_saved_v1'),
          toast: (document.getElementById('toast') || {}).textContent || '' })""")
        check('pw.m.star.keeps_open', sv['open'] == ['food'] and sv['cards'] == 12 and sv['on'] == 1 and sv['nSaved'] == '1' and sv['saved'] == 1, sv)
        check('pw.m.star.persisted', sv['ls'] is not None and 'cafe-01' in sv['ls'] and len(sv['toast']) > 0, (sv['ls'], sv['toast']))
        pg.locator('#sitAccordion .sit-item[data-group="__saved"] .sit-row').click(); pg.wait_for_timeout(800)
        sv2 = pg.evaluate("""() => ({ open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          cards: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card').length })""")
        check('pw.m.saved_row', sv2['open'] == ['__saved'] and sv2['cards'] == 1, sv2)

        # PRO 잠금 모달 (게스트)
        pg.locator('#sitAccordion .sit-item[data-group="stay"] .sit-row').click(); pg.wait_for_timeout(800)
        lock = pg.evaluate("""() => ({ locked: document.querySelectorAll('#sitAccordion .sit-item.open .surv-card.is-locked').length })""")
        check('pw.m.guest.locked_cards', lock['locked'] > 0, lock)
        pg.locator('#sitAccordion .sit-item.open .surv-card.is-locked').first.click(); pg.wait_for_timeout(600)
        pm = pg.evaluate("() => ({ open: !document.getElementById('proModal').hidden })")
        check('pw.m.guest.pro_modal', pm['open'] is True, pm)
        pg.locator('#proModal .sheet-close').first.click(); pg.wait_for_timeout(400)

        # 🔊 재생 (SAMPLE 카드 → 오디오 또는 TTS)
        pg.locator('#sitAccordion .sit-item.open .surv-card:not(.is-locked) .act.act-primary').first.click(); pg.wait_for_timeout(1300)
        au = pg.evaluate("""() => ({ speaks: window.__speaks ? window.__speaks.length : 0, plays: window.__plays ? window.__plays.slice(-2) : [] })""")
        result['facts']['m.audio'] = au
        check('pw.m.card.audio_play', au['speaks'] > 0 or (len(au['plays']) > 0 and any('audio/' in x['src'] for x in au['plays'])), au)

        # 🎧 핸즈프리 (열린 그룹의 목록을 그대로 읽는다)
        exp_hf = pg.evaluate("window.MalPopSitAcc.currentItems().length")
        pg.locator('.sit-hf [data-hf-open]').first.click(); pg.wait_for_timeout(1000)
        hf = pg.evaluate("""() => { const h = window.__malpopKr._hf(); return { shown: !document.getElementById('hfBar').hidden, open: h.open, tab: h.tab, total: h.total, cur: h.cur ? h.cur.ko : '' }; }""")
        result['facts']['m.hf'] = hf
        check('pw.m.handsfree', hf['shown'] is True and hf['open'] is True and hf['tab'] == 'survival' and hf['total'] == exp_hf and exp_hf > 0 and bool(hf['cur']), (hf, exp_hf))
        pg.locator('#hfClose').click(); pg.wait_for_timeout(300)

        # 기존 기능 보존: WHY 3칩 · Commute · 문화·금기 · Tone · 통합검색 · ↑ 맨 위로 · 긴급번호 · 배경화면 · FOUC
        pres = pg.evaluate("""() => ({ why: document.querySelectorAll('.why-chip').length, commute: !!window.MalPopCommute,
          taboos: !!document.getElementById('panel-taboos'), tone: !!document.getElementById('panel-tone'),
          gsearch: !!document.getElementById('globalSearchBtn'), stTop: !!(document.getElementById('stTop') || document.getElementById('toTop')),
          fouc: !document.documentElement.classList.contains('mp-i18n-wait') && getComputedStyle(document.body).opacity === '1',
          emg: !!document.getElementById('emgBar') && document.getElementById('emgBar').getBoundingClientRect().height > 30,
          wg: !!document.getElementById('wgCard') && document.getElementById('wgCard').getBoundingClientRect().height > 30 })""")
        result['facts']['m.preserved'] = pres
        check('pw.m.preserved.why3', pres['why'] == 3, pres['why'])
        check('pw.m.preserved.others', pres['commute'] and pres['taboos'] and pres['tone'] and pres['gsearch'] and pres['stTop']
              and pres['fouc'] and pres['emg'] and pres['wg'], pres)

        # UI 언어 전환: ja → zh → 기본
        pg.evaluate("window.__malpopKr.setLang('ja')"); pg.wait_for_timeout(900)
        ja = pg.evaluate("""() => ({ names: [...document.querySelectorAll('#sitAccordion .sit-name')].map(n => n.textContent),
          subs: [...document.querySelectorAll('#sitAccordion .sit-sub')].map(n => n.textContent),
          ph: document.getElementById('sitSearchInput').placeholder, aria: document.querySelector('#panel-survival .sit-search').getAttribute('aria-label'),
          accAria: document.getElementById('sitAccordion').getAttribute('aria-label'),
          open: [...document.querySelectorAll('.sit-item.open')].map(i => i.dataset.group),
          chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-tag')].map(c => c.textContent.trim()),
          nsaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-name').textContent })""")
        result['facts']['m.ja'] = ja
        check('pw.m.lang.ja', ja['names'][0] == CFG['first']['ja'] and '検索' in ja['ph'] and '状況' in ja['aria'] and ja['nsaved'] == '保存済み',
              (ja['names'][:2], ja['ph'], ja['aria'], ja['nsaved']))
        check('pw.m.lang.ja.keeps_open', ja['open'] == ['stay'], ja['open'])
        allow = {'SIM', 'ATM', 'PRO', 'K', 'U'}
        lat = re.compile(r'[A-Za-z]{2,}')
        leaks = [x for x in ja['names'] + ja['subs'] + ja['chips'] for w in lat.findall(x) if w not in allow]
        check('pw.m.lang.ja.no_latin_leak', not leaks, leaks[:6])
        pg.locator('#sitAccordion .sit-item[data-group="shop"] .sit-row').click(); pg.wait_for_timeout(800)
        ja2 = pg.evaluate("""() => ({ chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-tag')].map(c => c.textContent.trim()),
          more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '',
          sub: document.querySelector('#sitAccordion .sit-item.open .sit-sub').textContent })""")
        check('pw.m.lang.ja.chips', any('すべて' in c for c in ja2['chips']) and 'もっと見る' in ja2['more'], (ja2['chips'][:2], ja2['more'], ja2['sub']))
        pg.screenshot(path=os.path.join(SHOTS, 'open_ja_m390.png'))
        pg.evaluate("window.__malpopKr.setLang('zh')"); pg.wait_for_timeout(900)
        zh = pg.evaluate("""() => ({ names: [...document.querySelectorAll('#sitAccordion .sit-name')].map(n => n.textContent),
          ph: document.getElementById('sitSearchInput').placeholder,
          chips: [...document.querySelectorAll('#sitAccordion .sit-item.open .sit-tag')].map(c => c.textContent.trim()),
          more: document.querySelector('#sitAccordion .sit-item.open .sit-more') ? document.querySelector('#sitAccordion .sit-item.open .sit-more').textContent : '',
          nsaved: document.querySelector('#sitAccordion .sit-item[data-group="__saved"] .sit-name').textContent })""")
        result['facts']['m.zh'] = zh
        check('pw.m.lang.zh', zh['names'][0] == CFG['first']['zh'] and '搜' in zh['ph'] and zh['nsaved'] == '已收藏'
              and any('全部' in c for c in zh['chips']) and CFG['zh_more'] in zh['more'], (zh['names'][0], zh['ph'], zh['chips'][:2], zh['more']))
        pg.fill('#sitSearchInput', 'zzzzqqq'); pg.wait_for_timeout(800)
        ze = pg.evaluate("() => ({ head: document.querySelector('.sit-res-head b').textContent, n: document.querySelector('.sit-res-n').textContent, empty: document.querySelector('.sit-empty').textContent })")
        check('pw.m.lang.zh.empty', '搜索结果' in ze['head'] and '分类 0 · 句子 0' in ze['n'] and '没有与' in ze['empty'] and '返回分类列表' in ze['empty'], (ze['head'], ze['n']))
        pg.evaluate("window.__malpopKr.setLang('en')"); pg.wait_for_timeout(800)
        pg.locator('#sitSearchClear').click(); pg.wait_for_timeout(600)

        real = [e for e in errs if 'favicon' not in e and 'quiz-data.json' not in e]
        check('pw.m.console_errors.0', not real, real[:3])
        ctx.close()

        # ───────── desktop 1280×800 ─────────
        ctx = b.new_context(viewport={'width': 1280, 'height': 800}, locale=CFG['locale'])
        pg = ctx.new_page(); errs2 = []
        pg.on('console', lambda m: (errs2.append(m.text), result['console'].append(m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: (errs2.append(str(e)), result['pageerrors'].append(str(e))))
        pg.goto(base, wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(1200 if not LIVE else 2200)
        pg.evaluate("window.__malpopKr.setTab('survival')")
        wait_survival(pg, CFG['total'])
        pg.wait_for_timeout(900)
        d = pg.evaluate("""() => ({ docH: document.documentElement.scrollHeight, items: document.querySelectorAll('#sitAccordion .sit-item').length,
          open: document.querySelectorAll('.sit-item.open').length, overflowX: document.documentElement.scrollWidth - innerWidth,
          accW: Math.round(document.getElementById('sitAccordion').getBoundingClientRect().width) })""")
        result['facts']['d.collapsed'] = d
        bd = CFG['before']['1280x800']
        result['facts']['d.before_docH'] = bd
        check('pw.d.collapsed', d['items'] == 9 and d['open'] == 0 and d['overflowX'] == 0, d)
        check('pw.d.docH.compressed', d['docH'] < bd * 0.65, '%d -> %d (-%.1f%%)' % (bd, d['docH'], 100 * (1 - d['docH'] / bd)))
        pg.evaluate("""() => { const box = document.querySelector('#panel-survival .sit-search'); const bar = document.querySelector('.tabs-wrap');
          const bt = Math.max(0, bar.getBoundingClientRect().bottom); window.scrollTo(0, Math.max(0, scrollY + box.getBoundingClientRect().top - bt - 4)); }""")
        pg.wait_for_timeout(500)
        pg.screenshot(path=os.path.join(SHOTS, 'collapsed_d1280.png'))
        pg.locator('#sitAccordion .sit-item[data-group="shop"] .sit-row').click(); pg.wait_for_timeout(900)
        do = pg.evaluate("""() => { const it = document.querySelector('#sitAccordion .sit-item.open'); const cs = getComputedStyle(it.querySelector('.sit-cards'));
          return { cards: it.querySelectorAll('.surv-card').length, display: cs.display, cols: cs.gridTemplateColumns.split(' ').length,
            overflowX: document.documentElement.scrollWidth - innerWidth }; }""")
        result['facts']['d.open'] = do
        check('pw.d.open.two_cols', do['cards'] == 12 and do['display'] == 'grid' and do['cols'] == 2 and do['overflowX'] == 0, do)
        pg.screenshot(path=os.path.join(SHOTS, 'open_d1280.png'))
        real2 = [e for e in errs2 if 'favicon' not in e and 'quiz-data.json' not in e]
        check('pw.d.console_errors.0', not real2, real2[:3])
        ctx.close()
        b.close()


def live_version_check():
    try:
        html = urllib.request.urlopen('https://korean.malpop.com/', timeout=30).read().decode('utf-8', 'ignore')
        check('live.index.serves_acc1', 'sit-accordion.css?v=20270102acc1' in html and 'sit-accordion.js?v=20270102acc1' in html)
        js = urllib.request.urlopen('https://korean.malpop.com/sit-accordion.js?v=20270102acc1', timeout=30).read().decode('utf-8', 'ignore')
        local = read(os.path.join(REPO, 'sit-accordion.js'))
        import hashlib
        check('live.js.serves_module', 'window.MalPopSitAcc =' in js and 'SITE_GROUPS' in js
              and hashlib.md5(js.encode('utf-8')).hexdigest() == hashlib.md5(local.encode('utf-8')).hexdigest())
    except Exception as e:
        check('live.index.serves_acc1', False, str(e))


if __name__ == '__main__':
    static_checks()
    if LIVE:
        live_version_check()
        base = 'https://korean.malpop.com/'
    else:
        srv, base = serve_local()
    ok = False
    result['checks'] = [c for c in result['checks'] if not c['name'].startswith('pw.')]
    for attempt in range(3):
        try:
            run_playwright(base)
            ok = True
            break
        except Exception as ex:
            print('RETRY', attempt, str(ex)[:1200], flush=True)
            result['checks'] = [c for c in result['checks'] if not c['name'].startswith('pw.')]
            result['console'] = []; result['pageerrors'] = []
            time.sleep(3)
    passed = sum(1 for c in result['checks'] if c['ok'])
    total = len(result['checks'])
    result['summary'] = {'passed': passed, 'total': total, 'completed': ok}
    json.dump(result, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('SUMMARY %s %d/%d %s' % (SITE, passed, total, 'ALL PASS' if passed == total and ok else ('FAILURES' if ok else 'RUN FAILED')))
    sys.exit(0 if passed == total and ok else 1)
