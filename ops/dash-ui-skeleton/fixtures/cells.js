// cells.js - THE CELL, as TRUST's reader hands it to the dashboard (Dec 14, 1:24 am, apps/server/src/dashRead.ts): every count is { kind, value, of, text }.
//   exact    a number, shown as it is (of = the group it was counted in, or null for a plain measure)
//   none     a true zero in a group of five or more, text "none"
//   under5   hidden (a count of 1 to 4, or a group under 5): no number at all, text "under 5"
//   atleast  "N or more of G": N is always G less 4 (the rest of the group is 1 to 4), value N, of G
//   soon     no row yet: not due, text "not counted yet" (this is NOT hidden, and never a zero)
// The screens only DRAW a cell's own words. This file stands in for the nightly job and holds F2 (TRUST, Dec 13) so the made-up numbers in each fixture can be written as the true count in its group:
//   a count of 1 to 4 reads "under 5"; the REST 1 to 4 reads "G less 4 or more of G" only when G less 4 is 5 or more, else "under 5"; a true 0 reads "none"; everything else is the number.
// It is loaded before the fixtures and is not used by render.js.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.cell = (function () {
  var exact = function (n, of) { return { kind: 'exact', value: n, of: of === undefined ? null : of, text: String(n) }; };
  var none = function (of) { return { kind: 'none', value: 0, of: of, text: 'none' }; };
  var under5 = function () { return { kind: 'under5', value: null, of: null, text: 'under 5' }; };
  var atleast = function (g) { return { kind: 'atleast', value: g - 4, of: g, text: (g - 4) + ' or more of ' + g }; };
  var soon = function () { return { kind: 'soon', value: null, of: null, text: 'not counted yet' }; };
  // a made-up TRUE count n in a group g (g left out for a plain measure with no group)
  var of = function (n, g) {
    if (g === undefined || g === null) return n >= 1 && n <= 4 ? under5() : exact(n);
    if (g < 5) return under5();
    if (n === 0) return none(g);
    if (n < 5) return under5();
    if (g - n >= 1 && g - n <= 4) return g - 4 >= 5 ? atleast(g) : under5();
    return exact(n, g);
  };
  return { exact: exact, none: none, under5: under5, atleast: atleast, soon: soon, of: of };
})();
