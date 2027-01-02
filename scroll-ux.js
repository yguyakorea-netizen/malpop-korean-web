/* ═══════════════════════════════════════════════════════════════════════════
   MalPop — 📱 mobile reading scroll UX (Wave 1 · 2027-01-02 · korean·jp·cn·en·es)
   Same customer-view scroll behaviour as kr.malpop.com b684f39 (🔥 상황 single-scroll):
   1) Compact tab bar (.tabs-wrap.is-compact, switched on by scroll-tabs.js once the tall
      tab grid has scrolled away) now slides out of sight when you scroll down 4px+ and
      comes straight back when you scroll up 4px → the reading area gets 0px of sticky bar
      (100% card). Near the top of the page it stays put.
   2) Small round ↑ Back-to-top button bottom-right — only while scrollY > 400 · smooth
      scroll · sits above the bottom safe area and above the hands-free player when open.
   3) Chip rails (.pills · .lang-switch): right-edge fade hint only while more chips wait.
   Nothing else is rebound: tab clicks, chips, cards, audio and modals stay untouched.
   Desktop (≥900px) keeps the sticky tab grid exactly as before (no compact state there).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var HIDE_AFTER = 4;      /* px scrolled down → hide the compact bar */
  var SHOW_AFTER = 4;      /* px scrolled up   → bring it straight back */
  var TOP_AFTER = 400;     /* ↑ button appears only past this scrollY */
  var wrap = document.querySelector('.tabs-wrap');
  var mq = (window.matchMedia ? window.matchMedia('(max-width: 899px)') : null);
  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function scrollTop() { return window.pageYOffset || document.documentElement.scrollTop || 0; }
  function isPhone() { return !mq || mq.matches; }

  /* ── ↑ Back to top ── */
  var top = document.createElement('button');
  top.type = 'button';
  top.id = 'stTop';
  top.className = 'st-top';
  top.setAttribute('aria-label', 'Back to top');
  top.setAttribute('title', 'Back to top');
  top.tabIndex = -1;
  var arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↑';
  top.appendChild(arrow);
  document.body.appendChild(top);
  top.addEventListener('click', function () {
    try { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
    catch (e) { window.scrollTo(0, 0); }
  });

  /* lift the button above the hands-free mini player while that bar is on screen */
  function placeTop() {
    var hb = document.getElementById('hfBar');
    var h = 0;
    if (hb && !hb.hidden) {
      var r = hb.getBoundingClientRect();
      if (r.height > 0 && r.top < window.innerHeight && r.bottom > 0) h = Math.round(window.innerHeight - r.top);
    }
    top.style.bottom = h > 0 ? (h + 12) + 'px' : '';
  }

  /* ── chip rails: fade hint turns off at the end of the rail ── */
  var rails = [].slice.call(document.querySelectorAll('.pills, .lang-switch'));
  function updateRail(rail) {
    var max = rail.scrollWidth - rail.clientWidth;
    rail.classList.toggle('rail-end', max <= 1 || rail.scrollLeft >= max - 2);
  }
  rails.forEach(function (rail) {
    rail.addEventListener('scroll', function () { updateRail(rail); }, { passive: true });
    updateRail(rail);
  });

  /* ── compact bar auto-hide · ↑ button show ── */
  var lastY = scrollTop(), ticking = false, shownTop = false;
  function apply() {
    ticking = false;
    var y = scrollTop();
    if (wrap) {
      var compact = wrap.classList.contains('is-compact') && isPhone();
      if (!compact || y <= HIDE_AFTER) {
        wrap.classList.remove('is-hidden');
      } else if (y > lastY + HIDE_AFTER) {
        /* scrolling down → the slim strip gets out of the way (0px while reading) */
        wrap.classList.add('is-hidden');
      } else if (y < lastY - SHOW_AFTER) {
        /* scrolling up → straight back */
        wrap.classList.remove('is-hidden');
      }
    }
    var wantTop = y > TOP_AFTER;
    if (wantTop !== shownTop) {
      shownTop = wantTop;
      top.classList.toggle('show', wantTop);
      top.tabIndex = wantTop ? 0 : -1;
    }
    if (shownTop) placeTop();
    lastY = y;
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(apply);
    else setTimeout(apply, 16);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { rails.forEach(updateRail); onScroll(); });
  window.addEventListener('orientationchange', function () { rails.forEach(updateRail); onScroll(); });
  window.addEventListener('load', function () { rails.forEach(updateRail); onScroll(); });
  /* panels re-render their chip rails on tab / pill taps — refresh the fade after the DOM settles */
  document.addEventListener('click', function () {
    setTimeout(function () { rails.forEach(updateRail); }, 0);
  }, true);
  apply();
})();
