/* ═══════════════════════════════════════════════════════════════════════════
   MalPop — 🌐 phone-language auto-detect + [🌐 {language} ▾] picker
   Wave 1 · 2027-01-02 · korean · jp · cn · en · es (one shared module · 0 app logic rebound)

   1) initial(supported, saved) — language for the FIRST render (called from app.js init):
        URL ?lang=xx  →  localStorage (the user's own last pick)  →  navigator.languages  →  null (app default)
      e.g. a Japanese phone first visiting korean.malpop.com → 日本語 · a Korean phone first visiting
      jp.malpop.com → 한국어 · a Chinese phone → 中文.  (Each app maps only to its own 10 UI languages;
      a locale the app does not offer — e.g. ko on korean.malpop.com — falls through to the next
      navigator language, then to the app's existing default.)

   2) The old 10-chip rail (#langSwitch) stays in the DOM (app.js keeps toggling .is-active) but is
      hidden by lang-picker.css; a single quiet pill [🌐 한국어 ▾] opens a 2-column sheet (5 × 2).
      Pick → the app's own setLang() (saves to localStorage exactly as a chip tap did) → sheet closes
      → the pill label follows the app's .is-active chip.  Outside tap / Escape close the sheet.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1. locale code mapping (navigator / URL → data-lang) ── */
  var ALIAS = {
    jp: 'ja', jpn: 'ja', kr: 'ko', kor: 'ko', cn: 'zh', zho: 'zh', chi: 'zh',
    eng: 'en', esp: 'es', ger: 'de', deu: 'de', fre: 'fr', fra: 'fr',
    por: 'pt', vie: 'vi', tha: 'th', ind: 'id', in: 'id', iw: 'he'
  };
  var LABEL = { en: 'Language', ko: '언어', ja: '言語', zh: '语言', es: 'Idioma', id: 'Bahasa', vi: 'Ngôn ngữ', th: 'ภาษา', pt: 'Idioma', fr: 'Langue', de: 'Sprache' };
  var CLOSE = { en: 'Close', ko: '닫기', ja: '閉じる', zh: '关闭', es: 'Cerrar', id: 'Tutup', vi: 'Đóng', th: 'ปิด', pt: 'Fechar', fr: 'Fermer', de: 'Schließen' };

  function norm(tag) {
    if (tag == null) return '';
    var t = String(tag).toLowerCase().replace(/_/g, '-').trim();
    if (!t) return '';
    if (ALIAS[t]) return ALIAS[t];
    var base = t.split('-')[0];
    if (ALIAS[base]) return ALIAS[base];
    return base;
  }
  function match(tag, supported) {
    if (tag == null || !supported || !supported.length) return null;
    var raw = String(tag).trim();
    if (supported.indexOf(raw) !== -1) return raw;          /* exact data-lang (e.g. zh-Hant) */
    var c = norm(raw);
    return (c && supported.indexOf(c) !== -1) ? c : null;
  }
  function fromUrl() {
    try {
      var s = String(window.location.search || '');
      if (s.length < 2) return null;
      var parts = s.slice(1).split('&');
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].split('=');
        if (kv[0].toLowerCase() === 'lang' && kv[1]) {
          try { return decodeURIComponent(kv[1]); } catch (e) { return kv[1]; }
        }
      }
    } catch (e) {}
    return null;
  }
  function navList() {
    var out = [];
    try { if (navigator.languages && navigator.languages.length) { for (var i = 0; i < navigator.languages.length; i++) out.push(navigator.languages[i]); } } catch (e) {}
    try { if (navigator.language) out.push(navigator.language); } catch (e) {}
    try { if (navigator.userLanguage) out.push(navigator.userLanguage); } catch (e) {}
    return out;
  }

  /* priority: URL ?lang= → localStorage (user's own pick) → navigator.languages → null (app default) */
  function initial(supported, saved) {
    if (!supported || !supported.length) return null;
    var u = fromUrl();
    if (u) { var m = match(u, supported); if (m) return m; }
    if (saved) { var s = match(saved, supported); if (s) return s; }
    var nav = navList();
    for (var i = 0; i < nav.length; i++) { var n = match(nav[i], supported); if (n) return n; }
    return null;
  }

  /* ── 2. state ── */
  var rail = null, pill = null, pillCur = null, scrim = null, sheet = null, grid = null,
      titleTxt = null, closeBtn = null,
      items = [], opts = [], byCode = {}, isOpen = false, lastFocus = null, closeTimer = null;

  function apiObj() {
    var names = ['__malpopKr', 'MalPopKR', 'MalPopJP', 'MalPopZH', 'MalPopEN', 'MalPopES'];
    for (var i = 0; i < names.length; i++) {
      var o = window[names[i]];
      if (o && typeof o.setLang === 'function') return o;
    }
    try {
      for (var k in window) {
        if (!Object.prototype.hasOwnProperty.call(window, k)) continue;
        if (!/^(__malpop|MalPop)/.test(k)) continue;
        var cand = window[k];
        if (cand && typeof cand === 'object' && typeof cand.setLang === 'function') return cand;
      }
    } catch (e) {}
    return null;
  }
  function currentCode() {
    var api = apiObj();
    if (api) {
      try { if (typeof api.getLang === 'function') { var g = api.getLang(); if (g) return g; } } catch (e) {}
      try { if (api.state && api.state.lang) return api.state.lang; } catch (e) {}
    }
    var a = rail && rail.querySelector('.lang-btn.is-active');
    return a ? a.getAttribute('data-lang') : '';
  }
  function dictWord(map, code, hant) {
    if (code === 'zh' && hant) return map === LABEL ? '語言' : '關閉';
    return map[code] || map.en;
  }

  function setActive(code) {
    for (var i = 0; i < opts.length; i++) {
      var on = opts[i].getAttribute('data-lp-lang') === code;
      opts[i].setAttribute('aria-selected', on ? 'true' : 'false');
      opts[i].classList.toggle('is-on', on);
    }
  }

  function sync() {
    if (!rail || !pill) return;
    var code = currentCode();
    if (byCode[code]) setActive(code);
    var it = byCode[code] || items[0];
    if (!it) return;
    var hant = !!(it.lang && /hant/i.test(it.lang)) || /繁/.test(it.name);
    if (pillCur.textContent !== it.name) pillCur.textContent = it.name;
    if (it.lang) pillCur.setAttribute('lang', it.lang);
    var lw = dictWord(LABEL, code, hant);
    pill.setAttribute('aria-label', lw + ': ' + it.name);
    pill.setAttribute('title', lw);
    if (titleTxt.textContent !== lw) titleTxt.textContent = lw;
    closeBtn.setAttribute('aria-label', dictWord(CLOSE, code, hant));
  }

  /* ── 3. open / close / pick ── */
  function openSheet() {
    if (!sheet || isOpen) return;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    lastFocus = document.activeElement;
    isOpen = true;
    sync();
    pill.setAttribute('aria-expanded', 'true');
    scrim.hidden = false;
    sheet.hidden = false;
    document.body.classList.add('lp-lock');
    void scrim.offsetWidth;                 /* reflow so the slide-in transition runs */
    scrim.classList.add('is-open');
    sheet.classList.add('is-open');
    var sel = sheet.querySelector('.lp-opt[aria-selected="true"]') || opts[0];
    if (sel) { try { sel.focus({ preventScroll: true }); } catch (e) { try { sel.focus(); } catch (e2) {} } }
  }
  function closeSheet(refocus) {
    if (!sheet || !isOpen) return;
    isOpen = false;
    pill.setAttribute('aria-expanded', 'false');
    scrim.classList.remove('is-open');
    sheet.classList.remove('is-open');
    document.body.classList.remove('lp-lock');
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      scrim.hidden = true; sheet.hidden = true; closeTimer = null;
    }, 260);
    if (refocus !== false) {
      var t = (lastFocus && document.contains(lastFocus) && lastFocus.focus) ? lastFocus : pill;
      try { t.focus({ preventScroll: true }); } catch (e) { try { t.focus(); } catch (e2) {} }
    }
  }
  function pick(code) {
    if (!byCode[code]) return;
    var ok = false;
    var api = apiObj();
    if (api) { try { api.setLang(code); ok = true; } catch (e) { ok = false; } }
    if (!ok) {
      var b = rail.querySelector('.lang-btn[data-lang="' + code + '"]');
      if (b) { try { b.click(); ok = true; } catch (e) {} }
    }
    sync();                     /* label + tick follow the app's own .is-active chip */
    closeSheet(true);
  }

  function onKey(ev) {
    if (!isOpen) return;
    var key = ev.key;
    if (key === 'Escape' || key === 'Esc') { ev.preventDefault(); closeSheet(true); return; }
    if (key === 'Tab') {
      var f = [closeBtn].concat(opts);
      var i = f.indexOf(document.activeElement);
      if (i === -1) { ev.preventDefault(); f[0].focus(); return; }
      if (ev.shiftKey && i === 0) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
      var cur = opts.indexOf(document.activeElement);
      if (cur === -1) return;
      ev.preventDefault();
      var n = opts.length;
      var next = key === 'ArrowDown' ? (cur + 1) % n
               : key === 'ArrowUp' ? (cur - 1 + n) % n
               : key === 'Home' ? 0 : n - 1;
      try { opts[next].focus(); } catch (e) {}
    }
  }

  /* ── 4. build the pill + sheet from the hidden rail's own buttons ── */
  function el(tag, cls, id) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (id) n.id = id;
    return n;
  }

  function build() {
    rail = document.getElementById('langSwitch');
    if (!rail) return false;
    var btns = [].slice.call(rail.querySelectorAll('.lang-btn[data-lang]'));
    if (!btns.length) return false;
    items = btns.map(function (b) {
      var code = b.getAttribute('data-lang');
      var name = b.getAttribute('title') || b.textContent.replace(/\s+/g, ' ').trim() || code;
      return { code: code, name: name, lang: b.getAttribute('lang') || code };
    });
    for (var i = 0; i < items.length; i++) byCode[items[i].code] = items[i];

    var wrap = rail.parentNode;
    if (!wrap) return false;

    /* the pill — [🌐 {current language} ▾], right side of the old chip row */
    pill = el('button', 'lp-btn', 'langPickBtn');
    pill.type = 'button';
    pill.setAttribute('aria-haspopup', 'dialog');
    pill.setAttribute('aria-controls', 'langPickSheet');
    pill.setAttribute('aria-expanded', 'false');
    var ico = el('span', 'lp-ico'); ico.setAttribute('aria-hidden', 'true'); ico.textContent = '🌐';
    pillCur = el('span', 'lp-cur', 'langPickCur');
    var caret = el('span', 'lp-caret'); caret.setAttribute('aria-hidden', 'true'); caret.textContent = '▾';
    pill.appendChild(ico); pill.appendChild(pillCur); pill.appendChild(caret);
    wrap.appendChild(pill);

    /* scrim + 2-column sheet (appended to body — above every modal: z 70 > modal 60) */
    scrim = el('div', 'lp-scrim', 'langPickScrim'); scrim.hidden = true;
    sheet = el('div', 'lp-sheet', 'langPickSheet'); sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'langPickTitle');
    var grab = el('div', 'lp-grab'); grab.setAttribute('aria-hidden', 'true');
    var head = el('div', 'lp-head');
    var h = el('h2', 'lp-title', 'langPickTitle');
    var hIco = el('span', 'lp-ico'); hIco.setAttribute('aria-hidden', 'true'); hIco.textContent = '🌐';
    titleTxt = el('span', '', 'langPickTitleTxt');
    h.appendChild(hIco); h.appendChild(titleTxt);
    closeBtn = el('button', 'lp-close', 'langPickClose');
    closeBtn.type = 'button'; closeBtn.textContent = '✕';
    head.appendChild(h); head.appendChild(closeBtn);
    grid = el('div', 'lp-grid', 'langPickGrid');
    grid.setAttribute('role', 'listbox');
    grid.setAttribute('aria-labelledby', 'langPickTitle');
    opts = [];
    items.forEach(function (it) {
      var b = el('button', 'lp-opt');
      b.type = 'button';
      b.setAttribute('role', 'option');
      b.setAttribute('data-lp-lang', it.code);
      b.setAttribute('aria-selected', 'false');
      if (it.lang) b.setAttribute('lang', it.lang);
      var nm = el('span', 'lp-name'); nm.textContent = it.name;
      var tk = el('span', 'lp-tick'); tk.setAttribute('aria-hidden', 'true'); tk.textContent = '✓';
      b.appendChild(nm); b.appendChild(tk);
      grid.appendChild(b);
      opts.push(b);
    });
    sheet.appendChild(grab); sheet.appendChild(head); sheet.appendChild(grid);
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);

    pill.addEventListener('click', function () { if (isOpen) closeSheet(true); else openSheet(); });
    scrim.addEventListener('click', function () { closeSheet(true); });
    closeBtn.addEventListener('click', function () { closeSheet(true); });
    grid.addEventListener('click', function (ev) {
      var t = (ev.target && ev.target.closest) ? ev.target.closest('.lp-opt[data-lp-lang]') : null;
      if (!t) return;
      pick(t.getAttribute('data-lp-lang'));
    });
    document.addEventListener('keydown', onKey);

    /* the app toggles .is-active on its own chips in setLang() — follow it */
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { sync(); }).observe(rail, { attributes: true, attributeFilter: ['class'], subtree: true });
      } catch (e) {}
    }
    return true;
  }

  function boot() {
    if (!build()) return;
    sync();
    setTimeout(sync, 0);            /* after app.js init() has applied the detected language */
    window.addEventListener('load', sync);
  }

  window.MalPopLangPick = {
    initial: initial,
    match: match,
    _current: currentCode,
    _open: openSheet,
    _close: closeSheet,
    _items: function () { return items.slice(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
