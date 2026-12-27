// THE ROOMS THE EVENING HAD NOT OPENED (NOMAD, Dec 27; Fable, Dec 26, 11:18 pm: "open EVERY window ... does this belong to the desert, or is it another theme's furniture?"). The family chart and its houses, a Card opened beside them, the Map's trays of lands and of dice, What the AI Keeps, a Page's tags, A Plan From My
// Sections. styles/nomad-evening.css 9, nomad-answers.css 2; the rules are scripts/nomad-rules.mjs. 2560 x 1250, by night and by day.
//   L1  each of them: square corners, no line round a fill or in place of one, no head in small capitals, no word under 13
//   L2  a Card opened beside the family chart: Where Did I Say That and its neighbors stand inside the window's margins, on the fields' own edges (since L129 they ran to its very edges); beside the World they still stand on the fields' edges
//   L3  "Make Plan" is no slab: its ground is within 1.6 to 1 of its window's, with the orange line
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { at, rooms } = await import('../frames/nomad-land-frames.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { default: people } = await import('../frames/people.mjs');
const { RULES } = await import('../nomad-rules.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 20, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const EDGES = `(() => { const c = document.querySelector('.wz-pc-beside .board-popup'); if (!c) return null; const b = (q) => [...c.querySelectorAll(q)].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }), w = c.getBoundingClientRect(); return { window: [Math.round(w.left), Math.round(w.right)], fields: b('.wz-cf-row[data-card-field]'), presses: b('.wz-said-oncard') }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (q, wait = 1200) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(...p); await sleep(110); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
    const said = (word, q = 'button, [role=menuitem], [role=tab]') => `[...document.querySelectorAll(${J(q)})].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith(${J(word)}))`;
    const clean = async () => { await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null"); };
    await app.emulateDpr(1, 2560, 1250);
    for (const tone of ['dark', 'light']) {
      const tag = tone === 'dark' ? '[night]' : '[day]', ctx = { width: 2560, tone, theme: 'nomad' };
      const held = async (name, fn, there) => { let got = null; try { const did = await fn(); await app.mouseMove(1280, 4); await sleep(500); const seen = await ev(`[...document.querySelectorAll(${J(there)})].some((e) => e.getClientRects().length)`); got = { did, seen, ...(await ev(RULES('body'))) }; if (FRAMES) fs.writeFileSync(path.join(FRAMES, `late-${tone}-${name.replace(/\W+/g, '-')}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch (e) { got = { threw: String(e).slice(0, 220) }; } ok(`${tag} L1 ${name}`, got.did !== false && !!got.seen && Object.keys(got.bad ?? { x: 1 }).length === 0, got); };
      await held('the family chart, a Card beside it', async () => { await clean(); await people['face-chart'](app, ctx); await sleep(900); }, '.wz-pc-beside .board-popup'); const chart = await ev(EDGES);
      ok(`${tag} L2 beside the chart the presses stand on the fields' edges, inside the window's margins`, !!chart && chart.fields.length >= 3 && chart.presses.length >= 1 && chart.presses.every((v) => Math.abs(v[0] - chart.fields[0][0]) <= 1 && Math.abs(v[1] - chart.fields[0][1]) <= 1 && v[0] - chart.window[0] >= 14 && chart.window[1] - v[1] >= 14), chart);
      await held('its houses, one opened', async () => { await clean(); await people['face-house'](app, ctx); await sleep(900); }, '.wz-pc-house, .wz-pc-count');
      await clean(); await people['world-room-card'](app, ctx).catch(() => {}); await sleep(900); const world = await ev(EDGES);
      ok(`${tag} L2 beside the World they stand on the fields' edges`, !!world && world.fields.length >= 3 && world.presses.length >= 2 && world.presses.every((v) => Math.abs(v[0] - world.fields[0][0]) <= 1 && Math.abs(v[1] - world.fields[0][1]) <= 1), world);
      await held("the Map's lands", async () => { await at(app, '#/page/w-map', tone); return press(said('Land', 'button'), 2600); }, '[data-terrain-tray]');
      await held("the Map's dice", async () => { await at(app, '#/page/w-map', tone); return press(said('Dice', 'button'), 1800); }, '.wz-dice-tray');
      await rooms(app); const page = async () => { await ev("localStorage.setItem('wrizo-mode-page-zp', 'drafting'); null"); await at(app, '#/page/zp', tone); };
      await held('What the AI Keeps', async () => { await page(); await menuAt(app, 'right', 'tutor'); return press(said('What the AI Keeps'), 1300); }, '.wz-tutor-empty');
      await held("a Page's tags", async () => { await page(); await menuAt(app, 'left', 'text'); await press(said('More Tools'), 1000); return press(said('Tags'), 1300); }, '.wz-actions-tag-input');
      await held('A Plan From My Sections', async () => { await page(); await menuAt(app, 'right', 'plan'); return press(said('From My Sections'), 1800); }, '.wz-pfs');
      const make = await ev(`(() => { const e = [...document.querySelectorAll('.wz-pfs-make')].find((x) => x.getClientRects().length), w = e?.closest('.wz-pfs'); if (!e || !w) return null; const num = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; }, L = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, over = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])), base = num(getComputedStyle(w).backgroundColor), cs = getComputedStyle(e), tint = (cs.backgroundImage.match(/(?:rgba?|color)\\([^)]*\\)/g) || []).map((x) => (x.startsWith('color(') ? num(x).map((v, i) => (i < 3 ? v * 255 : v)) : num(x))), own = [num(cs.backgroundColor), ...tint.reverse()].reduce((b, t) => over(t, b), base), a = L(own), b = L(base); return { slab: Math.round((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) * 100) / 100, line: /inset/.test(cs.boxShadow), off: e.disabled }; })()`);
      ok(`${tag} L3 "Make Plan" is no slab, and has the orange line`, !!make && make.slab <= 1.6 && (make.line || make.off), make);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-ROOMS-LATE-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
