// app.js - mounts the skeleton in a browser: the screen named by the address (#/s1 .. #/s7; the sign-in page #/s0 is the start), and the one light / dark switch at the rail's foot.
// Light and dark follow the device until the switch is used; the choice is kept in this browser only (one key, nothing sent anywhere).
(function () {
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function stored() {
    try { var v = localStorage.getItem('dash-skeleton-theme'); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; }
  }
  function current() { return stored() || (mq.matches ? 'dark' : 'light'); }
  function screenId() { var m = /^#\/(s[0-7])$/.exec(location.hash); return m ? m[1] : 's0'; }
  function mount() {
    var s = stored();
    if (s) document.documentElement.setAttribute('data-theme', s); else document.documentElement.removeAttribute('data-theme');
    document.getElementById('root').innerHTML = DASH.render.view(screenId(), current());
    document.title = 'Wrizo · Owner (skeleton, made-up numbers)';
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-theme-switch]') : null;
    if (!b) return;
    var next = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('dash-skeleton-theme', next); } catch (x) { /* a browser that will not keep it: the switch still works until the page is left */ }
    document.documentElement.setAttribute('data-theme', next);
    document.getElementById('root').innerHTML = DASH.render.view(screenId(), next);
  });
  window.addEventListener('hashchange', mount);
  if (mq.addEventListener) mq.addEventListener('change', function () { if (!stored()) mount(); });
  mount();
})();
