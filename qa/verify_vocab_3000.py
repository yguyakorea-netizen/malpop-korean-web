#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 📚 Essential Korean Vocabulary 2,000 → 3,000 LIVE QA (15 topics · 10,330 search · 300 SAMPLE / 2,700 PRO).

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Safety copy: 3D mini-Taegeukgi logo (header · panels · favicon · apple-touch-icon), ← MalPop → https://malpop.com/,
    google notranslate, color-scheme light only, cream #FBF5EA, Naver meta intact, 15 mode tabs + 10 language chips,
    quest bar + 🎧 Hands-Free, 5 tel: buttons, 9:16 wallpaper canvas, 💘 Love & Rizz 200
  · 📚 Vocab 3,000 (data-vocab.js lazy): 15 topics × 200 = 3,000 · 300 SAMPLE (first 20 of every topic) / 2,700 PRO
      – 0 duplicate Hangul · 0 duplicate examples · 0 empty/undefined fields across 10 learner languages
      – existing 10 topics × 200 preserved · 5 new topics × 200 (work · beauty · tech · dating · culture)
      – banner · pills · card list 24 + Show more · flashcard · Pro unlock · filter per topic
  · 🔍 Global Search: index 9,330 → 10,330 (+1,000 Vocab) · new-word hits · 📚 badge · jump to Vocab
  · 🎧 Hands-Free on the Vocab tab (queue = 3,000 lines; topic filter 200) · ＋ Review (SRS v:<id>) on new & old words
  · 10 learner languages: banner / intro / meta / pills / cards localized (0 undefined · 0 misleading free wording)
  · Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100 ·
    Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200
  · 1280×900 desktop + 390×844 mobile (+ 320px narrow) · stitched proof screenshot

Usage: python3 qa/verify_vocab_3000.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'vocab-3000')
DEFAULT_OUT = '/workspace/downloads/korean-vocab-3000-live-2026-12-28.png'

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


TTS_STUB_JS = """() => {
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
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 40);
  };
}"""

VOCAB_I18N_KEYS = ['vocabBannerTitle', 'vocabBannerBadge', 'vocabBannerSub', 'vocabBrandSub', 'vocabTitle', 'vocabIntro',
                   'metaHintVocab', 'catFreeVocab', 'proNoteVocab', 'proF6t', 'proF6s']
