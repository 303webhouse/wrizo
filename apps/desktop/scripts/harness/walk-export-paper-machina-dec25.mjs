// EXPORT's walk, the student's half, in Machina (walk-export-core-dec25.mjs).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1', WS_FLOURISH: '1', WS_KEEP_BOOK: '1', WS_LANDING: '1', WALK_PAPER_ONLY: '1' });
const { walk } = await import('./walk-export-core-dec25.mjs');
await walk('machina', [[1366, 768], [2560, 1250]]);
