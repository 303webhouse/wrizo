// MENTIONED IN, LIVE (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md C; picture G21). Machina at 1366; real presses. Seeded through the app's own seams: a Project with one Page, a Board of People
// (Jory Oake, and Maren whose words name him, a connection between them) and a Board of Things (The Oar, whose words name him).
//   C1  a Card of any kind carries the row
//   C2  on Jory's Card the lines of her Pages stand first, then the Cards: Maren under Connected, The Oar under Not Connected Yet with its press
//   C3  the press connects it, its row moves to Connected, and neither Card's words change; Undo takes it back
//   C4  a press on a Card of the same Board writes one connection, and it is still there when the Board is read again
//   C5  Feedback's list on a name says the Cards too
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-mentioned-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/mentioned-in-live-dec24.mjs   (on the runner; a box turn on this machine)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 5;
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.14, z: 1, text, ...extra });
const PEOPLE = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]),
  card('jory', 'Jory Oake\nHer brother.', 0.05, 0.05, { cardKind: 'person' }), card('maren', 'Maren Oake\nJory Oake is her brother.', 0.35, 0.05, { cardKind: 'person' }),
  card('nan', 'Nan\nJory Oake owes her.', 0.65, 0.05, { cardKind: 'person' }),
  { id: 'tie', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: 'jory', connB: 'maren' }];
const THINGS = [def('object', 'Object'), card('oar', "The Oar\nJory Oake's oar, ash, mended twice.", 0.05, 0.05, { cardKind: 'object' })];
const TEXT = 'Jory Oake was late.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const press = async (sel, wait = 600) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-mentioned-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async (at, extra) => {
    const tag = `${Date.now().toString(36)}-${++n}`, ids = { page: `mi-${tag}-p`, people: `mi-${tag}-b`, things: `mi-${tag}-t` };
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Chapter One'); W.wrizoSetProjectDrawer(a.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(ids.page)}, text: ${J(TEXT)}, projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.people)}, text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(PEOPLE)} });
      W.wrizoCreateJournalPage({ id: ${J(ids.things)}, text: 'Things', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', boxes: ${J(THINGS)} });
      localStorage.setItem('wrizo-mode-page-' + ${J(ids.page)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev("window.wrizoTheme.set('machina'); null");
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1#/page/' + ${J(ids[at])}); null`);
    await fresh();
    await until("!document.querySelector('.wz-splash')", 'the app', 60000);
    await sleep(1800);
    return ids;
  };
  // the Card's own box, opened by a double press on it
  const openCard = async (id) => {
    const p = await ev(`(() => { const e = document.querySelector('[data-box-id="${id}"]'); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(20, r.height / 2)) }; })()`);
    if (!p) return false;
    for (const count of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: count }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: count }); }
    return until("!!document.querySelector('.board-popup')", 'the Card', 8000);
  };
  const ROW = '[data-said-oncard-row]';
  const FOLDS = "Array.from(document.querySelectorAll('[data-said-cards] [data-said-fold]')).map((f) => [f.dataset.saidFold, Array.from(f.querySelectorAll('[data-said-cardrow]')).map((r) => r.dataset.saidCardrow)])";
  const BOXES = (b) => `(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(b)}))`;
  const run = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

  await run('C1 a Card of any kind carries the row', async () => {
    await open('things');
    await openCard('oar'); await sleep(900);
    const row = await ev(`document.querySelector('${ROW}')?.textContent ?? null`);
    return [!!row && row.includes('Where Did I Say That?'), { row }];
  });
  await run('C2 the Pages first, then the Cards: connected, and not connected yet with its press', async () => {
    await open('people');
    await openCard('jory'); await sleep(900);
    await press(ROW, 900);
    const folds = await ev(FOLDS), pressed = await ev("Array.from(document.querySelectorAll('[data-said-cardrow] [data-said-connect]')).map((b) => b.closest('[data-said-cardrow]').dataset.saidCardrow)");
    const order = await ev("(() => { const g = document.querySelector('[data-said-oncard] [data-said-group]'), c = document.querySelector('[data-said-cards]'); return !!g && !!c && !!(g.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING); })()");
    await ev("document.querySelector('[data-said-cards]')?.scrollIntoView({ block: 'nearest' }); null"); await sleep(300);
    await frame('card');
    return [J(folds) === J([['connected', ['Maren Oake']], ['not', ['Nan', 'The Oar']]]) && J(pressed) === J(['Nan', 'The Oar']) && order, { folds, pressed, order }];
  });
  await run('C3 the press connects it, its row moves, no words change, and Undo takes it back', async () => {
    const ids = await open('people');
    await openCard('jory'); await sleep(900);
    await press(ROW, 900);
    await press('[data-said-cardrow="The Oar"] [data-said-connect]', 900);
    const folds = await ev(FOLDS);
    const people = await ev(BOXES(ids.people)), things = await ev(BOXES(ids.things));
    const link = (people.pageLinks || []).filter((l) => !l.deletedAt && l.aBoxId === 'jory' && l.bEntryId === ids.things && l.bBoxId === 'oar').length;
    const words = [people.boxes.find((b) => b.id === 'jory').text, things.boxes.find((b) => b.id === 'oar').text];
    await press('[data-said-cards] [data-said-undo]', 900);
    const after = await ev(BOXES(ids.people)), foldsAfter = await ev(FOLDS);
    const left = (after.pageLinks || []).filter((l) => !l.deletedAt && l.bBoxId === 'oar').length;
    return [link === 1 && folds[0][1].includes('The Oar') && words[0] === 'Jory Oake\nHer brother.' && words[1] === "The Oar\nJory Oake's oar, ash, mended twice." && left === 0 && foldsAfter[1][1].includes('The Oar'), { folds, link, words, left, foldsAfter }];
  });
  await run('C4 a Card of the same Board gets one connection, and it stays', async () => {
    const ids = await open('people');
    await openCard('jory'); await sleep(900);
    await press(ROW, 900);
    await press('[data-said-cardrow="Nan"] [data-said-connect]', 3200);
    await fresh(); await sleep(1500);
    const people = await ev(BOXES(ids.people));
    const ties = people.boxes.filter((b) => b.kind === 'connection' && !b.cardKindDef && !b.deletedAt && [b.connA, b.connB].sort().join() === 'jory,nan').length;
    return [ties === 1, { ties }];
  });
  await run('C5 Feedback\'s list on a name says the Cards too', async () => {
    await open('page');
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press('.wz-tutor-grip', 1100);
    await press('#wz-tutor-tab-tutor', 700);
    // menus piece D (Dec 25): on a Page the two doors stand in Feedback's "Checks" row, shut until she opens it
    if (await ev("!!document.querySelector('[data-fb-foot=checks] > button[aria-expanded=false]')")) await press('[data-fb-foot=checks] > button[aria-expanded=false]', 500);
    await press('[data-said-door]', 900);
    await press('[data-said-row="Jory Oake"]', 900);
    const folds = await ev(FOLDS);
    await ev("document.querySelector('[data-said-cards]')?.scrollIntoView({ block: 'nearest' }); null"); await sleep(300);
    await frame('feedback');
    return [J(folds.map((f) => f[0])) === J(['connected', 'not']) && folds[1][1].includes('The Oar'), { folds }];
  });

  const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
  console.log(`\nMENTIONED-IN-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
