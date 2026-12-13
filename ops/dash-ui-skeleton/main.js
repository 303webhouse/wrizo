// The router: #/s0 to #/s7, one screen at a time. Nothing leaves the page; there is no network call anywhere in this folder.
(function () {
  const D = window.DASH;
  const ids = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'];
  const route = () => { const m = /^#\/(s[0-7])$/.exec(location.hash); return m ? m[1] : 's0'; };
  function draw() {
    const id = route();
    const scr = D.screens[id]();
    const app = document.getElementById('app');
    app.innerHTML = scr.bare ? scr.html + D.ribbon(id) : '<div class="app">' + D.rail(id) + '<div class="screen">' + scr.html + '</div></div>' + D.ribbon(id);
    document.title = (D.fixtures[id].title || 'Owner') + ' · Wrizo Owner (skeleton)';
    document.documentElement.setAttribute('data-screen', id);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const act = t.getAttribute('data-act');
    if (act === 'theme') { D.setTheme(D.theme() === 'dark' ? 'light' : 'dark', true); draw(); const sw = document.querySelector('.switch'); if (sw) sw.focus(); }
    else if (act === 'enter') { e.preventDefault(); location.hash = '#/s1'; }
    else if (act === 'out') { location.hash = '#/s0'; }
  });
  window.addEventListener('hashchange', draw);
  window.DASH.draw = draw;
  D.initTheme();
  draw();
})();
