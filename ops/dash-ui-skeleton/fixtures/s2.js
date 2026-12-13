// S2 · Coming Back, under the strict floor. MADE-UP numbers. `back` is [the day after, days 7 to 13, days 28 to 34]; null = too soon to count.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.fixtures.s2 = {
  period: 'Counted through Dec 7',
  windows: ['The day after', 'Days 7 to 13', 'Days 28 to 34'],
  cohorts: [
    { name: 'October', joined: 9, back: [3, 2, 4] },
    { name: 'November', joined: 14, back: [11, 8, 6] },
    { name: 'December so far', joined: 6, back: [5, null, null] },
  ],
  ask: 'Does the intake and the Tour bring writers back?',
  notes: [
    ['eye-off', 'Strict floor: a count shows only if it and the rest of its month are both 5 or more. Where only the rest is under 5, it reads “10 or more of 14”: the month less 4, never a number about fewer than five writers. When the month less 4 is itself under 5, it reads “under 5”.'],
    ['clock', 'A writer counts as back if she wrote that day or in that window. Opening the app without writing does not count.'],
  ],
};
