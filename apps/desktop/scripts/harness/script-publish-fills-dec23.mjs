// SCRIPT, A SCRIPT'S PUBLISH WINDOW AS BUTTONS (Fable, Dec 23; VISUAL-B's walk: bare words, two to a line, where a Page's Publish is a row of buttons). One shape for both: the Page's own class.
//   PF1  Machina by night and by day, Arbor, Flux and Nomad: every door in the window wears the Page's button and reads as one (a fill or an edge), none is underlined
//   PF2  each door's words read at 4.5 to 1 or better on what stands under them
//   PF3  the doors and their words are the ones there before, and Close still closes (a control: it holds before and after)
//   PF0  every page opened and every control was reached by a real pointer
// Run: node scripts/harness/script-publish-fills-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PF1', 'PF2', 'PF3', 'PF0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const ROWS = [['scene', 'INT. HARBOUR OFFICE - NIGHT'], ['action', 'Mara counts the hulls.'], ['character', 'MARA'], ['dialogue', 'Eight.']];
const docOf = (id, rows) => {
  const scenes = [];
  rows.forEach(([t, text], i) => { const el = { id: `${id}-${i}`, t, text }; if (t === 'scene' || !scenes.length) scenes.push({ id: el.id, heading: el, body: [] }); else scenes[scenes.length - 1].body.push(el); });
  return { v: 1, scenes };
};
// PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 2: Machina's screenplay Publish has one Export for its four formats), the old line verbatim:
// const WORDS = ['Current Pages (.md)', 'Current Pages (.txt)', 'This Folder', 'This Binder', 'This Cartridge', 'Everything', 'PDF, This Page', 'PDF, Whole Script', 'Fountain', 'Final Draft (.fdx)', 'Copy My Words', 'Copy Formatted', 'Close'];
const WORDS = ['Current Pages (.md)', 'Current Pages (.txt)', 'This Folder', 'This Binder', 'This Cartridge', 'Everything', 'PDF, This Page', 'PDF, Whole Script', 'Fountain', 'Final Draft (.fdx)', 'Copy My Words', 'Copy Formatted', 'Close', 'Export'];
const FORMATS = ['PDF, This Page', 'PDF, Whole Script', 'Fountain', 'Final Draft (.fdx)'];
// PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 3: Arbor's, Flux's and Nomad's Publish have the one Export for the row of buttons), the old line verbatim:
// const oneExport = (theme) => theme === 'machina';
const oneExport = () => true;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(350); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async ({ theme, width, height, room }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'dark', fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} null`);
    await fresh();
    const id = `pf-${tag}`;
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Ninth Boat ${tag}');
      W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(ROWS.map((x) => x[1]).join('\n\n'))}, pageType: 'script', projectId: p.id, origin: 'project', source: 'page', orderIndex: 0 }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id, ROWS))} });
      W.wrizoFlushNow(); return null; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await fresh();
    if (!(await until(`!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')`, 'the page', 30000))) shut.push(`${theme} ${width}`);
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(1500);
  };
  // SUPERSEDED (EXPORT; Fable, Dec 25, the way out): the box these read is gone. The old lines, verbatim:
  // // the Publish door is the stage strip's own. Nomad folds that strip away at rest (its own law, not this check's), so there its button is pressed by its handler, as the Nomad walk does
  // const publish = async (theme) => {
    // await app.mouseMove(700, 500); await sleep(300);
    // if (theme === 'nomad') await ev("document.querySelector('[data-mode-key=\\\"publish\\\"]')?.click(); null");
    // else await press('[data-mode-key="publish"]', 900);
    // // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 2: Machina's screenplay Publish has one Export for its four formats), the old line verbatim:
    // // return until("!!document.querySelector('.sprint-modal .publish-fdx')", 'the Publish window', 8000);
    // return until("!!document.querySelector('.sprint-modal .publish-fdx, .sprint-modal [data-script-export]')", 'the Publish window', 8000);
  // };
  // // what each door looks like: its words against what is under them (the button's own fill over the card's ground), measured by painting them
  // const doors = () => ev(`(() => { const m = document.querySelector('.sprint-modal'); if (!m) return null;
    // const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
    // const paint = (...colours) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#808080'; g.fillRect(0, 0, 1, 1); for (const f of colours) { g.fillStyle = 'rgba(0,0,0,0)'; g.fillStyle = f; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    // const alpha = (f) => { g.clearRect(0, 0, 1, 1); g.fillStyle = 'rgba(0,0,0,0)'; g.fillStyle = f; g.fillRect(0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[3] / 255; };
    // const lum = (p) => { const s = p.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]; };
    // const card = getComputedStyle(m).backgroundColor;
    // return [...m.querySelectorAll('button')].map((b) => { const s = getComputedStyle(b), r = b.getBoundingClientRect();
      // const under = paint(card, s.backgroundColor), ink = paint(card, s.backgroundColor, s.color); const a = lum(under), z = lum(ink);
      // return { words: b.textContent.trim(), cls: b.className, fill: alpha(s.backgroundColor), edge: parseFloat(s.borderTopWidth) > 0 ? alpha(s.borderTopColor) : 0, image: s.backgroundImage !== 'none', line: s.textDecorationLine, ratio: Math.round(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)) * 10) / 10, top: Math.round(r.top), h: Math.round(r.height) }; }); })()`);

  // const seen = [];
  // for (const [name, theme, width, height, room] of [['machina-night', 'machina', 2560, 1250, 'dark'], ['machina-day', 'machina', 2560, 1250, 'light'], ['machina-1366', 'machina', 1366, 768, 'dark'], ['arbor', 'plateau', 2560, 1250, null], ['flux', 'flux', 2560, 1250, null], ['nomad', 'nomad', 2560, 1250, null]]) {
    // await open({ theme, width, height, room });
    // if (shut.length) break;   // a page that will not open fails the run once, not six times over
    // const data = await ev("document.documentElement.getAttribute('data-theme')");
    // const came = await publish(theme);
    // await app.mouseMove(5, 600); await sleep(300);
    // const d = came ? await doors() : null;
    // await frame(`publish-${name}`);
    // let closed = false;
    // if (came) { const i = await ev("[...document.querySelectorAll('.sprint-modal button')].findIndex((b) => b.textContent.trim() === 'Close')"); if (i >= 0) { await ev(`document.querySelectorAll('.sprint-modal button')[${i}].setAttribute('data-pf-close', ''); null`); await press('.sprint-modal [data-pf-close]', 500); closed = !(await ev("!!document.querySelector('.sprint-modal')")); } }
    // seen.push({ name, theme, data, d, closed });
  // }
  // const all = seen.flatMap((x) => (x.d || []).map((b) => ({ at: x.name, ...b })));
  // // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 2: Machina's screenplay Publish has one Export for its four formats), the old line verbatim:
  // // const whole = seen.length === 6 && seen.every((x) => x.data === x.theme && (x.d || []).length >= 10);
  // const whole = seen.length === 6 && seen.every((x) => x.data === x.theme && (x.d || []).length >= (oneExport(x.theme) ? 7 : 10));
  // const bare = all.filter((b) => !(/\breorg-pub-btn\b/.test(b.cls) && (b.fill > 0.03 || b.edge > 0.2 || b.image) && b.line === 'none'));
  // ok('PF1 every door wears the Page\'s button and reads as one, in all four themes and Machina\'s two rooms', whole && bare.length === 0, { themes: seen.map((x) => [x.name, x.data, (x.d || []).length]), bare: bare.slice(0, 5) });
  // const faint = all.filter((b) => b.ratio < 4.5);
  // ok('PF2 each door\'s words read at 4.5 to 1 or better', whole && faint.length === 0, { faint: faint.slice(0, 6).map((b) => [b.at, b.words, b.ratio]), least: Math.min(...all.map((b) => b.ratio)) });
  // // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 2: Machina's screenplay Publish has one Export for its four formats), the old line verbatim:
  // // ok('PF3 the doors and their words are the ones there before, and Close closes', whole && seen.every((x) => x.d.every((b) => WORDS.includes(b.words)) && ['Fountain', 'Final Draft (.fdx)', 'Copy My Words', 'Close'].every((w) => x.d.some((b) => b.words === w)) && x.closed), seen.map((x) => [x.name, x.closed, (x.d || []).map((b) => b.words).filter((w) => !WORDS.includes(w)), (x.d || []).length]));
  // ok('PF3 the doors and their words are the ones there before, and Close closes', whole && seen.every((x) => x.d.every((b) => WORDS.includes(b.words)) && (oneExport(x.theme) ? ['Export', 'Copy My Words', 'Close'] : ['Fountain', 'Final Draft (.fdx)', 'Copy My Words', 'Close']).every((w) => x.d.some((b) => b.words === w)) && x.d.every((b) => !oneExport(x.theme) || !FORMATS.includes(b.words)) && x.closed), seen.map((x) => [x.name, x.closed, (x.d || []).map((b) => b.words).filter((w) => !WORDS.includes(w)), (x.d || []).length]));
  // SUCCESSOR (EXPORT; Fable, Dec 25, the way out: a screenplay's Publish opens the Export window and its box of doors is gone). The same six pages.
  const publish = async (theme) => {
    await app.mouseMove(700, 500); await sleep(300);
    if (theme === 'nomad') await ev("document.querySelector('[data-mode-key=\\\"publish\\\"]')?.click(); null");
    else await press('[data-mode-key="publish"]', 900);
    return until("!!document.querySelector('[data-export-window] [data-export-copy]')", 'the Export window from Publish', 12000);
  };
  // the two Copies that took the doors' place: their words against what is under them, measured by painting them
  const look = () => ev(`(() => { const w = document.querySelector('[data-export-window]'); if (!w) return null;
    const c = document.createElement('canvas'); c.width = 1; c.height = 1; const g = c.getContext('2d', { willReadFrequently: true });
    const paint = (...colours) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#808080'; g.fillRect(0, 0, 1, 1); for (const f of colours) { g.fillStyle = 'rgba(0,0,0,0)'; g.fillStyle = f; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = (p) => { const s = p.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2]; };
    const ground = getComputedStyle(w).backgroundColor;
    return { box: !!document.querySelector('.sprint-modal'), first: w.querySelector('[data-export-first]')?.textContent.trim() ?? null,
      copies: [...w.querySelectorAll('[data-export-copy]')].map((b) => { const s = getComputedStyle(b); const under = paint(ground, s.backgroundColor), ink = paint(ground, s.backgroundColor, s.color); const a = lum(under), z = lum(ink); return { words: b.textContent.trim(), ratio: Math.round(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)) * 10) / 10 }; }) }; })()`);

  const seen = [];
  for (const [name, theme, width, height, room] of [['machina-night', 'machina', 2560, 1250, 'dark'], ['machina-day', 'machina', 2560, 1250, 'light'], ['machina-1366', 'machina', 1366, 768, 'dark'], ['arbor', 'plateau', 2560, 1250, null], ['flux', 'flux', 2560, 1250, null], ['nomad', 'nomad', 2560, 1250, null]]) {
    await open({ theme, width, height, room });
    if (shut.length) break;   // a page that will not open fails the run once, not six times over
    const data = await ev("document.documentElement.getAttribute('data-theme')");
    const came = await publish(theme);
    await app.mouseMove(5, 600); await sleep(400);
    const d = came ? await look() : null;
    await frame(`publish-${name}`);
    let closed = false;
    if (came) { await press('[data-export-close]', 500); closed = !(await ev("!!document.querySelector('[data-export-window], .sprint-modal')")); }
    seen.push({ name, theme, data, d, closed });
  }
  const whole = seen.length === 6 && seen.every((x) => x.data === x.theme && !!x.d);
  ok('PF1 [successor] in all four themes and both of Machina\'s rooms a screenplay\'s Publish opens the window straight, says first that nothing is posted, and no box of doors stands', whole && seen.every((x) => !x.d.box && x.d.first === 'Nothing is posted. This is how it will look.'), { seen: seen.map((x) => [x.name, x.data, x.d && [x.d.box, x.d.first]]) });
  ok('PF2 [successor] the two Copies\' words read at 4.5 to 1 or better', whole && seen.every((x) => x.d.copies.length === 2 && x.d.copies.every((b) => b.ratio >= 4.5)), { copies: seen.map((x) => [x.name, x.d?.copies]) });
  ok('PF3 [successor] the window\'s close shuts it and leaves no box behind', whole && seen.every((x) => x.closed), { closed: seen.map((x) => [x.name, x.closed]) });
  ok('PF0 every page opened and every control was reached by a real pointer', unreached.length === 0 && shut.length === 0, { unreached: unreached.slice(0, 8), shut });
}, { label: 'script-publish-fills' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1500)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nSCRIPT-PUBLISH-FILLS VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-PUBLISH-FILLS VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
