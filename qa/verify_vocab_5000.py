#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MalPop Korean — 📚 Essential Korean Vocabulary 3,000 → 5,000 + 🃏 3D Swipe Flashcard LIVE QA.

Runs the full flow on https://korean.malpop.com/ (or --local for the working copy):
  · HTTP 200 · 0 console errors · 0 page errors · 0 failed requests · 0 broken images · 0 horizontal overflow
  · Safety copy: 3D mini-Taegeukgi logo (header · panels · favicon · apple-touch-icon), ← MalPop → https://malpop.com/,
    google notranslate, color-scheme light only, cream #FBF5EA, Naver meta intact, 16 mode tabs + 10 language chips,
    og-card ?v=12430 · og:image:alt 12,430 items · 5,000 Vocab · 3D Swipe Flashcards
  · 📚 Vocab 5,000 (data-vocab.js 3,000 + lazy data-vocab-ext2k.js +2,000 chained before ready):
      25 topics × 200 = 5,000 · 500 SAMPLE (first 20 of every topic) / 4,500 PRO
      – 0 duplicate ids · 0 duplicate Hangul · 0 duplicate ex_ko · 0 duplicate ex_en across all 5,000
      – 0 empty/undefined fields across 10 learner languages + phonetics (easy · kana · zh_phon)
      – existing 15 topics × 200 (3,000) preserved · 10 new topics × 200: daily · office · trip · arts · kpop ·
        media · society · science · nuance · idiom
      – banner · pills 27 (All · 5,000 + 25 topics + Saved) · card list 24 + Show more (+4,976) · Pro unlock · topic filter
  · 🃏 3D Swipe Flashcard 3.0:
      – 3D flip (perspective + rotateY(180deg) matrix3d · backface-visibility hidden) by tap / Space
      – swipe left "Still confused" → auto-registers v:<id> in the 🔁 Review Notebook (SRS, wrong, due tomorrow)
        swipe right "Got it!" → next card (touch pointer swipe + desktop mouse drag + keyboard ← →)
      – shuffle (seeded order, off restores natural order) · auto-play (ko-KR TTS → flip → next) · N / M progress bar
      – topic / all selection (All 5,000 · topic 200) · locked card → Pro modal · 🎧 Hands-Free link
  · 🔍 Global Search: index 10,430 → 12,430 (+2,000 Vocab) · new-word hits · 📚 badge · jump to Vocab
  · 🎧 Hands-Free on the Vocab tab (queue = 5,000 lines; topic filter 200)
  · 10 learner languages: 21 VOCAB/FLASH i18n keys × 10 complete · 0 undefined · 0 stale 3,000/2,700/15-topic strings
  · Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100 ·
    Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · Glue Words 100
  · 1280×900 desktop + 390×844 mobile (+ 320px narrow) · ko card content & ja UI real captures · stitched proof screenshot

