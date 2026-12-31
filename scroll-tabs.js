/* MalPop — 2026-12-31 mobile scroll readability (phone < 900px).
   The tall multi-row tab grid used to stay pinned at the top of the phone screen while scrolling
   (176–329px = 21–39% of an 844px screen), so the sentence being read sat behind it.
   Now the full grid stays in the page flow and scrolls away; once it passes the top of the viewport
   a slim single-row swipeable tab strip (~56px) sticks there instead and keeps the active tab centred.
   A spacer keeps the flow height identical, so switching never shifts the page.
   Desktop (>= 900px) is untouched (the original sticky grid still applies).
   Tab clicks still go through the existing document-level .mode-tab delegation (app.js) — nothing is rebound. */
(function () {
  'use strict';
  var wrap = document.querySelector('.tabs-wrap');
  if (!wrap || !window.matchMedia) return;
  var mq = window.matchMedia('(max-width: 899px)');
  var spacer = null, wrapTop = 0, wrapH = 0, on = false, ticking = false;

  function scrollTop() { return window.pageYOffset || document.documentElement.scrollTop || 0; }
  function measure() {
    var r = wrap.getBoundingClientRect();
    wrapTop = r.top + scrollTop();
    wrapH = r.height;
  }
  function centerActive(smooth) {
    var a = wrap.querySelector('.mode-tab.is-active');
    var b = wrap.querySelector('.mode-tabs');
    if (!a || !b) return;
    var target = a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2;
    if (target < 0) target = 0;
    if (b.scrollTo) { try { b.scrollTo({ left: target, top: 0, behavior: smooth ? 'smooth' : 'auto' }); return; } catch (e) { /* older engine */ } }
    b.scrollLeft = target;
  }
  function setCompact(v) {
    if (v === on) return;
    on = v;
    if (v) {
      if (!spacer) {
        spacer = document.createElement('div');
        spacer.className = 'tabs-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        wrap.parentNode.insertBefore(spacer, wrap);
      }
      spacer.style.height = Math.round(wrapH) + 'px';
      spacer.hidden = false;
      wrap.classList.add('is-compact');
      centerActive(false);
    } else {
      wrap.classList.remove('is-compact');
      if (spacer) spacer.hidden = true;
    }
  }
  function update() {
    ticking = false;
    if (!mq.matches) { if (on) setCompact(false); return; }
    var y = scrollTop();
    if (!on) {
      measure();
      /* only once the full grid has scrolled completely out of view — so no blank gap ever shows under the bar */
      if (y >= wrapTop + wrapH - 1) setCompact(true);
    } else if (y < wrapTop + wrapH - 1) {
      setCompact(false);
    }
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(update); else setTimeout(update, 16);
  }

  /* keep the tapped tab in view inside the compact strip */
  wrap.addEventListener('click', function (e) {
    if (!on || !e.target || !e.target.closest) return;
    if (!e.target.closest('.mode-tab')) return;
    setTimeout(function () { centerActive(true); }, 0);
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('orientationchange', onScroll);
  window.addEventListener('load', onScroll);
  if (mq.addEventListener) mq.addEventListener('change', onScroll);
  else if (mq.addListener) mq.addListener(onScroll);
  update();
})();
