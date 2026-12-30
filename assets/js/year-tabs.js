// Year tabs for the conference home page.
// Default is 2027 (the open call). #2026, and any hash that points inside the
// 2026 panel, opens the archive. Arrow keys move between tabs.

// The thank-you and media section belong to the 2026 archive. They stay
// hidden on the 2027 call so they do not sit above that hero.
function thanksDismissed() {
  try { return localStorage.getItem('algorithmacy-thanks-dismissed') === '1'; }
  catch (e) { return false; }
}

function syncArchiveChrome(year) {
  var box = document.getElementById('thanks');
  var media = document.getElementById('media');
  var close = document.getElementById('thanks-close');
  var showArchive = year === '2026';
  if (media) media.hidden = !showArchive;
  if (!box) return;
  box.hidden = !showArchive || thanksDismissed();
  if (close && showArchive && !box.hidden) close.hidden = false;
}

(function () {
  var tablist = document.getElementById('year-tabs');
  if (!tablist) return;

  var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
  var panels = {
    '2026': document.getElementById('2026'),
    '2027': document.getElementById('2027'),
  };

  function hashId() {
    var hash = location.hash;
    if (!hash || hash === '#') return '';
    try { return decodeURIComponent(hash.slice(1)); }
    catch (e) { return hash.slice(1); }
  }

  function yearForHash() {
    var id = hashId();
    if (id === '2026') return '2026';
    if (id === '2027' || !id) return '2027';
    // Archive chrome above the year tabs (thank-you, media, keynote embeds).
    if (id === 'thanks' || id === 'media' || id.indexOf('keynote-') === 0) return '2026';
    var el = document.getElementById(id);
    if (el && panels['2026'] && panels['2026'].contains(el)) return '2026';
    if (el && panels['2027'] && panels['2027'].contains(el)) return '2027';
    return '2027';
  }

  function select(year, opts) {
    opts = opts || {};
    if (!panels[year]) return;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-year') === year;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key];
      if (!panel) return;
      var on = key === year;
      panel.hidden = !on;
      if ('inert' in panel) panel.inert = !on;
    });
    document.body.classList.toggle('year-2027', year === '2027');
    document.body.classList.toggle('year-2026', year === '2026');
    syncArchiveChrome(year);
    if (opts.focus) {
      var active = tabs.filter(function (tab) { return tab.getAttribute('data-year') === year; })[0];
      if (active) active.focus();
    }
    if (opts.hash && location.hash !== '#' + year) location.hash = year;
    if (opts.scroll) {
      var id = hashId();
      if (!id || id === year) {
        window.scrollTo(0, 0);
      } else {
        var el = document.getElementById(id);
        var inPanel = el && panels[year] && panels[year].contains(el);
        var archiveChrome = el && (id === 'thanks' || id === 'media' || id.indexOf('keynote-') === 0);
        if (inPanel || archiveChrome) {
          requestAnimationFrame(function () { el.scrollIntoView(); });
        }
      }
    }
  }

  function fromHash() {
    select(yearForHash(), { scroll: true });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      select(tab.getAttribute('data-year'), { hash: true });
    });
    tab.addEventListener('keydown', function (event) {
      var next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next].getAttribute('data-year'), { hash: true, focus: true });
    });
  });

  window.addEventListener('hashchange', fromHash);
  fromHash();
  window.addEventListener('load', function () {
    var id = hashId();
    if (!id || id === '2026' || id === '2027') window.scrollTo(0, 0);
  });
})();

// Two wordings of the 2027 call. Both panels are in the HTML so the page
// still shows them, Human Slop first, if this script does not run.
(function () {
  var tablist = document.getElementById('cfp-version-tabs');
  if (!tablist) return;
  var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
  var panels = {
    human: document.getElementById('cfp-human-slop'),
    ai: document.getElementById('cfp-ai-polish'),
  };

  function hashId() {
    var hash = location.hash;
    if (!hash || hash === '#') return '';
    try { return decodeURIComponent(hash.slice(1)); }
    catch (e) { return hash.slice(1); }
  }

  function whichForHash() {
    var id = hashId();
    if (id === 'cfp-ai-polish' || id === 'cfp-tab-ai') return 'ai';
    if (id === 'cfp-human-slop' || id === 'cfp-tab-human') return 'human';
    return '';
  }

  function select(which, opts) {
    opts = opts || {};
    if (!panels[which]) return;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-cfp') === which;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
    Object.keys(panels).forEach(function (key) {
      var panel = panels[key];
      if (!panel) return;
      panel.hidden = key !== which;
    });
    if (opts.focus) {
      var active = tabs.filter(function (tab) { return tab.getAttribute('data-cfp') === which; })[0];
      if (active) active.focus();
    }
    if (opts.hash) {
      var next = which === 'ai' ? '#cfp-ai-polish' : '#cfp-human-slop';
      if (location.hash !== next) location.hash = next;
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      select(tab.getAttribute('data-cfp'), { hash: true });
    });
    tab.addEventListener('keydown', function (event) {
      var next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next].getAttribute('data-cfp'), { hash: true, focus: true });
    });
  });

  function fromHash() {
    var which = whichForHash();
    if (which) select(which);
    else if (panels.human && panels.ai && !panels.human.hidden && !panels.ai.hidden) select('human');
  }

  window.addEventListener('hashchange', fromHash);
  fromHash();
})();

// The close control stays hidden unless this script runs. Dismissal is remembered.
(function () {
  var box = document.getElementById('thanks');
  var close = document.getElementById('thanks-close');
  if (!box || !close) return;
  close.addEventListener('click', function () {
    box.hidden = true;
    try { localStorage.setItem('algorithmacy-thanks-dismissed', '1'); }
    catch (e) {}
    var media = document.getElementById('media');
    if (!media) return;
    if (!media.hasAttribute('tabindex')) media.setAttribute('tabindex', '-1');
    media.focus();
  });
})();
