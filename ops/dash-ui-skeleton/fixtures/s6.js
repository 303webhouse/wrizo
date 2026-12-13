// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
// Upkeep (was Trouble). "Timed out" is gone (Fable, Dec 13); "refused" reads "stopped by a daily limit". The 14 daily counts add up to the total.
window.DASH.fixtures.s6 = {
  title: 'Upkeep', sub: 'Is the Tutor’s use in hand, and is Wrizo safe tonight?',
  period: { icon: 'clock', label: 'Daily · to Dec 12', tone: 'plain' },
  asks: { title: 'Tutor asks, a day', days: [19, 15, 32, 36, 28, 26, 20, 34, 38, 42, 29, 37, 30, 26], labels: { 0: 'Nov 29', 3: 'Dec 2', 6: 'Dec 5', 9: 'Dec 8', 12: 'Dec 11' },
    stopped: 9, note: 'Counts of asks only. Never the talk, never who asked.', ask: 'How much is the Tutor used, and what will it cost?' },
  copy: { title: 'Last night’s copy', state: 'Seen, Dec 12', time: '2:10 am', size: '184 MB', scrambled: 'Name ends as a scrambled copy', ask: 'Did last night’s copy happen, and is it scrambled?' },
  storage: { title: 'Storage used', gb: 1.8, delta: '+0.2 in 14 days', series: [1.6, 1.62, 1.64, 1.66, 1.68, 1.7, 1.71, 1.73, 1.75, 1.76, 1.78, 1.79, 1.8], ask: 'What will hosting cost next month?' }
};
