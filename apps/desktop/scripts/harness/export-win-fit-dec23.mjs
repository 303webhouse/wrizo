// EXPORT: the Export window holds its states at 1366 × 768 in all four themes (Fable, Dec 23: "2560 × 1250 first, then 1366 × 768"). The themes check read the
// window at rest there; here, its fuller states: Before You Export with three things to say and the Sources list open, "It Makes", the "?" card, a Section's own
// settings, and nothing ticked.
//   FT1  Machina    FT2  Arbor    FT3  Flux    FT4  Nomad
//        in each state: the window and its buttons on the screen, three columns apart and none scrolling sideways, the right column's parts one under another with
//        the preview still a page (150 or more tall), "It Makes" inside the window and clear of the cards
//   FT0  every page opened, every control was reached, and every state was there to measure
// Run: node scripts/harness/export-win-fit-dec23.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['FT1', 'FT2', 'FT3', 'FT4', 'FT0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const WORDS = (k) => Array.from({ length: 18 }, (_, i) => `Line ${i + 1} of chapter ${k}: the tide had gone out further than anyone on the quay could remember.`).join('\n\n');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const THEMES = [['machina', 'machina', 'FT1'], ['plateau', 'arbor', 'FT2'], ['flux', 'flux', 'FT3'], ['nomad', 'nomad', 'FT4']];

