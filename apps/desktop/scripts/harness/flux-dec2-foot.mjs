// FLUX'S PAGE FOOT (Nick, Dec 2: wrizors-dec2/notes-dec2-flux-and-bugs.md A5, A6, A7; Fable's C1). Read in the live page, Flux, a writing page with one connection.
//   TOP    the page's top line ("PAGE // 0x...", words, blocks, connections) is gone, and so is the row of squares under the page
//   HINT   the explaining line under the page is gone
//   BOARD  a Board keeps its own line (components/FluxReadouts.tsx, FluxBoardFrame), seen at the top of its frame; hidden by a rule, the same read finds nothing
//   FOOT   one footer line: "N words · 1 connection · PG n/m", under the page
//   COUNT  N is the app's one wordCount (whitespace split: a lone dash counts, as it does everywhere else)
//   SIZE   "PG n/m" is at the word count's size
//   PLUS   one "+" just right of the page number, on its line, hit-testable
//   BOX    pressed, it opens a box beside the page (never over it) listing the connections; a connection opens to its preview, Dock and Disconnect; Connect another is there
//   RECT   the page, its column and the editor keep their rects, and the editor is the same node
//   LANES  the plain meter reads the same footer; Distraction Free and the plain tracker keep their own lines (their wording is ruled) and gain only the "+"
// FOOT_SHOTS=<dir> writes frames. Run: node scripts/harness/flux-dec2-foot.mjs (from apps/desktop; Actions or a box turn).
import fs from 'node:fs';
import path from 'node:path';
// the footer as she gets it: the live defaults, and her flourish read for real (the older checks pin it off)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.FOOT_SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };

const TEXT = 'The tolls rose — at dawn.\n\nNobody paid.';
const WORDS = TEXT.trim().split(/\s+/).length;   // 8: the app's one count (store/wordCount.ts); a count that skips the lone dash reads 7

