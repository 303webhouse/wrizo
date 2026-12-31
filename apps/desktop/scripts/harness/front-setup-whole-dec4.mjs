// THE FRONT MENU'S PAGE SETUP IS WHOLE (Fable, Dec 4, 4:03 am, on FIX's Machina sweep: "Page Setup must be whole inside the menu at 1366, 1920 and 2560,
// on a screenplay and on a prose Page. Red first, with a real pointer on Wide"; "4, the 11 px darker band along the bottom, right of the rail: find what draws it and take it out").
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm: the new Text tab is on for everyone, and there Page Setup opens from an icon at the tab's foot, so Machina's reads press that icon first; the readings are unchanged). The line as it stood, verbatim:
// // Machina draws Page Setup at the foot of the Front menu's TEXT tab. Arbor and Flux head it behind the kind button on the SECTIONS tab; where a Page there offers none, that is printed and not counted.
// Machina opens Page Setup from the icon at the foot of the Front menu's TEXT tab. Arbor and Flux head it behind the kind button on the SECTIONS tab; where a Page there offers none, that is printed and not counted.
//   S1  nothing of Page Setup runs past either side of the menu
//   S2  Wide is pressed with a real pointer, and the Page saves it
//   S3  Machina, wider than 1366: no Form's name is cut short (at 1366 a screenplay's desk is 163 px; printed, not counted)
//   (parked) S4    a screenplay's page stays where it was when the menu opens, and the menu lies over neither it nor the rail
//   (parked) S4-B    the same page, with the menu over neither it nor the rail
//   S4-C a screenplay's page keeps its right edge and top when the menu opens; past the rail, or on a laptop over it: the upper one while open, whole, and the rail whole again when it shuts
//  The press scrolls up and down only: a writer cannot scroll a menu sideways, so a control past its side is not reached
//   B1  Machina: no darker strip is drawn along the bottom of the window, and the window does not scroll (a screenplay, a prose Page, a Board)
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/front-setup-whole-dec4.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { UPPER, RAIL_WHOLE } from '../menu-over-rail.mjs';
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');   // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const parked = [];   // printed on the parked leg (HARNESS_PARKED=1), never counted in the default verdict
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']];

const MEASURE = `(() => {
  const panel = document.querySelector('.wz-sliver-panel'); const setup = [...document.querySelectorAll('.wz-page-setup')].find((e) => e.getClientRects().length);
  const col = [...document.querySelectorAll('.mode-pagecol')].find((e) => e.getClientRects().length); const strip = document.querySelector('.desk-frame-strip');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  if (!panel || !setup) return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), panel: R(panel), setup: null, col: R(col) };
  const pr = panel.getBoundingClientRect();
  const spill = [...setup.querySelectorAll('button, input, select, textarea, span, p')].filter((e) => e.getClientRects().length).map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && (r.right > pr.right + 1 || r.left < pr.left - 1)).map(({ e, r }) => (e.getAttribute('class') || e.tagName) + ' "' + (e.textContent || '').trim().slice(0, 20) + '" ' + Math.round(r.left) + '..' + Math.round(r.right));
  const cut = [...panel.querySelectorAll('.wz-template-row *, .wz-template-row')].filter((e) => e.getClientRects().length && !e.children.length && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 24));
  return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), panel: R(panel), setup: R(setup), col: R(col), rail: R(strip), spill: spill.slice(0, 8), cut, names: panel.querySelectorAll('.wz-template-row').length };
})()`;
// SCRIPT, Dec 22 (Fable, 12:05 pm: "no Page Settings and no Section Settings on a script, in every theme": nothing a script draws or exports reads them). The screenplay's menu measured without them.
const MEASURE_SCRIPT = `(() => {
  const panel = document.querySelector('.wz-sliver-panel'); const col = [...document.querySelectorAll('.mode-pagecol')].find((e) => e.getClientRects().length); const strip = document.querySelector('.desk-frame-strip');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  const cut = panel ? [...panel.querySelectorAll('.wz-template-row *, .wz-template-row')].filter((e) => e.getClientRects().length && !e.children.length && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 24)) : [];
  return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), textOn: document.querySelector('#wz-sliver-tab-text')?.getAttribute('aria-selected') === 'true',
    folds: document.querySelectorAll('.wz-sliver [data-text-fold="pagesetup"], .wz-sliver [data-text-fold="sectionsetup"]').length, zones: document.querySelectorAll('.wz-sliver .wz-page-setup').length,
    panel: R(panel), col: R(col), rail: R(strip), cut, names: panel ? panel.querySelectorAll('.wz-template-row').length : 0 };
})()`;
// the colour drawn at the foot of the window, right of the rail: the first painted ground under a point 3 px up, and under one 30 px up
const FOOT = `(() => { const paint = (y) => { for (const e of document.elementsFromPoint(innerWidth * 0.97, y)) { if (e.closest('.wz-mode-notice')) continue; const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return [c, e.tagName + '.' + String(e.getAttribute('class') || '').split(' ')[0]]; } return null; };
  const host = document.querySelector('.desk-frame-host'); return { low: paint(innerHeight - 3), up: paint(innerHeight - 30), h: innerHeight, scrollH: document.scrollingElement.scrollHeight, hostEnds: host ? Math.round(host.getBoundingClientRect().bottom) : null }; })()`;
