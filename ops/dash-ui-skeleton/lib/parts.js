// Small drawing parts the screens share. Everything returns a string of HTML; every figure comes from a fixture file.
(function () {
  const D = window.DASH;
  const I = (n, c) => D.icon(n, c);

  // the question a tile answers, at its foot
  D.ask = (text) => '<div class="ask">' + I('target') + '<span>' + D.esc(text) + '</span></div>';

  D.tile = (cls, head, inner, ask) =>
    '<section class="tile ' + (cls || '') + '"' + (head && head.label ? ' aria-label="' + D.esc(head.label) + '"' : '') + '>' +
    (head ? '<div class="t">' + (head.icon ? I(head.icon) : '') + '<span>' + D.esc(head.label) + '</span></div>' : '') +
    inner + (ask ? D.ask(ask) : '') + '</section>';

  // a line over a few points, the last one dotted; w/h are the drawing's own units, the CSS stretches it
  D.spark = (series, opts) => {
    opts = opts || {};
    const w = opts.w || 320, h = opts.h || 56, pad = 4;
    const lo = Math.min.apply(null, series), hi = Math.max.apply(null, series);
    const span = hi - lo || 1;
    const pts = series.map((v, i) => [pad + (i * (w - 2 * pad)) / (series.length - 1), h - pad - ((v - lo) / span) * (h - 2 * pad)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const dots = pts.map((p, i) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 3 : 1.8) + '"/>').join('');
    return '<svg class="spark' + (opts.good ? ' good' : '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/>' + dots + '</svg>';
  };

  // what a floored count looks like in a list: a bar and a number, a hatch and "under 5", or "none"
  D.under = (text) => '<span class="under">' + D.esc(text || 'under 5') + '</span>';
  D.tally = (rows, group, trackPx, strict) => {
    return '<div class="tally">' + rows.map((r) => {
      const f = D.floor(r[1], group, strict);
      let bar = '', val;
      if (f.kind === 'count') { bar = '<div class="bar" style="width:' + Math.round((r[1] / group) * trackPx) + 'px"></div>'; val = '<span class="v">' + f.text + '</span>'; }
      else if (f.kind === 'none') { val = '<span class="v none">none</span>'; }
      else { bar = '<div class="hatch" style="width:' + (trackPx < 150 ? 22 : 44) + 'px;height:9px"></div>'; val = '<span class="v">' + D.under(f.text) + '</span>'; }
      return '<div class="r"><span>' + D.esc(r[0]) + '</span><div class="trk">' + bar + '</div>' + val + '</div>';
    }).join('') + '</div>';
  };
})();
