// FLUX'S TWEAKS, DEC 2, SEARCH (Nick's notes: wrizors-dec2/notes-dec2-flux-and-bugs.md C10; Fable, Dec 2 4:17 pm, INK): "the found word is the easiest thing on the page to see, in both rooms
// (3:1 at least, with an edge). Mend the stray mark and the header's two styles."
//
// S1  the found word on a LIGHT page: its ground holds 3:1 against the paper, its letters 4.5:1 against that ground, and a line (the edge) is drawn under it. Read from the PIXELS.
// S2  the same on a DARK page
// S3  the same words in the list of results wear a solid mark (3:1 against the panel) with an edge
// S4  the chosen scope's orange line is its own left border, inside the button (not a loose tick standing before the word)
// S5  "Close" and the panel's title are set in one style
// A1-A4, M1-M4  Arbor and Machina had the same fault (Fable, Dec 3, 1:10 am: "mend the found word there too"): S1's reading on each page tone, and S3's reading beside it
//        Their rooms are pinned with the page: a light page in the day room, a dark page in the night room (the harness's own pins), so the clock cannot change a verdict.
// "Letters" is the contrast her letters reach on at least one pixel in a hundred of the word's box (it read only the twelve commonest colours, which thin letters seldom make).
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/flux-dec2-search.mjs
Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });   // the live defaults
const { withHarness } = await import('../runtime-verify.mjs');
import { findAndReplace } from './find-box/doors.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const rgbOf = (c) => { const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(c || ''); return m ? [+m[1], +m[2], +m[3]] : null; };
const lum = (v) => { if (!v) return NaN; const [r, g, b] = v.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 });
  await app.evalJs(`(() => { const W = window; const d = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, d.id);
    W.wrizoCreateJournalPage({ id: 'ds-1', text: 'The rain had not stopped and the river was already at the second stair.\\nNobody came down the lane.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(400);
}
async function open(app, tone, theme = 'flux') {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`localStorage.setItem('wrizo-theme-prefs', ${q(JSON.stringify({ voice: 'serif', page: tone, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${q(theme)}); null`);
  const pin = theme === 'plateau' ? `&arbor2=1&arbor2room=${tone === 'light' ? 'day' : 'night'}` : '';
  await app.evalJs(`history.replaceState(null, '', ${q(`/?reorg=1${pin}#/page/ds-1`)}); null`);
  await app.reload();
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-top-search]')", { label: `the page (${theme}, ${tone})`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-rail-more')", { label: `the page (${theme}, ${tone})`, timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await wear(theme, (js) => app.evalJs(js));
  await sleep(1400);
  if (theme === 'machina') { await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone)}); null`); await sleep(900); }   // her Room row: Always day / Always night
  // PARKED (EXPORT; piece J, Dec 25: the top row's Search opens the box, "Find or Do"; the Search panel opens now only from the box's "Find and Replace"). As the lines stood, verbatim:
  //   await app.evalJs("document.querySelector('[data-top-search]').click(); null");
  //   await app.waitFor("!!document.querySelector('.reorg-search-field input')", { label: 'the search menu', timeout: 8000 }).catch(() => {});
  await findAndReplace(app, { replace: false });
  await sleep(700);
  await app.evalJs("document.querySelector('.reorg-search-field input').focus(); null");
  await app.type('river');
  await app.waitFor("!!(window.CSS && CSS.highlights && [...CSS.highlights.keys()].some((k) => /^wz-search/.test(k)))", { label: 'the found word lit', timeout: 8000 }).catch(() => {});
  await sleep(1200);
  await app.mouseMove(8, 8); await sleep(300);
}
// the found word's pixels, read from a screenshot drawn back into a canvas: its ground (the commonest colour in its box), the paper beside it, and the other colours
async function wordPixels(app) {
  const rect = await app.evalJs(`(() => { const names = [...CSS.highlights.keys()].filter((k) => /^wz-search/.test(k)); for (const n of names) { for (const r of CSS.highlights.get(n)) { const b = r.getBoundingClientRect(); if (b.width > 8 && r.startContainer.parentElement.closest('.forward-only-editor')) return { x: b.x, y: b.y, w: b.width, h: b.height }; } } return null; })()`);
  if (!rect) return null;
  const png = await app.screenshot();
  return app.evalJs(`new Promise((res) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const r = ${q(rect)}; const count = (x, y, w, h) => { const d = g.getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data; const m = new Map(); for (let i = 0; i < d.length; i += 4) { const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ rgb: k.split(',').map(Number), n })); };
    const box = count(r.x + 1, r.y + 1, r.w - 2, r.h - 2); const paper = count(r.x + r.w + 160, r.y - 2, 6, 6)[0];
    const rows = []; for (let y = Math.floor(r.y + r.h * 0.6); y <= Math.ceil(r.y + r.h + 3); y++) rows.push(count(r.x + 2, y, r.w - 4, 1)[0]);
    const cut = document.createElement('canvas'); cut.width = Math.ceil(r.w) + 8; cut.height = Math.ceil(r.h) + 8; cut.getContext('2d').drawImage(img, Math.floor(r.x) - 4, Math.floor(r.y) - 4, cut.width, cut.height, 0, 0, cut.width, cut.height);
    res({ box, paper: paper.rgb, rows: rows.map((x) => x.rgb), rect: r, crop: cut.toDataURL() }); }; img.src = 'data:image/png;base64,' + ${q(png)}; })`);
}
const judge = (p) => {
  if (!p) return { pass: false, why: 'no found word on the page' };
  const ground = p.box[0].rgb;
  const vsPaper = ratio(ground, p.paper);
  // her letters: walk the box's colours from the furthest from the ground, until one pixel in a hundred (six at least) is counted
  const total = p.box.reduce((n, c) => n + c.n, 0);
  let seen = 0, letters = 1;
  for (const c of p.box.map((c) => ({ r: ratio(c.rgb, ground), n: c.n })).sort((a, b) => b.r - a.r)) { seen += c.n; letters = c.r; if (seen >= Math.max(6, total * 0.01)) break; }
  // the edge: a whole row, at the word's foot, mostly one colour that is neither the ground nor the paper
  const edge = p.rows.some((c) => ratio(c, ground) >= 1.5 && ratio(c, p.paper) >= 1.2);
  const pass = vsPaper >= 3 && letters >= 4.5 && edge;
  return { pass, ground, paper: p.paper, vsPaper, letters, edge, ...(pass ? {} : { top: p.box.slice(0, 12).map((c) => `${c.rgb.join('.')}x${c.n}`), crop: p.crop }) };
};

// the found word in the list of results: its mark against the panel behind it, her letters on the mark, and an edge under it
async function listMark(app) {
  const list = await app.evalJs(`(() => { const m = document.querySelector('.reorg-search-hit mark'), p = document.querySelector('.wz-tutor-panel'); if (!m || !p) return null; const s = getComputedStyle(m);
    let ground = null; for (let x = m.parentElement; x && !ground; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (c && !/rgba\\([^)]*,\\s*0\\)$/.test(c) && c !== 'transparent') ground = c; }
    return { mark: s.backgroundColor, ink: s.color, ground, edge: [s.borderBottomWidth, s.borderBottomColor] }; })()`);
  if (!list) return { pass: false, why: 'no marked word in the list' };
  const vsPanel = ratio(rgbOf(list.mark), rgbOf(list.ground)), letters = ratio(rgbOf(list.ink), rgbOf(list.mark));
  return { pass: vsPanel >= 3 && letters >= 4.5 && parseFloat(list.edge[0]) >= 1, vsPanel, letters, ...list };
}

await withHarness(async (app) => {
  await seed(app);
  for (const [id, tone] of [['S1', 'light'], ['S2', 'dark']]) {
    await open(app, tone);
    const r = judge(await wordPixels(app));
    ok(`${id} [${tone} page] the found word: its ground 3:1 against the paper, its letters 4.5:1 on that ground, a line under it`, r.pass, r);
  }
  const s3 = await listMark(app);
  ok('S3 in the list of results the found word wears a solid mark, 3:1 against the panel, with an edge', s3.pass, s3);

  const scope = await app.evalJs("(() => { const b = document.querySelector('.reorg-search-scopes > button[aria-pressed=\"true\"]'); if (!b) return null; const s = getComputedStyle(b); return { left: s.borderLeftColor, w: parseFloat(s.borderLeftWidth) || 0, pad: parseFloat(s.paddingLeft) || 0, shadow: s.boxShadow }; })()");
  ok('S4 the chosen scope\'s orange line is its own left border, with room before the word, not a loose tick', !!scope && scope.left === 'rgb(255, 152, 0)' && scope.w >= 2 && scope.pad >= 5 && scope.shadow === 'none', scope);

  // SUCCESSOR (Fable, Dec 25, 11:45: the menu draws no "‹ Close"; the title stands alone).
  //> const head = await app.evalJs("['.reorg-search-back', '.reorg-search-title'].map((q) => { const e = document.querySelector(q); if (!e) return null; const s = getComputedStyle(e); return [s.fontFamily, s.fontSize, s.letterSpacing, s.textTransform, s.fontWeight].join(' | '); })");
  const HEAD = "(() => { const drawn = (q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }; return { close: drawn('.reorg-search-back'), title: drawn('.reorg-search-title') }; })()";
  const head = await app.evalJs(HEAD);
  //> ok('S5 "Close" and the title are set in one style', Array.isArray(head) && !!head[0] && head[0] === head[1], head);
  ok('S5 the title stands alone at the head: it is drawn, and no "‹ Close" beside it', head.title === true && head.close === false, head);
  await app.evalJs("(() => { const s = document.createElement('style'); s.id = 's5m'; s.textContent = '.reorg-search-back{display:inline-block !important; visibility:visible !important}'; document.head.appendChild(s); return true; })()");
  const headM = await app.evalJs(HEAD);
  ok('S5M (mutant) a drawn "‹ Close" turns the read of S5 red', headM.close === true, headM);
  await app.evalJs("document.getElementById('s5m').remove(); true");

  for (const [id, theme, name] of [['A', 'plateau', 'Arbor'], ['M', 'machina', 'Machina']]) {
    for (const [n, tone] of [[1, 'light'], [3, 'dark']]) {
      await open(app, tone, theme);
      const r = judge(await wordPixels(app));
      ok(`${id}${n} [${name}, ${tone} page] the found word: its ground 3:1 against the paper, its letters 4.5:1 on that ground, a line under it`, r.pass, r);
      const l = await listMark(app);
      ok(`${id}${n + 1} [${name}, ${tone} page] in the list of results the found word wears a solid mark, 3:1 against the panel, with an edge`, l.pass, l);
    }
  }
});

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 9000)}`);
// SUCCESSOR: one more line, S5M.
//> const EXPECTED = 14;   // and THEME
const EXPECTED = 15;   // and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-SEARCH VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-SEARCH VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