const foot = (label, f) => ok(`B1 [${label}]: the desk reaches the foot of the window in one colour, and the window does not scroll`, !!f.low && !!f.up && f.low[0] === f.up[0] && f.scrollH <= f.h, J(f));

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'setup-frames') : path.join(os.tmpdir(), 'setup-frames');
  fs.mkdirSync(shots, { recursive: true });
  const shot = async (name) => { try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shots}/${name}.png`, Buffer.from(r.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  // a real pointer: the control is scrolled to, must be what stands at its own middle, and is pressed there
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; el.scrollIntoView({ block: 'center', inline: 'nearest' }); for (let a = el.parentElement; a; a = a.parentElement) if (a.scrollLeft) a.scrollLeft = 0; const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y); return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), over: hit ? String(hit.className).slice(0, 60) : null }; })()`;
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) { console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(700);
    return true;
  };
  const margins = (id) => ev('window.wrizoFlushNow(); true').then(() => app.localJSON('writer-studio-journal-entries')).then((rows) => (((rows || []).find((r) => r.id === id) || {}).pageSettings || {}).margins || null);
  const chip = (word) => `[...document.querySelectorAll('.wz-page-setup [role="radio"]')].find((b) => b.getClientRects().length && b.textContent.trim() === '${word}')`;

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'fs-prose', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'fs-script', text: '', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 1, pageType: 'script', script: { v: 1, scenes: [{ id: 's1', heading: { id: 's1', t: 'scene', text: 'INT. MILL - NIGHT' }, body: [
      { id: 'b1', t: 'action', text: 'The wheel turns. Water runs over the second step.' }] }] } });
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, themeName] of THEMES) for (const [w, h] of SIZES) for (const [kind, id] of [['prose', 'fs-prose'], ['screenplay', 'fs-script']]) {
    const tag = `${themeName} ${w} ${kind}`;
    await app.emulateDpr(1, w, h);
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: tag, timeout: 25000 }).catch(() => {});
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1500);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) { ok(`${tag}: the page wears the theme it was set to`, false, J(worn)); continue; }
    if (await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) await press("document.querySelector('.wz-sliver-grip')", 'the Front grip, to shut');
    const shut = await ev(MEASURE);
    if (theme === 'machina') foot(`${w} ${kind}`, await ev(FOOT));
    await press("document.querySelector('.wz-sliver-grip')", 'the Front grip');
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is one place, a fold on the Text tab, in all four themes). Machina pressed the foot's icon; Arbor and Flux went through the kind button. As they stood, verbatim:
//     if (theme === 'machina') { await press("document.querySelector('#wz-sliver-tab-text')", 'the TEXT tab'); await press("document.querySelector('.wz-sliver [data-v2-setup]')", 'the Page Setup icon'); }
//     else {
//       await press("document.querySelector('#wz-sliver-tab-parts')", 'the SECTIONS tab');
//       if (await ev("!!document.querySelector('[data-doc-kind]')")) { await press("[...document.querySelectorAll('[data-doc-kind]')].find((e) => e.getClientRects().length)", 'the kind button'); await press("document.querySelector('[data-doc-menu-item=\"setup\"]')", 'Page Setup'); }
//     }
    // PARKED for a screenplay - SUPERSEDED (SCRIPT, Dec 22): S0 to S2 below asked a screenplay's menu for Page Setup too. They stand verbatim and now run on the prose Page alone; the screenplay's successors are here.
    if (kind === 'screenplay') {
      await menuAt(app, 'left', 'text', 700);
      await sleep(900);
      const s = await ev(MEASURE_SCRIPT);
      await shot(`${theme}-${w}-${kind}`);
      ok(`S0-B [successor] [${tag}]: the Front menu's TEXT tab offers a screenplay no Page Settings and no Section Settings`, s.open && s.textOn && s.folds === 0 && s.zones === 0, J(s));
      // PARKED (TUTOR-B; the ruled Elements tab, Fable, Dec 22, 7:26 pm and round 2 section 3: "the eight elements, then Tags. No More"), the old line verbatim:
      //   if (theme === 'machina' && w > 1366) ok(`S3 [${tag}]: no Form's name is cut short`, s.names > 0 && s.cut.length === 0, J({ names: s.names, cut: s.cut, panel: s.panel }));
      if (theme === 'machina' && w > 1366) {
        const eight = await ev("[...document.querySelectorAll('.wz-sliver [data-script-element] .wz-element-name')].map((e) => [e.textContent.trim(), e.scrollWidth > e.clientWidth + 1])");
        ok(`S3-E [successor] [${tag}]: a screenplay's menu holds its eight kinds of line, none cut short, and no Form`, eight.length === 8 && eight.every(([, cut]) => !cut) && s.names === 0, J({ eight, forms: s.names }));
      }
      // PARKED, NOT DELETED (Fable, Dec 25, 9:09 am: at 1366 a script's Front menu lies over the rail while it is open, and that is meant: Nick, Nov 25). It stood as
      //> ok(`S4-B [successor] [${tag}]: the page's right edge and top stay where they were, and the menu lies over neither it nor the rail`, !!shut.col && !!s.col && Math.abs(shut.col[2] - s.col[2]) <= 1 && Math.abs(shut.col[1] - s.col[1]) <= 1 && !!s.panel && s.panel[2] <= s.col[0] + 1 && !!s.rail && s.panel[0] >= s.rail[2], J({ shut: shut.col, open: s.col, panel: s.panel, rail: s.rail }));
      const up = await ev(UPPER); await press("document.querySelector('.wz-sliver-grip')", 'the Front grip, to shut'); await sleep(500); const back = await ev(RAIL_WHOLE);
      ok(`S4-C [successor] [${tag}]: the page's right edge and top stay where they were and the menu lies not over it; it stands past the rail, or on a laptop over it: the upper one, whole, and the rail whole again when it shuts`, !!shut.col && !!s.col && Math.abs(shut.col[2] - s.col[2]) <= 1 && Math.abs(shut.col[1] - s.col[1]) <= 1 && !!s.panel && s.panel[2] <= s.col[0] + 1 && !!up && (w >= 1600 ? !up.over : !up.over || up.upper) && up.whole && back.ok, J({ shut: shut.col, open: s.col, panel: s.panel, up, back }));
      if (w === 1366) parked.push({ name: `PARKED (was "S4 [${tag}]: the page stays where it was ...") - the page now gives the menu its room; live successor: S4-C`, pass: !!shut.col && !!s.col && J(shut.col) !== J(s.col) });
      continue;
    }
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings stands under Settings: it is opened first, as she would. As it stood, verbatim:
    //> await menuAt(app, 'left', 'text', 700); await press("document.querySelector('[data-text-fold=\"pagesetup\"]')", 'the Page Setup fold');
    await menuAt(app, 'left', 'text', 700); await press("document.querySelector('[data-text-fold=\"settings\"]')", 'Settings'); await press("document.querySelector('[data-text-fold=\"pagesetup\"]')", 'the Page Setup fold');
    await sleep(900);
    const m = await ev(MEASURE);
    if (!m.setup) {
// SUPERSEDED (POLISH, Dec 18): only Machina was asked to offer it. As it stood, verbatim:
//       if (theme === 'machina') ok(`S0 [${tag}]: Page Setup stands in the Front menu`, false, J(m));
//       else console.log(`  NOTE [${tag}]: no Page Setup is offered in this Front menu ${J(m)}`);
      ok(`S0 [${tag}]: Page Setup stands in the Front menu`, false, J(m));
      continue;
    }
    await ev("(() => { const el = document.querySelector('.wz-page-setup'); el.scrollIntoView({ block: 'center' }); for (let a = el; a; a = a.parentElement) if (a.scrollLeft) a.scrollLeft = 0; return true; })()");
    await sleep(400);
    await shot(`${theme}-${w}-${kind}`);
    ok(`S1 [${tag}]: nothing of Page Setup runs past either side of the menu`, m.open && m.spill.length === 0, J({ panel: m.panel, spill: m.spill }));
    const pressed = await press(chip('Wide'), 'Wide');
    const saved = await margins(id);
    ok(`S2 [${tag}]: Wide is pressed with a real pointer, and the Page saves it`, pressed && saved === 'wide', J({ pressed, saved, panel: m.panel }));
    await press(chip('Normal'), 'Normal');
    // SUPERSEDED (Fable, Dec 22, 8:26 pm: the old Forms (Presets) list left the foot of Text for every Page; its names are on the Sections heading's Presets list). As it stood:
    // if (theme === 'machina' && (w > 1366 || kind === 'prose')) ok(`S3 [${tag}]: no Form's name is cut short`, m.names > 0 && m.cut.length === 0, J({ names: m.names, cut: m.cut, panel: m.panel }));
    // else if (theme === 'machina') console.log(`  NOTE [${tag}]: Forms names cut ${J(m.cut)} in a menu ${J(m.panel)}`);
    if (theme === 'machina' && (w > 1366 || kind === 'prose')) ok(`S3-B [${tag}]: the Text tab holds no Form (the list moved to Sections' Presets)`, m.names === 0, J({ names: m.names, panel: m.panel }));
    // ---- PARKED - SUPERSEDED (Fable, Dec 4 5:52 am: a screenplay's page now gives the menu its room, as a prose Page does; script-front-yield-dec4.mjs). The original, verbatim:
    // if (kind === 'screenplay') ok(`S4 [${tag}]: the page stays where it was, and the menu lies over neither it nor the rail`, !!shut.col && J(shut.col) === J(m.col) && m.panel[2] <= m.col[0] + 1 && !!m.rail && m.panel[0] >= m.rail[2], J({ shut: shut.col, open: m.col, panel: m.panel, rail: m.rail }));
    if (kind === 'screenplay') ok(`S4-B [successor] [${tag}]: the page's right edge and top stay where they were, and the menu lies over neither it nor the rail`, !!shut.col && !!m.col && Math.abs(shut.col[2] - m.col[2]) <= 1 && Math.abs(shut.col[1] - m.col[1]) <= 1 && m.panel[2] <= m.col[0] + 1 && !!m.rail && m.panel[0] >= m.rail[2], J({ shut: shut.col, open: m.col, panel: m.panel, rail: m.rail }));
    if (kind === 'screenplay' && w === 1366) parked.push({ name: `PARKED (was "S4 [${tag}]: the page stays where it was ...") - the page now gives the menu its room; live successor: S4-B`, pass: !!shut.col && !!m.col && J(shut.col) !== J(m.col) });
  }
  await ev("localStorage.setItem('wrizo-theme', 'machina'); window.wrizoCreateJournalPage({ id: 'fs-board', text: '', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', type: 'text', x: .1, y: .1, w: .2, h: .12, text: 'The flood' }] }); window.wrizoFlushNow(); true");
  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/fs-board'); true");
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-stage') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 25000 }).catch(() => {});
    await sleep(1500);
    foot(`${w} board`, await ev(FOOT));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
const parkedBad = parked.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') { for (const c of parked) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}`); console.log(`\nFRONT-SETUP-WHOLE-DEC4 PARKED: ${parkedBad || !parked.length ? 'FAIL' : 'PASS'} (${parked.length} records)`); }
console.log(bad ? `\nFRONT-SETUP-WHOLE-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFRONT-SETUP-WHOLE-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
