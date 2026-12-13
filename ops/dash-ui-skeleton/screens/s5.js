window.DASH.screens.s5 = function () {
  const D = window.DASH, fx = D.fixtures.s5, T = D.tile;
  const max = fx.steps.rows[0][1];
  const rows = fx.steps.rows.map((r, i) => {
    const hide = r[1] > 0 && r[1] < 5; // the ordinary floor
    return '<div class="r"><span class="no">' + (i + 1) + '</span><span>' + D.esc(r[0]) + '</span><div class="track">' +
      (hide ? '<div class="hatch" style="width:70px;height:34px"></div><span class="v">' + D.under('under 5') + '</span>'
            : '<div class="bar" style="width:' + Math.round((r[1] / max) * 620) + 'px;background:var(--step' + (i + 1) + ')"></div><span class="v">' + r[1] + '</span>') + '</div></div>';
  }).join('');
  const a = fx.account;
  const body = '<div class="grid g-s5">' +
    T('', { icon: 'stairs', label: fx.steps.title }, '<div class="steps">' + rows + '</div><div class="cap" style="margin:6px 0 34px 6px">' + D.esc(fx.steps.note) + '</div>', fx.steps.ask) +
    T('one', { icon: 'plus', label: a.title }, '<div class="line"><b>' + a.n + '</b><span>of ' + a.of + ' ' + D.esc(a.tail) + '</span></div>', a.ask) + '</div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
