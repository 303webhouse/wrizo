// S7 · Support and Access. MADE-UP: nothing here is a real writer or a real opening of the dashboard, and no address or name is shown anywhere. What is built, and no more (Fable, Dec 15, 2:12 pm), in TRUST's own shapes (TRUST-door-routes-for-NOMAD-dec15.md):
//   opened = GET /api/owner/screen/support: rows of { at, who, screen }, newest first. `at` is a UTC stamp; `who` is a plain label, never an address; `screen` is one of the eight words dash.opened takes.
//   answer = POST /api/owner/lookup: { kind: 'found', madeOn, alpha, leftOut, state, lastSignedInOn } or { kind: 'none' }. state is 'open' | 'deleted' | 'waiting to be purged'; lastSignedInOn is a day or null.
// The titles and lines around them are the screen's own words.
globalThis.DASH = globalThis.DASH || { fixtures: {} };
globalThis.DASH.fixtures.s7 = {
  find: { title: 'Look up an account', sub: 'One account at a time, to see if it is active. No list, no browsing.', field: 'The email the writer wrote from', ask: 'Is this writer’s account active?',
    note: 'Each look is written in the record before anything is shown. No writing, no name and no address comes back.', none: 'No account found' },
  answer: { kind: 'found', madeOn: '2026-10-14', alpha: 'said yes', leftOut: false, state: 'open', lastSignedInOn: '2026-12-09' },
  record: { title: 'Who opened the dashboard', sub: 'Every sign-in and every screen opened. Added to, never changed.', none: 'No one has opened it yet', ask: 'Who looked, and when?' },
  opened: [
    { at: '2026-12-15T20:41:12Z', who: 'owner', screen: 'support' },
    { at: '2026-12-15T20:39:50Z', who: 'owner', screen: 'this_week' },
    { at: '2026-12-15T20:39:31Z', who: 'owner', screen: 'sign_in' },
    { at: '2026-12-13T16:07:03Z', who: 'owner', screen: 'upkeep' },
    { at: '2026-12-13T16:05:44Z', who: 'owner', screen: 'doors' },
    { at: '2026-12-13T16:05:20Z', who: 'owner', screen: 'sign_in' },
  ],
};
