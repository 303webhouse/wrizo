// THE DRAWING SHE SAID YES TO (MOBILE-B; Fable, Dec 26, 11:51 pm, five details): the drawing row is each look's own row; the inks stand dark, teal, red; the plus wears the look; her words begin 24 px
// from the edge, the top line with them; a note that waits shows its drawing small in Notes. Shapes and colours from the mock-up (foot.css, foot.js). On the built phone at /m/?anew (412 x 892) against a
// stand-in account that takes nothing, so the note stays waiting.
// Run:  node apps/desktop/scripts/harness/phone-ink-drawing-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-drawing');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const WANT = 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let theme = 'machina';
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    for await (const chunk of req) void chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') return send(res, 200, { serverTime: new Date().toISOString(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, []])), rejected: [] });
    if (p.startsWith('/api/card-held/')) return send(res, 503, { error: 'not now' });
    if (p === '/api/prefs') return send(res, 200, { prefs: { deskTheme: { id: theme, at: new Date().toISOString() } } });
    if (p.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const { server, url } = await serve();

try {
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await sleep(2200); };
    const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64'));
    const stroke = async (x0, y0) => { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] }); for (let i = 1; i < 12; i += 1) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + i * 16, y: y0 + Math.sin(i / 2) * 26, id: 1 }] }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(400); };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 892, deviceScaleFactor: 2, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const rows = {};
    for (const [look, scheme] of [['machina', 'light'], ['plateau', 'light'], ['flux', 'dark'], ['nomad', 'light']]) {
      theme = look;
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await openAt('/m/?anew');
      if (await js("!!document.querySelector('[data-note-plus]')")) await tap('[data-note-plus]', 700);
      await js("document.querySelector('[data-note-text]')?.focus(); null");
      await app.typeKeys('Eleven aboard, he says.\nI count twelve.'); await sleep(900);
      await tap('[data-row4] [data-row-draw]', 700);
      await stroke(90, 320); await stroke(90, 420);
      await tap('[data-ink="oxblood"]', 500);
      await frame(`${look}-draw`);
      rows[look] = await js(`(() => { const row = document.querySelector('[data-draw-row]'); if (!row) return null; const q = (s) => row.querySelector(s); const fx = (b) => b?.querySelector('.mc-fx'); const look = (e) => { if (!e) return null; const s = getComputedStyle(e), a = getComputedStyle(e, '::before'); return { radius: s.borderTopLeftRadius, bw: parseFloat(s.borderTopWidth), bg: s.backgroundColor, before: a.content !== 'none' && a.content !== 'normal' ? { bg: a.backgroundColor, t: a.transform } : null }; };
        const dot = q('[data-ink="oxblood"] .mc-dot'), ds = dot && getComputedStyle(dot), other = q('[data-ink="walnut"] .mc-dot'), ringOfInkButton = look(q('[data-ink="walnut"]'));
        const plus = document.querySelector('[data-note-plus] .mc-fx'), ta = document.querySelector('[data-note-text]'), kept = document.querySelector('[data-note-kept]');
        return { names: [...row.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')).join(), bar: (() => { const s = getComputedStyle(row); return { bg: s.backgroundColor, bw: parseFloat(s.borderTopWidth) }; })(), draw: look(fx(q('[data-draw-stop]'))), drawBtn: look(q('[data-draw-stop]')), tool: look(fx(q('[data-undo]'))), inkBtn: ringOfInkButton,
          dot: ds && { radius: ds.borderTopLeftRadius, w: dot.offsetWidth, t: ds.transform, outline: ds.outlineStyle !== 'none' ? ds.outlineColor : null, offset: ds.outlineOffset }, restOutline: other && getComputedStyle(other).outlineStyle,
          plus: look(plus), words: Math.round(ta.getBoundingClientRect().left + parseFloat(getComputedStyle(ta).paddingLeft)), top: Math.round(kept.getBoundingClientRect().left) }; })()`);
    }
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    const m = rows.machina, a = rows.plateau, f = rows.flux, n = rows.nomad;
    const orange = (c) => c === 'rgb(184, 92, 6)' || c === 'rgb(255, 152, 0)';
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27): Flux draws each tool as a box on the beam, which is the button itself (not a shape inside it), and its chosen ink is the orange box; R1 asked every look for a 3 px breath and R2 looked for Flux's border inside the button. As they stood:
    //> ok('R1 the inks stand dark, teal, red, and the chosen one wears an orange outline with a breath between, in every look', Object.values(rows).every((r) => r && r.names === 'Draw,Walnut,Sea,Oxblood,Eraser,Undo,Keyboard' && orange(r.dot?.outline) && parseFloat(r.dot.offset) >= 3 && r.restOutline === 'none'), Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r && { names: r.names, dot: r.dot, rest: r.restOutline }])));
    //> ok('R2 each look\'s own row: Machina one bar with square inks; Arbor angled squares and no bar; Flux boxes on the beam with square inks; Nomad circles, the inks plain discs with no circle', !!m && m.bar.bw >= 1 && /^(0|1|2|3)px$/.test(m.dot.radius) && !!a && a.bar.bw === 0 && !!a.tool?.before && /matrix/.test(a.tool.before.t) && /matrix/.test(a.dot.t) && !!f && f.tool?.bw >= 1 && /^0px$/.test(f.dot.radius) && !!n && n.tool?.radius === '50%' && n.dot.radius === '50%' && n.inkBtn.bw === 0 && !n.inkBtn.before, { m: m && { bar: m.bar, dot: m.dot }, a: a && { bar: a.bar, tool: a.tool, dot: a.dot }, f: f && { tool: f.tool, dot: f.dot }, n: n && { tool: n.tool, ink: n.inkBtn, dot: n.dot } });
    ok('R1 the inks stand dark, teal, red, and the chosen one wears an orange outline with a breath between, in every look', Object.values(rows).every((r) => r && r.names === 'Draw,Walnut,Sea,Oxblood,Eraser,Undo,Keyboard' && orange(r.dot?.outline) && parseFloat(r.dot.offset) >= (r === f ? 2 : 3) && r.restOutline === 'none'), Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r && { names: r.names, dot: r.dot, rest: r.restOutline }])));
    ok('R2 each look\'s own row: Machina one bar with square inks; Arbor angled squares and no bar; Flux boxes on the beam with square inks; Nomad circles, the inks plain discs with no circle', !!m && m.bar.bw >= 1 && /^(0|1|2|3)px$/.test(m.dot.radius) && !!a && a.bar.bw === 0 && !!a.tool?.before && /matrix/.test(a.tool.before.t) && /matrix/.test(a.dot.t) && !!f && f.inkBtn?.bw >= 1 && /^0px$/.test(f.dot.radius) && !!n && n.tool?.radius === '50%' && n.dot.radius === '50%' && n.inkBtn.bw === 0 && !n.inkBtn.before, { m: m && { bar: m.bar, dot: m.dot }, a: a && { bar: a.bar, tool: a.tool, dot: a.dot }, f: f && { tool: f.tool, dot: f.dot }, n: n && { tool: n.tool, ink: n.inkBtn, dot: n.dot } });
    ok('R3 the plus wears the look: a dark square, an angled square, a box, a circle', !!m?.plus && m.plus.bw >= 1 && m.plus.bg !== 'rgba(0, 0, 0, 0)' && !!a?.plus?.before && /matrix/.test(a.plus.before.t) && !!f?.plus && f.plus.bw >= 1 && !!n?.plus && n.plus.radius === '50%', { m: m?.plus, a: a?.plus, f: f?.plus, n: n?.plus });
    ok('R4 her words begin 24 px or so from the edge and the top line with them', Object.values(rows).every((r) => r && Math.abs(r.words - 25) <= 2 && Math.abs(r.top - r.words) <= 3), Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r && { words: r.words, top: r.top }])));
    theme = 'machina';
    await openAt('/m/?anew#/notes');
    await frame('notes-waiting');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, 3:10 am: a waiting note stands in the wall like every other, with a small clock). As it stood:
    //> const waiting = await js("[...document.querySelectorAll('.mc-waiting li')].map((li) => ({ words: li.textContent.trim().slice(0, 30), drawing: !!li.querySelector('canvas'), w: Math.round(li.querySelector('canvas')?.getBoundingClientRect().width || 0) }))");
    const waiting = await js("[...document.querySelectorAll('.mc-notes [data-waiting]')].map((li) => ({ words: li.textContent.trim().slice(0, 30), drawing: !!li.querySelector('canvas'), w: Math.round(li.querySelector('canvas')?.getBoundingClientRect().width || 0) }))");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; a waiting note stands in the wall now, its drawing as wide as a sheet of the two-column wall). As it stood:
    //> ok('R5 a note that waits shows its drawing small in Notes, with its words', waiting.length >= 1 && waiting.every((x) => x.drawing && x.w > 0 && x.w <= 140) && waiting.some((x) => /Eleven aboard/.test(x.words)), { waiting });
    ok('R5 a note that waits shows its drawing small in Notes, with its words', waiting.length >= 1 && waiting.every((x) => x.drawing && x.w > 0 && x.w <= 180) && waiting.some((x) => /Eleven aboard/.test(x.words)), { waiting });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-DRAWING VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
