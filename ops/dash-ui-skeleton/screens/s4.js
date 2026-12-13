window.DASH.screens.s4 = function () {
  const D = window.DASH, fx = D.fixtures.s4, T = D.tile;
  const list = (c, icon, track) => T(c.cls || '', { icon: icon, label: c.title }, '<div class="st">' + D.esc(c.groupLine) + '</div>' + D.tally(c.rows, c.group, track, true), c.ask);
  // Themes this week: the group is named; a count and its hours hide together when the count is hidden
  const maxH = Math.max.apply(null, fx.themes.rows.map((r) => r[2]));
  const themeRows = fx.themes.rows.map((r) => {
    const f = D.floor(r[1], fx.themes.group, true);
    if (f.kind === 'count') return '<tr><td>' + D.esc(r[0]) + '</td><td><b>' + f.text + '</b></td><td><b>' + r[2].toFixed(1) + '</b><small>h</small><i style="width:' + Math.max(8, Math.round((r[2] / maxH) * 66)) + 'px"></i></td></tr>';
    return '<tr><td>' + D.esc(r[0]) + '</td><td>' + D.under(f.text) + '</td><td class="dash">—</td></tr>';
  }).join('');
  const themes = T('weekthemes', { icon: 'eyeoff', label: fx.themes.title }, '<div class="st">' + D.esc(fx.themes.groupLine) + '</div>' +
    '<table class="themes-t"><thead><tr><th>Theme</th><th>Opened by</th><th>Time in it</th></tr></thead><tbody>' + themeRows + '</tbody></table><div class="foot-note">' + D.esc(fx.themes.note) + '</div>', fx.themes.ask);
  const body = '<div class="grid g-s4">' +
    list(Object.assign({ cls: 'doors' }, fx.doors), 'door', 200) + list(Object.assign({ cls: 'wrote' }, fx.wrote), 'file', 120) +
    list(Object.assign({ cls: 'unlocked' }, fx.unlocked), 'target', 120) + list(Object.assign({ cls: 'modes' }, fx.modes), 'list', 120) + themes + '</div>';
  return { html: D.header(fx) + '<div class="body">' + body + '</div>' };
};
