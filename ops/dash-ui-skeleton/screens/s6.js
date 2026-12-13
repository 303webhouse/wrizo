window.DASH.screens.s6 = function () {
  const D = window.DASH, fx = D.fixtures.s6, T = D.tile, I = D.icon;
  const a = fx.asks, total = a.days.reduce((s, n) => s + n, 0), max = Math.max.apply(null, a.days);
  const bars = '<div class="bars">' + a.days.map((n) => '<i style="height:' + Math.round((n / max) * 140) + 'px" title="' + n + '"></i>').join('') + '</div>' +
    '<div class="x">' + Object.keys(a.labels).map((k) => '<span style="left:' + (((+k + .5) / a.days.length) * 100).toFixed(2) + '%">' + a.labels[k] + '</span>').join('') + '</div>';
  const nums = '<div class="nums"><div class="b1">' + D.fmt(total) + '<small>asks in 14 days</small></div>' +
    '<div class="two"><b>' + a.stopped + '</b><span>stopped by a daily limit</span></div><p>' + D.esc(a.note) + '</p></div>';
  const c = fx.copy, s = fx.storage;
  const body = '<div class="grid g-s6">' +
    T('wide', { icon: 'message', label: a.title }, '<div class="asks"><div>' + bars + '</div>' + nums + '</div>', a.ask) +
    T('', { icon: 'copy', label: c.title }, '<div class="copy-line">' + D.esc(c.state) + '<small>' + D.esc(c.time) + '</small></div><div class="copy-meta"><span>Size <b>' + D.esc(c.size) + '</b></span><span class="ok">' + I('shield') + D.esc(c.scrambled) + '</span></div><div style="height:60px"></div>', c.ask) +
    T('', { icon: 'database', label: s.title }, '<div class="storage"><div class="copy-line" style="margin-top:6px">' + s.gb.toFixed(1) + '<small>GB · ' + D.esc(s.delta) + '</small></div>' + D.spark(s.series, { w: 200, h: 36 }) + '</div><div style="height:60px"></div>', s.ask) + '</div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
