// S6 · Upkeep. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts `s6` and `storage`, dashCopies.ts `readCopies`; Dec 14, 1:40 pm):
//   s6 = { day, asks: { asked: { cell, trend }, stopped: { cell, trend } } }  the newest day's two numbers, each a cell with a SEVEN-day trend (totals of calls for the whole app, no account on either; under 5 is stored empty and reads "under 5")
//   storage = { day, files: { cell, trend }, db: { cell, trend } }  bytes: the files writers keep (empty under five holders, "under 5") and the database
//   copy = { madeOn, bytes, seen, seenOn, text }  the newest copy a person wrote down: "Seen <date>" only when a person has looked, else "Made <date>, not yet seen"; no copy written down is null
// No cap (nothing we may read knows the plan's limit). Made up, "Seen" included: NO copy has been seen yet. The labels, titles and asks are the screen's own words.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var line = function (values) { return values.map(function (n) { return C.of(n); }); };
  var bytes = function (values) { return values.map(function (n) { return C.exact(n); }); };
  globalThis.DASH.fixtures.s6 = {
    period: 'Daily · to Dec 12',
    day: 'Dec 12',
    asks: {
      title: 'Tutor asks, a day',
      labels: ['Dec 6', 'Dec 7', 'Dec 8', 'Dec 9', 'Dec 10', 'Dec 11', 'Dec 12'],
      asked: { cell: C.of(23), trend: line([37, 39, 43, 27, 34, 30, 23]) },
      stopped: { cell: C.of(9), trend: line([2, 3, 6, 5, 4, 7, 9]) },
      line: 'asks on Dec 12', stoppedLine: 'stopped by a daily limit',
      foot: 'Counts of asks only. Never the talk, never who asked.', ask: 'How much is the Tutor used, and what will it cost?',
    },
    storage: {
      title: 'Storage used', day: 'Dec 12',
      db: { cell: C.exact(1800000000), trend: bytes([1740000000, 1750000000, 1760000000, 1770000000, 1780000000, 1790000000, 1800000000]) },
      files: { cell: C.exact(212000000), trend: bytes([198000000, 200000000, 203000000, 205000000, 207000000, 210000000, 212000000]) },
      dbLine: 'the database', filesLine: 'files writers keep', ask: 'What will hosting cost next month?',
    },
    copy: { madeOn: '2026-12-12', bytes: 184000000, seen: true, seenOn: '2026-12-12', text: 'Seen 2026-12-12' },
    copyView: { title: 'Last night’s copy', note: 'Made up: no copy has been seen yet.', empty: 'no copy written down', ask: 'Did last night’s copy happen, and is it scrambled?' },
  };
})();
