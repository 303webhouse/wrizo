// THE CONTINUITY CHECK'S SCREEN, LIVE (MOBILE-B; Fable, Dec 23, 8:48 pm; continuity-build-brief-dec23.md part 2; the Wrizors' frames wrizors-dec23-continuity 2 to 8). Real presses. Seeded through the app's own seams:
// a Project (The Salt Road) with two Pages (Chapter One, and Chapter Seven, the one she is on) and Boards of People and a Map. THE ROAD IS A STAND-IN on the window (store/continuityRoad.ts): it records
// what it is handed and answers as told; nothing is sent anywhere.
//   K1  with no road there is no door (no dead button)
//   K2  Feedback carries Continuity Check above Where Did I Say That?; before she presses: what is sent, to whom, what is kept; nothing is sent yet
//   K3  Check asks her to agree first; agreed, it is sent once: her Page's words and exactly the Cards counted
//   K4  the pairs: asked, counted, under their kinds, her own lines with where they stand, a kind the guard does not know dropped; the foot says what was read
//   K5  a press on a Page line lights it on the page, the kind in the margin
//   K6  Both Right takes the pair away and it is kept with the Project; its own way back brings it
//   K7  when she changes a line of a pair, the pair leaves by itself, two seconds after she stops
//   K8  the pairs wait while she visits a Card, and go when she opens another Page
//   K9  with No AI on there is no door
//   K10 nothing found, said
//   K11 no Cards, said, and nothing is sent
//   K12 the road refuses: said, and nothing is kept
//   K13 her page's words stand where they stood with the check open
//   K14 as the pictures have it: the Page's mark can be seen on its white row; a Card's strip carries its picture, or its letter where it has none
//   K15 the foot stands at the menu's foot, before she presses and after
//   K17 [theme] what she reads is readable (4.5 or better) on the Page's paper and on a Card, with the Page's tone light and dark
//   K19 each kind stands in the sheet's margin, past her words, where a Comment's number stands, and under the number where both are on one line (Fable, Dec 23, 11:33 pm)
//   K18 a scroll does not look her lines up again, and each kind stays beside its line (Fable, Dec 23, 11:13 pm)
//   K16 a Page longer than one press can read (the road's own cap), or with no words, is said before anything is sent
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-continuity-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/continuity-screen-live.mjs   (on the runner; a box turn on this machine)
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

