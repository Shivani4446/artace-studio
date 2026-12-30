// For the first minute or so after a deploy, some of Cloudflare's servers don't
// have the new files yet and answer 404. Browsers then keep an image's 404 for
// four hours, so refreshing doesn't bring it back. This runs before any page
// code and repairs both cases:
//   - images are fetched again past the browser's cache, then swapped in
//   - a code file missing during the first load reloads the page once it exists
// Errors after that are handled by app/global-error.tsx.

/** Time of the last automatic reload, so a real fault can't cause a loop. */
export const RELOAD_KEY = "artace-asset-reload";
export const RELOAD_GAP_MS = 60_000;

export const ASSET_RECOVERY_SCRIPT = `(function () {
  var WAITS = [0, 1500, 4000, 9000];
  function sameSite(url) {
    try { return new URL(url, location.href).origin === location.origin; } catch (e) { return false; }
  }
  function refetch(url) {
    return fetch(url, { cache: 'reload' }).then(function (r) { return r.ok; }, function () { return false; });
  }
  // The local server can't resize images, so there every one would fail and retry.
  var skipImages = location.hostname === 'localhost' && !window.__artaceTestRecovery;
  function repairImage(el) {
    if (skipImages) return;
    var svg = el.tagName.toLowerCase() === 'image';
    var url = svg ? el.getAttribute('href') : el.currentSrc || el.src;
    if (!url || !sameSite(url)) return;
    var tries = el.__artaceTries || 0;
    if (tries >= WAITS.length) return;
    el.__artaceTries = tries + 1;
    setTimeout(function () {
      refetch(url).then(function (ok) {
        if (!el.isConnected) return;
        if (!ok) return repairImage(el);
        var fresh = url + (url.indexOf('?') < 0 ? '?' : '&') + 'retry=' + Date.now();
        if (svg) { el.setAttribute('href', fresh); return; }
        el.removeAttribute('srcset');
        el.src = fresh;
      });
    }, WAITS[tries]);
  }
  function repairPage(url, tries) {
    try {
      if (Date.now() - Number(sessionStorage.getItem('${RELOAD_KEY}') || 0) < ${RELOAD_GAP_MS}) return;
    } catch (e) { return; }
    setTimeout(function () {
      refetch(url).then(function (ok) {
        if (!ok && tries + 1 < WAITS.length) return repairPage(url, tries + 1);
        if (!ok) return;
        try { sessionStorage.setItem('${RELOAD_KEY}', String(Date.now())); } catch (e) { return; }
        location.reload();
      });
    }, WAITS[tries]);
  }
  var loaded = false, repairing = false;
  window.addEventListener('load', function () { loaded = true; });
  window.addEventListener('error', function (event) {
    var el = event.target;
    if (!el || !el.tagName) return;
    var tag = el.tagName.toLowerCase();
    if (tag === 'img' || tag === 'image') return repairImage(el);
    var url = tag === 'script' ? el.src : tag === 'link' && el.rel === 'stylesheet' ? el.href : '';
    if (url && !loaded && !repairing && sameSite(url) && url.indexOf('/_next/static/') > -1) {
      repairing = true;
      repairPage(url, 0);
    }
  }, true);
})();`;
