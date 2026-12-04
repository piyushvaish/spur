/**
 * AI sparkle — first-visit intro
 * ---------------------------------------------------------------
 * On a user's FIRST visit, the sparkle icon next to the account name
 * twinkles, sends out a few glow rings and shows a small "Meet Spur AI"
 * coachmark so the user notices the assistant. After that it never
 * animates again (flag stored in localStorage).
 *
 *  - Clicking the sparkle, "Ask AI" or "Got it" dismisses the intro.
 *  - The coachmark also auto-hides after AUTO_HIDE_MS.
 *  - prefers-reduced-motion: no motion, the coachmark just appears.
 *  - Demo helpers: open the page with ?reset=1 to replay the intro,
 *    or run  localStorage.removeItem('spur.aiSpark.seen')  in the console.
 */
(function () {
  var STORAGE_KEY = 'spur.aiSpark.seen';
  var START_DELAY_MS = 900;   // let the page settle before drawing the eye
  var AUTO_HIDE_MS = 9000;    // coachmark fades if ignored

  var root = document.getElementById('aiSpark');
  var btn = document.getElementById('aiSparkBtn');
  var tip = document.getElementById('aiTip');
  var tryBtn = document.getElementById('aiTipTry');
  var gotIt = document.getElementById('aiTipDismiss');
  var panel = document.getElementById('aiPanel');
  var panelClose = document.getElementById('aiPanelClose');

  // localStorage can throw (private mode, blocked storage) — fail safe.
  function hasSeen() {
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  }
  function clearSeen() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  // ?reset=1 → forget the flag, then strip the param so a refresh behaves normally.
  var params = new URLSearchParams(location.search);
  if (params.has('reset')) {
    clearSeen();
    params.delete('reset');
    var q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  var hideTimer = null;
  var introActive = false;

  function startIntro() {
    introActive = true;
    markSeen(); // mark as soon as it is shown: a reload mid-intro won't replay it
    root.classList.add('is-intro');
    tip.hidden = false;
    hideTimer = setTimeout(endIntro, AUTO_HIDE_MS);
  }

  function endIntro() {
    if (!introActive) return;
    introActive = false;
    clearTimeout(hideTimer);
    root.classList.remove('is-intro');
    tip.classList.add('is-leaving');
    var done = function () { tip.hidden = true; tip.classList.remove('is-leaving'); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else setTimeout(done, 200);
  }

  function openPanel() {
    endIntro();
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    var input = panel.querySelector('input');
    if (input) input.focus();
  }
  function closePanel() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', function () {
    if (panel.hidden) openPanel(); else closePanel();
  });
  tryBtn.addEventListener('click', openPanel);
  gotIt.addEventListener('click', endIntro);
  panelClose.addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { endIntro(); closePanel(); }
  });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !root.contains(e.target)) closePanel();
  });

  // Only play while the Home view is on screen (onboarding views hide it).
  var homeView = document.getElementById('viewHome');
  var pending = null;
  function maybeStart() {
    clearTimeout(pending);
    if (hasSeen() || introActive || (homeView && homeView.hidden)) return;
    pending = setTimeout(function () {
      if (!hasSeen() && !(homeView && homeView.hidden)) startIntro();
    }, START_DELAY_MS);
  }
  document.addEventListener('spur:route', maybeStart);

  // Demo hook: replay the intro on demand (used by the "Replay intro" button).
  window.spurAiSpark = {
    replay: function () {
      clearTimeout(pending); clearTimeout(hideTimer);
      introActive = false;
      root.classList.remove('is-intro');
      tip.classList.remove('is-leaving');
      tip.hidden = true;
      void root.offsetWidth; // restart CSS animations
      clearSeen();
      startIntro();
    }
  };

  maybeStart();
})();