const ONE = 'Jory Oake came home on the salt barge with one boot.';
const SEVEN = 'Her younger brother Jory was late, as usual.\n\nDob had brought them down from the Ford and wanted paying.';
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const PEOPLE = [
  def('person', 'Person', [{ id: 'born', name: 'Born', type: 'text' }]),
  card('jory', 'Jory Oake\nHer brother.', 0.05, 0.05, { cardKind: 'person', fields: { born: 'Ledger 389' } }),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.3, 0.05, { cardKind: 'person', fields: { born: 'Ledger 391' } }),
];
const MAP = [def('studio-place', 'Place'), card('ford', 'Orrin’s Ford\nA day upriver on the Sele.', 0.05, 0.05, { cardKind: 'studio-place' })];
const LINE_KIN = 'Her younger brother Jory was late, as usual.', LINE_NAME = 'Dob had brought them down from the Ford and wanted paying.';
const ANSWER = { ok: true, raw: { pairs: [
  { kind: 'Kin', lines: [LINE_KIN, 'Born: Ledger 389', 'Born: Ledger 391'] },
  { kind: 'Name', lines: [LINE_NAME, 'A day upriver on the Sele.'] },
  { kind: 'Mood', lines: [LINE_NAME, 'Keeps the harbour.'] },
], note: 'MORE' } };
const STRIPS = "Array.from(document.querySelectorAll('[data-cc-pair]')).map((p) => [p.querySelector('[data-cc-kind]').textContent, Array.from(p.querySelectorAll('[data-cc-place]')).map((s) => [s.querySelector('[data-cc-where]').textContent, s.querySelector('[data-cc-line]').textContent])])";
const TEXT = (sel) => `document.querySelector(${J(sel)})?.textContent ?? null`;
const RECT = "(() => { const r = document.querySelector('.forward-only-editor')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null; })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const missed = [];
  const press = async (sel, wait = 500) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!p) { missed.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-continuity-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async ({ width = 1366, height = 768, noAi = false, road = true, cards = true, answer = ANSWER, words = SEVEN, theme = null, marks = null } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); ${noAi ? "localStorage.setItem('wrizo-reorg-prefs', JSON.stringify({ noAi: { on: true, at: '2026-12-01T00:00:00.000Z' } }));" : ''} null`);
    await fresh();
    const ids = { one: `cc-${tag}-1`, seven: `cc-${tag}-7`, people: `cc-${tag}-p`, map: `cc-${tag}-m` };
    await ev(`(() => { const W = window; const d = W.wrizoCreateDrawer('The Salt Road'); const a = W.wrizoCreateProject('Chapter One'); const b = W.wrizoCreateProject('Chapter Seven'); W.wrizoSetProjectDrawer(a.id, d.id); W.wrizoSetProjectDrawer(b.id, d.id);
      W.wrizoCreateJournalPage({ id: ${J(ids.one)}, text: ${J(ONE)}, projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids.seven)}, text: ${J(words)}, projectId: b.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
      ${cards ? `W.wrizoCreateJournalPage({ id: ${J(ids.people)}, text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(PEOPLE)} });
      W.wrizoCreateJournalPage({ id: ${J(ids.map)}, text: 'Map', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:01.000Z', boxes: ${J(MAP)} });` : ''}
      ${cards ? '' : "W.wrizoPatchProject(b.id, { docSettings: { menuType: 'story' } });"}
      ${marks ? `W.wrizoPatchEntry(${J(ids.seven)}, { pageSettings: { marks: ${J(marks)} } });` : ''}
      for (const id of [${J(ids.one)}, ${J(ids.seven)}]) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
      W.wrizoFlushNow(); return null; })()`);
    await ev(`${theme ? `window.wrizoTheme.set(${J(theme)}); ` : ''}history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids.seven}'); null`);
    await fresh();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 }).then(() => true, () => false);
    await sleep(1500);
    // the road this check stands in for the server's, put up once the page has settled (item141's rule; Fable, Dec 24)
    if (road) await ev(`window.wrizoContinuityRoad = { calls: [], store: {}, ask(s) { this.calls.push(s); return Promise.resolve(window.__answer); }, kept(p) { return this.store[p] || []; }, keep(p, k) { this.store[p] = k; } }; null; window.__answer = ${J(answer)}; null`);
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
  const calls = () => ev("window.wrizoContinuityRoad ? window.wrizoContinuityRoad.calls.length : -1");
  const check = async () => { await press('[data-cc-check]', 500); if (await ev("!!document.querySelector('[data-tutor-agree]')")) await press('[data-tutor-agree-yes]', 1200); else await sleep(700); };

  await open({ road: false });
  await openBack();
  const bare = await ev("[!!document.querySelector('[data-cc-door]'), !!document.querySelector('[data-said-door]')]");
  // SUPERSEDED (TRUST, Dec 23: the Continuity Check turns on; the notice is dated December 24). The original, verbatim:
  //>ok('K1 with no road there is no door', J(bare) === J([false, true]), { bare });
  ok('K1 [successor] with no stand-in, TRUST\'s own road is there and draws the door', J(bare) === J([true, true]), { bare });

  let ids = await open({ width: 2560, height: 1250 });
  await openBack();
  const doors = await ev("Array.from(document.querySelectorAll('[data-said-doors] button')).map((b) => b.querySelector('span')?.textContent ?? '')");
  const rect = await ev(RECT);
  await press('[data-cc-door]', 900);
  const before = await ev("({ sends: Array.from(document.querySelectorAll('[data-cc-send]')).map((r) => r.textContent), total: document.querySelector('[data-cc-total]')?.textContent ?? null, to: document.querySelector('[data-cc-to]')?.textContent ?? null, keeps: document.querySelector('[data-cc-keeps]')?.textContent ?? null })");
  await frame('2560-before');
  // how far the foot's lower edge stands above the panel's, and how dark the Page row's mark is on its white
  const FOOT = "(() => { const f = document.querySelector('[data-cc] .wz-cc-foot'), p = document.querySelector('.wz-tutor-panel'); return f && p ? Math.round(p.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom) : null; })()";
  const mark = await ev("(() => { const t = document.querySelector('[data-cc-send] .wz-said-tile'); if (!t) return null; const c = getComputedStyle(t).color.match(/[0-9.]+/g).map(Number); return Math.round((c[0] + c[1] + c[2]) / 3); })()");
  const footBefore = await ev(FOOT);
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('K2 the door above Where Did I Say That?; before she presses: what is sent, to whom, what is kept; nothing sent', J(doors) === J(['Continuity Check', 'Where Did I Say That?']) && J(before.sends) === J(['Chapter Seven19 Words', 'People2 Cards', 'Map1 Card']) && before.total === '3 Cards, with their words and fields.' && /DeepSeek/.test(before.to || '') && /China/.test(before.to || '') && before.keeps === 'KeepsOnly which pairs you mark Both Right' && await calls() === 0, { doors, before });
  ok('K2 the door above Where Did I Say That?; before she presses: what is sent, to whom, what is kept; nothing sent', J(doors) === J(['Continuity Check', 'Where Did I Say That?']) && J(before.sends) === J(['Chapter Seven19 Words', 'People2 Notes', 'Map1 Note']) && before.total === '3 Notes, with their words and fields.' && /DeepSeek/.test(before.to || '') && /China/.test(before.to || '') && before.keeps === 'KeepsOnly which pairs you mark Both Right' && await calls() === 0, { doors, before });
  ok('K13 her page\'s words stand where they stood with the check open', J(await ev(RECT)) === J(rect) && !!rect, { rect });
  await press('[data-cc-check]', 700);
  const asked = await ev("[!!document.querySelector('[data-tutor-agree]'), window.wrizoContinuityRoad.calls.length]");
  await press('[data-tutor-agree-yes]', 1500);
  const sent = await ev("window.wrizoContinuityRoad.calls.map((c) => [c.page.map((s) => s.text), c.cards])");
  ok('K3 Check asks her to agree first; agreed, it is sent once: her Page\'s words and exactly the Cards counted', J(asked) === J([true, 0]) && sent.length === 1 && J(sent[0][0]) === J([SEVEN]) && sent[0][1].length === 3 && sent[0][1].some((t) => t.includes('Born: Ledger 389')), { asked, sent });

  const strips = await ev(STRIPS), head = await ev(TEXT('[data-cc-head]')), foot = await ev(TEXT('[data-cc-foot]'));
  await frame('2560-pairs');
  const footAfter = await ev(FOOT);
  const tiles = await ev("Array.from(document.querySelectorAll('[data-cc-pair] [data-cc-place]')).map((s) => s.querySelector('.wz-said-tile')?.textContent.trim() || (s.querySelector('.wz-said-tile svg') ? 'mark' : ''))");
  ok('K14 the Page\'s mark can be seen on its white row; a Card\'s strip carries its letter where it has no picture', typeof mark === 'number' && mark < 110 && J(tiles) === J(['mark', 'J', 'M', 'mark', 'O']), { mark, tiles });
  ok('K15 the foot stands at the menu\'s foot, before she presses and after', footBefore !== null && footAfter !== null && Math.abs(footBefore) <= 24 && Math.abs(footAfter) <= 24, { footBefore, footAfter });
  ok('K4 the pairs: asked, counted, under their kinds, her own lines with where they stand; an unknown kind dropped; the foot says what was read',
    J(strips) === J([['Kin', [['Chapter Seven', LINE_KIN], ['People · Jory Oake · Born', 'Ledger 389'], ['People · Maren Oake · Born', 'Ledger 391']]], ['Name', [['Chapter Seven', LINE_NAME], ['Map · Orrin’s Ford', 'A day upriver on the Sele.']]]])
      // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
      //> && /Asked/.test(head || '') && /2 Pairs/.test(head || '') && /Chapter Seven and 3 Cards, read by AI\./.test(foot || '') && /It can miss things\./.test(foot || ''), { strips, head, foot });
      && /Asked/.test(head || '') && /2 Pairs/.test(head || '') && /Chapter Seven and 3 Notes, read by AI\./.test(foot || '') && /It can miss things\./.test(foot || ''), { strips, head, foot });

  await press('[data-cc-pair] [data-cc-place]', 1200);
  // SUCCESSOR (Fable, Dec 23, 11:46 pm: the lights wear the app's own names through reorg/greenLight.ts, a pair for a dark page). The former line, verbatim:
  //> const lit = await ev("({ here: Array.from(CSS.highlights.get('wz-cc-here') || []).map((r) => r.toString()), other: Array.from(CSS.highlights.get('wz-cc-other') || []).map((r) => r.toString()), margin: Array.from(document.querySelectorAll('[data-cc-margin]')).map((m) => m.textContent) })");
  const lit = await ev("({ here: ['wz-said-here', 'wz-said-here-pale'].flatMap((n) => Array.from(CSS.highlights.get(n) || []).map((r) => r.toString())), other: ['wz-said-other', 'wz-said-other-pale'].flatMap((n) => Array.from(CSS.highlights.get(n) || []).map((r) => r.toString())), margin: Array.from(document.querySelectorAll('[data-cc-margin]')).map((m) => m.textContent) })");
  await frame('2560-lit');
  ok('K5 a press on a Page line lights it on the page, the kind in the margin', J(lit.here) === J([LINE_KIN]) && J(lit.other) === J([LINE_NAME]) && J(lit.margin) === J(['Kin', 'Name']), lit);

  await press('[data-cc-pair] [data-cc-both]', 900);
  const after = await ev(STRIPS), kept = await ev("Object.values(window.wrizoContinuityRoad.store)[0]?.map((k) => [k.kind, k.cleared, k.lines.length]) ?? null"), fold = await ev(TEXT('[data-cc-kept-head]'));
  await press('[data-cc-kept-head]', 500);
  await frame('2560-kept');
  await press('[data-cc-back-one]', 900);
  const back = await ev(STRIPS);
  ok('K6 Both Right takes the pair away and it is kept with the Project; its own way back brings it',
    after.length === 1 && after[0][0] === 'Name' && J(kept) === J([['kin', true, 3]]) && /Both Right\s*1/.test(fold || '') && back.length === 2, { after, kept, fold, back: back.length });

  // K7: she changes the Name pair's line
  // her caret inside the Name pair's line, and a word written there
  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) { const at = t.data.indexOf('wanted'); if (at >= 0) { getSelection().setBaseAndExtent(t, at + 6, t, at + 6); return true; } } return false; })()");
  await app.type(' more');
  await sleep(3600);
  const changed = await ev(STRIPS);
  ok('K7 when she changes a line of a pair, the pair leaves by itself', changed.length === 1 && changed[0][0] === 'Kin', { changed });

  // K8: to a Card and back, then another Page (the pointer moves first: her typing had quieted the chrome)
  await app.mouseMove(300, 300); await sleep(900);
  await openBack();
  await press('[data-cc-pair] [data-cc-place]:nth-of-type(2)', 2200);
  const onBoard = await ev("[location.hash, !!document.querySelector('[data-box-id=\"jory\"]')]");
  await ev('history.back(); null'); await sleep(2200);
  await app.mouseMove(320, 320); await sleep(700);
  await openBack();
  if (!(await ev("!!document.querySelector('[data-cc-pair]')"))) await press('[data-cc-door]', 900);
  const waited = await ev(STRIPS);
  await ev(`location.hash = '#/page/${ids.one}'; null`); await sleep(2500);
  await app.mouseMove(340, 340); await sleep(700);
  await openBack();
  const elsewhere = await ev("[!!document.querySelector('[data-cc-pair]'), !!document.querySelector('[data-cc-door]')]");
  ok('K8 the pairs wait while she visits a Card, and go when she opens another Page', onBoard[0].includes(ids.people) && onBoard[1] && waited.length === 1 && J(elsewhere) === J([false, true]), { onBoard, waited: waited.length, elsewhere, missed: missed.slice(-6) });

  await open({ noAi: true });
  await openBack();
  const off = await ev("[!!document.querySelector('[data-cc-door]'), !!document.querySelector('[data-said-door]')]");
  ok('K9 with No AI on there is no door', J(off) === J([false, true]), { off });

  await open({ answer: { ok: true, raw: { pairs: [] } } });
  await openBack();
  await press('[data-cc-door]', 900);
  await check();
  const none = await ev(TEXT('[data-cc-none]'));
  await frame('1366-nothing');
  ok('K10 nothing found, said', none === 'No lines were found that disagree.', { none });

  await open({ cards: false });
  await openBack();
  await press('[data-cc-door]', 900);
  const bareSay = await ev(TEXT('[data-cc-nocards]'));
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
  //> ok('K11 no Cards, said, and nothing is sent', /No Cards yet in The Salt Road\./.test(bareSay || '') && /Nothing was sent\./.test(bareSay || '') && await ev("!document.querySelector('[data-cc-check]')") && await calls() === 0, { bareSay });
  ok('K11 no Cards, said, and nothing is sent', /No Notes yet in The Salt Road\./.test(bareSay || '') && /Nothing was sent\./.test(bareSay || '') && await ev("!document.querySelector('[data-cc-check]')") && await calls() === 0, { bareSay });

  // K17: every word of hers in the strips, against what stands behind it
  const READ = `(() => {
    const rgb = (c) => { const m = c.match(/[0-9.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); return c.startsWith('color(') ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : [v[0], v[1], v[2], v[3] ?? 1]; };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const ground = (el) => { const stack = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } let g = [128, 128, 128, 1]; for (const c of stack.reverse()) g = over(c, g); return g; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    return Array.from(document.querySelectorAll('[data-cc-line], [data-cc-where]')).map((el) => { const g = ground(el), t = over(rgb(getComputedStyle(el).color), g); const a = lum(t) + 0.05, b = lum(g) + 0.05; return [el.closest('.wz-cc-page') ? 'page' : 'card', el.hasAttribute('data-cc-line') ? 'line' : 'where', Math.round((Math.max(a, b) / Math.min(a, b)) * 100) / 100]; });
  })()`;
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await open({ width: 2560, height: 1250, theme });
    await openBack();
    await press('[data-cc-door]', 900);
    await check();
    const low = [];
    let seen = 0;
    for (const tone of [null, 'light', 'dark']) {
      if (tone) { await ev(`document.documentElement.setAttribute('data-page', ${J(tone)}); null`); await sleep(500); }
      const all = await ev(READ);
      seen += all.length;
      for (const [where, what, ratio] of all) if (ratio < 4.5) low.push([tone ?? 'as it comes', where, what, ratio]);
      if (tone === 'dark') await frame(`${theme}-dark-page`);
    }
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    ok(`K17 [${theme}] what she reads is readable on the Page's paper and on a Card, with the Page's tone light and dark`, worn === theme && seen >= 30 && low.length === 0, { worn, seen, low: low.slice(0, 8) });
  }

  const said = [];
  for (const words of ['the tide came in under the quay and went out again. '.repeat(2400), '   ']) {
    await open({ words });
    await openBack();
    await press('[data-cc-door]', 900);
    await app.waitFor("!!window.wrizoContinuityRoad && !!document.querySelector('[data-cc-cannot]')", { label: 'the reason', timeout: 8000 }).then(() => true, () => false);
    said.push(await ev("[document.querySelector('[data-cc-cannot]')?.textContent ?? null, !!document.querySelector('[data-cc-check]'), window.wrizoContinuityRoad.calls.length]"));
  }
  await frame('1366-toomuch');
  ok('K16 a Page longer than one press can read, or with no words, is said before anything is sent', J(said) === J([['This Page is more than one press can read.', false, 0], ['This Page has no words yet.', false, 0]]), { said });

  // K19: her first line carries a Comment
  await open({ width: 2560, height: 1250, marks: [{ id: 'cm1', q: 'younger', pre: 'Her ', post: ' brother Jory was late, ', c: 1, note: 'a note', at: '2026-12-23T10:00:00.000Z', h: 4 }] });
  await openBack();
  await press('[data-cc-door]', 900);
  await check();
  await sleep(800);
  const beside = await ev("(() => { const ed = document.querySelector('.forward-only-editor'); const col = ed.getBoundingClientRect().right - (parseFloat(getComputedStyle(ed).paddingRight) || 0); const box = (e) => { const r = e.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), bottom: Math.round(r.bottom) }; }; const n = document.querySelector('[data-mark-number]'); return { col: Math.round(col), number: n ? box(n) : null, words: Array.from(document.querySelectorAll('[data-cc-margin]'), (s) => Object.assign({ word: s.textContent }, box(s))) }; })()");
  await frame('2560-margin');
  ok('K19 each kind stands in the sheet\'s margin, past her words, and under a Comment\'s number where both are on one line',
    !!beside.number && beside.words.length === 2 && beside.words.every((w) => w.left >= beside.col) && beside.words[0].top >= beside.number.bottom && beside.words[0].top - beside.number.bottom <= 10 && Math.abs(beside.words[0].left - beside.number.left) <= 2, beside);

  // K18: a long Page, scrolled
  await open({ words: SEVEN + '\n\nThe tide came in under the quay.'.repeat(80) });
  await openBack();
  await press('[data-cc-door]', 900);
  await check();
  // SUCCESSOR (Fable, Dec 23, 11:46 pm: the lights wear the app's own names through reorg/greenLight.ts, a pair for a dark page). The former line, verbatim:
  //> const where = () => ev("(() => { const m = document.querySelector('[data-cc-margin]'); const r = Array.from(CSS.highlights.get('wz-cc-other') || [])[0]; return m && r ? { mark: Math.round(m.getBoundingClientRect().top), line: Math.round(r.getBoundingClientRect().top), finds: document.querySelector('.wz-cc-margin').dataset.ccFinds } : null; })()");
  const where = () => ev("(() => { const m = document.querySelector('[data-cc-margin]'); const r = ['wz-said-other', 'wz-said-other-pale'].flatMap((n) => Array.from(CSS.highlights.get(n) || []))[0]; return m && r ? { mark: Math.round(m.getBoundingClientRect().top), line: Math.round(r.getBoundingClientRect().top), finds: document.querySelector('.wz-cc-margin').dataset.ccFinds } : null; })()");
  // the long Page opens at her caret, near its end: her first lines are brought into view first, since a kind stands only beside a line that can be seen
  await ev("(() => { let e = document.querySelector('.forward-only-editor'); while (e && !(e.scrollHeight > e.clientHeight + 100 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; (e || document.scrollingElement).scrollTop = 0; return null; })()");
  await sleep(800);
  const was = await where();
  const scrolled = await ev("(() => { let e = document.querySelector('.forward-only-editor'); while (e && !(e.scrollHeight > e.clientHeight + 100 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement; const box = e || document.scrollingElement; const top = box.scrollTop; for (let i = 1; i <= 8; i += 1) box.scrollTop = top + i * 5; return [box.className || box.tagName, box.scrollTop - top]; })()");
  await sleep(800);
  const now = await where();
  ok('K18 a scroll does not look her lines up again, and each kind stays beside its line', !!was && !!now && scrolled[1] > 0 && now.line < was.line && Math.abs(was.mark - was.line) <= 8 && Math.abs(now.mark - now.line) <= 8 && now.finds === was.finds, { was, now, scrolled });

  await open({ answer: { ok: false, why: 'error' } });
  await openBack();
  await press('[data-cc-door]', 900);
  await check();
  await app.waitFor("!!window.wrizoContinuityRoad && !!document.querySelector('[data-cc-why]')", { label: 'the refusal', timeout: 8000 }).then(() => true, () => false);
  const failed_ = await ev(TEXT('[data-cc-why]'));
  const nothingKept = await ev("Object.keys(window.wrizoContinuityRoad.store).length");
  ok('K12 the road refuses: said, and nothing is kept', /could not answer/.test(failed_ || '') && nothingKept === 0, { failed_, nothingKept });
  if (missed.length) console.log(`MISSED PRESSES  ${J(missed)}`);
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nCONTINUITY-SCREEN-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