/** Runs in the page: what of the window is not where it should be. */
function readShape() {
  const w = document.querySelector('[data-export-window]');
  if (!w) return null;
  const wr = w.getBoundingClientRect();
  const out = [];
  const box = (e) => e.getBoundingClientRect();
  const inside = (e) => { const r = box(e); return r.width > 0 && r.height > 0 && r.left >= wr.left - 0.5 && r.right <= wr.right + 0.5 && r.top >= wr.top - 0.5 && r.bottom <= wr.bottom + 0.5; };
  if (wr.left < -0.5 || wr.top < -0.5 || wr.right > innerWidth + 0.5 || wr.bottom > innerHeight + 0.5) out.push(`window ${Math.round(wr.width)}x${Math.round(wr.height)}`);
  for (const sel of ['[data-export-back]', '[data-export-close]', '[data-export-preview]', '[data-export-before]', '[data-export-name]', '[data-export-go]', '[data-export-tickall]']) {
    const e = w.querySelector(sel);
    if (e && !inside(e)) out.push(`outside ${sel}`);
  }
  const cols = [...w.querySelectorAll('.wz-export-cols > section')];
  cols.forEach((c, i) => {
    if (c.scrollWidth - c.clientWidth > 1) out.push(`column ${i + 1} scrolls sideways by ${c.scrollWidth - c.clientWidth}`);
    if (i && box(cols[i - 1]).right > box(c).left + 0.5) out.push(`columns ${i} and ${i + 1} meet`);
  });
  const right = cols[2];
  if (right) {
    const parts = [...right.children].filter((e) => box(e).height > 0 && !['absolute', 'fixed'].includes(getComputedStyle(e).position));
    for (let i = 1; i < parts.length; i += 1) if (box(parts[i - 1]).bottom > box(parts[i]).top + 0.5) out.push(`right column: ${parts[i - 1].className} over ${parts[i].className}`);
    const last = parts[parts.length - 1];
    if (last && box(last).bottom > wr.bottom + 0.5) out.push(`right column runs ${Math.round(box(last).bottom - wr.bottom)} below the window`);
  }
  const page = w.querySelector('.wz-export-sheet, .wz-export-word, .wz-export-none');
  if (page && box(page).height < 150) out.push(`preview ${Math.round(box(page).height)} tall`);
  const makes = document.querySelector('[data-export-makes]');
  if (makes) {
    const m = box(makes), cards = w.querySelector('.wz-export-cards');
    if (!(m.left >= wr.left - 0.5 && m.right <= wr.right + 0.5 && m.top >= wr.top - 0.5 && m.bottom <= wr.bottom + 0.5)) out.push(`It Makes leaves the window ${J4([m.left, m.top, m.right, m.bottom])}`);
    if (cards && m.left < box(cards).right - 0.5) out.push('It Makes covers the cards');
  }
  function J4(a) { return JSON.stringify(a.map(Math.round)); }
  return { out, makes: !!makes, fonts: !!w.querySelector('[data-format-faces]'), section: !!w.querySelector('[data-export-section-panel]'), lines: w.querySelectorAll('[data-bx-line]').length, stopped: !!w.querySelector('[data-export-tickall]') };
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = []; const missed = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 500) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const hover = async (sel, wait = 800) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  let n = 0;
  const open = async (theme) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-preview','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' })); null`);
    await fresh();
    const ids = [1, 2, 3].map((k) => `ft-${tag}-${k}`);
    const board = `ft-${tag}-plan`, note = `ft-${tag}-note`;
    const card = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.2, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    await ev(`(() => { const W = window, ids = ${J(ids)}; const p = W.wrizoCreateProject('Tidebreak');
      W.wrizoCreateJournalPage({ id: ${J(board)}, text: 'Plan board', pageType: 'board', origin: 'loose', source: 'page', boxes: ${J([card('c1', 'Alpha', 0), card('c2', 'Beta', 1)])}, createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(note)}, text: 'Field notes\\nThe rain came late.', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
      ${ids.map((id, k) => `W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(k === 2 ? '' : WORDS(k + 1))}, projectId: p.id, origin: 'project', source: 'page', orderIndex: ${k}, createdAt: '2026-04-01T00:00:0${k + 2}.000Z' });`).join('\n')}
      ${['Harbour', 'Crossing', 'Landfall'].map((name, k) => `W.wrizoPatchEntry(${J(ids[k])}, { pageSettings: ${J({ ...(k === 1 ? { ...PS, margins: 'wide' } : PS), name, level: 0 })}${k === 0 ? `, planBoardId: ${J(board)}` : ''} });`).join('\n')}
      W.wrizoPatchEntry(${J(board)}, { pageLinks: ${J([{ id: 'l1', aEntryId: board, aBoxId: 'c1', bEntryId: ids[0], createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z' }])} });
      W.wrizoDocSettings?.addAsset(ids[0], { entryId: ${J(note)} });
      W.wrizoFlushNow(); return null; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${ids[0]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${ids[0]}'); null`);
    await fresh();
    if (!(await until(`document.documentElement.getAttribute('data-theme') === ${J(theme)} && !!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key="publish"]') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(theme);
    await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(1200);
    await app.keyCombo('e', { shift: true });
    await sleep(900);
    if (!(await until("!!document.querySelector('[data-export-window]')", 'the Export window', 10000))) shut.push(`${theme}:window`);
    await sleep(600);
    return ids;
  };

  for (const [theme, name, key] of THEMES) {
    const bad = [];
    const read = async (state, there) => {
      const s = await ev(`(${readShape})()`);
      if (!s || !there(s)) missed.push(`${name}:${state}`);
      await frame(`fit-${name}-${state}-1366`);
      for (const m of s?.out ?? []) bad.push(`${state}: ${m}`);
    };
    let ids = await open(theme);
    await press('[data-export-choose]', 600);
    await press('[data-export-window] [data-attach] input', 900);
    await read('before', (s) => s.lines === 3);
    await hover('[data-export-way="pdf"] .wz-export-pick');
    await read('makes', (s) => s.makes);
    await press('[data-export-way="pdf"] .wz-export-pick', 1800);
//> await press('[data-export-ask]', 700);
//> await read('about', (s) => s.about);
//> await press('[data-export-panel-back]', 500);
    // SUPERSEDED (Fable, Dec 25): the PDF's card is gone; its fonts, opened, are the state to hold
    await press('[data-format-face]', 700);
    await read('fonts', (s) => s.fonts);
    await press('[data-format-face]', 400);
    await press('[data-export-way="docx"] .wz-export-pick', 700);
    await press(`[data-export-section="${ids[1]}"]`, 700);
    await read('section', (s) => s.section);
    ids = await open(theme);
    // SUPERSEDED (Fable, Dec 26, 10:28: a Section with nothing in it opens unticked, so pressing every box would tick it): every ticked box is pressed, and no other. The old line verbatim:
    //> for (const id of ids) await press(`[data-export-part="${id}"] input`, 400);
    for (const id of ids) if (await app.evalJs(`!!document.querySelector('[data-export-part="${id}"] input:checked')`)) await press(`[data-export-part="${id}"] input`, 400);
    await read('stopped', (s) => s.stopped);
    console.log(`${key} ${name}: ${J(bad)}`);
    ok(`${key} ${name}: at 1366 × 768 the window holds every state`, bad.length === 0, bad.slice(0, 12));
  }

  ok('FT0 every page opened, every control was reached, and every state was there to measure', unreached.length === 0 && shut.length === 0 && missed.length === 0, { unreached: unreached.slice(0, 10), shut, missed });
}, { label: 'export-win-fit' });

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1600)}]`}`); }
const missing = NAMES.length - checks.length;
console.log(fails === 0 && !missing ? `\nEXPORT-WIN-FIT VERIFY: PASS (${checks.length} checks)` : `\nEXPORT-WIN-FIT VERIFY: FAIL - ${fails + missing}/${NAMES.length} failed`);
process.exit(fails === 0 && !missing ? 0 : 1);
