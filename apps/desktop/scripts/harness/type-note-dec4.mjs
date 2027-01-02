// "NOT ON THIS DEVICE" STANDS UNDER THE NAME, NOT AGAINST IT (Fable, Dec 4, 3:31 pm: "'Georgianot on this device - showing the default': yes, mend it, the note on its own small line
// under the name, in every theme. One CSS rule.") The note had no style at all, so it ran straight on from the face's name.
// A face this device does not have is added through the menu itself, by real presses (the Front menu, the font list, "Add a font...", the name, "Add").
//   M1  the note begins on a line below the name, at the name's own left edge
//   M2  it is small (11 px) and in the app's lettering, not the face's
//   M3  it can be read against the menu (4.5 : 1)
//   M4  nothing runs past the list's edges
// Each is read with that face as the page's face, and again after another face is chosen. Arbor's room is chosen and read back, both rooms.
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/type-note-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const J = (v) => JSON.stringify(v);
const FACE = 'Zzyzx Nowhere Serif';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'type-note');
fs.mkdirSync(FRAMES, { recursive: true });

const NOTE = `(() => { const list = document.querySelector('.wz-sliver .wz-type-list'); const row = list && [...list.querySelectorAll('.wz-type-row[data-device="true"]')].find((e) => e.textContent.startsWith(${J(FACE)}));
  const note = row && row.querySelector('.wz-type-note'); if (!note) return null;
  row.scrollIntoView({ block: 'center' });
  const rects = (n) => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()].filter((r) => r.width > 0); };
  const name = rects(row.firstChild), said = rects(note); const n = (v) => Math.round(v * 10) / 10;
  const rgb = (c) => { const x = document.createElement('canvas').getContext('2d'); x.canvas.width = x.canvas.height = 1; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const layers = []; for (let e = note; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; } }
  const ground = layers.reverse().reduce((u, t) => over(t, u), [255, 255, 255, 1]);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const s = getComputedStyle(note); const a = lum(over(rgb(s.color), ground)), b = lum(ground); const lr = list.getBoundingClientRect();
  return { current: row.dataset.current, nameBottom: n(Math.max(...name.map((r) => r.bottom))), nameLeft: n(name[0].left), noteTop: n(said[0].top), noteLeft: n(Math.min(...said.map((r) => r.left))), noteRight: n(Math.max(...said.map((r) => r.right))), listRight: n(lr.right), spill: list.scrollWidth - list.clientWidth,
    size: s.fontSize, family: s.fontFamily, rowFamily: getComputedStyle(row).fontFamily, read: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100, words: note.textContent }; })()`;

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
  const listOpen = async () => {
    if (!(await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"]')")) && !(await press("document.querySelector('.wz-sliver-grip')"))) return false;
    if (await ev("(() => { const l = document.querySelector('.wz-sliver .wz-type-list'); return !!l && !l.hidden && l.getClientRects().length > 0; })()")) return true;
    return press("document.querySelector('.wz-sliver .wz-type-face')");
  };
  const read = async (at, id, current) => {
    const m = await ev(NOTE);
    await app.mouseMove(2, 400); await sleep(500);
    await shot(id);
    ok(`P ${at}: the face is listed with its note${current === 'true' ? ', as the page\'s face' : ', not the page\'s face'}`, !!m && m.current === current && /not on this device/.test(m.words), J(m));
    // SUCCESSOR (FIX, Jan 1: Arbor’s new letters are measured taller than their line, so the name’s own box reaches about 2 px into the line under it; the lines do not meet). The old line:
    //> ok(`M1 ${at}: the note is on a line below the name, at the name's left edge`, !!m && m.noteTop >= m.nameBottom - 2 && Math.abs(m.noteLeft - m.nameLeft) <= 1.5, J(m));
    ok(`M1 ${at}: the note is on a line below the name, at the name's left edge`, !!m && m.noteTop >= m.nameBottom - 3 && Math.abs(m.noteLeft - m.nameLeft) <= 1.5, J(m));
    ok(`M2 ${at}: it is small and in the app's lettering`, !!m && m.size === '11px' && m.family !== m.rowFamily, J(m));
    ok(`M3 ${at}: it can be read against the menu`, !!m && m.read >= 4.5, J(m));
    ok(`M4 ${at}: nothing runs past the list`, !!m && m.noteRight <= m.listRight && m.spill <= 0, J(m));
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'tn-1', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);

  let added = false;
  for (const [theme, room, name] of [['plateau', 'day', 'Arbor, day'], ['plateau', 'night', 'Arbor, night'], ['flux', null, 'Flux'], ['machina', null, 'Machina']]) {
    for (const [w, h] of [[1366, 768], [2560, 1440]]) {
      const at = `${name} at ${w}`;
      const id = `${theme}-${room || 'one'}-${w}`;
      await app.emulateDpr(1, w, h);
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-tn-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/tn-1'); true`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: at, timeout: 25000 });
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); true`);
      await sleep(1500);
      const worn = await ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') })");
      ok(`P ${at}: the page wears the theme asked for${room ? ' and the room chosen' : ''}`, worn.theme === theme && (!room || worn.room === room), J(worn));
      await app.mouseMove(2, h / 2);
      const open = await listOpen();
      ok(`P ${at}: the Front menu and its font list open by pointer`, open);
      if (!open) continue;
      // the face is added once, through the menu; the list keeps it on this device
      if (!added) {
        const field = (await press("document.querySelector('.wz-sliver .wz-type-add')")) && (await press("document.querySelector('.wz-sliver .wz-type-addinput')"));
        if (field) { await app.cdp('Input.insertText', { text: FACE }); await sleep(300); added = await press("document.querySelector('.wz-sliver .wz-type-addgo')"); }
        ok('P a face this device does not have is added through the menu', added);
        await listOpen();
      }
      // the page's face is chosen again on each pass, by pressing its row, so both states are read every time
      await press(`[...document.querySelectorAll('.wz-sliver .wz-type-row[data-device="true"]')].find((e) => e.textContent.startsWith(${J(FACE)}) && e.dataset.current !== 'true')`);
      await listOpen();
      await read(`${at}, chosen`, `${id}-chosen`, 'true');
      await press("document.querySelector('.wz-sliver .wz-type-row[data-default=\"true\"]')");
      await listOpen();
      await read(`${at}, not chosen`, `${id}-other`, 'false');
    }
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nTYPE-NOTE-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nTYPE-NOTE-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTYPE-NOTE-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
