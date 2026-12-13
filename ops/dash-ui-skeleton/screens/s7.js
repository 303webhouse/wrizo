window.DASH.screens.s7 = function () {
  const D = window.DASH, fx = D.fixtures.s7, T = D.tile, I = D.icon;
  const f = fx.find, sh = f.shown;
  const acct = '<div class="acct"><div class="who">' + I('user') + '<span class="tag">' + D.esc(sh.tag) + '</span></div><div class="kv">' +
    sh.rows.map((r) => '<div><span class="k">' + D.esc(r[0]) + '</span><span class="v">' + D.esc(r[1]) + '</span></div>').join('') + '</div>' +
    '<div class="btns">' + sh.buttons.map((b) => '<span class="btn" role="button"' + (b.off ? ' aria-disabled="true"' : '') + '>' + I(b.icon) + D.esc(b.label) + '</span>').join('') + '</div><div class="help">' + D.esc(sh.help) + '</div></div>';
  const left = T('', { icon: 'search', label: f.title }, '<div class="field" aria-hidden="true">' + I('mail') + '<span>' + D.esc(f.field) + '</span></div><div class="help" style="margin-bottom:0">' + D.esc(f.help) + '</div>' + acct + '<div style="height:34px"></div>', f.ask);
  const c = fx.copies, st = fx.staff, lk = fx.looked;
  const sub = (x) => '<div class="sub2">' + D.esc(x.sub) + '</div>';
  const right = '<div class="stack-col">' +
    T('', { icon: 'copy', label: c.title }, sub(c) + '<table class="mini">' + c.rows.map((r) => '<tr><td>' + r[0] + '</td><td class="b">' + D.esc(r[1]) + '</td><td>' + D.esc(r[2]) + '</td><td class="r">' + D.esc(r[3]) + '</td></tr>').join('') + '</table><div class="pad"></div>', c.ask) +
    T('', { icon: 'list', label: st.title }, sub(st) + '<table class="mini">' + st.rows.map((r) => '<tr><td>' + r[0] + '</td><td class="b">' + D.esc(r[1]) + '</td><td>' + D.esc(r[2]) + '</td></tr>').join('') + '</table><div class="pad"></div>', st.ask) +
    T('', { icon: 'shield', label: lk.title }, sub(lk) + '<table class="mini">' + lk.rows.map((r) => '<tr><td style="width:120px">' + D.esc(r[0]) + '</td><td class="b">' + D.esc(r[1]) + '</td><td>' + D.esc(r[2]) + '</td></tr>').join('') + '</table><div class="pad"></div>', lk.ask) + '</div>';
  return { html: D.header(fx) + '<div class="body"><div class="grid g-s7">' + left + right + '</div></div>' };
};
