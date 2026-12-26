// A ROW'S WORDS IN A BOARD'S PLAN VIEW ARE SAVED AS SHE TYPES (Fable, Dec 25, 11:09 am: "today only when she leaves the row, so the browser's Back in the middle of one loses it").
//   S1  words typed in a row are kept when she goes Back without leaving the row
//   S2  the Card's text under its title stands as it was, with its marks, and nothing is written twice
//   S3  a title emptied and typed again leaves the text under it alone
//   C0  every page and control was reached
// Run: node scripts/harness/l121-plan-save-dec25.mjs (from apps/desktop; a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('L121-PLAN-SAVE PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['S1', 'S2', 'S3', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 600)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const text = (id) => ev(`(window.wrizoStoredBoxes('ps-b').find((b) => b.id === ${J(id)}) || {}).text ?? null`);
  const toPlan = async (id) => {
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/ps-b'; null");
    await app.waitFor("!!document.querySelector('[data-board-more]')", { label: 'the Board', timeout: 12000 }).catch(() => unreached.push('the Board'));
    await sleep(900);
    if (!(await ev("!!document.querySelector('[data-outline-input]')"))) {
      await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400);
      await ev("document.querySelector('[data-board-more-menu] [data-view=\"outline\"]')?.click(); null"); await sleep(900);
    }
    const found = await ev(`(() => { const e = document.querySelector('[data-outline-input=${J(id)}]'); if (!e) return false; e.focus(); e.setSelectionRange(e.value.length, e.value.length); return document.activeElement === e; })()`);
    if (!found) unreached.push(`the row ${id}`);
    return found;
  };

  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await ev(`window.wrizoCreateJournalPage({ id: 'ps-b', text: 'Plan board', pageType: 'board', source: 'page', origin: 'loose', createdAt: ${J(AT)}, boxes: [
    { id: 'a', kind: 'text', text: 'Low water\\nThe boat goes at ten.', x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1, seq: 1 }, { id: 'b', kind: 'text', text: '**The** road\\nTwo days.', x: 0.4, y: 0.1, w: 0.18, h: 0.1, z: 2, seq: 2 }] }); window.wrizoFlushNow(); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoStoredBoxes === 'function'", { label: 'the app', timeout: 30000 });

  await toPlan('a');
  for (const ch of ' at dusk') { await app.type(ch); await sleep(40); }
  await ev('history.back(); null'); await sleep(3000);   // she never leaves the row
  const a = await ev('location.hash');
  ok('S1 words typed in a row are kept when she goes Back without leaving the row', (await text('a')) === 'Low water at dusk\nThe boat goes at ten.', { hash: a, text: await text('a') });

  await toPlan('b');
  for (const ch of ' north') { await app.type(ch); await sleep(40); }
  await sleep(2600);
  ok('S2 the text under the title stands as it was, its marks too, and nothing is written twice', (await text('b')) === '**The** road north\nTwo days.' && (await ev("document.querySelector('[data-outline-input=\"b\"]').value")) === 'The road north', { text: await text('b'), row: await ev("document.querySelector('[data-outline-input=\"b\"]')?.value") });

  await toPlan('a');
  await ev("document.querySelector('[data-outline-input=\"a\"]').select(); null");
  await app.key('Backspace'); await sleep(300);
  for (const ch of 'Slack tide') { await app.type(ch); await sleep(40); }
  await sleep(2600);
  ok('S3 a title emptied and typed again leaves the text under it alone', (await text('a')) === 'Slack tide\nThe boat goes at ten.', { text: await text('a') });
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nL121-PLAN-SAVE VERIFY: PASS (${count} checks)` : `\nL121-PLAN-SAVE VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
