// THE "ADD A FONT..." FIELD AND ITS TWO BUTTONS WEAR THE THEME (Fable, Dec 4, 2:11 pm: "Yes, dress the 'Add a font...' field and its two buttons in each theme's own controls, as your
// native-controls tip did (L34). Red first, pictures in the three themes, both rooms in Arbor.") Pressing the row opened a bare white browser field and two grey browser buttons.
// The Front menu, the font list and "Add a font..." are each pressed with a real pointer, after being shown to be on top where they are pressed.
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm: the new Text tab is on for everyone, and it draws the two scope choices as icons). The measure is still the scope button as the theme dresses it: where none is drawn, one is put in the same place for the length of the read and taken out again. No check's line changed.
//   N1  the field is the theme's: a solid edge in the colour of the menu's own scope buttons, no ground of the browser's, the faces' size and ink
//   N2  both buttons are the theme's: the scope buttons' edge, lettering, size and ink, no browser face
//   N3  what she types, the faint hint and the buttons' words can be read against the menu (4.5 : 1; the hint 3 : 1)
//   N4  the field has a row of the list to itself and nothing runs past the list's edges
//   N5  by keyboard, the button that has focus says so
//   N6  it still works: a name typed and "Add" pressed puts the face in the list
// Arbor's room is chosen and read back, both rooms. Run (repo root; the Actions harness): node apps/desktop/scripts/harness/type-add-field-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'type-add-field');
fs.mkdirSync(FRAMES, { recursive: true });

