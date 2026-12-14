// S5 · First Steps. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts `s5`, Dec 14, 7:09 am): s5 = { weekStart, steps: [{ step, cell, trend }] (started, reached, theme), madeAccount: { cell, trend } },
// every number a cell and every trend six cells in order (a week stored empty is "under 5", a gap in the line; a week with no visit rows would be "not counted yet"). Visits in the week, before any account exists.
// `madeAccount` is the same week's joined count read from the account numbers (it is S1's Joined line). The names and words around the cells are the dashboard's own.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var line = function (values) { return values.map(function (n) { return C.of(n); }); };
  globalThis.DASH.fixtures.s5 = {
    period: 'Week of Dec 1 to 7 · counted Dec 10',
    weekStart: 'Dec 1',
    title: 'Where newcomers stop, from the splash to an account',
    steps: [
      { step: 'started', name: 'Started the 100 words', cell: C.of(14), trend: line([9, 10, 12, 11, 13, 14]) },
      { step: 'reached', name: 'Reached 100 words', cell: C.of(11), trend: line([3, 6, 7, 7, 9, 11]) },
      { step: 'theme', name: 'Picked a theme', cell: C.of(9), trend: line([3, 5, 6, 6, 8, 9]) },
    ],
    madeAccount: { name: 'Made an account', cell: C.of(6), trend: line([5, 3, 2, 4, 3, 6]) },
    foot: 'Visits in the week, before any account exists, so nothing here points at a writer.',
    ask: 'Where does the intake lose people?',
    account: { title: 'Made an account', line: 'of 14 who started, the same 6 as This Week', ask: 'Is the 100-word gate too steep?' },
  };
})();
