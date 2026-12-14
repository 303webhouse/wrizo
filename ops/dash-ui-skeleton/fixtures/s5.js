// S5 · First Steps. MADE-UP numbers: visits in the week, before any account exists, each step a cell (the ordinary floor of 5 applies). Not read yet (TRUST plans S5 to S7 on their own).
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  globalThis.DASH.fixtures.s5 = {
    period: 'Week of Dec 1 to 7 · counted Dec 10',
    title: 'Where newcomers stop, from the splash to an account',
    steps: [['Started the 100 words', 14], ['Reached 100 words', 11], ['Picked a theme', 9], ['Made an account', 6]].map(function (s) { return { name: s[0], cell: C.of(s[1]) }; }),
    foot: 'Visits in the week, before any account exists, so nothing here points at a writer.',
    ask: 'Where does the intake lose people?',
    account: { title: 'Made an account', cell: C.of(6), line: 'of 14 who started, the same 6 as This Week', ask: 'Is the 100-word gate too steep?' },
  };
})();
