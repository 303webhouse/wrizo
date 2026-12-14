// S3 · Writing. MADE-UP numbers, in the shape TRUST's reader returns (dashRead.ts, s3): each week is a SHAPE with its bands as cells. The days buckets partition the writers who wrote, so the job stored them merged and never half hidden:
//   three (1 day, 2 to 3 days, 4 days or more) · two-plus (1 day, 2 days or more) · one-to-three (1 to 3 days, 4 days or more) · hidden (no bands) · soon (not due). `wrote` is the week's cell from S1's Wrote line.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
(function () {
  var C = globalThis.DASH.cell;
  var week = function (start, wrote, shape, bands) { return { start: start, wrote: C.exact(wrote), shape: shape, bands: bands.map(function (b) { return { label: b[0], cell: C.exact(b[1], wrote) }; }) }; };
  var line = function (values) { return values.map(function (n) { return C.exact(n); }); };
  globalThis.DASH.fixtures.s3 = {
    period: 'Six full weeks to Dec 7',
    weeks: [
      week('Oct 27', 10, 'two-plus', [['1 day', 5], ['2 days or more', 5]]),
      week('Nov 3', 12, 'two-plus', [['1 day', 6], ['2 days or more', 6]]),
      week('Nov 10', 18, 'three', [['1 day', 6], ['2 to 3 days', 7], ['4 days or more', 5]]),
      week('Nov 17', 19, 'two-plus', [['1 day', 7], ['2 days or more', 12]]),
      week('Nov 24', 21, 'three', [['1 day', 7], ['2 to 3 days', 9], ['4 days or more', 5]]),
      week('Dec 1', 22, 'three', [['1 day', 7], ['2 to 3 days', 9], ['4 days or more', 6]]),
    ],
    bands: ['1 day', '2 to 3 days', '4 days or more'],
    title: 'How many days a week they wrote',
    sub: 'Writers who wrote, by the number of days they wrote that week',
    ask: 'Is writing becoming a habit?',
    foldedKey: '2 days or more: the week “4 or more” was under 5, so the two are shown together',
    sitting: { title: 'The middle sitting', value: C.exact(24), unit: 'minutes', line: 'half the sittings were longer, half shorter', trend: line([22, 22.5, 23.5, 23, 23.5, 24]), ask: 'Are sittings long enough to matter?' },
    words: { title: 'Words in the middle sitting', value: C.exact(610), unit: 'words', line: 'per sitting, the middle value', trend: line([540, 560, 575, 590, 600, 610]), ask: 'How much does a sitting produce?' },
    first: { title: 'Opening to first key', value: C.exact(41), unit: 'seconds', line: 'the middle value, from the page opening', trend: line([52, 49, 47, 44, 42, 41]), ask: 'Does the page get out of her way?' },
  };
})();
