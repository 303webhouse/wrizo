// TWO SMALL SIZES FROM THE 2560 SWEEP (Fable, Dec 4, 12:12 pm: "'Add a font...' at 19 px: mend it to the font list's own size, in all three themes, red first. It is the same fault as
// Settings' rows (the paper's size leaking in)." and "Flux's '0' at 7.4 px: say what it is. If she is meant to read it, it takes the readouts' 10 px, in the same tip.")
// The "0" is the raised exponent in the Flux Board's zoom reading, 1.00x10^0: she is meant to read it, it is half of the figure.
// The Front menu is opened by a real pointer and the font list by a real pointer; each thing pressed is first shown to be on top where it is pressed.
//   A1  "Add a font..." is drawn at the size of the faces above it
//   A2  its words begin where the faces' words begin (it is a row of that list)
//   A3  pressing it still opens the name field
//   F1  the Flux Board's zoom exponent is drawn at 10 px
//   F2  it is still raised above the figure and wholly inside the readout strip
// Arbor's room is chosen and read back, both rooms. Run (repo root; the Actions harness): node apps/desktop/scripts/harness/type-add-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'type-add');
fs.mkdirSync(FRAMES, { recursive: true });

// the size as drawn, and where the words begin
const ROWS = `(() => { const list = document.querySelector('.wz-sliver .wz-type-list'); const add = list && list.querySelector('.wz-type-add'); const faces = list ? [...list.querySelectorAll('.wz-type-row')] : [];
  if (!add || !faces.length) return null;
  const px = (e) => Math.round(parseFloat(getComputedStyle(e).fontSize) * (typeof e.currentCSSZoom === 'number' ? e.currentCSSZoom : 1) * 10) / 10;
  const begins = (e) => { const g = document.createRange(); g.selectNodeContents(e); return Math.round(g.getBoundingClientRect().left); };
  return { add: px(add), faces: [...new Set(faces.map(px))], addAt: begins(add), faceAt: [...new Set(faces.map(begins))], words: add.textContent.trim() }; })()`;
const ZOOM = `(() => { const strip = document.querySelector('.flux3-tele'); const b = strip && strip.querySelector('.flux3-tele-zoom b'); const sup = b && b.querySelector('sup');
  if (!sup) return null;
  const box = (e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top * 10) / 10, bottom: Math.round(r.bottom * 10) / 10, w: Math.round(r.width * 10) / 10 }; };
  const g = document.createRange(); g.selectNode(b.firstChild); const figure = g.getBoundingClientRect();
  return { px: parseFloat(getComputedStyle(sup).fontSize), text: sup.textContent, sup: box(sup), figureTop: Math.round(figure.top * 10) / 10, figureBottom: Math.round(figure.bottom * 10) / 10, strip: box(strip) }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const look = (find) => `(() => { const el = (${find}); if (!el) return null; el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y);
    return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)) }; })()`;
  const press = async (find) => {
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look(find)); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) return false;
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
    await sleep(900);
    return true;
  };
  const shot = async (id) => fs.writeFileSync(path.join(FRAMES, `${id}.png`), Buffer.from(await app.screenshot(), 'base64'));

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'ta-1', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'ta-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.12, z: 0, text: 'The flood' }] });
    W.wrizoFlushNow(); return true; })()`);

  const visit = async (id, theme, room, ready) => {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('${ready}') && !document.querySelector('.wz-splash')`, { label: `${theme} ${id}`, timeout: 25000 });
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); true`);
    await sleep(1500);
    return ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') })");
  };

  for (const [theme, room, name] of [['plateau', 'day', 'Arbor, day'], ['plateau', 'night', 'Arbor, night'], ['flux', null, 'Flux'], ['machina', null, 'Machina']]) {
    for (const [w, h] of [[1366, 768], [2560, 1440]]) {
      const at = `${name} at ${w}`;
      await app.emulateDpr(1, w, h);
      const worn = await visit('ta-1', theme, room, '.forward-only-editor');
      ok(`P ${at}: the page wears the theme asked for${room ? ' and the room chosen' : ''}`, worn.theme === theme && (!room || worn.room === room), J(worn));
      await app.mouseMove(2, h / 2);
      const grip = (await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) || await press("document.querySelector('.wz-sliver-grip')");
      const face = grip && await press("document.querySelector('.wz-sliver .wz-type-face')");
      ok(`P ${at}: the Front menu and its font list open by pointer`, face, J({ grip, face }));
      const m = face ? await ev(ROWS) : null;
      ok(`A1 ${at}: "Add a font..." is drawn at the size of the faces above it`, !!m && m.faces.length === 1 && m.add === m.faces[0], J(m));
      ok(`A2 ${at}: its words begin where the faces' words begin`, !!m && m.faceAt.length === 1 && Math.abs(m.addAt - m.faceAt[0]) <= 1, J(m));
      const pressed = face && await press("document.querySelector('.wz-sliver .wz-type-add')");
      if (face) await shot(`${theme}-${room || 'one'}-${w}-field`);
      ok(`A3 ${at}: pressing it opens the name field`, !!pressed && await ev("!!document.querySelector('.wz-sliver .wz-type-addinput')"), J({ pressed }));
      if (pressed) {
        await visit('ta-1', theme, room, '.forward-only-editor');
        if (!(await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')"))) await press("document.querySelector('.wz-sliver-grip')");
        await press("document.querySelector('.wz-sliver .wz-type-face')");
        await ev("document.querySelector('.wz-sliver .wz-type-add') && document.querySelector('.wz-sliver .wz-type-add').scrollIntoView({ block: 'center' }); true");
        await app.mouseMove(2, h / 2);
        await sleep(500);
        await shot(`${theme}-${room || 'one'}-${w}-list`);
      }
    }
  }

  for (const [w, h] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
    const at = `Flux at ${w}`;
    await app.emulateDpr(1, w, h);
    const worn = await visit('ta-b', 'flux', null, '.flux3-tele-zoom');
    await app.mouseMove(2, h / 2);
    const z = await ev(ZOOM);
    ok(`F1 ${at}: the zoom exponent is drawn at 10 px`, worn.theme === 'flux' && !!z && z.px === 10 && z.text === '0', J(z));
    ok(`F2 ${at}: it is raised above the figure and wholly inside the strip`, !!z && z.sup.top < z.figureTop - 1 && z.sup.bottom < z.figureBottom - 1 && z.sup.top >= z.strip.top && z.sup.bottom <= z.strip.bottom, J(z));
    await shot(`flux-board-${w}`);
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nTYPE-ADD-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nTYPE-ADD-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTYPE-ADD-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
