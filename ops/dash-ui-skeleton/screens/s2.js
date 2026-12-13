window.DASH.screens.s2 = function () {
  const D = window.DASH, fx = D.fixtures.s2, I = D.icon;
  const cell = (c, size) => {
    if (c.tooSoon) return '<span class="soon">Too soon to count</span>';
    const f = D.floor(c.n, size, true);
    if (f.kind === 'count') return '<span class="n">' + f.n + '<small>of ' + size + '</small></span><div class="meter"><i style="width:' + Math.round((f.n / size) * 100) + '%"></i></div>';
    if (f.kind === 'range') return '<span class="n" style="font-size:20px">' + D.esc(f.text) + '</span>';
    return D.under('under 5') + '<span class="of">of ' + size + '</span>';
  };
  const table = '<table class="lines"><thead><tr>' + fx.columns.map((c) => '<th>' + D.esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    fx.rows.map((r) => '<tr><td class="who"><b>' + D.esc(r.name) + '</b><span>' + r.joined + ' joined</span></td>' + r.cells.map((c) => '<td class="cell">' + cell(c, r.joined) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const body = '<div class="grid g-s2">' + D.tile('', null, table, fx.ask) +
    '<section class="tile"><div class="rules">' + fx.rules.map((r) => '<div class="explain">' + I(r.icon) + '<span>' + D.esc(r.text) + '</span></div>').join('') + '</div></section></div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
