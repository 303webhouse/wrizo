// PEOPLE IN 3D, GONE FROM THE APP (INK; Nick, Dec 24, 11:36 pm; Fable, 11:44 pm): the successor of person3d-live-dec24's "the door is away" (its whole file is in archive/). THE REAL APP, a real mouse.
//   S1  no mark for them in any look, nothing of 3D or of three is fetched, and nothing is drawn where a figure stands but the plain shape, for a person once kept in 3D
//   S2  going there and leaving writes nothing: her Card holds what it held, value for value
//   S3  the control, so S1 can tell a figure that is drawn from the plain shape: a person kept from the Silhouettes tray is drawn
// Run: node scripts/harness/shelf-3d-screen-dec25.mjs (from apps/desktop; a box turn, or Actions).
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('SHELF-3D-SCREEN VERIFY: PASS - 0/0 (nothing parked)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const checks = [], unreached = [], EXPECTED = 3;
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${typeof detail === 'string' ? detail : J(detail)}]`}`); };

const ONCE = { e: '', p3: { v: 1, n: [3, 1, 4, 1, 5] } };
const TRAY = { e: '', sil: { v: 1, face: 'plain', hair: 'none', beard: 'none', hat: 'none', build: 'even', clothes: 'overcoat', item: 'none' } };   // names the drawing has
const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link', to: 'picture' }] } };
const person = (id, text, k, portrait) => ({ id, kind: 'text', x: 0.02 + (k * 0.2), y: 0.04, w: 0.14, h: 0.12, z: 1, text, cardKind: 'person', fields: { portrait }, updatedAt: AT });
const BOXES = [def, person('maren', 'Maren Oake\nHarbormaster of Varn.', 0, ONCE), person('jory', 'Jory Oake', 1, TRAY)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { unreached.push(label); return false; } };
  const boot = async (w, h, theme) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
    await ev(`(() => { const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoCreateJournalPage({ id: 'p3-cast', text: 'People', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J(BOXES)} }); return null; })()`);
    await sleep(400);
  };
  const open = async (id) => { await ev(`location.hash = ${J(`#/who/p3-cast/${id}`)}; null`); await soft(`!!document.querySelector('[data-who="${id}"] [data-who-figure]')`, `the screen of ${id}`); await sleep(1500); };
  const look = () => ev(`({ theme: document.documentElement.getAttribute('data-theme') ?? '', door: !!document.querySelector('[data-who-p3]'), canvas: document.querySelectorAll('[data-who] canvas, [data-p3-stage]').length,
    figure: document.querySelector('[data-who-figure]')?.getAttribute('data-who-figure') ?? '', fetched: performance.getEntriesByType('resource').map((r) => r.name.split('/').pop()).filter((n) => /person3d|PersonWindow|three/i.test(n)) })`);
  const fields = () => ev(`(() => { window.wrizoFlushNow?.(); const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === 'p3-cast'); return JSON.stringify((e?.boxes ?? []).filter((b) => b.cardKind === 'person').map((b) => [b.id, b.fields])); })()`);

  const once = [], tray = [], held = [];
  for (const [theme, w, h] of [['machina', 1366, 768], ['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 1366, 768]]) {
    await boot(w, h, theme);
    const before = await fields();
    await open('maren'); once.push(await look());
    await open('jory'); tray.push(await look());
    await ev(`location.hash = '#/'; null`); await sleep(1000);
    held.push({ theme, same: (await fields()) === before, two: before.includes('"p3"') && before.includes('"sil"') });
  }
  ok('S1 a person once kept in 3D: no mark in any look, no canvas, nothing of 3D or three fetched, and the plain shape stands', once.length === 4 && once.every((a) => !a.door && !a.canvas && a.figure === 'initial' && !a.fetched.length), once);
  ok('S2 opening them and leaving writes nothing: both Cards hold what they held', held.length === 4 && held.every((x) => x.same && x.two), held);
  ok('S3 the control: a person kept from the Silhouettes tray is drawn, so S1 can tell the two apart', tray.length === 4 && tray.every((a) => a.figure === 'kept'), tray.map((a) => a.figure));
});

const n = checks.filter(Boolean).length;
if (unreached.length) console.log(`unreached: ${unreached.join(' | ')}`);
console.log(n === checks.length && checks.length === EXPECTED && !unreached.length ? `SHELF-3D-SCREEN VERIFY: PASS - ${n}/${EXPECTED}` : `SHELF-3D-SCREEN VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED && !unreached.length ? 0 : 1);
