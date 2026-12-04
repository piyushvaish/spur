/**
 * Onboarding + "Use a sample store"
 * ---------------------------------------------------------------
 * One index.html, three views picked by the URL hash:
 *   #/          → Home dashboard (default)
 *   #/website   → Step 3 of 5, "What's your website?"
 *   #/channel   → Step 4 of 5, "Where do customers message you?"
 *
 * New idea: in the "No website yet?" modal, "Use a sample store" fills the
 * Website field with a demo domain, tells the user it did that, and lets
 * them carry on with onboarding. Sample mode is remembered in localStorage
 * so Home can show a "You're on sample data" hint until a real site is added.
 */
(function () {
  var SAMPLE_DOMAIN = 'sample-store.example';   // .example is reserved, never a real site
  var KEY_SAMPLE = 'spur.sampleMode';
  var KEY_SITE = 'spur.website';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  var viewHome = $('viewHome');
  var viewOnb = $('viewOnboarding');
  var steps = { website: 3, channel: 4 };

  var input = $('websiteInput'), wrap = $('websiteWrap'), cont = $('websiteContinue');
  var tag = $('sampleTag'), note = $('sampleNote'), noSiteBtn = $('noWebsiteBtn');
  var modal = $('noSiteModal');

  /* ───── Router ───── */
  function route() {
    var raw = location.hash.replace(/^#\/?/, '');
    var parts = raw.split('?');
    var name = parts[0];
    var query = new URLSearchParams(parts[1] || '');

    if (steps[name]) {
      viewHome.hidden = true;
      viewOnb.hidden = false;
      document.title = 'Set up · Spur';
      document.querySelectorAll('.onb-step').forEach(function (s) { s.hidden = s.dataset.step !== name; });
      var bars = document.querySelectorAll('#onbProgress span');
      bars.forEach(function (b, i) {
        b.className = i + 1 < steps[name] ? 'done' : i + 1 === steps[name] ? 'current' : '';
      });
      if (name === 'website') {
        if (query.get('own') === '1') { clearSample(); input.focus(); }
        else syncWebsiteStep();
      }
      if (name === 'channel') syncChannelStep();
    } else {
      closeModal();
      viewOnb.hidden = true;
      viewHome.hidden = false;
      document.title = 'Home · Spur';
      $('sampleBanner').hidden = get(KEY_SAMPLE) !== '1';
    }
    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('spur:route', { detail: { name: steps[name] ? name : 'home' } }));
  }
  window.addEventListener('hashchange', route);

  /* ───── Website step ───── */
  function updateContinue() {
    cont.disabled = input.value.trim().length < 3;
  }
  function showSampleUI(on) {
    tag.hidden = !on;
    note.hidden = !on;
    noSiteBtn.hidden = on;
    wrap.classList.toggle('is-sample', on);
    cont.textContent = on ? 'Continue with sample store' : 'Continue';
  }
  function syncWebsiteStep() {
    var sample = get(KEY_SAMPLE) === '1';
    input.value = get(KEY_SITE) || '';
    showSampleUI(sample);
    updateContinue();
  }
  function clearSample() {
    del(KEY_SAMPLE); del(KEY_SITE);
    input.value = '';
    showSampleUI(false);
    updateContinue();
  }

  // Typing a real site switches sample mode off.
  input.addEventListener('input', function () {
    if (get(KEY_SAMPLE) === '1') { del(KEY_SAMPLE); showSampleUI(false); }
    updateContinue();
  });

  $('websiteForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (cont.disabled) return;
    set(KEY_SITE, input.value.trim());
    location.hash = '#/channel';
  });

  $('useOwnSite').addEventListener('click', function () { clearSample(); input.focus(); });

  /* ───── "No website yet?" modal ───── */
  function openModal() { modal.hidden = false; $('useSampleStore').focus(); }
  function closeModal() { modal.hidden = true; }
  noSiteBtn.addEventListener('click', openModal);
  $('noSiteClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  // The new option: fill a sample store and tell the user we did it.
  $('useSampleStore').addEventListener('click', function () {
    closeModal();
    set(KEY_SAMPLE, '1');
    set(KEY_SITE, SAMPLE_DOMAIN);
    showSampleUI(true);

    if (reduceMotion) { input.value = SAMPLE_DOMAIN; updateContinue(); cont.focus(); return; }

    // Type the domain in so the user sees the field being filled for them.
    input.value = '';
    wrap.classList.add('is-filling');
    var i = 0;
    (function type() {
      input.value = SAMPLE_DOMAIN.slice(0, ++i);
      if (i < SAMPLE_DOMAIN.length) setTimeout(type, 28);
      else { wrap.classList.remove('is-filling'); updateContinue(); cont.focus(); }
    })();
  });

  /* ───── Channel step ───── */
  function syncChannelStep() {
    var sample = get(KEY_SAMPLE) === '1';
    $('sampleChip').hidden = !sample;
    $('sampleChipDomain').textContent = get(KEY_SITE) || SAMPLE_DOMAIN;
  }
  document.querySelectorAll('.channel').forEach(function (card) {
    card.addEventListener('click', function () {
      document.querySelectorAll('.channel').forEach(function (c) {
        c.classList.toggle('is-selected', c === card);
        c.setAttribute('aria-checked', c === card ? 'true' : 'false');
      });
      $('channelConnect').textContent = 'Connect ' + card.dataset.channel;
    });
  });

  route();
})();
