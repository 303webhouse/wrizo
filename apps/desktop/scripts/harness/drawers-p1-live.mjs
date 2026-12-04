// PHASE 1 - THE SHARED SIDE-DRAWER SYSTEM, the BROWSER half (docs/plans/phase1-drawers.md §8). drawers-p1.mjs reads the code; this file drives the real thing, framed at
// 1280x800, in Arbor (plateau) and in Flux. It needs a box turn (withHarness refuses without WS_BOX_TURN).
//
//   L1  PAGE IS PRIMARY     the paper's rect is identical before / during / after every open, close and tab change, of either drawer or both; the editor node never changes
//   L2  MOTION, MEASURED    on open AND on close the slide and the fade are both strictly mid-way at one and the same sample ("together"); the tab never moves;
//                           under prefers-reduced-motion the layer never travels and the fade is short
//   L3  THE ARROW           only the glyph differs between open and closed (rect and position equal), and the two hands are mirrors
//   L4  CLOSED MEANS CLOSED every control inside a closed panel is inert, not focusable, not hit-testable
//   L5  CONTENT PER SURFACE Free Write (TEXT, INK), Draft, Revise, Screenplay, Board - the sections each shows, the Board tools arm named button by button
//   L6  BRASS AND OLIVE     the chosen tab is brass, the unchosen is not; an open drawer's tab is olive
//   L7  ONE DRAWER AT A TIME (Fable, Oct 12) at EVERY width: opening the right drawer closes the left and the reverse - 1100, 1280 and 1400
//   L8  SCROLLBAR           at 1366x768 with long content the panel shows the thin bar on its outer edge
//   L9  ARIA AND KEYBOARD   tablist / tab / aria-selected / aria-controls / roving tabindex, arrow keys move the selection AND the focus, the "?" note opens, reports and closes on Escape,
//                           the grips report their state, the two mode toggles are operable by keyboard
//
// Every driver PROBES BEFORE IT DRIVES: a missing node fails a check instead of aborting the file (the standing law for harness drivers).
// Run: WS_BOX_TURN=<token> node scripts/harness/drawers-p1-live.mjs   (from apps/desktop, dist-web built)
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// REPAIR (Fable, Oct 17, ledger 85) — L9's help-buttons successor used a
// page-side el.click(), never trusted; the "?"'s own outside-close listener
// is a real `pointerdown` (components/HelpPop.tsx), which a page-side click
// never dispatches at all. Same fix as help-buttons.mjs's own realClick.
const realClick = async (app, selector) => {
  // REPAIR (Fable, Oct 17, ledger 91) — help-buttons.mjs's own twin of this
  // helper got the same fix: scrollIntoView BEFORE measuring, so a trusted
  // click never assumes the fixture already scrolled the target into the
  // viewport (Recede depth's "?" sat off-screen at y=1351 in a 900px-tall
  // fixture there; kept in sync here for the same risk).
  //
  // REPAIR (Fable, Oct 18, ledger 92 — the flake): scroll and measure in
  // SEPARATE ticks, polling the rect until two consecutive reads agree,
  // rather than reading it in the same evalJs call as the scroll — an
  // in-flight scroll animation left that read stale. Kept in sync with
  // help-buttons.mjs's own fix.
  await app.evalJs(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('realClick: no element ' + ${JSON.stringify(selector)});
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  })()`);
  const readCentre = () => app.evalJs(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('realClick: no element ' + ${JSON.stringify(selector)});
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
  })()`);
  let rect = await readCentre();
  for (let i = 0; i < 10; i++) {
    await sleep(30);
    const next = await readCentre();
    const stable = next.x === rect.x && next.y === rect.y;
    rect = next;
    if (stable) break;
  }
  await app.mouseDown(rect.x, rect.y);
  await app.mouseUp(rect.x, rect.y);
};
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
// the parked recorder (page-size, Oct 23): records only, printed on the parked leg (HARNESS_PARKED=1), never counted in the default verdict
const parkedChecks = [];
const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass: !!pass, detail });
const guard = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: THE DRIVER THREW (not a product finding)`, false, String(e).slice(0, 240)); } };

const W = 1280, H = 800;
const THEMES = [
  { id: 'arbor', theme: 'plateau', prefs: { voice: 'serif', page: 'dark', fade: 'on' } },
  { id: 'flux', theme: 'flux', prefs: { voice: 'serif', page: 'dark', fade: 'on' } },
].filter((t) => !process.env.LIVE_ONLY || process.env.LIVE_ONLY === t.id);
const TEXT = 'The first thing she noticed was the quiet.\nThen the light on the floor, long and thin.\nShe set the cup down and listened.';
const LONG = Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of a long page that holds a good deal of work already.`).join('\n');
const SCRIPT_ROW = (id) => `{ id: ${JSON.stringify(id)}, text: '', pageType: 'script', script: { v: 1, scenes: [{ id: 'h-${id}', heading: { id: 'h-${id}', t: 'scene', text: '' }, body: [] }] }, createdAt: new Date().toISOString(), source: null, origin: null }`;

const SURFACES = {
  draft: { id: 'live-draft', row: `{ id: 'live-draft', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), source: null, origin: null }`, ready: ".forward-only-editor" },
  free: { id: 'live-free', row: `{ id: 'live-free', text: '', createdAt: new Date().toISOString(), source: null, origin: 'loose' }`, ready: ".forward-only-editor" },
  long: { id: 'live-long', row: `{ id: 'live-long', text: ${JSON.stringify(LONG)}, createdAt: new Date().toISOString(), source: null, origin: null }`, ready: ".forward-only-editor" },
  script: { id: 'live-script', row: SCRIPT_ROW('live-script'), ready: '.script-el' },
  board: { id: 'live-board', row: `{ id: 'live-board', text: 'Board', pageType: 'board', createdAt: new Date().toISOString(), origin: null, boxes: [{ id: 'live-card', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Card words here' }] }`, ready: '.desk-frame' },
};

const open = async (app, th, kind, w = W, h = H) => {
  const s = SURFACES[kind];
  await app.emulateDpr(1, w, h);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1');
    localStorage.setItem('wrizo-theme-prefs', ${JSON.stringify(JSON.stringify(th.prefs))}); localStorage.setItem('wrizo-theme', ${JSON.stringify(th.theme)});
    localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${s.row})`);
  if (s.id === 'live-free') await app.evalJs("localStorage.setItem('wrizo-mode-page-live-free', 'journal'); null");   // B2: a page with a row and no saved stage now opens in Draft; this file reads Free Write, so it is saved, as her own choice would be
  await sleep(450);
  await app.evalJs(`location.hash = '#/page/${s.id}'`);
  const there = await waitSoft(app, `!!document.querySelector('${s.ready}')`, { label: `${kind} surface`, timeout: 9000 });
  await sleep(800);
  return there;
};
const modeTab = async (app, key) => { await app.evalJs(`document.querySelector('.desk-mode-tab[data-mode-key="${key}"]')?.click()`); await sleep(900); };

const leftOpen = (app) => app.evalJs(`document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'`);
const rightOpen = (app) => app.evalJs(`document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'`);
const settled = (app, panel) => waitSoft(app, `(() => { const l = document.querySelector('${panel} > .wz-drawer-slide'); if (!l) return false; const cs = getComputedStyle(l); return cs.transform === 'none' && cs.pointerEvents !== 'none'; })()`, { timeout: 3000, label: 'settled' });
// page-size (Fable, Oct 23): whether the band holds the page AND both drawers at their minimum - the desk on each side of the page, measured with the drawers shut
// (the page never moves, so this is the room the drawers will have). DRAWER_MIN equals the build's one token for a drawer's narrowest open width.
const DRAWER_MIN = 200;
const roomForBoth = (app) => app.evalJs(`(() => { const p = document.querySelector('.mode-page'); const s = document.querySelector('.desk-frame-stage'); if (!p || !s) return null;
  const a = p.getBoundingClientRect(); const b = s.getBoundingClientRect(); const left = a.left - b.left; const right = b.right - a.right;
  return { left: Math.round(left), right: Math.round(right), both: left >= ${DRAWER_MIN} && right >= ${DRAWER_MIN} }; })()`);
