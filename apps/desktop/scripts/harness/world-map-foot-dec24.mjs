// THE WALK, Dec 24 (POLISH): IN THE WORLD ROOM THE MAP'S PAPER FILLS ITS FRAME, DAY AND NIGHT. At 2560 the frame is taller than the Map's 16:10 sheet; in Arbor at night the Board stays cream
// and the frame behind it went dark, a black band under her Map. Colours are read off the screen.
//   P   premise: the World's Map stands, its frame taller than its sheet
//   F   the frame's foot is the colour the Map's sheet is
// Run: node scripts/harness/world-map-foot-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const T = '2026-04-01T00:00:00.000Z';
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
const card = { id: 'varn', kind: 'text', x: 0.42, y: 0.22, w: 0.14, h: 0.09, z: 1, text: 'Varn', updatedAt: T };

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const colourAt = async (x, y) => {
    const shot = await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x, y, width: 6, height: 6, scale: 1 } });
    return ev(`(async () => { const img = new Image(); img.src = 'data:image/png;base64,${shot.data}'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return [...g.getImageData(2, 2, 1, 1).data].slice(0, 3); })()`);
  };
  for (const theme of ['plateau', 'machina', 'flux']) for (const page of ['light', 'dark']) {
    const tag = `${theme} page ${page}`;
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); true`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); true`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window; const drawer = W.wrizoCreateDrawer('The Salt Road'), set = W.wrizoCreateProject('Chapters', 'creative'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      const make = (e, i) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page', orderIndex: i });
      make({ id: 'page-road', text: 'Maren counted the hulls.' }, 0); make({ id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([meta, card])} }, 1); W.wrizoFlushNow(); return true; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/'); true");
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", 30000);
    await ev("location.hash = '#/page/page-road'; true");
    await soft("!!document.querySelector('.forward-only-editor')");
    await sleep(1500);
    const door = await ev("(() => { const b = [...document.querySelectorAll('[data-world-door]')].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (door) { await app.mouseDown(door.x, door.y); await sleep(50); await app.mouseUp(door.x, door.y); }
    await soft("!!document.querySelector('.wz-world .wz-split-board-canvas')");
    await app.mouseMove(4, 4);
    await sleep(2600);
    const at = await ev("(() => { const w = document.querySelector('.wz-world .wz-split-board-wrap'), c = w && w.querySelector('.wz-split-board-canvas'); if (!c) return null; const a = w.getBoundingClientRect(), b = c.getBoundingClientRect(); return { x: Math.round(a.left + a.width / 2), foot: Math.round(a.bottom - 30), sheetY: Math.round(Math.min(b.bottom, a.bottom) - 120), short: Math.round(a.bottom - b.bottom) }; })()");
    ok(`P ${tag}: the World's Map stands in its frame`, !!at, J(at));
    if (!at) continue;
    const sheet = await colourAt(at.x, at.sheetY), foot = await colourAt(at.x, at.foot);
    ok(`F ${tag}: the frame's foot is the colour of the Map's sheet`, sheet.every((v, i) => Math.abs(v - foot[i]) <= 24), J({ short: at.short, sheet, foot }));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nWORLD-MAP-FOOT: FAIL - ${failed}/${checks.length}` : `\nWORLD-MAP-FOOT: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
