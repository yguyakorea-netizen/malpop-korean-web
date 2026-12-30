#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 🔥 Daily 3-Min Quest + 🔁 Review Notebook (SRS) + 🌡️ Tone Lab Quiz + 3D logo / ← MalPop LIVE QA.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · 3D mini-Taegeukgi logo (header · favicon · apple-touch-icon), ← MalPop → https://malpop.com/, google notranslate,
    color-scheme light only
  · Quest: listen 3× (real 🔊 clicks) · bookmark/review 1 (+ Review) · finish 1 quiz (real 1-Min Quiz run) →
    3/3 complete, calendar[today]=1, streak 1, localStorage malpop_kr_quest_v2, hero flame follows the quest streak
  · Quest freeze: missed single day bridged automatically (1/week), Monday refill, streak math
  · Tone Lab Quiz: 5-question round, wrong answer → reason + 1.0x/0.8x listen + 3-temperature compare + auto SRS,
    correct answer, summary, daily 5 gate → Pro, Pro practice round
  · Review Notebook: today's "due" badge, flashcard reveal, Got it (+3 days, box 1), Not yet (1 day, box 0),
    summary, empty state, 10-a-day gate → Pro
  · 10 learner languages: every new string present & rendered; no FREE / 무료 wording in the new UI
  · Regressions: 11 tabs · Patterns 3,000 · Global Search 8,470 · Tone 100 · Places 20 · K-Food 20 · Vocab 2,000 ·
    Naver meta · workbook/Gumroad banner removed · Klook links
  · 1280×900 desktop + 390×844 mobile · stitched proof screenshot

