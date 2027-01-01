// THE SCREENPLAY'S NAMES (TUTOR-B; Fable, Dec 22, 7:26 pm, script-menus-brief-dec22.md section 2; the Wrizors' pictures menus-r2-03, 04 and 05). The real app, a real pointer. The counts below are worked out by hand
// from the script seeded here, not asked of the app's own counter.
//   NM1  a script's Front tabs read Elements, Names, Scenes
//   NM2  characters by most speeches, then places by most scenes, each head with its count; columns Scenes and Speeches; equal counts in the order she met them; the whole script, all three Sections
//   NM3  counted when the tab opens, and again two seconds after she stops: never on a key
//   NM4  a press on a name goes to the next place it appears, from her caret on and round to the start, in another Section too, and puts her caret there
//   NM5  a row's marks show under the pointer: the next place; her Card only where a Board of this Project has one by that name ("The" doesn't count); no Rename mark
//   NM6  her Card opens on its Board, and Back brings her to the script
//   NM7  at 1366 the marks take the counts' place
//   NM8  a script with no names says so
//   NM9  a 120-page script is counted in 8 ms or less (the number is printed)
//   NM11 at rest every name has 60 px or more, in ordinary weight, bold under the pointer; the two heads stand whole and 12 px or more apart; Find stands at the menu's foot: every theme, both widths
//   NM10 the words read 4.5 to 1 or better in every theme by day and by night, and opening Names moves nothing on the page
// RED on the tree without the build. Run (from apps/desktop; dist-web built; needs a box turn on the PC):  node scripts/harness/script-names-dec22.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls twice.'], ['character', 'MARA'], ['dialogue', 'Nine in. I was told eight.'], ['character', 'HARBOURMASTER'], ['dialogue', 'Then somebody was told wrong.'],
  ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.'], ['character', 'JORY'], ['dialogue', 'Count again.'], ['character', 'MARA (V.O.)'], ['dialogue', 'I did.']];
