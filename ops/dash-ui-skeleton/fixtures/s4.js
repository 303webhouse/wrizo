// S4 · Doors, under the strict floor. MADE-UP numbers: each row is [name, the true count]; the screen applies the floor to the group it names.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.fixtures.s4 = {
  period: 'Week of Dec 1 to 7 · counted Dec 10',
  doors: { title: 'Doors opened this week', sub: 'Of the 18 writers in the Alpha record (said yes to it)', group: 18, ask: 'What to polish, and what to cut?',
    rows: [['Pages', 17], ['Projects', 15], ['Boards', 11], ['The Plan', 9], ['Journal', 8], ['Search', 7], ['Export', 6], ['Sources', 5], ['Feedback', 3], ['Workshop', 2], ['Shelf', 4], ['Ink Studio', 0], ['Split Screen', 0]] },
  surfaces: { title: 'Where they wrote this week', sub: 'Of the 22 writers who wrote', group: 22, ask: 'Which surface needs the work?',
    rows: [['Page', 20], ['Journal', 8], ['Sprint', 6], ['Script', 3]] },
  unlocked: { title: 'Themes unlocked', sub: 'Of 32 open accounts, from each one’s word count', group: 32, ask: 'Are the unlock thresholds right?',
    rows: [['Arbor', 32], ['Machina', 19], ['Flux', 12], ['Nomad', 8], ['Fugue', 2]] },
  modes: { title: 'Modes used this week', sub: 'Of the 18 writers in the Alpha record', group: 18, ask: 'Is Revise used at all?',
    rows: [['Draft', 16], ['Boards', 11], ['Free Write', 9], ['Revise', 6], ['Edit', 5], ['Publish', 4]] },
  themes: { title: 'Themes this week', sub: 'Of the 22 who wrote', group: 22, ask: 'Which theme to polish next?', foot: 'Writers who opened each; hours, all writers together.',
    rows: [['Arbor', 14, 14.2], ['Machina', 9, 9.5], ['Flux', 7, 5.1], ['Nomad', 5, 3.0], ['Fugue', 3, 0.4]] },
};
