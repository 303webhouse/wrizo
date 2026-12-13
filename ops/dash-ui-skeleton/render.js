// render.js - the owner dashboard's SKELETON: builds each screen's markup from its fixture (fixtures/sN.js). MADE-UP NUMBERS throughout.
// A classic script, so a browser page, the frames job and the check's sandbox all read it the same way; it only builds strings and touches no page, network or storage.
// The strict floor lives here, once (floor / floorLabel): a count of 1 to 4 reads "under 5", a true 0 reads "none", and a count that is big only because the REST of its group is 1 to 4
// reads "<group less 4> or more of <group>" (Fable, Dec 12: never a number about fewer than five writers, and never a label that says the most-used door is unused).
(function (root) {
  var DASH = root.DASH = root.DASH || { fixtures: {} };
  var fx = function () { return DASH.fixtures; };   // read at draw time, so a changed fixture shows

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { var p = String(n).split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

  // TRUST's F2 conditions (Fable, Dec 13, 6:55 am), in this order:
  //   a true 0 -> "none"; the count itself 1 to 4 -> "under 5";
  //   the REST (group less count) 1 to 4: if the group less 4 is 5 or more -> "<group less 4> or more of <group>", else "under 5" (a range that starts under 5 says nothing a writer could use);
  //   anything else -> the number.
  function floor(n, group) {
    if (n === 0) return { kind: 'none', text: 'none' };
    if (n < 5) return { kind: 'under', text: 'under 5' };
    if (group && group - n >= 1 && group - n <= 4) {
      if (group - 4 >= 5) return { kind: 'range', text: (group - 4) + ' or more of ' + group, at: group - 4 };
      return { kind: 'under', text: 'under 5' };
    }
    return { kind: 'exact', text: num(n) };
  }
  function floorLabel(n, group) { return floor(n, group).text; }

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
  function spark(points, o) {
    o = o || {};
    var w = o.w || 320, h = o.h || 70, pad = 5;
    var lo = Math.min.apply(null, points), hi = Math.max.apply(null, points), span = hi - lo || 1;
    var xy = points.map(function (v, i) { return [pad + (i * (w - 2 * pad)) / (points.length - 1), h - pad - ((v - lo) / span) * (h - 2 * pad)]; });
    var last = xy[xy.length - 1];
    return '<svg class="spark' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="trend, made-up numbers">' +
      '<polyline points="' + xy.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>' +
      xy.map(function (p, i) { return i === xy.length - 1 ? '' : '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.8"/>'; }).join('') +
      '<circle class="end" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="3.4"/></svg>';
  }
  function axis(a, b) { return '<div class="axis"><span>' + esc(a) + '</span><span>' + esc(b) + '</span></div>'; }

  // a ranked list of bars, each row floored against its group (S4); the rows that show a range or "under 5" come after the exact ones, in the name's order, so no order leaks a small count
  function barRows(group, rows) {
    var list = rows.map(function (r) { return { name: r[0], n: r[1], f: floor(r[1], group) }; });
    var rank = function (f) { return f.kind === 'range' ? 0 : f.kind === 'exact' ? 1 : f.kind === 'under' ? 2 : 3; };
    list.sort(function (a, b) {
      if (rank(a.f) !== rank(b.f)) return rank(a.f) - rank(b.f);
      if (a.f.kind === 'exact') return b.n - a.n;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
    return '<ul class="bars">' + list.map(function (r) {
      if (r.f.kind === 'none') return '<li><span class="rn">' + esc(r.name) + '</span><span class="track"></span><span class="val none">none</span></li>';
      if (r.f.kind === 'exact') return '<li><span class="rn">' + esc(r.name) + '</span><span class="track"><i class="bar" style="width:' + pct(r.n, group).toFixed(1) + '%"></i></span><span class="val">' + num(r.n) + '</span></li>';
      var width = r.f.kind === 'range' ? pct(r.f.at, group) : 12;
      return '<li><span class="rn">' + esc(r.name) + '</span><span class="track"><i class="bar hatched" style="width:' + width.toFixed(1) + '%"></i></span><span class="val">' + pill(r.f.text) + '</span></li>';
    }).join('') + '</ul>';
  }

  // ---- the rail and the frame ----
  var NAV = [['s1', 'This Week', 'calendar'], ['s2', 'Coming Back', 'undo'], ['s3', 'Writing', 'pencil'], ['s4', 'Doors', 'door'], ['s5', 'First Steps', 'stairs'], ['s6', 'Upkeep', 'shield'], ['s7', 'Support and Access', 'buoy']];
  var HEAD = {
    s1: ['This Week', 'Is Wrizo alive and healthy?'], s2: ['Coming Back', 'Do new writers return?'], s3: ['Writing', 'How often, how long, how soon they start.'], s4: ['Doors', 'What is used, and what never is.'],
    s5: ['First Steps', 'Where do newcomers stop?'], s6: ['Upkeep', 'Is the Tutor’s use in hand, and is Wrizo safe tonight?'], s7: ['Support and Access', 'Who asked for help, and who looked at what.']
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
    var weeks = d.joined.weeks, shown = weeks.map(function (w) { return floor(w[1]).kind === 'exact' ? w[1] : 0; }), top = Math.max.apply(null, shown) || 1;
    var joined = '<div class="big">' + num(d.joined.thisWeek) + '</div><p class="cap">new accounts this week</p><div class="cols">' + weeks.map(function (w) {
      var f = floor(w[1]);
      return '<div class="col"><span class="cv">' + (f.kind === 'exact' ? num(w[1]) : esc(f.text)) + '</span><i class="cb' + (f.kind === 'exact' ? '' : ' hatched') + '" style="height:' + (f.kind === 'exact' ? Math.round((w[1] / top) * 46) : 14) + 'px"></i><span class="cd">' + esc(w[0]) + '</span></div>';
    }).join('') + '</div>';
    var share = Math.round((d.wrote.writers / d.accounts.open) * 100);
    var del = floor(d.deleted.count);
    return '<div class="grid g3">' +
      card({ title: 'Accounts open', icon: 'users', ask: d.accounts.ask, body: '<div class="big">' + num(d.accounts.open) + '</div><p class="cap">at the end of the week</p><p class="note">' + ico('eye-off') + '<span>' + esc(d.accounts.note) + '</span></p>' }) +
      card({ title: 'Joined', icon: 'plus', ask: d.joined.ask, body: joined }) +
      card({ title: 'Asked to be deleted', icon: 'minus', ask: d.deleted.ask, body: '<div class="big quiet">' + esc(del.text) + '</div><p class="cap">' + esc(d.deleted.line) + '</p><p class="plain">' + esc(d.deleted.note) + '</p>' }) +
      card({ title: 'Wrote', icon: 'pencil', ask: d.wrote.ask, body: '<div class="big">' + num(d.wrote.writers) + '</div><p class="cap">writers who wrote this week · ' + share + '% of open accounts</p>' + spark(d.wrote.trend) + axis(d.wrote.from, d.wrote.to) }) +
      card({ title: 'Minutes written', icon: 'clock', ask: d.minutes.ask, body: '<div class="big">' + num(d.minutes.total) + '</div><p class="cap">all writers together</p>' + spark(d.minutes.trend) + axis(d.minutes.from, d.minutes.to) }) +
      card({ title: 'Words written', icon: 'lines', ask: d.words.ask, body: '<div class="big">' + num(d.words.total) + '</div><p class="cap">all writers together</p>' + spark(d.words.trend) + axis(d.words.from, d.words.to) }) +
      '</div>';
  };

  SCREEN.s2 = function (d) {
    var head = '<div class="trow thead"><span>Joined in</span>' + d.windows.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div>';
    var rows = d.cohorts.map(function (c) {
      return '<div class="trow"><span class="cohort"><b>' + esc(c.name) + '</b><small>' + c.joined + ' joined</small></span>' + c.back.map(function (n) {
        if (n === null) return '<span class="cell soon">Too soon to count</span>';
        var f = floor(n, c.joined);
        if (f.kind === 'exact') return '<span class="cell"><span class="cbig">' + num(n) + '<small> of ' + c.joined + '</small></span><span class="meter"><i style="width:' + pct(n, c.joined).toFixed(1) + '%"></i></span></span>';
        if (f.kind === 'range') return '<span class="cell">' + pill(f.text) + '</span>';
        return '<span class="cell">' + pill(f.text) + '<small class="of">of ' + c.joined + '</small></span>';
      }).join('') + '</div>';
    }).join('');
    return '<div class="stack">' +
      card({ cls: 'wide', ask: d.ask, body: '<div class="table">' + head + rows + '</div>' }) +
      '<section class="card notes">' + d.notes.map(function (n) { return '<p class="note">' + ico(n[0]) + '<span>' + esc(n[1]) + '</span></p>'; }).join('') + '</section></div>';
  };

  SCREEN.s3 = function (d) {
    var totals = d.weeks.map(function (w) { return w[1][0] + w[1][1] + w[1][2]; }), top = Math.max.apply(null, totals), area = 196;
    var cols = d.weeks.map(function (w, i) {
      var p = w[1], total = totals[i], height = Math.round((total / top) * area), fold = p[2] < 5, segs;
      if (fold) segs = [['b1', p[0], false], ['b2', p[1] + p[2], true]];
      else segs = [['b1', p[0], false], ['b2', p[1], false], ['b3', p[2], false]];
      return '<div class="wk"><span class="wt">' + total + '</span><div class="stack-bar" style="height:' + height + 'px">' + segs.slice().reverse().map(function (s) {
        return '<span class="seg ' + s[0] + (s[2] ? ' fold' : '') + '" style="flex:' + s[1] + '"><b>' + s[1] + '</b></span>';
      }).join('') + '</div><span class="wd">' + esc(w[0]) + '</span></div>';
    }).join('');
    var legend = '<div class="legend">' + d.bands.map(function (b, i) { return '<span><i class="sw b' + (i + 1) + '"></i>' + esc(b) + '</span>'; }).join('') + '<span class="fold-key"><i class="sw fold"></i>' + esc(d.foldedKey) + '</span></div>';
    function tile(t, icon, green) {
      return card({ title: t.title, icon: icon, ask: t.ask, cls: 'tile', body: '<div class="tile-row"><div><div class="big">' + num(t.value) + ' <small>' + esc(t.unit) + '</small></div><p class="cap">' + esc(t.line) + '</p></div>' + spark(t.trend, { w: 150, h: 40, cls: 'mini' + (green ? ' good' : '') }) + '</div>' });
    }
    return '<div class="grid g-writing">' +
      card({ title: d.title, icon: 'calendar', sub: d.sub, ask: d.ask, cls: 'chart', body: '<div class="chart-area">' + cols + '</div>' + legend }) +
      '<div class="col-tiles">' + tile(d.sitting, 'clock') + tile(d.words, 'lines') + tile(d.first, 'bolt', true) + '</div></div>';
  };

  SCREEN.s4 = function (d) {
    var themeRows = d.themes.rows.slice(), maxH = Math.max.apply(null, themeRows.map(function (r) { return floor(r[1], d.themes.group).kind === 'under' ? 0 : r[2]; })) || 1;
    var table = '<table class="ttable"><thead><tr><th>Theme</th><th>Opened by</th><th>Time in it</th></tr></thead><tbody>' + themeRows.map(function (r) {
      var f = floor(r[1], d.themes.group);
      if (f.kind === 'under' || f.kind === 'none') return '<tr><td>' + esc(r[0]) + '</td><td>' + pill(f.text) + '</td><td class="dash">—</td></tr>';
      var opened = f.kind === 'range' ? pill(f.text) : '<b>' + num(r[1]) + '</b>';
      return '<tr><td>' + esc(r[0]) + '</td><td>' + opened + '</td><td><span class="hrs"><b>' + r[2].toFixed(1) + '</b><small> h</small><i class="hbar" style="width:' + Math.round((r[2] / maxH) * 64) + 'px"></i></span></td></tr>';
    }).join('') + '</tbody></table><p class="cap">' + esc(d.themes.foot) + '</p>';
    return '<div class="grid g-doors">' +
      card({ title: d.doors.title, icon: 'door', sub: d.doors.sub, ask: d.doors.ask, cls: 'tall', body: barRows(d.doors.group, d.doors.rows) }) +
      card({ title: d.surfaces.title, icon: 'doc', sub: d.surfaces.sub, ask: d.surfaces.ask, body: barRows(d.surfaces.group, d.surfaces.rows) }) +
      card({ title: d.unlocked.title, icon: 'target', sub: d.unlocked.sub, ask: d.unlocked.ask, body: barRows(d.unlocked.group, d.unlocked.rows) }) +
      card({ title: d.modes.title, icon: 'list', sub: d.modes.sub, ask: d.modes.ask, body: barRows(d.modes.group, d.modes.rows) }) +
      card({ title: d.themes.title, icon: 'eye-off', sub: d.themes.sub, ask: d.themes.ask, body: table }) +
      '</div>';
  };

  SCREEN.s5 = function (d) {
    var top = Math.max.apply(null, d.steps.map(function (s) { return s[1]; }));
    var steps = '<ol class="funnel">' + d.steps.map(function (s, i) {
      var f = floor(s[1]);
      return '<li><span class="stepno">' + (i + 1) + '</span><span class="stepname">' + esc(s[0]) + '</span><span class="steptrack"><i style="width:' + Math.round((s[1] / top) * 100) + '%;opacity:' + (1 - i * 0.14).toFixed(2) + '"></i></span><b class="stepval">' + (f.kind === 'exact' ? num(s[1]) : esc(f.text)) + '</b></li>';
    }).join('') + '</ol><p class="cap">' + esc(d.foot) + '</p>';
    var started = d.steps[0][1], made = d.steps[d.steps.length - 1][1];
    return '<div class="stack">' +
      card({ title: d.title, icon: 'stairs', ask: d.ask, cls: 'wide', body: steps }) +
      card({ title: d.account.title, icon: 'plus', ask: d.account.ask, cls: 'half', body: '<div class="big">' + num(made) + ' <small>of ' + num(started) + ' ' + esc(d.account.line) + '</small></div>' }) +
      '</div>';
  };

  SCREEN.s6 = function (d) {
    var days = d.asks.days, top = Math.max.apply(null, days), total = days.reduce(function (a, b) { return a + b; }, 0);
    var chart = '<div class="daybars">' + days.map(function (v, i) {
      return '<span class="day"><i style="height:' + Math.round((v / top) * 150) + 'px"></i><em>' + (i % 3 === 0 ? esc(dayLabel(d.asks.first, i)) : '') + '</em></span>';
    }).join('') + '</div>';
    var side = '<div class="asks-side"><div class="big">' + num(total) + ' <small>asks in ' + days.length + ' days</small></div>' +
      '<div class="two"><div><b>' + num(d.asks.stopped) + '</b><span>stopped by a daily limit</span></div></div><p class="cap">' + esc(d.asks.foot) + '</p></div>';
    var c = d.copy, s = d.storage;
    return '<div class="stack">' +
      card({ title: d.asks.title, icon: 'chat', ask: d.asks.ask, cls: 'wide', body: '<div class="asks">' + chart + side + '</div>' }) +
      '<div class="grid g2">' +
        card({ title: c.title, icon: 'copy', ask: c.ask, body: '<div class="big">Seen, ' + esc(c.seen) + ' <small>' + esc(c.time) + '</small></div><p class="cap">Size <b>' + c.sizeMb + ' MB</b> <span class="good-line">' + ico('shield') + (c.scrambled ? 'Name ends as a scrambled copy' : 'Name ends as a plain copy') + '</span></p><p class="cap made">' + esc(c.note) + '</p>' }) +
        card({ title: s.title, icon: 'database', ask: s.ask, body: '<div class="tile-row"><div class="big">' + s.gb + ' <small>GB · +' + s.grew + ' in ' + days.length + ' days</small></div>' + spark(s.trend, { w: 200, h: 36, cls: 'mini' }) + '</div>' }) +
      '</div></div>';
  };
  function dayLabel(first, i) {
    var m = /^([A-Za-z]+) (\d+)$/.exec(first), months = { Nov: 30, Dec: 31 }, name = m[1], day = Number(m[2]) + i;
    while (day > months[name]) { day -= months[name]; name = name === 'Nov' ? 'Dec' : 'Jan'; if (!months[name]) break; }
    return name + ' ' + day;
  }

  SCREEN.s7 = function (d) {
    var a = d.find.account;
    var find = '<div class="field">' + ico('mail') + '<span>' + esc(d.find.placeholder) + '</span></div><p class="cap">' + esc(d.find.hint) + '</p>' +
      '<div class="acct"><p class="who">' + ico('user') + '<code>' + esc(a.shown) + '</code></p><dl>' + a.rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="btns"><span class="btn">' + ico('mail') + esc(d.find.account.reset) + '</span><span class="btn off">' + ico('undo') + esc(d.find.account.recover) + '</span></div><p class="cap">' + esc(a.note) + '</p></div>';
    function list(rows, cells) { return '<ul class="log">' + rows.map(function (r) { return '<li>' + r.map(function (c, i) { return '<span class="c' + i + '">' + esc(c) + '</span>'; }).join('') + (cells || '') + '</li>'; }).join('') + '</ul>'; }
    return '<div class="grid g-support">' +
      card({ title: d.find.title, icon: 'search', ask: d.find.ask, cls: 'tall', body: find }) +
      '<div class="col-tiles">' +
        card({ title: d.copies.title, icon: 'copy', sub: d.copies.sub, ask: d.copies.ask, body: '<ul class="log">' + d.copies.rows.map(function (r) { return '<li><span class="c0">' + esc(r[0]) + '</span><span class="c1">' + esc(r[1]) + '</span><span class="c2">' + esc(r[2]) + '</span><span class="open">' + esc(d.copies.open) + '</span></li>'; }).join('') + '</ul>' }) +
        card({ title: d.staff.title, icon: 'list', sub: d.staff.sub, ask: d.staff.ask, body: list(d.staff.rows) }) +
        card({ title: d.audit.title, icon: 'shield', sub: d.audit.sub, ask: d.audit.ask, body: list(d.audit.rows) }) +
      '</div></div>';
  };

  // ---- the whole screen: the rail, the header, the made-up ribbon ----
  function view(id, theme) {
    if (!SCREEN[id]) id = 's1';
    var d = fx()[id];
    if (id === 's0') return '<div class="app bare" data-screen="s0">' + SCREEN.s0(d) + ribbon(id) + '</div>';
    return '<div class="app" data-screen="' + id + '">' + rail(id, theme === 'dark' ? 'dark' : 'light') + '<div class="main">' + header(id) + '<main class="content">' + SCREEN[id](d) + '</main></div>' + ribbon(id) + '</div>';
  }

  DASH.render = { view: view, floor: floor, floorLabel: floorLabel, esc: esc, screens: ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7'] };
})(globalThis);
