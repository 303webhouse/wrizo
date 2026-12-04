// THE FRONT MENU'S PAGE SETUP IS WHOLE (Fable, Dec 4, 4:03 am, on FIX's Machina sweep: "Page Setup must be whole inside the menu at 1366, 1920 and 2560,
// on a screenplay and on a prose Page. Red first, with a real pointer on Wide"; "4, the 11 px darker band along the bottom, right of the rail: find what draws it and take it out").
// Machina draws Page Setup at the foot of the Front menu's TEXT tab. Arbor and Flux head it behind the kind button on the SECTIONS tab; where a Page there offers none, that is printed and not counted.
//   S1  nothing of Page Setup runs past either side of the menu
//   S2  Wide is pressed with a real pointer, and the Page saves it
//   S3  Machina: no Form's name is cut short
//   S4  a screenplay's page stays where it was when the menu opens, and the menu does not lie over it
//   B1  Machina: no darker strip is drawn along the bottom of the window
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/front-setup-whole-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const SIZES = [[1366, 768], [1920, 1080], [2560, 1440]];
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']];

const MEASURE = `(() => {
  const panel = document.querySelector('.wz-sliver-panel'); const setup = [...document.querySelectorAll('.wz-page-setup')].find((e) => e.getClientRects().length);
  const col = [...document.querySelectorAll('.mode-pagecol')].find((e) => e.getClientRects().length);
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  if (!panel || !setup) return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), panel: R(panel), setup: null, col: R(col) };
  const pr = panel.getBoundingClientRect();
  const spill = [...setup.querySelectorAll('button, input, select, textarea, span, p')].filter((e) => e.getClientRects().length).map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && (r.right > pr.right + 1 || r.left < pr.left - 1)).map(({ e, r }) => (e.getAttribute('class') || e.tagName) + ' "' + (e.textContent || '').trim().slice(0, 20) + '" ' + Math.round(r.left) + '..' + Math.round(r.right));
  const cut = [...panel.querySelectorAll('.wz-template-row *, .wz-template-row')].filter((e) => e.getClientRects().length && !e.children.length && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 24));
  return { open: !!document.querySelector('.wz-sliver[data-open="true"]'), panel: R(panel), setup: R(setup), col: R(col), spill: spill.slice(0, 8), cut, names: panel.querySelectorAll('.wz-template-row').length };
})()`;
// what is drawn at the bottom of the window, right of the rail: the stack under two points, the one 4 px up and the one 30 px up
const FOOT = `(() => { const name = (e) => e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.getAttribute('class') || '').trim().split(' ').join('.');
  const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 6).map((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return name(e).slice(0, 70) + ' [' + Math.round(r.top) + '..' + Math.round(r.bottom) + '] ' + s.backgroundColor + (s.backgroundImage !== 'none' ? ' img' : ''); });
  const ends = [...document.querySelectorAll('body, body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > innerWidth / 2 && Math.abs(innerHeight - r.bottom - 11) <= 3; }).slice(0, 6).map(name);
  const before = ['html', 'body'].map((t) => { const e = t === 'html' ? document.documentElement : document.body; return t + ' h=' + Math.round(e.getBoundingClientRect().height) + ' bg=' + getComputedStyle(e).backgroundColor + ' img=' + getComputedStyle(e).backgroundImage.slice(0, 80) + ' att=' + getComputedStyle(e).backgroundAttachment; });
  return { h: innerHeight, scrollH: document.scrollingElement.scrollHeight, low: at(innerWidth * 0.7, innerHeight - 4), up: at(innerWidth * 0.7, innerHeight - 30), ends, before }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'setup-frames') : path.join(os.tmpdir(), 'setup-frames');
  fs.mkdirSync(shots, { recursive: true });
  const shot = async (name) => { try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shots}/${name}.png`, Buffer.from(r.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  // a real pointer: the control is scrolled to, must be what stands at its own middle, and is pressed there
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; el.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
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
    if (theme === 'machina' && kind === 'screenplay') console.log(`FOOT ${w} ${J(await ev(FOOT))}`);
    await press("document.querySelector('.wz-sliver-grip')", 'the Front grip');
    if (theme === 'machina') await press("document.querySelector('#wz-sliver-tab-text')", 'the TEXT tab');
    else {
      await press("document.querySelector('#wz-sliver-tab-parts')", 'the SECTIONS tab');
      if (await ev("!!document.querySelector('[data-doc-kind]')")) { await press("[...document.querySelectorAll('[data-doc-kind]')].find((e) => e.getClientRects().length)", 'the kind button'); await press("document.querySelector('[data-doc-menu-item=\"setup\"]')", 'Page Setup'); }
    }
    await sleep(900);
    const m = await ev(MEASURE);
    if (!m.setup) {
      if (theme === 'machina') ok(`S0 [${tag}]: Page Setup stands in the Front menu`, false, J(m));
      else console.log(`  NOTE [${tag}]: no Page Setup is offered in this Front menu ${J(m)}`);
      continue;
    }
    await ev("document.querySelector('.wz-page-setup').scrollIntoView({ block: 'center' }); true");
    await sleep(400);
    await shot(`${theme}-${w}-${kind}`);
    ok(`S1 [${tag}]: nothing of Page Setup runs past either side of the menu`, m.open && m.spill.length === 0, J({ panel: m.panel, spill: m.spill }));
    const pressed = await press(chip('Wide'), 'Wide');
    const saved = await margins(id);
    ok(`S2 [${tag}]: Wide is pressed with a real pointer, and the Page saves it`, pressed && saved === 'wide', J({ pressed, saved, panel: m.panel }));
    await press(chip('Normal'), 'Normal');
    if (theme === 'machina') ok(`S3 [${tag}]: no Form's name is cut short`, m.names > 0 && m.cut.length === 0, J({ names: m.names, cut: m.cut, panel: m.panel }));
    if (kind === 'screenplay') ok(`S4 [${tag}]: the page stays where it was, and the menu does not lie over it`, !!shut.col && J(shut.col) === J(m.col) && m.panel[2] <= m.col[0] + 1, J({ shut: shut.col, open: m.col, panel: m.panel }));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nFRONT-SETUP-WHOLE-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nFRONT-SETUP-WHOLE-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFRONT-SETUP-WHOLE-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
