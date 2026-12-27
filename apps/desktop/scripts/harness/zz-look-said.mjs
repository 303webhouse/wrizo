// LOOK ONLY, never joined: where-said-live.mjs in Nomad, photographed and held to the rules after every press
// WHERE DID I SAY THAT?, LIVE (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3). Machina first; Arbor, Flux and Nomad stand. Real presses. Seeded through the app's own seams:
// a Project (The Salt Road) with two Pages (Chapter One, then Chapter Seven, the one she is on) and a Board of People and Places.
//   D1  Feedback carries "This Project" and the door; it lists this Page's People and Places as they come, each with its lines across the Project, and the others under More
//   D2  a name: every line by the Page it is on, the name marked, "3 Lines on 2 Pages", This Page, and what was looked for
//   D3  a press on a line of this Page puts her caret where the line begins, nothing selected, the pressed name on a green tint and her other mentions underlined
//   D4  a press on a line of another Page takes her there, with Back to the Page she left, and the list still open on the name
//   D5  the arrow goes from a name to the list, and from the list to Feedback
//   D6  what she types in the field narrows the list and opens More
//   D7  the Card mark opens her Card on its Board
//   D8  opening the list and a name writes nothing
//   D9  with No AI on, the door and the list still stand
//   D10 the page's words stand where they stood with the list open
//   D11 [theme] the list and a name stand, no name cut short
//   D12 the count is the Names tab's: a first name alone is not counted until it is in Also Called
//   D13 300,000 words open in under 300 ms at the processor slowed four times
//   D19 opening the list changes no value on the document's root: one there restyles every element of her Page (some 400 ms of D13 on a very long one)
//   D14 her Card's picture stands where it has one
//   D15 a Person's own Card carries the row with its count; her lines open under it, and a press goes to the Page with the list on that name
//   D16 the Names tab's Mentions number opens that name's lines
//   D17 a Board of a Page on the Shelf reads its own Page: its Card says what that Page's list says (Fable, Dec 23)
//   D18 on a Card with a face the row runs the Card's whole width (Fable, Dec 23)
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-said-<theme>-<width>-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/where-said-live.mjs   (on the runner; a box turn on this machine)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { withHarness } from '../runtime-verify.mjs';
import { oldSign } from '../menu-at.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 22;
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const ONE = 'Maren Oake came down the quay.\n\nNobody asked Jory where he had been. Jory Oake was late.';
const SEVEN = 'Maren counted the hulls at the Harbour.\n\nAnother line. Jory came along.';
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('studio-place', 'Place'),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.05, 0.05, { cardKind: 'person' }), card('jory', 'Jory Oake\nHer brother.', 0.3, 0.05, { cardKind: 'person', fields: { alsocalled: 'Jory' } }),
  card('harbour', 'Harbour\nShut in winter.', 0.05, 0.3, { cardKind: 'studio-place' }), card('tern', 'Tern Light\nA lamp.', 0.3, 0.3, { cardKind: 'studio-place' }),
];
const ROWS = "Array.from(document.querySelectorAll('[data-said=\"list\"] [data-said-row]')).map((b) => [b.dataset.saidRow, b.querySelector('[data-said-lines]').textContent])";
const LINES = "Array.from(document.querySelectorAll('[data-said=\"card\"] [data-said-group]')).map((g) => [g.querySelector('[data-said-pagename]').textContent, !!g.querySelector('[data-said-thispage]'), Array.from(g.querySelectorAll('[data-said-line]')).map((l) => [l.textContent, Array.from(l.querySelectorAll('.wz-said-name')).map((b) => b.textContent)])])";
const CUT = "Array.from(document.querySelectorAll('[data-said] .wz-said-rowname, [data-said] .wz-said-whoname, [data-said] .wz-said-pagename, [data-said] .wz-said-line')).filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)";
// the page's words up to her caret, as its text nodes give them
const BEFORE = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.focusNode || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return r.toString(); })()";
const RECT = "(() => { const r = document.querySelector('.forward-only-editor')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null; })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const missed = [];
  const __RULES = (await import('../nomad-rules.mjs')).RULES; let __n = 0;
  const __see = async (what) => { try { if ((await app.evalJs("document.documentElement.getAttribute('data-theme')")) !== 'nomad') return; __n += 1; const r = await app.evalJs(__RULES('body')), id = `said-${String(__n).padStart(3, '0')}`; const p = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84 }); (await import('node:fs')).writeFileSync((await import('node:path')).join(FRAMES, `${id}.jpg`), Buffer.from(p.data, 'base64')); console.log(`ROOM ${id} ${what} | true | ${JSON.stringify(r.bad).slice(0, 1200)}`); } catch (e) { console.log('LOST ' + String(e).slice(0, 160)); } };
  const __press = async (sel, wait = 500) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!p) { missed.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const pressLine = (words) => press(`[data-said="card"] [data-said-line][data-w="${words}"]`, 1600);
  const tagLines = () => ev("Array.from(document.querySelectorAll('[data-said-line]')).forEach((b) => b.setAttribute('data-w', b.textContent)); null");
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-said-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const press = async (sel, wait = 500) => { const r = await __press(sel, wait); await __see('after ' + sel); return r; };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async ({ theme = 'nomad', width, height, noAi = false, big = false, story = false, shelf = false }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); ${noAi ? "localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '2026-12-01T00:00:00.000Z' } }));" : ''} null`);
    await fresh();
    const ids = { one: `sd-${tag}-1`, seven: `sd-${tag}-7`, board: `sd-${tag}-b`, loose: `sd-${tag}-l`, looseBoard: `sd-${tag}-lb` };
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Chapter One'); const b = W.wrizoCreateProject('Chapter Seven'); W.wrizoSetProjectDrawer(a.id, d.id); W.wrizoSetProjectDrawer(b.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(ids.one)}, text: ${J(ONE)}, projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.seven)}, text: ${big ? 'Array.from({ length: 3000 }, (_, i) => (i % 30 === 0 ? "Maren counted the hulls at the Harbour. " : "") + "the tide came in under the quay and went out again ".repeat(10) + ".").join("\\n\\n")' : J(SEVEN)}, projectId: b.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.board)}, text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
      ${story ? `W.wrizoPatchProject(b.id, { docSettings: { menuType: 'story' } });
      W.wrizoCreateJournalPage({ id: ${J(ids.looseBoard)}, text: 'Kin', pageType: 'board', projectId: b.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', boxes: ${J([def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), card('jory2', 'Jory Oake\nHer brother, again.', 0.05, 0.05, { cardKind: 'person', fields: { alsocalled: 'Jory' } })])} });` : ''}
      ${shelf ? `const s = W.wrizoCreateProject('A Loose Tale'); W.wrizoPatchProject(s.id, { docSettings: { menuType: 'story' } });
      W.wrizoCreateJournalPage({ id: ${J(ids.loose)}, text: 'Dob rowed out. Nobody saw Dob land.', projectId: s.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.looseBoard)}, text: 'Who', pageType: 'board', projectId: s.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:01.000Z', boxes: ${J([def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), card('dob', 'Dob\nRows.', 0.05, 0.05, { cardKind: 'person' })])} });
      localStorage.setItem('wrizo-mode-page-' + ${J(ids.loose)}, 'drafting');` : ''}
      for (const id of [${J(ids.one)}, ${J(ids.seven)}]) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${shelf ? ids.loose : ids.seven}'); null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    return ids;
  };
  const openBack = async () => {
    if (await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) {
      // Nomad's menus open from its signs or Ctrl+]: the grip isn't drawn there
      if (await ev("document.documentElement.getAttribute('data-theme') === 'nomad'")) {
        for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: ']', code: 'BracketRight', windowsVirtualKeyCode: 221, modifiers: 2 });
        await sleep(1100);
      } else await press('.wz-tutor-grip', 1100);
    }
    // a press on the open menu's own tab shuts it (the joined menus): press it only when Feedback is not already standing
    if (await ev("document.getElementById('wz-tutor-tab-tutor')?.getAttribute('aria-selected') !== 'true' || document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true'")) await press('#wz-tutor-tab-tutor', 700);
    // menus piece D (Dec 25): on a Page the two doors stand in Feedback's "Checks" row, shut until she opens it
    if (await ev("!!document.querySelector('[data-fb-foot=checks] > button[aria-expanded=false]')")) await press('[data-fb-foot=checks] > button[aria-expanded=false]', 500);
  };
  const openList = async () => { await openBack(); await press('[data-said-door]', 900); await until("!!document.querySelector('[data-said=\"list\"]')", 'the list', 8000); };
  const openName = async (name) => { await press(`[data-said="list"] [data-said-row="${name}"]`, 900); await tagLines(); };

  let ids = await open({ width: 2560, height: 1250 });
  await openBack();
  const head = await ev("[document.querySelector('[data-said-doors] .wz-tutor-h')?.textContent ?? null, document.querySelector('[data-said-door]')?.textContent ?? null]");
  const rect = await ev(RECT);
  // (item141: a seam is named only after a settle has stood before it in the file)
  await app.waitFor("typeof window.wrizoFlushNow === 'function'", { label: 'the flush seam' });
  const SAVED = "(() => { window.wrizoFlushNow(); return localStorage.getItem('writer-studio-journal-entries'); })()";
  const saved = await ev(SAVED);
  await press('[data-said-door]', 900);
  const listed = await ev(ROWS);
  const headsIn = await ev("[document.querySelector('[data-said-inpage]')?.textContent ?? null, document.querySelector('[data-said-more]')?.textContent ?? null]");
  await frame('machina-2560-list');
  ok('D1 This Project and the door; this Page\'s People and Places as they come, with their lines across the Project; the others under More',
    J(head) === J(['This Project', 'Where Did I Say That?›']) && J(listed) === J([['Harbour', '1'], ['Jory Oake', '3']]) && /^In This Page 2Lines$/.test(headsIn[0] || '') && /^More in The Salt Road2▸$/.test(headsIn[1] || ''), { head, listed, headsIn });
  ok('D10 the page\'s words stand where they stood with the list open', J(await ev(RECT)) === J(rect) && !!rect, { rect });

  await openName('Jory Oake');
  const lines = await ev(LINES);
  const who = await ev("[document.querySelector('[data-said-who]')?.textContent, document.querySelector('[data-said-count]')?.textContent, document.querySelector('[data-said-looks]')?.textContent]");
  await frame('machina-2560-name');
  // PARKED (Fable, Dec 24, L117: the two Pages are made in one breath and the Project lists the later first, so which stands first turned on whether a millisecond fell between them; the lines are what is asked here). As it stood:
  //>ok('D2 every line by the Page it is on, the name marked, "3 Lines on 2 Pages", This Page, and what was looked for',
  //>J(who) === J(['Jory Oake', '3 Lines on 2 Pages', 'Looks for Jory Oake and Jory. No AI, and nothing is sent.'])
  //>&& J(lines) === J([['Chapter One', false, [['Nobody asked Jory where he had been.', ['Jory']], ['Jory Oake was late.', ['Jory Oake']]]], ['Chapter Seven', true, [['Jory came along.', ['Jory']]]]]), { who, lines });
  ok('D2 every line by the Page it is on, the name marked, "3 Lines on 2 Pages", This Page, and what was looked for',
    J(who) === J(['Jory Oake', '3 Lines on 2 Pages', 'Looks for Jory Oake and Jory. No AI, and nothing is sent.'])
      && J([...lines].sort((a, b) => (a[0] < b[0] ? 1 : -1))) === J([['Chapter One', false, [['Nobody asked Jory where he had been.', ['Jory']], ['Jory Oake was late.', ['Jory Oake']]]], ['Chapter Seven', true, [['Jory came along.', ['Jory']]]]].sort((a, b) => (a[0] < b[0] ? 1 : -1))), { who, lines });
  ok('D8 opening the list and a name writes nothing', saved === await ev(SAVED), {});

  // SUCCESSORS of D3 and D4 (continuity-build-brief-dec23.md: the caret goes where the line begins, and the name is lit on the page). The former lines, verbatim:
