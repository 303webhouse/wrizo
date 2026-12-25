// SCRIPT, A SCREENPLAY'S SCENES TAB AS DRAWN (Fable, Dec 23; the Wrizors' menus-r2 02). Two Sections, Act One and Act Two, four scenes.
//   ST1  the head reads "Scenes 4" with Presets; no New Section, no Special Sections
//   ST2  each Section is an act with its count, "2 Scenes"; each scene a row with its number, heading and page
//   ST3  the scene her caret is in is marked, and the mark follows her caret
//   ST4  the rows are the menu's own row size (13 px or more, 28 px tall or more at 2560)
//   ST5  New Scene opens a blank heading at the Section's end with her caret in it, and it counts once it has words
//   ST6  New Act starts a new Section
//   ST7  a script of one Section has no act row
//   ST10 "+ Title Page" adds it at the head, as no act; ST11 the empty cases read "No Scenes"; ST12 New Scene keeps the menu where it is
//   ST8  a prose Doc's list still reads "Sections (2)" with New Section
//   ST9  Arbor, Flux, Nomad and 1366×768: every number, heading and page stands on screen
//   ST0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/script-scenes-tab-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['ST1', 'ST2', 'ST3', 'ST4', 'ST5', 'ST6', 'ST10', 'ST11', 'ST12', 'ST7', 'ST8', 'ST9', 'ST0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls.'], ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.']];
const S2 = [['scene', 'INT. FERRY DECK - DAY'], ['action', 'Osse coils a line.'], ['scene', 'EXT. QUAY - NIGHT'], ['action', 'The ninth boat is gone.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const mouse = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); };
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await mouse(p.x, p.y); await sleep(wait); return true; };
  const onLine = async (i) => {
    const p = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects(); const last = q[q.length - 1] || e.getBoundingClientRect(); return { x: Math.round(last.right + 2), y: Math.round(last.top + last.height / 2) }; })()`);
    if (!p) { unreached.push('line ' + i); return false; }
    await mouse(p.x, p.y); await sleep(500); return true;
  };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood: (the last line of this reader)
  //> foot: [...s.querySelectorAll('[data-scenes-foot] button')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()) }; })()`);
  // SUPERSEDED (PRESETS-B, Dec 25: the + and its mark stand in the menu's head, outside [data-reorg-parts] (Fable, Dec 25, 3:47 am)). As it stood:
  //> return { head: s.querySelector('.reorg-parts-head')?.textContent.replace(/\\s+/g, ' ').trim(), presets: /Presets/.test(s.querySelector('.reorg-parts-headrow')?.textContent || ''), newSection: [...s.querySelectorAll('button')].filter(seen).map((b) => b.textContent.trim()).filter((t) => /New Section|Special Sections|New Part/.test(t)),
  //> foot: [...s.querySelectorAll('[data-scenes-foot] button')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()), plus: !!s.querySelector('[data-scenes-foot] [data-doc-menu-item=special]') }; })()`);
  const tab = () => ev(`(() => { const s = document.querySelector('.wz-sliver [data-reorg-parts]'); if (!s) return null; const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return { head: s.querySelector('.reorg-parts-head')?.textContent.replace(/\\s+/g, ' ').trim(), presets: /Presets/.test(s.querySelector('.reorg-parts-headrow')?.textContent || ''), newSection: [...document.querySelectorAll('.wz-sliver button')].filter(seen).map((b) => b.textContent.trim()).filter((t) => /New Section|Special Sections|New Part/.test(t)),
      acts: [...s.querySelectorAll('.reorg-parts-list [data-part-row]')].filter(seen).map((r) => [r.querySelector('.reorg-parts-name')?.textContent.trim(), r.querySelector('.reorg-parts-words')?.textContent.trim()]),
      rows: [...s.querySelectorAll('.reorg-scenes > li')].filter(seen).map((li) => [li.querySelector('[data-scene-num]')?.textContent || '', li.querySelector('.reorg-scene').textContent, li.querySelector('[data-scene-page]')?.textContent || '']),
      here: [...s.querySelectorAll('.reorg-scenes > li[data-here]')].map((li) => li.querySelector('.reorg-scene').textContent),
      foot: [...document.querySelectorAll('.wz-sliver [data-scenes-foot] button')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()), plus: !!document.querySelector('.wz-sliver [data-scenes-foot] [data-doc-menu-item=special]') }; })()`);
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const scenesTab = async () => {
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    // SUPERSEDED (PRESETS-B, Dec 25: a press on the open menu's own tab shuts it, and that is meant (Fable, Dec 25, 5:30 am): the tab is pressed only when it is not the one standing). As it stood:
    //> await press('#wz-sliver-tab-parts', 900);
    if (!(await ev("document.getElementById('wz-sliver-tab-parts')?.getAttribute('aria-selected') === 'true' && document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('#wz-sliver-tab-parts', 900);
    for (let k = 0; k < 4 && await ev("[...document.querySelectorAll('.wz-sliver [data-scene-fold][aria-expanded=\"false\"]')].some((e) => e.getClientRects().length)"); k += 1) await press('.wz-sliver [data-scene-fold][aria-expanded="false"]', 500);
  };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250, secs = [S1, S2], prose = false } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const ids = secs.map((_, k) => `st-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      ${secs.map((r, k) => (prose
        ? `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' });`
        : `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))}, pageSettings: { name: ${J(['Act One', 'Act Two'][k] || 'Act')} } });`)).join('\n')}
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until(`!!document.querySelector(${J(prose ? '.forward-only-editor' : '.script-sheet .script-el')}) && !!document.querySelector('.wz-sliver-grip, .nomad-door') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(`${theme} ${width}`);
    await sleep(1500);
    return ids;
  };

  await open();
  await onLine(1);
  await scenesTab();
  const t1 = await tab();
  await frame('scenes-tab-machina-2560');
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> ok('ST1 the head reads "Scenes 4" with Presets; no New Section, no Special Sections', !!t1 && t1.head === 'Scenes 4' && t1.presets && t1.newSection.length === 0, t1);
  ok('ST1 [successor] the head reads "Scenes 4"; the one + stands beside New Scene; no Presets button on the head, no New Section, no Special Sections', !!t1 && t1.head === 'Scenes 4' && !t1.presets && t1.plus && t1.newSection.length === 0, t1);
  ok('ST2 each Section is an act with its count; each scene a row with number, heading and page', !!t1 && J(t1.acts) === J([['Act One', '2 Scenes'], ['Act Two', '2 Scenes']]) && J(t1.rows) === J([['1', 'INT. HARBOUR OFFICE - NIGHT', 'p. 1'], ['2', 'EXT. QUAY - DAWN', 'p. 1'], ['3', 'INT. FERRY DECK - DAY', 'p. 2'], ['4', 'EXT. QUAY - NIGHT', 'p. 2']]), t1 && { acts: t1.acts, rows: t1.rows });
  await onLine(3);
  const t2 = await tab();
  ok('ST3 the scene her caret is in is marked, and the mark follows', !!t1 && J(t1.here) === J(['INT. HARBOUR OFFICE - NIGHT']) && !!t2 && J(t2.here) === J(['EXT. QUAY - DAWN']), { first: t1?.here, then: t2?.here });
  const size = await ev("(() => { const b = document.querySelector('.wz-sliver .reorg-scene'); if (!b) return null; return { font: parseFloat(getComputedStyle(b).fontSize), tall: Math.round(b.getBoundingClientRect().height) }; })()");
  ok('ST4 the rows are the menu\'s own row size', !!size && size.font >= 13 && size.tall >= 28, size);
  await press('.wz-sliver [data-scene-new]', 900);
  const caret = await ev("(() => { const e = document.querySelector('.script-el-active'); return e ? { i: Number(e.dataset.docIndex), text: e.textContent, focused: document.activeElement === e } : null; })()");
  await app.cdp('Input.insertText', { text: 'INT. LONG ROOM - NIGHT' });
  await sleep(2500);
  const t3 = await tab();
  ok('ST5 New Scene opens a heading at the Section\'s end with her caret in it, and it counts once it has words', !!caret && caret.i === 4 && caret.text === '' && caret.focused && !!t3 && t3.head === 'Scenes 5' && t3.rows.some((r) => r[0] === '3' && r[1] === 'INT. LONG ROOM - NIGHT'), { caret, head: t3?.head, rows: t3?.rows });
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const under = await ev("(() => { const b = document.querySelector('.wz-sliver [data-scenes-foot] [data-parts-new]'); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hit: h === b || b.contains(h) ? 'itself' : (h?.tagName + '.' + h?.className + ' ' + (h?.getAttribute('data-scenes-foot') ?? '')) }; })()");
  const under = await ev("(() => { const b = document.querySelector('.wz-sliver [data-scenes-foot] [data-parts-new]'); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { at: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], hit: h === b || b.contains(h) ? 'itself' : (h?.tagName + '.' + h?.className + ' ' + (h?.getAttribute('data-scenes-foot') ?? '')) }; })()");
  await app.mouseMove(240, 400); await sleep(700);   // her hand: a menu that faded while she typed comes back before the press lands
  await press('.wz-sliver [data-scenes-foot] [data-doc-menu-item="special"]', 500);
  const before = await ev('location.hash');
  await press('.wz-sliver [data-scenes-foot] [data-parts-new]', 1500);
  const moved = (await ev('location.hash')) !== before;
  await scenesTab();   // on a screenplay the new Section opens with the menu shut, as New Section always has here: opened again, it lists the three
  const acts = await ev("document.querySelectorAll('.wz-sliver .reorg-parts-list [data-part-row]').length");
  const made = await ev("({ hash: location.hash.slice(0, 80), naming: !!document.querySelector('.wz-sliver [data-new-section]'), open: document.querySelector('.wz-sliver')?.getAttribute('data-open'), tab: document.querySelector('.wz-sliver [role=tab][aria-selected=true]')?.id || null })");
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> ok('ST6 New Act starts a new Section', J(t1?.foot) === J(['+ New Scene', '+ New Act', '+ Title Page']) && moved && acts === 3, { foot: t1?.foot, moved, acts, made, under });
  ok('ST6 [successor] New Act, behind the one +, starts a new Section', J(t1?.foot) === J(['+ New Scene', '▾']) && moved && acts === 3, { foot: t1?.foot, moved, acts, made, under });

  // ---- ST10 to ST12, Fable's additions (Dec 23): the Title Page door, the empty cases, New Scene keeping the menu where it is ----
  await open();
  await onLine(1);
  await scenesTab();
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const door1 = await ev("!!document.querySelector('.wz-sliver [data-scenes-title]')");
  await press('.wz-sliver [data-scenes-foot] [data-doc-menu-item="special"]', 500);
  const door1 = await ev("!!document.querySelector('[data-doc-menu] [data-special-pick=title]')");
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> await press('.wz-sliver [data-scenes-title]', 1500);
  await press('[data-doc-menu] [data-special-pick="title"]', 1500);
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> const titled = await ev("(() => { const rows = [...document.querySelectorAll('.wz-sliver .reorg-parts-list [data-part-row]')]; const r = rows[0]; return { n: rows.length, name: r?.querySelector('.reorg-parts-name')?.textContent.trim(), words: r?.querySelector('.reorg-parts-words')?.textContent.trim(), notAct: r?.hasAttribute('data-not-act'), door: !!document.querySelector('.wz-sliver [data-scenes-title]'), head: document.querySelector('.wz-sliver .reorg-parts-head')?.textContent.replace(/\\s+/g, ' ').trim() }; })()");
  const titled = await ev("(() => { const rows = [...document.querySelectorAll('.wz-sliver .reorg-parts-list [data-part-row]')]; const r = rows[0]; return { n: rows.length, name: r?.querySelector('.reorg-parts-name')?.textContent.trim(), words: r?.querySelector('.reorg-parts-words')?.textContent.trim(), notAct: r?.hasAttribute('data-not-act'), head: document.querySelector('.wz-sliver .reorg-parts-head')?.textContent.replace(/\\s+/g, ' ').trim() }; })()");
  await press('.wz-sliver [data-scenes-foot] [data-doc-menu-item="special"]', 500);
  titled.door = await ev("!!document.querySelector('[data-doc-menu] [data-special-pick=title]')");
  await press('.wz-sliver [data-scenes-foot] [data-doc-menu-item="special"]', 300);
  await frame('scenes-tab-title-machina-2560');
  // SUPERSEDED (PRESETS-B, Dec 25: Sections has one +; From a Preset stands behind the mark beside New Section (menu review, piece F)). As it stood:
  //> ok('ST10 "+ Title Page" adds it at the head of the list as no act, and the door goes', door1 && titled.n === 3 && titled.name === 'Title Page' && titled.words === '' && titled.notAct && !titled.door && titled.head === 'Scenes 4', { door1, titled });
  ok('ST10 [successor] "Title Page", behind the one +, adds it at the head of the list as no act, and is not offered again', door1 && titled.n === 3 && titled.name === 'Title Page' && titled.words === '' && titled.notAct && !titled.door && titled.head === 'Scenes 4', { door1, titled });
  await open({ secs: [[['action', 'No heading here yet.']]] });
  await scenesTab();
  const none1 = await ev("document.querySelector('.wz-sliver [data-scenes-none]')?.textContent || null");
  await open({ secs: [S1, [['action', 'An act with no scene.']]] });
  await scenesTab();
  const none2 = (await tab())?.acts;
  ok('ST11 one act and no heading says "No Scenes"; an act with no scenes counts "No Scenes"', none1 === 'No Scenes' && J(none2) === J([['Act One', '2 Scenes'], ['Act Two', 'No Scenes']]), { none1, none2 });
  await onLine(1);
  await scenesTab();
  const before12 = await ev("(() => { const e = document.querySelector('.wz-sliver [data-reorg-parts]'); let s = e; while (s && s.scrollHeight <= s.clientHeight + 1) s = s.parentElement; return { top: s ? s.scrollTop : 0, hash: location.hash }; })()");
  await press('.wz-sliver [data-scene-new]', 900);
  const after12 = await ev("(() => { const e = document.querySelector('.wz-sliver [data-reorg-parts]'); let s = e; while (s && s.scrollHeight <= s.clientHeight + 1) s = s.parentElement; return { top: s ? s.scrollTop : 0, hash: location.hash, open: document.querySelector('.wz-sliver').getAttribute('data-open') }; })()");
  ok('ST12 New Scene opens in the act her page is on, and the menu does not jump', after12.hash === before12.hash && after12.top === before12.top && after12.open === 'true', { before12, after12 });

  await open({ secs: [S1] });
  await scenesTab();
  const one = await tab();
  const lone = await ev("[...document.querySelectorAll('.wz-sliver .reorg-parts-list .reorg-parts-more, .wz-sliver .reorg-parts-list [data-scene-fold]')].filter((b) => b.getClientRects().length).length");
  ok('ST7 a script of one Section has no act row, and none of its buttons is left behind', !!one && one.acts.length === 0 && one.head === 'Scenes 2' && one.rows.length === 2 && lone === 0, { one, lone });

  await open({ prose: true });
  await scenesTab();
  const prose = await tab();
  // SUPERSEDED (PRESETS-B, Dec 25: the heading is "Sections", with no count (Fable, Dec 25, 1:42 am)). As it stood:
  //> ok('ST8 a prose Doc\'s list still reads "Sections (2)" with New Section', !!prose && /^Sections \(2\)$/.test(prose.head) && prose.newSection.some((w) => /New Section/.test(w)) && prose.foot.length === 0, prose);
  ok('ST8 [successor] a prose Doc\'s list reads "Sections" with New Section', !!prose && prose.head === 'Sections' && prose.newSection.some((w) => /New Section/.test(w)) && prose.foot.length === 0, prose);

  const themed = [];
  for (const [theme, width, height] of [['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 2560, 1250], ['machina', 1366, 768], ['nomad', 1366, 768]]) {
    await open({ theme, width, height });
    const data = await ev("document.documentElement.getAttribute('data-theme')");
    await scenesTab();
    const t = await tab();
    const seen = await ev("[...document.querySelectorAll('.wz-sliver [data-scene-num], .wz-sliver [data-scene-page], .wz-sliver .reorg-scene')].every((e) => { const b = e.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + Math.min(b.width, 12) / 2, b.top + b.height / 2); return b.width > 0 && b.right <= innerWidth && b.bottom <= innerHeight && (hit === e || e.contains(hit)); })");
    await frame(`scenes-tab-${theme}-${width}`);
    // no act's fold on its count, and Nomad's rows as large as its Names rows
    const clear = await ev("[...document.querySelectorAll('.wz-sliver .reorg-parts-list [data-part-li]')].every((li) => { const f = li.querySelector('[data-scene-fold]'); const w = li.querySelector('.reorg-parts-words'); if (!f || !w || !f.getClientRects().length) return true; const rg = document.createRange(); rg.selectNodeContents(w); const a = rg.getBoundingClientRect(), b = f.getBoundingClientRect(); return a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top || a.top >= b.bottom; })");
    const font = await ev("parseFloat(getComputedStyle(document.querySelector('.wz-sliver .reorg-scene')).fontSize)");
    // no act name and no heading is cut, each page stands on its heading's first line, and a narrow menu's count is its number with the words kept
    const fit = await ev("(() => { const s = document.querySelector('.wz-sliver [data-reorg-parts]'); const cut = (e) => e.scrollWidth > e.clientWidth + 1; const narrow = s.getBoundingClientRect().width < 280; const w = s.querySelector('.reorg-parts-words[data-n]'); return { names: [...s.querySelectorAll('.reorg-parts-list .reorg-parts-name')].filter(cut).length, headings: narrow || document.documentElement.getAttribute('data-theme') === 'nomad' ? [...s.querySelectorAll('.reorg-scene')].filter(cut).length : 0, level: [...s.querySelectorAll('.reorg-scenes > li')].every((li) => { const h = li.querySelector('.reorg-scene'); const r = h.getBoundingClientRect(), p = li.querySelector('[data-scene-page]').getBoundingClientRect(); const lh = parseFloat(getComputedStyle(h).lineHeight) || parseFloat(getComputedStyle(h).fontSize) * 1.3; const mid = p.top + p.height / 2; return r.height > lh * 1.5 ? mid < r.top + lh * 1.3 : Math.abs(mid - (r.top + r.height / 2)) <= 6; }), narrow, count: w ? [w.title, w.textContent, parseFloat(getComputedStyle(w).fontSize)] : null }; })()");
    themed.push({ theme, width, data, head: t?.head, rows: t?.rows.length, seen, clear, font, fit });
  }
  ok('ST9 Arbor, Flux, Nomad and 1366×768: every number, heading and page stands on screen', themed.every((t) => t.data === t.theme && t.head === 'Scenes 4' && t.rows === 4 && t.seen && t.clear && (t.theme !== 'nomad' || t.width < 2000 || t.font >= 15) && t.fit.names === 0 && t.fit.headings === 0 && t.fit.level && t.fit.count && t.fit.count[0] === '2 Scenes' && t.fit.count[1] === '2 Scenes' && (t.fit.count[2] === 0) === t.fit.narrow), themed);

  ok('ST0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-scenes-tab' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1400)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-SCENES-TAB VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SCENES-TAB VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
