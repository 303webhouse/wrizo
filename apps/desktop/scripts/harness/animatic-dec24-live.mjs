// A BOARD PLAYS, LIVE (PRESETS-B; Fable, Dec 24, 7:00 pm, animatic-brief-dec24.md, section 9). Machina; a Board seeded through the app's seams; real presses.
//   A1  the Play mark stands on a Board with two or more Sheets, names itself "Play the Board", and not on a Board with one
//   A2  with a Sheet selected it opens there; the room is dark, the Sheet is drawn on its own paper, and the time of the whole is the frames' own
//   A3  two frames go by, each in its own time; then it stops on the last
//   A4  pause, step, the ends, faster, Right to Left; Escape leaves the Board exactly as it was, nothing written, the mark focused
//   A5  a Push In grows; with less motion asked for, it stands still
//   A6  Save as Video: a file of 1920 by 1080 whose length is the plan's within a third of a second, with a picture in its middle; a stopped one makes no file
//   A7  in Nomad by night, whose Cards and Sheets take their ink from a dark sky, her drawing still reads on the Sheet's light paper
//   A8  Panel by Panel (7:36 pm): a comic page with two panels is seen whole for a second, then each panel fills the screen for its lettering's time; the mark turns it off; a Board with no panels has no mark
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/animatic-dec24-live.mjs     WR_FRAMES=<dir> for pictures
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const path = await import('node:path'); const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 8;
const AT = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const key = async (k, code = k, wait = 300) => { await ev(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: ${J(k)}, code: ${J(code)}, bubbles: true, cancelable: true })); null`); await sleep(wait); };
  const player = () => ev("(() => { const a = document.querySelector('[data-anim]'); if (!a) return null; return { frame: +a.dataset.animFrame, sheet: a.dataset.animSheet, total: +a.dataset.animTotal, playing: a.hasAttribute('data-anim-playing'), rest: a.hasAttribute('data-anim-rest'), time: a.querySelector('[data-anim-time]')?.textContent, speed: a.querySelector('[data-anim-speed]')?.textContent || '' }; })()");
  // the paper on the stage: the box of the light pixels above the note
  const paper = () => ev("(() => { const c = document.querySelector('.wz-anim-stage canvas'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, Math.floor(c.height * 0.8)).data; let l = 1e9, r = 0, n = 0; for (let y = 0; y < Math.floor(c.height * 0.8); y += 3) for (let x = 0; x < c.width; x += 2) { const i = (y * c.width + x) * 4; if (d[i] > 240 && d[i + 1] > 235) { n++; if (x < l) l = x; if (x > r) r = x; } } return { n, wide: r - l, dark: d[0] + d[1] + d[2] < 90 }; })()");

  const line = (a, b, c, d) => ({ points: [{ x: a, y: b }, { x: c, y: d }] });
  const sheet = (id, x, y, groupId, strokes) => ({ id, kind: 'ink', sheet: 'frame', x, y, w: 0.3, h: 0.16875, z: 1, groupId, strokes });
  const note = (id, x, y, groupId, text) => ({ id, kind: 'text', x, y, w: 0.3, h: 0.09, z: 1, groupId, text });
  const boxes = [
    sheet('s1', 0.02, 0.02, 'g1', [line(0.1, 0.45, 0.9, 0.45), line(0.3, 0.45, 0.3, 0.2), line(0.3, 0.2, 0.5, 0.2), line(0.5, 0.2, 0.5, 0.45)]),
    note('n1', 0.02, 0.2, 'g1', 'Push In 1.5s\nThe kettle boils.'),
    { id: 'drip', kind: 'text', x: 0.2, y: 0.05, w: 0.09, h: 0.035, z: 3, text: 'DRIP' },
    sheet('s2', 0.35, 0.02, 'g2', [line(0.2, 0.1, 0.2, 0.5), line(0.2, 0.1, 0.8, 0.1), line(0.8, 0.1, 0.8, 0.5)]),
    note('n2', 0.35, 0.2, 'g2', '2s Pan Left\nShe turns to the window.'),
    sheet('s3', 0.68, 0.02, 'g3', [line(0.1, 0.1, 0.9, 0.5), line(0.9, 0.1, 0.1, 0.5)]),
    note('n3', 0.68, 0.2, 'g3', '2s Dissolve\nMorning.'),
    sheet('s4', 0.02, 0.34, 'g4', []),
  ];
  const TOTAL = 5.5;
  // two comic pages: the first with two panels and words lettered in the lower one, the second without
  const panel = (x0, y0, x1, y1) => ({ shape: { kind: 'frame', a: { x: x0, y: y0 }, b: { x: x1, y: y1 } }, points: [[x0, y0], [x1, y0], [x1, y0], [x1, y1], [x1, y1], [x0, y1], [x0, y1], [x0, y0]].map(([x, y]) => ({ x, y })) });
  const said = { points: [{ x: 0.15, y: 0.85 }, { x: 0.6, y: 0.85 }], letter: { kind: 'caption', a: { x: 0.15, y: 0.85 }, b: { x: 0.65, y: 0.98 }, text: 'one two three four five six seven eight nine', size: 0.045 } };
  const comic = [
    { id: 'c1', kind: 'ink', sheet: 'page', x: 0.02, y: 0.02, w: 0.3, h: 0.45, z: 1, strokes: [panel(0.05, 0.05, 0.95, 0.68), panel(0.05, 0.74, 0.95, 1.45), line(0.2, 0.2, 0.8, 0.5), said] },
    { id: 'c2', kind: 'ink', sheet: 'page', x: 0.35, y: 0.02, w: 0.3, h: 0.45, z: 1, strokes: [line(0.1, 0.1, 0.9, 1.4)] },
  ];

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`(() => {
    const d = window.wrizoCreateDrawer('Film'); const b = window.wrizoCreateBinder('Film', 'blank'); window.wrizoSetProjectDrawer(b.id, d.id);
    const page = (id, extra) => window.wrizoCreateJournalPage(Object.assign({ id, projectId: b.id, text: id, createdAt: ${J(AT)}, source: 'page' }, extra));
    page('b-play', { pageType: 'board', boxes: ${J(boxes)} });
    page('b-comic', { pageType: 'board', boxes: ${J(comic)} });
    page('b-one', { pageType: 'board', boxes: ${J([sheet('o1', 0.05, 0.05, 'o', [line(0.1, 0.1, 0.5, 0.5)])])} });
    window.wrizoTheme.set('machina'); window.wrizoFlushNow(); return null; })()`);
  const boardAt = async (id) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${id}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas') && !!document.querySelector('.board-mode-strip')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(1200);
  };
  const stored = () => ev("(() => { window.wrizoFlushNow(); return JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'b-play')?.boxes || null); })()");
  const boardRect = () => ev("JSON.stringify(document.querySelector('.board-canvas')?.getBoundingClientRect())");
  const open = async () => { await press('[data-board-play]', 200); return soft("!!document.querySelector('[data-anim] .wz-anim-stage canvas')", 15000); };
  const shut = async () => { await key('Escape', 'Escape', 400); return soft("!document.querySelector('[data-anim]')", 5000); };
  const click = async (act, wait = 400) => press(`[data-anim-act="${act}"]`, wait);
  const wake = async () => { await app.mouseMove(600, 300); await app.mouseMove(640, 340); await sleep(400); };

  // A1
  await boardAt('b-one');
  const none = await ev("!document.querySelector('[data-board-play]')");
  await boardAt('b-play');
  const door = await ev("(() => { const b = document.querySelector('[data-board-play]'); return b && { name: b.getAttribute('aria-label'), in: !!b.closest('.board-mode-strip'), words: b.textContent.trim(), wide: Math.round(b.getBoundingClientRect().width) }; })()");
  await shot('door-1366');
  ok('A1 the Play mark stands on a Board with two or more Sheets, names itself, and not on a Board with one', none && door?.name === 'Play the Board' && door.in && door.words === '' && door.wide > 0, { none, door });

  // A2
  const before = await stored(), rectBefore = await boardRect();
  await press('.board-box[data-box-id="s2"]', 500);
  const opened = await open();
  await sleep(350);
  const two = await player(), lit = await paper();
  ok('A2 with a Sheet selected it opens there; the room is dark, the Sheet is drawn on its paper, the time is the frames’ own', opened && two?.sheet === 's2' && two.total === TOTAL && two.time?.endsWith('0:05') && lit?.dark && lit.n > 500, { two, lit });
  await shut();

  // A3
  await boardAt('b-play');
  await open();
  const t0 = Date.now(), seen = [];
  for (;;) {
    const p = await player();
    if (p && seen[seen.length - 1]?.sheet !== p.sheet) seen.push({ sheet: p.sheet, at: (Date.now() - t0) / 1000 });
    if (!p || (!p.playing && Date.now() - t0 > 1000) || Date.now() - t0 > 12000) break;
    await sleep(60);
  }
  const end = await player();
  const long1 = seen[1] ? seen[1].at - seen[0].at : 0, long2 = seen[2] ? seen[2].at - seen[1].at : 0;
  ok('A3 the frames follow in their own time and it stops on the last', J(seen.map((s) => s.sheet)) === J(['s1', 's2', 's3']) && Math.abs(long1 - 1.5) < 0.6 && Math.abs(long2 - 2) < 0.4 && end && !end.playing && end.sheet === 's3', { seen, long1, long2, end });

  // A4
  await wake(); await click('play', 500);   // from the end, Play begins again
  const again = await player();
  await key(' ', 'Space', 300);
  const stopped = await player(); await sleep(900); const still = await player();
  await key('ArrowRight'); const on = await player(); await key('End'); const last = await player(); await key('Home'); const first = await player();
  await key('ArrowRight'); await wake(); await click('faster'); const fast = await player();
  await click('rtl'); const turned = await player(); await click('on'); const next = await player();
  await sleep(2600); const resting = await player();
  await wake(); const back = await player();
  const gone = await shut();
  const after = await stored(), rectAfter = await boardRect(), focused = await ev("document.activeElement?.hasAttribute('data-board-play') || false");
  ok('A4 pause, step, the ends, faster and Right to Left; the bar rests and comes back; Escape leaves the Board as it was with the mark focused',
    again?.playing && again.sheet === 's1' && !stopped.playing && stopped.time === still.time && on.frame === stopped.frame + 1 && last.sheet === 's3' && first.sheet === 's1' && fast.speed === '1.5×' && turned.sheet === 's2' && turned.frame === 1 && next.sheet === 's1' && resting.rest && !back.rest && gone && before === after && rectBefore === rectAfter && focused,
    { again, stopped, still, on: on.frame, last: last.sheet, first: first.sheet, fast: fast.speed, turned, next: next.sheet, resting: resting.rest, back: back.rest, gone, same: before === after, rect: rectBefore === rectAfter, focused });

  // A5
  const grown = async () => {
    await boardAt('b-play'); await open(); await sleep(60);
    const a = await paper(); await sleep(800); const b = await paper();
    await shut();
    return { from: a?.wide, to: b?.wide };
  };
  const moving = await grown();
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const calm = await grown();
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  ok('A5 a Push In grows; with less motion asked for it stands still', moving.to - moving.from > 20 && Math.abs(calm.to - calm.from) <= 4, { moving, calm });

  // A6
  await boardAt('b-play');
  await ev(`(() => { const was = HTMLAnchorElement.prototype.click; window.__files = []; HTMLAnchorElement.prototype.click = function () { if (this.download) { const name = this.download; fetch(this.href).then((r) => r.blob()).then((b) => window.__files.push({ name, b })); return; } return was.call(this); }; return null; })()`);
  await open(); await wake(); await click('save', 1200);
  const saying = await ev("document.querySelector('[data-anim-saving]')?.textContent || ''");
  await shot('saving-1366');
  await click('stop', 900);
  const stoppedFiles = await ev('window.__files.length');
  await wake(); await click('save', 200);
  const made = await soft('window.__files.length === 1', 30000);
  const file = made ? await ev(`(async () => {
    const { name, b } = window.__files[0];
    const v = document.createElement('video'); v.muted = true; v.preload = 'auto';
    const next = (what) => new Promise((done) => v.addEventListener(what, done, { once: true }));
    const meta = next('loadedmetadata'); v.src = URL.createObjectURL(b); await meta;
    if (!isFinite(v.duration)) { const far = next('seeked'); v.currentTime = 1e7; await far; }
    const long = v.duration;
    const mid = next('seeked'); v.currentTime = long / 2; await mid;
    const c = document.createElement('canvas'); c.width = 192; c.height = 108; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 192, 108);
    const d = g.getImageData(0, 0, 192, 108).data; let light = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) light++;
    return { name, type: b.type, size: b.size, w: v.videoWidth, h: v.videoHeight, long, light };
  })()`) : null;
  ok('A6 Save as Video makes a file of 1920 by 1080, as long as the plan, with a picture in it; a stopped one makes no file',
    /Keep this window in front/.test(saying) && stoppedFiles === 0 && file && /^b-play\.(mp4|webm)$/.test(file.name) && file.w === 1920 && file.h === 1080 && Math.abs(file.long - TOTAL) < 0.34 && file.light > 1000, { saying, stoppedFiles, file });
  await shut();

  // A7: her lines, counted as dark pixels well inside the paper
  await ev("window.wrizoTheme.set('nomad'); window.wrizoFlushNow(); null");
  await boardAt('b-play');
  await open(); await key(' ', 'Space', 500);
  const inked = await ev(`(() => { const c = document.querySelector('.wz-anim-stage canvas'); const W = c.width, H = c.height; const d = c.getContext('2d').getImageData(0, 0, W, H).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) { const i = (y * W + x) * 4; if (d[i] > 240 && d[i + 1] > 235) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } let dark = 0; for (let y = y0 + 8; y < y1 - 8; y++) for (let x = x0 + 8; x < x1 - 8; x++) { const i = (y * W + x) * 4; if (d[i] < 130 && d[i + 1] < 130) dark++; } return { dark, wide: x1 - x0 }; })()`);
  ok('A7 in Nomad by night her drawing still reads on the Sheet’s light paper', inked && inked.wide > 400 && inked.dark > 400, inked);
  await shut();
  await ev("window.wrizoTheme.set('machina'); window.wrizoFlushNow(); null");

  // A8: panel by panel
  await app.emulateDpr(1, 1366, 768);
  await boardAt('b-play'); await open();
  const noMark = await ev("!document.querySelector('[data-anim-act=\"panels\"]')");
  await shut();
  await boardAt('b-comic'); await open(); await sleep(150);
  const shotNow = () => ev("(() => { const a = document.querySelector('[data-anim]'); return { shot: +a.dataset.animShot, frame: +a.dataset.animFrame, total: +a.dataset.animTotal, pressed: a.querySelector('[data-anim-act=\"panels\"]')?.getAttribute('aria-pressed') ?? null }; })()");
  const wholeShot = await shotNow(), wholePaper = await paper();
  await soft("document.querySelector('[data-anim]')?.dataset.animShot === '1'", 4000);
  await sleep(800);
  const inPanel = await shotNow(), panelPaper = await paper();
  await shot('panel-1366');
  await key(' ', 'Space', 200); await key('ArrowRight', 'ArrowRight', 400);
  const second = await shotNow(); await shot('panel2-1366'); await key('ArrowRight', 'ArrowRight', 300); const third = await shotNow();
  await wake(); await click('panels', 500);
  const off = await shotNow();
  ok('A8 a comic page is seen whole, then panel by panel for its lettering’s time; the mark turns it off; no panels, no mark',
    noMark && wholeShot.shot === 0 && wholeShot.total === 8 && wholeShot.pressed === 'true' && inPanel.shot === 1 && inPanel.frame === 0 && panelPaper.wide > wholePaper.wide * 1.3 && second.shot === 2 && second.frame === 0 && third.shot === 3 && third.frame === 1 && off.total === 4 && off.pressed === 'false' && off.frame === 1,
    { noMark, wholeShot, wholePaper, inPanel, panelPaper, second, third, off });
  await shut();

  // the pictures Fable asked for: the play screen in Machina and Nomad
  if (FRAMES) {
    for (const [theme, w, h] of [['machina', 2560, 1250], ['nomad', 2560, 1250], ['machina', 1366, 768], ['nomad', 1366, 768]]) {
      await app.emulateDpr(1, w, h);
      await ev(`window.wrizoTheme.set(${J(theme)}); window.wrizoFlushNow(); null`);
      await boardAt('b-play');
      await shot(`board-${theme}-${w}`);
      await press('.board-box[data-box-id="s1"]', 300);
      if (!(await open())) continue;
      await sleep(400);
      await key(' ', 'Space', 200);
      await app.mouseMove(w / 2, h / 2); await app.mouseMove(w / 2 + 20, h / 2);
      await ev("document.querySelector('[data-anim-act=\"save\"]')?.focus(); null");
      await sleep(400);
      await shot(`play-${theme}-${w}`);
      await shut();
    }
  }
  const good = checks.filter((c) => c.pass).length;
  console.log(good === WANT && checks.length === WANT ? `\nANIMATIC-DEC24-LIVE VERIFY: PASS (${good} checks)` : `\nANIMATIC-DEC24-LIVE VERIFY: FAIL - ${checks.length - good}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
