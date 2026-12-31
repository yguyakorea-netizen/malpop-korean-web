/* MalPop — 2026-12-31 mobile tab polish.
   "📚 교과서 vs 현실 (300)" → <span class="tab-lbl">📚 교과서 vs 현실</span> <span class="tab-n">(300)</span>
   On mobile (<900px) CSS stacks the count on its own line, so Korean/Japanese labels never break mid-word.
   On desktop the spans render inline and the label looks exactly as before. */
(function () {
  var RE = /^([\s\S]*\S)\s+(\([^()]+\))$/;
  function split(btn) {
    var raw = btn.textContent;
    var m = RE.exec(raw.replace(/\s+/g, ' ').trim());
    var lbl = btn.querySelector('.tab-lbl'), num = btn.querySelector('.tab-n');
    if (!m) return;
    if (lbl && num && lbl.textContent === m[1] && num.textContent === m[2] && btn.children.length === 2) return;
    btn.textContent = '';
    var s1 = document.createElement('span'); s1.className = 'tab-lbl'; s1.textContent = m[1];
    var s2 = document.createElement('span'); s2.className = 'tab-n'; s2.textContent = m[2];
    btn.appendChild(s1);
    btn.appendChild(s2);
  }
  function run() {
    var tabs = document.querySelectorAll('.mode-tabs .mode-tab');
    for (var i = 0; i < tabs.length; i++) split(tabs[i]);
  }
  function observe() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(run);
    var boxes = document.querySelectorAll('.mode-tabs');
    for (var i = 0; i < boxes.length; i++) mo.observe(boxes[i], { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { run(); observe(); });
  else { run(); observe(); }
  window.addEventListener('load', run);
})();