Usage: python3 qa/verify_vocab_5000.py [--local] [--url https://korean.malpop.com/] [--out PATH] [--no-stitch]
"""
import argparse, os, sys, json, re, threading, http.server, socketserver, functools

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
OUTDIR = os.path.join(HERE, 'out')
SHOTS = os.path.join(OUTDIR, 'vocab-5000')
DEFAULT_OUT = '/workspace/downloads/korean-vocab5k-flashcard-live-2026-12-28.png'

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
    setTimeout(function () { try { u.onend && u.onend(); } catch (e) {} }, 30);
  };
}"""

VOCAB_I18N_KEYS = ['vocabBannerTitle', 'vocabBannerBadge', 'vocabBannerSub', 'vocabBrandSub', 'vocabTitle', 'vocabIntro',
                   'metaHintVocab', 'catFreeVocab', 'proNoteVocab', 'proF6t', 'proF6s']
FLASH_I18N_KEYS = ['vocabFlashConfused', 'vocabFlashGotIt', 'vocabFlashSwipeHint', 'vocabFlashSwipeAria',
                   'vocabFlashShuffle', 'vocabFlashAuto', 'vocabFlashAutoStop', 'vocabFlashProgAria',
                   'vocabFlashAddedSrs', 'vocabFlashGotItToast']
ALL_I18N_KEYS = VOCAB_I18N_KEYS + FLASH_I18N_KEYS
STALE_PAT = re.compile(r'3,000|2,700|15 topics|15 topics|15テーマ|15 主題|15 temas|15 topik|15 chủ đề|15 หัวข้อ|15 sujets|15 Themen|300 free|300語無料|300 個免費|300 gratis|300 miễn phí|ฟรี 300|300 grátis|300 gratuits')
BANNED_ALLFREE = re.compile(r'all[\s\-]*free|everything\s+free|100%\s*free|전체\s*무료|모두\s*무료|すべて無料|全部無料|全部免費|全免費|全免费|todo\s+gratis|todos\s+gratis|semua\s+gratis|tất\s+cả\s+miễn\s+phí|ฟรีทั้งหมด|tout\s+gratuit|tous\s+gratuits|alles\s+kostenlos|komplett\s+kostenlos', re.I)
LANGS = ['en', 'ja', 'zh', 'es', 'id', 'vi', 'th', 'pt', 'fr', 'de']
NEW_TOPICS = ['daily', 'office', 'trip', 'arts', 'kpop', 'media', 'society', 'science', 'nuance', 'idiom']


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
            pg.wait_for_function("() => window.__malpopKr._vocabReady() && window.__malpopKr._vocabExtReady()", timeout=45000)
            pg.wait_for_timeout(300)

        # ════════════════════════════ DESKTOP 1280×900 ════════════════════════════
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', color_scheme='light')
        pg = ctx.new_page()
        wire(pg, 'desk')
        boot(pg)

        r = pg.request.get(url)
        check('HTTP 200', r.status == 200, r.status)
        check('page title MalPop Korean', 'MalPop Korean' in pg.title(), pg.title())

        meta = pg.evaluate("""() => ({
          desc: document.querySelector('meta[name="description"]').content,
          ogDesc: document.querySelector('meta[property="og:description"]').content,
          ogImg: document.querySelector('meta[property="og:image"]').content,
          ogAlt: document.querySelector('meta[property="og:image:alt"]').content,
          twDesc: document.querySelector('meta[name="twitter:description"]').content,
          twImg: document.querySelector('meta[name="twitter:image"]').content
        })""")
        check('meta description: 5,000 essential Korean words across 25 topics · 3D swipe flashcard',
              '5,000 essential Korean words across 25 topics' in meta['desc'] and '3D swipe flashcard' in meta['desc'], meta['desc'][:90])
        check('og/twitter description: 5,000 Korean words · 12,430-item search',
              '5,000 Korean words' in meta['ogDesc'] and '12,430-item search' in meta['ogDesc']
              and '5,000 Korean words' in meta['twDesc'] and '12,430-item search' in meta['twDesc'], (meta['ogDesc'][:80], meta['twDesc'][:80]))
        check('og-card.png ?v=12430 cache tag (og:image + twitter:image)',
              meta['ogImg'].endswith('/assets/og-card.png?v=12430') and meta['twImg'].endswith('/assets/og-card.png?v=12430'), (meta['ogImg'], meta['twImg']))
        check('og:image:alt: 12,430 items · 5,000 Vocab · 3D Swipe Flashcards',
              '12,430 items' in meta['ogAlt'] and '5,000 Vocab' in meta['ogAlt'] and '3D Swipe Flashcards' in meta['ogAlt'], meta['ogAlt'][:100])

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
          connectorsTabTxt: document.querySelector('#tab-connectors') ? document.querySelector('#tab-connectors').textContent.trim() : '',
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
        check('16 mode tabs + 10 language chips · last tab = connectors', head['tabs'] == 16 and head['langBtns'] == 10 and head['tabIds'][-2:] == ['love', 'connectors'], (head['tabs'], head['langBtns'], head['tabIds'][-3:]))
        check('quest bar intact: 3 steps · 7-day calendar · 3 actions (Hands-Free · Tone Lab · Review)', head['questSteps'] == 3 and head['questDays'] == 7 and head['questActs'] == 3, (head['questSteps'], head['questDays'], head['questActs']))
        check('🎧 Hands-Free entry button in the 3-min course bar', head['hfBtn'].startswith('🎧 Hands-Free') and head['hfBarHidden'] is True, head['hfBtn'])
        check('Vocab banner: Essential Vocab 5,000 · 500 free · 25 topics × 200 words · 10 languages · flashcards · aria 5,000',
              head['banner']['title'] == 'Essential Vocab 5,000' and head['banner']['badge'] == '500 free'
              and head['banner']['sub'] == '25 topics × 200 words · 10 languages · flashcards'
              and head['banner']['aria'] == 'Essential Korean Vocabulary 5,000', head['banner'])
        check('0 broken images before open', len(broken_imgs(pg)) == 0, broken_imgs(pg))
        check('no horizontal overflow at 1280 before open', overflow(pg)['sw'] <= 1280, overflow(pg))

        # lazy-load check: neither vocab script is requested until the Vocab banner opens
        lazy0 = pg.evaluate("""() => ({
          hasV: typeof window.MALPOP_KR_VOCAB !== 'undefined',
          hasExt: typeof window.MALPOP_KR_VOCAB_EXT2K !== 'undefined',
          scripts: Array.from(document.scripts).map(s => s.getAttribute('src') || '').filter(s => s.indexOf('data-vocab') >= 0),
          ready: window.__malpopKr._vocabReady()
        })""")
        check('Lazy load: no data-vocab*.js requested before opening Vocab (startup untouched)', lazy0['hasV'] is False and lazy0['hasExt'] is False and len(lazy0['scripts']) == 0 and lazy0['ready'] is False, lazy0)

        shots['d_top'] = os.path.join(SHOTS, 'desk-top.png')
        pg.screenshot(path=shots['d_top'])

        # ── 1) 📚 Vocab 5,000 data integrity ──
        open_vocab(pg)
        vdata = pg.evaluate("""() => {
          var V = window.__malpopKr._vocab();
          var E = window.MALPOP_KR_VOCAB_EXT2K;
          var items = V.items, topics = V.topics;
          var ids = {}, ko = {}, exko = {}, exen = {};
          var dupId = 0, dupKo = 0, dupExKo = 0, dupExEn = 0, empty = 0, undef = 0;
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
          }
          var perCat = {}, freePerCat = {}, okFree = true;
          items.forEach(function(it){
            perCat[it.cat] = (perCat[it.cat] || 0) + 1;
            if (it.free) freePerCat[it.cat] = (freePerCat[it.cat] || 0) + 1;
          });
          topics.forEach(function(tp){
            var list = items.filter(function(it){ return it.cat === tp.id; });
            for (var i = 0; i < list.length; i++) {
              var want = i < 20;
              if (!!list[i].free !== want) okFree = false;
            }
            if (tp.count !== 200 || tp.free !== 20) okFree = false;
          });
          var newItems = items.slice(3000);
          var newCats = {}; newItems.forEach(function(it){ newCats[it.cat] = (newCats[it.cat] || 0) + 1; });
          var newPhon = newItems.filter(function(it){ return it.easy && it.kana && it.zh_phon && it.ex_easy && it.ex_kana && it.ex_zh_phon; }).length;
          var new10 = newItems.filter(function(it){
            return keysLang.every(function(l){ return it['meaning_' + l] && it['ex_' + l]; });
          }).length;
          var topicMeta = topics.map(function(tp){ return { id: tp.id, icon: tp.icon, count: tp.count, free: tp.free, name_en: tp.name_en,
            langs: keysLang.every(function(l){ return !!(tp['name_' + l] && tp['tagline_' + l]); }) }; });
          var oldItems = items.slice(0, 3000);
          var oldFree = oldItems.filter(function(it){ return it.free; }).length;
          return {
            total: V.total, freeTotal: V.freeTotal, freeRule: V.freeRule, exampleTotal: V.exampleTotal, extTotal: V.extTotal,
            nItems: items.length, nTopics: topics.length, freeCount: items.filter(function(it){ return it.free; }).length,
            dupId: dupId, dupKo: dupKo, dupExKo: dupExKo, dupExEn: dupExEn, empty: empty, undef: undef, badItems: badItems,
            perCat: perCat, freePerCat: freePerCat, okFree: okFree, newCats: newCats, newPhon: newPhon, new10: new10,
            topicMeta: topicMeta, oldFree: oldFree, firstKo: items[0].ko, oldLast: items[2999].id + ':' + items[2999].ko + ':' + items[2999].free,
            extLoaded: !!(E && E.items && E.items.length === 2000 && E.total === 2000 && E.freeTotal === 200),
            sample: { d20: newItems[19], d21: newItems[20], last: newItems[newItems.length - 1], firstNew: newItems[0] }
          };
        }""")
        check('Vocab header: total 5,000 · freeTotal 500 · exampleTotal 5,000 · 25 topics · 5,000 items · ext pack 2,000 loaded',
              vdata['total'] == 5000 and vdata['freeTotal'] == 500 and vdata['exampleTotal'] == 5000 and vdata['nTopics'] == 25 and vdata['nItems'] == 5000
              and len(vdata['perCat']) == 25 and all(c == 200 for c in vdata['perCat'].values()) and vdata['extTotal'] == 2000 and vdata['extLoaded'] is True,
              (vdata['total'], vdata['freeTotal'], vdata['nItems'], len(vdata['perCat']), vdata['extTotal']))
        check('500 SAMPLE / 4,500 PRO: first 20 words of every one of the 25 topics free, the rest locked (old 3,000 kept 300 free)',
              vdata['freeCount'] == 500 and vdata['okFree'] is True and all(v == 20 for v in vdata['freePerCat'].values()) and len(vdata['freePerCat']) == 25 and vdata['oldFree'] == 300,
              (vdata['freeCount'], vdata['oldFree'], len(vdata['freePerCat'])))
        check('0 duplicate ids · 0 duplicate Hangul · 0 duplicate ex_ko · 0 duplicate ex_en across 5,000',
              vdata['dupId'] == 0 and vdata['dupKo'] == 0 and vdata['dupExKo'] == 0 and vdata['dupExEn'] == 0,
              (vdata['dupId'], vdata['dupKo'], vdata['dupExKo'], vdata['dupExEn']))
        check('0 empty fields · 0 undefined across 5,000 items × (meanings + examples in 10 languages + phonetics)',
              vdata['empty'] == 0 and vdata['undef'] == 0, (vdata['empty'], vdata['undef'], vdata['badItems']))
        check('10 new topics × 200 = +2,000 (daily · office · trip · arts · kpop · media · society · science · nuance · idiom)',
              vdata['newCats'] == {t: 200 for t in NEW_TOPICS}, vdata['newCats'])
        check('new 2,000: phonetics complete (easy · kana · zh_phon · ex_easy · ex_kana · ex_zh_phon) in 2,000/2,000', vdata['newPhon'] == 2000, vdata['newPhon'])
        check('new 2,000: meanings + examples present in all 10 learner languages in 2,000/2,000', vdata['new10'] == 2000, vdata['new10'])
        new_topics = [t for t in vdata['topicMeta'] if t['id'] in NEW_TOPICS]
        check('10 new topic headers: 10-language name + tagline · count 200 · free 20',
              len(new_topics) == 10 and all(t['langs'] and t['count'] == 200 and t['free'] == 20 for t in new_topics),
              [(t['id'], t['icon'], t['name_en']) for t in new_topics[:4]])
        check('existing 3,000 preserved: first 안녕 · #3000 voc-culture-200 품앗이 (PRO)',
              vdata['firstKo'] == '안녕' and vdata['oldLast'] == 'voc-culture-200:품앗이:false', (vdata['firstKo'], vdata['oldLast']))
        check('SAMPLE/PRO boundary (new): voc-daily-20 free · voc-daily-21 PRO · last item voc-idiom-200 손가락에 꼽다',
              vdata['sample']['d20']['id'] == 'voc-daily-20' and vdata['sample']['d20']['free'] is True
              and vdata['sample']['d21']['id'] == 'voc-daily-21' and vdata['sample']['d21']['free'] is False
              and vdata['sample']['last']['id'] == 'voc-idiom-200' and vdata['sample']['last']['ko'] == '손가락에 꼽다'
              and vdata['sample']['firstNew']['id'] == 'voc-daily-01' and vdata['sample']['firstNew']['ko'] == '세탁기',
              (vdata['sample']['d20']['ko'], vdata['sample']['d21']['ko'], vdata['sample']['last']['ko']))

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
          firstCard: (function(){ var c = document.querySelector('#vocabList .vocab-card'); return c ? { id: c.getAttribute('data-id'), ko: (c.querySelector('.vc-hangul') || {}).textContent } : null; })(),
          twentiethCardPro: (function(){ var c = document.querySelectorAll('#vocabList .vocab-card')[19]; return c ? c.classList.contains('is-locked') : null; })(),
          twentyFirstPro: (function(){ var c = document.querySelectorAll('#vocabList .vocab-card')[20]; return c ? !!c.querySelector('.pro-badge') : null; })(),
          more: document.querySelector('#vocabList [data-vocab-more]') ? document.querySelector('#vocabList [data-vocab-more]').textContent.trim() : null,
          undefinedInPanel: (document.querySelector('#panel-vocab').innerText.indexOf('undefined') >= 0) || (document.querySelector('#panel-vocab').innerText.indexOf('[object Object]') >= 0)
        })""")
        check('Vocab panel UI (EN): count 5000 words · title 5,000 · intro 25 topics × 200 · 500 free · 4,500 Pro · brand Vocab 5,000',
              ui['count'] == '5000 words' and ui['title'] == 'Essential Korean Vocabulary 5,000' and ui['intro'] == '25 topics × 200 everyday words · 500 free · 4,500 Pro'
              and 'Vocab 5,000' in ui['brand'] and ui['hint'] == 'First 20 words in every topic are free', ui)
        check('Topic pills: All · 5,000 + 25 topics + Saved = 27 pills',
              len(ui['pills']) == 27 and ui['pills'][0] == 'All · 5,000' and ui['pills'][-1].startswith('🔖 Saved') and '🏠 Everyday Life & Home' in ui['pills'] and '🧩 Idioms & Korean Sayings' in ui['pills'],
              ui['pills'][:3] + ui['pills'][-2:])
        check('Card list page 1 = 24 cards · 20 FREE badges · 4 PRO locked · #20 free · #21 PRO · first voc-greet-01 안녕 · Show more (+4,976)',
              ui['cards'] == 24 and ui['freeBadges'] == 20 and ui['proBadges'] == 4 and ui['locked'] == 4
              and ui['twentiethCardPro'] is False and ui['twentyFirstPro'] is True
              and ui['firstCard']['id'] == 'voc-greet-01' and ui['firstCard']['ko'] == '안녕'
              and ui['more'] is not None and '4976' in ui['more'], (ui['cards'], ui['freeBadges'], ui['proBadges'], ui['more']))
        check('0 undefined in Vocab panel', ui['undefinedInPanel'] is False)

        # Show more
        pg.click('#vocabList [data-vocab-more]')
        pg.wait_for_timeout(200)
        after_more = pg.evaluate("() => document.querySelectorAll('#vocabList .vocab-card').length")
        check('Show more → 48 cards rendered', after_more == 48, after_more)

        # filter: daily (new topic)
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pg.wait_for_timeout(250)
        df = pg.evaluate("""() => ({
          count: document.querySelector('#vocabCount').textContent.trim(),
          cards: document.querySelectorAll('#vocabList .vocab-card').length,
          firstKo: (document.querySelector('#vocabList .vc-hangul') || {}).textContent,
          firstId: (document.querySelector('#vocabList .vocab-card') || { getAttribute: function(){ return ''; } }).getAttribute('data-id'),
          firstEx: (document.querySelector('#vocabList .vc-ex') || { innerText: '' }).innerText.replace(/\\s+/g,' ').trim().slice(0, 60),
          free: document.querySelectorAll('#vocabList .free-badge').length,
          pro: document.querySelectorAll('#vocabList .pro-badge').length,
          locked: document.querySelectorAll('#vocabList .vocab-card.is-locked').length,
          more: document.querySelector('#vocabList [data-vocab-more]') ? document.querySelector('#vocabList [data-vocab-more]').textContent.trim() : null
        })""")
        check('Filter 🏠 daily → 200 words · first card voc-daily-01 세탁기 (FREE) · 24 cards · 20 free / 4 PRO · Show more +176',
              df['count'] == '200 words' and df['cards'] == 24 and df['firstKo'] == '세탁기' and df['firstId'] == 'voc-daily-01'
              and df['free'] == 20 and df['pro'] == 4 and df['locked'] == 4 and df['more'] and '176' in df['more']
              and '세탁기에 빨래를 넣었어요.' in df['firstEx'], df)

        # filter: kpop & idiom (new topics) quick check
        pg.click('#vocabTopicPills .pill[data-vocfilter="kpop"]')
        pg.wait_for_timeout(200)
        kf = pg.evaluate("() => ({ count: document.querySelector('#vocabCount').textContent.trim(), first: (document.querySelector('#vocabList .vc-hangul') || {}).textContent, id: document.querySelector('#vocabList .vocab-card').getAttribute('data-id') })")
        check('Filter 🎤 kpop → 200 words · first card voc-kpop-01 덕질', kf['count'] == '200 words' and kf['first'] == '덕질' and kf['id'] == 'voc-kpop-01', kf)
        pg.click('#vocabTopicPills .pill[data-vocfilter="idiom"]')
        pg.wait_for_timeout(200)
        inf = pg.evaluate("() => ({ count: document.querySelector('#vocabCount').textContent.trim(), first: (document.querySelector('#vocabList .vc-hangul') || {}).textContent, id: document.querySelector('#vocabList .vocab-card').getAttribute('data-id'), pos: (document.querySelector('#vocabList .vc-pos') || {}).textContent })")
        check('Filter 🧩 idiom → 200 words · first card voc-idiom-01 눈이 높다 (expression)', inf['count'] == '200 words' and inf['first'] == '눈이 높다' and inf['id'] == 'voc-idiom-01', inf)

        # Pro unlock: all cards unlocked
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

        # filter to new topic for a list screenshot
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pg.wait_for_timeout(250)
        shots['d_vocab_daily'] = os.path.join(SHOTS, 'desk-vocab-daily.png')
        pg.screenshot(path=shots['d_vocab_daily'])

        # ── 3) ＋ Review (SRS) on a new word ──
        pg.click('#vocabList [data-srs-add="v:voc-daily-01"]')
        pg.wait_for_timeout(200)
        srs1 = pg.evaluate("() => window.__malpopKr._srs()")
        check('SRS: ＋ Review on voc-daily-01 adds v:voc-daily-01 (src vocab · ko 세탁기 · box 1)',
              srs1['total'] == 1 and 'v:voc-daily-01' in srs1['items'] and srs1['items']['v:voc-daily-01']['ko'] == '세탁기' and srs1['items']['v:voc-daily-01']['src'] == 'vocab',
              (srs1['total'], list(srs1['items'].keys())))
        pressed = pg.evaluate("() => { var b = document.querySelector('#vocabList [data-srs-add=\\\"v:voc-daily-01\\\"]'); return b ? b.getAttribute('aria-pressed') : null; }")
        check('SRS: button state flips to ✓ (aria-pressed=true) on the card', pressed == 'true', pressed)

        # ── 4) 🃏 3D Swipe Flashcard 3.0 (desktop) ──
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(200)
        pg.click('.vc-mode[data-vocab-mode="flash"]')
        pg.wait_for_timeout(250)
        fl0 = pg.evaluate("() => window.__malpopKr._vocabFlash()")
        check('Flashcard: All filter · 1 / 5000 · total 5,000 · front voc-greet-01 안녕 · progress aria max 5000 / now 1 / 0.02%',
              fl0['count'] == '1 / 5000' and fl0['total'] == 5000 and fl0['cur']['id'] == 'voc-greet-01' and fl0['cur']['ko'] == '안녕'
              and fl0['progMax'] == 5000 and fl0['progNow'] == 1 and fl0['progWidth'] == '0.02%', fl0)
        tools = pg.evaluate("""() => ({
          shuffle: document.querySelector('#vocabFlashShuffle') ? document.querySelector('#vocabFlashShuffle').innerText.trim() : '',
          auto: document.querySelector('#vocabFlashAuto') ? document.querySelector('#vocabFlashAuto').innerText.trim() : '',
          hf: document.querySelector('#vocabFlashHf') ? document.querySelector('#vocabFlashHf').innerText.trim() : '',
          hint: document.querySelector('#vocabFlashHint') ? document.querySelector('#vocabFlashHint').textContent.trim() : '',
          tagL: (document.querySelector('.vc-swipe-tag-l') || {}).textContent || '',
          tagR: (document.querySelector('.vc-swipe-tag-r') || {}).textContent || '',
          progRole: document.querySelector('#vocabFlashProg') ? document.querySelector('#vocabFlashProg').getAttribute('role') : '',
          progAria: document.querySelector('#vocabFlashProg') ? document.querySelector('#vocabFlashProg').getAttribute('aria-label') : ''
        })""")
        check('Flashcard tools: 🔀 Shuffle · ▶ Auto-play · 🎧 Hands-Free · swipe hint "← Still confused · Got it! →" · swipe tags',
              'Shuffle' in tools['shuffle'] and 'Auto-play' in tools['auto'] and 'Hands-Free' in tools['hf']
              and tools['hint'] == '← Still confused · Got it! →' and 'Still confused' in tools['tagL'] and 'Got it!' in tools['tagR']
              and tools['progRole'] == 'progressbar' and tools['progAria'] == 'Card progress', tools)

        pg.locator('#vocabFlash').scroll_into_view_if_needed()
        pg.wait_for_timeout(250)
        shots['d_flash_front'] = os.path.join(SHOTS, 'desk-flash-front.png')
        pg.screenshot(path=shots['d_flash_front'])

        # 3D flip by tap
        pg.click('#vocabFlash .vc-flash-ko')
        pg.wait_for_timeout(650)
        flip1 = pg.evaluate("""() => {
          var el = document.querySelector('#vocabFlash');
          var inner = document.querySelector('.vc-flash-inner');
          var back = document.querySelector('.vc-flash-back');
          var front = document.querySelector('.vc-flash-front');
          return { flipped: el.classList.contains('is-flipped'), pressed: el.getAttribute('aria-pressed'),
            tf: getComputedStyle(inner).transform, style: getComputedStyle(inner).transformStyle,
            backVis: getComputedStyle(back).backfaceVisibility, frontVis: getComputedStyle(front).backfaceVisibility,
            backTxt: (back.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 120) };
        }""")
        check('3D flip: tap → is-flipped · aria-pressed true · rotateY matrix3d · transform-style preserve-3d · backface hidden · back shows pronunciation/meaning/example',
              flip1['flipped'] is True and flip1['pressed'] == 'true' and flip1['tf'].startswith('matrix3d')
              and flip1['style'] == 'preserve-3d' and flip1['backVis'] == 'hidden' and flip1['frontVis'] == 'hidden'
              and 'Ahn-nyuhng' in flip1['backTxt'] and 'Hi' in flip1['backTxt'] and '안녕! 오늘 날씨 좋다.' in flip1['backTxt'], flip1)
        shots['d_flash_back'] = os.path.join(SHOTS, 'desk-flash-back.png')
        pg.screenshot(path=shots['d_flash_back'])

        # Space flip back
        pg.keyboard.press('Space')
        pg.wait_for_timeout(600)
        flip2 = pg.evaluate("() => document.querySelector('#vocabFlash').classList.contains('is-flipped')")
        check('Space key flips the card back (is-flipped false)', flip2 is False, flip2)

        # Keyboard ArrowRight → next card, progress updates
        pg.keyboard.press('ArrowRight')
        pg.wait_for_timeout(450)
        fl1 = pg.evaluate("() => window.__malpopKr._vocabFlash()")
        check('Keyboard → = "Got it!": advances to 2 / 5000 (voc-greet-02) · progress now 2 · 0.04%',
              fl1['idx'] == 1 and fl1['cur']['id'] == 'voc-greet-02' and fl1['count'] == '2 / 5000' and fl1['progNow'] == 2 and fl1['progWidth'] == '0.04%', fl1)

        # Keyboard ArrowLeft → "Still confused" → auto SRS registration
        pg.keyboard.press('ArrowLeft')
        pg.wait_for_timeout(450)
        fl2 = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), srs: window.__malpopKr._srs() })")
        srs_item = fl2['srs']['items'].get('v:voc-greet-02')
        check('Keyboard ← = "Still confused": auto-registers v:voc-greet-02 in 🔁 Review Notebook (wrong 1 · box 0 · due tomorrow · src vocab) and advances to 3 / 5000',
              srs_item is not None and srs_item['wrong'] == 1 and srs_item['box'] == 0 and srs_item['src'] == 'vocab'
              and fl2['f']['idx'] == 2 and fl2['f']['cur']['id'] == 'voc-greet-03' and fl2['f']['count'] == '3 / 5000', (srs_item, fl2['f']['cur']))
        check('SRS: v:voc-daily-01 ＋ v:voc-greet-02 are both in the notebook (2 items)',
              'v:voc-daily-01' in fl2['srs']['items'] and 'v:voc-greet-02' in fl2['srs']['items'] and fl2['srs']['total'] == 2, list(fl2['srs']['items'].keys()))

        # Desktop mouse drag swipe (pointer events): left then right
        def card_point(pg_, fx=0.3, fy=50):
            rr = pg_.evaluate("() => { var r = document.querySelector('#vocabFlash').getBoundingClientRect(); return {x:r.x, y:r.y, w:r.width, h:r.height}; }")
            return rr['x'] + rr['w'] * fx, rr['y'] + fy

        x, y = card_point(pg, 0.3, 50)
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x - 140, y, steps=8); pg.mouse.up()
        pg.wait_for_timeout(450)
        drag_l = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), srs: window.__malpopKr._srs() })")
        check('Pointer drag left (desktop mouse swipe) = "Still confused": v:voc-greet-03 auto-added to SRS · advances to 4 / 5000 (voc-greet-04)',
              'v:voc-greet-03' in drag_l['srs']['items'] and drag_l['srs']['total'] == 3 and drag_l['f']['idx'] == 3 and drag_l['f']['cur']['id'] == 'voc-greet-04',
              (list(drag_l['srs']['items'].keys()), drag_l['f']['cur']))
        x, y = card_point(pg, 0.7, 50)
        pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 140, y, steps=8); pg.mouse.up()
        pg.wait_for_timeout(450)
        drag_r = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), srs: window.__malpopKr._srs() })")
        check('Pointer drag right (desktop mouse swipe) = "Got it!": advances to 5 / 5000 (voc-greet-05) · SRS unchanged (3)',
              drag_r['f']['idx'] == 4 and drag_r['f']['cur']['id'] == 'voc-greet-05' and drag_r['srs']['total'] == 3, (drag_r['f']['cur'], drag_r['srs']['total']))

        # Shuffle on/off
        before_sh = pg.evaluate("() => window.__malpopKr._vocabFlash().firstId")
        pg.click('#vocabFlashShuffle')
        pg.wait_for_timeout(250)
        sh = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), pressed: document.querySelector('#vocabFlashShuffle').getAttribute('aria-pressed') })")
        check('🔀 Shuffle ON: order changes (first id ≠ voc-greet-01) · shuffle true · aria-pressed true · idx resets to 1 / 5000',
              sh['f']['shuffle'] is True and sh['f']['firstId'] != before_sh and sh['pressed'] == 'true' and sh['f']['idx'] == 0 and sh['f']['count'] == '1 / 5000', (before_sh, sh['f']['firstId'], sh['f']['count']))
        pg.click('#vocabFlashShuffle')
        pg.wait_for_timeout(250)
        sh2 = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), pressed: document.querySelector('#vocabFlashShuffle').getAttribute('aria-pressed') })")
        check('🔀 Shuffle OFF: natural order restored (first id voc-greet-01) · shuffle false · aria-pressed false',
              sh2['f']['shuffle'] is False and sh2['f']['firstId'] == 'voc-greet-01' and sh2['pressed'] == 'false', (sh2['f']['firstId'], sh2['pressed']))

        # Auto-play (TTS stub)
        pg.evaluate(TTS_STUB_JS)
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pg.wait_for_timeout(250)
        fl_d = pg.evaluate("() => window.__malpopKr._vocabFlash()")
        check('Topic filter in Flashcard: 🏠 daily → 1 / 200 · cur voc-daily-01 세탁기', fl_d['count'] == '1 / 200' and fl_d['total'] == 200 and fl_d['cur']['id'] == 'voc-daily-01' and fl_d['cur']['ko'] == '세탁기', fl_d)
        pg.click('#vocabFlashAuto')
        try:
            pg.wait_for_function("() => window.__malpopKr._vocabFlash().idx >= 1", timeout=7000)
            auto_ok = True
        except Exception as exc:  # noqa: BLE001
            auto_ok = False
            print('auto wait failed:', str(exc)[:120])
        pg.wait_for_timeout(120)
        au = pg.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), tts: window.__tts.slice(0, 4), lbl: (document.querySelector('#vocabFlashAuto .vc-tool-lbl') || {}).textContent, pressed: document.querySelector('#vocabFlashAuto').getAttribute('aria-pressed') })")
        check('▶ Auto-play ON: speaks the Korean word (ko-KR 1.0x) · flips to meaning · auto-advances (idx ≥ 1) · label ⏸ Stop auto-play · aria-pressed true',
              auto_ok and au['f']['auto'] is True and au['tts'] and au['tts'][0]['text'] == '세탁기' and au['tts'][0]['lang'] == 'ko-KR' and au['tts'][0]['rate'] == 1
              and au['lbl'] == '⏸ Stop auto-play' and au['pressed'] == 'true' and au['f']['idx'] >= 1, (au['tts'][:2], au['lbl'], au['f']['idx']))
        pg.click('#vocabFlashAuto')
        pg.wait_for_timeout(200)
        au_off = pg.evaluate("() => ({ auto: window.__malpopKr._vocabFlash().auto, timer: window.__malpopKr._vocabFlash().autoTimer, lbl: (document.querySelector('#vocabFlashAuto .vc-tool-lbl') || {}).textContent, pressed: document.querySelector('#vocabFlashAuto').getAttribute('aria-pressed') })")
        check('▶ Auto-play OFF: stops timer · label ▶ Auto-play · aria-pressed false', au_off['auto'] is False and au_off['timer'] is False and au_off['lbl'] == '▶ Auto-play' and au_off['pressed'] == 'false', au_off)

        # 🎧 Hands-Free link from the flashcard tools (current Vocab filter = daily 200)
        pg.click('#vocabFlashHf')
        try:
            pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=6000)
            hf_ok = True
        except Exception as exc:  # noqa: BLE001
            hf_ok = False
            print('hf wait failed:', str(exc)[:120])
        hfv = pg.evaluate("() => window.__malpopKr._hf()")
        check('🎧 Hands-Free link on flashcard: opens Hands-Free on the Vocab tab with the daily filter queue (200 lines · first 세탁기에 빨래를 넣었어요.)',
              hf_ok and hfv['open'] is True and hfv['tab'] == 'vocab' and hfv['total'] == 200 and hfv['cur']['ko'] == '세탁기에 빨래를 넣었어요.',
              (hfv['open'], hfv['tab'], hfv['total'], hfv['cur']))
        pg.click('#hfClose')
        pg.wait_for_timeout(200)

        # Locked card → Pro modal; Pro unlock allows flip
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')  # reset idx 0
        pg.wait_for_timeout(200)
        for _ in range(20):
            pg.click('[data-vocab-next]')
            pg.wait_for_timeout(40)
        pg.wait_for_timeout(200)
        lk = pg.evaluate("() => window.__malpopKr._vocabFlash()")
        pg.click('#vocabFlash .vc-flash-ko')
        pg.wait_for_timeout(250)
        lk2 = pg.evaluate("() => ({ cur: window.__malpopKr._vocabFlash().cur, modalHidden: document.querySelector('#proModal').hidden, flipped: window.__malpopKr._vocabFlash().flipped })")
        check('Locked word #21 (voc-daily-21): tap → Pro modal opens (no flip)',
              lk['cur']['id'] == 'voc-daily-21' and lk['cur']['unlocked'] is False and lk2['modalHidden'] is False and lk2['flipped'] is False, (lk['cur'], lk2))
        pg.evaluate("() => window.__malpopKr.closeModal('proModal')")
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr._setPro(true)")
        pg.wait_for_timeout(250)
        pg.click('#vocabFlash .vc-flash-ko')
        pg.wait_for_timeout(650)
        lk3 = pg.evaluate("() => ({ cur: window.__malpopKr._vocabFlash().cur, flipped: window.__malpopKr._vocabFlash().flipped })")
        check('Pro unlock: voc-daily-21 unlocked → flip works (is-flipped true)', lk3['cur']['unlocked'] is True and lk3['flipped'] is True, lk3)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.wait_for_timeout(150)
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(200)
        pg.click('.vc-mode[data-vocab-mode="list"]')
        pg.wait_for_timeout(200)

        # ── 5) 🔍 Global Search: index 12,430 · new-word hits · jump ──
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)
        pg.click('#globalSearchBtn')
        pg.wait_for_function("() => { var s = window.__malpopKr._search(); return s.open && s.ready && s.indexed >= 12430; }", timeout=90000)
        pg.wait_for_timeout(250)
        srch = pg.evaluate("() => window.__malpopKr._search()")
        check('Global Search index = 12,430 entries (10,430 → 12,430 · +2,000 Vocab)', srch['indexed'] == 12430, srch['indexed'])
        meta0 = pg.inner_text('#searchMeta')
        check('Search prompt meta shows 12,430 items', '12,430' in meta0, meta0)
        pg.fill('#searchInput', '세탁기')
        pg.wait_for_timeout(400)
        hit = pg.evaluate("""() => {
          var st = window.__malpopKr._search();
          var rows = Array.from(document.querySelectorAll('#searchResults .srch-item')).map(function(e){
            var m = e.querySelector('.srch-main');
            return { ko: (e.querySelector('.srch-ko') || {}).textContent || '', badge: (e.querySelector('.srch-badge') || {}).textContent || '', go: m ? m.getAttribute('data-srch-go') : null };
          });
          return { st: st, rows: rows };
        }""")
        check('Search 세탁기 → top result is 📚 Vocab voc-daily-01 (data-srch-go=vocab)',
              hit['st']['shown'] >= 1 and hit['st']['results'][0]['kind'] == 'vocab' and hit['st']['results'][0]['id'] == 'voc-daily-01' and hit['rows'][0]['go'] == 'vocab' and '📚' in hit['rows'][0]['badge'],
              (hit['st']['results'][:2], hit['rows'][:1]))
        pg.fill('#searchInput', '손가락에 꼽다')
        pg.wait_for_timeout(400)
        hit2 = pg.evaluate("() => window.__malpopKr._search()")
        check('Search 손가락에 꼽다 → finds new idiom voc-idiom-200', hit2['shown'] >= 1 and any(r['kind'] == 'vocab' and r['id'] == 'voc-idiom-200' for r in hit2['results']), hit2['results'][:2])
        q3 = pg.evaluate("() => window.__malpopKr._searchQuery('washing machine')")
        check('Search "washing machine" (English meaning) → voc-daily-01', any(r['id'] == 'voc-daily-01' for r in q3['list']), q3['list'][:2])
        pg.fill('#searchInput', '세탁기')
        pg.wait_for_timeout(400)
        pg.click('#searchResults .srch-main')
        pg.wait_for_timeout(400)
        jumped = pg.evaluate("() => ({ modalHidden: document.querySelector('#searchModal').hidden, vocabOpen: document.body.classList.contains('vocab-open'), activeTab: document.querySelector('.mode-tab.is-active') ? document.querySelector('.mode-tab.is-active').getAttribute('data-tab') : null })")
        check('Search tap-to-jump: closes search and opens the Vocab view', jumped['modalHidden'] is True and jumped['vocabOpen'] is True, jumped)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(250)

        # ── 6) 🎧 Hands-Free on Vocab tab ──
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
        check('Hands-Free on Vocab: queue = 5,000 lines · starts on line 1 (안녕! 오늘 날씨 좋다.) · tab vocab',
              hfv['open'] is True and hfv['playing'] is True and hfv['tab'] == 'vocab' and hfv['total'] == 5000 and hfv['idx'] == 0
              and hfv['cur']['ko'] == exp0['ko'] and hfv['cur']['meaning'] == exp0['mean'], (hfv['tab'], hfv['total'], hfv['cur']))
        check('Hands-Free step queue: Korean 1.0x → 800ms → meaning(en-US) → 800ms → Korean 0.8x',
              [x['kind'] for x in hfv['stepList']] == ['ko', 'pause', 'meaning', 'pause', 'ko'] and hfv['stepList'][2]['text'] == exp0['mean'], hfv['stepList'])
        pg.click('#hfClose')
        pg.wait_for_timeout(200)
        pg.click('#vocabTopicPills .pill[data-vocfilter="nuance"]')
        pg.wait_for_timeout(200)
        pg.evaluate("() => localStorage.removeItem('malpop_kr_hf_day_v1')")
        pg.click('#panel-vocab [data-hf-open]')
        pg.wait_for_function("() => window.__malpopKr._hf().open && window.__malpopKr._hf().playing", timeout=6000)
        pg.wait_for_timeout(150)
        hfd = pg.evaluate("() => window.__malpopKr._hf()")
        check('Hands-Free follows the Vocab topic filter: 💭 nuance → 200 lines · first = 아련하다 (example line)',
              hfd['total'] == 200 and '아련' in hfd['cur']['ko'], (hfd['total'], hfd['cur']))
        pg.click('#hfClose')
        pg.wait_for_timeout(150)
        pg.evaluate("() => window.__malpopKr._setPro(false)")
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(150)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(200)

        # ── 7) 10-language audit (i18n keys + rendered switch) ──
        lang_audit = pg.evaluate("""(keys) => {
          var issues = [];
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            var I = window.__malpopKr._i18n[l];
            keys.forEach(function(k){
              var v = I[k];
              if (typeof v !== 'string' || !v.trim()) issues.push(l + ':' + k + ' missing');
              else if (v.indexOf('undefined') >= 0 || v.indexOf('[object Object]') >= 0) issues.push(l + ':' + k + ' undefined');
            });
          });
          return { issues: issues };
        }""", ALL_I18N_KEYS)
        check('Vocab + Flash i18n: 21 keys × 10 languages complete · 0 undefined', len(lang_audit['issues']) == 0, lang_audit['issues'][:6])
        stale = pg.evaluate("""(keys) => {
          var out = [];
          ['en','ja','zh','es','id','vi','th','pt','fr','de'].forEach(function(l){
            var I = window.__malpopKr._i18n[l];
            keys.forEach(function(k){ if (/3,000|2,700|15 topics|15テーマ|15 主題|15 temas|15 topik|15 chủ đề|15 หัวข้อ|15 sujets|15 Themen|300 free|300語無料|300 個免費|300 gratis|300 miễn phí|ฟรี 300|300 grátis|300 gratuits/.test(I[k] || '')) out.push(l + ':' + k); });
          });
          return out;
        }""", VOCAB_I18N_KEYS)
        check('Vocab i18n: 0 stale 3,000 / 2,700 / 15-topic / 300-free strings in 10 languages', len(stale) == 0, stale[:8])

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
              var newTopic = V.topics.filter(function(t){ return t.id === 'daily'; })[0];
              var workPill = pills.filter(function(p){ return p.indexOf(newTopic['name_' + c]) >= 0; })[0] || '';
              var panel = (document.querySelector('#panel-vocab') || {}).innerText || '';
              var firstCard = (document.querySelector('#vocabList .vocab-card') || {}).innerText || '';
              var firstItem = V.items[0];
              return {
                exp: { title: I.vocabBannerTitle, badge: I.vocabBannerBadge, sub: I.vocabBannerSub, vocabulary: I.vocabTitle, intro: I.vocabIntro, hint: I.metaHintVocab },
                got: { title: bannerTitle, badge: badge, sub: sub, vocabulary: title, intro: intro, hint: hint, count: count },
                workPill: workPill, pillCount: pills.length, panel: panel, firstCard: firstCard,
                expFirstMean: firstItem['meaning_' + c],
                flashExp: { confused: I.vocabFlashConfused, gotit: I.vocabFlashGotIt, hint: I.vocabFlashSwipeHint, shuffle: I.vocabFlashShuffle, auto: I.vocabFlashAuto, hf: I.hfBtn }
              };
            }""", code)
            g, e = probe['got'], probe['exp']
            if g['title'] != e['title'] or g['badge'] != e['badge'] or g['sub'] != e['sub'] or g['vocabulary'] != e['vocabulary'] or g['intro'] != e['intro'] or g['hint'] != e['hint']:
                lang_fail.append((code, g, e))
            if 'undefined' in probe['panel'] or '[object Object]' in probe['panel'] or 'undefined' in probe['firstCard']:
                undef_hits.append(code)
            if probe['expFirstMean'] not in probe['firstCard']:
                lang_fail.append((code, 'firstCard meaning', probe['expFirstMean'], probe['firstCard'][:60]))
            if not probe['workPill']:
                lang_fail.append((code, 'daily pill', probe['pillCount']))
            if probe['pillCount'] != 27:
                lang_fail.append((code, 'pillCount', probe['pillCount']))
            m = BANNED_ALLFREE.search(probe['panel'])
            if m:
                allfree_hits.append((code, m.group(0)))
            lang_rows.append((code, g['title'], g['badge'], g['intro'], probe['workPill']))
            pg.click('#vocabBackBtn')
            pg.wait_for_timeout(120)
        check('10-language switch: banner title · badge · sub · title · intro · hint localized with 0 mismatch · 27 pills each',
              len([x for x in lang_fail if isinstance(x[1], dict)]) == 0, lang_fail[:2])
        check('10-language switch: first Vocab card meaning localized · 🏠 daily topic pill localized · 0 undefined',
              len([x for x in lang_fail if not isinstance(x[1], dict)]) == 0 and len(undef_hits) == 0, (lang_fail[:2], undef_hits[:3]))
        check('10-language switch: 0 "all free" / misleading free wording in the Vocab panel', len(allfree_hits) == 0, allfree_hits[:3])

        # ja UI real capture: flashcard labels + swipe tags localized + swipe works
        pg.evaluate("() => window.__malpopKr.setLang('ja')")
        pg.wait_for_timeout(200)
        open_vocab(pg)
        pg.wait_for_timeout(200)
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pg.wait_for_timeout(200)
        pg.click('.vc-mode[data-vocab-mode="flash"]')
        pg.wait_for_timeout(250)
        ja_ui = pg.evaluate("""() => {
          var I = window.__malpopKr._i18n.ja;
          return {
            count: document.querySelector('#vocabFlashCount').textContent.trim(),
            hint: document.querySelector('#vocabFlashHint').textContent.trim(),
            tagL: (document.querySelector('.vc-swipe-tag-l') || {}).textContent || '',
            tagR: (document.querySelector('.vc-swipe-tag-r') || {}).textContent || '',
            shuffle: document.querySelector('#vocabFlashShuffle').innerText.trim(),
            auto: document.querySelector('#vocabFlashAuto').innerText.trim(),
            hf: document.querySelector('#vocabFlashHf').innerText.trim(),
            ko: (document.querySelector('#vocabFlash .vc-flash-ko') || {}).textContent,
            exp: { hint: I.vocabFlashSwipeHint, confused: I.vocabFlashConfused, gotit: I.vocabFlashGotIt, auto: I.vocabFlashAuto }
          };
        }""")
        check('ja UI: flashcard hint · swipe tags · tools localized ("まだ曖昧 / 覚えた！" · シャッフル · 自動再生) · 1 / 200 · 세탁기',
              ja_ui['count'] == '1 / 200' and ja_ui['hint'] == ja_ui['exp']['hint'] and ja_ui['exp']['confused'] in ja_ui['tagL'] and ja_ui['exp']['gotit'] in ja_ui['tagR']
              and 'シャッフル' in ja_ui['shuffle'] and '自動再生' in ja_ui['auto'] and ja_ui['ko'] == '세탁기', ja_ui)
        pg.locator('#vocabFlash').scroll_into_view_if_needed()
        pg.wait_for_timeout(250)
        shots['d_flash_ja'] = os.path.join(SHOTS, 'desk-flash-ja.png')
        pg.screenshot(path=shots['d_flash_ja'])
        pg.click('#vocabFlash .vc-flash-ko')
        pg.wait_for_timeout(650)
        ja_back = pg.evaluate("() => (document.querySelector('#vocabFlash .vc-flash-back') || {}).innerText.replace(/\\s+/g, ' ').trim().slice(0, 140)")
        check('ja UI: back side shows Japanese meaning (洗濯機) + example translation', '洗濯機' in ja_back, ja_back)
        shots['d_flash_ja_back'] = os.path.join(SHOTS, 'desk-flash-ja-back.png')
        pg.screenshot(path=shots['d_flash_ja_back'])
        pg.click('.vc-mode[data-vocab-mode="list"]')
        pg.wait_for_timeout(150)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(150)

        # ko card content real capture (EN UI · Korean word front + back with 한국어 example)
        pg.evaluate("() => window.__malpopKr.setLang('en')")
        pg.wait_for_timeout(200)
        open_vocab(pg)
        pg.wait_for_timeout(200)
        pg.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pg.wait_for_timeout(200)
        pg.click('.vc-mode[data-vocab-mode="flash"]')
        pg.wait_for_timeout(250)
        pg.locator('#vocabFlash').scroll_into_view_if_needed()
        pg.wait_for_timeout(250)
        shots['d_flash_ko'] = os.path.join(SHOTS, 'desk-flash-ko-front.png')
        pg.screenshot(path=shots['d_flash_ko'])
        pg.click('#vocabFlash .vc-flash-ko')
        pg.wait_for_timeout(650)
        shots['d_flash_ko_back'] = os.path.join(SHOTS, 'desk-flash-ko-back.png')
        pg.screenshot(path=shots['d_flash_ko_back'])
        pg.click('.vc-mode[data-vocab-mode="list"]')
        pg.wait_for_timeout(150)
        pg.click('#vocabTopicPills .pill[data-vocfilter="all"]')
        pg.wait_for_timeout(150)
        pg.click('#vocabBackBtn')
        pg.wait_for_timeout(200)

        # ── 8) regressions (all lazy data loaded by the search index) ──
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
            love: window.__malpopKr._love().total, conn: window.__malpopKr._connectors().total,
            indexed: window.__malpopKr._search().indexed
          };
        }""")
        check('Regressions: Dialects 1,000 · Survival 800 · Patterns 3,000 · Vocab 5,000 · Slang 500 · Cinema 630 · K-Pop 100 · Album 100',
              reg['dialects'] == 1000 and reg['survival'] == 800 and reg['patterns'] == 3000 and reg['vocab'] == 5000 and reg['slang'] == 500 and reg['cinema'] == 630 and reg['kpop'] == 100 and reg['album'] == 100, reg)
        check('Regressions: Tone 100 · Places 30 · K-Food 30 · Business 140 · Humor 300 · Literal 200 · Love 200 · Glue Words 100',
              reg['tone'] == 100 and reg['places'] == 30 and reg['kfood'] == 30 and reg['biz'] == 140 and reg['hum'] == 300 and reg['lit'] == 200 and reg['love'] == 200 and reg['conn'] == 100, reg)
        check('Search index = sum of every tab (12,430)', reg['indexed'] == 12430, reg['indexed'])

        # tel: 5 buttons + wallpaper canvas 1080×1920 + 16 tabs intact
        pg.evaluate("() => window.__malpopKr.setTab('survival')")
        pg.wait_for_timeout(450)
        misc = pg.evaluate("""() => ({
          tel: Array.from(document.querySelectorAll('#emgBar a[href^="tel:"]')).map(function(a){ return a.getAttribute('href'); }),
          wp: window.__malpopKr._wallpaper(),
          tabs: document.querySelectorAll('.mode-tab').length,
          vocabPanelHidden: document.querySelector('#panel-vocab').hidden
        })""")
        check('Survival tel: 5 buttons intact (112 · 119 · 1339 · 1330 · 114)', len(misc['tel']) == 5 and misc['tel'][0] == 'tel:112' and 'tel:119' in misc['tel'] and 'tel:1339' in misc['tel'] and 'tel:1330' in misc['tel'] and 'tel:114' in misc['tel'], misc['tel'])
        check('📱 9:16 wallpaper canvas 1080×1920 intact', misc['wp']['canvasW'] == 1080 and misc['wp']['canvasH'] == 1920 and misc['wp']['previewW'] == 270, (misc['wp']['canvasW'], misc['wp']['canvasH']))
        check('16 tabs · Vocab panel hidden on other tabs', misc['tabs'] == 16 and misc['vocabPanelHidden'] is True, (misc['tabs'], misc['vocabPanelHidden']))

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
        check('mobile: Vocab banner visible (Essential Vocab 5,000 · 500 free · 25 topics × 200 words)', mb['title'] == 'Essential Vocab 5,000' and mb['badge'] == '500 free' and mb['sub'] == '25 topics × 200 words · 10 languages · flashcards' and mb['w'] <= 390 and mb['x'] >= 0, mb)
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
        check('mobile: Vocab panel 5000 words · 24 cards · 20 free / 4 PRO · 27 pills · no overflow',
              mob_v['count'] == '5000 words' and mob_v['cards'] == 24 and mob_v['free'] == 20 and mob_v['pro'] == 4 and mob_v['pills'] == 27 and mob_v['title'] == 'Essential Korean Vocabulary 5,000' and mob_v['sw'] <= 390,
              mob_v)
        shots['m_vocab'] = os.path.join(SHOTS, 'mob-vocab.png')
        pgm.screenshot(path=shots['m_vocab'])

        pgm.click('#vocabTopicPills .pill[data-vocfilter="daily"]')
        pgm.wait_for_timeout(300)
        mob_d = pgm.evaluate("""() => ({ count: document.querySelector('#vocabCount').textContent.trim(), first: (document.querySelector('#vocabList .vc-hangul') || {}).textContent,
          cards: document.querySelectorAll('#vocabList .vocab-card').length, sw: document.documentElement.scrollWidth })""")
        check('mobile: filter 🏠 daily → 200 words · first 세탁기 · 24 cards · no overflow', mob_d['count'] == '200 words' and mob_d['first'] == '세탁기' and mob_d['cards'] == 24 and mob_d['sw'] <= 390, mob_d)
        shots['m_vocab_daily'] = os.path.join(SHOTS, 'mob-vocab-daily.png')
        pgm.screenshot(path=shots['m_vocab_daily'])

        # mobile flashcard + real touch swipe (CDP Input.dispatchTouchEvent)
        pgm.click('.vc-mode[data-vocab-mode="flash"]')
        pgm.wait_for_timeout(300)
        mob_f = pgm.evaluate("() => window.__malpopKr._vocabFlash()")
        check('mobile: Flashcard 1 / 200 · voc-daily-01 세탁기 · tools + progress visible',
              mob_f['count'] == '1 / 200' and mob_f['cur']['id'] == 'voc-daily-01' and mob_f['progMax'] == 200 and mob_f['progNow'] == 1
              and pgm.evaluate("() => document.querySelectorAll('#vocabFlashWrap .vc-tool').length") == 3, mob_f)
        pgm.locator('#vocabFlash').scroll_into_view_if_needed()
        pgm.wait_for_timeout(300)
        shots['m_flash_front'] = os.path.join(SHOTS, 'mob-flash-front.png')
        pgm.screenshot(path=shots['m_flash_front'])

        cdp = ctx_m.new_cdp_session(pgm)

        def touch_swipe(x0, x1, yy):
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': yy}]})
            for k in range(1, 9):
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * k / 8, 'y': yy}]})
            cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

        rr = pgm.evaluate("() => { var r = document.querySelector('#vocabFlash').getBoundingClientRect(); return {x:r.x, y:r.y, w:r.width, h:r.height}; }")
        ty = max(40, min(780, rr['y'] + 50))
        tx = rr['x'] + rr['w'] * 0.7
        touch_swipe(tx, tx - 160, ty)
        pgm.wait_for_timeout(500)
        mfl = pgm.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), srs: window.__malpopKr._srs() })")
        check('mobile touch swipe LEFT = "Still confused": v:voc-daily-01 auto-added to SRS (wrong 1 · box 0) · advances to 2 / 200 (voc-daily-02 건조기)',
              'v:voc-daily-01' in mfl['srs']['items'] and mfl['srs']['items']['v:voc-daily-01']['wrong'] == 1 and mfl['srs']['items']['v:voc-daily-01']['box'] == 0
              and mfl['f']['idx'] == 1 and mfl['f']['cur']['id'] == 'voc-daily-02' and mfl['f']['count'] == '2 / 200', (list(mfl['srs']['items'].keys()), mfl['f']['cur']))

        pgm.wait_for_timeout(150)
        rr = pgm.evaluate("() => { var r = document.querySelector('#vocabFlash').getBoundingClientRect(); return {x:r.x, y:r.y, w:r.width, h:r.height}; }")
        ty = max(40, min(780, rr['y'] + 50))
        tx = rr['x'] + rr['w'] * 0.3
        touch_swipe(tx, tx + 160, ty)
        pgm.wait_for_timeout(500)
        mfr = pgm.evaluate("() => ({ f: window.__malpopKr._vocabFlash(), srs: window.__malpopKr._srs() })")
        check('mobile touch swipe RIGHT = "Got it!": advances to 3 / 200 (voc-daily-03 식기세척기) · SRS unchanged (1)',
              mfr['f']['idx'] == 2 and mfr['f']['cur']['id'] == 'voc-daily-03' and mfr['srs']['total'] == 1, (mfr['f']['cur'], mfr['srs']['total']))

        # tap → 3D flip; swipe during drag shows labels
        pgm.tap('#vocabFlash .vc-flash-ko')
        pgm.wait_for_timeout(650)
        mflip = pgm.evaluate("() => ({ flipped: window.__malpopKr._vocabFlash().flipped, tf: getComputedStyle(document.querySelector('.vc-flash-inner')).transform, txt: (document.querySelector('.vc-flash-back') || {}).innerText.replace(/\\s+/g, ' ').trim().slice(0, 90) })")
        check('mobile: tap card → 3D flip (rotateY matrix3d) · back shows pronunciation + meaning + example',
              mflip['flipped'] is True and mflip['tf'].startswith('matrix3d') and 'Sheek-gee-seh-chuhk-gee' in mflip['txt'] and 'dishwasher' in mflip['txt'] and '식기세척기에 그릇을 넣어 주세요.' in mflip['txt'], mflip)
        shots['m_flash_back'] = os.path.join(SHOTS, 'mob-flash-back.png')
        pgm.screenshot(path=shots['m_flash_back'])

        # 320px narrow
        pgm.set_viewport_size({'width': 320, 'height': 720})
        pgm.wait_for_timeout(300)
        narrow = pgm.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, cards: document.querySelectorAll('#vocabList .vocab-card').length, tools: document.querySelectorAll('#vocabFlashWrap .vc-tool').length })")
        check('320px narrow: Vocab flashcard panel no horizontal overflow', narrow['sw'] <= 320 and narrow['tools'] == 3, narrow)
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

            d_top = load('d_top', (0, 0, 1280, 900)).resize((768, 540))
            d_v = load('d_vocab', (0, 0, 1280, 900)).resize((768, 540))
            d_f = load('d_flash_front', (0, 0, 1280, 900)).resize((768, 540))
            d_b = load('d_flash_back', (0, 0, 1280, 900)).resize((768, 540))
            d_j = load('d_flash_ja', (0, 0, 1280, 900)).resize((768, 540))
            m1 = load('m_top', (0, 0, 780, 1688)).resize((250, 541))
            m2 = load('m_flash_front', (0, 0, 780, 1688)).resize((250, 541))
            m3 = load('m_flash_back', (0, 0, 780, 1688)).resize((250, 541))
            W = 768 + 250 * 3 + 50 + 10
            col1 = [d_top, d_v, d_f, d_b, d_j]
            H = 540 * len(col1) + 60
            canvas = Image.new('RGB', (W, H), (251, 245, 234))
            dr = ImageDraw.Draw(canvas)
            try:
                f20 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 21)
                f14 = ImageFont.truetype('/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf', 14)
            except Exception:
                f20 = ImageFont.load_default()
                f14 = ImageFont.load_default()
            dr.text((16, 7), 'MalPop Korean · Vocab 3,000 → 5,000 (25 topics × 200 · 500 SAMPLE / 4,500 PRO) · Search 12,430', fill=(31, 42, 68), font=f20)
            dr.text((16, 34), '3D Swipe Flashcard 3.0: 3D flip · swipe left "Still confused" → SRS Review Notebook · right "Got it!" → · Shuffle · Auto-play · N / M progress · topic / all filter  |  RIGHT: mobile 390×844 touch swipe → SRS → flip  |  JA UI = 日本語ラベル', fill=(95, 100, 110), font=f14)
            labels = ['1) Vocab home (25 topics · All · 5,000)', '2) Vocab list · daily 200 (세탁기 first) · 20 free / 4 PRO',
                      '3) Flashcard front (3D card · 1 / 5000 · progress · Shuffle / Auto / Hands-Free)', '4) 3D flip back (pronunciation · meaning · example)',
                      '5) JA UI flashcard (日本語ラベル · シャッフル · 自動再生)']
            for i, im in enumerate(col1):
                yy = 60 + i * 540
                canvas.paste(im, (16, yy))
                dr.rectangle((16, yy, 16 + 768, yy + 24), fill=(31, 42, 68))
                dr.text((22, yy + 4), labels[i], fill=(255, 244, 232), font=f14)
            for i, im in enumerate([m1, m2, m3]):
                xx = 768 + 30 + i * 260
                canvas.paste(im, (xx, 60))
            canvas.save(args.out, optimize=True)
            print('proof screenshot:', args.out)
        except Exception as exc:  # noqa: BLE001
            print('stitch failed:', exc)

    passed = sum(1 for _, ok, _ in results if ok)
    total = len(results)
    report = {'url': url, 'passed': passed, 'total': total, 'checks': [{'name': n, 'ok': ok, 'detail': d} for n, ok, d in results]}
    rep = os.path.join(OUTDIR, 'vocab-5000-report%s.json' % ('-local' if args.local else ''))
    json.dump(report, open(rep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nQA %d/%d PASS · report %s' % (passed, total, rep))
    return 0 if passed == total else 1


if __name__ == '__main__':
    sys.exit(main())
