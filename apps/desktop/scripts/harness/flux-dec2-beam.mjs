// FLUX'S MENU OUTLINES (Nick, Dec 2: wrizors-dec2/notes-dec2-flux-and-bugs.md A9: "the Back menu's circuit outline becomes exactly the Front menu's, mirrored";
// C5: it "overshoots to the right"). Read from the DRAWN PIXELS of the live page, Flux, both menus opened by a press of their tabs, the running electron hidden.
//   ONE     the outline's top is one line, one pixel deep (not two lines laid side by side)
//   CORNER  it stops at the far side line: nothing of it is drawn one pixel beyond
//   MIRROR  the Back's top and foot stand at the Front's heights, and its stub from the far corner to the first box is as long as the Front's
// BEAM_SHOTS=<dir> writes frames. Run: node scripts/harness/flux-dec2-beam.mjs (from apps/desktop; Actions or a box turn).
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.BEAM_SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
// Every page this file opens, as [the theme it set, the theme the page wears]: a check that sets a theme reads it back (Fable, Dec 3).
const worn = [];
const wear = async (set, run) => { worn.push([set, await run("document.documentElement.getAttribute('data-theme')")]); };

// the menu's slide, its tab boxes and the glow's colour, as drawn
const GEO = (side) => `(() => {
  const panel = document.querySelector('${side === 'front' ? '.wz-sliver-panel' : '.wz-tutor-panel'}[data-open="true"]');
  const slide = panel && panel.querySelector('.wz-drawer-slide');
  if (!slide) return null;
  const r = slide.getBoundingClientRect(), s = getComputedStyle(slide);
  const tabs = [...panel.querySelectorAll('.wz-drawer-tab')].map((t) => t.getBoundingClientRect()).filter((b) => b.width > 1);
  const probe = document.createElement('i'); probe.style.color = 'var(--flux-glow)'; panel.appendChild(probe); const glow = getComputedStyle(probe).color; probe.remove();
  return { l: r.left, r: r.right, t: r.top, b: r.bottom, bt: parseFloat(s.borderTopWidth), bl: parseFloat(s.borderLeftWidth), br: parseFloat(s.borderRightWidth), bb: parseFloat(s.borderBottomWidth),
    beamY: parseFloat(s.getPropertyValue('--beam-y')) || 0, tabLeft: tabs.length ? Math.min(...tabs.map((b) => b.left)) : null, tabRight: tabs.length ? Math.max(...tabs.map((b) => b.right)) : null,
    glow: (glow.match(/[\\d.]+/g) || []).slice(0, 3).map(Number), hand: panel.hasAttribute('data-flux-hand') };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  // the pixels of a screenshot, read back in the page: for each [x, y] asked, is it the glow's colour
  const lit = async (b64, points, glow) => ev(`new Promise((done) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); const want = ${J(glow)};
    done(${J(points)}.map(([x, y]) => { const d = g.getImageData(x, y, 1, 1).data; return Math.abs(d[0] - want[0]) + Math.abs(d[1] - want[1]) + Math.abs(d[2] - want[2]) < 90 ? 1 : 0; })); };
    img.src = 'data:image/png;base64,${b64}'; })`);

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await ev(`(() => { const W = window; const m = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'beam-p1', text: 'The rain had not stopped.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'project', projectId: m.id, orderIndex: 0, source: 'page' });
    localStorage.setItem('wrizo-mode-page-beam-p1', 'drafting'); W.wrizoFlushNow(); })()`);

  for (const [w, h] of [[1920, 1080], [1366, 768]]) {
    const got = {};
    for (const side of ['front', 'back']) {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'"); await sleep(300);
      await ev("history.replaceState(null, '', '/#/page/beam-p1')");
      await app.reload();
      await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: 'the page', timeout: 15000 });
      await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
      await wear('flux', ev);
      await sleep(1200);
      await ev(`document.querySelector('${side === 'front' ? '.wz-sliver-grip' : '.wz-tutor-grip'}')?.click()`);
      await sleep(2600);
      // the electron runs for ever and may stand anywhere: out of the picture. The line itself has drawn by now
      await ev("(() => { const s = document.createElement('style'); s.textContent = ':root :is(.wz-sliver-panel, .wz-tutor-panel)[data-flux-hand]::after{ display:none !important; }'; document.head.appendChild(s); })()");
      await app.mouseMove(w / 2, h - 40);
      await sleep(400);
      const g = await ev(GEO(side));
      if (!g) { got[side] = null; ok(`ONE [${w} ${side}] the menu is open`, false, 'no slide'); ok(`CORNER [${w} ${side}] the menu is open`, false, 'no slide'); continue; }
      // the line draws itself in; on a busy machine it can start late. Wait for it (10 s at most), then judge the shot as before
      let b64, waited = 0;
      for (;;) {
        b64 = (await app.cdp('Page.captureScreenshot', { format: 'png' })).data;
        const at = Math.round(side === 'front' ? g.l + g.bl + 3 : g.r - g.br - 4), top = Math.round(g.t + g.bt + g.beamY);
        const there = await lit(b64, [[at, Math.round(g.b - g.bb - 1)], ...[-3, -2, -1, 0, 1, 2, 3].map((d) => [at, top + d])], g.glow);
        if ((there[0] && there.slice(1).some((v) => v)) || waited >= 10000) break;
        await sleep(500); waited += 500;
      }
      console.log(`  (${w} ${side}: the outline ${waited ? `took ${waited} ms more` : 'was there at once'})`);
      if (SHOTS) fs.writeFileSync(path.join(SHOTS, `beam-${side}-${w}.png`), Buffer.from(b64, 'base64'));
      const line = Math.round(g.t + g.bt + g.beamY);                                             // the row the slide draws its top on
      const sideX = Math.round(side === 'front' ? g.l + g.bl : g.r - g.br - 1);                 // the far side line's column
      const beyond = side === 'front' ? sideX - 1 : sideX + 1;
      const inward = side === 'front' ? sideX + 3 : sideX - 3;                                   // on the stub, clear of the corner and the first box
      const rows = [-3, -2, -1, 0, 1, 2, 3].map((d) => line + d);
      const stub = await lit(b64, rows.map((y) => [inward, y]), g.glow);
      const over = await lit(b64, rows.map((y) => [beyond, y]), g.glow);
      const foot = Math.round(g.b - g.bb - 1);
      const footLit = await lit(b64, [[inward, foot]], g.glow);
      got[side] = { line, foot: footLit[0] ? foot : null, stub: Math.round(side === 'front' ? g.tabLeft - sideX : sideX + 1 - g.tabRight) };
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
      //> ok(`ONE [${w} ${side}] the outline's top is one line, one pixel deep`, g.hand && stub.reduce((a, b) => a + b, 0) === 1, { hand: g.hand, rows: stub, line, x: inward, g });
      ok(`ONE [successor] [${w} ${side}] no line of an outline is drawn at the menu's top`, g.hand && stub.every((v) => v === 0), { hand: g.hand, rows: stub, line, x: inward, g });
      ok(`CORNER [${w} ${side}] the top line stops at the far side line`, g.hand && over.every((v) => v === 0), { rows: over, x: beyond, line });
    }
    const f = got.front, b = got.back;
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
    //> ok(`MIRROR [${w}] the Back's top and foot stand at the Front's heights, and its stub is as long`, !!f && !!b && f.line === b.line && f.foot !== null && f.foot === b.foot && Math.abs(f.stub - b.stub) <= 1, got);
    ok(`MIRROR [successor] [${w}] the Back stands at the Front's height`, !!f && !!b && f.line === b.line && f.foot === b.foot, got);
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push({ name: 'HARNESS', pass: false, detail: String((e && e.message) || e) }); }

ok('THEME every page this file opened wore the theme it had set', worn.length > 0 && worn.every(([set, wears]) => set === wears), { opened: worn.length, wrong: worn.filter(([set, wears]) => set !== wears).slice(0, 4) });
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 900)}`}`);
const EXPECTED = 11;   // five at each of two widths, and THEME
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nFLUX-DEC2-BEAM VERIFY: PASS (${checks.length} checks)` : `\nFLUX-DEC2-BEAM VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
