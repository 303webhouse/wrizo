// SCRIPT, EACH SCENE'S PAGE AND THE TOP BAR'S SCENE (Fable, Dec 23; the Wrizors' menus-r2 02). Two Sections, Act One and Act Two, each long enough to run onto a second page; four scenes.
//   SP1  the Scenes tab gives every scene its page in the whole script: p. 1, p. 2 in Act One; p. 3, p. 4 in Act Two
//   SP2  those are the sheet's own page numbers (Act Two's first sheet prints "3.")
//   SP3  the scene's name is still the row's whole button, and a press on the page number goes to the scene
//   SP4  the top bar reads "Act One · Scene 1 of 4", and follows her caret to Scene 2, and to Scene 4 in Act Two
//   SP5  a scene she types adds to the count at once
//   SP6  a script with no scene headings keeps "Section 1 of 1"
//   SP7  Arbor, Flux and Nomad: the scene and its count stand in the top bar or are cut whole, never half shown; every row shows its page
//   SP0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/script-scene-pages-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['SP1', 'SP2', 'SP3', 'SP4', 'SP5', 'SP6', 'SP7', 'SP0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

// thirty one-line actions fill more than a page and less than two, so each Section's second scene is on its second page
const act = (word, n) => Array.from({ length: n }, (_, i) => ['action', `${word} ${i + 1}.`]);
const S1 = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ...act('Mara counts hull', 30), ['scene', 'EXT. QUAY - DAWN'], ['action', 'Jory comes along the quay.']];
const S2 = [['scene', 'INT. FERRY DECK - DAY'], ...act('Osse coils line', 30), ['scene', 'EXT. QUAY - NIGHT'], ['action', 'The ninth boat is gone.']];
const BARE = [['action', 'No heading here yet.']];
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
  const press = async (sel, wait = 400) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await at(sel); if (!p) { unreached.push(sel); return false; } await mouse(p.x, p.y); await sleep(wait); return true; };
  const onLine = async (i) => {
    const p = await ev(`(() => { const e = document.querySelector('.script-el[data-doc-index="${i}"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.selectNodeContents(e); const q = r.getClientRects(); const last = q[q.length - 1] || e.getBoundingClientRect(); return { x: Math.round(last.right + 2), y: Math.round(last.top + last.height / 2) }; })()`);
    if (!p) { unreached.push('line ' + i); return false; }
    await mouse(p.x, p.y); await sleep(500); return true;
  };
  const enter = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(t === 'keyDown' ? { text: '\r' } : {}) }); await sleep(400); };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  // the third crumb as it is seen: its words, and whether each part is whole on screen or gone
  const crumb = () => ev(`(() => { const e = document.querySelector('[data-top-part]'); if (!e) return null; const c = e.querySelector('[data-top-part-count]'); const r = c && c.getBoundingClientRect(); const nav = e.closest('.reorg-top-names').getBoundingClientRect();
    return { text: e.textContent.replace(/\\s+/g, ' ').trim(), fit: e.closest('[data-fit]')?.getAttribute('data-fit'), count: c ? c.textContent : null, whole: !r || !r.width ? 'gone' : r.left >= nav.left - 1 && r.right <= nav.right + 1 && c.scrollWidth <= c.clientWidth + 1 ? 'whole' : 'cut' }; })()`);
  const rows = () => ev("[...document.querySelectorAll('.reorg-scenes > li')].map((li) => [li.querySelector('.reorg-scene')?.textContent || '', li.querySelector('[data-scene-page]')?.textContent || ''])");
  const door = () => ev("(() => { const g = document.querySelector('.wz-sliver-grip'); const r = g && g.getBoundingClientRect(); return r && r.width > 0 && getComputedStyle(g).visibility !== 'hidden' ? '.wz-sliver-grip' : '.nomad-door[data-side=\"left\"]'; })()");
  const scenesTab = async () => {
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'")) await press(await door(), 900);
    await press('#wz-sliver-tab-parts', 900);
    for (let k = 0; k < 4 && await ev("!!document.querySelector('[data-scene-fold][aria-expanded=\"false\"]')"); k += 1) await press('[data-scene-fold][aria-expanded="false"]', 500);
  };

  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width = 2560, height = 1250, secs = [S1, S2] } = {}) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const ids = secs.map((_, k) => `sp-${tag}-${k}`);
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      ${secs.map((r, k) => `W.wrizoCreateJournalPage({ id: ${J(ids[k])}, text: ${J(r.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k}.000Z' }); W.wrizoPatchEntry(${J(ids[k])}, { script: ${J(docOf(ids[k], r))}, pageSettings: { name: ${J(['Act One', 'Act Two'][k] || 'Act')} } });`).join('\n')}
      W.wrizoFlushNow(); return null; })()`);
    const go = async (k) => {
      await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${ids[k]}'); null`);
      await fresh();
      if (!(await until("!!document.querySelector('.script-sheet .script-el') && !!document.querySelector('.wz-sliver-grip, .nomad-door') && !document.querySelector('.wz-splash')", 'the script page', 60000))) shut.push(`${theme} ${width} ${k}`);
      await sleep(1500);
    };
    await go(0);
    return { ids, go };
  };

  const world = await open();
  await onLine(1);
  const c1 = await crumb();
  await onLine(32);
  const c2 = await crumb();
  await scenesTab();
  const r1 = await rows();
  ok('SP1 every scene has its page in the whole script', J(r1) === J([['INT. HARBOUR OFFICE - NIGHT', 'p. 1'], ['EXT. QUAY - DAWN', 'p. 2'], ['INT. FERRY DECK - DAY', 'p. 3'], ['EXT. QUAY - NIGHT', 'p. 4']]), r1);
  await frame('scenes-machina-2560');
  await world.go(1);
  const sheetFirst = await ev("document.querySelector('.script-page-number')?.textContent || null");
  ok('SP2 they are the sheet\'s own page numbers: Act Two\'s first sheet prints "3."', sheetFirst === '3.', sheetFirst);
  await scenesTab();
  await press(`[data-scene-list="${world.ids[1]}"] > li:nth-child(2) [data-scene-page]`, 1200);
  const landed = await ev("(() => { const e = document.querySelector('.script-el-active'); return e ? e.textContent : null; })()");
  const names = (await rows()).map((r) => r[0]);
  ok('SP3 the name is still the whole button, and a press on the page number goes to the scene', landed === 'EXT. QUAY - NIGHT' && names.every((t) => /^(INT|EXT)\./.test(t) && !/p\. /.test(t)), { landed, names });
  await onLine(32);
  const c4 = await crumb();
  // SUCCESSOR (FIX, Jan 1: L136 says the count short in the top row, "Sc 2/4"). The old line:
  //> ok('SP4 the top bar reads "Act One · Scene 1 of 4", and follows her caret', !!c1 && /Act One\s*·\s*Scene 1 of 4/.test(c1.text) && !!c2 && c2.count === 'Scene 2 of 4' && !!c4 && /Act Two\s*·\s*Scene 4 of 4/.test(c4.text) && c4.whole === 'whole', { c1, c2, c4 });
  ok('SP4 the top bar reads "Act One · Scene 1 of 4", and follows her caret', !!c1 && /Act One\s*·\s*Sc 1\/4/.test(c1.text) && !!c2 && c2.count === 'Sc 2/4' && !!c4 && /Act Two\s*·\s*Sc 4\/4/.test(c4.text) && c4.whole === 'whole', { c1, c2, c4 });
  await frame('topbar-machina-2560');
  await onLine(32);
  await enter();
  await app.cdp('Input.insertText', { text: 'INT. LONG ROOM - NIGHT' });
  await sleep(600);
  const typed = await ev("(() => { const e = document.querySelector('.script-el-active'); return e ? e.textContent : null; })()");
  const c5 = await crumb();
  // SUCCESSOR (FIX, Jan 1: L136 says the count short in the top row, "Sc 2/4"). The old line:
  //> ok('SP5 a scene she types adds to the count at once', !!c5 && c5.count === 'Scene 5 of 5', { typed, c5 });
  ok('SP5 a scene she types adds to the count at once', !!c5 && c5.count === 'Sc 5/5', { typed, c5 });

  const bare = await open({ secs: [BARE] });
  await onLine(0);
  const c6 = await crumb();
  // SUCCESSOR (FIX, Jan 1: L136 says the count short in the top row, "Sc 2/4"). The old line:
  //> ok('SP6 a script with no scene headings keeps "Section 1 of 1"', !!bare && !!c6 && c6.count === 'Section 1 of 1', c6);
  ok('SP6 a script with no scene headings keeps "Section 1 of 1"', !!bare && !!c6 && c6.count === 'Sec 1/1', c6);

  const themed = [];
  for (const [theme, width, height] of [['plateau', 2560, 1250], ['flux', 2560, 1250], ['nomad', 2560, 1250], ['machina', 1366, 768]]) {
    const w = await open({ theme, width, height });
    const data = await ev("document.documentElement.getAttribute('data-theme')");
    await onLine(32);
    const c = await crumb();
    await frame(`topbar-${theme}-${width}`);
    await scenesTab();
    const r = await rows();
    const seen = await ev("[...document.querySelectorAll('[data-scene-page]')].every((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right <= innerWidth && document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === e && e.scrollWidth <= e.clientWidth + 1; })");
    await frame(`scenes-${theme}-${width}`);
    themed.push({ theme, width, data, c, pages: r.map((x) => x[1]), seen });
    void w;
  }
  // SUCCESSOR (FIX, Jan 1: L136 says the count short in the top row, "Sc 2/4"). The old line:
  //> ok('SP7 Arbor, Flux, Nomad and a small window: the count is whole or gone, and every row shows its page', themed.every((t) => t.data === t.theme && !!t.c && t.c.whole !== 'cut' && (t.width < 2000 || t.c.count === 'Scene 2 of 4') && J(t.pages) === J(['p. 1', 'p. 2', 'p. 3', 'p. 4']) && t.seen), themed);
  ok('SP7 Arbor, Flux, Nomad and a small window: the count is whole or gone, and every row shows its page', themed.every((t) => t.data === t.theme && !!t.c && t.c.whole !== 'cut' && (t.width < 2000 || t.c.count === 'Sc 2/4') && J(t.pages) === J(['p. 1', 'p. 2', 'p. 3', 'p. 4']) && t.seen), themed);

  ok('SP0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-scene-pages' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1800)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-SCENE-PAGES VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-SCENE-PAGES VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
