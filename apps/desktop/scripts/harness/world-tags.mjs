// ONE TAG PRESSED, AND HOW OLD SOMEONE WAS (PRESETS-B; the World room brief, tip 5; the Wrizors' pictures 05 and 03c). Machina, 2560:
//   G1  a tag pressed in a row: what carries it stays bright in all three, the rest stands back, the tag stands by the Map's name with an ×, and nothing is saved
//   G2  the × puts it away; a tag pressed on a Card of the Map does the same as a row's
//   G3  Esc puts the tag away and keeps her in the room
//   G4  a person she has opened: the Timeline says their age beside each When they had reached, under Built In; × puts it away; nothing is saved
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/world-tags.mjs
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'), path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;
const WANT = 4;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const press = async (sel) => { const p = await q(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const mapMeta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
  const PERSON = def('person', 'Person', [{ id: 'born', name: 'Born', type: 'text' }]);
  const EVENT = def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]);
  const P = (id, words, y, born) => card(id, words, { cardKind: 'person', y, ...(born ? { fields: { born } } : {}) });
  const E = (id, words, y, when) => card(id, words, { cardKind: 'event', y, ...(when ? { fields: { when } } : {}) });

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
  await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    const page = (e) => window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' });
    page({ id: 'page-road', text: 'The harbour book.' });
    page({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J([PERSON, P('maren', 'Maren Oake\nHarbourmaster. #varn', 0.05, 'Ledger 391'), P('jory', 'Jory Oake\nHer brother. #varn', 0.2), P('dob', 'Dob\nFerryman. #ford', 0.35)])} });
    page({ id: 'board-time', pageType: 'board', text: 'Timeline', boxes: ${J([EVENT, E('abbey', 'The abbey is founded #abbey', 0.05, 'Ledger 371'), E('flood', 'The flood #varn', 0.2, 'Ledger 398'), E('home', 'Jory comes home #varn', 0.35)])} });
    page({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([mapMeta, card('m-varn', 'Varn #varn', { x: 0.2, y: 0.2, w: 0.14, h: 0.08 }), card('m-ford', 'Orrin’s Ford #ford', { x: 0.55, y: 0.35, w: 0.14, h: 0.08 })])} });
    window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  await q("location.hash = '#/page/page-road'"); await waitSoft("!!document.querySelector('[data-world-door]')", 'the door'); await sleep(900);
  await press('[data-world-door]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]')", 'the room'); await sleep(900);
  const stored = () => q("(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).filter((e) => e.pageType === 'board').map((e) => [e.id, e.boxes])); })()");
  const before = await stored();
  const stand = () => q("(() => { const dim = (e) => Number(getComputedStyle(e).opacity) < 0.6; const rows = [...document.querySelectorAll('[data-world-rows] .wz-world-row')].map((r) => [r.querySelector('[data-world-card]')?.getAttribute('data-world-card'), dim(r)]); const map = [...document.querySelectorAll('.wz-world .board-box[data-split-box]')].map((b) => [b.getAttribute('data-split-box'), dim(b)]); return { off: [...rows, ...map].filter(([, d]) => d).map(([id]) => id).sort(), all: rows.length + map.length, chip: document.querySelector('[data-world-tag-off]')?.closest('[data-world-panel]')?.dataset.worldPanel ?? null, word: document.querySelector('[data-world-tag-off]')?.textContent.trim() ?? null, at: location.hash }; })()");

  await press('[data-world-card="maren"] ~ * [data-world-tag="varn"], .wz-world-row:has([data-world-card="maren"]) [data-world-tag="varn"]');
  const varn = await stand();
  await shot('tag-2560');
  ok('G1: what carries the tag stays bright in all three and the rest stands back; the tag stands by the Map\'s name; nothing is saved', J(varn.off) === J(['abbey', 'dob', 'm-ford']) && varn.all === 8 && varn.chip === 'map' && /^#varn/.test(varn.word) && (await stored()) === before, J(varn));

  await press('[data-world-tag-off]');
  const none = await stand();
  await press('.wz-world .board-box[data-split-box="m-ford"] .wz-tag');
  const ford = await stand();
  ok('G2: the × puts it away; a tag pressed on a Card of the Map does as a row\'s does', !none.off.length && !none.chip && /^#ford/.test(ford.word ?? '') && ford.off.includes('maren') && !ford.off.includes('dob') && !ford.off.includes('m-ford'), J({ none, ford }));

  await app.key('Escape'); await sleep(700);
  const esc = await stand();
  ok('G3: Esc puts the tag away and keeps her in the room', !esc.off.length && !esc.chip && /world\//.test(esc.at), J(esc));

  await press('[data-world-card="maren"]');
  await press('[data-world-close]');
  const ages = () => q("({ ages: [...document.querySelectorAll('[data-world-when]')].map((w) => [w.getAttribute('data-world-when'), w.querySelector('[data-world-age]')?.textContent.replace(/\\s+/g, ' ').trim() ?? null]), built: !!document.querySelector('[data-world-ages-off]'), lit: document.querySelector('[data-world-aged] [data-world-card]')?.getAttribute('data-world-card') ?? null })");
  const shown = await ages();
  await shot('ages-2560');
  await press('[data-world-ages-off]');
  const put = await ages();
  ok('G4: the person she opened - their age beside each When they had reached, under Built In; × puts it away; nothing is saved', J(shown.ages) === J([['Ledger 371', null], ['Ledger 398', 'Maren, 7'], ['', null]]) && shown.built && shown.lit === 'maren' && put.ages.every(([, a]) => a === null) && !put.built && (await stored()) === before, J({ shown, put }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nWORLD-TAGS VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
