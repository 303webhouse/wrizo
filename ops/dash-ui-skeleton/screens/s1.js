window.DASH.screens.s1 = function () {
  const D = window.DASH, fx = D.fixtures.s1, I = D.icon, T = D.tile;
  // the ordinary floor: a number of 1 to 4 is hidden
  const hide = (n) => n > 0 && n < 5;
  const maxJ = Math.max.apply(null, fx.joined.weeks.map((w) => w.n));
  const joinedBars = '<div class="joined-bars">' + fx.joined.weeks.map((w) => hide(w.n)
    ? '<div class="col"><span class="u">under 5</span><div class="hatch"></div><span class="lab">' + w.label + '</span></div>'
    : '<div class="col"><b>' + w.n + '</b><div class="bar" style="height:' + Math.round((w.n / maxJ) * 56) + 'px"></div><span class="lab">' + w.label + '</span></div>').join('') + '</div>';
  const trend = (m) => '<div class="spark-wrap">' + D.spark(m.series, { w: 320, h: 56 }) + '<div class="axis"><span>' + m.from + '</span><span>' + m.to + '</span></div></div>';
  const body = '<div class="grid g-s1">' +
    T('', { icon: 'users', label: 'Accounts open' }, '<div class="big">' + D.fmt(fx.accountsOpen.n) + '</div><div class="cap">' + D.esc(fx.accountsOpen.caption) + '</div><div class="explain" style="margin-top:34px">' + I('eyeoff') + '<span>' + D.esc(fx.accountsOpen.why) + '</span></div>', fx.accountsOpen.ask) +
    T('', { icon: 'plus', label: 'Joined' }, '<div class="big">' + fx.joined.n + '</div><div class="cap">' + D.esc(fx.joined.caption) + '</div>' + joinedBars, fx.joined.ask) +
    T('', { icon: 'minus', label: 'Asked to be deleted' }, '<div class="big hold">' + (hide(fx.deleted.n) ? 'under 5' : fx.deleted.n) + '</div><div class="cap">' + D.esc(fx.deleted.caption) + '</div><div class="cap" style="margin-top:32px">' + D.esc(fx.deleted.why) + '</div>', fx.deleted.ask) +
    T('', { icon: 'pencil', label: 'Wrote' }, '<div class="big">' + fx.wrote.n + '</div><div class="cap">' + D.esc(fx.wrote.caption) + '</div>' + trend(fx.wrote), fx.wrote.ask) +
    T('', { icon: 'clock', label: 'Minutes written' }, '<div class="big">' + D.fmt(fx.minutes.n) + '</div><div class="cap">' + D.esc(fx.minutes.caption) + '</div>' + trend(fx.minutes), fx.minutes.ask) +
    T('', { icon: 'lines', label: 'Words written' }, '<div class="big">' + D.fmt(fx.words.n) + '</div><div class="cap">' + D.esc(fx.words.caption) + '</div>' + trend(fx.words), fx.words.ask) +
    '</div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