const toggleLeft = async (app) => { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()"); await sleep(30); };
const toggleRight = async (app) => { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click()"); await sleep(30); };
const ensureLeft = async (app, want) => { if ((await leftOpen(app)) !== want) await toggleLeft(app); await waitSoft(app, `document.querySelector('.wz-sliver')?.getAttribute('data-open') === '${want}'`, { timeout: 2500 }); if (want) await settled(app, '.wz-sliver-panel'); await sleep(want ? 300 : 500); };
const ensureRight = async (app, want) => { if ((await rightOpen(app)) !== want) await toggleRight(app); await waitSoft(app, `document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === '${want}'`, { timeout: 2500 }); if (want) await settled(app, '.wz-tutor-panel'); await sleep(want ? 300 : 500); };
const rectOf = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(n => Math.round(n * 100) / 100); })()`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// app.key() is rawKeyDown + keyUp: no char event, hence no keypress, hence a plain <button> is never activated by it (Enter on ANY button "does nothing"). A real keyboard sends
// a keyDown that carries the character; this does the same, so the press the writer makes is the press that is tested.
const trustedKey = async (app, key, code, vk, text) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, text });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
};
const pressEnter = (app) => trustedKey(app, 'Enter', 'Enter', 13, '\r');
const pressSpace = (app) => trustedKey(app, ' ', 'Space', 32, ' ');
const varColour = (app, name) => app.evalJs(`(() => { const d = document.createElement('div'); d.style.color = 'var(${name})'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; })()`);

await withHarness(async (app) => {
  for (const th of THEMES) {
    const T = `[${th.id}]`;

    // ===== L1 - PAGE IS PRIMARY ============================================================================================================================
    // SUPERSEDED for FLUX's free-writing page (#147, Nick, Nov 27: Wire In has no menus): its reads in L1, L5, L6 and L9 are gone with its drawers; Arbor's run unchanged. The original loop, verbatim:
    //    for (const kind of ['draft', 'free']) {
    if (th.id === 'flux') await guard(`L1 ${T} free [#147]`, async () => {
      const there = await open(app, th, 'free');
      await toggleLeft(app); await toggleRight(app); await sleep(500);
      const r = await app.evalJs("(() => { const gone = (s) => { const e = document.querySelector(s); return !e || getComputedStyle(e).display === 'none'; }; return { l: gone('.desk-frame-sliver-anchor'), r: gone('.desk-frame-tutor-anchor') }; })()");
      const open1 = { left: await leftOpen(app), right: await rightOpen(app) };
      ok(`L1 ${T} [#147 successor] Free Write is Wire In: neither drawer is drawn, and neither opens`, there && r.l && r.r && !open1.left && !open1.right, JSON.stringify({ r, open1 }));
    });
    for (const kind of th.id === 'flux' ? ['draft'] : ['draft', 'free']) {
      await guard(`L1 ${T} ${kind}`, async () => {
        const there = await open(app, th, kind);
        ok(`L1 ${T} fixture: the ${kind} surface opened`, there, '');
        if (!there) return;
        // (the first cut returned the assignment's value - the editor NODE - to the runner: "Object reference chain is too long". It is the TEST that carried a node out; the app is fine.)
        await app.evalJs("(() => { window.__ed = document.querySelector('.forward-only-editor'); return !!window.__ed; })()");
        const R0 = await rectOf(app, '.mode-page');
        const steps = [
          ['open the left drawer', () => toggleLeft(app)],
          ['open the right drawer (the left yields)', () => toggleRight(app)],
          ['right: Grafts/Links tab', () => app.evalJs("document.querySelector('#wz-tutor-tab-links')?.click()")],
          ['right: back to Tutor', () => app.evalJs("document.querySelector('#wz-tutor-tab-tutor')?.click()")],
          ...(kind === 'free' ? [['left: INK tab', () => app.evalJs("document.querySelector('#wz-sliver-tab-ink')?.click()")], ['left: TEXT tab', () => app.evalJs("document.querySelector('#wz-sliver-tab-text')?.click()")]] : []),
          ['close the right drawer', () => toggleRight(app)],
          ['open the left drawer again', () => toggleLeft(app)],
          ['close the left drawer', () => toggleLeft(app)],
        ];
        const bad = [];
        for (const [label, act] of steps) {
          await act();
          const during0 = await rectOf(app, '.mode-page');
          await sleep(60);
          const during1 = await rectOf(app, '.mode-page');
          await sleep(500);
          const after = await rectOf(app, '.mode-page');
          // SUPERSEDED at 1600 and narrower (#138, Nick Nov 26: an open menu never covers the page - the page gives from that menu's side only, its top and far edge stay), the original verbatim:
          // if (!same(R0, during0) || !same(R0, during1) || !same(R0, after)) bad.push({ label, R0, during0, during1, after });
          const gave138 = (a, b) => !!a && !!b && Math.abs(a[1] - b[1]) <= 0.6 && (Math.abs(a[0] - b[0]) <= 0.6 || Math.abs(a[0] + a[2] - b[0] - b[2]) <= 0.6) && b[2] <= a[2] + 0.6;
          const small138 = await app.evalJs('innerWidth <= 1600');
          if ([during0, during1, after].some((r) => (small138 ? !gave138(R0, r) : !same(R0, r)))) bad.push({ label, R0, during0, during1, after });
        }
        ok(`L1 [#138 successor] ${T} (${kind}): through every open, close, tab change and hand-over the paper keeps its top and one side and is never wider than at rest (above 1600, identical)`, bad.length === 0, JSON.stringify(bad).slice(0, 400));
        const sameNode = await app.evalJs("window.__ed === document.querySelector('.forward-only-editor') && !!window.__ed");
        ok(`L1 ${T} (${kind}): and the editor node is the SAME node throughout (never unmounted)`, sameNode === true, String(sameNode));
      });
    }

    // ===== L2 / L3 - MOTION, MEASURED; THE ARROW ============================================================================================================
    await guard(`L2 ${T}`, async () => {
      if (!(await open(app, th, 'draft'))) { ok(`L2 ${T} fixture: draft opened`, false); return; }
      const sampler = (grip, panel, layer) => `(async () => {
        const g = document.querySelector('${grip}'), p = document.querySelector('${panel}'), l = document.querySelector('${layer}');
        if (!g || !p || !l) return { missing: true };
        const t0 = performance.now(); const out = [];
        const read = () => { const m = new DOMMatrixReadOnly(getComputedStyle(l).transform); const r = g.getBoundingClientRect(); const pr = p.getBoundingClientRect();
          return { t: Math.round(performance.now() - t0), tx: Math.round(m.m41 * 10) / 10, op: Math.round(parseFloat(getComputedStyle(p).opacity) * 1000) / 1000, grip: [r.left, r.top, r.width, r.height].map(n => Math.round(n * 100) / 100), panelLeft: Math.round(pr.left * 100) / 100, glyph: (g.textContent || '').trim() }; };
        out.push(read()); g.click();
        await new Promise((res) => { const tick = () => { out.push(read()); if (performance.now() - t0 < 520) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
        return { samples: out, duration: getComputedStyle(p).transitionDuration.split(',')[0].trim() }; })()`;
      const together = (samples, from, to) => {
        const lo = Math.min(from, to), hi = Math.max(from, to);
        return samples.some((s) => s.tx > lo + 1 && s.tx < hi - 1 && s.op > 0.03 && s.op < 0.97);
      };
      for (const [hand, grip, panel, layer] of [['left', '.wz-sliver-grip', '.wz-sliver-panel', '.wz-sliver-panel > .wz-drawer-slide'], ['right', '.wz-tutor-grip', '.wz-tutor-panel', '.wz-tutor-panel > .wz-drawer-slide']]) {
        const o = await app.evalJs(sampler(grip, panel, layer));
        if (o.missing) { ok(`L2 ${T} (${hand}): the drawer's parts exist`, false, JSON.stringify(o)); continue; }
        const s = o.samples; const startTx = s[0].tx; const endTx = s[s.length - 1].tx;
        ok(`L2 ${T} (${hand}, OPEN): the slide and the fade are both strictly mid-way at the SAME sample (they run together), and it ends at rest (transform none, opacity 1)`,
          together(s, startTx, endTx) && endTx === 0 && s[s.length - 1].op === 1, JSON.stringify({ startTx, endTx, mid: s.filter((x) => x.op > 0 && x.op < 1).slice(0, 4) }));
        // SUPERSEDED for the RIGHT hand only (item tutor-drawer-v2, Fable
        // Oct 16: "Tutor grip moves 32px left on open - that's your arrow
        // fix, intended"). LEFT (Sliver) keeps the ORIGINAL claim verbatim
        // - its own panel is a static 16px inset of its anchor, so its
        // grip genuinely never moves. RIGHT (Tutor) now has its own
        // successor: the grip SETTLES exactly GRIP_GUTTER_PX (16) outside
        // the open panel's own left edge, Tutor.tsx's own measured value,
        // not a guessed one.
        if (hand === 'left') {
          // #133b (Fable, Nov 25: the Front menu keeps its width, over the page's margin): at 1600 and narrower a drawer that grows past its tab takes the tab out with it.
          if (await app.evalJs('innerWidth <= 1600')) {
            pok(`PARKED (was "L2 ${T} (${hand}): the tab's rect never changes while the drawer opens (only its glyph)") - SUPERSEDED at 1600 and narrower by #133b; live successor: L2 [#133b successor]`, true, 'successor: L2 [#133b]');
            ok(`L2 ${T} (${hand}) [#133b successor]: while the drawer opens the tab keeps its height and size and only ever goes outward with it`,
              s.every((x, n) => x.grip[1] === s[0].grip[1] && x.grip[2] === s[0].grip[2] && x.grip[3] === s[0].grip[3] && (n === 0 || x.grip[0] >= s[n - 1].grip[0] - 0.5)), JSON.stringify(s.map((x) => x.grip).filter((g, k, a) => k === 0 || !same(g, a[0])).slice(0, 3)));
          } else ok(`L2 ${T} (${hand}): the tab's rect never changes while the drawer opens (only its glyph)`, s.every((x) => same(x.grip, s[0].grip)), JSON.stringify(s.map((x) => x.grip).filter((g, i, a) => i === 0 || !same(g, a[0])).slice(0, 3)));
        } else {
          // ok(`L2 ${T} (${hand}): the tab's rect never changes while the drawer opens (only its glyph)`, s.every((x) => same(x.grip, s[0].grip)), JSON.stringify(s.map((x) => x.grip).filter((g, i, a) => i === 0 || !same(g, a[0])).slice(0, 3)));
          const GRIP_GUTTER_PX = 16; // Tutor.tsx's own GRIP_GUTTER_PX
          const last = s[s.length - 1];
          const gripRight = last.grip[0] + last.grip[2];
          const gap = Math.round((last.panelLeft - gripRight) * 100) / 100;
          // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 1
          const still = s.every((x) => same(x.grip, s[0].grip));
          const small133 = await app.evalJs('innerWidth <= 1600');   // #133: there the tab goes with a drawer over the page, so older records read the meeting edge only
          pok(`PARKED (was "L2 ${T} (${hand}) [tutor-drawer-arrow successor]: the tab's rect MOVES while the drawer opens, settling 16px outside the open panel's own left edge (never inside its tab row)") - SUPERSEDED by the drawer mirror (Oct 24): the tab never moves; the panel starts at it; live successor: L2 ${T} (${hand}) [drawer-mirror successor]`,
            (small133 || still) && Math.abs(gap) < 1.5, JSON.stringify({ gripRight, panelLeft: last.panelLeft, gap, still }));
          // #133 (Nick, Nov 25): at 1600 and narrower the Back menu lies over the page, so its tab goes with it; the panel still starts at the tab.
          if (small133) {
            pok(`PARKED (was "L2 ${T} (${hand}) [drawer-mirror successor]: the tab's rect never changes while the drawer opens (only its glyph), and the open panel starts AT the tab - never under it, never inside its tab row") - SUPERSEDED at 1600 and narrower by #133; live successor: L2 [#133 successor]`,
              true, 'successor: L2 [#133]');
            ok(`L2 ${T} (${hand}) [#133 successor]: the open panel starts AT the tab - never under it, never inside its tab row - the tab having gone with the drawer over the page`,
              Math.abs(gap) < 1.5, JSON.stringify({ gripRight, panelLeft: last.panelLeft, gap }));
          } else ok(`L2 ${T} (${hand}) [drawer-mirror successor]: the tab's rect never changes while the drawer opens (only its glyph), and the open panel starts AT the tab - never under it, never inside its tab row`,
            still && Math.abs(gap) < 1.5, JSON.stringify({ gripRight, panelLeft: last.panelLeft, gap, moved: s.map((x) => x.grip).filter((g, i, a) => i === 0 || !same(g, a[0])).slice(0, 3) }));
        }
        const glyphs = [...new Set(s.map((x) => x.glyph))];
        ok(`L3 ${T} (${hand}): the arrow glyph flips and nothing else on the tab does`, glyphs.length === 2, JSON.stringify(glyphs));
        await sleep(300);
        const c = await app.evalJs(sampler(grip, panel, layer));
        const cs = c.samples; const cEnd = cs[cs.length - 1];
        ok(`L2 ${T} (${hand}, CLOSE): slide and fade are both mid-way at the same sample on the way out too, and it ends hidden`,
          together(cs, cs[0].tx, cEnd.tx) && cEnd.op === 0 && cEnd.tx !== 0, JSON.stringify({ first: cs[0], last: cEnd }));
        await sleep(300);
      }
      const mirrored = await app.evalJs(`(() => { const l = document.querySelector('.wz-sliver-grip'), r = document.querySelector('.wz-tutor-grip'); return { left: (l.textContent || '').trim(), right: (r.textContent || '').trim() }; })()`);
      ok(`L3 ${T}: the two hands are mirrors - closed left shows ‹ and closed right shows ›`, mirrored.left === '‹' && mirrored.right === '›', JSON.stringify(mirrored));

      // reduced motion: fade only, short; the layer never travels
      await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await sleep(200);
      const rr = await app.evalJs(sampler('.wz-sliver-grip', '.wz-sliver-panel', '.wz-sliver-panel > .wz-drawer-slide'));
      await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
      if (rr.missing) { ok(`L2 ${T} (reduced): the drawer's parts exist`, false); return; }
      const rs = rr.samples; const fadeSamples = rs.filter((x) => x.op > 0.03 && x.op < 0.97);
      const reachedFull = rs.find((x) => x.op === 1);
      // PARKED (Dec 4, FIX; the bug list: "an old timing edge"): the 250 ms ran from the click, so it also timed how long a hosted runner took to answer it (Flux: 252 to 269 ms, with a fade of 6 frames).
      // The law is the fade's own length, so the successor times the fade from its last unfaded frame. The old check, verbatim:
      // ok(`L2 ${T} (REDUCED MOTION): the layer never travels (transform none at every sample) and the fade still happens, over a short time (full by <= ~250 ms with frame slack)`,
      // rs.every((x) => x.tx === 0) && !!reachedFull && reachedFull.t <= 250, JSON.stringify({ fadeSamples: fadeSamples.length, reachedFullAt: reachedFull && reachedFull.t, travelled: rs.filter((x) => x.tx !== 0).length }));
      pok(`PARKED (was "L2 ${T} (REDUCED MOTION): the layer never travels (transform none at every sample) and the fade still happens, over a short time (full by <= ~250 ms with frame slack)") - SUPERSEDED: timed from the click; live successor: L2 [fade clock successor]`, true, 'successor: L2 [fade clock]');
      const firstSeen = rs.findIndex((x) => x.op > 0.03);
      const fadeFrom = firstSeen > 0 ? rs[firstSeen - 1].t : null;
      const fadeTook = fadeFrom !== null && reachedFull ? reachedFull.t - fadeFrom : null;
      const measure = { fadeTook, fadeFrom, reachedFullAt: reachedFull && reachedFull.t, fadeSamples: fadeSamples.length, duration: rr.duration, travelled: rs.filter((x) => x.tx !== 0).length };
      console.log(`  L2 ${T} reduced motion: ${JSON.stringify(measure)}`);
      ok(`L2 ${T} (REDUCED MOTION) [fade clock successor]: the layer never travels, and the panel fades in on the reduced length (0.12s), done within 250 ms of its last unfaded frame`,
        measure.travelled === 0 && fadeSamples.length > 0 && rr.duration === '0.12s' && fadeTook !== null && fadeTook <= 250, JSON.stringify(measure));
      await sleep(300);
    });

    // ===== L4 - CLOSED MEANS CLOSED ========================================================================================================================
    await guard(`L4 ${T}`, async () => {
      if (!(await open(app, th, 'draft'))) { ok(`L4 ${T} fixture: draft opened`, false); return; }
      for (const [hand, panel] of [['left', '.wz-sliver-panel'], ['right', '.wz-tutor-panel']]) {
        const r = await app.evalJs(`(() => {
          const p = document.querySelector('${panel}'); if (!p) return { missing: true };
          const ctl = [...p.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')];
          let focusable = 0, hittable = 0;
          for (const c of ctl) {
            c.focus(); if (document.activeElement === c) focusable += 1;
            const b = c.getBoundingClientRect(); if (b.width && b.height) { const h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (h && (h === c || c.contains(h) || p.contains(h))) hittable += 1; }
          }
          if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
          const cs = getComputedStyle(p);
          return { controls: ctl.length, focusable, hittable, inert: p.hasAttribute('inert'), ariaHidden: p.getAttribute('aria-hidden'), visibility: cs.visibility, opacity: cs.opacity };
        })()`);
        ok(`L4 ${T} (${hand}): CLOSED MEANS CLOSED - inert, aria-hidden, visibility hidden, opacity 0, and of ${r.controls} controls inside none can take focus and none is hit-testable`,
          !r.missing && r.controls > 0 && r.focusable === 0 && r.hittable === 0 && r.inert === true && r.ariaHidden === 'true' && r.visibility === 'hidden' && r.opacity === '0', JSON.stringify(r));
      }
    });

    // ===== L5 - CONTENT PER SURFACE =========================================================================================================================
    const sections = (app2) => app2.evalJs(`(() => ({
      heads: [...document.querySelectorAll('.wz-sliver-body .wz-sliver-h')].map(h => h.textContent.trim()),
      typeface: document.querySelectorAll('.wz-sliver-type').length, format: document.querySelectorAll('.wz-sliver-fieldset').length,
      actions: document.querySelectorAll('.wz-sliver-actions').length, templates: document.querySelectorAll('.wz-sliver-templates').length,
      pageKind: document.querySelectorAll('.wz-sliver-page-kind').length, ink: document.querySelectorAll('.wz-ink-tips, .wz-ink-nibs').length,
      tabs: [...document.querySelectorAll('.wz-sliver-panel [role="tab"]')].map(t => t.id.replace('wz-sliver-tab-', '')),
      disabledOrGrey: document.querySelectorAll('.wz-sliver-body [aria-disabled="true"]:not(.wz-template-btn)').length }))()`);
    await guard(`L5 free ${T}`, async () => {
      if (th.id === 'flux') return;   // #147: Wire In has no drawer (successor at L1)
      if (!(await open(app, th, 'free'))) { ok(`L5 ${T} fixture: free write opened`, false); return; }
      await ensureLeft(app, true);
      const text = await sections(app);
      ok(`L5 ${T} Free Write, TEXT: tabs TEXT|INK; Typeface only - no Format, no Actions, no Templates, no page-kind, no ink zone`, same(text.tabs, ['text', 'ink']) && text.typeface === 1 && !text.format && !text.actions && !text.templates && !text.pageKind && !text.ink, JSON.stringify(text));
      await app.evalJs("document.querySelector('#wz-sliver-tab-ink')?.click()"); await sleep(500);
      const ink = await sections(app);
      // PARKED - SUPERSEDED by VISUAL 1a.1 (Nov 25): the brush and size groups are folded inside Studio, so INK's tell is the tab's face. The original, verbatim:
      // ok(`L5 ${T} Free Write, INK: the ink zone is there and the Typeface is not`, ink.ink > 0 && ink.typeface === 0 && !ink.format && !ink.actions && !ink.templates, JSON.stringify(ink));
      pok(`PARKED (was "L5 ${T} Free Write, INK: the ink zone is there and the Typeface is not") - SUPERSEDED by VISUAL 1a.1 (Nov 25): no brush or size group stands open in INK; live successor: L5 ${T} [VISUAL 1a.1 successor]`,
        ink.ink === 0, JSON.stringify(ink));
      const face = await app.evalJs(`(async () => { for (let i = 0; i < 40 && !document.querySelector('.wz-ink-face'); i++) await new Promise((r) => setTimeout(r, 100)); return { face: document.querySelectorAll('.wz-ink-face').length, swatches: document.querySelectorAll('.wz-sliver-inks .wz-ink-swatch').length }; })()`);
      ok(`L5 ${T} [VISUAL 1a.1 successor] Free Write, INK: the face of the INK tab is there and the Typeface is not`, face.face === 1 && face.swatches === 4 && ink.typeface === 0 && !ink.format && !ink.actions && !ink.templates, JSON.stringify({ ...ink, ...face }));
    });
    await guard(`L5 draft ${T}`, async () => {
      if (!(await open(app, th, 'draft'))) { ok(`L5 ${T} fixture: draft opened`, false); return; }
      await ensureLeft(app, true);
      const d = await sections(app);
      ok(`L5 ${T} Draft: Typeface, Format, Actions, Templates, page-kind - in that order, no tab row`, d.typeface === 1 && d.format === 1 && d.actions === 1 && d.templates === 1 && d.pageKind === 1 && d.tabs.length === 0, JSON.stringify(d));
      const order = await app.evalJs(`[...document.querySelectorAll('.wz-sliver-body > .wz-sliver-section')].map(s => [...s.classList].find(c => /^wz-sliver-(type|actions|templates|page-kind)$/.test(c)) || (s.querySelector('.wz-sliver-fieldset') ? 'format' : 'other'))`);
      ok(`L5 ${T} Draft: the sections run Typeface, Format, Actions, Templates, Page kind`, same(order.filter((x) => x !== 'other'), ['wz-sliver-type', 'format', 'wz-sliver-actions', 'wz-sliver-templates', 'wz-sliver-page-kind']), JSON.stringify(order));
      await modeTab(app, 'revise');
      await ensureLeft(app, true);
      const r = await sections(app);
      ok(`L5 ${T} Revise: the Typeface and nothing else`, r.typeface === 1 && !r.format && !r.actions && !r.templates && !r.pageKind && !r.ink, JSON.stringify(r));
    });
    await guard(`L5 script ${T}`, async () => {
      if (!(await open(app, th, 'script'))) { ok(`L5 ${T} fixture: screenplay opened`, false); return; }
      await ensureLeft(app, true);
      const s = await sections(app);
      ok(`L5 ${T} Screenplay: Templates only`, s.templates === 1 && !s.typeface && !s.format && !s.actions && !s.pageKind && !s.ink, JSON.stringify(s));
    });
    await guard(`L5 board ${T}`, async () => {
      if (!(await open(app, th, 'board'))) { ok(`L5 ${T} fixture: board opened`, false); return; }
      await ensureLeft(app, true);
      const b = await app.evalJs(`(() => ({
        heading: document.querySelector('.wz-sliver-body .wz-sliver-h')?.textContent.trim() ?? null,
        items: [...document.querySelectorAll('.wz-sliver-body .wz-sliver-item-btn')].map(x => x.textContent.trim()),
        footerToggle: [...document.querySelectorAll('.wz-sliver-body .wz-sliver-board-footer')].map(x => ({ pressed: x.getAttribute('aria-pressed'), label: x.textContent.trim() })),
        otherSections: document.querySelectorAll('.wz-sliver-type, .wz-sliver-actions, .wz-sliver-templates, .wz-sliver-fieldset').length,
        tabs: document.querySelectorAll('.wz-sliver-panel [role="tab"]').length }))()`);
      // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 2
      ok(`L5 ${T} BOARD (page-level) [connector-a successor]: the tools arm keeps its list on the shared shell - FOUR door buttons (Add card, New Page, + Filed Pages, From a deck) and NO footer toggle (retired), with no Typeface/Format/Actions/Templates and no tab row`,
        b.items.length === 4 && b.items.every((x) => x.length > 0) && b.footerToggle.length === 0 && b.otherSections === 0 && b.tabs === 0, JSON.stringify(b));
    });

    // ===== L6 - BRASS AND OLIVE =============================================================================================================================
    await guard(`L6 ${T}`, async () => {
      if (th.id === 'flux') return;   // #147: Wire In has no drawer (successor at L1); the colour is read for Arbor
      if (!(await open(app, th, 'free'))) { ok(`L6 ${T} fixture: free write opened`, false); return; }
      await ensureLeft(app, true);
      // the open tab's where-you-are colour is the theme's: olive (--accent-rest) in Arbor; Flux wears its own mid text colour (index.css: [data-theme='flux'] .wz-sliver[data-open='true'] .wz-sliver-grip)
      const brass = await varColour(app, '--brass'); const olive = await varColour(app, th.id === 'flux' ? '--text-mid' : '--accent-rest');
      const accentRest = await varColour(app, '--accent-rest');
      const c = await app.evalJs(`(() => { const t = (k) => document.querySelector('#wz-sliver-tab-' + k); const cs = (e) => e ? getComputedStyle(e) : null;
        const grip = document.querySelector('.wz-sliver-grip');
        return { textTab: cs(t('text')) && { color: cs(t('text')).color, border: cs(t('text')).borderTopColor, bg: cs(t('text')).backgroundColor, on: t('text').getAttribute('data-on') },
                 inkTab: cs(t('ink')) && { color: cs(t('ink')).color, border: cs(t('ink')).borderTopColor, on: t('ink').getAttribute('data-on') },
                 gripColor: cs(grip).color, gripBorder: cs(grip).borderTopColor }; })()`);
      // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 3
      ok(`L6 ${T} [tutor-drawer-mirror round 2 successor]: the CHOSEN tab (TEXT) computes to olive (--accent-rest) and takes no fill - the same "where you are" signal the drawer's own grip already carries; the unchosen one (INK) does not`,
        c.textTab && (c.textTab.border === accentRest || c.textTab.color === accentRest) && c.textTab.bg === 'rgba(0, 0, 0, 0)' && c.inkTab && c.inkTab.border !== accentRest && c.inkTab.color !== accentRest, JSON.stringify({ accentRest, c }));
      ok(`L6 ${T}: an OPEN drawer's tab wears the theme's where-you-are colour (olive in Arbor, mid text in Flux), never brass`, c.gripColor === olive && c.gripBorder === olive && c.gripColor !== brass, JSON.stringify({ olive, brass, grip: [c.gripColor, c.gripBorder] }));
    });

    // ===== L7 - ONE DRAWER AT A TIME, AT EVERY WIDTH (Fable, Oct 12) ================================================================================
    // PARKED - SUPERSEDED by Fable's ruling (Oct 12): "Only one drawer may be open at a time, at every screen width." The block below is the original two-drawer law, kept VERBATIM
    // and no longer run: it asserted BOTH drawers may stand at 1280 and the later one closes the other only at 1100.
    //
    // // ===== L7 - THE TWO-DRAWER LAW ==========================================================================================================================
    // await guard(`L7 ${T}`, async () => {
    //   if (!(await open(app, th, 'draft'))) { ok(`L7 ${T} fixture: draft opened`, false); return; }
    //   await ensureLeft(app, true); await ensureRight(app, true);
    //   ok(`L7 ${T} @1280: BOTH drawers may be open at once`, (await leftOpen(app)) && (await rightOpen(app)), '');
    //   if (!(await open(app, th, 'draft', 1100, 800))) { ok(`L7 ${T} fixture: draft opened at 1100`, false); return; }
    //   await ensureLeft(app, true);
    //   await toggleRight(app); await sleep(900);
    //   const later = { left: await leftOpen(app), right: await rightOpen(app) };
    //   ok(`L7 ${T} @1100: opening the right drawer while the left is open CLOSES the left - the later one wins`, later.right === true && later.left === false, JSON.stringify(later));
    // });


    // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 4
    pok(`PARKED (was "L7 ${T} @1100/1280/1400: opening the RIGHT drawer while the left is open CLOSES the left - one drawer at a time") - SUPERSEDED by page-size (Fable, Oct 23): the measured rule replaces Oct 12's`,
      true, 'successor: L7 [measured] - both stand where the band holds the page and both at DRAWER_MIN, else the later one closes the other');
    pok(`PARKED (was "L7 ${T} @1100/1280/1400: and opening the LEFT drawer while the right is open closes the right (the rule is symmetric)") - SUPERSEDED by page-size (Fable, Oct 23)`,
      true, 'successor: L7 [measured], the symmetric half');
    for (const w of [1100, 1280, 1400]) {
      await guard(`L7 ${T} @${w} [measured]`, async () => {
        if (!(await open(app, th, 'draft', w, 800))) { ok(`L7 ${T} [measured] fixture: draft opened at ${w}`, false); return; }
        await ensureLeft(app, false); await ensureRight(app, false);
        const room = await roomForBoth(app);
        ok(`L7 ${T} @${w} [measured] (premise): the page and the stage are measurable with both drawers shut`, !!room, JSON.stringify(room));
        if (!room) return;
        // #133 (Nick, Nov 25): all three widths are 1600 or narrower, where one side panel stands whatever the room.
        const was = room.both ? 'BOTH stand (the band holds the page and both drawers at their minimum)' : 'the other CLOSES (no room for both at their minimum)';
        pok(`PARKED (was "L7 ${T} @${w} successor [measured]: opening the RIGHT drawer while the left is open - ${was}") - SUPERSEDED by #133: one side panel at a time at 1600 and narrower`, true, 'successor: L7 [#133]');
        pok(`PARKED (was "L7 ${T} @${w} successor [measured]: and opening the LEFT drawer while the right is open - the same rule, symmetric: ${was}") - SUPERSEDED by #133`, true, 'successor: L7 [#133], the symmetric half');
        const rule = 'the other CLOSES (one side panel at a time at 1600 and narrower)';
        await ensureLeft(app, true);
        await toggleRight(app); await sleep(900);
        const a = { left: await leftOpen(app), right: await rightOpen(app) };
        ok(`L7 ${T} @${w} [#133 successor]: opening the RIGHT drawer while the left is open - ${rule}`, a.right === true && a.left === false, JSON.stringify({ a, room }));
        await ensureLeft(app, false); await ensureRight(app, true);
        await toggleLeft(app); await sleep(900);
        const b = { left: await leftOpen(app), right: await rightOpen(app) };
        ok(`L7 ${T} @${w} [#133 successor]: and opening the LEFT drawer while the right is open - the same rule, symmetric: ${rule}`, b.left === true && b.right === false, JSON.stringify({ b, room }));
      });
    }

    // ===== L8 - THE SCROLLBAR ===============================================================================================================================
    await guard(`L8 ${T}`, async () => {
      if (!(await open(app, th, 'long', 1366, 768))) { ok(`L8 ${T} fixture: long page opened`, false); return; }
      await ensureLeft(app, true);
      const s = await app.evalJs(`(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null; const cs = getComputedStyle(p);
        return { overflowY: cs.overflowY, scrollbarWidth: cs.scrollbarWidth, direction: cs.direction, canScroll: p.scrollHeight > p.clientHeight,
          scrollbarColor: cs.scrollbarColor, bar: p.offsetWidth - p.clientWidth - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0) }; })()`);
      // SUPERSEDED (#128, Fable Nov 24 11:28 am: no scrollbar arrows in any theme): `thin` was the standard property, and in Chromium it draws the native bar
      // whose arrow buttons no CSS can hide; every bar is now drawn by ::-webkit-scrollbar at 10 px (02-scrollbars.css), so the panel's computed
      // scrollbar-width is auto. The claim (a thin bar on the outer edge) stands: L8-B reads the bar's painted width (1-10 px) and the mechanism. Verbatim:
      //   ok(`L8 ${T} @1366x768: the panel scrolls, shows the THIN bar, and on its OUTER edge (direction rtl, children keep ltr)`, s && s.overflowY === 'auto' && s.scrollbarWidth === 'thin' && s.direction === 'rtl', JSON.stringify(s));
      pok(`PARKED (was "L8 ${T} @1366x768: the panel scrolls, shows the THIN bar, and on its OUTER edge (direction rtl, children keep ltr)") - SUPERSEDED by #128 (Fable, Nov 24): the bar is drawn by ::-webkit-scrollbar, not scrollbar-width:thin; live successor: L8-B ${T}`,
        !!s && s.overflowY === 'auto' && s.direction === 'rtl' && s.scrollbarWidth === 'auto' && s.scrollbarColor === 'auto' && s.bar >= 1 && s.bar <= 10, JSON.stringify(s));
      ok(`L8-B ${T} @1366x768: the panel scrolls, shows a thin bar (1-10 px painted, drawn by ::-webkit-scrollbar: no arrows), on its OUTER edge (direction rtl, children keep ltr)`,
        !!s && s.overflowY === 'auto' && s.direction === 'rtl' && s.scrollbarWidth === 'auto' && s.scrollbarColor === 'auto' && s.bar >= 1 && s.bar <= 10, JSON.stringify(s));
    });

    // ===== L9 - ARIA AND KEYBOARD ===========================================================================================================================
    await guard(`L9 ${T}`, async () => {
      if (th.id === 'flux') return;   // #147: Wire In has no drawer (successor at L1); the Links tab's "?" is help-buttons' own read
      if (!(await open(app, th, 'free'))) { ok(`L9 ${T} fixture: free write opened`, false); return; }
      await ensureLeft(app, true);
      const a = await app.evalJs(`(() => { const list = document.querySelector('.wz-sliver-panel [role="tablist"]'); if (!list) return { missing: true };
        const tabs = [...list.querySelectorAll('[role="tab"]')]; const panelId = tabs[0] && tabs[0].getAttribute('aria-controls');
        return { label: list.getAttribute('aria-label'), n: tabs.length, selected: tabs.filter(t => t.getAttribute('aria-selected') === 'true').length,
                 tabindex: tabs.map(t => t.getAttribute('tabindex')), controlsExist: !!panelId && !!document.getElementById(panelId),
                 panelRole: document.getElementById(panelId)?.getAttribute('role') ?? null }; })()`);
      ok(`L9 ${T}: the left tablist is named, has two tabs with exactly one selected, a ROVING tabindex (0 on the selected, -1 on the other), and aria-controls points at a real panel`,
        !a.missing && !!a.label && a.n === 2 && a.selected === 1 && same(a.tabindex, ['0', '-1']) && a.controlsExist === true, JSON.stringify(a));
      await app.evalJs("document.querySelector('#wz-sliver-tab-text')?.focus()");
      await app.key('ArrowRight'); await sleep(500);
      const k = await app.evalJs(`({ selected: document.querySelector('.wz-sliver-panel [role="tab"][aria-selected="true"]')?.id ?? null, focused: document.activeElement?.id ?? null })`);
      ok(`L9 ${T}: ArrowRight moves the selection to INK AND the focus with it`, k.selected === 'wz-sliver-tab-ink' && k.focused === 'wz-sliver-tab-ink', JSON.stringify(k));
      await app.key('ArrowLeft'); await sleep(400);
      const k2 = await app.evalJs(`document.querySelector('.wz-sliver-panel [role="tab"][aria-selected="true"]')?.id ?? null`);
      ok(`L9 ${T}: ArrowLeft brings it back to TEXT`, k2 === 'wz-sliver-tab-text', String(k2));
      // the grips report their state
      const g = await app.evalJs(`(() => { const l = document.querySelector('.wz-sliver-grip'), r = document.querySelector('.wz-tutor-grip'); const d = (e) => e && ({ label: e.getAttribute('aria-label'), expanded: e.getAttribute('aria-expanded'), tag: e.tagName }); return { left: d(l), right: d(r) }; })()`);
      ok(`L9 ${T}: both tabs are real buttons with a name, and the left one reports aria-expanded true while open`, g.left && g.right && g.left.tag === 'BUTTON' && g.right.tag === 'BUTTON' && !!g.left.label && !!g.right.label && g.left.expanded === 'true', JSON.stringify(g));
      // the two mode toggles: keyboard-operable, state reported
      await modeTab(app, 'draft');
      const t0 = await app.evalJs(`document.querySelector('.wz-sliver-instruments-modes [data-mode-toggle="typewriter"]')?.getAttribute('aria-pressed') ?? null`);
      // SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): the Typewriter's toggle is gone from both stages (Draft never runs it); the original check, verbatim:
      //   ok(`L9 ${T}: the Typewriter toggle exists on Draft and reports aria-pressed`, t0 === 'true' || t0 === 'false', String(t0));
      // successor: no toggle on Draft, and the foot's Progress toggle (the one that remains) is there to read - power: it reports aria-pressed
      const pr0 = await app.evalJs(`document.querySelector('.wz-sliver-instruments-modes [data-mode-toggle="progress"]')?.getAttribute('aria-pressed') ?? null`);
      ok(`L9 ${T} [Free Write = Typewriter successor]: there is NO Typewriter toggle on Draft, and the Progress toggle beside the "..." is there and reports aria-pressed (so the absence is not an empty foot)`, t0 === null && (pr0 === 'true' || pr0 === 'false'), JSON.stringify({ typewriter: t0, progress: pr0 }));
      // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 5

      if (t0 != null) {
        await ensureLeft(app, true);
        const sel = '.wz-sliver-instruments-modes [data-mode-toggle="typewriter"]';
        // FLUX WIRE IN (Nov 12): the paper Typewriter is RETIRED in Flux and its toggle is not offered there (display:none, src/flux3/flux-wirein.css); the stored value is kept as data.
        // The three checks below that drive the toggle (focus, Enter flips, Space flips back) pinned the OLD Flux, so they run for Arbor only and Flux gets the successors
        // 'L9 [flux] [wire-in successor]' (not offered; Enter/Space change nothing) and the mutant 'MI-WI L9'.
        const WI = th.id === 'flux';
        // CONTROL: Enter on the plain "..." button must open its menu (aria-expanded flips) - if THIS fails the instrument is broken, not the toggle
        await app.evalJs("document.querySelector('.wz-sliver-instruments-btn')?.focus()");
        const c0 = await app.evalJs("document.querySelector('.wz-sliver-instruments-btn')?.getAttribute('aria-expanded') ?? null");
        await pressEnter(app); await sleep(350);
        const c1 = await app.evalJs("document.querySelector('.wz-sliver-instruments-btn')?.getAttribute('aria-expanded') ?? null");
        ok(`L9 ${T} CONTROL: a trusted Enter activates a plain button (the "..." menu opens) - so the next two checks test the toggle, not the keyboard instrument`, c0 === 'false' && c1 === 'true', JSON.stringify({ c0, c1 }));
        await pressEnter(app); await sleep(250);   // close it again (Enter on the still-focused "...")
        await app.evalJs(`document.querySelector('${sel}').focus()`);
        const focused = await app.evalJs(`document.activeElement === document.querySelector('${sel}')`);
        // SUPERSEDED for FLUX only (Wire In, Nov 12: the Typewriter toggle is not offered in Flux) - ORIGINAL, quoted verbatim, kept running for Arbor; the Flux record + successor follow:
        // ok(`L9 ${T}: the Typewriter toggle can take focus (a precondition: an inert or hidden toggle would make the next press a no-op for the wrong reason)`, focused === true, String(focused));
        // ok(`L9 ${T}: Enter on the focused Typewriter toggle FLIPS it, like any button`, t1 != null && t2 != null && t2 !== t1, JSON.stringify({ t1, t2 }));
        // ok(`L9 ${T}: and Space flips it back [page-size successor] (the drawer re-opened by the writer if the zoom tucked it)`, t3 != null && t3 !== t2, JSON.stringify({ t2, t3, tuck }));
        if (!WI) ok(`L9 ${T}: the Typewriter toggle can take focus (a precondition: an inert or hidden toggle would make the next press a no-op for the wrong reason)`, focused === true, String(focused));
        const t1 = await app.evalJs(`document.querySelector('${sel}')?.getAttribute('aria-pressed') ?? null`);
        await pressEnter(app); await sleep(400);
        const t2 = await app.evalJs(`document.querySelector('${sel}')?.getAttribute('aria-pressed') ?? null`);
        if (!WI) ok(`L9 ${T}: Enter on the focused Typewriter toggle FLIPS it, like any button`, t1 != null && t2 != null && t2 !== t1, JSON.stringify({ t1, t2 }));
        // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 6
        let tuck = null;
        if (t2 === 'true') {
          // the zoom is ON now: the drawer is tucked and the focus is on the page, not stranded on the hidden toggle
          tuck = await app.evalJs("({ left: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null, zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null, focusOnPage: !!document.activeElement && !!document.activeElement.closest('.forward-only-editor') })");
          ok(`L9 ${T} [page-size successor]: Enter turned the Typewriter ON - the page is in the zoom, the drawer holding the toggle is TUCKED, and the focus is on the page (never stranded on a hidden control)`,
            !!tuck && tuck.zoom === 'true' && tuck.left !== 'true' && tuck.focusOnPage === true, JSON.stringify(tuck));
          await ensureLeft(app, true);   // the writer re-opens the drawer to reach the toggle again
        }
        await app.evalJs(`document.querySelector('${sel}')?.focus()`);
        await pressSpace(app); await sleep(400);
        const t3 = await app.evalJs(`document.querySelector('${sel}')?.getAttribute('aria-pressed') ?? null`);
        if (!WI) {
          pok(`PARKED (was "L9 ${T}: and Space flips it back") - SUPERSEDED by page-size (the zoom tucks the drawer holding the toggle); live successor: L9 ${T}: and Space flips it back [page-size successor]`,
            t3 != null && t3 !== t2 && (t2 !== 'true' || (!!tuck && tuck.zoom === 'true' && tuck.left !== 'true')), JSON.stringify({ t2, t3, tuck }));
          ok(`L9 ${T}: and Space flips it back [page-size successor] (the drawer re-opened by the writer if the zoom tucked it)`, t3 != null && t3 !== t2, JSON.stringify({ t2, t3, tuck }));
        } else {
          // FLUX WIRE IN (Nov 12) - the Flux half of the three checks above, parked here (records only: the parked leg re-asserts nothing that is false in the new Flux)
          pok(`PARKED (was "L9 ${T}: the Typewriter toggle can take focus (a precondition: an inert or hidden toggle would make the next press a no-op for the wrong reason)") - SUPERSEDED by Wire In (Nov 12): the toggle is display:none in Flux, it cannot take focus`,
            true, 'successor: L9 [flux] [wire-in successor]: the Typewriter toggle is NOT offered in Flux');
          pok(`PARKED (was "L9 ${T}: Enter on the focused Typewriter toggle FLIPS it, like any button") - SUPERSEDED by Wire In (Nov 12): in Flux there is no toggle to press`,
            true, 'successor: L9 [flux] [wire-in successor]: Enter and Space change nothing');
          pok(`PARKED (was "L9 ${T}: and Space flips it back [page-size successor]") - SUPERSEDED by Wire In (Nov 12): in Flux the paper Typewriter does not run, so there is no zoom to tuck the drawer and no toggle to flip back`,
            true, 'successor: L9 [flux] [wire-in successor]: Enter and Space change nothing');
          const readToggle = () => app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const cs = getComputedStyle(el); el.focus();
            return { display: cs.display, focused: document.activeElement === el, pressed: el.getAttribute('aria-pressed'), zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null }; })()`);
          const notOffered = (r) => !!r && r.display === 'none' && r.focused === false;
          const w0 = await readToggle();
          await pressEnter(app); await sleep(300); await pressSpace(app); await sleep(300);
          const w1 = await readToggle();
          ok(`L9 ${T} [wire-in successor]: the Typewriter toggle is NOT offered in Flux (it computes display:none, so a focus() on it leaves the focus elsewhere)`, notOffered(w0), JSON.stringify(w0));
          ok(`L9 ${T} [wire-in successor]: Enter and Space change nothing in Flux: the toggle's reported state is unchanged and the page is not in the Typewriter zoom`,
            !!w0 && !!w1 && w1.pressed === w0.pressed && w1.zoom !== 'true' && w0.zoom !== 'true' && w1.display === 'none', JSON.stringify({ w0, w1 }));
          // MUTANT: the toggle forced visible (the old Flux comes back) - the SAME notOffered read goes red; asserted LANDED
          await app.evalJs("(() => { const st = document.createElement('style'); st.id = 'wi-mut'; st.textContent = ':root:root:root:root:root .wz-sliver-instruments-modes .wz-sliver-mode-btn[data-mode-toggle=\"typewriter\"]{ display:inline-flex !important; }'; document.head.appendChild(st); return true; })()");
          await sleep(150);
          const wm = await readToggle();
          await app.evalJs("document.getElementById('wi-mut')?.remove()");
          ok(`MI-WI L9 ${T} (mutant): with the Typewriter toggle forced visible (LANDED: display ${wm && wm.display}), the not-offered read goes RED`, !!wm && wm.display !== 'none' && !notOffered(wm), JSON.stringify(wm));
        }
      }
      // ARCHIVED PARK (#13 step 14): archive/drawers-p1-live.mjs.parked.md record 7
      await ensureRight(app, true);
      const hn0 = await app.evalJs(`document.querySelector('.wz-drawer-tabnotes .wz-help')?.getAttribute('aria-expanded') ?? null`);
      await realClick(app, '.wz-drawer-tabnotes .wz-help'); await sleep(300);
      const hn1 = await app.evalJs(`({ expanded: document.querySelector('.wz-drawer-tabnotes .wz-help')?.getAttribute('aria-expanded'), role: document.querySelector('.wz-help-pop')?.getAttribute('role') ?? null, text: document.querySelector('.wz-help-pop')?.textContent ?? null })`);
      await app.key('Escape'); await sleep(300);
      const hn2 = await app.evalJs(`({ expanded: document.querySelector('.wz-drawer-tabnotes .wz-help')?.getAttribute('aria-expanded') ?? null, focused: document.activeElement === document.querySelector('.wz-drawer-tabnotes .wz-help') })`);
      ok(`L9 ${T} [help-buttons successor]: the Grafts/Links tab's own "?" is a button that reports aria-expanded, opens the shared role=note overlay with THIS theme's own sentence, closes on Escape, and returns focus to itself`,
        hn0 === 'false' && hn1.expanded === 'true' && hn1.role === 'note' && !!hn1.text && hn2.expanded === 'false' && hn2.focused === true,
        JSON.stringify({ hn0, hn1, hn2 }));
    });
  }
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
if (process.env.HARNESS_PARKED === '1') {
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.length > 0 && parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nDRAWERS-P1-LIVE PARKED: PASS (${parkedChecks.length} records) - this FILE parks 6 (page-size, Oct 23-24, the drawer mirror, Oct 24, and #128, Nov 24: L8's THIN bar, now drawn by ::-webkit-scrollbar): L7's two Oct 12 one-drawer-at-every-width checks, L9's Space-flips-back (the zoom tucks its drawer; Arbor only now) and L2's right-hand tab move (the tab never moves now), each recorded once per theme, and L8 once per theme; plus Wire In (Nov 12), Flux only: L9's focus / Enter-flips / Space-flips-back on the retired Typewriter toggle (3 records, in place of the Space one there); plus VISUAL 1a.1 (Nov 25): the L5 INK read, once per theme; plus the fade clock (Dec 4): the L2 reduced-motion time from the click, once per theme; the older two-drawer law above L7 stays a comment-only park from Oct 12`
    : `\nDRAWERS-P1-LIVE PARKED: FAIL - ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed (or none recorded)`);
}
const failed = checks.filter((c) => !c.pass);
// eslint-disable-next-line no-console
console.log(failed.length === 0 ? `\nDRAWERS-P1-LIVE VERIFY: PASS (${checks.length} checks)` : `\nDRAWERS-P1-LIVE VERIFY: FAIL - ${failed.length}/${checks.length}\n` + failed.map((c) => '  FAIL ' + c.name + ' | ' + String(c.detail).slice(0, 240)).join('\n'));
process.exit(failed.length === 0 ? 0 : 1);
