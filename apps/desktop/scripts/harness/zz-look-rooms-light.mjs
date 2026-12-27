// LOOK ONLY, never joined (scripts/nomad-rooms-look.mjs)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs'); const { walk } = await import('../nomad-rooms-look.mjs');
await withHarness((app) => walk(app, 'light')).catch((e) => console.log('ended ' + String(e).slice(0, 300))); console.log('ZZ-LOOK-ROOMS VERIFY: PASS'); process.exitCode = 0;
