// THE MAP'S RULER ON A MAP BOARD (TUTOR-B; the World room's brief, tip 4, drawings 04a and 04b). The real app, a real pointer.
//   R1  a Map Board has the ruler's button; a plain Board with no land has none
//   R2  with no scale her first drag asks what the line stands for; Set makes an ordinary line in her ink and an ordinary Card that says it with #scale
//   R3  the next drag says how many of hers it is
//   R4  one Undo takes the label to the Trash and the line away
//   R5  pressed again, the ruler is put away: the pen comes back to her hand, so a drag draws as before; Esc puts it away too
//   R6  one tool at a time (Fable, Dec 23, 7:24 pm): a Map opens with the pen in hand; pressing the ruler puts it down, taking the pen puts the ruler away
//   R7  the ruler's button stands on the zoom's own row, at its right
//   R8  the question is a panel of the room: its words read, it is 320 wide at 1366, and her line is brass while it is hers
//   R9  in every theme, by day and by night, the button's mark stands 3 to 1 on its button and her line 3 to 1 on the sheet (Fable, Dec 23, 9:16 pm)
//   R10 it stands clear of the Board's zoom in every theme (Fable, Dec 25)
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-ruler. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-ruler.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-ruler');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
// PARKED (MAPS, Dec 25, the Map's strip; Fable, 1:15 am: one Ruler, the strip's), verbatim:
//>const BUTTON = '[data-board-ruler] button';
const BUTTON = '[data-map-tool="ruler"]';   // the foot's button is unseen where the strip has the Ruler
const PEN = '[data-map-tool="pen"]';   // and a Map opens with the pen away: she takes it from the strip

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; })()`);
  const press = async (sel) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(400); return true; };
  // across and down both a share of the sheet's width
  const drag = async (a, b) => { const r = await rect('.board-canvas'); const p = (q) => [Math.round(r.l + q[0] * r.w), Math.round(r.t + q[1] * r.w)]; const [x0, y0] = p(a), [x1, y1] = p(b);
    await app.mouseMove(x0, y0); await app.mouseDown(x0, y0); for (let i = 1; i <= 6; i += 1) await app.mouseMove(Math.round(x0 + ((x1 - x0) * i) / 6), Math.round(y0 + ((y1 - y0) * i) / 6)); await app.mouseUp(x1, y1); await sleep(600); };
  const esc = async () => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); };
  const state = () => ev(`(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mr-b'); const cards = (e?.boxes ?? []).filter((b) => b.kind === 'text' && /#scale/.test(b.text || ''));
    const c = document.querySelector('.board-box[data-box-id="mr-card"]');
    return { button: !!document.querySelector(${J(BUTTON)}), pressed: document.querySelector(${J(BUTTON)})?.getAttribute('aria-pressed') ?? null, sheet: !!document.querySelector('[data-ruler-sheet]'), ask: document.querySelector('[data-ruler-ask]')?.textContent ?? null, says: document.querySelector('[data-ruler-says]')?.textContent ?? null,
      strokes: (e?.strokes ?? []).length, labels: cards.filter((b) => !b.deletedAt).map((b) => b.text), trashed: cards.filter((b) => b.deletedAt).length, card: c ? Math.round(c.getBoundingClientRect().left) : null }; })()`);

  const board = async (kind, theme = 'machina', page = 'dark', room = null) => {
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: '__PAGE__', fade: 'on' }))}.replace('__PAGE__', ${J(page)})); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: '__PAGE__', fade: 'on' }))}.replace('__PAGE__', ${J(page)})); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'mr-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'mr-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, ${kind ? `boardKind: ${J(kind)}, ` : ''}updatedAt: at },
        { id: 'mr-card', kind: 'text', text: 'Varn', x: 0.6, y: 0.1, w: 0.14, h: 0.05, z: 1 },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/mr-b'; null");
    await until("!!document.querySelector('.board-box[data-box-id=\"mr-card\"]') && !document.querySelector('.wz-splash')", 'the Board');
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
    await sleep(1500);
  };

  await board(null);
  const plain = await state();
  await board('map');
  await until(`!!document.querySelector(${J(BUTTON)})`, 'the ruler', 8000);
  const map = await state();
  ok('R1 a Map Board has the button, a plain Board none', !plain.button && map.button && map.pressed === 'false' && !map.sheet, { plain: plain.button, map });

  const pen = () => ev("document.querySelector('.wz-board-ink-sheet')?.dataset.ink ?? null");
  const tab = (name) => ev(`(() => { const b = [...document.querySelectorAll('button, [role="tab"]')].find((x) => x.textContent.trim().toLowerCase() === ${J(name)} && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`);
  await press(PEN);
  const before = await pen();
  // PARKED (MAPS, Dec 25, the Map's strip; Fable, 1:15 am: one Ruler, the strip's), verbatim:
  //>const zoom = await rect('.board-zoom[data-board-zoom]'), own = await rect('[data-board-ruler]');
  //>ok('R7 the button stands on the zoom\'s own row, at its right', !!zoom && !!own && Math.abs(zoom.t - own.t) <= 2 && own.l >= zoom.l + zoom.w, { zoom, own });
  const own = await ev("(() => { const e = document.querySelector('[data-board-ruler]'); return e ? getComputedStyle(e).visibility : null; })()"), strip = await rect(BUTTON);
  ok('R7s on a Map the foot\'s Ruler is unseen, and the strip\'s Ruler stands', own === 'hidden' && !!strip, { own, strip });

  await press(BUTTON);
  const down = await pen();
  await drag([0.45, 0.3], [0.55, 0.3]);
  const asked = await state();
  await shot('no-scale-yet-1366');
  // the panel's words against its ground, and the colour of her line
  const panel = await ev(`(() => { const f = document.querySelector('[data-ruler-ask]'); if (!f) return null; const cs = getComputedStyle(f); const rgb = (v) => { const g = document.createElement('canvas').getContext('2d'); g.fillStyle = v; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }; /* a colour in any notation, as it is painted */ const lum = (c) => { const [r, g, b] = rgb(c).map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const a = lum(cs.color), b = lum(cs.backgroundColor); const brass = document.createElement('i'); brass.style.color = 'var(--brass)'; f.appendChild(brass); const want = getComputedStyle(brass).color; brass.remove(); return { contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), ink: cs.color, ground: cs.backgroundColor, width: Math.round(f.getBoundingClientRect().width), line: getComputedStyle(document.querySelector('[data-ruler-line]')).stroke, brass: want }; })()`);
  ok('R8 the question is a panel of the room that reads, 320 wide at 1366, and her line is brass', !!panel && panel.contrast >= 4.5 && panel.width === 320 && panel.line === 'rgb(255, 179, 71)' /* brass, as light as a dark sheet wants it (R9 holds it to 3 to 1) */, panel);
  await app.cdp('Input.insertText', { text: 'one day’s ride' });
  await sleep(200);
  await press('[data-ruler-ask] button');
  // the Board saves a moment after an act: waited for
  await until("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'mr-b')?.boxes ?? []).some((b) => /#scale/.test(b.text || ''))", 'the label saved', 8000);
  await sleep(600);
  const made = await state();
  ok('R2 her first drag asks, and Set makes her line and its #scale label', /What does this line stand for\?/.test(asked.ask || '') && asked.strokes === 0 && made.strokes === 1 && made.labels.length === 1 && made.labels[0] === 'one day’s ride #scale' && made.ask === null, { ask: asked.ask, made });

  await drag([0.3, 0.4], [0.57, 0.4]);
  const second = await state();
  await shot('measured-1366');
  ok('R3 the next drag says how many of hers it is', second.says === '2.7 × one day’s ride' && second.ask === null && second.strokes === 1, { says: second.says });

  const undid = await ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`);
  await sleep(1200);
  const undone = await state();
  ok('R4 one Undo takes the label to the Trash and the line away', undid && undone.labels.length === 0 && undone.trashed === 1 && undone.strokes === 0, { undid, undone });

  await esc(); await esc();
  const escaped = await state();
  await press(BUTTON);
  await press(BUTTON);
  const off = await state();
  const back = await pen(), had = off.strokes;
  await drag([0.3, 0.45], [0.4, 0.47]);
  await sleep(900);
  const drawn = await state();
  ok('R5 pressed again the ruler is away and the pen is back in her hand, so a drag draws; Esc puts it away too', !escaped.sheet && escaped.pressed === 'false' && !off.sheet && back === 'true' && drawn.strokes === had + 1 && drawn.says === null, { escaped: [escaped.sheet, escaped.pressed], off: off.sheet, pen: back, strokes: [had, drawn.strokes] });

  await press(BUTTON);
  // PARKED (MAPS, Dec 25, the Map's strip; Fable, 1:15 am: one Ruler, the strip's): the Map's menu is shut now, so its Ink word is not there to press. Verbatim:
  //>const took = await tab('ink'); await sleep(600);
  const took = await press(PEN); await sleep(600);
  const after = await state(), held = await pen();
  ok('R6 one tool at a time: the ruler puts the pen down, and taking the pen puts the ruler away', before === 'true' && down !== 'true' /* with the pen down and nothing drawn yet, there is no ink sheet at all */ && took && held === 'true' && after.pressed === 'false' && !after.sheet, { before, down, took, held, pressed: after.pressed, sheet: after.sheet });

  // contrast in every theme, both tones: a colour is read as it is painted
  const contrasts = [];
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) for (const [page, room] of [['dark', 'night'], ['light', 'night'], ['light', null]]) {
    await board('map', theme, page, room);
    if (!(await until(`!!document.querySelector(${J(BUTTON)})`, 'the ruler', 8000))) { contrasts.push({ theme, page, room, missing: true }); continue; }
    // (Fable, Dec 25: a see-through ground, Nomad's tone under the pointer, is read over what lies beneath it: every ground from the page down is laid on in order, and the mark on top)
    const READ = (what, ground) => ev(`(() => { const paint = (v) => { const g = document.createElement('canvas').getContext('2d'); for (const c of [].concat(v)) { g.fillStyle = c; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); }; const lum = (v) => { const [r, g, b] = paint(v).map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const w = ${what}, gr = ${ground}; if (!w || !gr) return null; const a = lum([].concat(gr, w)), b = lum(gr); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10; })()`);
    const B = `document.querySelector(${J(BUTTON)})`;
    const UNDER = `(() => { const l = []; for (let e = ${B}; e; e = e.parentElement) l.unshift(getComputedStyle(e).backgroundColor); return l; })()`;
    const off = await READ(`${B} && getComputedStyle(${B}).color`, UNDER);
    await press(BUTTON);
    const pressed = await READ(`${B} && getComputedStyle(${B}).color`, UNDER);
    const under = await ev(`(() => { const r = document.querySelector('.board-canvas')?.getBoundingClientRect(); if (!r) return null; const e = document.elementFromPoint(r.left + 0.45 * r.width, r.top + 0.3 * r.width); return e ? (e.getAttribute('data-ruler-sheet') !== null ? 'ruler' : String(e.className?.baseVal ?? e.className) + ' ' + e.tagName) : 'nothing'; })()`);
    await drag([0.45, 0.3], [0.55, 0.3]);
    const line = await READ("document.querySelector('[data-ruler-line]') && getComputedStyle(document.querySelector('[data-ruler-line]')).stroke", "document.querySelector('.board-canvas') && getComputedStyle(document.querySelector('.board-canvas')).backgroundColor");
    const clear = await ev(`(() => { const r = document.querySelector('[data-board-ruler]')?.getBoundingClientRect(), z = document.querySelector('[data-board-zoom]')?.getBoundingClientRect(); return !!r && (!z || z.width === 0 || r.left >= z.right - 0.5 || r.right <= z.left + 0.5); })()`);
    // the strip is pressable (nothing lies on it, Nomad's rail least of all) and clear of the zoom
    const stands = await ev(`(() => { const b = ${B}; if (!b) return false; const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), z = document.querySelector('[data-board-zoom]')?.getBoundingClientRect(); return (hit === b || b.contains(hit)) && (!z || z.width === 0 || r.bottom <= z.top || r.right <= z.left || r.left >= z.right); })()`);
    contrasts.push({ theme, page, room, off, pressed, line, under, clear, stands });
    await shot(`${theme}-${page}-${room ?? 'day'}`);
    await esc(); await esc();
  }
  ok('R9 the mark on its button and her line on the sheet stand 3 to 1 in every theme, night and day', contrasts.length === 12 && contrasts.every((c) => !c.missing && c.off >= 3 && c.pressed >= 3 && c.line >= 3), contrasts.filter((c) => c.missing || !(c.off >= 3 && c.pressed >= 3 && c.line >= 3)));
  // PARKED (MAPS, Dec 25, the Map's strip; Fable, 1:15 am: one Ruler, the strip's): the foot's button is unseen on a Map. Verbatim:
  //>ok('R10 the ruler stands clear of the zoom in every theme (it lay on the "100%" in Nomad, whose bar hangs from the window)', contrasts.length === 12 && contrasts.every((c) => c.clear === true), contrasts.filter((c) => c.clear !== true).map((c) => [c.theme, c.page, c.room]));
  ok('R10s the strip\'s Ruler can be pressed and stands clear of the zoom in every theme', contrasts.length === 12 && contrasts.every((c) => c.stands === true), contrasts.filter((c) => c.stands !== true).map((c) => [c.theme, c.page, c.room]));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-RULER VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-RULER VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
