// S4 · Doors, under the strict floor. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts, s4): each row is { word, name, cell }, the names the dashboard's own (TRUST's list, Dec 14, 12:24 am; the same in every theme).
// Doors: the 14 shipped words and the five new doors (Search, Sources, Feedback, Ink Studio, Split Screen); Modes: the five; "The Plan" is Boards; there is no Export and no Edit. Each row's true count is written as `C.of(count, group)`.
// (Until the turn-on the reader gives the five new doors and the five modes as "soon" cells; the skeleton draws them as the turn-on will.) Themes unlocked and Themes this week are not read yet (TRUST's theme measures): made-up cells too.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var rows = function (g, list) { return list.map(function (r) { return { word: r[0], name: r[1], cell: C.of(r[2], g) }; }); };
  globalThis.DASH.fixtures.s4 = {
    period: 'Week of Dec 1 to 7 · counted Dec 10',
    doors: { title: 'Doors opened this week', sub: 'Of the 18 writers in the Alpha record (said yes to it)', ask: 'What to polish, and what to cut?',
      rows: rows(18, [['rail:reorg-docs', 'Pages', 17], ['rail:reorg-projects', 'Projects', 15], ['rail:plan', 'Boards', 11], ['rail:journal', 'Journal', 8], ['new:blank', 'Blank', 9], ['new:story', 'Story', 6],
        ['new:script', 'Script', 3], ['new:paper', 'Paper', 4], ['new:work', 'Work', 0], ['new:guide', 'Guide', 7], ['rail:reorg-unfiled', 'Shelf', 4], ['rail:trash', 'Trash', 5], ['rail:theme', 'Themes', 12],
        ['rail:settings', 'Settings', 10], ['top:search', 'Search', 7], ['back:sources', 'Sources', 5], ['back:feedback', 'Feedback', 3], ['ink:studio', 'Ink Studio', 0], ['split:open', 'Split Screen', 0]]) },
    surfaces: { title: 'Where they wrote this week', sub: 'Of the 22 writers who wrote', ask: 'Which surface needs the work?',
      rows: rows(22, [['page', 'Page', 20], ['journal', 'Journal', 8], ['sprint', 'Sprint', 6], ['script', 'Script', 3]]) },
    unlocked: { title: 'Themes unlocked', sub: 'Of 32 open accounts, from each one’s word count', ask: 'Are the unlock thresholds right?',
      rows: rows(32, [['arbor', 'Arbor', 32], ['machina', 'Machina', 19], ['flux', 'Flux', 12], ['nomad', 'Nomad', 8], ['fugue', 'Fugue', 2]]) },
    modes: { title: 'Modes used this week', sub: 'Of the 18 writers in the Alpha record', ask: 'Is Revise used at all?',
      rows: rows(18, [['mode:draft', 'Draft', 16], ['mode:freewrite', 'Free Write', 9], ['mode:revise', 'Revise', 6], ['mode:workshop', 'Workshop', 3], ['mode:publish', 'Publish', 4]]) },
    themes: { title: 'Themes this week', sub: 'Of the 22 who wrote', ask: 'Which theme to polish next?', foot: 'Writers who opened each; hours, all writers together.',
      rows: [['Arbor', 14, 14.2], ['Machina', 9, 9.5], ['Flux', 7, 5.1], ['Nomad', 5, 3], ['Fugue', 3, null]].map(function (r) {
        return { name: r[0], writers: C.of(r[1], 22), hours: r[2] === null ? C.under5() : C.exact(r[2]) };
      }) },
  };
})();
