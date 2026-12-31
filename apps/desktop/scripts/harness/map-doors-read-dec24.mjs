// THE WALK, Dec 24 (POLISH): A NEW MAP'S FIVE DOORS CAN BE READ ON EVERY LIGHT MAP. Flux by day drew them pale cyan on white. The door's ground is read off the screen itself, not off the styles
// (a Flux Board paints its ground with pictures, which a walk up the styles does not see).
//   P   premise: each arm showed a Map's doors on the ground it names
//   W   every door's words reach 4.5 to 1, at rest
//   I   every door's picture reaches 3 to 1, at rest
//   HW  the door under the pointer still reads: words 4.5 to 1
// Run: node scripts/harness/map-doors-read-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const lum = ([r, g, b]) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };

const DOORS = `[...document.querySelectorAll('.wz-beginnings[data-beginnings="board"] .wz-beginning')]`;
const READ = `${DOORS}.map((b) => {
  const rgb = (c) => { const m = String(c).match(/-?[\\d.]+/g).map(Number); return /^color\\(srgb/.test(String(c)) ? m.slice(0, 3).map((v) => v * 255) : m.slice(0, 3); };
  const label = b.querySelector('.wz-beginning-label'), mark = b.querySelector('.wz-beginning-glyph svg path, .wz-beginning-glyph svg rect, .wz-beginning-glyph svg circle, .wz-beginning-glyph svg line, .wz-beginning-glyph svg polyline');
  const ms = mark && getComputedStyle(mark), r = b.getBoundingClientRect();
  const icon = ms && ms.stroke !== 'none' ? rgb(ms.stroke) : ms && ms.fill !== 'none' ? rgb(ms.fill) : rgb(getComputedStyle(label).color);
  return { word: label.textContent, color: rgb(getComputedStyle(label).color), icon, x: r.left, y: r.top, w: r.width, h: r.height };
})`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  // the ground under a door: the commonest colour the screen shows inside its box
  const ground = async (d) => {
    const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x: d.x + 3, y: d.y + 3, width: d.w - 6, height: d.h - 6, scale: 1 } });
    return ev(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${shot.data}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const p = g.getImageData(0, 0, c.width, c.height).data; const n = new Map(); for (let i = 0; i < p.length; i += 4) { const k = p[i] + ',' + p[i + 1] + ',' + p[i + 2]; n.set(k, (n.get(k) || 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number); })()`);
  };
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: '2026-04-01T00:00:00.000Z' };
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'md-map', text: 'Land', pageType: 'board', boxes: [meta], createdAt: '2026-04-01T00:00:00.000Z', origin: null })}); window.wrizoFlushNow(); true`);

  for (const theme of ['flux', 'machina', 'plateau']) for (const page of ['light', 'dark']) {
    const tag = `${theme} page ${page}`;
    await ev("location.hash = '#/'; true"); await sleep(250);
    await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); history.replaceState(null, '', '/?reorg=1#/'); true`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')");
    await ev("location.hash = '#/page/md-map'; true");
    // PARKED (MAPS, Dec 25, the Map's strip; Fable 1:15 am: an empty Map offers Randomize Terrain and Draw Terrain, both, and the rest stand in the strip), verbatim:
    //>const up = await soft(`${DOORS}.length >= 4`, 10000);
    const up = await soft(`${DOORS}.length >= 2`, 10000);
    await app.mouseMove(4, 4);
    await sleep(1500);
    const doors = up ? await ev(READ) : [];
    const got = [];
    for (const d of doors) { const bg = await ground(d); got.push({ word: d.word, words: ratio(d.color, bg), icon: ratio(d.icon, bg), bg }); }
    // PARKED (MAPS, Dec 25, the Map's strip; Fable 1:15 am: an empty Map offers Randomize Terrain and Draw Terrain, both, and the rest stand in the strip), verbatim:
    //>ok(`P ${tag}: a Map's doors stand on it`, doors.length >= 4, J({ doors: doors.map((d) => d.word) }));
    //>ok(`W ${tag}: every door's words reach 4.5:1`, doors.length >= 4 && got.every((g) => g.words >= 4.5), J(got.map((g) => [g.word, g.words, g.bg])));
    //>ok(`I ${tag}: every door's picture reaches 3:1`, doors.length >= 4 && got.every((g) => g.icon >= 3), J(got.map((g) => [g.word, g.icon])));
    ok(`P ${tag}: a Map's two doors stand on it, Randomize Terrain and Draw Terrain`, doors.length === 2, J({ doors: doors.map((d) => d.word) }));
    ok(`W ${tag}: every door's words reach 4.5:1`, doors.length === 2 && got.every((g) => g.words >= 4.5), J(got.map((g) => [g.word, g.words, g.bg])));
    ok(`I ${tag}: every door's picture reaches 3:1`, doors.length === 2 && got.every((g) => g.icon >= 3), J(got.map((g) => [g.word, g.icon])));
    if (!up) continue;
    await app.mouseMove(Math.round(doors[1].x + doors[1].w / 2), Math.round(doors[1].y + doors[1].h / 2));
    await sleep(600);
    const under = (await ev(READ))[1];
    const bg = await ground(under);
    ok(`HW ${tag}: the door under the pointer still reads`, ratio(under.color, bg) >= 4.5, J({ word: under.word, ratio: ratio(under.color, bg), color: under.color.map(Math.round), bg }));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nMAP-DOORS-READ: FAIL - ${failed}/${checks.length}` : `\nMAP-DOORS-READ: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
