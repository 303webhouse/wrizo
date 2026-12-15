// render.js - the owner dashboard's SKELETON: builds each screen's markup from its fixture (fixtures/sN.js). MADE-UP NUMBERS throughout.
// A classic script, so a browser page, the frames job and the check's sandbox all read it the same way; it only builds strings and touches no page, network or storage.
// EVERY COUNT IS A CELL { kind, value, of, text } (TRUST's reader, Dec 14): exact | none | under5 | atleast | soon. The screen DRAWS a cell's own words and works out nothing: no floor, no share, no total, no date sum.
// What it still does is formatting (digit grouping), ranking rows (exact ones by size, the hidden ones after them by name, so no order gives a small count away) and drawing (bar lengths and heights).
(function (root) {
  var DASH = root.DASH = root.DASH || { fixtures: {} };
  var fx = function () { return DASH.fixtures; };   // read at draw time, so a changed fixture shows

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { var p = String(n).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

  // ---- cells ----
  function isExact(c) { return c.kind === 'exact' && typeof c.value === 'number'; }
  function shown(c) { return isExact(c) ? num(c.value) : esc(c.text); }   // a number is grouped; every other kind is its own words
  function rank(c) { return c.kind === 'atleast' ? 0 : c.kind === 'exact' ? 1 : c.kind === 'under5' ? 2 : c.kind === 'none' ? 3 : 4; }

  // ---- icons (24 x 24, drawn with the text colour) ----
  var ICONS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    door: '<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M4 21h16M14 12v1"/>',
    stairs: '<path d="M4 20h5v-5h5v-5h6"/><path d="M4 20V4"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    buoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.7 3 5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lines: '<path d="M4 6h16M4 11h16M4 16h10"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
    'eye-off': '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6a14 14 0 0 1-3 3.8M6.4 7.7A14 14 0 0 0 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.4 4-.9"/><path d="M9.9 10a3 3 0 0 0 4.1 4.1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
    key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17 12v3M20 12v2"/>',
    logout: '<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4"/><path d="M15 8l4 4-4 4M19 12H9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'
  };
  function ico(name, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  // ---- parts ----
  function card(o) {
    return '<section class="card' + (o.cls ? ' ' + o.cls : '') + '">' +
      (o.title ? '<header class="card-h">' + (o.icon ? ico(o.icon) : '') + '<h2>' + esc(o.title) + '</h2></header>' : '') +
      (o.sub ? '<p class="card-sub">' + esc(o.sub) + '</p>' : '') +
      '<div class="card-b">' + o.body + '</div>' +
      (o.ask ? '<footer class="ask">' + ico('target') + '<span>' + esc(o.ask) + '</span></footer>' : '') +
      '</section>';
  }
  function pill(text) { return '<span class="pill">' + esc(text) + '</span>'; }
  // a line over cells: an exact cell is a point; a hidden or not-yet cell is a GAP (the line breaks there, and no number is invented)
  function spark(cells, o) {
    o = o || {};
    var w = o.w || 320, h = o.h || 70, pad = 5;
    var vals = cells.map(function (c) { return isExact(c) ? c.value : null; });
    var known = vals.filter(function (v) { return v !== null; });
    if (known.length === 0) return '<svg class="spark' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="trend, made-up numbers"></svg>';
    var lo = Math.min.apply(null, known), hi = Math.max.apply(null, known), span = hi - lo || 1, n = Math.max(cells.length - 1, 1);
    var xy = vals.map(function (v, i) { return v === null ? null : [pad + (i * (w - 2 * pad)) / n, h - pad - ((v - lo) / span) * (h - 2 * pad)]; });
    var runs = [], cur = [];
    xy.forEach(function (p) { if (p) cur.push(p); else { if (cur.length) runs.push(cur); cur = []; } });
    if (cur.length) runs.push(cur);
    var last = null; for (var i = xy.length - 1; i >= 0; i--) { if (xy[i]) { last = xy[i]; break; } }
    return '<svg class="spark' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="trend, made-up numbers">' +
      runs.filter(function (r) { return r.length > 1; }).map(function (r) { return '<polyline points="' + r.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>'; }).join('') +
      xy.map(function (p) { return !p || p === last ? '' : '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.8"/>'; }).join('') +
      (last ? '<circle class="end" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="3.4"/>' : '') + '</svg>';
  }
  function axis(a, b) { return '<div class="axis"><span>' + esc(a) + '</span><span>' + esc(b) + '</span></div>'; }

  // a ranked list of bars, one row per { name, cell } (S4): the cell's own words, a bar for what has a number, a hatched bar for what is hidden
  function barRows(rows) {
    var list = rows.slice().sort(function (a, b) {
      if (rank(a.cell) !== rank(b.cell)) return rank(a.cell) - rank(b.cell);
      if (a.cell.kind === 'exact') return b.cell.value - a.cell.value;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
    return '<ul class="bars">' + list.map(function (r) {
      var c = r.cell, name = '<span class="rn">' + esc(r.name) + '</span>';
      if (c.kind === 'none') return '<li>' + name + '<span class="track"></span><span class="val none">' + esc(c.text) + '</span></li>';
      if (c.kind === 'soon') return '<li>' + name + '<span class="track"></span><span class="val soon">' + esc(c.text) + '</span></li>';
      if (c.kind === 'exact') return '<li>' + name + '<span class="track"><i class="bar" style="width:' + pct(c.value, c.of || c.value).toFixed(1) + '%"></i></span><span class="val">' + shown(c) + '</span></li>';
      var width = c.kind === 'atleast' ? pct(c.value, c.of) : 12;
      return '<li>' + name + '<span class="track"><i class="bar hatched" style="width:' + width.toFixed(1) + '%"></i></span><span class="val">' + pill(c.text) + '</span></li>';
    }).join('') + '</ul>';
  }

  // ---- the rail and the frame ----
  var NAV = [['s1', 'This Week', 'calendar'], ['s2', 'Coming Back', 'undo'], ['s3', 'Writing', 'pencil'], ['s4', 'Doors', 'door'], ['s5', 'First Steps', 'stairs'], ['s6', 'Upkeep', 'shield'], ['s7', 'Support and Access', 'buoy']];
  var HEAD = {
    s1: ['This Week', 'Is Wrizo alive and healthy?'], s2: ['Coming Back', 'Do new writers return?'], s3: ['Writing', 'How often, how long, how soon they start.'], s4: ['Doors', 'What is used, and what never is.'],
    s5: ['First Steps', 'Where do newcomers stop?'], s6: ['Upkeep', 'Is the Tutor’s use in hand, and is Wrizo safe tonight?'], s7: ['Support and Access', 'Is an account active, and who opened the dashboard?']
  };
  function rail(id, theme) {
    var dark = theme === 'dark';
    return '<nav class="rail" aria-label="Dashboard">' +
      '<div class="brand"><span class="logo">W</span><span class="brand-name">Wrizo · Owner</span></div>' +
      '<div class="nav">' + NAV.map(function (n, i) {
        var open = n[0] === id;
        return '<a class="nav-item' + (open ? ' is-open' : '') + '" href="#/' + n[0] + '"' + (open ? ' aria-current="page"' : '') + '><span class="num">' + (i + 1) + '</span>' + ico(n[2]) + '<span class="nav-name">' + esc(n[1]) + '</span></a>';
      }).join('') + '</div>' +
      '<div class="rail-foot">' +
        '<p class="promise good">' + ico('shield') + '<span>Counts only. No names, no words.</span></p>' +
        '<p class="promise">' + ico('eye-off') + '<span>No downloads</span></p>' +
        '<div class="theme-row"><button type="button" class="switch" role="switch" aria-checked="' + (dark ? 'true' : 'false') + '" data-theme-switch>' +
          '<span class="sw-label">' + ico(dark ? 'moon' : 'sun') + '<span>' + (dark ? 'Dark' : 'Light') + '</span></span><span class="knob" aria-hidden="true"></span></button>' +
          '<p class="theme-note">Follows your device until you switch</p></div>' +
      '</div></nav>';
  }
  function header(id) {
    var h = HEAD[id], period = (fx()[id] || {}).period;
    return '<header class="top"><div class="top-l"><h1>' + esc(h[0]) + '</h1><p>' + esc(h[1]) + '</p></div><div class="top-r">' +
      (period ? '<span class="chip ' + (id === 's1' || id === 's4' || id === 's5' ? 'chip-on' : '') + '">' + ico(id === 's6' ? 'clock' : 'calendar') + '<span>' + esc(period) + '</span></span>' : '') +
      '<span class="chip">' + ico('key') + '<span>Nick · passkey</span></span><span class="signout" title="Sign out (drawn only)">' + ico('logout') + '</span></div></header>';
  }
  function ribbon(id) { return '<div class="ribbon">SKELETON · OWNER DASHBOARD · ' + id.toUpperCase() + ' · MADE-UP NUMBERS</div>'; }

  // ---- the screens ----
  var SCREEN = {};

  SCREEN.s0 = function (d) {
    return '<main class="signin"><div class="signin-card">' +
      '<div class="brand"><span class="logo">W</span><span class="brand-name">' + esc(d.title) + '</span></div>' +
      '<p class="signin-line">' + esc(d.line) + '</p>' +
      '<a class="btn-dark" href="#/s1">' + ico('key') + '<span>' + esc(d.passkey) + '</span></a>' +
      '<a class="link" href="#/s1">' + esc(d.fallback) + '</a><hr/>' +
      d.notes.map(function (n) { return '<p class="signin-note">' + ico(n[0]) + '<span>' + esc(n[1]) + '</span></p>'; }).join('') +
      '</div></main>';
  };

  SCREEN.s1 = function (d) {
    var weeks = d.joined.weeks, top = Math.max.apply(null, weeks.map(function (w) { return isExact(w.cell) ? w.cell.value : 0; })) || 1;
    var joined = '<div class="big">' + shown(d.joined.thisWeek) + '</div><p class="cap">new accounts this week</p><div class="cols">' + weeks.map(function (w) {
      var ex = isExact(w.cell);
      return '<div class="col"><span class="cv">' + shown(w.cell) + '</span><i class="cb' + (ex ? '' : ' hatched') + '" style="height:' + (ex ? Math.round((w.cell.value / top) * 46) : 14) + 'px"></i><span class="cd">' + esc(w.start) + '</span></div>';
    }).join('') + '</div>';
    return '<div class="grid g3">' +
      card({ title: 'Accounts open', icon: 'users', ask: d.accounts.ask, body: '<div class="big">' + shown(d.accounts.open) + '</div><p class="cap">at the end of the week</p><p class="note">' + ico('eye-off') + '<span>' + esc(d.accounts.note) + '</span></p>' }) +
      card({ title: 'Joined', icon: 'plus', ask: d.joined.ask, body: joined }) +
      card({ title: 'Asked to be deleted', icon: 'minus', ask: d.deleted.ask, body: '<div class="big' + (isExact(d.deleted.count) ? '' : ' quiet') + '">' + shown(d.deleted.count) + '</div><p class="cap">' + esc(d.deleted.line) + '</p><p class="plain">' + esc(d.deleted.note) + '</p>' }) +
      card({ title: 'Wrote', icon: 'pencil', ask: d.wrote.ask, body: '<div class="big">' + shown(d.wrote.writers) + '</div><p class="cap">writers who wrote this week</p>' + spark(d.wrote.trend) + axis(d.wrote.from, d.wrote.to) }) +
      card({ title: 'Minutes written', icon: 'clock', ask: d.minutes.ask, body: '<div class="big">' + shown(d.minutes.total) + '</div><p class="cap">all writers together</p>' + spark(d.minutes.trend) + axis(d.minutes.from, d.minutes.to) }) +
      card({ title: 'Words written', icon: 'lines', ask: d.words.ask, body: '<div class="big">' + shown(d.words.total) + '</div><p class="cap">all writers together</p>' + spark(d.words.trend) + axis(d.words.from, d.words.to) }) +
      '</div>';
  };

  SCREEN.s2 = function (d) {
    var head = '<div class="trow thead"><span>Joined in</span>' + d.windows.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>';
    var rows = d.cohorts.map(function (c) {
      var of = isExact(c.joined) ? c.joined.value : null;
      return '<div class="trow"><span class="cohort"><b>' + esc(c.name) + '</b><small>' + shown(c.joined) + ' joined</small></span>' + c.back.map(function (b) {
        if (b.kind === 'soon') return '<span class="cell soon">' + esc(b.text) + '</span>';
        if (b.kind === 'exact') return '<span class="cell"><span class="cbig">' + shown(b) + (of === null ? '' : '<small> of ' + num(of) + '</small>') + '</span>' + (of === null ? '' : '<span class="meter"><i style="width:' + pct(b.value, of).toFixed(1) + '%"></i></span>') + '</span>';
        if (b.kind === 'under5' && of !== null) return '<span class="cell">' + pill(b.text) + '<small class="of">of ' + num(of) + '</small></span>';
        return '<span class="cell">' + pill(b.text) + '</span>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="stack">' +
      card({ cls: 'wide', ask: d.ask, body: '<div class="table">' + head + rows + '</div>' }) +
      '<section class="card notes">' + d.notes.map(function (n) { return '<p class="note">' + ico(n[0]) + '<span>' + esc(n[1]) + '</span></p>'; }).join('') + '</section></div>';
  };

  // S3: each week is a shape; the bands are cells. A band that merged two parts (the job's doing, never half hidden) is hatched and keeps its own words.
  SCREEN.s3 = function (d) {
    var top = Math.max.apply(null, d.weeks.map(function (w) { return isExact(w.wrote) ? w.wrote.value : 0; })) || 1, area = 196;
    var cols = d.weeks.map(function (w) {
      if (w.shape === 'soon') return '<div class="wk"><span class="wt soon">' + esc(w.wrote.text) + '</span><div class="stack-bar" style="height:0"></div><span class="wd">' + esc(w.start) + '</span></div>';
      var height = isExact(w.wrote) ? Math.round((w.wrote.value / top) * area) : 60, segs;
      var merged = w.shape === 'two-plus' ? 1 : w.shape === 'one-to-three' ? 0 : -1;
      if (w.shape === 'hidden' || w.bands.length === 0) segs = '<span class="seg fold" style="flex:1"></span>';
      else segs = w.bands.map(function (b, i) {
        var cls = merged === i ? 'fold' : 'b' + (w.shape === 'one-to-three' ? 3 : i + 1);
        return '<span class="seg ' + cls + '" style="flex:' + (isExact(b.cell) ? b.cell.value : 1) + '"><b>' + shown(b.cell) + '</b></span>';
      }).reverse().join('');
      return '<div class="wk"><span class="wt">' + shown(w.wrote) + '</span><div class="stack-bar" style="height:' + height + 'px">' + segs + '</div><span class="wd">' + esc(w.start) + '</span></div>';
    }).join('');
    var legend = '<div class="legend">' + d.bands.map(function (b, i) { return '<span><i class="sw b' + (i + 1) + '"></i>' + esc(b) + '</span>'; }).join('') + '<span class="fold-key"><i class="sw fold"></i>' + esc(d.foldedKey) + '</span></div>';
    function tile(t, icon, green) {
      return card({ title: t.title, icon: icon, ask: t.ask, cls: 'tile', body: '<div class="tile-row"><div><div class="big">' + shown(t.value) + ' <small>' + esc(t.unit) + '</small></div><p class="cap">' + esc(t.line) + '</p></div>' + spark(t.trend, { w: 150, h: 40, cls: 'mini' + (green ? ' good' : '') }) + '</div>' });
    }
    return '<div class="grid g-writing">' +
      card({ title: d.title, icon: 'calendar', sub: d.sub, ask: d.ask, cls: 'chart', body: '<div class="chart-area">' + cols + '</div>' + legend }) +
      '<div class="col-tiles">' + tile(d.sitting, 'clock') + tile(d.words, 'lines') + tile(d.first, 'bolt', true) + '</div></div>';
  };

  SCREEN.s4 = function (d) {
    var themeRows = d.themes.rows, maxH = Math.max.apply(null, themeRows.map(function (r) { return isExact(r.hours) ? r.hours.value : 0; })) || 1;
    var table = '<table class="ttable"><thead><tr><th>Theme</th><th>Opened by</th><th>Time in it</th></tr></thead><tbody>' + themeRows.map(function (r) {
      var opened = isExact(r.writers) ? '<b>' + shown(r.writers) + '</b>' : pill(r.writers.text);
      var hours = isExact(r.hours) ? '<span class="hrs"><b>' + r.hours.value.toFixed(1) + '</b><small> h</small><i class="hbar" style="width:' + Math.round((r.hours.value / maxH) * 64) + 'px"></i></span>' : '<span class="dash">—</span>';
      return '<tr><td>' + esc(r.name) + '</td><td>' + opened + '</td><td>' + hours + '</td></tr>';
    }).join('') + '</tbody></table><p class="cap">' + esc(d.themes.foot) + '</p>';
    return '<div class="grid g-doors">' +
      card({ title: d.doors.title, icon: 'door', sub: d.doors.sub, ask: d.doors.ask, cls: 'tall', body: barRows(d.doors.rows) }) +
      card({ title: d.surfaces.title, icon: 'doc', sub: d.surfaces.sub, ask: d.surfaces.ask, body: barRows(d.surfaces.rows) }) +
      card({ title: d.unlocked.title, icon: 'target', sub: d.unlocked.sub, ask: d.unlocked.ask, body: barRows(d.unlocked.rows) }) +
      card({ title: d.modes.title, icon: 'list', sub: d.modes.sub, ask: d.modes.ask, body: barRows(d.modes.rows) }) +
      card({ title: d.themes.title, icon: 'eye-off', sub: d.themes.sub, ask: d.themes.ask, body: table }) +
      '</div>';
  };

  SCREEN.s5 = function (d) {
    // the three steps, then "Made an account" (madeAccount): four rows, each with its cell and its six-week line
    var rows = d.steps.concat([d.madeAccount]);
    var first = d.steps[0].cell, top = isExact(first) ? first.value : 1;
    var steps = '<ol class="funnel">' + rows.map(function (s, i) {
      var c = s.cell, width = c.value === null ? 12 : Math.round((c.value / top) * 100);
      return '<li><span class="stepno">' + (i + 1) + '</span><span class="stepname">' + esc(s.name) + '</span><span class="steptrack"><i style="width:' + width + '%;opacity:' + (1 - i * 0.14).toFixed(2) + '"></i></span>' + spark(s.trend, { w: 110, h: 30, cls: 'mini' }) + '<b class="stepval">' + shown(c) + '</b></li>';
    }).join('') + '</ol><p class="cap">' + esc(d.foot) + '</p>';
    return '<div class="stack">' +
      card({ title: d.title, icon: 'stairs', ask: d.ask, cls: 'wide', body: steps }) +
      card({ title: d.account.title, icon: 'plus', ask: d.account.ask, cls: 'half', body: '<div class="big">' + shown(d.madeAccount.cell) + ' <small>' + esc(d.account.line) + '</small></div>' }) +
      '</div>';
  };

  // bytes are drawn in the unit a person reads (formatting only); a cell that is not a number says its own words
  function bytesShown(c) {
    if (!isExact(c)) return esc(c.text);
    var n = c.value;
    return n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n >= 1e6 ? Math.round(n / 1e6) + ' MB' : Math.round(n / 1e3) + ' KB';
  }

  // S6 (TRUST's reader): the day's two numbers with seven-day lines; storage as files and database; the copy tile from readCopies
  SCREEN.s6 = function (d) {
    var a = d.asks, s = d.storage, top = Math.max.apply(null, a.asked.trend.map(function (c) { return isExact(c) ? c.value : 0; })) || 1;
    var chart = '<div class="daybars">' + a.asked.trend.map(function (c, i) {
      var ex = isExact(c);
      return '<span class="day"><b class="dv">' + shown(c) + '</b><i class="' + (ex ? '' : 'hatched') + '" style="height:' + (ex ? Math.round((c.value / top) * 130) : 14) + 'px"></i><em>' + esc(a.labels[i]) + '</em></span>';
    }).join('') + '</div>';
    var side = '<div class="asks-side"><div class="big">' + shown(a.asked.cell) + ' <small>' + esc(a.line) + '</small></div>' +
      '<div class="two"><div><b>' + shown(a.stopped.cell) + '</b><span>' + esc(a.stoppedLine) + '</span></div>' + spark(a.stopped.trend, { w: 120, h: 34, cls: 'mini' }) + '</div><p class="cap">' + esc(a.foot) + '</p></div>';
    var c = d.copy, v = d.copyView;
    var copy = c ? '<div class="big">' + esc(c.text) + '</div><p class="cap">Size <b>' + bytesShown({ kind: 'exact', value: c.bytes }) + '</b></p><p class="cap made">' + esc(v.note) + '</p>'
      : '<div class="big quiet">' + esc(v.empty) + '</div>';
    var storage = '<div class="tile-row"><div><div class="big">' + bytesShown(s.db.cell) + '</div><p class="cap">' + esc(s.dbLine) + '</p></div>' + spark(s.db.trend, { w: 180, h: 36, cls: 'mini' }) + '</div>' +
      '<div class="tile-row sub"><div><div class="big sm">' + bytesShown(s.files.cell) + '</div><p class="cap">' + esc(s.filesLine) + '</p></div>' + spark(s.files.trend, { w: 180, h: 30, cls: 'mini' }) + '</div>';
    return '<div class="stack">' +
      card({ title: a.title, icon: 'chat', ask: a.ask, cls: 'wide', body: '<div class="asks">' + chart + side + '</div>' }) +
      '<div class="grid g2">' +
        card({ title: v.title, icon: 'copy', ask: v.ask, body: copy }) +
        card({ title: s.title, icon: 'database', ask: s.ask, body: storage }) +
      '</div></div>';
  };

  // S7: the account lookup's five facts and TRUST's record of who opened the dashboard (readOpened). Read-only: nothing here acts, and only the five named facts are drawn, whatever else an answer carries.
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dayShown(day) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(day);
    return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : esc(day);
  }
  function stampShown(at) {
    var m = /^\d{4}-(\d\d)-(\d\d)T(\d\d:\d\d)/.exec(at);
    return m ? MONTHS[+m[1] - 1] + ' ' + (+m[2]) + ' · ' + m[3] + ' UTC' : esc(at);
  }
  var OPENED_NAMES = { sign_in: 'Sign-in', this_week: 'This Week', coming_back: 'Coming Back', writing: 'Writing', doors: 'Doors', first_steps: 'First Steps', upkeep: 'Upkeep', support: 'Support and Access' };
  var STATE_NAMES = { open: 'Open', deleted: 'Deleted', 'waiting to be purged': 'Waiting to be deleted' };
  SCREEN.s7 = function (d) {
    var a = d.answer, facts;
    if (a.kind !== 'found') facts = '<p class="cap">' + esc(d.find.none) + '</p>';
    else facts = '<dl>' + [
      ['Account', esc(STATE_NAMES[a.state] || a.state)],
      ['Made', dayShown(a.madeOn)],
      ['Last signed in', a.lastSignedInOn ? dayShown(a.lastSignedInOn) : 'No sign-in day kept yet'],
      ['Alpha', esc(a.alpha)],
      ['Totals', a.leftOut ? 'Left out of the totals' : 'Counted in the totals']
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
    var find = '<div class="field">' + ico('search') + '<span>' + esc(d.find.field) + '</span></div>' +
      '<div class="acct">' + facts + '<p class="cap">' + esc(d.find.note) + '</p></div>';
    var record = d.opened.length === 0 ? '<p class="cap">' + esc(d.record.none) + '</p>' : '<ul class="log">' + d.opened.map(function (r) {
      return '<li><span class="c0">' + stampShown(r.at) + '</span><span class="c1">' + esc(r.who) + '</span><span class="c2">' + esc(OPENED_NAMES[r.screen] || r.screen) + '</span></li>';
    }).join('') + '</ul>';
    return '<div class="grid g2">' +
      card({ title: d.find.title, icon: 'search', sub: d.find.sub, ask: d.find.ask, body: find }) +
      card({ title: d.record.title, icon: 'shield', sub: d.record.sub, ask: d.record.ask, body: record }) +
      '</div>';
  };

  // ---- the whole screen: the rail, the header, the made-up ribbon ----
  function view(id, theme) {
    if (!SCREEN[id]) id = 's1';
    var d = fx()[id];
    if (id === 's0') return '<div class="app bare" data-screen="s0">' + SCREEN.s0(d) + ribbon(id) + '</div>';
    return '<div class="app" data-screen="' + id + '">' + rail(id, theme === 'dark' ? 'dark' : 'light') + '<div class="main">' + header(id) + '<main class="content">' + SCREEN[id](d) + '</main></div>' + ribbon(id) + '</div>';
  }

  DASH.render = { view: view, esc: esc, screens: ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'] };
})(globalThis);
