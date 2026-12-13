// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
// Doors. Every card names its group; the floor in lib/floor.js decides what a count shows (strict). Hidden counts are made-up values 1 to 4.
window.DASH.fixtures.s4 = {
  title: 'Doors', sub: 'What is used, and what never is.',
  period: { icon: 'calendar', label: 'Week of Dec 1 to 7 · counted Dec 10', tone: 'blue' },
  doors: { title: 'Doors opened this week', group: 18, groupLine: 'Of the 18 writers in the Alpha record (said yes to it)', ask: 'What to polish, and what to cut?',
    rows: [ ['Pages', 3], ['Projects', 2], ['Boards', 11], ['The Plan', 9], ['Journal', 8], ['Search', 7], ['Export', 6], ['Sources', 5], ['Feedback', 3], ['Workshop', 4], ['Shelf', 1], ['Ink Studio', 0], ['Split Screen', 0] ] },
  wrote: { title: 'Where they wrote this week', group: 22, groupLine: 'Of the 22 writers who wrote', ask: 'Which surface needs the work?',
    rows: [ ['Page', 2], ['Journal', 8], ['Sprint', 6], ['Script', 3] ] },
  unlocked: { title: 'Themes unlocked', group: 32, groupLine: 'Of 32 open accounts, from each one’s word count', ask: 'Are the unlock thresholds right?',
    rows: [ ['Arbor', 32], ['Machina', 19], ['Flux', 12], ['Nomad', 8], ['Fugue', 2] ] },
  modes: { title: 'Modes used this week', group: 18, groupLine: 'Of the 18 writers in the Alpha record', ask: 'Is Revise used at all?',
    rows: [ ['Draft', 3], ['Boards', 11], ['Free Write', 9], ['Revise', 6], ['Edit', 5], ['Publish', 2] ] },
  // Themes this week: the group is named (Fable, Dec 13): "of the 22 who wrote". Hours hide with their writers.
  themes: { title: 'Themes this week', group: 22, groupLine: 'Of the 22 who wrote', ask: 'Which theme to polish next?', note: 'Writers who opened each; hours, all writers together.',
    rows: [ ['Arbor', 14, 14.2], ['Machina', 9, 9.5], ['Flux', 7, 5.1], ['Nomad', 5, 3.0], ['Fugue', 2, 0.4] ] }
};
