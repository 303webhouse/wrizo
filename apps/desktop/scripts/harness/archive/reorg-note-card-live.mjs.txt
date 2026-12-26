// THE "?" CARD (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B3), IN THE BROWSER. Real presses and keys, in Machina, Arbor and Flux, the live defaults. Browserless: reorg-doors-unit.mjs (CARD3).
//   IN      "?" opens the card in the tab itself, "‹ Back" focused, the door cards set aside; the page never moves
//   ORDER   the name, its line, "What it does", "An example" (Flux: "Specimen"); the live note's words, unchanged; the example in the prose face beside a rule
//   HOLES   a part the note does not have is left out, with its heading
//   MARK    a preset with a drawn mark wears it at 64 px
//   BACK    Back and Esc give the list again with the focus on that "?", where she was in the tab
//   FLOOR   every word reads 4.5:1 or better, night and day
//   Frames (WS_FRAMES=<dir>)
// Run: node scripts/harness/reorg-note-card-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
// the live notes' own words, read from the lexicon source
const CHROME = fs.readFileSync(new URL('../../src/store/lexicon/canonical/chrome.ts', import.meta.url), 'utf8');
const said = (key) => { const m = CHROME.match(new RegExp('^\\s*' + key + ': (?:"((?:[^"\\\\]|\\\\.)*)"|\'((?:[^\'\\\\]|\\\\.)*)\'),', 'm')); return m ? (m[1] ?? m[2]).replace(/\\(["'])/g, '$1').replace(/\*/g, '') : null; };
// the one set of words (Nov 30), read from its own source: an every-theme row is a plain quoted string, so the same shape as a canonical line
const ONE = fs.readFileSync(new URL('../../src/store/lexicon/overrides/oneWords.ts', import.meta.url), 'utf8');
const saidOne = (key) => { const m = ONE.match(new RegExp('^\\s*' + key + ': (?:"((?:[^"\\\\]|\\\\.)*)"|\'((?:[^\'\\\\]|\\\\.)*)\'),', 'm')); return m ? (m[1] ?? m[2]).replace(/\\(["'])/g, '$1').replace(/\*/g, '') : null; };
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_N = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const text = (el) => (el ? el.textContent.replace(/\\s+/g, ' ').trim() : null);
  const parse = (s) => { const m = (s.match(/[0-9.]+/g) || []).map(Number); return { r: m[0] || 0, g: m[1] || 0, b: m[2] || 0, a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ground = (el) => { for (let n = el; n; n = n.parentElement) { const b = parse(getComputedStyle(n).backgroundColor); if (b.a > 0.9) return b; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const ratio = (el) => { const a = lum(parse(getComputedStyle(el).color)), b = lum(ground(el)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  window.__n = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    card: () => { const c = q('[data-note-card]'); if (!c) return null; const eg = c.querySelector('[data-note-part="eg"]'); const mark = c.querySelector('.wz-note-mark svg');
      return { id: c.getAttribute('data-note-card'), name: text(c.querySelector('.wz-note-name')), heads: [...c.querySelectorAll('.wz-note-head')].map(text), order: [...c.querySelectorAll('[data-note-part]')].map((e) => e.getAttribute('data-note-part')), words: Object.fromEntries([...c.querySelectorAll('[data-note-part]')].map((e) => [e.getAttribute('data-note-part'), text(e)])),
        eg: eg ? { rule: parseFloat(getComputedStyle(eg).borderLeftWidth), face: getComputedStyle(eg).fontFamily } : null, mark: mark ? { h: Math.round(mark.getBoundingClientRect().height), seen: getComputedStyle(mark).opacity === '1' } : null, doors: all('[data-new-doors] [data-door]').length, focus: document.activeElement?.hasAttribute('data-door-back') ?? false }; },
    prose: () => { const e = document.createElement('span'); e.style.fontFamily = 'var(--font-prose)'; document.body.appendChild(e); const f = getComputedStyle(e).fontFamily; e.remove(); return f; },
    page: () => { const r = q('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; },
    scroll: () => Math.round(q('.wz-cascade-panel').scrollTop),
    back: () => ({ card: !!q('[data-note-card]'), rows: all('[data-door-list] [data-door-preset]').length, focus: document.activeElement?.getAttribute('data-door-note') ?? null, scroll: window.__n.scroll() }),
    ratios: () => all('[data-note-card] *').filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((el) => [text(el).slice(0, 24), ratio(el)]),
    at: (s) => { const el = q(s); if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return r.width && r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_N); };
const boot = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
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
  const p = await read(app, `window.__n.at(${J(selector)})`);
  if (!p) throw new Error('nothing to press: ' + selector);
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await app.mouseMove(p.x, p.y); await send('mousePressed'); await send('mouseReleased');
  await sleep(500);
};
const door = async (app, theme, name) => {
  await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__n.openDocs()');
  await run(app, `document.querySelector('[data-door="${name}"]').click();`);
  await sleep(600);
};

async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app, 1366, 768);
  await door(app, theme, 'story');
  const eg = theme === 'flux' ? 'Specimen' : 'An example';
  const page0 = await read(app, 'window.__n.page()');
  await run(app, 'window.__n.at(\'[data-door-note="memoir"]\')');
  const before = await read(app, 'window.__n.scroll()');
  await press(app, '[data-door-note="memoir"]');
  await frame(app, `card-${theme}-1366-memoir`);
  const c = await read(app, 'window.__n.card()');
  ok('IN: "?" opens the card in the tab, Back focused, the door cards set aside, the page still' + tag, c?.id === 'memoir' && c.focus && c.doors === 0 && J(await read(app, 'window.__n.page()')) === J(page0), c);
  ok('ORDER: name, line, "What it does", then the example under "' + eg + '"' + tag, c?.name === 'Memoir' && J(c.order) === J(['line', 'does', 'eg']) && J(c.heads) === J(['What it does', eg]), c);
  ok('ORDER: the words are the live note\'s, unchanged' + tag, !!c && c.words.line === said('reorgKindNoteMemoirLine') && c.words.does === said('reorgKindNoteMemoirDoes') && c.words.eg === said('reorgKindNoteMemoirEg'), c?.words);
  const prose = await read(app, 'window.__n.prose()');
  ok('ORDER: the example is in the prose face, set off by a rule' + tag, !!c?.eg && c.eg.rule >= 2 && c.eg.face === prose, { eg: c?.eg, prose });
  // SUPERSEDED (PRESETS-B, Nov 28, part 2 B5: Memoir wears the sheet's mark now; a preset with none is checked on Class Essay below.) The original, verbatim:
  // ok('HOLES: Memoir has no mark and no origin, and nothing stands for them' + tag, !!c && c.mark === null && !c.order.includes('credit') && !c.heads.some((h) => /comes from|Origin/.test(h)), c);
  ok('HOLES: Memoir has no origin, and no heading stands for it' + tag, !!c && !c.order.includes('credit') && !c.heads.some((h) => /comes from|Origin/.test(h)), c);   // [successor]
  const ratios = await read(app, 'window.__n.ratios()');
  ok('FLOOR: every word on the card reads 4.5:1 or better' + tag, ratios.length >= 6 && ratios.every((r) => r[1] >= 4.5), ratios.filter((r) => r[1] < 4.5));
  await press(app, '[data-door-back]');
  const b = await read(app, 'window.__n.back()');
  ok('BACK: Back gives the five again, the focus on that "?", where she was in the tab' + tag, !b.card && b.rows === 5 && b.focus === 'memoir' && Math.abs(b.scroll - before) <= 2, { b, before });
  await press(app, '[data-door-note="poem"]');
  await frame(app, `card-${theme}-1366-poem`);
  const p = await read(app, 'window.__n.card()');
  ok('MARK: Poem wears its mark at 64 px; it has no example, so none is shown' + tag, !!p?.mark && p.mark.h === 64 && p.mark.seen && J(p.order) === J(['line', 'does']), p);
  await app.key('Escape'); await sleep(500);
  const e = await read(app, 'window.__n.back()');
  ok('BACK: Esc does the same and the tab stays open' + tag, !e.card && e.rows === 5 && e.focus === 'poem', e);
  await run(app, "document.querySelector('[data-door=\"paper\"]').click();"); await sleep(600);
  await press(app, '[data-door-note="class-essay"]');
  const m = await read(app, 'window.__n.card()');
  ok('HOLES: Class Essay has no mark, and nothing stands where one would' + tag, !!m && m.mark === null, m);
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2: this note's "must" line says Sections now, laid over the canonical words by lexicon/overrides/oneWords.ts): the original, verbatim:
  // ok('ORDER: a note\'s "must" line is kept, after the example' + tag, !!m && J(m.order) === J(['line', 'does', 'eg', 'must']) && m.words.must === said('reorgKindNoteClassEssayMust'), m);
  ok('ORDER: a note\'s "must" line is kept, after the example' + tag, !!m && J(m.order) === J(['line', 'does', 'eg', 'must']) && m.words.must === saidOne('reorgKindNoteClassEssayMust'), m);
}

// the room and the page she chose, set as the app itself sets them
async function toned(app, theme, tone) {
  await boot(app, 1366, 768);
  await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "' + tone + '", fade: "on" }))');
  await app.reload(); await sleep(1500); await inject(app);
  await door(app, theme, 'story');
  await read(app, '(document.documentElement.setAttribute("data-room", "' + tone + '"), await window.__vi.sleep(1200), await window.__n.openDocs())');
  await press(app, '[data-door-note="memoir"]');
  await frame(app, `card-${theme}-${tone}-memoir`);
  const ratios = await read(app, 'window.__n.ratios()');
  ok(`FLOOR: in the ${tone} room every word on the card reads 4.5:1 or better [${theme}]`, ratios.length >= 6 && ratios.every((r) => r[1] >= 4.5), ratios.filter((r) => r[1] < 4.5));
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [name, fn] of [['the card', suite], ['the dark room', (a, t) => toned(a, t, 'dark')], ['the light room', (a, t) => toned(a, t, 'light')]]) {
      try { await fn(app, theme); }
      catch (e) { ok(`RUN [${theme}]: ${name} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-NOTE-CARD-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-NOTE-CARD-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
