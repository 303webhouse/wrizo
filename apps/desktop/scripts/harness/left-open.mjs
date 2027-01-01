// WHAT DID YOU LEAVE OPEN?, on screen (PRESETS-B; silhouettes-build-brief-dec23.md, section 4; the rules are left-open-unit.mjs). Machina:
//   W1  on a Person's opened Card the row stands at its foot; pressed, each empty line asks its grey question, the empty portrait too, with one Built In tag; a filled line asks nothing
//   W2  her first key in a line takes its question, and it does not come back; a press again takes them all
//   W3  with every line filled the row says Nothing Here Is Empty and is quiet
//   W4  asking saves nothing: the Board is byte for byte the same; and on the World room's Card the row stands and asks too
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/left-open.mjs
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
  const press = async (sel) => { const p = await q(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'parent', name: 'Parent', type: 'link', to: 'person' }, { id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }]);
  const EVENT = def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]);
  const boxes = [PERSON, EVENT, card('ilse', 'Brother Ilse\nKeeps the ledger.', { cardKind: 'person', fields: { born: 'Ledger 371' } }), card('flood', 'The flood', { cardKind: 'event', fields: { when: 'Ledger 398' }, x: 0.5 })];

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
  await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    const page = (e) => window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' });
    page({ id: 'page-road', text: 'The harbour book.' }); page({ id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J(boxes)} });
    window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  const stored = () => q("(() => { window.wrizoFlushNow(); return JSON.stringify(window.wrizoStoredBoxes('board-cast')); })()");
  const openCard = async (id) => {
    await q("location.hash = '#/'"); await sleep(300); await q("location.hash = '#/page/board-cast'");
    await waitSoft(`!!document.querySelector('[data-box-id="${id}"]')`, 'the Board'); await sleep(900);
    const at = await q(`(() => { const r = document.querySelector('[data-box-id="${id}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`);
    await app.doubleClick(at.x, at.y);
    await waitSoft("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card');
    await sleep(700);
  };
  const seen = () => q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'); if (!d) return null; const row = d.querySelector('[data-left-open-row]'); return { row: row?.textContent.replace(/\\s+/g, ' ').trim() ?? null, off: row?.disabled ?? null, lines: [...d.querySelectorAll('.wz-cf-row[data-card-field]')].map((l) => { const v = l.querySelector('input, select, .wz-cf-value, .wz-cf-none'); return [l.dataset.cardField, v?.tagName === 'INPUT' ? (v.value ? 'filled' : v.placeholder) : v?.tagName === 'SELECT' ? v.options[v.selectedIndex]?.textContent : v?.textContent ?? null]; }), portrait: d.querySelector('.wz-cf-asked')?.textContent ?? null, built: d.querySelectorAll('.wz-left-built').length }; })()");

  await openCard('ilse');
  const before = await stored();
  const quiet = await seen();
  await press('.board-popup-backdrop [data-left-open-row]');
  const asked = await seen();
  await shot('left-open-2560');
  const want = [['alsocalled', 'Any other name?'], ['parent', 'Whose child?'], ['born', 'filled']];
  ok('W1: the row at the Card\'s foot; pressed, each empty line asks, the portrait too, one Built In tag; a filled line asks nothing', quiet?.row?.includes('What Did You Leave Open?') && quiet.portrait === null && J(asked.lines) === J(want) && asked.portrait === 'What shape, from far off?' && asked.built === 1, J({ quiet, asked }));

  await q("(() => { const i = document.querySelector('.board-popup-backdrop [data-card-field=\"alsocalled\"] input'); i.focus(); return null; })()");
  await app.type('Il'); await sleep(500);
  await app.key('Backspace'); await app.key('Backspace'); await sleep(700);
  const gone = await seen();
  await press('.board-popup-backdrop [data-left-open-row]');
  const none = await seen();
  ok('W2: her first key in a line takes its question, and it stays gone; a press again takes them all', gone.lines[0][1] === '' && gone.lines[1][1] === 'Whose child?' && none.lines[1][1] === 'Choose…' && none.portrait === null && none.built === 0, J({ gone, none }));
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);

  await openCard('flood');
  const full = await seen();
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);
  ok('W3: with every line filled the row says Nothing Here Is Empty and is quiet', full?.row?.includes('Nothing Here Is Empty') && full.off === true, J(full));

  await openCard('ilse');
  await press('.board-popup-backdrop [data-left-open-row]');
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(1500);
  const after = await stored();
  await q("location.hash = '#/page/page-road'"); await waitSoft("!!document.querySelector('[data-world-door]')", 'the door'); await sleep(900);
  await press('[data-world-door]');
  // SUCCESSOR (FIX, Jan 1: since L137 the World shows one list at a time, and this Board's people stand in the Timeline's, behind its tab). The old line:
  //> await waitSoft("!!document.querySelector('[data-world-card=\"ilse\"]')", 'the room'); await sleep(900);
  await waitSoft("!!document.querySelector('[data-world-other=\"timeline\"]')", 'the room'); await sleep(900); await press('[data-world-other="timeline"]');
  await waitSoft("!!document.querySelector('[data-world-card=\"ilse\"]')", 'the person'); await sleep(900);
  await press('[data-world-card="ilse"]');
  await press('.board-popup-backdrop [data-left-open-row]');
  const room = await seen();
  await shot('left-open-room-2560');
  ok('W4: asking saves nothing; on the World room\'s Card the row stands and asks too', after === before && room?.lines.some(([id, v]) => id === 'parent' && v === 'Whose child?') && room.built === 1, J({ same: after === before, room }));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nLEFT-OPEN VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