const S2 = [['scene', 'EXT. QUAY - NIGHT'], ['character', 'MARA'], ['dialogue', 'Eight.'], ['character', 'JORY'], ['paren', '(quiet)'], ['dialogue', 'Nine.']];
const S3 = [['scene', 'INT. FERRY DECK - DAY'], ['character', 'OSSE'], ['dialogue', 'You do not count a boat that does not want counting.'], ['character', 'MARA'], ['dialogue', 'I do.']];
const CHARS = [['MARA', 4, 4], ['JORY', 2, 2], ['HARBOURMASTER', 1, 1], ['OSSE', 1, 1]];   // name, scenes, speeches
const PLACES = [['QUAY', 2], ['HARBOUR OFFICE', 1], ['FERRY DECK', 1]];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};
const MEASURE = `window.__ratio = (el) => {
  if (!el) return 0;
  const parse = (s) => { let m = /rgba?\\(([^)]+)\\)/.exec(s); if (m) { const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = /color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.e-]+))?\\)/.exec(s); return m ? [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : Number(m[4])] : [0, 0, 0, 0]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const stack = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] >= 1) break; }
  let bg = [255, 255, 255, 1]; for (let i = stack.length - 1; i >= 0; i -= 1) bg = over(stack[i], bg);
  const fg = over(parse(getComputedStyle(el).color), bg);
  const lum = (c) => [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
}; null`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 400) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await at(sel); if (!p) { unreached.push(sel); return false; } await mouse(p.x, p.y); await sleep(wait); return true; };
  const hover = async (sel) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(300); return true; };
  const onLine = async (i) => {
    const p = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects(); const last = q[q.length - 1] || e.getBoundingClientRect(); return { x: Math.round(last.right + 2), y: Math.round(last.top + last.height / 2) }; })()`);
    if (!p) { unreached.push('line ' + i); return false; }
    await mouse(p.x, p.y); await sleep(350); return true;
  };
  const where = () => ev("(() => { const e = document.querySelector('.script-el-active'); return e ? { page: location.hash.replace('#/page/', ''), i: Number(e.dataset.docIndex), text: e.textContent, focused: document.activeElement === e } : null; })()");
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
  //> const names = () => ev(`(() => { const list = (head) => [...document.querySelectorAll('[data-names-head="' + head + '"] [data-name-row]')].map((r) => [r.getAttribute('data-name-row'), ...[...r.querySelectorAll('[data-name-scenes], [data-name-speeches]')].map((c) => Number(c.textContent))]);
  //>   const count = (head) => Number(document.querySelector('[data-names-head="' + head + '"] [data-names-count]')?.textContent || -1);
  //>   return { characters: list('characters'), locations: list('locations'), heads: [count('characters'), count('locations')], cols: [...document.querySelectorAll('[data-names-col]')].map((c) => c.textContent.trim()) }; })()`);
  const names = () => ev(`(() => { const rows = (h) => [...document.querySelectorAll('[data-script-names] ' + h + ' [data-name-row]')].map((r) => [r.getAttribute('data-name-row'), Number(r.dataset.mentions)]);
    return { here: [...document.querySelectorAll('[data-script-names] [data-cast-here] [data-name-row]')].map((r) => [r.getAttribute('data-name-row'), r.querySelector('.wz-cast-lines')?.textContent]), rest: rows('.wz-cast-rest'), locations: rows('[data-names-head="locations"]') }; })()`);
  const counts = () => ev("Number(document.querySelector('[data-script-names]')?.getAttribute('data-counts') || 0)");
  const marks = (name) => ev(`(() => { const r = document.querySelector('[data-name-row="${name}"]'); if (!r) return null; return { marks: [...r.querySelectorAll('[data-mark]')].filter((m) => m.getClientRects().length && getComputedStyle(m).visibility !== 'hidden').map((m) => m.dataset.mark), counts: [...r.querySelectorAll('[data-name-scenes], [data-name-speeches]')].filter((c) => c.getClientRects().length && getComputedStyle(c).visibility !== 'hidden').length }; })()`);
  const sheet = () => ev("(() => { const r = document.querySelector('.script-sheet')?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : null; })()");
  // NOMAD'S SCRIPT PAGE HAS NO EDGE HANDLES (NOMAD's script-page; Fable, Dec 22, 10:34 pm): its menus open from the points of light. Whichever door the page shows is the one pressed.
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const openMenu = async () => { if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900); };
  // PARKED 2026-12-25 (MOBILE-B: a press on the open menu's own tab shuts it now, piece A, meant). As it stood, verbatim; the live successor below:
  //> const namesTab = async () => { await openMenu(); await press('#wz-sliver-tab-names', 800); };
  const namesTab = async () => { await openMenu(); if (await ev("document.querySelector('#wz-sliver-tab-names')?.getAttribute('aria-selected') !== 'true'")) await press('#wz-sliver-tab-names', 800); else await sleep(300); };

  // A LOOK STARTS ON A DOCUMENT OF ITS OWN, AND IS SEEDED ONLY ONCE THAT DOCUMENT HAS SIGNED IN. goto() only sleeps, so a reload() after it could take goto's late load for its own and seed a document about to be replaced.
  // Every boot leaves a line (its address, the Pages storage held, whether it had signed in), printed with a page that did not open.
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "try { const log = JSON.parse(sessionStorage.getItem('wz-boots') || '[]'); log.push([location.search + location.hash, JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => e.id).join(' '), !!localStorage.getItem('wz.owner')]); sessionStorage.setItem('wz-boots', JSON.stringify(log.slice(-5))); } catch {}" });
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', room = null, page = 'dark', width = 2560, height = 1250, rows = null } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);   // off the last Page first, so its flush does not write over the cleared storage
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const secs = rows ? [rows] : [S1, S2, S3];
    const ids = secs.map((_, k) => `sn-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      ${secs.map((r, k) => `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))} });`).join('\n')}
      ${rows ? '' : `W.wrizoCreateJournalPage({ id: 'sn-${tag}-b', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: [
        { id: 'sn-mara', kind: 'text', text: 'Mara\\nCounts twice.', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1 }, { id: 'sn-quay', kind: 'text', text: 'The Quay\\nNine berths.', x: 0.35, y: 0.05, w: 0.2, h: 0.1, z: 2 } ] });`}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.wz-sliver-grip, .nomad-door') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(`${theme} ${width}: ` + await ev("location.href.replace(location.origin, '') + ' | splash ' + !!document.querySelector('.wz-splash') + ' | grip ' + !!document.querySelector('.wz-sliver-grip') + ' | line ' + !!document.querySelector('.script-sheet .script-el') + ' | ' + (document.body?.innerText || '').replace(/\\s+/g, ' ').slice(0, 140) + ' | boots ' + sessionStorage.getItem('wz-boots')"));
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(1500);
    return { ids, board: `sn-${tag}-b` };
  };

  // ---- NM1, NM2, NM3, NM4 ----
  const world = await open();
  await onLine(1);
  await openMenu();
  const tabWords = await ev("[...document.querySelectorAll('[role=\"tab\"][id^=\"wz-sliver-tab-\"]')].map((b) => b.textContent.trim())");
  ok('NM1 a script\'s Front tabs read Elements, Names, Scenes', J(tabWords) === J(['Elements', 'Names', 'Scenes']), tabWords);
  await namesTab();
  const v = await names();
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
  //> ok('NM2 characters by most speeches, places by most scenes, heads counted, Scenes and Speeches columns, ties in the order met, all three Sections', J(v.characters) === J(CHARS) && J(v.locations) === J(PLACES) && J(v.heads) === J([4, 3]) && J(v.cols) === J(['Scenes', 'Speeches', 'Scenes']), v);
  ok('NM2 who speaks in this Section stands with their lines, the rest wait; places by most scenes; all three Sections counted', J(v.here) === J([['MARA', '2 lines here'], ['JORY', '1 line here'], ['HARBOURMASTER', '1 line here']]) && J(v.rest) === J([['OSSE', 1]]) && J(v.locations) === J(PLACES), v);
  const c0 = await counts();
  await onLine(11);
  for (const ch of ' And the tally on the glass says nine again, whatever she was told on the quay this morning.') await app.cdp('Input.insertText', { text: ch });
  const during = await counts();
  await sleep(3000);
  const after = await counts();
  ok('NM3 counted when the tab opens (once), not on a key, and once more two seconds after she stops', c0 === 1 && during === c0 && after === c0 + 1, { c0, during, after });

  await onLine(1);
  const seen = [];
  for (let k = 0; k < 5; k++) { await press('[data-name-row="MARA"] [data-name]', 1200); const w = await where(); seen.push(w ? `${world.ids.indexOf(w.page)}:${w.i}` : null); }
  ok('NM4 MARA, pressed five times from line two of the first Section: her cues in turn (another Section too), then round to the start, the caret there each time', J(seen) === J(['0:2', '0:10', '1:1', '2:3', '0:2']) && (await where())?.focused === true, { seen, last: await where() });

  // ---- NM5, NM6 ----
  await namesTab();
  await hover('[data-name-row="MARA"] [data-name]');
  const mara = await marks('MARA');
  await hover('[data-name-row="JORY"] [data-name]');
  const jory = await marks('JORY');
  await hover('[data-name-row="QUAY"] [data-name]');
  const quay = await marks('QUAY');
  // PARKED (SCRIPT, Dec 23; Rename Everywhere works now and its mark stands in every row), the old line verbatim:
  // ok('NM5 under the pointer: MARA has the next place and her Card, JORY only the next place (no Card by that name), QUAY her Card ("The Quay"); no Rename mark anywhere', J(mara?.marks) === J(['next', 'card']) && J(jory?.marks) === J(['next']) && J(quay?.marks) === J(['next', 'card']) && (await ev("document.querySelectorAll('[data-mark=\"rename\"]').length")) === 0, { mara, jory, quay });
  ok('NM5 under the pointer: MARA has the next place, her Card and Rename Everywhere, JORY no Card (none by that name), QUAY her Card ("The Quay"); the Rename mark is in every row', J(mara?.marks) === J(['next', 'card', 'rename']) && J(jory?.marks) === J(['next', 'rename']) && J(quay?.marks) === J(['next', 'card', 'rename']) && (await ev("document.querySelectorAll('[data-mark=\"rename\"]').length === document.querySelectorAll('[data-name-row]').length")), { mara, jory, quay });
  await onLine(9);
  await namesTab();
  await hover('[data-name-row="MARA"] [data-name]');
  await press('[data-name-row="MARA"] [data-mark="card"]', 2500);
  // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in its own field). The old line:
  //> const there = await ev(`({ page: location.hash.replace('#/page/', ''), card: !!document.querySelector('.board-popup-editor'), words: (document.querySelector('.board-popup-editor')?.textContent || '').slice(0, 40), back: !!document.querySelector('[data-top-back]') })`);
  const there = await ev(`({ page: location.hash.replace('#/page/', ''), card: !!document.querySelector('.board-popup-editor'), words: ((document.querySelector('.board-popup [data-note-name]')?.value || '') + ' ' + (document.querySelector('.board-popup-editor')?.textContent || '')).slice(0, 40), back: !!document.querySelector('[data-top-back]') })`);
  await app.key('Escape'); await sleep(900);   // the Card shut, then the Board's own Back
  await press('[data-top-back]', 2500);
  const back = await where();
  ok('NM6 her Card opens on its Board, and Back brings her to the script at her line', there.page === world.board && there.card && there.back && /Mara/.test(there.words) && back?.page === world.ids[0] && back?.i === 9, { there, back });

  // ---- NM7 ----
  await open({ width: 1366, height: 768 });
  await namesTab();
  const rest = await marks('MARA');
  await hover('[data-name-row="MARA"] [data-name]');
  const over = await marks('MARA');
  // PARKED (SCRIPT, Dec 23; a third mark, Rename Everywhere), the old line verbatim:
  // ok('NM7 at 1366 the marks take the counts\' place: counts at rest, marks and no counts under the pointer', rest?.counts === 2 && rest.marks.length === 0 && over?.counts === 0 && over.marks.length === 2, { rest, over });
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
  //> ok('NM7 at 1366 the marks take the counts\' place: counts at rest, marks and no counts under the pointer', rest?.counts === 2 && rest.marks.length === 0 && over?.counts === 0 && over.marks.length === 3, { rest, over });
  ok('NM7 at 1366 a face at rest shows no mark, and under the pointer its three', rest?.marks.length === 0 && over?.marks.length === 3, { rest, over });

  // ---- NM8 ----
  await open({ rows: [['scene', ''], ['action', 'Nothing has a name yet.']] });
  await namesTab();
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
  //> ok('NM8 a script with no names says so', (await ev("document.querySelector('[data-names-empty]')?.textContent.trim()")) === 'No names yet. Characters and locations list themselves here as you write them.', await ev("document.querySelector('[data-script-names]')?.textContent"));
  const blank = await ev("({ blank: !!document.querySelector('[data-script-names] [data-cast-blank]'), add: !!document.querySelector('[data-script-names] [data-cast-add]'), rows: document.querySelectorAll('[data-script-names] [data-name-row]').length, words: document.querySelector('[data-script-names] [data-cast-here]')?.textContent.trim() })");
  ok('NM8 a script with no names shows the blank figure and one press, and no "nothing yet"', blank.blank && blank.add && blank.rows === 0 && blank.words === '+', blank);

  // ---- NM9 ----
  const big = [];
  for (let s = 0; s < 300; s++) { big.push(['scene', `INT. ROOM ${s % 40} - NIGHT`], ['action', 'The room holds its breath for a while before anyone speaks.']); for (let k = 0; k < 4; k++) big.push(['character', `PERSON ${(s + k) % 30}`], ['dialogue', 'A line of speech long enough to stand for a real one in a real script.']); }
  await open({ rows: big });
  await namesTab();
  await sleep(1500);
  // the least of three openings: one reading on a shared machine is the machine's as much as the app's (Fable, Dec 23: 9.2 once, under 8 the run before)
  const reads = [];
  for (let k = 0; k < 3; k++) {
    if (k) { await press('#wz-sliver-tab-text', 500); await press('#wz-sliver-tab-names', 1500); }
    reads.push(await ev("Number(document.querySelector('[data-script-names]')?.getAttribute('data-ms') || -1)"));
  }
  const ms = reads.every((r) => r >= 0) ? Math.min(...reads) : -1;
  console.log(`NAMES-MS ${ms} for ${big.length} lines`);
  ok('NM9 a 120-page script is counted in 8 ms or less', ms >= 0 && ms <= 8, { ms, reads, lines: big.length });

  // ---- NM10 ----
  const LOOKS = [['machina', 'light', 'light'], ['machina', 'dark', 'dark'], ['plateau', 'light', 'light'], ['plateau', 'dark', 'dark'], ['flux', null, 'light'], ['flux', null, 'dark'], ['nomad', 'light', 'light'], ['nomad', 'dark', 'dark']];
  const low = []; const moved = []; const thin = [];
  for (const [theme, room, page] of LOOKS) {
    for (const [width, height] of [[2560, 1250], [1366, 768]]) {
      const tag = `${theme} ${room ?? '-'} ${page} ${width}`;
      await open({ theme, room, page, width, height });
      await openMenu();
      const before = await sheet();
      await press('#wz-sliver-tab-names', 900);
      if (J(await sheet()) !== J(before)) moved.push(tag);
      // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
      //> const rested = await ev(`(() => { const names = [...document.querySelectorAll('[data-script-names] [data-name]')]; const heads = [...document.querySelectorAll('[data-names-head="characters"] [data-names-col]')];
      //>   const words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      //>   const find = document.querySelector('[data-front-find]'); const box = document.querySelector('.wz-sliver-panel')?.getBoundingClientRect(); const f = find?.getBoundingClientRect();
      //>   return { menu: Math.round(document.querySelector('[data-script-names]')?.getBoundingClientRect().width || 0), least: Math.round(Math.min(...names.map((e) => e.getBoundingClientRect().width))), heavy: names.filter((e) => Number(getComputedStyle(e).fontWeight) >= 600).length,
      //> apart: heads.length === 2 ? Math.round(words(heads[1]).left - words(heads[0]).right) : -1, cut: heads.filter((e) => words(e).width > e.getBoundingClientRect().width + 1).length, find: !!f && f.width > 0 && !!box && f.bottom <= box.bottom + 1 && box.bottom - f.bottom < 48 }; })()`);
      const rested = await ev(`(() => { const names = [...document.querySelectorAll('[data-script-names] [data-name]')];
        const find = document.querySelector('[data-front-find]'); const box = document.querySelector('.wz-sliver-panel')?.getBoundingClientRect(); const f = find?.getBoundingClientRect();
        return { menu: Math.round(document.querySelector('[data-script-names]')?.getBoundingClientRect().width || 0), least: Math.round(Math.min(...names.map((e) => e.getBoundingClientRect().width))),
          cut: [...document.querySelectorAll('[data-script-names] .wz-cast-name')].filter((e) => e.scrollWidth > e.clientWidth + 1).length, find: !!f && f.width > 0 && !!box && f.bottom <= box.bottom + 1 && box.bottom - f.bottom < 48 }; })()`);
      await hover('[data-name-row="MARA"] [data-name]');
      // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
      //> const bold = await ev("Number(getComputedStyle(document.querySelector('[data-name-row=\"MARA\"] [data-name]')).fontWeight) >= 600");
      // (no weight that changes under the pointer on a face: nothing to read here)
      console.log(`NAMES-AT-REST ${tag} ${J(rested)}`);
      // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
      //> if (!(rested.least >= 60) || rested.heavy || !bold || !(rested.apart >= 12) || rested.cut || !rested.find) thin.push(`${tag}: ${J({ ...rested, bold })}`);
      // PARKED 2026-12-25 (MOBILE-B: the Front menu's magnifier is gone, piece A). As it stood, verbatim; the live successor below:
      //> if (!(rested.least >= 60) || rested.cut || !rested.find) thin.push(`${tag}: ${J(rested)}`);
      if (!(rested.least >= 60) || rested.cut) thin.push(`${tag}: ${J(rested)}`);
      await ev(MEASURE);
      // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
      //> const bad = await ev("(() => [...document.querySelectorAll('#wz-sliver-tab-names, [data-script-names] [data-name], [data-script-names] [data-name-scenes], [data-script-names] [data-name-speeches], [data-script-names] [data-names-col], [data-script-names] [data-names-title]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.textContent.trim().slice(0, 14), window.__ratio(e)]).filter(([, r]) => !(r >= 4.5)))()");
      const bad = await ev("(() => [...document.querySelectorAll('#wz-sliver-tab-names, [data-script-names] .wz-cast-name, [data-script-names] .wz-cast-places .wz-name span, [data-script-names] .wz-cast-lines, [data-script-names] h4, [data-script-names] .wz-cast-num, [data-script-names] .wz-cast-row span:first-child')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.textContent.trim().slice(0, 14), window.__ratio(e)]).filter(([, r]) => !(r >= 4.5)))()");
      const any = await ev("document.querySelectorAll('[data-script-names] [data-name]').length");
      if (!any || bad.length) low.push(`${tag}: ${any ? bad.slice(0, 3).map(([w, r]) => `${w} ${r}`).join(', ') : 'no words'}`);
    }
  }
  ok('NM10a the words read 4.5 to 1 or better, every theme by day and by night, at both widths', low.length === 0, low.slice(0, 6));
  ok('NM10b opening Names moves nothing on the page', moved.length === 0, moved);
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces; no columns, no counts beside a name). As it stood, verbatim; the live successor below:
  //> ok('NM11 at rest every name has 60 px or more, in ordinary weight, bold under the pointer; the heads stand whole, 12 px or more apart; Find stands at the foot', thin.length === 0, thin);
  ok('NM11 at rest every name has 60 px or more and none is cut', thin.length === 0, thin);

  ok('NM0 every page opened and every control pressed was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 6), shut });
}, { label: 'script-names' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 2600)}]`}`); }
console.log(fails === 0 ? `\nSCRIPT-NAMES VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-NAMES VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
