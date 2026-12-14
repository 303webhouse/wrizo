// S1 · This Week. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts, s1): every count is a cell; a line over the weeks is six cells in order.
// The weekly joins that are 1 to 4 are "under 5" cells: the job stored no number for them.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var line = function (values) { return values.map(function (n) { return C.exact(n); }); };
  globalThis.DASH.fixtures.s1 = {
    period: 'Week of Dec 1 to 7 · counted Dec 10',
    accounts: { open: C.exact(32), note: 'This week only. A line over the weeks would let one week minus the next give away a small week’s joins.', ask: 'Is it growing?' },
    joined: {
      weeks: [['Oct 27', 5], ['Nov 3', 3], ['Nov 10', 2], ['Nov 17', 4], ['Nov 24', 3], ['Dec 1', 6]].map(function (w) { return { start: w[0], cell: C.of(w[1]) }; }),
      thisWeek: C.of(6), ask: 'Are invites turning into writers?',
    },
    deleted: { count: C.of(3), line: 'still open for 14 days, so still counted above', note: 'Fewer than five writers: the exact number stays hidden, so no one invited by name can be picked out.', ask: 'Is anyone leaving?' },
    wrote: { writers: C.exact(22), trend: line([10, 12, 18, 19, 21, 22]), from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it alive?' },
    minutes: { total: C.exact(1940), trend: line([1200, 1300, 1450, 1500, 1620, 1940]), from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it used for real work?' },
    words: { total: C.exact(61300), trend: line([38000, 41000, 46000, 49000, 53000, 61300]), from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it used for real work?' },
  };
})();
