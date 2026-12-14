// S2 · Coming Back, under the strict floor. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts, s2): each month's joined is a cell and so are its three windows;
// a window not yet due is a "soon" cell ("not counted yet"), which is NOT hidden and never a zero. Each cohort's true counts are written as `C.of(count, joined)`; the screen sees only the cells.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var cohort = function (name, joined, back) { return { name: name, joined: C.exact(joined), back: back.map(function (n) { return n === null ? C.soon() : C.of(n, joined); }) }; };
  globalThis.DASH.fixtures.s2 = {
    period: 'Counted through Dec 7',
    windows: ['The day after', 'Days 7 to 13', 'Days 28 to 34'],
    cohorts: [cohort('October', 9, [3, 2, 4]), cohort('November', 14, [11, 8, 6]), cohort('December so far', 6, [5, null, null])],
    ask: 'Does the intake and the Tour bring writers back?',
    notes: [
      ['eye-off', 'Strict floor: a count shows only if it and the rest of its month are both 5 or more. Where only the rest is under 5, it reads “10 or more of 14”: the month less 4, never a number about fewer than five writers. When the month less 4 is itself under 5, it reads “under 5”.'],
      ['clock', 'A writer counts as back if she wrote that day or in that window. Opening the app without writing does not count.'],
    ],
  };
})();
