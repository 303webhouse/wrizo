window.DASH.screens.s3 = function () {
  const D = window.DASH, fx = D.fixtures.s3, I = D.icon, T = D.tile;
  const scale = 192 / 22;
  // a part under 5 is folded into its neighbour (the 4-or-more part into 2-or-more), so the week total stays true
  const cols = fx.days.weeks.map((w) => {
    const total = w.one + w.mid + w.high, fold = w.high < 5;
    const segs = fold
      ? '<div class="seg fold" style="height:' + Math.round((w.mid + w.high) * scale) + 'px">' + (w.mid + w.high) + '</div>'
      : '<div class="seg s3" style="height:' + Math.round(w.high * scale) + 'px">' + w.high + '</div><div class="seg s2" style="height:' + Math.round(w.mid * scale) + 'px">' + w.mid + '</div>';
    return { w, total, fold, html: '<div class="col"><div class="tot">' + total + '</div>' + segs + '<div class="seg s1" style="height:' + Math.round(w.one * scale) + 'px">' + w.one + '</div></div>' };
  });
  const anyFold = cols.some((c) => c.fold);
  const chart = '<div class="sub2" style="margin-top:6px">' + D.esc(fx.days.sub) + '</div><div class="stack">' + cols.map((c) => c.html).join('') + '</div>' +
    '<div class="stack-x">' + cols.map((c) => '<span>' + c.w.label + '</span>').join('') + '</div>' +
    '<div class="legend"><span><i style="background:var(--seg1)"></i>1 day</span><span><i style="background:var(--seg2)"></i>2 to 3 days</span><span><i style="background:var(--seg3)"></i>4 days or more</span>' +
    (anyFold ? '<span class="wide"><i style="background:repeating-linear-gradient(135deg,var(--seg2) 0 2px,color-mix(in srgb,var(--seg2) 62%,var(--card)) 2px 4px)"></i>2 days or more: the week “4 or more” was under 5, so the two are shown together</span>' : '') + '</div>';
  const side = (m, icon) => T('side', { icon: icon, label: m.title },
    '<div class="row"><div><div class="big">' + m.n + '<small>' + D.esc(m.unit) + '</small></div><div class="cap">' + D.esc(m.caption) + '</div></div>' + D.spark(m.series, { w: 150, h: 30, good: m.good }) + '</div>', m.ask);
  const body = '<div class="grid g-s3">' + T('main-chart', { icon: 'calendar', label: fx.days.title }, chart, fx.days.ask) +
    '<div class="col3">' + side(fx.sitting, 'clock') + side(fx.words, 'lines') + side(fx.first, 'zap') + '</div></div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
