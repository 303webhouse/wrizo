// THE WALK, Dec 24 (POLISH): DRAW TERRAIN'S PICTURES SHOW WHAT THEY SAY. In Flux by day the Road, Border and Place pictures were drawn in the day's dark ink on Flux's navy land, so they showed an empty grid;
// and the Border and Place pictures carried slivers of the Woods and Marsh above them. Each picture's own pixels are read.
//   P   premise: the column stands, each picture painted in the look in force
//   V   River, Road, Border and Place each show their mark
//   S   (Flux) nothing of the row above stands at the head of Border or Place
// Run: node scripts/harness/brush-pictures-read-dec24.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const T = '2026-04-01T00:00:00.000Z';
const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };

// per picture: how many pixels stand out (2 to 1: a river on parchment is a soft blue) from its commonest colour, and how many do in its top four rows at the two sides (her line runs down the middle)
const READ = `['river','road','border','place'].map((b) => {
  const c = document.querySelector('[data-draw-picture="' + b + '"]'); if (!c) return { b, none: true };
  const lum = (r, g, bl) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl); };
  const p = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = new Map();
  for (let i = 0; i < p.length; i += 4) { const k = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2]; n.set(k, (n.get(k) || 0) + 1); }
  const m = [...n].sort((a, z) => z[1] - a[1])[0][0], base = lum(m >> 16, (m >> 8) & 255, m & 255);
  const off = (i) => { const l = lum(p[i], p[i + 1], p[i + 2]); return (Math.max(l, base) + 0.05) / (Math.min(l, base) + 0.05); };
  let marks = 0, head = 0;
  for (let i = 0; i < p.length; i += 4) { const k = off(i), x = (i / 4) % c.width; if (k >= 2) marks += 1; if (i < c.width * 4 * 4 && k >= 2 && (x < c.width * 0.25 || x > c.width * 0.75)) head += 1; }
  return { b, of: c.dataset.of, marks, head, size: c.width + 'x' + c.height };
})`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  for (const theme of ['flux', 'machina', 'plateau']) for (const page of ['light', 'dark']) {
    const tag = `${theme} page ${page}`;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); true`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); true`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'bp-map', text: 'Land', pageType: 'board', boxes: [meta], createdAt: T, origin: null })}); window.wrizoFlushNow(); true`);
    await ev("history.replaceState(null, '', '/?reorg=1#/'); true");
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 30000);
    await ev("location.hash = '#/page/bp-map'; true");
    // PARKED (MAPS, Dec 25, the Map's strip: River, Road, Border and Place each stand in their own column, taken up from the strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
    //>await soft("!!document.querySelector('[data-beginning=\"draw\"]')", 10000);
    //>await sleep(900);
    //>const pt = await ev("(() => { const b = document.querySelector('[data-beginning=\"draw\"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    //>if (pt) { await app.mouseDown(pt.x, pt.y); await sleep(50); await app.mouseUp(pt.x, pt.y); }
    //>const want = theme === 'machina' ? 'machina' : theme === 'plateau' ? 'arbor' : 'flux';
    //>const up = await soft(`['river','road','border','place'].every((b) => document.querySelector('[data-draw-picture="' + b + '"]')?.dataset.of === ${J(want)})`, 30000);
    //>await sleep(400);
    //>const got = await ev(READ);
    // (MAPS: each picture is read with its own column open)
    const want = theme === 'machina' ? 'machina' : theme === 'plateau' ? 'arbor' : 'flux';
    let up = true; const got = [];
    for (const b of ['river', 'road', 'border', 'place']) {
      if (!(await soft(`!!document.querySelector('[data-map-tool="${b}"]')`, 6000))) { up = false; got.push({ b, none: true }); continue; }
      await sleep(400);
      const at = await ev(`(() => { const e = document.querySelector('[data-map-tool="${b}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (at) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(50); await app.mouseUp(at.x, at.y); }
      if (!(await soft(`document.querySelector('[data-draw-picture="${b}"]')?.dataset.of === ${J(want)}`, 10000))) up = false;
      await sleep(400);
      got.push((await ev(READ)).find((g) => g.b === b));
    }
    ok(`P ${tag}: the pictures are painted in the look in force`, up, J(got.map((g) => [g.b, g.of, g.size])));
    ok(`V ${tag}: River, Road, Border and Place each show their mark`, got.every((g) => !g.none && g.marks >= 30), J(got.map((g) => [g.b, g.marks])));
    if (theme === 'flux') ok(`S ${tag}: nothing of the row above stands at the head of Border or Place`, got.filter((g) => g.b === 'border' || g.b === 'place').every((g) => !g.none && g.head === 0), J(got.map((g) => [g.b, g.head])));
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'harness', pass: false }); }
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `\nBRUSH-PICTURES-READ: FAIL - ${failed}/${checks.length}` : `\nBRUSH-PICTURES-READ: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