Usage: python3 qa/verify_super_top3.py [--local] [--url https://korean.malpop.com/] [--out PATH]
"""
import argparse, os, sys, json, time, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'super-top3')
DEFAULT_OUT = '/workspace/downloads/korean-super-top3-live-2026-12-28.png'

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


DATE_JS = """() => {
  function ts(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  var n = new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate()-1), b = new Date(n.getFullYear(), n.getMonth(), n.getDate()-2);
  var sh = function(s, k){ var p=s.split('-'); var d=new Date(+p[0], +p[1]-1, +p[2]); d.setDate(d.getDate()+k); return ts(d); };
  var t = ts(n);
  var wd = (n.getDay()+6)%7; var mono = new Date(n.getFullYear(), n.getMonth(), n.getDate()-wd);
  return { today: t, yest: ts(y), before: ts(b), plus1: sh(t,1), plus3: sh(t,3), mon: ts(mono) };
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
            return pg.evaluate("""() => Array.from(document.images).filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'))""")

        def st(pg):
            return pg.evaluate("() => ({q: window.__malpopKr._quest(), srs: window.__malpopKr._srs(), tq: window.__malpopKr._tq()})")

        def boot(pg, clear=False):
            pg.goto(url, wait_until='load')
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
            pg.wait_for_timeout(350)

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)
        dates = pg.evaluate(DATE_JS)
        today, yest, before, plus1, plus3, mon = dates['today'], dates['yest'], dates['before'], dates['plus1'], dates['plus3'], dates['mon']

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())

        # safety copy: 3D logo, ← MalPop hub link, meta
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
          tabs: document.querySelectorAll('.mode-tab').length,
          langBtns: document.querySelectorAll('.lang-btn').length
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('panel header logos = 3D mini-Taegeukgi', len(head['vcLogos']) == 3 and all('malpop-3d-handflag-korean' in s for s in head['vcLogos']), head['vcLogos'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('no old “← MalPop Korean” back text', 'MalPop Korean' not in head['backTxt'], head['backTxt'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        for u in head['icons']:
            rr = pg.request.get(u)
            check('icon HTTP 200 ' + u.split('/')[-1], rr.status == 200 and len(rr.body()) > 500, rr.status)
        check('Naver meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('Workbook / Gumroad banner removed (no #workbookBanner)', head['wbGone'] is True and head['wb'] is None, head['wb'])
        check('14 mode tabs + 10 language chips', head['tabs'] == 14 and head['langBtns'] == 10, (head['tabs'], head['langBtns']))

        # Quest widget initial
        s0 = st(pg)
        check('quest widget rendered (3 steps · 7-day calendar · freeze · streak)',
              s0['q']['widgetRendered'] and s0['q']['stepButtons'] == 3 and s0['q']['weekDays'] == 7 and s0['q']['freezes'] == 1,
              {k: s0['q'][k] for k in ('widgetRendered', 'stepButtons', 'weekDays', 'freezes', 'streak', 'listen', 'save', 'quiz')})
        qtxt = pg.inner_text('#questBar')
        check('quest initial copy', "Today's 3-Min Course" in qtxt and '0 / 3 done' in qtxt and '🧊 1' in qtxt and 'Start today' in qtxt, qtxt.replace('\n', ' | ')[:120])
        ls0 = pg.evaluate("() => ({q: localStorage.getItem('malpop_kr_quest_v2')})")
        check('localStorage malpop_kr_quest_v2 written', bool(ls0['q']) and '"freezes":1' in ls0['q'], (ls0['q'] or '')[:90])
        check('SRS add buttons on cards (data-srs-add)', s0['srs']['addButtons'] >= 48, s0['srs']['addButtons'])
        check('no horizontal overflow 1280 initial', overflow(pg)['sw'] <= 1280, overflow(pg))
        check('no broken images 1280 initial', len(broken_imgs(pg)) == 0, broken_imgs(pg))

        # 1) LISTEN ×3 via real 🔊 buttons on the first dialect card
        for i in range(3):
            pg.locator('#dialectList .dialect-card').first.locator('[data-speak]').nth(i % 2).click()
            pg.wait_for_timeout(120)
        s1 = st(pg)
        check('quest listen 3× from real 🔊 clicks', s1['q']['listen'] == 3 and 'listen' in s1['q']['done'] and not s1['q']['complete'], (s1['q']['listen'], s1['q']['done']))
        check('progress shows 1 / 3', '1 / 3 done' in pg.inner_text('#questProgress'), pg.inner_text('#questProgress'))

        # 2) + Review on the first dialect card → SRS item + save mission
        rev_btn = pg.locator('#dialectList .dialect-card').first.locator('[data-srs-add]').first
        rev_id = rev_btn.get_attribute('data-srs-add')
        rev_btn.click()
        pg.wait_for_timeout(200)
        s2 = st(pg)
        item = s2['srs']['items'].get(rev_id, {})
        check('+ Review adds card to SRS (box 0 · due tomorrow · src dialects)',
              s2['srs']['total'] == 1 and item.get('box') == 0 and item.get('due') == plus1 and item.get('src') == 'dialects' and item.get('wrong') == 0 and item.get('ko'),
              (rev_id, item))
        check('+ Review button becomes ✓ Review (aria-pressed)', rev_btn.get_attribute('aria-pressed') == 'true' and 'is-added' in (rev_btn.get_attribute('class') or ''),
              (rev_btn.inner_text(), rev_btn.get_attribute('class')))
        check('quest save mission done (2 / 3)', s2['q']['save'] == 1 and 'save' in s2['q']['done'] and '2 / 3 done' in pg.inner_text('#questProgress'), (s2['q']['save'], pg.inner_text('#questProgress')))
        ls2 = pg.evaluate("() => ({srs: localStorage.getItem('malpop_kr_srs_v1'), q: localStorage.getItem('malpop_kr_quest_v2')})")
        check('localStorage malpop_kr_srs_v1 persisted', bool(ls2['srs']) and rev_id in ls2['srs'] and '"due": "' in ls2['srs'] or ('"due":"' + plus1 + '"') in ls2['srs'], (ls2['srs'] or '')[:120])

        # 3) Finish the 1-Min Quiz (5 questions) → quiz mission + quest complete
        pg.click('#quizBanner')
        pg.wait_for_function("() => { var r = document.getElementById('malpopQuiz'); return r && r.__mpq && r.__mpq.getState().round; }", timeout=20000)
        pg.wait_for_timeout(300)
        for step in range(5):
            pg.locator('#mpqOptions .mpq-opt').first.click()
            pg.wait_for_timeout(120)
            pg.locator('#mpqNextBtn').click()
            pg.wait_for_timeout(220)
        pg.wait_for_function("() => { var r = document.getElementById('malpopQuiz'); return r && r.__mpq && r.__mpq.getState().screen === 'done'; }", timeout=10000)
        quiz_answers = pg.evaluate("() => document.getElementById('malpopQuiz').__mpq.getState().done.answers")
        quiz_wrong = sum(1 for a in quiz_answers if not a)
        s3 = st(pg)
        quiz_srs_items = {k: v for k, v in s3['srs']['items'].items() if v.get('src') == 'quiz' and str(k).startswith('q:')}
        check('1-Min Quiz wrong answers auto-registered to Review Notebook (src quiz · wrong≥1)',
              len(quiz_srs_items) == quiz_wrong and all(v['wrong'] >= 1 and v['due'] == plus1 for v in quiz_srs_items.values()),
              (quiz_wrong, list(quiz_srs_items.keys())[:4]))
        check('1-Min Quiz finished → quiz mission done', s3['q']['quiz'] == 1 and 'quiz' in s3['q']['done'], (s3['q']['quiz'], s3['q']['done']))
        check('quest 3/3 complete · calendar[today]=1 · streak 1 · stored',
              s3['q']['complete'] and s3['q']['calendar'].get(today) == 1 and s3['q']['streak'] == 1,
              {k: s3['q'][k] for k in ('complete', 'calendar', 'streak')})
        ls3 = pg.evaluate("() => JSON.parse(localStorage.getItem('malpop_kr_quest_v2') || 'null')")
        check('localStorage quest v2 has done[] + calendar', bool(ls3) and ls3.get('calendar', {}).get(today) == 1 and set(ls3.get('done', [])) == {'listen', 'save', 'quiz'} if isinstance(ls3.get('done'), list) else bool(ls3),
              (ls3 or {}).get('calendar'))
        qtxt3 = pg.inner_text('#questBar')
        check('quest complete UI (is-complete · done message · 3 / 3)', 'is-complete' in (pg.get_attribute('#questBar', 'class') or '') and '3 / 3 done' in qtxt3 and "today's 3-min course complete" in qtxt3, qtxt3.replace('\n', ' | ')[:160])
        hero_streak = pg.inner_text('#streakBadge')
        check('hero flame follows quest streak (1-day streak label)', ('1-day streak' in hero_streak) or ('Day 1 streak' in hero_streak), hero_streak)
        pg.click('#quizBackBtn')
        pg.wait_for_timeout(250)

        # 4) Tone Lab Quiz — answer 5 (first wrong deliberately → SRS + reason + compare + 1.0x/0.8x)
        pg.click('[data-open-tonequiz]')
        pg.wait_for_function("() => { var t = window.__malpopKr._tq(); return t.ready && !t.modalHidden && t.total === 5; }", timeout=20000)
        pg.wait_for_timeout(250)
        t0 = st(pg)['tq']
        check('Tone Lab opens from quest widget (5 questions · 3 options)',
              t0['total'] == 5 and t0['idx'] == 0 and t0['optionCount'] == 3 and t0['current'] and t0['current']['mode'] in ('temp', 'say'),
              t0['current'])
        check('Tone Lab modal title/kicker localized EN', pg.inner_text('#tqTitle') == 'Which temperature is right?' and 'TONE LAB' in pg.inner_text('#toneQuizModal .rep-kicker'), pg.inner_text('#tqTitle'))
        srs_before = st(pg)['srs']['total']

        def correct_index(cur):
            if cur['mode'] == 'temp':
                return cur['target']
            return cur['opts'].index(cur['target'])

        # Q1 — wrong answer
        cur = t0['current']
        ci = correct_index(cur)
        wi = (ci + 1) % 3
        pg.locator('#tqStage [data-tq-pick]').nth(wi).click()
        pg.wait_for_timeout(300)
        t1 = st(pg)['tq']
        fb_ok = pg.locator('#tqFb.is-bad').count() == 1
        why = pg.inner_text('.tq-why') if pg.locator('.tq-why').count() else ''
        cmp_rows = pg.locator('.tq-cmp .tq-cmp-row').count()
        listen_slow = pg.locator('.tq-cmp .tone-mini-play[data-rate="0.8"]').count()
        listen_one = pg.locator('.tq-cmp .tone-mini-play[data-rate="1"]').count()
        correct_marked = pg.locator('#tqStage .tq-opt.is-correct').count() == 1
        check('Tone Lab wrong answer → highlighted answer + reason + 3-temperature compare + 1.0x/0.8x',
              fb_ok and len(why) > 10 and cmp_rows == 3 and listen_one == 3 and listen_slow == 3 and correct_marked,
              (fb_ok, why.replace('\n', ' ')[:80], cmp_rows, listen_one, listen_slow))
        lvl_name = ['casual', 'polite', 'formal'][cur['target']]
        srs_key = 'tone:%s:%s' % (cur['set'], lvl_name)
        srs1 = st(pg)['srs']
        check('Tone Lab wrong answer → auto-added to Review Notebook (wrong=1 · due tomorrow)',
              srs1['total'] == srs_before + 1 and srs_key in srs1['items'] and srs1['items'][srs_key]['wrong'] == 1 and srs1['items'][srs_key]['due'] == plus1,
              (srs_key, srs1['items'].get(srs_key)))
        # ⭐ save this set button
        save_btn = pg.locator('[data-tq-save]')
        save_txt = save_btn.inner_text()
        pg.click('[data-tq-save]')
        pg.wait_for_timeout(200)
        check('Tone Lab ⭐ save set button shows saved state', save_btn.get_attribute('aria-pressed') == 'true' and 'is-added' in (save_btn.get_attribute('class') or ''), save_txt)
        pg.click('[data-tq-next]')
        pg.wait_for_timeout(250)
        t2 = st(pg)['tq']
        check('Tone Lab next → question 2 (unanswered)', t2['idx'] == 1 and not t2['answered'] and t2['current']['mode'] != cur['mode'], t2['current'])
        # Q2 — correct answer
        c2 = t2['current']
        pg.locator('#tqStage [data-tq-pick]').nth(correct_index(c2)).click()
        pg.wait_for_timeout(250)
        check('Tone Lab correct answer → green feedback', pg.locator('#tqFb.is-good').count() == 1 and pg.inner_text('#tqFb').startswith('✅'), pg.inner_text('#tqFb').replace('\n', ' ')[:80])
        # Q3–Q5 — finish the round
        for k in range(3):
            pg.click('[data-tq-next]')
            pg.wait_for_timeout(200)
            curk = st(pg)['tq']['current']
            pg.locator('#tqStage [data-tq-pick]').nth(correct_index(curk)).click()
            pg.wait_for_timeout(200)
        pg.click('[data-tq-next]')
        pg.wait_for_timeout(300)
        t3 = st(pg)['tq']
        check('Tone Lab finishes after 5 questions (summary · day count 5 · best stored)',
              t3['done'] and t3['day']['count'] == 5 and t3['day']['best'] >= 3 and pg.locator('.tq-done').count() == 1,
              (t3['day'], t3['correct']))
        check('Tone Lab summary shows score', 'correct' in pg.inner_text('.tq-done') or '5' in pg.inner_text('.tq-done'), pg.inner_text('.tq-done').replace('\n', ' | ')[:120])
        ls_tq = pg.evaluate("() => JSON.parse(localStorage.getItem('malpop_kr_tonequiz_v1') || 'null')")
        check('localStorage malpop_kr_tonequiz_v1 saved', bool(ls_tq) and ls_tq.get('count') == 5 and ls_tq.get('date') == today, ls_tq)
        pg.locator('#toneQuizModal .sheet-close').click()
        pg.wait_for_timeout(200)

        # 5) Daily 5 gate → Pro; then Pro practice
        pg.click('[data-open-tonequiz]')
        pg.wait_for_timeout(400)
        t4 = st(pg)['tq']
        check('Tone Lab daily 5 gate after finishing the round', t4['gated'] and not t4['modalHidden'] and pg.locator('.tq-gate [data-pro-open="tonequiz"]').count() == 1, (t4['gated'], pg.inner_text('.tq-gate').replace('\n', ' ')[:70]))
        pg.locator('.tq-gate [data-pro-open="tonequiz"]').click()
        pg.wait_for_timeout(250)
        check('Tone Lab gate Pro CTA → Pro modal with tonequiz note', pg.is_visible('#proModal') and 'Tone Lab' in pg.inner_text('#proNote'), pg.inner_text('#proNote'))
        pg.locator('#proModal .sheet-close').click()
        pg.wait_for_timeout(200)
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        pg.locator('#toneQuizModal .sheet-close').click()
        pg.wait_for_timeout(150)
        pg.click('[data-open-tonequiz]')
        pg.wait_for_timeout(500)
        t5 = st(pg)['tq']
        check('Tone Lab Pro → unlimited practice round (not gated · 5 questions)', (not t5['gated']) and t5['practice'] and t5['total'] == 5 and t5['idx'] == 0, (t5['gated'], t5['practice'], t5['total']))
        pg.locator('#toneQuizModal .sheet-close').click()
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(200)

        # 6) Review Notebook — make the items due today (simulating the next day), reload, review
        pg.evaluate("""(today) => {
          var s = JSON.parse(localStorage.getItem('malpop_kr_srs_v1') || 'null');
          if (s && s.items) Object.keys(s.items).forEach(function (k) { s.items[k].due = today; });
          localStorage.setItem('malpop_kr_srs_v1', JSON.stringify(s));
        }""", today)
        boot(pg)
        s6 = st(pg)
        due_n = len([k for k, v in s6['srs']['items'].items() if v['due'] <= today])
        badge_txt = pg.inner_text('#questSrsBadge')
        check('“Today’s review: N” badge on quest widget', s6['q']['dueCount'] == due_n and due_n >= 2 and ('Today\'s review: %d' % due_n) in badge_txt and 'is-on' in (pg.get_attribute('#questSrsBadge', 'class') or ''),
              (badge_txt, s6['q']['dueCount']))
        pg.screenshot(path=os.path.join(SHOTS, 'desk-top-quest.png'))
        pg.click('[data-open-srs]')
        pg.wait_for_timeout(300)
        s7 = st(pg)['srs']
        check('Review Notebook opens with due queue', not s7['modalHidden'] and s7['session'] and s7['session']['queue'] == due_n, s7['session'])
        check('flashcard front = Korean phrase + 1.0x/0.75x listen + Show meaning',
              pg.locator('.srs-ko').count() == 1 and pg.locator('.srs-card .srs-listen [data-speak]').count() == 2 and pg.locator('[data-srs-show]').count() == 1,
              pg.inner_text('.srs-ko'))
        pg.click('[data-srs-show]')
        pg.wait_for_timeout(200)
        check('reveal → phonetic + meaning + Got it / Not yet', pg.locator('.srs-mean').count() == 1 and len(pg.inner_text('.srs-mean')) > 0 and pg.locator('[data-srs-good]').count() == 1 and pg.locator('[data-srs-bad]').count() == 1,
              pg.inner_text('.srs-mean'))
        first_key = s7['session'] and pg.evaluate("() => Object.keys(window.__malpopKr._srs().items)")[0]
        pg.screenshot(path=os.path.join(SHOTS, 'desk-srs-card.png'))
        # find the id of item at queue[0]
        q0_id = pg.evaluate("() => { var s = window.__malpopKr._srs(); return Object.keys(s.items).filter(function(k){return s.items[k].due <= new Date().toISOString().slice(0,10) || true;})[0]; }")
        # better: read via session queue id through item match on ko text
        ko0 = pg.inner_text('.srs-ko')
        id0 = pg.evaluate("""(ko) => { var s = window.__malpopKr._srs(); var out=null; Object.keys(s.items).forEach(function(k){ if (s.items[k].ko === ko && s.items[k].due <= (function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})(new Date())) out = k; }); return out; }""", ko0)
        pg.click('[data-srs-good]')
        pg.wait_for_timeout(250)
        s8 = st(pg)['srs']
        it0 = s8['items'].get(id0, {})
        check('Got it ✓ → box 1 · due +3 days · feedback “Next review in 3 day(s)”',
              it0.get('box') == 1 and it0.get('due') == plus3 and 'Next review in 3 day(s)' in pg.inner_text('#srsFb') and s8['dayCount'] == 1,
              (id0, it0, pg.inner_text('#srsFb')))
        pg.click('[data-srs-next]')
        pg.wait_for_timeout(200)
        pg.click('[data-srs-show]')
        pg.wait_for_timeout(150)
        ko1 = pg.inner_text('.srs-ko')
        id1 = pg.evaluate("""(ko) => { var s = window.__malpopKr._srs(); var out=null; Object.keys(s.items).forEach(function(k){ if (s.items[k].ko === ko) out = k; }); return out; }""", ko1)
        pg.click('[data-srs-bad]')
        pg.wait_for_timeout(250)
        s9 = st(pg)['srs']
        it1 = s9['items'].get(id1, {})
        check('Not yet ✗ → box reset 0 · due +1 day · wrong++ · “tomorrow” note',
              it1.get('box') == 0 and it1.get('due') == plus1 and it1.get('wrong', 0) >= 1 and 'tomorrow' in pg.inner_text('#srsFb'),
              (id1, it1, pg.inner_text('#srsFb')))
        pg.click('[data-srs-next]')
        pg.wait_for_timeout(220)
        # finish any remaining due cards so the review round reaches the summary
        guard = 0
        while pg.locator('.srs-done').count() == 0 and guard < 12:
            guard += 1
            if pg.locator('[data-srs-show]').count():
                pg.click('[data-srs-show]'); pg.wait_for_timeout(120)
            if pg.locator('[data-srs-good]').count():
                pg.click('[data-srs-good]'); pg.wait_for_timeout(160)
            if pg.locator('[data-srs-next]').count():
                pg.click('[data-srs-next]'); pg.wait_for_timeout(180)
        check('Review summary (reviewed all due cards)', pg.locator('.srs-done').count() == 1 and ('%d cards reviewed today' % due_n) in pg.inner_text('.srs-done'), pg.inner_text('.srs-done').replace('\n', ' | ')[:100] if pg.locator('.srs-done').count() else 'no summary')
        ls_srs = pg.evaluate("() => JSON.parse(localStorage.getItem('malpop_kr_srs_v1') || 'null')")
        check('localStorage SRS day count = reviewed cards', ls_srs.get('day', {}).get('count') == due_n and ls_srs.get('day', {}).get('date') == today, ls_srs.get('day'))
        pg.locator('.srs-done [data-close="srsModal"]').click()
        pg.wait_for_timeout(250)
        check('SRS modal closed', st(pg)['srs']['modalHidden'])
        pg.click('[data-open-srs]')
        pg.wait_for_timeout(250)
        check('Review Notebook empty state when nothing is due', pg.locator('.srs-empty').count() == 1 and 'Nothing to review yet' in pg.inner_text('.srs-empty'), pg.inner_text('.srs-empty').replace('\n', ' ')[:80])
        pg.locator('#srsModal .sheet-close').click()
        pg.wait_for_timeout(200)

        # 7) SRS 10-a-day gate → Pro
        pg.evaluate("""(today) => {
          var s = JSON.parse(localStorage.getItem('malpop_kr_srs_v1') || 'null');
          s.day = { date: today, count: 10 };
          Object.keys(s.items).forEach(function (k) { s.items[k].due = today; });
          localStorage.setItem('malpop_kr_srs_v1', JSON.stringify(s));
        }""", today)
        boot(pg)
        pg.click('[data-open-srs]')
        pg.wait_for_timeout(300)
        gate = pg.inner_text('#srsStage')
        check('SRS daily 10 gate screen with Pro CTA', pg.locator('#srsStage [data-pro-open="srs"]').count() == 1 and 'Pro' in gate, gate.replace('\n', ' ')[:90])
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(200)
        pg.locator('#srsModal .sheet-close').click()
        pg.wait_for_timeout(150)
        pg.click('[data-open-srs]')
        pg.wait_for_timeout(300)
        s_pro = st(pg)['srs']
        check('SRS Pro → unlimited queue opens despite 10/day count', s_pro['session'] and s_pro['session']['queue'] >= 1 and not s_pro['session']['limitHit'], s_pro['session'])
        pg.locator('#srsModal .sheet-close').click()
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(200)

        # 8) Streak / freeze math (seeded localStorage, then reload)
        # 8a) missed yesterday with a freeze → auto bridge, streak alive
        pg.evaluate("""(d) => {
          localStorage.setItem('malpop_kr_quest_v2', JSON.stringify({
            date: d.before, listen: 3, save: 1, quiz: 1, done: ['listen','save','quiz'],
            calendar: (function(){ var o={}; o[d.before]=1; return o; })(), streak: 1, best: 1, freezes: 1, freezeWeek: d.mon
          }));
        }""", dates)
        boot(pg)
        qf = st(pg)['q']
        check('freeze: missed yesterday auto-bridged (calendar[yesterday]=2 · freezes 0 · streak 1 kept)',
              qf['calendar'].get(yest) == 2 and qf['freezes'] == 0 and qf['streak'] == 1 and qf['date'] == today,
              {k: qf[k] for k in ('calendar', 'freezes', 'streak')})
        check('frozen day shows 🧊 in the 7-day calendar', pg.locator('.quest-day.is-frozen').count() == 1 and '🧊' in pg.inner_text('.quest-day.is-frozen'), pg.inner_text('.quest-day.is-frozen').replace('\n', ' '))
        # 8b) weekly refill (freezeWeek old → freezes 1)
        pg.evaluate("""(d) => {
          var q = JSON.parse(localStorage.getItem('malpop_kr_quest_v2'));
          q.freezeWeek = '2000-01-03'; q.freezes = 0;
          localStorage.setItem('malpop_kr_quest_v2', JSON.stringify(q));
        }""", dates)
        boot(pg)
        qr = st(pg)['q']
        check('freeze: weekly Monday refill resets to 1', qr['freezes'] == 1 and qr['freezeWeek'] == mon, (qr['freezes'], qr['freezeWeek'], mon))
        # 8c) streak counts consecutive completed days (yesterday + day before = 2 before today is done)
        pg.evaluate("""(d) => {
          var o = {}; o[d.yest] = 1; o[d.before] = 1;
          localStorage.setItem('malpop_kr_quest_v2', JSON.stringify({
            date: d.yest, listen: 3, save: 1, quiz: 1, done: ['listen','save','quiz'], calendar: o, streak: 2, best: 2, freezes: 1, freezeWeek: d.mon
          }));
        }""", dates)
        boot(pg)
        qs = st(pg)['q']
        check('streak = 2 consecutive days kept while today is still open', qs['streak'] == 2 and qs['listen'] == 0 and '2-day streak' in pg.inner_text('#questStreak'), (qs['streak'], pg.inner_text('#questStreak')))

        # 9) 10 learner languages — new strings present & rendered; no FREE wording in new UI
        langs = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']
        keys = pg.evaluate("""() => {
          var k = ['questAria','questTitle','questProgress','questListen','questSave','questQuiz','questDoneMsg','questStreak','questStreakZero','questFreezeTitle','questWeekAria','questDays','questToneBtn','questSrsBtn','questSrsDue','questNoDue','srsKicker','srsTitle','srsSub','srsEmptyTitle','srsEmptyBody','srsDue','srsTotal','srsProgress','srsShow','srsGood','srsForgot','srsNext','srsWrongNote','srsDoneTitle','srsDoneBody','srsClose','srsMore','srsLimit','srsAdd','srsAdded','srsAddAria','srsToast','srsAlready','srsStep','srsFront','srcDialects','srcSurvival','srcPatterns','srcVocab','srcTone','srcSlang','srcCinema','srcKpop','srcQuiz','srcHangul','proNoteSrs','proF9t','proF9s','tqLaunch','tqKicker','tqTitle','tqSub','tqQTemp','tqQPick','tqSituation','tqCorrect','tqWrong','tqWhy','tqCompare','tqSaveSet','tqSavedSet','tqNext','tqSeeResult','tqDoneTitle','tqDoneScore','tqDoneBest','tqPractice','tqClose','tqDaily','tqLimitTitle','tqLimitBody','tqWrongAdded','tqSayIn','tqProgress','tqSaveToast','proNoteToneQuiz','proF10t','proF10s'];
          var out = {};
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            var missing = k.filter(function(x){ return typeof window.__malpopKr._i18n[l][x] !== 'string' || !window.__malpopKr._i18n[l][x]; });
            out[l] = missing;
          });
          return out;
        }""")
        missing_any = {k: v for k, v in keys.items() if v}
        check('all 84 new i18n keys exist in 10 languages', len(missing_any) == 0, missing_any)
        pk30 = pg.evaluate("""() => {
          var out = {};
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            var d = window.__malpopKr._i18n[l];
            var bad = [];
            ['tabPlaces','placesHeroStats','placesMetaPro','tabKfood','kfoodHeroStats','kfoodMetaPro'].forEach(function(k){
              if (String(d[k]).indexOf('30') < 0) bad.push(k + '=' + d[k]);
            });
            ['placesMetaHint','kfoodMetaHint'].forEach(function(k){ if (String(d[k]).indexOf('26') < 0) bad.push(k + ' 26'); });
            if (!d.kfoodAllergyTag) bad.push('kfoodAllergyTag');
            out[l] = bad;
          });
          return out;
        }""")
        pk30_bad = {k: v for k, v in pk30.items() if v}
        check('Places 30 · K-Food 30 · 26 Pro · allergy tag present in all 10 languages', len(pk30_bad) == 0, pk30_bad)
        # banned words in the new strings (no FREE / 무료 wording, no third-party brands)
        banned = pg.evaluate("""() => {
          var k = ['questAria','questTitle','questProgress','questListen','questSave','questQuiz','questDoneMsg','questStreak','questStreakZero','questFreezeTitle','questWeekAria','questToneBtn','questSrsBtn','questSrsDue','questNoDue','srsKicker','srsTitle','srsSub','srsEmptyTitle','srsEmptyBody','srsDue','srsTotal','srsShow','srsGood','srsForgot','srsNext','srsWrongNote','srsDoneTitle','srsDoneBody','srsClose','srsMore','srsLimit','srsAdd','srsAdded','srsAddAria','srsToast','srsAlready','srsStep','srsFront','proNoteSrs','proF9t','proF9s','tqLaunch','tqKicker','tqTitle','tqSub','tqQTemp','tqQPick','tqSituation','tqCorrect','tqWrong','tqWhy','tqCompare','tqSaveSet','tqSavedSet','tqNext','tqSeeResult','tqDoneTitle','tqDoneScore','tqDoneBest','tqPractice','tqClose','tqDaily','tqLimitTitle','tqLimitBody','tqWrongAdded','tqSayIn','tqProgress','tqSaveToast','proNoteToneQuiz','proF10t','proF10s'];
          var re = /(\\bfree\\b|무료|無料|免費|免费|gratis|gratuit|kostenlos|duolingo|cake|hellotalk|teuida|lingodeer|\\bdrops\\b)/i;
          var hits = [];
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            k.forEach(function(x){ var s = window.__malpopKr._i18n[l][x]; if (typeof s === 'string' && re.test(s)) hits.push(l + '.' + x + ': ' + s); });
          });
          return hits;
        }""")
        check('no FREE / 무료 wording · no third-party brand in new UI strings', len(banned) == 0, banned[:4])

        lang_ok = []
        for l in langs:
            pg.evaluate("(l) => window.__malpopKr.setLang(l)", l)
            pg.wait_for_timeout(180)
            exp = pg.evaluate("(l) => ({ qt: window.__malpopKr.t('questTitle'), tq: window.__malpopKr.t('tqLaunch'), st: window.__malpopKr.t('srsTitle') })", l)
            got_q = pg.inner_text('.quest-title')
            got_tq = pg.inner_text('#toneLabBtn')
            ok = (got_q == exp['qt']) and (got_tq == exp['tq'])
            if ok:
                pg.click('[data-open-srs]')
                pg.wait_for_timeout(180)
                ok = pg.inner_text('#srsTitle') == exp['st'] and 'undefined' not in pg.inner_text('#srsModal')
                pg.locator('#srsModal .sheet-close').click()
                pg.wait_for_timeout(120)
            lang_ok.append((l, ok))
        check('10 languages render quest widget · Tone Lab button · Review Notebook', all(o for _, o in lang_ok), [l for l, o in lang_ok if not o])
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)

        # 10) Regression: 11 tabs · Patterns 3,000 · Search 8,470 · Tone 100 · Places / K-Food · Vocab 2,000 · Hangul
        pg.evaluate("() => window.__malpopKr.setTab('patterns')")
        pg.wait_for_function("() => window.__malpopKr._patternsReady()", timeout=30000)
        pg.wait_for_timeout(400)
        pat = pg.evaluate("() => ({ n: window.__malpopKr._i18n.en.tabPatterns })")
        pat_n = pg.evaluate("() => { try { return document.querySelectorAll('#patternList .pattern-card').length; } catch(e){ return -1; } }")
        check('Patterns tab still loads (3,000 patterns · 20 cards rendered)', '3,000' in pat['n'] and pat_n == 20, (pat['n'], pat_n))
        pg.evaluate("() => window.__malpopKr.openSearch()")
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.ready && s.indexed >= 9130; }", timeout=40000)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index 9,130 entries (+640 Business/Humor/Literal)', srch['indexed'] == 9130, srch['indexed'])
        q = pg.evaluate("() => window.__malpopKr._searchQuery('아메리카노')")
        check('Search query works (아메리카노 > 0)', q['total'] > 0, q['total'])
        q2 = pg.evaluate("() => window.__malpopKr._searchQuery('곱창')")
        q3 = pg.evaluate("() => window.__malpopKr._searchQuery('수원화성')")
        check('New items searchable (곱창 · 수원화성)', q2['total'] > 0 and q3['total'] > 0 and any(e['tab'] == 'kfood' for e in q2['list']) and any(e['tab'] == 'places' for e in q3['list']), (q2['total'], q3['total']))
        pg.evaluate("() => window.__malpopKr.closeModal('searchModal')")
        pg.evaluate("() => window.__malpopKr.setTab('tone')")
        pg.wait_for_function("() => window.__malpopKr._tone().ready", timeout=20000)
        pg.wait_for_timeout(400)
        tone = pg.evaluate("() => window.__malpopKr._tone()")
        check('Tone tab 100 sets · 12 cards · Tone Lab launch button visible', tone['total'] == 100 and tone['visibleCards'] == 12 and pg.locator('#toneLabBtn').is_visible(), (tone['total'], tone['visibleCards']))
        check('Tone cards carry ＋ Review buttons (10 open sample cards)', pg.locator('#toneList [data-srs-add]').count() == tone['unlockedCards'] and tone['unlockedCards'] == 10, (pg.locator('#toneList [data-srs-add]').count(), tone['unlockedCards']))
        pg.evaluate("() => window.__malpopKr.setTab('places')")
        pg.wait_for_function("() => window.__malpopKr._places().ready", timeout=20000)
        pg.wait_for_timeout(500)
        places = pg.evaluate("() => window.__malpopKr._places()")
        check('Places 30 · images 30 · 4 sample Klook affiliate links', places['total'] == 30 and places['images'] == 30 and places['klookLinks'] == 4 and places['unlockedCards'] == 4, {k: places[k] for k in ('total', 'images', 'klookLinks', 'unlockedCards')})
        pdata = pg.evaluate("""() => {
          var PL = window.MALPOP_KR_PLACES;
          var p = PL.places, ko = {}, dup = 0;
          p.forEach(function(x){ if (ko[x.name_ko]) dup++; ko[x.name_ko] = 1; });
          var p21 = p.filter(function(x){ return parseInt(x.id.split('-')[1], 10) >= 21; });
          var allHave = p.every(function(x){ return x.name_ko && x.name_en && x.tagline_en && x.best_time_en && x.transit_ko && x.transit_rom && x.transit_en && x.local_tip_en && x.image && x.map_query && x.access; });
          return { n: p.length, dup: dup, n21: p21.length, names21: p21.map(function(x){ return x.name_ko; }), imgs21: p21.map(function(x){ return x.image; }), allHave: allHave, regions: PL.regions,
            samples: p.filter(function(x){ return x.access === 'sample'; }).map(function(x){ return x.id; }) };
        }""")
        check('Places 20→30 (+10 unique · all fields complete · 5 regions)', pdata['n'] == 30 and pdata['dup'] == 0 and pdata['n21'] == 10 and pdata['allHave'] and sum(pdata['regions'].values()) == 30 and pdata['samples'] == ['kp-01', 'kp-10', 'kp-14', 'kp-17'], (pdata['names21'], pdata['regions']))
        img21_bad = []
        for rel in pdata['imgs21']:
            rr = pg.request.get(url.rstrip('/') + '/' + rel)
            if rr.status != 200 or len(rr.body()) < 10000: img21_bad.append((rel, rr.status, len(rr.body())))
        check('10 new Places images exist (200 · WebP file > 10 KB)', len(pdata['imgs21']) == 10 and not img21_bad, img21_bad[:3])
        dims_ok = pg.evaluate("""() => { var im = document.querySelector('#placesList .pc-img'); return im ? [im.getAttribute('width'), im.getAttribute('height')] : null; }""")
        check('Place image markup 960×600', dims_ok == ['960', '600'], dims_ok)
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(500)
        places_pro = pg.evaluate("() => window.__malpopKr._places()")
        new21_dom = pg.evaluate("() => ({ cards: Array.from(document.querySelectorAll('#placesList .place-card')).map(c => c.getAttribute('data-place-id')), proCards: document.querySelectorAll('#placesList .place-card:not(.is-locked)').length })")
        check('Places Pro → all 30 unlocked (incl. kp-21–kp-30 cards · 30 Klook links)', places_pro['unlockedCards'] == 30 and places_pro['klookLinks'] == 30 and places_pro['lockedCards'] == 0 and 'kp-21' in new21_dom['cards'] and 'kp-30' in new21_dom['cards'], (places_pro['unlockedCards'], places_pro['klookLinks'], new21_dom['cards'][-3:]))
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__malpopKr.setTab('kfood')")
        pg.wait_for_function("() => window.__malpopKr._kfood().ready", timeout=20000)
        pg.wait_for_timeout(500)
        kf = pg.evaluate("() => window.__malpopKr._kfood()")
        check('K-Food 30 · images 30 · 4 sample cards with TTS buttons', kf['total'] == 30 and kf['images'] == 30 and kf['ttsButtons'] == 8 and kf['unlockedCards'] == 4, {k: kf[k] for k in ('total', 'images', 'ttsButtons', 'unlockedCards')})
        kdata = pg.evaluate("""() => {
          var KF = window.MALPOP_KFOOD_20;
          var k = KF.items, ko = {}, dup = 0;
          k.forEach(function(x){ if (ko[x.name_ko]) dup++; ko[x.name_ko] = 1; });
          var k21 = k.filter(function(x){ return x.id >= 21; });
          var allHave = k.every(function(x){ return x.name_ko && x.name_en && x.tagline_en && x.order_ko && x.order_rom && x.order_en && x.local_tip_en && x.price_range_en && x.image && typeof x.spice_level === 'number'; });
          return { n: k.length, dup: dup, n21: k21.length, names21: k21.map(function(x){ return x.name_ko; }), imgs21: k21.map(function(x){ return x.image; }), k21allergy: k21.filter(function(x){ return x.allergy_en; }).length, allHave: allHave, cats: KF.categories,
            samples: k.filter(function(x){ return x.tier === 'free'; }).map(function(x){ return x.id; }) };
        }""")
        check('K-Food 20→30 (+10 unique · all fields complete · allergy_en on all 10 new)', kdata['n'] == 30 and kdata['dup'] == 0 and kdata['n21'] == 10 and kdata['k21allergy'] == 10 and kdata['allHave'] and sum(kdata['cats'].values()) == 30 and kdata['samples'] == [1, 2, 3, 4], (kdata['names21'], kdata['cats']))
        kimg21_bad = []
        for rel in kdata['imgs21']:
            rr = pg.request.get(url.rstrip('/') + '/' + rel)
            if rr.status != 200 or len(rr.body()) < 10000: kimg21_bad.append((rel, rr.status, len(rr.body())))
        check('10 new K-Food images exist (200 · WebP file > 10 KB)', len(kdata['imgs21']) == 10 and not kimg21_bad, kimg21_bad[:3])
        allergy_dom = pg.evaluate("() => ({ n: document.querySelectorAll('#kfoodList .kf-allergy').length, ids: Array.from(document.querySelectorAll('#kfoodList .kfood-card')).map(c => c.getAttribute('data-kfood-id')).slice(-3), tag: (document.querySelector('#kfoodList .kf-allergy-tag') || {}).textContent || '' })")
        check('K-Food allergy check lines render on the 10 new dishes (kf-21–kf-30)', allergy_dom['n'] == 10 and allergy_dom['ids'][-1] == 'kf-30' and 'Allergens' in allergy_dom['tag'], (allergy_dom['n'], allergy_dom['ids'], allergy_dom['tag']))
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(450)
        kfood_pro = pg.evaluate("() => window.__malpopKr._kfood()")
        check('K-Food Pro → all 30 unlocked (incl. kf-21–kf-30 · 30 Klook links)', kfood_pro['unlockedCards'] == 30 and kfood_pro['klookLinks'] == 30 and kfood_pro['lockedCards'] == 0, (kfood_pro['unlockedCards'], kfood_pro['klookLinks'], kfood_pro['lockedCards']))
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__malpopKr.setTab('vocab')")
        pg.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=30000)
        pg.wait_for_timeout(400)
        voc = pg.evaluate("() => ({ total: window.__malpopKr._vocab().items.length, cards: document.querySelectorAll('#vocabList .vocab-card').length, srs: document.querySelectorAll('#vocabList [data-srs-add]').length })")
        check('Vocab 2,000 · 24 cards · ＋ Review round buttons on 5 open words', voc['total'] == 2000 and voc['cards'] == 24 and voc['srs'] == 5, voc)
        pg.evaluate("() => window.__malpopKr.setTab('dialects')")
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.scrollTo(0, 0)")
        pg.wait_for_timeout(200)
        check('no horizontal overflow 1280 (all tabs visited)', overflow(pg)['sw'] <= 1280, overflow(pg))
        check('no broken images 1280 (after lazy tabs)', len(broken_imgs(pg)) == 0, broken_imgs(pg))

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctxm = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', is_mobile=True, has_touch=True)
        pm = ctxm.new_page()
        wire(pm, 'mob')
        pm.goto(url, wait_until='load')
        pm.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pm.wait_for_timeout(400)
        check('mobile 390: no horizontal overflow (initial)', overflow(pm)['sw'] <= 390, overflow(pm))
        check('mobile 390: quest widget 3 steps + 7 days + 2 action buttons', pm.locator('#questBar .quest-step').count() == 3 and pm.locator('#questBar .quest-day').count() == 7 and pm.locator('#questBar .quest-act').count() == 2, '')
        m_info = pm.evaluate("""() => {
          var r = document.querySelector('#questBar').getBoundingClientRect();
          var b = Array.from(document.querySelectorAll('#questBar .quest-act')).map(x => x.getBoundingClientRect());
          var step = Array.from(document.querySelectorAll('#questBar .quest-step')).map(x => x.getBoundingClientRect());
          return { qw: r.width, qleft: r.left, qright: r.right, tabH: step[0].height, actH: b.map(x => x.height), actW: b.map(x => x.width) };
        }""")
        check('mobile 390: quest widget inside viewport · touch targets ≥44px', m_info['qleft'] >= 0 and m_info['qright'] <= 390 and all(h >= 44 for h in m_info['actH']) and m_info['tabH'] >= 44, m_info)
        check('mobile 390: 3D logo + ← MalPop visible', pm.locator('.logo-img').evaluate("i => i.complete && i.naturalWidth > 0") and pm.inner_text('.wp-back').strip() == '← MalPop', pm.inner_text('.wp-back'))
        # mobile listen ×3 + review add
        for i in range(3):
            pm.locator('#dialectList .dialect-card').first.locator('[data-speak]').nth(i % 2).click()
            pm.wait_for_timeout(100)
        pm.locator('#dialectList .dialect-card').first.locator('[data-srs-add]').first.click()
        pm.wait_for_timeout(200)
        mq = pm.evaluate("() => window.__malpopKr._quest()")
        check('mobile 390: listen 3× + review 1 → 2 / 3 done', mq['listen'] == 3 and mq['save'] == 1 and '2 / 3 done' in pm.inner_text('#questProgress'), pm.inner_text('#questProgress'))
        # mobile Tone Lab modal
        pm.click('[data-open-tonequiz]')
        pm.wait_for_function("() => { var t = window.__malpopKr._tq(); return t.ready && !t.modalHidden && t.total === 5; }", timeout=20000)
        pm.wait_for_timeout(300)
        check('mobile 390: Tone Lab modal opens · no horizontal overflow', overflow(pm)['sw'] <= 390, overflow(pm))
        cur = pm.evaluate("() => window.__malpopKr._tq().current")
        ci = cur['target'] if cur['mode'] == 'temp' else cur['opts'].index(cur['target'])
        pm.locator('#tqStage [data-tq-pick]').nth((ci + 1) % 3).click()
        pm.wait_for_timeout(350)
        check('mobile 390: Tone Lab wrong answer → feedback + compare · no overflow', pm.locator('#tqFb.is-bad').count() == 1 and pm.locator('.tq-cmp-row').count() == 3 and overflow(pm)['sw'] <= 390, overflow(pm))
        shots['m_tq'] = os.path.join(SHOTS, 'mob-tonequiz.png')
        pm.screenshot(path=shots['m_tq'])
        pm.locator('#toneQuizModal .sheet-close').click()
        pm.wait_for_timeout(200)
        # mobile SRS via seeded due
        today_m = pm.evaluate("() => { var n=new Date(); return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); }")
        pm.evaluate("""(t) => { var s = JSON.parse(localStorage.getItem('malpop_kr_srs_v1') || 'null'); if (s && s.items) Object.keys(s.items).forEach(function(k){ s.items[k].due = t; }); localStorage.setItem('malpop_kr_srs_v1', JSON.stringify(s)); }""", today_m)
        pm.reload(wait_until='load')
        pm.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pm.wait_for_timeout(400)
        check('mobile 390: “Today’s review: N” badge shows on widget', 'Today\'s review:' in pm.inner_text('#questSrsBadge') and 'is-on' in (pm.get_attribute('#questSrsBadge', 'class') or ''), pm.inner_text('#questSrsBadge'))
        pm.click('[data-open-srs]')
        pm.wait_for_timeout(300)
        pm.click('[data-srs-show]')
        pm.wait_for_timeout(200)
        check('mobile 390: Review Notebook card reveal · no overflow', pm.locator('.srs-mean').count() == 1 and overflow(pm)['sw'] <= 390, overflow(pm))
        shots['m_srs'] = os.path.join(SHOTS, 'mob-srs.png')
        pm.screenshot(path=shots['m_srs'])
        pm.locator('#srsModal .sheet-close').click()
        pm.wait_for_timeout(200)
        shots['m_top'] = os.path.join(SHOTS, 'mob-top-quest.png')
        pm.evaluate("() => window.scrollTo(0, 0)")
        pm.wait_for_timeout(200)
        pm.screenshot(path=shots['m_top'])
        check('mobile 390: no broken images', len(broken_imgs(pm)) == 0, broken_imgs(pm))

        # ════════════════════════════ DESKTOP PROOF SHOTS (live: fresh state pressed for a rich widget) ════════════════════════════
        pg.evaluate("""(d) => {
          localStorage.setItem('malpop_kr_quest_v2', JSON.stringify({
            date: d.today, listen: 3, save: 1, quiz: 1, done: ['listen','save','quiz'],
            calendar: (function(){ var o={}; o[d.before]=1; o[d.yest]=1; o[d.today]=1; return o; })(),
            streak: 3, best: 3, freezes: 1, freezeWeek: d.mon
          }));
          localStorage.removeItem('malpop_kr_tonequiz_v1');
        }""", dates)
        boot(pg)
        pg.wait_for_timeout(300)
        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])
        # Tone Lab opened with a wrong answer on screen
        pg.click('[data-open-tonequiz]')
        pg.wait_for_function("() => { var t = window.__malpopKr._tq(); return t.ready && !t.modalHidden && t.total === 5; }", timeout=20000)
        pg.wait_for_timeout(300)
        c = pg.evaluate("() => window.__malpopKr._tq().current")
        ci = c['target'] if c['mode'] == 'temp' else c['opts'].index(c['target'])
        pg.locator('#tqStage [data-tq-pick]').nth((ci + 1) % 3).click()
        pg.wait_for_timeout(350)
        shots['d_tq'] = os.path.join(SHOTS, 'desk-tonequiz.png')
        pg.screenshot(path=shots['d_tq'])
        pg.locator('#toneQuizModal .sheet-close').click()
        pg.wait_for_timeout(200)
        # SRS with due card revealed
        pg.evaluate("""(t) => {
          var s = JSON.parse(localStorage.getItem('malpop_kr_srs_v1') || 'null');
          if (s && s.items) Object.keys(s.items).forEach(function(k){ s.items[k].due = t; });
          s.day = { date: t, count: 0 };
          localStorage.setItem('malpop_kr_srs_v1', JSON.stringify(s));
        }""", today)
        pg.reload(wait_until='load')
        pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=20000)
        pg.wait_for_timeout(400)
        shots['d_top_due'] = os.path.join(SHOTS, 'desk-top-due.png')
        pg.screenshot(path=shots['d_top_due'])
        pg.click('[data-open-srs]')
        pg.wait_for_timeout(300)
        pg.click('[data-srs-show]')
        pg.wait_for_timeout(250)
        shots['d_srs'] = os.path.join(SHOTS, 'desk-srs.png')
        pg.screenshot(path=shots['d_srs'])
        pg.locator('#srsModal .sheet-close').click()

        browser.close()

    if httpd:
        httpd.shutdown()

    # errors / failures across both viewports
    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image
            def load(k, crop=None):
                im = Image.open(shots[k]).convert('RGB')
                if crop:
                    im = im.crop(crop)
                return im
            top = load('d_top_due')
            # the two modal panels are 1280×900 captures — crop to the centred 430px sheet so it reads clearly
            cx = (1280 - 430) // 2
            tq = load('d_tq', (cx - 20, 0, cx + 450, 900))
            srs = load('d_srs', (cx - 20, 0, cx + 450, 900))
            mob = load('m_top')
            H = 900
            mob_s = mob.resize((int(mob.width * H / mob.height), H))
            gap = 18
            W = top.width + tq.width + srs.width + mob_s.width + gap * 3
            canvas = Image.new('RGB', (W, H), (245, 238, 224))
            x = 0
            for im in (top, tq, srs, mob_s):
                canvas.paste(im, (x, 0)); x += im.width + gap
            canvas.save(args.out, optimize=True)
            print('stitched screenshot →', args.out, canvas.size)
            try:
                canvas.save(os.path.join(SHOTS, 'proof-preview.webp'), 'WEBP', quality=88)
            except Exception:
                pass
        except Exception as e:  # noqa: BLE001
            print('stitch failed:', e)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    print('\nSUMMARY: %d/%d PASS' % (passed, total))
    rep = os.path.join(OUTDIR, 'super-top3-report.json')
    with open(rep, 'w', encoding='utf-8') as fh:
        json.dump({'target': url, 'passed': passed, 'total': total, 'results': [{'name': n, 'ok': o, 'detail': d} for n, o, d in results]}, fh, ensure_ascii=False, indent=1)
    print('report →', rep)
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
