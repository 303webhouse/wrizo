// THE SECOND AFTER SHE PRESSES (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B4), IN THE BROWSER. Real presses and keys, in Machina, Arbor and Flux, the live defaults. Browserless: reorg-doors-unit.mjs (ARRIVAL).
//   PLAYS   pressing a preset with a mark: the new page is there with her caret, and over it the mark and one named line for each Part
//   GONE    all of it has left by 1.3 s, and the page has not moved or changed size
//   QUIET   it takes no pointer and is not read aloud
//   TYPING  a key ends it at once and the letters land
//   NEVER   reduced motion and a preset with no mark play nothing; nor does Blank (Distraction Free: the browserless law)
//   GUIDE   the Guide's Start for a Plan plays its Plan's mark
//   Frames (WS_FRAMES=<dir>)
// Run: node scripts/harness/reorg-arrival-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New (the one window): Story's presets under its mark, the Guide
// behind Not Sure?. Each old line is kept verbatim (//>) with its successor.

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

// the page watches itself: every frame after a press, what the overlay showed and when it left
const PAGE_A = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const box = () => { const p = q('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  window.__a = {
    //> openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    openDocs: async () => { if (!q('[data-new-window]')) { if (!q('[data-onelist]')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } q('[data-onelist] [data-new="window"]')?.click(); await sleep(600); } return !!q('[data-new-window]'); },
    watch: () => { const w = (window.__w = { t0: null, first: null, last: null, shot: null, boxes: [] });
      document.addEventListener('click', () => { if (w.t0 === null) w.t0 = performance.now(); }, { capture: true, once: true });
      const tick = () => { if (w.t0 !== null) { const t = performance.now() - w.t0; const o = q('[data-preset-arrival]');
          if (o) { if (w.first === null) w.first = t; w.last = t; const s = getComputedStyle(o);
            if (!w.shot) { const m = o.querySelector('.wz-arrive-mark svg'); w.shot = { mark: o.getAttribute('data-preset-arrival'), parts: [...o.querySelectorAll('[data-arrive-part]')].map((g) => g.getAttribute('data-arrive-part')), lines: o.querySelectorAll('.wz-arrive-line').length, markW: m ? Math.round(m.getBoundingClientRect().width) : 0, hidden: o.getAttribute('aria-hidden'), pointer: s.pointerEvents, editor: !!q('.forward-only-editor') }; } }
          const b = box(); if (b && t > 250) w.boxes.push(b.join(',')); }
        if (w.t0 === null || performance.now() - w.t0 < 2000) requestAnimationFrame(tick); else w.done = true; };
      requestAnimationFrame(tick); return true; },
    seen: () => ({ ...window.__w, boxes: [...new Set(window.__w.boxes)], caret: !!document.activeElement?.closest('.forward-only-editor, .mode-page'), now: !!q('[data-preset-arrival]') }),
    typed: () => q('.forward-only-editor')?.textContent ?? '',
    at: (s) => { const el = q(s); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left + Math.min(40, r.width / 2), y: r.top + Math.min(14, r.height / 2) } : null; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_A); };
const boot = async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await inject(app);
};
const frame = async (app, name) => {
  const dir = process.env.WS_FRAMES;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from(shot.data, 'base64'));
};
const press = async (app, selector) => {
  const p = await read(app, `window.__a.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await app.mouseMove(p.x, p.y); await send('mousePressed'); await send('mouseReleased');
};
const ready = async (app, theme, door) => {
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__a.openDocs()');
  //> if (door) { await run(app, `document.querySelector('[data-door="${door}"]').click();`); await sleep(600); }
  if (door) { await run(app, `document.querySelector('[data-new-window] [data-new-more="${door}"]').click();`); await sleep(600); }
};
const pressAndWatch = async (app, selector) => { await read(app, 'window.__a.watch()'); await press(app, selector); await sleep(2300); return read(app, 'window.__a.seen()'); };

const NOVEL = ['Front Matter', 'Chapter 1', 'Chapter 2', 'Chapter 3'];
async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app);
  await ready(app, theme, 'story');
  //> const s = await pressAndWatch(app, '[data-door-preset="novel"]');
  const s = await pressAndWatch(app, '[data-new-preset="novel"]');
  ok('PLAYS: pressing Novel shows its mark on the new page, with one named line for each of its four Parts' + tag,
    s.shot?.mark === 'threeAct' && J(s.shot.parts) === J(NOVEL) && s.shot.lines === 4 && s.shot.markW > 40 && s.shot.editor && s.caret, s);
  ok('QUIET: it takes no pointer and is not read aloud' + tag, s.shot?.hidden === 'true' && s.shot.pointer === 'none', s.shot);
  ok('GONE: it is there early and has left by 1.3 s; the page never moves after it arrives' + tag, s.first !== null && s.first < 500 && s.last < 1300 && !s.now && s.boxes.length === 1, { first: s.first, last: s.last, boxes: s.boxes });

  await ready(app, theme, 'story');
  await read(app, 'window.__a.watch()');
  //> await press(app, '[data-door-preset="memoir"]');
  await press(app, '[data-new-preset="memoir"]');
  await sleep(450);
  await app.typeKeys('Zebra'); await sleep(300);
  const mid = await read(app, '({ now: window.__a.seen().now, typed: window.__a.typed() })');
  ok('TYPING: a key ends it at once and her letters land' + tag, !mid.now && mid.typed.includes('Zebra'), mid);
  await sleep(1500);

  await ready(app, theme, 'script');
  //> const none = await pressAndWatch(app, '[data-door-preset="short-film"]');
  const none = await pressAndWatch(app, '[data-new-preset="short-film"]');
  ok('NEVER: a preset with no drawn mark plays nothing' + tag, none.first === null && none.caret !== undefined, none);
  await ready(app, theme);
  //> const blank = await pressAndWatch(app, '[data-new-kind="blank"]');
  const blank = await pressAndWatch(app, '[data-new-tile="blank"]');
  ok('NEVER: Blank plays nothing' + tag, blank.first === null, blank);

  await ready(app, theme);
  //> await run(app, "document.querySelector('[data-new-kind=\"guide\"]').click();"); await sleep(600);
  await run(app, "document.querySelector('[data-new-tile=\"unsure\"]').click();"); await sleep(600);
  for (const id of ['story', 'book', 'person']) { await run(app, `document.querySelector('[data-guide-option="${id}"]').click();`); await sleep(350); }
  await frame(app, `arrival-${theme}-guide-landing`);
  const g = await pressAndWatch(app, '[data-guide-start-writing]');
  ok('GUIDE: Start Writing for a Plan plays the Plan\'s mark' + tag, g.shot?.mark === 'threeAct' && g.shot.lines >= 1 && !g.now, g);
}

// (Distraction Free is held browserless: this driver pins her saved flourish facts)
async function never(app, theme) {
  await boot(app);
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ready(app, theme, 'story');
  //> const s = await pressAndWatch(app, '[data-door-preset="novel"]');
  const s = await pressAndWatch(app, '[data-new-preset="novel"]');
  ok(`NEVER: with reduced motion the Doc simply appears [${theme}]`, s.first === null && s.caret, s);
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [name, fn] of [['the motion', suite], ['reduced motion', never]]) {
      try { await fn(app, theme); }
      catch (e) { ok(`RUN [${theme}]: ${name} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-ARRIVAL-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-ARRIVAL-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
