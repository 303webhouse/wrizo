// S0, the sign-in page: DRAWN ONLY. The button goes to the next screen; no sign-in code, no network, no field for an address.
window.DASH.screens.s0 = function () {
  const D = window.DASH, fx = D.fixtures.s0, I = D.icon;
  return { bare: true, html:
    '<main class="s0"><div class="signin"><div class="brand"><span class="brand-mark">W</span><span>' + D.esc(fx.title) + '</span></div>' +
    '<p>' + D.esc(fx.line) + '</p>' +
    '<button class="go" type="button" data-act="enter">' + I('key') + D.esc(fx.passkey) + '</button>' +
    '<a class="alt" href="#/s0" data-act="enter">' + D.esc(fx.fallback) + '</a>' +
    '<div class="facts">' + fx.facts.map((f) => '<div>' + I(f.icon) + '<span>' + D.esc(f.text) + '</span></div>').join('') + '</div></div></main>' };
};
