// The frame every screen sits in: the rail, the header, the one theme switch, and the MADE-UP NUMBERS ribbon.
// Theme: follows the device (prefers-color-scheme) until the switch is used; the choice is kept in THIS browser only (localStorage, no cookie, nothing sent anywhere).
(function () {
  const D = window.DASH;
  const I = (n, c) => D.icon(n, c);
  const KEY = 'wrizo-dash-theme';
  const NAV = [
    ['s1', 'This Week', 'calendar'], ['s2', 'Coming Back', 'back'], ['s3', 'Writing', 'pencil'], ['s4', 'Doors', 'door'],
    ['s5', 'First Steps', 'stairs'], ['s6', 'Upkeep', 'shield'], ['s7', 'Support and Access', 'lifebuoy']
  ];

  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const stored = () => { try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } };
  D.theme = () => document.documentElement.getAttribute('data-theme') || 'light';
  D.setTheme = (t, keep) => {
    document.documentElement.setAttribute('data-theme', t);
    if (keep) { try { localStorage.setItem(KEY, t); } catch (e) { /* a browser that will not keep it: the choice lasts until the page closes */ } }
  };
  D.initTheme = () => D.setTheme(stored() || (mq && mq.matches ? 'dark' : 'light'), false);
  if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (!stored()) D.initTheme(); });

  D.rail = (current) => {
    const dark = D.theme() === 'dark';
    const kept = !!stored();
    return '<aside class="rail" aria-label="Owner dashboard">' +
      '<div class="brand"><span class="brand-mark">W</span><span>Wrizo · Owner</span></div>' +
      '<nav class="nav" aria-label="Screens">' + NAV.map((n, i) =>
        '<a href="#/' + n[0] + '"' + (n[0] === current ? ' aria-current="page"' : '') + '><span class="n">' + (i + 1) + '</span>' + I(n[2]) + '<span>' + n[1] + '</span></a>').join('') + '</nav>' +
      '<div class="rail-foot">' +
        '<div class="note good">' + I('shield') + '<span>Counts only. No names, no words.</span></div>' +
        '<div class="note">' + I('eyeoff') + '<span>No downloads</span></div>' +
        '<div class="theme-row"><span class="lbl">' + I(dark ? 'moon' : 'sun') + '<span>' + (dark ? 'Dark' : 'Light') + '</span></span>' +
          '<button class="switch" type="button" role="switch" aria-checked="' + dark + '" aria-label="Dark mode" data-act="theme"></button>' +
          '<span class="hint">' + (kept ? 'Kept in this browser' : 'Follows your device until you switch') + '</span></div>' +
      '</div></aside>';
  };

  D.header = (fx) =>
    '<header class="head"><h1>' + D.esc(fx.title) + '</h1>' + (fx.sub ? '<span class="sub">' + D.esc(fx.sub) + '</span>' : '') +
    '<div class="tools">' + (fx.period ? '<span class="chip ' + (fx.period.tone === 'blue' ? 'blue' : '') + '">' + I(fx.period.icon) + D.esc(fx.period.label) + '</span>' : '') +
    '<span class="chip who">' + I('key') + 'Nick · passkey</span>' +
    '<button class="iconbtn" type="button" aria-label="Sign out" data-act="out">' + I('logout') + '</button></div></header>';

  D.ribbon = (id) => '<div class="ribbon" role="note">Made-up numbers · skeleton · ' + id.toUpperCase() + '</div>';
})();