//>   await pressLine('Jory came along.');
//>   const here = await ev(BEFORE);
//>   ok('D3 a press on a line of this Page puts her caret just after the name', typeof here === 'string' && here.endsWith('Another line. Jory'), { here });
//>
//>   await pressLine('Jory Oake was late.');
//>   await until(`location.hash.includes(${J(ids.one)}) && !!document.querySelector('[data-said="card"]')`, 'the other Page with the list', 8000);
//>   await sleep(800);
//>   const there = await ev(BEFORE);
//>   const away = await ev("[location.hash, document.querySelector('[data-said-who]')?.textContent ?? null, !!document.querySelector('[data-back-box], [data-return-chip]'), (document.querySelector('[data-back-box], [data-return-chip]')?.getAttribute('aria-label') || '') + ' ' + (document.querySelector('[data-back-box], [data-return-chip]')?.textContent || '')]");
//>   await frame('machina-2560-there');
//>   ok('D4 a press on a line of another Page takes her there, with Back to the Page she left, and the list still open on the name',
//>     away[0].includes(ids.one) && away[1] === 'Jory Oake' && away[2] && typeof there === 'string' && there.endsWith('Jory Oake'), { away, there });
// (Dec 23, 11:50 pm) the green has a pair of names for a dark page too (reorg/greenLight.ts): the lit words are read under either
//> const LIT = "(() => { const h = CSS.highlights; const words = (n) => (h.get(n) ? Array.from(h.get(n)).map((r) => r.toString()) : []); return [words('wz-said-here'), words('wz-said-other'), String(getSelection())]; })()";
  const LIT = "(() => { const h = CSS.highlights; const words = (n) => (h.get(n) ? Array.from(h.get(n)).map((r) => r.toString()) : []); const both = (n) => [...words(n), ...words(n + '-pale')]; return [both('wz-said-here'), both('wz-said-other'), String(getSelection())]; })()";
  await pressLine('Jory came along.');
  const here = await ev(BEFORE), lit = await ev(LIT);
  await frame('machina-2560-pressed');
  ok('D3 a press on a line of this Page puts her caret where the line begins, nothing selected, the pressed name lit', typeof here === 'string' && here.endsWith('Another line. ') && J(lit) === J([['Jory'], [], '']), { here, lit });

  await pressLine('Jory Oake was late.');
  await until(`location.hash.includes(${J(ids.one)}) && !!document.querySelector('[data-said="card"]')`, 'the other Page with the list', 8000);
  await sleep(1200);
  const there = await ev(BEFORE), litThere = await ev(LIT);
  const away = await ev("[location.hash, document.querySelector('[data-said-who]')?.textContent ?? null, !!document.querySelector('[data-back-box], [data-return-chip]')]");
  await frame('machina-2560-there');
  ok('D4 a press on a line of another Page takes her there, with Back to the Page she left, the list still open, her caret where the line begins and the names lit',
    away[0].includes(ids.one) && away[1] === 'Jory Oake' && away[2] && typeof there === 'string' && there.endsWith('had been. ') && J(litThere) === J([['Jory Oake'], ['Jory'], '']), { away, there, litThere });

  await press('[data-said-back]', 700);
  const onList = await ev("!!document.querySelector('[data-said=\"list\"]')");
  await press('[data-said-back]', 700);
  const onFeedback = await ev("[!!document.querySelector('[data-said]'), !!document.querySelector('[data-said-door]')]");
  ok('D5 the arrow goes from a name to the list, and from the list to Feedback', onList && J(onFeedback) === J([false, true]), { onList, onFeedback });

  ids = await open({ width: 1366, height: 768 });
  await openList();
  await press('[data-said-find]', 200);
  await app.type('tern');
  await sleep(500);
  const narrowed = await ev(ROWS);
  ok('D6 what she types narrows the list and opens More', J(narrowed) === J([['Tern Light', '0']]), { narrowed });
  await openName('Tern Light');
  const none = await ev("document.querySelector('[data-said-none]')?.textContent ?? null");
  await press('[data-said-card]', 1800);
  const card1 = await ev(`[location.hash, !!document.querySelector('[data-box-id="tern"]')]`);
  ok('D7 the Card mark opens her Card on its Board (a Card no line names says so)', card1[0].includes(ids.board) && card1[1] && none === 'No lines name Tern Light yet.', { card1, none });

  ids = await open({ width: 1366, height: 768, noAi: true });
  await openList();
  const offAi = await ev(ROWS);
  ok('D9 with No AI on, the door and the list still stand', offAi.length === 2, { offAi });

  for (const [theme, label, width, height] of [['machina', 'machina', 1366, 768], ['plateau', 'arbor', 2560, 1250], ['flux', 'flux', 2560, 1250], ['nomad', 'nomad', 2560, 1250]]) {
    ids = await open({ theme, width, height });
    await openList();
    const rows = await ev(ROWS);
    const cutList = await ev(CUT);
    await frame(`${label}-${width}-list`);
    await openName('Jory Oake');
    const groups = await ev(LINES);
    const cutName = await ev(CUT);
    await frame(`${label}-${width}-name`);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    ok(`D11 [${label} ${width}] the list and a name stand, no name cut short`, worn === theme && rows.length === 2 && groups.length === 2 && cutList.length === 0 && cutName.length === 0, { worn, rows, groups: groups.length, cutList, cutName });
  }
  // D15: the row at the foot of Jory's own Card
  ids = await open({ width: 1366, height: 768 });
  await openList();
  await openName('Jory Oake');
  await press('[data-said-card]', 2200);
  const onCard = await ev("document.querySelector('[data-said-oncard-row]')?.textContent ?? null");
  // D18: the row's width against its Card's
  const wide = await ev("(() => { const r = document.querySelector('[data-said-oncard]'); const card = r && r.closest('.board-popup'); const panel = card && card.querySelector(':scope > .wz-cf-panel'); return card ? { face: card.classList.contains('board-popup--face'), row: Math.round(r.getBoundingClientRect().width), card: Math.round(card.getBoundingClientRect().width), panel: Math.round(panel ? panel.getBoundingClientRect().width : 0) } : null; })()");
  ok('D18 on a Card with a face the row runs the Card\'s whole width (beside its panel)', !!wide && wide.row > (wide.card - wide.panel) * 0.8, { wide });
  await press('[data-said-oncard-row]', 700);
  await ev("Array.from(document.querySelectorAll('[data-said-oncard] [data-said-line]')).forEach((b) => b.setAttribute('data-w', b.textContent)); null");
  const under = await ev("Array.from(document.querySelectorAll('[data-said-oncard] [data-said-line]')).map((l) => l.textContent)");
  await frame('machina-1366-card');
  await press('[data-said-oncard] [data-said-line][data-w="Jory Oake was late."]', 2000);
  await until("!!document.querySelector('[data-said=\"card\"]')", 'the list on the other Page', 10000);
  await sleep(800);
  const landed = await ev("[location.hash, document.querySelector('[data-said-who]')?.textContent ?? null]"), caretAt = await ev(BEFORE);
  ok('D15 a Person\'s own Card carries the row; her lines open under it, and a press goes to the Page with the list on that name',
    onCard === 'Where Did I Say That?3 Lines ▸' && under.length === 3 && landed[0].includes(ids.one) && landed[1] === 'Jory Oake' && typeof caretAt === 'string' && caretAt.endsWith('had been. '), { onCard, under, landed, caretAt });

  // D16: the Names tab's number (the Names tab reads this Page's own Boards; the same name has a Card on Chapter One's too, so the list's row is that one's)
  ids = await open({ width: 1366, height: 768, story: true });
  if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  await press('#wz-sliver-tab-names', 700);
  await until("!!document.querySelector('[data-story-names] [data-said-mentions]')", 'the names', 10000);
  const aim = await ev(`(() => { const e = document.querySelector('[data-name-row="Jory Oake"] [data-said-mentions]'); if (!e) return { button: null, row: document.querySelector('[data-name-row="Jory Oake"]')?.outerHTML.slice(0, 400) ?? null }; const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hit: hit ? hit.tagName + '.' + hit.className : null }; })()`);
  await press('[data-name-row="Jory Oake"] [data-said-mentions]', 1500);
  const door = await ev("[document.querySelector('[data-said-who]')?.textContent ?? null, document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') ?? null]");
  ok('D16 the Names tab\'s Mentions number opens that name\'s lines', J(door) === J(['Jory Oake', 'true']), { door, aim });

  // D17: a Page on the Shelf, and its own Board
  ids = await open({ width: 1366, height: 768, shelf: true });
  await openList();
  const onPage = await ev(ROWS);
  await openName('Dob');
  await press('[data-said-card]', 2200);
  const onShelfCard = await ev("document.querySelector('[data-said-oncard-row]')?.textContent ?? null");
  ok('D17 a Board of a Page on the Shelf reads its own Page: its Card says what the Page\'s list says', J(onPage) === J([['Dob', '2']]) && onShelfCard === 'Where Did I Say That?2 Lines ▸', { onPage, onShelfCard });

  // D12: "Maren" alone is not counted; with "Maren" in Also Called it is, as the Names tab counts
  ids = await open({ width: 1366, height: 768 });
  await openList();
  await press('[data-said-more]', 500);
  const before = Object.fromEntries(await ev(ROWS));
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === ${J(ids.board)}); window.wrizoPatchEntry(e.id, { boxes: e.boxes.map((b) => (b.id === 'maren' ? { ...b, fields: { alsocalled: 'Maren' } } : b)) }); window.wrizoFlushNow(); return null; })()`);
  await press('[data-said-back]', 700);
  await openList();
  await press('[data-said-more]', 500);
  const after = Object.fromEntries(await ev(ROWS));
  ok('D12 the count is the Names tab\'s: a first name alone is counted only once it is in Also Called', before['Maren Oake'] === '1' && after['Maren Oake'] === '2', { before, after });

  // D14: her Card's picture
  const pictured = await ev("Array.from(document.querySelectorAll('[data-said=\"list\"] .wz-said-tile img')).length");
  ok('D14 a Card with no picture shows its letter and no broken picture', pictured === 0 && await ev("Array.from(document.querySelectorAll('[data-said=\"list\"] .wz-said-tile')).every((t) => t.textContent.trim().length === 1)"), { pictured });

  // D13: 300,000 words
  ids = await open({ width: 1366, height: 768, big: true });
  await openBack();
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
  await sleep(600);
  // the menu's own cost on so long a Page: a lens opened (a plain redraw of Feedback), timed the same way
  const own = await ev(`new Promise((done) => { const head = document.querySelector('.wz-lens-head'); if (!head) { done(null); return; } const t0 = performance.now(); head.click(); const look = () => { if (document.querySelector('.wz-lens-prompts')) { done(Math.round(performance.now() - t0)); return; } if (performance.now() - t0 > 20000) { done(-1); return; } requestAnimationFrame(look); }; requestAnimationFrame(look); })`);
  await sleep(1200);
  const rootStyle = () => ev("Object.fromEntries(Array.from(document.documentElement.style).map((n) => [n, document.documentElement.style.getPropertyValue(n)]))");
  await sleep(900);
  const rootBefore = await rootStyle();
  const ms = await ev(`new Promise((done) => { const t0 = performance.now(); document.querySelector('[data-said-door]').click(); const look = () => { if (document.querySelector('[data-said="list"] [data-said-row]')) { done(Math.round(performance.now() - t0)); return; } if (performance.now() - t0 > 20000) { done(-1); return; } requestAnimationFrame(look); }; requestAnimationFrame(look); })`);
  await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
  await sleep(900);   // what follows the list by a frame or by the 400 ms look (the drawers' measures)
  const rootAfter = await rootStyle();
  const rootChanged = [...new Set([...Object.keys(rootBefore), ...Object.keys(rootAfter)])].filter((n) => rootBefore[n] !== rootAfter[n]).map((n) => [n, rootBefore[n] ?? null, rootAfter[n] ?? null]);
  ok('D19 opening the list changes no value on the document\'s root', rootChanged.length === 0, { rootChanged });
  const words = await ev("document.querySelector('.forward-only-editor').textContent.split(/\\s+/).filter(Boolean).length");
  const parts = await ev("document.querySelector('[data-said=\"list\"]')?.dataset.ms ?? null");
  ok('D13 300,000 words open in under 300 ms with the processor slowed four times', ms >= 0 && ms < 300, { ms, words, readAndCount: parts, aLensOpenedTheSameWay: own });
  if (missed.length) console.log(`MISSED PRESSES  ${J(missed)}`);
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nWHERE-SAID-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
