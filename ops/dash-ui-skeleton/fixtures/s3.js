// MADE-UP NUMBERS: read off the Wrizors' Dec 11 picture. Nothing here is real, and nothing here reads a database. TRUST's names for the real totals replace these later.
window.DASH.fixtures.s3 = {
  title: 'Writing', sub: 'How often, how long, how soon they start.',
  period: { icon: 'calendar', label: 'Six full weeks to Dec 7', tone: 'plain' },
  // days a week, per week: writers who wrote 1 day, 2 to 3 days, 4 or more days
  days: { title: 'How many days a week they wrote', sub: 'Writers who wrote, by the number of days they wrote that week', ask: 'Is writing becoming a habit?',
    weeks: [
      { label: 'Oct 27', one: 5, mid: 3, high: 2 }, { label: 'Nov 3', one: 6, mid: 4, high: 2 }, { label: 'Nov 10', one: 6, mid: 7, high: 5 },
      { label: 'Nov 17', one: 7, mid: 8, high: 4 }, { label: 'Nov 24', one: 7, mid: 9, high: 5 }, { label: 'Dec 1', one: 7, mid: 9, high: 6 }
    ] },
  sitting: { title: 'The middle sitting', n: 24, unit: 'minutes', caption: 'half the sittings were longer, half shorter', series: [21, 22, 23, 22, 24, 24.5], ask: 'Are sittings long enough to matter?' },
  words: { title: 'Words in the middle sitting', n: 610, unit: 'words', caption: 'per sitting, the middle value', series: [520, 540, 560, 575, 600, 610], ask: 'How much does a sitting produce?' },
  first: { title: 'Opening to first key', n: 41, unit: 'seconds', caption: 'the middle value, from the page opening', series: [52, 49, 47, 44, 42, 41], good: true, ask: 'Does the page get out of her way?' }
};
