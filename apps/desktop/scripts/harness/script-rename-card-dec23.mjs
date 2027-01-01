// SCRIPT, RENAME EVERYWHERE'S LAST LINE (Nick's K7, Dec 23; the Wrizors' menus-2 11): after a rename, "Put JONAH on Jory Oake's Card too?" with Add.
//   RC1  after JORY becomes Jonah the tab asks, naming her Card; nothing is on the Card yet
//   RC2  Add writes Jonah in the Card's Also Called, and the line says so
//   RC3  the rename's one Undo puts the script back and takes Jonah off the Card
//   RC4  with no Card of that name nothing is asked
//   RC5  a Card that already holds the new name is not asked about
//   RC6  a Card the writer would refuse (its kind has no definition on its Board) is not asked about
//   RC0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/script-rename-card-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['RC1', 'RC2', 'RC3', 'RC4', 'RC5', 'RC6', 'RC0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const ROWS = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Jory counts the hulls.'], ['character', 'JORY'], ['dialogue', 'Nine in.']];
const docOf = (id) => ({ v: 1, scenes: [{ id: `${id}-0`, heading: { id: `${id}-0`, t: 'scene', text: ROWS[0][1] }, body: ROWS.slice(1).map(([t, text], i) => ({ id: `${id}-${i + 1}`, t, text })) }] });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(300); await mouse(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const card = (board) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(board)}); const c = e && (e.boxes || []).find((b) => b.id === 'rc-card'); return c ? (c.fields?.alsocalled ?? '') : null; })()`);
  const line = () => ev("({ ask: document.querySelector('[data-rename-card] span')?.textContent || null, add: !!document.querySelector('[data-rename-card-add]'), done: document.querySelector('[data-rename-card-done]')?.textContent || null, renamed: !!document.querySelector('[data-renamed]') })");
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  /** `cardText` null: no Card; `also`: what the Card already holds */
  const open = async (cardText, also = '', defined = true) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    const id = `rc-${tag}`, board = `rcb-${tag}`;
    await app.emulateDpr(1, 2560, 1250);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); null`);
    await fresh();
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(ROWS.map((r) => r[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0 }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id))} });
      ${cardText === null ? '' : `W.wrizoCreateJournalPage({ id: ${J(board)}, text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', boxes: [${defined ? `{ id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-04-02T00:00:00.000Z', cardKindDef: { id: 'person', name: 'Person', fields: [] } }, ` : ''}{ id: 'rc-card', kind: 'text', text: ${J(cardText)}, x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, cardKind: 'person', ${also ? `fields: { alsocalled: ${J(also)} }, ` : ''}updatedAt: '2026-04-02T00:00:00.000Z' }] });`}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(tag);
    await sleep(1500);
    return { id, board };
  };
  const rename = async (to) => {
    await press('.wz-sliver-grip', 900);
    await press('#wz-sliver-tab-names', 900);
    await press('[data-name-row="JORY"] .wz-name', 600);
    await press('[data-name-row="JORY"] [data-mark="rename"]', 800);
    await app.cdp('Input.insertText', { text: to }); await sleep(500);
    await press('[data-rename-go]', 1500);
  };

  const a = await open('Jory Oake\nSails the salt barges.');
  await rename('Jonah');
  const l1 = await line();
  await frame('rename-card-ask-machina-2560');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('RC1 after the rename the tab asks, naming her Card; nothing is on the Card yet', l1.renamed && l1.ask === "Put JONAH on Jory Oake’s Card too?" && l1.add && (await card(a.board)) === '', { l1, card: await card(a.board) });
  ok('RC1 after the rename the tab asks, naming her Card; nothing is on the Card yet', l1.renamed && l1.ask === "Put JONAH on Jory Oake’s Note too?" && l1.add && (await card(a.board)) === '', { l1, card: await card(a.board) });
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('RC1 after the rename the tab asks, naming her Card; nothing is on the Card yet', l1.renamed && l1.ask === "Put JONAH on Jory Oake's Card too?" && l1.add && (await card(a.board)) === '', { l1, card: await card(a.board) });
  await press('[data-rename-card-add]', 1500);
  const l2 = await line();
  const c2 = await card(a.board);
  await frame('rename-card-added-machina-2560');
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('RC2 Add writes the new name in the Card\'s Also Called, and the line says so', c2 === 'Jonah' && l2.ask === null && l2.done === "JONAH is on Jory Oake’s Card too.", { l2, c2 });
  ok('RC2 Add writes the new name in the Card\'s Also Called, and the line says so', c2 === 'Jonah' && l2.ask === null && l2.done === "JONAH is on Jory Oake’s Note too.", { l2, c2 });
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> ok('RC2 Add writes the new name in the Card\'s Also Called, and the line says so', c2 === 'Jonah' && l2.ask === null && l2.done === "JONAH is on Jory Oake's Card too.", { l2, c2 });
  await press('[data-rename-undo]', 1500);
  const back = await ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(a.id)}).script.scenes[0].body.map((e) => e.text)`);
  const c3 = await card(a.board);
  const l3 = await line();
  ok('RC3 the rename\'s one Undo puts the script back and takes the name off the Card', J(back) === J(['Jory counts the hulls.', 'JORY', 'Nine in.']) && c3 === '' && !l3.renamed && l3.ask === null && l3.done === null, { back, c3, l3 });

  await open(null);
  await rename('Jonah');
  const l4 = await line();
  ok('RC4 with no Card of that name nothing is asked', l4.renamed && l4.ask === null && !l4.add, l4);

  await open('Jory Oake\nSails the salt barges.', 'Jonah');
  await rename('Jonah');
  const l5 = await line();
  ok('RC5 a Card that already holds the new name is not asked about', l5.renamed && l5.ask === null && !l5.add, l5);

  // a person's Card whose Board holds no definition of the kind: the writer would refuse, so nothing is asked (never a button that does nothing)
  await open('Jory Oake\nSails the salt barges.', '', false);
  await rename('Jonah');
  const l6 = await line();
  ok('RC6 a Card the writer would refuse is not asked about', l6.renamed && l6.ask === null && !l6.add, l6);

  ok('RC0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-rename-card' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1200)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-RENAME-CARD VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-RENAME-CARD VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