BANNED_ALLFREE = re.compile(r'all[\s\-]*free|everything\s+free|100%\s*free|전체\s*무료|모두\s*무료|すべて無料|全部無料|全部免費|全免費|全免费|todo\s+gratis|todos\s+gratis|semua\s+gratis|tất\s+cả\s+miễn\s+phí|ฟรีทั้งหมด|tout\s+gratuit|tous\s+gratuits|alles\s+kostenlos|komplett\s+kostenlos', re.I)
LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']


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
            pg.wait_for_function("() => !!window.__malpopKr && !!document.querySelector('#questBar .quest-top')", timeout=30000)
            pg.wait_for_timeout(350)

        def open_vocab(pg):
            pg.click('#vocabBanner')
            pg.wait_for_function("() => window.__malpopKr._vocabReady()", timeout=40000)
            pg.wait_for_timeout(300)

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())
        meta_desc = pg.evaluate("() => document.querySelector('meta[name=\"description\"]').content")
        check('meta description: 3,000 essential Korean words across 15 topics', '3,000 essential Korean words across 15 topics' in meta_desc, meta_desc[:90])

        # safety copy + structure
        head = pg.evaluate("""() => ({
          logo: document.querySelector('.logo-img') ? document.querySelector('.logo-img').getAttribute('src') : '',
          logoOk: (function(){var i=document.querySelector('.logo-img'); return !!(i && i.complete && i.naturalWidth > 0);})(),
          vcLogos: Array.from(document.querySelectorAll('.vc-logo, .mpq-logo')).map(i => i.getAttribute('src')),
          backTxt: document.querySelector('.wp-back') ? document.querySelector('.wp-back').textContent.trim() : '',
          backHref: document.querySelector('.wp-back') ? document.querySelector('.wp-back').getAttribute('href') : '',
          google: document.querySelector('meta[name="google"]') ? document.querySelector('meta[name="google"]').content : null,
          colorMeta: document.querySelector('meta[name="color-scheme"]') ? document.querySelector('meta[name="color-scheme"]').content : null,
          colorCss: getComputedStyle(document.documentElement).colorScheme,
          bodyBg: getComputedStyle(document.querySelector('.app') || document.body).backgroundColor,
          htmlBg: getComputedStyle(document.documentElement).backgroundColor,
          icons: Array.from(document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')).map(l => l.href),
          naver: document.querySelector('meta[name="naver-site-verification"]') ? document.querySelector('meta[name="naver-site-verification"]').content : null,
          tabs: document.querySelectorAll('.mode-tab').length,
          tabIds: Array.from(document.querySelectorAll('.mode-tab')).map(b => b.getAttribute('data-tab')),
          langBtns: document.querySelectorAll('.lang-btn').length,
          loveTabTxt: document.querySelector('#tab-love') ? document.querySelector('#tab-love').textContent.trim() : '',
          hfBtn: document.querySelector('#questBar [data-hf-open]') ? document.querySelector('#questBar [data-hf-open]').innerText.replace(/\\s+/g, ' ').trim() : '',
          hfBarHidden: document.querySelector('#hfBar') ? document.querySelector('#hfBar').hidden : null,
          questSteps: document.querySelectorAll('#questBar .quest-step').length,
          questDays: document.querySelectorAll('#questBar .quest-day').length,
          questActs: document.querySelectorAll('#questBar .quest-act').length,
          banner: {
            title: document.querySelector('#vocabBanner .qb-title') ? document.querySelector('#vocabBanner .qb-title').textContent.trim() : '',
            badge: document.querySelector('#vocabBanner .qb-badge') ? document.querySelector('#vocabBanner .qb-badge').textContent.trim() : '',
            sub: document.querySelector('#vocabBannerSub') ? document.querySelector('#vocabBannerSub').textContent.trim() : '',
            aria: document.querySelector('#vocabBanner') ? document.querySelector('#vocabBanner').getAttribute('aria-label') : ''
          }
        })""")
        check('header logo = 3D mini-Taegeukgi (loaded)', 'malpop-3d-handflag-korean' in head['logo'] and head['logoOk'], head['logo'])
        check('panel header logos = 3D mini-Taegeukgi', len(head['vcLogos']) == 3 and all('malpop-3d-handflag-korean' in s for s in head['vcLogos']), head['vcLogos'])
        check('back link ← MalPop → https://malpop.com/', head['backTxt'] == '← MalPop' and head['backHref'] == 'https://malpop.com/', head['backTxt'] + ' | ' + head['backHref'])
        check('meta google notranslate', head['google'] == 'notranslate', head['google'])
        check('color-scheme light meta + CSS light only', head['colorMeta'] == 'light' and head['colorCss'] == 'light only', head['colorMeta'] + ' / ' + head['colorCss'])
        check('cream background #FBF5EA (rgb(251, 245, 234)) on the app column + html', head['bodyBg'] == 'rgb(251, 245, 234)' and head['htmlBg'] == 'rgb(251, 245, 234)', (head['bodyBg'], head['htmlBg']))
        check('favicon + apple-touch-icon 3D links', len(head['icons']) == 3 and all(('favicon-3d' in u or 'apple-touch-icon-3d' in u) for u in head['icons']), head['icons'])
        check('Naver verification meta intact', head['naver'] == '595590c019b4dd6a0d170fb44a1024c927a3abca', head['naver'])
        check('15 mode tabs + 10 language chips', head['tabs'] == 15 and head['langBtns'] == 10 and head['tabIds'][-1] == 'love', (head['tabs'], head['langBtns']))
        check('tab 💘 Love & Rizz (200) label present', 'Love & Rizz (200)' in head['loveTabTxt'], head['loveTabTxt'])
        check('quest bar intact: 3 steps · 7-day calendar · 3 actions (Hands-Free · Tone Lab · Review)', head['questSteps'] == 3 and head['questDays'] == 7 and head['questActs'] == 3, (head['questSteps'], head['questDays'], head['questActs']))
        check('🎧 Hands-Free entry button in the 3-min course bar', head['hfBtn'].startswith('🎧 Hands-Free') and head['hfBarHidden'] is True, head['hfBtn'])
        check('Vocab banner: Essential Vocab 3,000 · 300 free · 15 topics × 200 words · aria 3,000',
              head['banner']['title'] == 'Essential Vocab 3,000' and head['banner']['badge'] == '300 free'
              and head['banner']['sub'] == '15 topics × 200 words · 10 languages · flashcards'
              and head['banner']['aria'] == 'Essential Korean Vocabulary 3,000', head['banner'])
        check('0 broken images before open', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('no horizontal overflow at 1280 before open', overflow(pg)['sw'] <= 1280, overflow(pg))

        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) 📚 Vocab 3,000 data integrity ──
        open_vocab(pg)
        vdata = pg.evaluate("""() => {
          var V = window.__malpopKr._vocab();
          var items = V.items, topics = V.topics;
          var ids = {}, ko = {}, exko = {}, exen = {};
          var dupId = 0, dupKo = 0, dupExKo = 0, dupExEn = 0, empty = 0, undef = 0, missingLang = 0;
          var keysLang = ['en','ja','zh','es','id','vi','th','pt','fr','de'];
          var badItems = [];
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            if (ids[it.id]) dupId++; ids[it.id] = 1;
            if (ko[it.ko]) dupKo++; ko[it.ko] = 1;
            if (exko[it.ex_ko]) dupExKo++; exko[it.ex_ko] = 1;
            if (exen[it.ex_en]) dupExEn++; exen[it.ex_en] = 1;
            var fields = ['id','cat','ko','pos','easy','kana','zh_phon','ex_ko','ex_easy','ex_kana','ex_zh_phon'];
            keysLang.forEach(function(l){ fields.push('meaning_' + l); fields.push('ex_' + l); });
            for (var f = 0; f < fields.length; f++) {
              var v = it[fields[f]];
              if (typeof v !== 'string' || !v.trim()) { empty++; if (badItems.length < 5) badItems.push(it.id + '.' + fields[f] + '=empty'); }
              else if (v.indexOf('undefined') >= 0 || v.indexOf('[object Object]') >= 0) { undef++; if (badItems.length < 5) badItems.push(it.id + '.' + fields[f]); }
            }
            if (it.cat !== 'work' && it.cat !== 'beauty' && it.cat !== 'tech' && it.cat !== 'dating' && it.cat !== 'culture') {
              // existing 10-language fields also complete
            }
          }
          var perCat = {}, freePerCat = {}, okFree = true;
          items.forEach(function(it){
            perCat[it.cat] = (perCat[it.cat] || 0) + 1;
            if (it.free) freePerCat[it.cat] = (freePerCat[it.cat] || 0) + 1;
          });
          // rule: first 20 of every topic free, the rest pro
          topics.forEach(function(tp){
            var list = items.filter(function(it){ return it.cat === tp.id; });
            for (var i = 0; i < list.length; i++) {
              var want = i < 20;
              if (!!list[i].free !== want) okFree = false;
            }
            if (tp.count !== 200 || tp.free !== 20) okFree = false;
          });
          var newItems = items.slice(2000);
          var newCats = {}; newItems.forEach(function(it){ newCats[it.cat] = (newCats[it.cat] || 0) + 1; });
          var newPhon = newItems.filter(function(it){ return it.easy && it.kana && it.zh_phon && it.ex_easy && it.ex_kana && it.ex_zh_phon; }).length;
          var new10 = newItems.filter(function(it){
            return keysLang.every(function(l){ return it['meaning_' + l] && it['ex_' + l]; });
          }).length;
          var topicMeta = topics.map(function(tp){ return { id: tp.id, icon: tp.icon, count: tp.count, free: tp.free, name_en: tp.name_en, tag_en: tp.tagline_en,
            langs: keysLang.every(function(l){ return !!(tp['name_' + l] && tp['tagline_' + l]); }) }; });
          var newSample = { first: newItems[0], work20: newItems[19], work21: newItems[20], last: newItems[newItems.length - 1] };
          return {
            total: V.total, freeTotal: V.freeTotal, freeRule: V.freeRule, exampleTotal: V.exampleTotal,
            nItems: items.length, nTopics: topics.length, freeCount: items.filter(function(it){ return it.free; }).length,
            dupId: dupId, dupKo: dupKo, dupExKo: dupExKo, dupExEn: dupExEn, empty: empty, undef: undef, badItems: badItems,
            perCat: perCat, freePerCat: freePerCat, okFree: okFree, newCats: newCats, newPhon: newPhon, new10: new10,
            topicMeta: topicMeta, newSample: newSample
          };
        }""")
        check('Vocab header: total 3,000 · freeTotal 300 · exampleTotal 3,000 · 15 topics × 200 · 3,000 items',
              vdata['total'] == 3000 and vdata['freeTotal'] == 300 and vdata['exampleTotal'] == 3000 and vdata['nTopics'] == 15 and vdata['nItems'] == 3000
              and all(c == 200 for c in vdata['perCat'].values()), (vdata['total'], vdata['freeTotal'], vdata['nItems'], len(vdata['perCat'])))
        check('300 SAMPLE / 2,700 PRO: first 20 words of every one of the 15 topics free, the rest locked',
              vdata['freeCount'] == 300 and vdata['okFree'] is True and all(v == 20 for v in vdata['freePerCat'].values()) and len(vdata['freePerCat']) == 15,
              (vdata['freeCount'], vdata['freePerCat']))
        check('0 duplicate ids · 0 duplicate Hangul · 0 duplicate ex_ko · 0 duplicate ex_en across 3,000',
              vdata['dupId'] == 0 and vdata['dupKo'] == 0 and vdata['dupExKo'] == 0 and vdata['dupExEn'] == 0,
              (vdata['dupId'], vdata['dupKo'], vdata['dupExKo'], vdata['dupExEn']))
        check('0 empty fields · 0 undefined across 3,000 items × (meanings + examples in 10 languages + phonetics)',
              vdata['empty'] == 0 and vdata['undef'] == 0, (vdata['empty'], vdata['undef'], vdata['badItems']))
        new_cat_ok = vdata['newCats'] == {'work': 200, 'beauty': 200, 'tech': 200, 'dating': 200, 'culture': 200}
        check('5 new topics × 200 = +1,000 (work · beauty · tech · dating · culture)', new_cat_ok, vdata['newCats'])
        check('new 1,000: phonetics complete (easy · kana · zh_phon · ex_easy · ex_kana · ex_zh_phon) in 1,000/1,000', vdata['newPhon'] == 1000, vdata['newPhon'])
        check('new 1,000: meanings + examples present in all 10 learner languages in 1,000/1,000', vdata['new10'] == 1000, vdata['new10'])
        new_topics = [t for t in vdata['topicMeta'] if t['id'] in ('work', 'beauty', 'tech', 'dating', 'culture')]
        check('5 new topic headers: 10-language name + tagline · count 200 · free 20',
              len(new_topics) == 5 and all(t['langs'] and t['count'] == 200 and t['free'] == 20 for t in new_topics),
              [(t['id'], t['icon'], t['name_en']) for t in new_topics])
        check('SAMPLE/PRO boundary: new item #20 free · #21 PRO · last item = voc-culture-200 품앗이',
              vdata['newSample']['work20']['ko'] == '휴무' and vdata['newSample']['work20']['free'] is True
              and vdata['newSample']['work21']['ko'] == '병가' and vdata['newSample']['work21']['free'] is False
              and vdata['newSample']['last']['id'] == 'voc-culture-200' and vdata['newSample']['last']['ko'] == '품앗이',
              (vdata['newSample']['work20']['ko'], vdata['newSample']['work21']['ko'], vdata['newSample']['last']['id']))

        # ── 2) Vocab panel UI (EN) ──
        ui = pg.evaluate("""() => ({
          count: document.querySelector('#vocabCount').textContent.trim(),
          title: document.querySelector('#vocabTitle').textContent.trim(),
          intro: document.querySelector('#vocabIntro').textContent.trim(),
          brand: document.querySelector('#panel-vocab .vc-brand-sub').textContent.trim(),
          hint: document.querySelector('#vocabMetaHint').textContent.trim(),
          pills: Array.from(document.querySelectorAll('#vocabTopicPills .pill')).map(function(b){ return b.textContent.trim(); }),
          cards: document.querySelectorAll('#vocabList .vocab-card').length,
          freeBadges: document.querySelectorAll('#vocabList .vocab-card .free-badge').length,
          proBadges: document.querySelectorAll('#vocabList .vocab-card .pro-badge').length,
          locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length,
          firstCard: (function(){ var c = document.querySelector('#vocabList .vocab-card'); return c ? { id: c.getAttribute('data-id'), ko: (c.querySelector('.vc-hangul') || {}).textContent, txt: c.innerText.replace(/\\s+/g,' ').trim().slice(0, 90) } : null; })(),
          sixthCardPro: (function(){ var c = document.querySelectorAll('#vocabList .vocab-card')[5]; return c ? c.classList.contains('is-locked') : null; })(),
          twentiethCardPro: (function(){ var c = document.querySelectorAll('#vocabList .vocab-card')[19]; return c ? c.classList.contains('is-locked') : null; })(),
          twentyFirstPro: (function(){ var c = document.querySelectorAll('#vocabList .vocab-card')[20]; return c ? c.querySelector('.pro-badge') ? true : false : null; })(),
          more: document.querySelector('#vocabList [data-vocab-more]') ? document.querySelector('#vocabList [data-vocab-more]').textContent.trim() : null,
          undefinedInPanel: (document.querySelector('#panel-vocab').innerText.indexOf('undefined') >= 0) || (document.querySelector('#panel-vocab').innerText.indexOf('[object Object]') >= 0)
        })""")
        check('Vocab panel UI (EN): count 3000 words · title 3,000 · intro 15 topics × 200 · 300 free · 2,700 Pro · brand Vocab 3,000',
              ui['count'] == '3000 words' and ui['title'] == 'Essential Korean Vocabulary 3,000' and ui['intro'] == '15 topics × 200 everyday words · 300 free · 2,700 Pro'
              and 'Vocab 3,000' in ui['brand'] and ui['hint'] == 'First 20 words in every topic are free', ui)
        check('Topic pills: All · 3,000 + 15 topics + Saved = 17 pills', len(ui['pills']) == 17 and ui['pills'][0] == 'All · 3,000' and ui['pills'][-1].startswith('🔖 Saved'), ui['pills'][:3] + ui['pills'][-2:])
        check('Card list page 1 = 24 cards · 20 FREE badges · 4 PRO locked · #6 free · #20 free · #21 PRO',
              ui['cards'] == 24 and ui['freeBadges'] == 20 and ui['proBadges'] == 4 and ui['locked'] == 4
              and ui['sixthCardPro'] is False and ui['twentiethCardPro'] is False and ui['twentyFirstPro'] is True,
              (ui['cards'], ui['freeBadges'], ui['proBadges'], ui['locked'], ui['sixthCardPro'], ui['twentiethCardPro'], ui['twentyFirstPro']))
        check('first card = voc-greet-01 안녕 (FREE badge) · Show more (+2,976)', ui['firstCard']['id'] == 'voc-greet-01' and ui['firstCard']['ko'] == '안녕' and ui['more'] is not None and '2976' in ui['more'], (ui['firstCard'], ui['more']))
        check('0 undefined in Vocab panel', ui['undefinedInPanel'] is False)

        # Show more
        pg.click('#vocabList [data-vocab-more]')
        pg.wait_for_timeout(200)
        after_more = pg.evaluate("() => document.querySelectorAll('#vocabList .vocab-card').length")
        check('Show more → 48 cards rendered', after_more == 48, after_more)

        # filter: work (new topic)
        pg.click('#vocabTopicPills .pill[data-vocfilter="work"]')
        pg.wait_for_timeout(250)
        wf = pg.evaluate("""() => ({
          count: document.querySelector('#vocabCount').textContent.trim(),
          cards: document.querySelectorAll('#vocabList .vocab-card').length,
          firstKo: (document.querySelector('#vocabList .vc-hangul') || {}).textContent,
          firstId: (document.querySelector('#vocabList .vocab-card') || { getAttribute: function(){ return ''; } }).getAttribute('data-id'),
          free: document.querySelectorAll('#vocabList .free-badge').length,
          pro: document.querySelectorAll('#vocabList .pro-badge').length,
          locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length,
          more: document.querySelector('#vocabList [data-vocab-more]') ? document.querySelector('#vocabList [data-vocab-more]').textContent.trim() : null,
          firstEx: (document.querySelector('#vocabList .vc-ex') || {}).innerText ? document.querySelector('#vocabList .vc-ex').innerText.replace(/\\s+/g,' ').trim().slice(0, 80) : ''
        })""")
        check('Filter 💼 work → 200 words · first card voc-work-01 출장비 (FREE) · 24 cards · 20 free / 4 PRO · Show more +176',
              wf['count'] == '200 words' and wf['cards'] == 24 and wf['firstKo'] == '출장비' and wf['firstId'] == 'voc-work-01'
              and wf['free'] == 20 and wf['pro'] == 4 and wf['locked'] == 4 and wf['more'] and '176' in wf['more'], wf)

        # flashcard mode on work filter
        pg.click('.vc-mode[data-vocab-mode="flash"]')
        pg.wait_for_timeout(200)
        fl = pg.evaluate("""() => ({
          count: document.querySelector('#vocabFlashCount').textContent.trim(),
          ko: (document.querySelector('#vocabFlash .vc-flash-ko') || {}).textContent,
          flip: document.querySelector('#vocabFlash') ? document.querySelector('#vocabFlash').getAttribute('data-vocab-flip') : null,
          acts: document.querySelectorAll('#vocabFlashActs .ex-btn').length
        })""")
        pg.click('#vocabFlash')
        pg.wait_for_timeout(150)
        fl2 = pg.evaluate("() => ({ flipped: document.querySelector('#vocabFlash') ? document.querySelector('#vocabFlash').classList.contains('is-flipped') : null, pressed: document.querySelector('#vocabFlash') ? document.querySelector('#vocabFlash').getAttribute('aria-pressed') : null })")
        check('Vocab flashcard: work filter 1 / 200 · front 출장비 · flip toggles is-flipped', fl['count'] == '1 / 200' and fl['ko'] == '출장비' and fl['flip'] == 'voc-work-01' and fl2['flipped'] is True and fl2['pressed'] == 'true', (fl, fl2))
        pg.click('.vc-mode[data-vocab-mode="list"]')
        pg.wait_for_timeout(150)

        # Pro unlock: all work cards unlocked
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(200)
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(200)
        pro_lock = pg.evaluate("() => ({ locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length, cards: document.querySelectorAll('#vocabList .vocab-card').length })")
        check('Pro unlock: 24 visible cards unlocked (0 locked)', pro_lock['cards'] == 24 and pro_lock['locked'] == 0, pro_lock)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(150)

        shots['d_vocab'] = os.path.join(SHOTS, 'desk-vocab.png')
        pg.screenshot(path=shots['d_vocab'])

        # filter to new topic for a nice screenshot
        pg.click('#vocabTopicPills .pill[data-vocfilter="tech"]')
        pg.wait_for_timeout(250)
        tf = pg.evaluate("() => ({ count: document.querySelector('#vocabCount').textContent.trim(), first: (document.querySelector('#vocabList .vc-hangul') || {}).textContent, cards: document.querySelectorAll('#vocabList .vocab-card').length })")
        check('Filter 📱 tech → 200 words · first card 스마트폰', tf['count'] == '200 words' and tf['first'] == '스마트폰' and tf['cards'] == 24, tf)
        shots['d_vocab_tech'] = os.path.join(SHOTS, 'desk-vocab-tech.png')
        pg.screenshot(path=shots['d_vocab_tech'])

        # ── 3) ＋ Review (SRS) on new & old words ──
        pg.click('#vocabTopicPills .pill[data-vocfilter="work"]')
        pg.wait_for_timeout(200)
        pg.click('#vocabList [data-srs-add="v:voc-work-01"]')
        pg.wait_for_timeout(200)
        srs1 = pg.evaluate("() => window.__malpopKr._srs()")
        pg.evaluate("() => window.__malpopKr._srsAddKey('v:voc-greet-01')")
        pg.wait_for_timeout(150)
        srs2 = pg.evaluate("() => window.__malpopKr._srs()")
        check('SRS: ＋ Review on voc-work-01 adds v:voc-work-01 (src vocab · box 1) and voc-greet-01 also adds',
              srs1['total'] == 1 and 'v:voc-work-01' in srs1['items'] and srs1['items']['v:voc-work-01']['ko'] == '출장비' and srs1['items']['v:voc-work-01']['src'] == 'vocab'
              and srs2['total'] == 2 and 'v:voc-greet-01' in srs2['items'], (srs1['total'], list(srs1['items'].keys()), srs2['total']))
        pressed = pg.evaluate("() => { var b = document.querySelector('#vocabList [data-srs-add=\"v:voc-work-01\"]'); return b ? b.getAttribute('aria-pressed') : null; }")
        check('SRS: button state flips to ✓ (aria-pressed=true) on the card', pressed == 'true', pressed)

        # ── 4) 🔍 Global Search: index 10,330 · new-word hits · jump ──
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 10330; }", timeout=90000)
        pg.wait_for_timeout(250)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = 10,330 entries (9,330 → 10,330 · +1,000 Vocab)', srch['indexed'] == 10330, srch['indexed'])
        meta0 = pg.inner_text('#searchMeta')
        check('Search prompt meta shows 10,330 items', '10,330' in meta0, meta0)
        pg.fill('#searchInput', '출장비')
        pg.wait_for_timeout(400)
        hit = pg.evaluate("""() => {
          var st = window.__malpopKr._search();
          var rows = Array.from(document.querySelectorAll('#searchResults .srch-item')).map(function(e){
            var m = e.querySelector('.srch-main');
            return { ko: (e.querySelector('.srch-ko') || {}).textContent || '', badge: (e.querySelector('.srch-badge') || {}).textContent || '', go: m ? m.getAttribute('data-srch-go') : null, txt: e.innerText.replace(/\\s+/g,' ').trim().slice(0, 80) };
          });
          return { st: st, rows: rows, meta: document.querySelector('#searchMeta').textContent };
        }""")
        check('Search 출장비 → top result is 📚 Vocab voc-work-01 (data-srch-go=vocab)',
              hit['st']['shown'] >= 1 and hit['st']['results'][0]['kind'] == 'vocab' and hit['st']['results'][0]['id'] == 'voc-work-01' and hit['rows'][0]['go'] == 'vocab' and '📚' in hit['rows'][0]['badge'],
              (hit['st']['results'][:2], hit['rows'][:1], hit['meta']))
        pg.fill('#searchInput', '품앗이')
        pg.wait_for_timeout(400)
        hit2 = pg.evaluate("() => window.__malpopKr._search()")
        check('Search 품앗이 → finds new item voc-culture-200', hit2['shown'] >= 1 and any(r['kind'] == 'vocab' and r['id'] == 'voc-culture-200' for r in hit2['results']), hit2['results'][:2])
        pg.fill('#searchInput', 'smartphone')
        pg.wait_for_timeout(400)
        hit3 = pg.evaluate("() => window.__malpopKr._searchQuery('smartphone')")
        pg.fill('#searchInput', '출장비')
        pg.wait_for_timeout(400)
        pg.click('#searchResults .srch-main')
        pg.wait_for_timeout(400)
        jumped = pg.evaluate("() => ({ modalHidden: document.querySelector('#searchModal').hidden, vocabOpen: document.body.classList.contains('vocab-open'), activeTab: document.querySelector('.mode-tab.is-active') ? document.querySelector('.mode-tab.is-active').getAttribute('data-tab') : null })")
        check('Search tap-to-jump: closes search and opens the Vocab view', jumped['modalHidden'] is True and jumped['vocabOpen'] is True, jumped)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)

        # ── 5) 🎧 Hands-Free on Vocab tab ──
        pg.evaluate("() => localStorage.removeItem('malpop_kr_hf_day_v1')")
        pg.evaluate(TTS_STUB_JS)
        open_vocab(pg)
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(200)
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(150)
        pg.click('#panel-vocab [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=6000)
        pg.wait_for_timeout(200)
        hfv = pg.evaluate("() => window.__malpopKr._hf()")
        exp0 = pg.evaluate("() => { var it = window.__malpopKr._vocab().items[0]; return { ko: it.ex_ko, mean: it.ex_en }; }")
        check('Hands-Free on Vocab: queue = 3,000 lines · starts on line 1 (안녕! 오늘 날씨 좋다.) · tab vocab',
              hfv['open'] is True and hfv['playing'] is True and hfv['tab'] == 'vocab' and hfv['total'] == 3000 and hfv['idx'] == 0
              and hfv['cur']['ko'] == exp0['ko'] and hfv['cur']['meaning'] == exp0['mean'],
              (hfv['tab'], hfv['total'], hfv['cur'], exp0))
        check('Hands-Free step queue: Korean 1.0x → 800ms → meaning(en-US) → 800ms → Korean 0.8x',
              [x['kind'] for x in hfv['stepList']] == ['ko', 'pause', 'meaning', 'pause', 'ko'] and hfv['stepList'][2]['text'] == exp0['mean'], hfv['stepList'])
        pg.click('#hfClose')
        pg.wait_for_timeout(200)
        # topic filter → 200-line queue
        pg.click('#vocabTopicPills .pill[data-vocfilter="dating"]')
        pg.wait_for_timeout(200)
        pg.evaluate("() => localStorage.removeItem('malpop_kr_hf_day_v1')")
        pg.click('#panel-vocab [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=6000)
        pg.wait_for_timeout(150)
        hfd = pg.evaluate("() => window.__malpopKr._hf()")
        check('Hands-Free follows the Vocab topic filter: 💕 dating → 200 lines · first = 남자친구와 영화를 봤어요.',
              hfd['total'] == 200 and hfd['cur']['ko'] == '남자친구와 영화를 봤어요.', (hfd['total'], hfd['cur']))
        pg.click('#hfClose')
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(150)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(200)

        # ── 6) 10-language audit ──
        lang_audit = pg.evaluate("""(keys) => {
          var issues = [], samples = {};
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            var I = window.__malpopKr._i18n[l];
            keys.forEach(function(k){
              var v = I[k];
              if (typeof v !== 'string' || !v.trim()) issues.push(l + ':' + k + ' missing');
              else if (v.indexOf('undefined') >= 0 || v.indexOf('[object Object]') >= 0) issues.push(l + ':' + k + ' undefined');
              else if (v.indexOf('2,000') >= 0 || v.indexOf('1,950') >= 0) issues.push(l + ':' + k + ' stale 2,000');
            });
          });
          return { issues: issues };
        }""", VOCAB_I18N_KEYS)
        check('Vocab i18n: 11 keys × 10 languages complete · 0 undefined · 0 stale 2,000/1,950 strings', len(lang_audit['issues']) == 0, lang_audit['issues'][:6])

        pg.evaluate("() => window.__malpopKr._setPro(false)")
        lang_fail, undef_hits, allfree_hits, lang_rows = [], [], [], []
        for code in LANGS:
            pg.evaluate("(c) => window.__malpopKr.setLang(c)", code)
            pg.wait_for_timeout(160)
            open_vocab(pg)
            pg.wait_for_timeout(180)
            probe = pg.evaluate("""(c) => {
              var I = window.__malpopKr._i18n[c];
              function T(sel) { var e = document.querySelector(sel); return e ? e.textContent.trim() : '__MISSING__'; }
              var bannerTitle = T('#vocabBanner .qb-title'), badge = T('#vocabBanner .qb-badge'), sub = T('#vocabBannerSub');
              var title = T('#vocabTitle'), intro = T('#vocabIntro'), hint = T('#vocabMetaHint'), count = T('#vocabCount');
              var pills = Array.from(document.querySelectorAll('#vocabTopicPills .pill')).map(function(b){ return b.textContent.trim(); });
              var V = window.__malpopKr._vocab();
              var newTopic = V.topics.filter(function(t){ return t.id === 'work'; })[0];
              var workPill = pills.filter(function(p){ return p.indexOf(newTopic['name_' + c]) >= 0; })[0] || '';
              var panel = (document.querySelector('#panel-vocab') || {}).innerText || '';
              var firstCard = (document.querySelector('#vocabList .vocab-card') || {}).innerText || '';
              var firstItem = V.items[0];
              return {
                exp: { title: I.vocabBannerTitle, badge: I.vocabBannerBadge, sub: I.vocabBannerSub, vocabulary: I.vocabTitle, intro: I.vocabIntro, hint: I.metaHintVocab },
                got: { title: bannerTitle, badge: badge, sub: sub, vocabulary: title, intro: intro, hint: hint, count: count },
                workPill: workPill, pillCount: pills.length, panel: panel, firstCard: firstCard,
                expFirstMean: firstItem['meaning_' + c]
              };
            }""", code)
            g, e = probe['got'], probe['exp']
            if (g['title'] != e['title'] or g['badge'] != e['badge'] or g['sub'] != e['sub'] or g['vocabulary'] != e['vocabulary'] or g['intro'] != e['intro'] or g['hint'] != e['hint']):
                lang_fail.append((code, g, e))
            if 'undefined' in probe['panel'] or '[object Object]' in probe['panel'] or 'undefined' in probe['firstCard']:
                undef_hits.append(code)
            if probe['expFirstMean'] not in probe['firstCard']:
                lang_fail.append((code, 'firstCard meaning', probe['expFirstMean'], probe['firstCard'][:60]))
            if not probe['workPill']:
                lang_fail.append((code, 'work pill', probe['pillCount']))
            blob = (probe['panel'] + '\n' + ' '.join([]))
            m = BANNED_ALLFREE.search(blob)
            if m:
                allfree_hits.append((code, m.group(0)))
            lang_rows.append((code, g['title'], g['badge'], g['intro'], probe['workPill']))
            pg.click('#vocabBackBtn')
            pg.wait_for_timeout(120)
        check('10-language switch: banner title · badge · sub · title · intro · hint localized with 0 mismatch', len([x for x in lang_fail if isinstance(x[1], dict)]) == 0, lang_fail[:2])
        check('10-language switch: first Vocab card meaning localized · 💼 topic pill localized · 0 undefined',
              len([x for x in lang_fail if not isinstance(x[1], dict)]) == 0 and len(undef_hits) == 0, (lang_fail[:2], undef_hits[:3]))
        check('10-language switch: 0 "all free" / misleading free wording in the Vocab panel', len(allfree_hits) == 0, allfree_hits[:3])
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)

        # ── 7) regressions (all lazy data loaded by the search index) ──
        reg = pg.evaluate("""() => {
          var D = window.MALPOP_KR_DIALECTS, S = window.MALPOP_KR_SURVIVAL, P = window.MALPOP_KR_PATTERNS;
          var packs = window.__malpopKr.getPack();
          return {
            dialects: D.regions.reduce(function(n, r){ return n + r.items.length; }, 0),
            survival: S.items.length,
            patterns: P.items.length,
            vocab: window.__malpopKr._vocab().items.length,
            slang: packs.slang, cinema: packs.cinema, kpop: packs.kpop,
            album: packs.kpopAlbum.total, tone: window.__malpopKr._tone().total,
            places: window.__malpopKr._places().total, kfood: window.__malpopKr._kfood().total,
            biz: window.__malpopKr._parity().biz.total, hum: window.__malpopKr._parity().hum.total, lit: window.__malpopKr._parity().lit.total,
            love: window.__malpopKr._love().total,
            indexed: window.__malpopKr._search().indexed
          };
        }""")
        check('Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 3,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100',
              reg['dialects'] == 1000 and reg['survival'] == 800 and reg['patterns'] == 3000 and reg['vocab'] == 3000 and reg['slang'] == 500 and reg['cinema'] == 630 and reg['kpop'] == 100 and reg['album'] == 100, reg)
        check('Regressions: Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200',
              reg['tone'] == 100 and reg['places'] == 30 and reg['kfood'] == 30 and reg['biz'] == 140 and reg['hum'] == 300 and reg['lit'] == 200 and reg['love'] == 200, reg)
        check('Search index = sum of every tab (10,330)', reg['indexed'] == 10330, reg['indexed'])

        # tel: 5 buttons + wallpaper canvas 1080×1920 + Love 200 intact
        pg.evaluate("() => window.__malpopKr.setTab('survival')")
        pg.wait_for_timeout(450)
        misc = pg.evaluate("""() => ({
          tel: Array.from(document.querySelectorAll('#emgBar a[href^="tel:"]')).map(function(a){ return a.getAttribute('href'); }),
          wp: window.__malpopKr._wallpaper(),
          love: window.__malpopKr._love(),
          tabs: document.querySelectorAll('.mode-tab').length
        })""")
        check('Survival tel: 5 buttons intact (112 · 119 · 1339 · 1330 · 114)', len(misc['tel']) == 5 and misc['tel'][0] == 'tel:112' and 'tel:119' in misc['tel'] and 'tel:1339' in misc['tel'] and 'tel:1330' in misc['tel'] and 'tel:114' in misc['tel'], misc['tel'])
        check('📱 9:16 wallpaper canvas 1080×1920 intact', misc['wp']['canvasW'] == 1080 and misc['wp']['canvasH'] == 1920 and misc['wp']['previewW'] == 270, (misc['wp']['canvasW'], misc['wp']['canvasH']))
        check('💘 Love & Rizz 200 tab intact (200 total · 15 tabs)', misc['love']['total'] == 200 and misc['tabs'] == 15, (misc['love']['total'], misc['tabs']))

        check('desktop: 0 broken images (full run)', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('desktop: no horizontal overflow at 1280', overflow(pg)['sw'] <= 1280, overflow(pg))
        ctx.close()

        # ════════════════════════════ MOBILE 390×844 ════════════════════════════
        ctx_m = browser.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', color_scheme='light', is_mobile=True, has_touch=True, device_scale_factor=2)
        pgm = ctx_m.new_page()
        wire(pgm, 'mob')
        boot(pgm)
        check('mobile: no horizontal overflow at 390 on load', overflow(pgm)['sw'] <= 390, overflow(pgm))
        mb = pgm.evaluate("""() => {
          var b = document.querySelector('#vocabBanner'); var r = b.getBoundingClientRect();
          return { title: b.querySelector('.qb-title').textContent.trim(), badge: b.querySelector('.qb-badge').textContent.trim(), sub: document.querySelector('#vocabBannerSub').textContent.trim(),
            w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), sw: document.documentElement.scrollWidth };
        }""")
        check('mobile: Vocab banner visible (Essential Vocab 3,000 · 300 free · 15 topics × 200 words)', mb['title'] == 'Essential Vocab 3,000' and mb['badge'] == '300 free' and mb['sub'] == '15 topics × 200 words · 10 languages · flashcards' and mb['w'] <= 390 and mb['x'] >= 0, mb)
        shots['m_top'] = os.path.join(SHOTS, 'mob-top.png')
        pgm.screenshot(path=shots['m_top'])

        open_vocab(pgm)
        mob_v = pgm.evaluate("""() => ({
          count: document.querySelector('#vocabCount').textContent.trim(),
          cards: document.querySelectorAll('#vocabList .vocab-card').length,
          free: document.querySelectorAll('#vocabList .free-badge').length,
          pro: document.querySelectorAll('#vocabList .pro-badge').length,
          pills: document.querySelectorAll('#vocabTopicPills .pill').length,
          title: document.querySelector('#vocabTitle').textContent.trim(),
          sw: document.documentElement.scrollWidth, iw: innerWidth
        })""")
        check('mobile: Vocab panel 3000 words · 24 cards · 20 free / 4 PRO · 17 pills · no overflow',
              mob_v['count'] == '3000 words' and mob_v['cards'] == 24 and mob_v['free'] == 20 and mob_v['pro'] == 4 and mob_v['pills'] == 17 and mob_v['title'] == 'Essential Korean Vocabulary 3,000' and mob_v['sw'] <= 390,
              mob_v)
        shots['m_vocab'] = os.path.join(SHOTS, 'mob-vocab.png')
        pgm.screenshot(path=shots['m_vocab'])

        pgm.click('#vocabTopicPills .pill[data-vocfilter="dating"]')
        pgm.wait_for_timeout(300)
        mob_d = pgm.evaluate("""() => ({ count: document.querySelector('#vocabCount').textContent.trim(), first: (document.querySelector('#vocabList .vc-hangul') || {}).textContent,
          cards: document.querySelectorAll('#vocabList .vocab-card').length, sw: document.documentElement.scrollWidth })""")
        check('mobile: filter 💕 dating → 200 words · first 남자친구 · 24 cards · no overflow', mob_d['count'] == '200 words' and mob_d['first'] == '남자친구' and mob_d['cards'] == 24 and mob_d['sw'] <= 390, mob_d)
        shots['m_vocab_dating'] = os.path.join(SHOTS, 'mob-vocab-dating.png')
        pgm.screenshot(path=shots['m_vocab_dating'])

        # 320px narrow
        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        narrow = pgm.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, cards: document.querySelectorAll('#vocabList .vocab-card').length })")
        check('320px narrow: Vocab panel no horizontal overflow', narrow['sw'] <= 320 and narrow['cards'] > 0, narrow)
        pgm.set_viewport_size({'width': 390, 'height': 844})
        pgm.wait_for_timeout(200)
        check('mobile: 0 broken images', len(broken_imgs(pgm)) == 0, broken_imgs(pgm))
        ctx_m.close()
        browser.close()

    if httpd:
        httpd.shutdown()

    check('0 console errors (desktop + mobile)', len(console_errors) == 0, console_errors[:4])
    check('0 page errors (desktop + mobile)', len(page_errors) == 0, page_errors[:4])
    check('0 failed requests (desktop + mobile)', len(failed_requests) == 0, failed_requests[:4])

    # ── stitched proof screenshot ──
    if not args.no_stitch and shots:
        try:
            from PIL import Image, ImageDraw, ImageFont

            def load(k, crop=None):
                im = Image.open(shots[k]).convert('RGB')
                if crop:
                    im = im.crop(crop)
                return im

            d_top = load('d_top', (0, 0, 1280, 900)).resize((896, 630))
            d_v = load('d_vocab', (0, 0, 1280, 900)).resize((896, 630))
            d_t = load('d_vocab_tech', (0, 0, 1280, 900)).resize((896, 630))
            m1 = load('m_top', (0, 0, 780, 1688)).resize((300, 649))
            m2 = load('m_vocab', (0, 0, 780, 1688)).resize((300, 649))
            m3 = load('m_vocab_dating', (0, 0, 780, 1688)).resize((300, 649))
            W = 896 + 300 + 300 + 300 + 50
            H = 630 * 3 + 70
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
            except Exception:
                font = ImageFont.load_default()
            title = 'MalPop Korean · 📚 Vocab 2,000 → 3,000 (15 topics × 200) · 🔍 Search 10,330 · 300 SAMPLE / 2,700 PRO'
            dr.text((20, 18), title, fill=(31, 42, 68), font=font)
            canvas.paste(d_top, (20, 70))
            canvas.paste(d_v, (20, 70 + 630))
            canvas.paste(d_t, (20, 70 + 1260))
            canvas.paste(m1, (896 + 30, 70))
            canvas.paste(m2, (896 + 30 + 300 + 10, 70))
            canvas.paste(m3, (896 + 30 + 600 + 20, 70))
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, 'vocab-3000-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
