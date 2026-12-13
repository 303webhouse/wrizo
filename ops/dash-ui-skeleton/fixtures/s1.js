// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
window.DASH.fixtures.s1 = {
  title: 'This Week', sub: 'Is Wrizo alive and healthy?',
  period: { icon: 'calendar', label: 'Week of Dec 1 to 7 · counted Dec 10', tone: 'blue' },
  accountsOpen: { n: 32, caption: 'at the end of the week', why: 'This week only. A line over the weeks would let one week minus the next give away a small week’s joins.', ask: 'Is it growing?' },
  // Joined: a week with fewer than five joins is hidden (the ordinary floor)
  joined: { n: 6, caption: 'new accounts this week', ask: 'Are invites turning into writers?',
    weeks: [ { label: 'Oct 27', n: 5 }, { label: 'Nov 3', n: 2 }, { label: 'Nov 10', n: 3 }, { label: 'Nov 17', n: 1 }, { label: 'Nov 24', n: 4 }, { label: 'Dec 1', n: 6 } ] },
  // Asked to be deleted: fewer than five writers, so the number is hidden
  deleted: { n: 2, caption: 'still open for 14 days, so still counted above', why: 'Fewer than five writers: the exact number stays hidden, so no one invited by name can be picked out.', ask: 'Is anyone leaving?' },
  wrote: { n: 22, caption: 'writers who wrote this week · 69% of open accounts', series: [10, 12, 18, 19, 21, 22], from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it alive?' },
  minutes: { n: 1940, caption: 'all writers together', series: [1180, 1290, 1450, 1530, 1710, 1940], from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it used for real work?' },
  words: { n: 61300, caption: 'all writers together', series: [38000, 42000, 47000, 49500, 54000, 61300], from: 'Oct 27', to: 'week of Dec 1', ask: 'Is it used for real work?' }
};
