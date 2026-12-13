// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
// Coming Back, under the STRICT floor. A cell holds the made-up count behind it and the size of its month; the floor decides what is drawn.
window.DASH.fixtures.s2 = {
  title: 'Coming Back', sub: 'Do new writers return?',
  period: { icon: 'calendar', label: 'Counted through Dec 7', tone: 'plain' },
  columns: ['Joined in', 'The day after', 'Days 7 to 13', 'Days 28 to 34'],
  rows: [
    { name: 'October', joined: 9, cells: [ { n: 3 }, { n: 3 }, { n: 4 } ] },
    { name: 'November', joined: 14, cells: [ { n: 3 }, { n: 8 }, { n: 6 } ] },
    { name: 'December so far', joined: 6, cells: [ { n: 2 }, { tooSoon: true }, { tooSoon: true } ] }
  ],
  ask: 'Does the intake and the Tour bring writers back?',
  rules: [
    { icon: 'eyeoff', text: 'Strict floor: a count shows only if it and the rest of its month are both 5 or more. “7 of 9” would say 2 did not come back.' },
    { icon: 'clock', text: 'A writer counts as back if she wrote that day or in that window. Opening the app without writing does not count.' }
  ]
};
