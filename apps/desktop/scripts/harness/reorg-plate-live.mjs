// "IT MAKES" (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B2), IN THE BROWSER. Real pointer moves and keys, in Machina, Arbor and Flux, the live defaults. Browserless: reorg-doors-unit.mjs (PLATE).
//   REST    resting on a preset opens that one row into a plate: "It Makes" and the Doc's Parts; passing over it does not
//   ONE     one plate at a time; the list keeps its five rows
//   STAYS   the preset under a resting pointer is always the one plated, moving down the list too (a click never lands on another preset)
//   LEAVE   it closes when the pointer leaves
//   KEYS    it follows keyboard focus, wears a 2 px ring, and closes when focus leaves
//   PAGE    the page never moves
//   FLOOR   every word on the plate reads 4.5:1 or better
//   MAKE    pressing the plate makes that preset's Doc
//   STILL   with reduced motion it simply appears
//   Frames (WS_FRAMES=<dir>)
// Run: node scripts/harness/reorg-plate-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC)
import fs from 'node:fs';
import path from 'node:path';
// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_P = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const text = (el) => (el ? el.textContent.replace(/\\s+/g, ' ').trim() : null);
  const parse = (s) => { const m = (s.match(/[0-9.]+/g) || []).map(Number); return { r: m[0] || 0, g: m[1] || 0, b: m[2] || 0, a: m.length > 3 ? m[3] : 1 }; };
  const lum = (c) => { const f = [c.r, c.g, c.b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ground = (el) => { for (let n = el; n; n = n.parentElement) { const b = parse(getComputedStyle(n).backgroundColor); if (b.a > 0.9) return b; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const ratio = (el) => { const a = lum(parse(getComputedStyle(el).color)), b = lum(ground(el)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  window.__p = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    plates: () => all('[data-door-plate]').map((p) => ({ id: p.getAttribute('data-door-plate'), label: text(p.querySelector('.wz-plate-label')), parts: [...p.querySelectorAll('.wz-plate-part-name')].map(text), anim: getComputedStyle(p).animationName, h: Math.round(p.getBoundingClientRect().height) })),
    rows: () => all('[data-door-list] .wz-door-row').length,
    rowH: (id) => Math.round(q('[data-door-preset="' + id + '"]').closest('.wz-door-row').getBoundingClientRect().height),
    spot: (id) => { const el = q('[data-door-preset="' + id + '"]'); el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return { x: r.left + 40, y: r.top + Math.min(14, r.height / 2) }; },
    under: (x, y) => document.elementFromPoint(x, y)?.closest('.wz-door-row')?.querySelector('[data-door-preset]')?.getAttribute('data-door-preset') ?? null,
    page: () => { const r = q('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; },
    ring: () => { const a = document.activeElement; const s = getComputedStyle(a); return { preset: a.getAttribute('data-door-preset'), style: s.outlineStyle, width: parseFloat(s.outlineWidth) }; },
    ratios: () => all('[data-door-plate], [data-door-plate] *, .wz-door-row[data-plated] .wz-door-pick-name, .wz-door-row[data-plated] .wz-door-pick-size').filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((el) => [text(el).slice(0, 24), ratio(el)]),
    inView: () => { const p = q('[data-door-plate]'); const panel = p?.closest('.wz-cascade-panel'); if (!p || !panel) return false; const r = p.closest('.wz-door-row').getBoundingClientRect(), c = panel.getBoundingClientRect(); const f = panel.querySelector('.wz-doors-foot'); const floor = f ? Math.min(c.bottom, f.getBoundingClientRect().top) : c.bottom; return r.bottom <= floor + 2; },
    made: () => { const id = (location.hash.match(/#\\/page\\/([^/?]+)/) || [])[1]; const e = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((x) => x.id === id); const every = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return { id, parts: e && e.projectId ? every.filter((x) => x.projectId === e.projectId && !x.deletedAt && x.pageType !== 'board').length : 0 }; },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_P); };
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
const openStory = async (app, theme) => {
  const id = await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__p.openDocs()');
  await run(app, "document.querySelector('[data-door=\"story\"]').click();");
  await sleep(600);
  await app.mouseMove(1200, 650); await sleep(200);
  return id;
};
const rest = async (app, preset, ms = 700) => { const p = await read(app, `window.__p.spot(${J(preset)})`); await app.mouseMove(p.x, p.y); await sleep(ms); return p; };
const enter = async (app) => {
  const k = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 };
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...k, text: '\r', unmodifiedText: '\r' });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...k });
};

const NOVEL = ['Front Matter', 'Chapter 1', 'Chapter 2', 'Chapter 3'];
async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app, 1366, 768);
  const id = await openStory(app, theme);
  const label = theme === 'plateau' ? 'It makes' : 'It Makes';
  const page0 = await read(app, 'window.__p.page()');
  const shut = await read(app, 'window.__p.rowH("novel")');
  const p0 = await read(app, 'window.__p.spot("novel")');
  await app.mouseMove(p0.x, p0.y); await sleep(30);
  const quick = await read(app, 'window.__p.plates()');
  await sleep(700);
  const novel = await read(app, 'window.__p.plates()');
  await frame(app, `plate-${theme}-1366-novel`);
  ok('REST: passing over does not open it; resting opens Novel into a plate saying "' + label + '" with its four Parts' + tag,
    quick.length === 0 && novel.length === 1 && novel[0].id === 'novel' && novel[0].label === label && J(novel[0].parts) === J(NOVEL), { quick, novel });
  const open = await read(app, 'window.__p.rowH("novel")');
  ok('ONE: the row itself grows into the plate; the list still holds five rows' + tag, open > shut + 60 && (await read(app, 'window.__p.rows()')) === 5, { shut, open });
  const ratios = await read(app, 'window.__p.ratios()');
  ok('FLOOR: every word on the plate reads 4.5:1 or better' + tag, ratios.length >= 6 && ratios.every((r) => r[1] >= 4.5), ratios.filter((r) => r[1] < 4.5));
  ok('PAGE: the page does not move for it' + tag, J(await read(app, 'window.__p.page()')) === J(page0), { page0 });

  // down the list, row by row: whatever she rests on is what is plated, and what is under the pointer
  const walked = [];
  for (const preset of ['personal-essay', 'poem', 'memoir', 'short-story']) {
    const at = await rest(app, preset);
    walked.push({ preset, plated: (await read(app, 'window.__p.plates()')).map((p) => p.id), under: await read(app, `window.__p.under(${at.x}, ${at.y})`) });
  }
  ok('STAYS: resting down and up the list, there is one plate and the pointer is on the preset it shows' + tag,
    walked.every((w) => w.plated.length === 1 && w.plated[0] === w.under), walked);
  await app.mouseMove(1200, 650); await sleep(600);
  ok('LEAVE: it closes when the pointer leaves' + tag, (await read(app, 'window.__p.plates()')).length === 0);

  await run(app, 'document.querySelector(\'[data-door="story"]\').focus();');
  await app.key('ArrowDown'); await sleep(400);
  const k1 = await read(app, '({ plates: window.__p.plates().map((p) => p.id), ring: window.__p.ring(), seen: window.__p.inView() })');
  await app.key('ArrowDown'); await sleep(400);
  const k2 = await read(app, '({ plates: window.__p.plates().map((p) => p.id), ring: window.__p.ring(), seen: window.__p.inView() })');
  await frame(app, `plate-${theme}-1366-keys`);
  await run(app, 'document.querySelector(\'[data-door="story"]\').focus();'); await sleep(400);
  const k3 = await read(app, 'window.__p.plates()');
  ok('KEYS: it follows keyboard focus from Short Story to Novel, stays in view, wears a 2 px ring, and closes when focus leaves' + tag,
    J(k1.plates) === J(['short-story']) && J(k2.plates) === J(['novel']) && k2.ring.preset === 'novel' && k2.ring.style !== 'none' && k2.ring.width >= 2 && k1.seen && k2.seen && k3.length === 0, { k1, k2, k3 });

  await rest(app, 'novel');
  const part = await read(app, "(() => { const e = [...document.querySelectorAll('[data-door-plate] .wz-plate-part-name')].pop(); const r = e.getBoundingClientRect(); return { x: r.left + 4, y: r.top + r.height / 2 }; })()");
  const send = (type) => app.cdp('Input.dispatchMouseEvent', { type, x: part.x, y: part.y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await app.mouseMove(part.x, part.y); await sleep(100); await send('mousePressed'); await send('mouseReleased'); await sleep(2500);
  const made = await read(app, 'window.__p.made()');
  ok('MAKE: pressing inside the plate makes that preset\'s Doc of four Parts' + tag, !!made.id && made.id !== id && made.parts === 4, made);
}

async function still(app, theme) {
  await boot(app, 1366, 768);
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await openStory(app, theme);
  await rest(app, 'novel');
  const p = await read(app, 'window.__p.plates()');
  ok(`STILL: with reduced motion the plate simply appears [${theme}]`, p.length === 1 && p[0].anim === 'none', p);
  await app.cdp('Emulation.setEmulatedMedia', { features: [] });
}

// the room and the page she chose, set as the app itself sets them
async function light(app, theme) {
  await boot(app, 1366, 768);
  await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "dark", fade: "on" }))');
  await app.reload(); await sleep(1500); await inject(app);
  await openStory(app, theme);
  await read(app, '(document.documentElement.setAttribute("data-room", "dark"), await window.__vi.sleep(1200), await window.__p.openDocs())');
  await rest(app, 'novel');
  await frame(app, `plate-${theme}-dark-novel`);
  const ratios = await read(app, 'window.__p.ratios()');
  ok(`FLOOR: in the dark room too, every word on the plate reads 4.5:1 or better [${theme}]`, ratios.length >= 6 && ratios.every((r) => r[1] >= 4.5), ratios.filter((r) => r[1] < 4.5));
}

// the same floor in the light room, chosen (her Room row: Always day) and read back
async function lightRoom(app, theme) {
  await boot(app, 1366, 768);
  await app.evalJs('localStorage.setItem("wrizo-theme-prefs", JSON.stringify({ voice: "serif", page: "light", fade: "on" }))');
  await app.reload(); await sleep(1500); await inject(app);
  await openStory(app, theme);
  await read(app, '(document.documentElement.setAttribute("data-room", "light"), await window.__vi.sleep(1200), await window.__p.openDocs())');
  await rest(app, 'novel');
  await frame(app, `plate-${theme}-light-novel`);
  const ratios = await read(app, 'window.__p.ratios()');
  const worn = await app.evalJs("(() => { const r = document.documentElement; return { theme: r.getAttribute('data-theme'), arbor: r.getAttribute('data-arbor2-room'), machina: r.getAttribute('data-machina2-room') }; })()");
  ok(`ROOM: the light room is the one the page wears [${theme}]`, worn.theme === theme && (theme !== 'plateau' || worn.arbor === 'day') && (theme !== 'machina' || worn.machina === 'light'), worn);
  ok(`FLOOR: in the light room too, every word on the plate reads 4.5:1 or better [${theme}]`, ratios.length >= 6 && ratios.every((r) => r[1] >= 4.5), ratios.filter((r) => r[1] < 4.5));
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    // SUPERSEDED (Dec 4, Fable: every contrast check reads both rooms; the harness now pins the unchosen room to night, so the light room is chosen here). Verbatim:
    // for (const [name, fn] of [['the plate', suite], ['still', still], ['the dark room', light]]) {
    for (const [name, fn] of [['the plate', suite], ['still', still], ['the dark room', light], ['the light room', lightRoom]]) {
      try { await fn(app, theme); }
      catch (e) { ok(`RUN [${theme}]: ${name} ran to the end`, false, String(e && e.message).slice(0, 900)); }
    }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nREORG-PLATE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-PLATE-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