const FORM = `(() => { const list = document.querySelector('.wz-sliver .wz-type-list'); const form = list && list.querySelector('.wz-type-addform'); if (!form) return null;
  const input = form.querySelector('.wz-type-addinput'); const buttons = [...form.querySelectorAll('button')]; let scope = document.querySelector('.wz-sliver .wz-type-scope[data-on="false"]'); let probe = null; if (!scope) { probe = scope = document.createElement('button'); probe.className = 'wz-type-scope'; probe.setAttribute('data-on', 'false'); list.parentElement.appendChild(probe); } const face = list.querySelector('.wz-type-row:not([data-current="true"])');
  const scopeLook = (() => { const s = getComputedStyle(scope); return { style: s.borderTopStyle, edge: s.borderTopColor, bg: s.backgroundColor, ink: s.color, family: s.fontFamily, size: s.fontSize, radius: s.borderTopLeftRadius }; })(); if (probe) probe.remove();
  const rgb = (c) => { const x = document.createElement('canvas').getContext('2d'); x.canvas.width = x.canvas.height = 1; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const ground = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; } } return layers.reverse().reduce((u, t) => over(t, u), [255, 255, 255, 1]); };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (ink, el) => { const g = ground(el); const a = lum(over(rgb(ink), g)), b = lum(g); return Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100; };
  const look = (el) => { const s = getComputedStyle(el); return { style: s.borderTopStyle, edge: s.borderTopColor, bg: s.backgroundColor, ink: s.color, family: s.fontFamily, size: s.fontSize, radius: s.borderTopLeftRadius }; };
  const box = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  return { input: Object.assign(look(input), { box: box(input), read: ratio(getComputedStyle(input).color, input), hint: ratio(getComputedStyle(input, '::placeholder').color, input) }),
    buttons: buttons.map((b) => Object.assign(look(b), { words: b.textContent.trim(), box: box(b), read: ratio(getComputedStyle(b).color, b) })),
    scope: scopeLook, face: face ? look(face) : null, list: box(list), form: box(form), listSpill: list.scrollWidth - list.clientWidth }; })()`;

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
    W.wrizoCreateJournalPage({ id: 'tf-1', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, room, name] of [['plateau', 'day', 'Arbor, day'], ['plateau', 'night', 'Arbor, night'], ['flux', null, 'Flux'], ['machina', null, 'Machina']]) {
    for (const [w, h] of [[1366, 768], [2560, 1440]]) {
      const at = `${name} at ${w}`;
      const id = `${theme}-${room || 'one'}-${w}`;
      await app.emulateDpr(1, w, h);
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-tf-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/tf-1'); true`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: at, timeout: 25000 });
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); true`);
      await sleep(1500);
      const worn = await ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') })");
      ok(`P ${at}: the page wears the theme asked for${room ? ' and the room chosen' : ''}`, worn.theme === theme && (!room || worn.room === room), J(worn));
      await app.mouseMove(2, h / 2);
      const open = ((await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) || await press("document.querySelector('.wz-sliver-grip')"))
        && await press("document.querySelector('.wz-sliver .wz-type-face')") && await press("document.querySelector('.wz-sliver .wz-type-add')");
      await app.mouseMove(2, h / 2);
      await sleep(400);
      const f = open ? await ev(FORM) : null;
      ok(`P ${at}: "Add a font..." opens its field by pointer`, !!f && !!f.scope && !!f.face && f.buttons.length >= 1, J({ open, f: !!f }));
      if (!f || !f.scope || !f.face) continue;
      await shot(`${id}-empty`);
      const sc = f.scope;
      // SUPERSEDED (Fable, Dec 23: the drawn look is on every Text tab, a fill and no outline, and "Add a font" wears it). The two originals, verbatim:
      // ok(`N1 ${at}: the field is the theme's`, f.input.style === 'solid' && f.input.edge === sc.edge && /rgba\(0, 0, 0, 0\)|transparent/.test(f.input.bg) && f.input.size === f.face.size && f.input.ink === f.face.ink && f.input.radius === sc.radius, J({ input: f.input, scope: sc, face: f.face }));
      // ok(`N2 ${at}: both buttons are the theme's`, f.buttons.every((b) => b.style === 'solid' && b.edge === sc.edge && /rgba\(0, 0, 0, 0\)|transparent/.test(b.bg) && b.size === sc.size && b.ink === sc.ink && b.family === sc.family && b.radius === sc.radius), J({ buttons: f.buttons, scope: sc }));
      const none = /rgba\(0, 0, 0, 0\)|transparent/;
      ok(`N1 [successor] ${at}: the field is a filled box with no outline, the faces' size and ink`, none.test(f.input.edge) && !none.test(f.input.bg) && f.input.bg === sc.bg && f.input.size === f.face.size && f.input.ink === f.face.ink && f.input.radius === sc.radius, J({ input: f.input, scope: sc, face: f.face }));
      ok(`N2 [successor] ${at}: both buttons are the theme's, as the scope's is`, f.buttons.every((b) => none.test(b.edge) && b.bg === sc.bg && b.size === sc.size && b.ink === sc.ink && b.family === sc.family && b.radius === sc.radius), J({ buttons: f.buttons, scope: sc }));
      ok(`N3 ${at}: the typed name, the hint and the buttons' words can be read`, f.input.read >= 4.5 && f.input.hint >= 3 && f.buttons.every((b) => b.read >= 4.5), J({ typed: f.input.read, hint: f.input.hint, buttons: f.buttons.map((b) => b.read) }));
      ok(`N4 ${at}: the field has its own row and nothing runs past the list`, f.buttons.every((b) => b.box[1] >= f.input.box[3] && b.box[0] >= f.list[0] && b.box[2] <= f.list[2]) && f.input.box[0] >= f.list[0] && f.input.box[2] <= f.list[2] && f.input.box[2] - f.input.box[0] >= f.list[2] - f.list[0] - 24 && f.listSpill <= 0, J({ input: f.input.box, buttons: f.buttons.map((b) => b.box), list: f.list, spill: f.listSpill }));
      const typed = await press("document.querySelector('.wz-sliver .wz-type-addinput')");
      await app.cdp('Input.insertText', { text: 'Georgia' });
      for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await sleep(400);
      const focus = await ev("(() => { const a = document.activeElement; if (!a) return null; const s = getComputedStyle(a); return { cls: String(a.className), style: s.outlineStyle, width: s.outlineWidth }; })()");
      ok(`N5 ${at}: the button with the keyboard's focus says so`, typed && !!focus && focus.cls.includes('wz-type-addgo') && focus.style === 'solid' && focus.width === '2px', J(focus));
      await shot(`${id}-typed`);
      const added = await press("document.querySelector('.wz-sliver .wz-type-addgo')");
      ok(`N6 ${at}: "Add" puts the face in the list`, added && await ev("[...document.querySelectorAll('.wz-sliver .wz-type-row[data-device=\"true\"]')].some((e) => e.textContent.startsWith('Georgia'))"), J({ added }));
    }
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nTYPE-ADD-FIELD-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nTYPE-ADD-FIELD-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTYPE-ADD-FIELD-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
