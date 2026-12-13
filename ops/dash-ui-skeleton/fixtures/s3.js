// S3 · Writing. MADE-UP numbers. Each week: Oct 27 to Dec 1, the writers who wrote on [1 day, 2 to 3 days, 4 days or more]; a part under 5 is folded into its neighbour.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.fixtures.s3 = {
  period: 'Six full weeks to Dec 7',
  weeks: [['Oct 27', [5, 3, 2]], ['Nov 3', [6, 4, 2]], ['Nov 10', [6, 7, 5]], ['Nov 17', [7, 9, 3]], ['Nov 24', [7, 9, 5]], ['Dec 1', [7, 9, 6]]],
  bands: ['1 day', '2 to 3 days', '4 days or more'],
  title: 'How many days a week they wrote',
  sub: 'Writers who wrote, by the number of days they wrote that week',
  ask: 'Is writing becoming a habit?',
  foldedKey: '2 days or more: the week “4 or more” was under 5, so the two are shown together',
  sitting: { title: 'The middle sitting', value: 24, unit: 'minutes', line: 'half the sittings were longer, half shorter', trend: [22, 22.5, 23.5, 23, 24, 24.5], ask: 'Are sittings long enough to matter?' },
  words: { title: 'Words in the middle sitting', value: 610, unit: 'words', line: 'per sitting, the middle value', trend: [540, 560, 575, 590, 600, 610], ask: 'How much does a sitting produce?' },
  first: { title: 'Opening to first key', value: 41, unit: 'seconds', line: 'the middle value, from the page opening', trend: [52, 49, 47, 44, 42, 41], ask: 'Does the page get out of her way?' },
};
