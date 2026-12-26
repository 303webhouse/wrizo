// EXPORT's second walk, the student, in plateau at 2560 (Chicago). A driver (walk-student-core-dec25.mjs), never joined to any train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1', WS_FLOURISH: '1', WS_KEEP_BOOK: '1', WS_LANDING: '1' });
const { walk } = await import('./walk-student-core-dec25.mjs');
await walk('plateau', 2560, 1250, 'Chicago');