const PROBE = `(() => {
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const seen = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1; };
  const all = (s) => [...document.querySelectorAll(s)];
  const page = document.querySelector('.desk-frame-stage .mode-page');
  const foot = all('[data-flux3-foot]').filter(seen);
  const f = foot[0] || null;
  const pg = f && f.querySelector('.wz-pagecount');
  const words = f && f.querySelector('.flux3-glitchbar-count');
  const plus = all('[data-flux3-plus]').filter(seen);
  const p = plus[0] || null;
  let hit = false; if (p) { const r = p.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); hit = !!e && (e === p || p.contains(e)); }
  const box = document.querySelector('[data-flux3-plus-box]');
  return {
    page: R(page),
    head: all('.flux3-dochead').filter(seen).length,
    squares: all('.flux3-port, .flux3-ports').filter(seen).length,
    hint: all('.mode-page .flux-readout-hint').filter(seen).map((e) => e.textContent),
    feet: foot.length, foot: R(f), text: f ? f.textContent.replace(/\\s+/g, ' ').trim() : null,
    pg: R(pg), pgSize: pg ? getComputedStyle(pg).fontSize : null, wordsSize: words ? getComputedStyle(words).fontSize : null,
    pluses: plus.length, plus: R(p), hit,
    own: all('.wz-quiet-count, [data-plain-tracker]').filter(seen).map((e) => ({ lane: e.hasAttribute('data-plain-tracker') ? 'tracker' : 'quiet', text: e.textContent.replace(/\s+/g, ' ').trim(), plus: !!e.querySelector('[data-flux3-plus]') })),
    box: box ? { rect: R(box), rows: [...box.querySelectorAll('[data-flux3-conn]')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim()), preview: !!box.querySelector('[data-flux3-port-node]'),
      acts: [...box.querySelectorAll('[data-port-act]')].map((b) => b.getAttribute('data-port-act')).sort() } : null,
    rects: ['.mode-pagecol', '.mode-page', '.forward-only-editor'].map((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n)).join(','); }).join(' | '),
  };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const S = () => ev(PROBE);
  const snap = async (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  const press = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); return true; };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await ev(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'foot-p1', text: ${J(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    W.wrizoCreateJournalPage({ id: 'foot-p2', text: 'The other page.', createdAt: '2026-04-01T00:00:01.000Z', origin: 'loose', source: 'page' });
    W.wrizoAddPageLink('foot-p1', { bEntryId: 'foot-p2' });
    localStorage.setItem('wrizo-mode-page-foot-p1', 'drafting');
    W.wrizoFlushNow(); })()`);

  const open = async ({ w = 1920, h = 1080, off = false, quiet = false, tracker = true } = {}) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'"); await sleep(300);
    await ev(`(() => { const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.writing; delete p.flourishOff; delete p.distractionFree; const at = new Date().toISOString();
      if (${J(off)}) p.flourishOff = { flux: true, at };
      if (${J(quiet)}) p.distractionFree = { on: true, at };
      localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p));
      const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); s.themeTracker = ${J(tracker)}; s.instrumentsOn = true; s.progress = 'words'; localStorage.setItem('wrizo-writing-settings', JSON.stringify(s)); })()`);
    await ev("history.replaceState(null, '', '/#/page/foot-p1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await wear('flux', ev);
    await app.mouseMove(8, 8);
    await sleep(2000);
    return S();
  };

  const footRe = new RegExp(`^${WORDS} words · 1 connection · pg 1/1$`, 'i');
  for (const [w, h] of [[1920, 1080], [1366, 768]]) {
    const s = await open({ w, h });
    await snap(`foot-rest-${w}`);
    ok(`TOP [${w}] no top line on the page and no row of squares under it`, s.head === 0 && s.squares === 0, { head: s.head, squares: s.squares });
    ok(`HINT [${w}] no explaining line under the page`, s.hint.length === 0, s.hint);
    ok(`FOOT [${w}] one footer under the page: words, connections, page`, s.feet === 1 && /^\d+ words · 1 connection · pg 1\/1$/i.test(s.text || '') && !!s.foot && s.foot.t >= s.page.b - 0.5, { text: s.text, feet: s.feet, foot: s.foot, page: s.page });
    ok(`COUNT [${w}] the footer's words are the app's one count (${WORDS})`, footRe.test(s.text || ''), s.text);
    ok(`SIZE [${w}] the page number is at the word count's size`, !!s.pgSize && s.pgSize === s.wordsSize, { pg: s.pgSize, words: s.wordsSize });
    ok(`PLUS [${w}] one + just right of the page number, on its line, hit-testable`, s.pluses === 1 && s.hit && !!s.pg && s.plus.l >= s.pg.r - 0.5 && s.plus.l - s.pg.r <= 20
      && Math.abs((s.plus.t + s.plus.b) / 2 - (s.pg.t + s.pg.b) / 2) <= 3 && s.plus.b <= h, { pluses: s.pluses, hit: s.hit, plus: s.plus, pg: s.pg });

    await ev("(() => { const n = document.querySelector('.forward-only-editor'); if (n) n.__footMark = 1; })()");
    await press('[data-flux3-plus]'); await sleep(900);
    const o = await S();
    await snap(`foot-open-${w}`);
    ok(`BOX [${w}] the + opens a box beside the page, never over it, listing the connection and offering Connect another`,
      !!o.box && o.box.rows.length === 1 && /other page/i.test(o.box.rows[0]) && o.box.acts.includes('link') && o.box.rect.l >= o.page.r - 0.5 && o.box.rect.r <= w + 0.5 && o.box.rect.t >= -0.5 && o.box.rect.b <= h + 0.5, { box: o.box, page: o.page });
    await press('[data-flux3-plus-box] [data-flux3-conn]'); await sleep(600);
    const r = await S();
    await snap(`foot-conn-${w}`);
    ok(`BOX [${w}] a connection opens to its preview, Dock and Disconnect, and the box still stands clear of the page`,
      !!r.box && r.box.preview && J(r.box.acts) === J(['dock', 'link', 'unlink']) && r.box.rect.l >= r.page.r - 0.5 && r.box.rect.t >= -0.5 && r.box.rect.b <= h + 0.5, { box: r.box, page: r.page });
    await ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))"); await sleep(900);
    const c = await S();
    const kept = await ev("!!(document.querySelector('.forward-only-editor') || {}).__footMark");
    ok(`RECT [${w}] Esc closes it, the page is back where it stood and the editor is the same node`, !c.box && c.rects === s.rects && kept, { before: s.rects, after: c.rects, kept, box: c.box });
  }

  const lanes = [
    ['the plain meter (the flourish off)', { off: true }, 'off', (s) => s.feet === 1 && footRe.test(s.text || '')],
    ['Distraction Free', { quiet: true }, 'quiet', (s) => s.own.length === 1 && s.own[0].lane === 'quiet' && s.own[0].plus && new RegExp(`^${WORDS} words · pg 1/1$`, 'i').test(s.own[0].text)],
    ['the plain tracker', { tracker: false }, 'tracker', (s) => s.own.length === 1 && s.own[0].lane === 'tracker' && s.own[0].plus],
  ];
  for (const [name, opts, tag, lineOk] of lanes) {
    const s = await open(opts);
    await snap(`foot-lane-${tag}`);
    ok(`LANES ${name}: its line, one hit-testable + in it, and no top line or squares`, lineOk(s) && s.pluses === 1 && s.hit && s.head === 0 && s.squares === 0,
      { text: s.text, own: s.own, pluses: s.pluses, hit: s.hit, head: s.head, squares: s.squares });
    const LOOK = `(() => { const d = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return e.tagName + '.' + String(e.className).slice(0, 80) + ' ' + [r.left, r.top, r.width, r.height].map(Math.round).join(',') + ' op=' + getComputedStyle(e).opacity + ' pe=' + getComputedStyle(e).pointerEvents + ' z=' + getComputedStyle(e).zIndex; }; const p = document.querySelector('[data-flux3-plus]'); if (!p) return 'no plus'; const r = p.getBoundingClientRect(), st = document.querySelector('.desk-frame-stage'); return { plus: d(p), stage: d(st), style: st && st.getAttribute('style'), col: d(document.querySelector('.mode-pagecol')), zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom'), write: document.documentElement.hasAttribute('data-wz-write'), at: document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).slice(0, 6).map(d), box: !!document.querySelector('[data-flux3-plus-box]') }; })()`;
    if (tag === 'quiet') {
      console.log('DF at rest ' + J(await ev(LOOK)));
      const q = await ev("(() => { const r = document.querySelector('[data-flux3-plus]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.mouseMove(q.x, q.y); console.log('DF moved ' + J(q) + J(await ev(LOOK)));
      await sleep(900); console.log('DF moved+900 ' + J(await ev(LOOK)));
    }
    await press('[data-flux3-plus]'); await sleep(900);
    const o = await S();
    ok(`LANES ${name}: the + opens the box beside the page`, !!o.box && o.box.rows.length === 1 && o.box.rect.l >= o.page.r - 0.5, { box: o.box, page: o.page });
  }

  await ev("location.hash = '#/'"); await sleep(300);
  await ev("window.wrizoCreateJournalPage({ id: 'foot-b1', text: 'A board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.05, y: 0.1, w: 0.22, h: 0.12, z: 0 }], createdAt: '2026-04-01T00:00:02.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); true");
  // what she can see of the Board's line: shown all the way up, with a size, inside the window
  const LINE = `(() => [...document.querySelectorAll('[data-flux-board-frame] .flux-readout-hint')].filter((e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; }
    const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 6 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }).map((e) => e.textContent.trim()))()`;
  for (const [w, h] of [[1920, 1080], [1366, 768]]) {
    await app.emulateDpr(1, w, h);
    await ev("history.replaceState(null, '', '/#/page/foot-b1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-flux-board-frame]')", { label: 'the board', timeout: 15000 }).catch(() => {});
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await wear('flux', ev);
    await app.mouseMove(8, 8); await sleep(2000);
    const found = await ev(LINE);
    await snap(`foot-board-${w}`);
    await ev("(() => { const st = document.createElement('style'); st.id = 'foot-mutant'; st.textContent = '.flux-board-frame .flux-readout-hint{ display:none !important; }'; document.head.appendChild(st); })()");
    const hidden = await ev(LINE);
    await ev("document.getElementById('foot-mutant')?.remove()");
    // SUPERSEDED (Fable, Dec 4, 5:41 pm: the last old names read Presets, Guide and Card): as it stood, verbatim:
    // ok(`BOARD [${w}] a Board keeps its own line, seen on its frame (and not found once a rule hides it)`, found.length === 1 && /^drag a node ▪ drag its (source|input) to connect$/i.test(found[0]) && hidden.length === 0, { found, hidden });
    ok(`BOARD [${w}] a Board keeps its own line, seen on its frame (and not found once a rule hides it)`, found.length === 1 && /^drag a card ▪ drag its (source|input) to connect$/i.test(found[0]) && hidden.length === 0, { found, hidden });
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const EXPECTED = 27;   // nine at each of two widths, two for each of three lanes, and the Board's line at each width, and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-FOOT VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-FOOT VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
