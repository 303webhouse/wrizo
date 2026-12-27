// A RING ROUND A WORD STAYS ROUND IT (MOBILE-B; Fable, Dec 26, 11:54 pm: "a note has one measure, in ems of her letters, on the phone and at the computer"). A note with three lines, a ring drawn on
// the phone round the second line's third word, then the same Page opened on the computer at 2560 x 1250 and at 1366 x 768, the phone and the computer in the same look: the ring is round its word.
// Then (Fable, Dec 27, 12:13 am): at the computer every note stands in the note's measure from the moment it is opened, in letters 1.4 times her Page's; the first stroke of a pen moves no letter and
// stays under its word, there and on the phone; the small drawing in the lists keeps her inks' own colors.
// Run:  node apps/desktop/scripts/harness/note-measure-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-note-measure');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 14;
let theme = 'plateau';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) }); }
    if (p === '/api/rail') return send(res, 200, { rail: null });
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
const LINES = ['The ferryman counts heads twice.', 'Nobody has told him there is one more aboard the boat.', 'At low water the causeway shows its stones.'];
// whether the ink's box is round the word: its middle within half a word's height of the word's, and not much larger than the word
const round = (d) => { if (!d?.ink || !d.word) return false; const [l, t, r, b] = d.word, [x0, y0, x1, y1] = d.ink, h = b - t, w = r - l; return Math.abs((x0 + x1) / 2 - (l + r) / 2) <= h * 0.5 && Math.abs((y0 + y1) / 2 - (t + b) / 2) <= h * 0.5 && x1 - x0 <= w * 2.4 && y1 - y0 <= h * 2.2 && x0 <= l && x1 >= r; };
try {
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } return false; };
    const shot = async (name) => { writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
    const size = (width, height, mobile) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    for (const [look, phone] of [['plateau', 390], ['machina', 412]]) {
    theme = look;
    A.rows.journalEntries.clear();
    await size(phone, 844, true);
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800); await js('localStorage.clear(); sessionStorage.clear(); null');
    await app.cdp('Page.navigate', { url: `${url}/m/?anew` }); await sleep(1000);
    await until("document.querySelector('[data-note-text]')"); await sleep(2500);
    const font = await js("parseFloat(getComputedStyle(document.querySelector('[data-note-text]')).fontSize)");
    ok(`M1 [${look} ${phone}] on the phone her letters follow the width: the measure is 17 em between margins of 24 px at 390`, Math.abs(font - phone * (1 - 48 / 390) / 17) < 0.3, { font, phone });
    await js("document.querySelector('[data-note-text]').focus(); null");
    await app.typeKeys(LINES.join('\n')); await sleep(900);
    // where the second line's third word stands on the phone: a copy of the field's own words, laid out alike, with that word marked
    const word = await js(`(() => { const ta = document.querySelector('[data-note-text]'), s = getComputedStyle(ta), r = ta.getBoundingClientRect(); const m = document.createElement('div'); for (const p of ['font', 'letterSpacing', 'lineHeight', 'padding', 'whiteSpace', 'wordSpacing', 'boxSizing', 'overflowWrap', 'wordBreak']) m.style[p] = s[p]; m.style.position = 'fixed'; m.style.left = r.left + 'px'; m.style.top = r.top + 'px'; m.style.width = r.width + 'px'; m.style.whiteSpace = 'pre-wrap'; m.style.visibility = 'hidden';
      const lines = ta.value.split('\\n'), words = lines[1].split(' '); const before = lines[0] + '\\n' + words.slice(0, 2).join(' ') + ' '; m.append(document.createTextNode(before)); const mark = document.createElement('span'); mark.textContent = words[2]; m.append(mark, document.createTextNode(ta.value.slice(before.length + words[2].length))); document.body.append(m); const b = mark.getBoundingClientRect(); m.remove(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, rx: b.width / 2 + 7, ry: b.height / 2 + 2, word: words[2] }; })()`);
    console.log(`PHONE word ${JSON.stringify(word)}`);
    // the ring, with the pen
    const ring = [...Array(41).keys()].map((i) => [word.x + word.rx * Math.cos((i / 40) * Math.PI * 2), word.y + word.ry * Math.sin((i / 40) * Math.PI * 2)]);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: ring[0][0], y: ring[0][1], button: 'left', clickCount: 1, pointerType: 'pen', force: 0.5 });
    for (const [x, y] of ring.slice(1)) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1, pointerType: 'pen', force: 0.5 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: ring.at(-1)[0], y: ring.at(-1)[1], button: 'left', clickCount: 1, pointerType: 'pen' });
    await sleep(900);
    await shot(`${look}-phone`);
    await js("location.hash = '#/notes'; null"); await sleep(5000);
    const page = [...A.rows.journalEntries.values()].map((v) => v.row).find((e) => e.pageType === 'note');
    console.log(`ACCOUNT page ${page ? page.id : 'none'} strokes ${page?.strokes?.length ?? 0}`);
    if (!page) continue;
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      await size(w, h, false);
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(1500);
      await js(`localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-mode-page-${page.id}','drafting'); null`);
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/#/page/${page.id}` }); await sleep(1500);
      await until("document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 60000); await sleep(2000);
      await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam' }); await js(`window.wrizoTheme.set(${JSON.stringify(look)}); null`); await sleep(2500);
      const desk = await js(`(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return null; const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const i = n.data.indexOf('Nobody has '); if (i >= 0) { const at = n.data.indexOf('told', i); if (at < 0) break; const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 4); const b = r.getBoundingClientRect(); const c = document.querySelector('canvas.ink-committed'), cr = c?.getBoundingClientRect(); let ink = null; if (c && c.width) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) if (d[(y * c.width + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x1 >= 0) { const k = cr.width / c.width; ink = [Math.round(cr.left + x0 * k), Math.round(cr.top + y0 * k), Math.round(cr.left + x1 * k), Math.round(cr.top + y1 * k)]; } } return { word: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], ink, column: Math.round(ed.getBoundingClientRect().width) }; } } return null; })()`);
      console.log(`DESK ${look} ${w}x${h} ${JSON.stringify(desk)}`);
      await shot(`${look}-desk-${w}`);
      if (look === 'plateau') ok(`M2 [${look} ${w}] at the computer the ring is round its word`, round(desk), desk);
      if (look === 'machina' && w === 1366) ok(`M2 [${look} ${w}] at the computer the ring is round its word`, round(desk), desk);
    }
    }

    // ---- the computer first (Fable, Dec 27, 12:13 am): a note with words and no drawing, the pen taken, one stroke ----
    theme = 'plateau';
    const flags = "localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1');";
    const row = (id, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: '2026-12-20T10:00:00.000Z', updatedAt: new Date().toISOString(), ...more });
    const deskOpen = async (id, w, h, keep) => {
      await size(w, h, false);
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(1200);
      await js(`${keep ? '' : 'localStorage.clear(); sessionStorage.clear();'} ${flags} localStorage.setItem('wrizo-mode-page-${id}','drafting'); null`);   // (the pen is taken on a Draft: this desk's Free Write offers no ink)
      // her Page is on this machine before she is sent to it (else the desk opens what it has)
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800);
      await until(`(localStorage.getItem('writer-studio-journal-entries') || '').includes('"${id}"')`, 40000);
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/#/page/${id}` }); await sleep(1500);
      await until("document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 60000); await sleep(2500);
      await app.waitFor("typeof window.wrizoTheme === 'object'", { label: 'the theme seam' }); await js("window.wrizoTheme.set('plateau'); null"); await sleep(2500);
    };
    const WORDS = `(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return null; const out = []; const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const re = /\\S+/g; let m; while ((m = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); out.push([m[0], b.left, b.top, b.right, b.bottom].map((v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v)); } } return out; })()`;
    const INK = (sel) => `(() => { const c = document.querySelector('${sel}'), cr = c?.getBoundingClientRect(); if (!c || !c.width) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) if (d[(y * c.width + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (x1 < 0) return null; const k = cr.width / c.width; return [cr.left + x0 * k, cr.top + y0 * k, cr.left + x1 * k, cr.top + y1 * k].map(Math.round); })()`;
    // the stroke is under its word: centred on it, about as wide, along its foot
    const under = (ink, word) => { if (!ink || !word) return false; const [l, t, r, b] = word, h = b - t, w = r - l, cx = (ink[0] + ink[2]) / 2; return Math.abs(cx - (l + r) / 2) <= h * 0.5 && ink[1] >= t + h * 0.5 && ink[3] <= b + h * 0.6 && ink[2] - ink[0] >= w * 0.6 && ink[2] - ink[0] <= w * 1.5; };
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      A.rows.journalEntries.clear();
      put('journalEntries', row('m-bare', { pageType: 'note', text: LINES.join('\n') }));
      put('journalEntries', row('m-plain', { text: 'A plain page of hers.' }));
      await deskOpen('m-plain', w, h, false);
      const plain = await js("parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).fontSize)");
      await deskOpen('m-bare', w, h, false);
      const mine = await js("parseFloat(getComputedStyle(document.querySelector('.forward-only-editor')).fontSize)");
      ok(`M3 [${w}] a note's letters at the computer are 1.4 times her Page's`, Math.abs(mine / plain - 1.4) < 0.03, { mine, plain });
      const inkOn = "!!document.querySelector('.mode-page[data-instrument=\"ink\"]')";
      await js("document.querySelector('#wz-sliver-tab-ink')?.click(); null"); await sleep(900);
      if (!(await js(inkOn))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); await js("document.querySelector('#wz-sliver-tab-ink')?.click(); null"); }
      const took = await until(inkOn, 8000); await sleep(900);
      const before = await js(WORDS);
      const told = before?.find((x) => x[0] === 'told');
      if (told) {
        const [, l, , r, b] = told, at = (i) => [l + 2 + (r - l - 4) * (i / 12), b - 2];
        await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at(0)[0], y: at(0)[1], button: 'left', clickCount: 1, pointerType: 'pen', force: 0.5 });
        for (let i = 1; i <= 12; i += 1) await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at(i)[0], y: at(i)[1], button: 'left', buttons: 1, pointerType: 'pen', force: 0.5 });
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at(12)[0], y: at(12)[1], button: 'left', clickCount: 1, pointerType: 'pen' });
      }
      const stored = await until("((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'm-bare') || {}).strokes || []).length > 0", 8000);
      await sleep(1500);
      const after = await js(WORDS);
      const moved = (before ?? []).filter((x, i) => !after?.[i] || Math.abs(after[i][1] - x[1]) > 0.6 || Math.abs(after[i][2] - x[2]) > 0.6);
      ok(`M4a [${w}] the pen taken, one stroke: no letter moves`, took && stored && !!told && !!before && moved.length === 0, { took, stored, told: !!told, n: before?.length, moved: moved.slice(0, 2), now: after?.slice(0, 2) });
      await sleep(5000);
      await shot(`first-stroke-${w}`);
      await deskOpen('m-bare', w, h, true);
      const word = (await js(WORDS))?.find((x) => x[0] === 'told')?.slice(1);
      const ink = await js(INK('canvas.ink-committed'));
      ok(`M4b [${w}] after a reload the stroke is under its word`, under(ink, word), { ink, word });
    }
    // and on the phone, where she was writing that note
    await size(390, 844, true);
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800); await js('localStorage.clear(); sessionStorage.clear(); null');
    await app.cdp('Page.navigate', { url: `${url}/m/?anew` }); await sleep(4000);
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(1200);   // off the phone's Note first: leaving it forgets a blank one
    await js("localStorage.setItem('wrizo.mobile.note.main', JSON.stringify({ id: 'm-bare', to: { kind: 'unfiled' }, at: Date.now() })); null");
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    await app.cdp('Page.navigate', { url: `${url}/m/?anew` }); await sleep(1000);
    await until("(document.querySelector('[data-note-text]')?.value || '').includes('Nobody')"); await sleep(2500);
    const there = await js(`(() => { const ta = document.querySelector('[data-note-text]'); if (!ta || !ta.value.includes('told')) return null; const s = getComputedStyle(ta), r = ta.getBoundingClientRect(); const m = document.createElement('div'); for (const p of ['font', 'letterSpacing', 'lineHeight', 'padding', 'wordSpacing', 'boxSizing', 'overflowWrap', 'wordBreak']) m.style[p] = s[p]; m.style.position = 'fixed'; m.style.left = r.left + 'px'; m.style.top = r.top + 'px'; m.style.width = r.width + 'px'; m.style.whiteSpace = 'pre-wrap'; m.style.visibility = 'hidden';
      const i = ta.value.indexOf('told'); m.append(document.createTextNode(ta.value.slice(0, i))); const mark = document.createElement('span'); mark.textContent = 'told'; m.append(mark, document.createTextNode(ta.value.slice(i + 4))); document.body.append(m); const b = mark.getBoundingClientRect(); m.remove(); return [b.left, b.top, b.right, b.bottom].map(Math.round); })()`);
    const phoneInk = await js(INK('canvas.mc-note-ink'));
    await shot('first-stroke-phone');
    ok('M5 on the phone the stroke drawn at the computer is under the same word', under(phoneInk, there), { phoneInk, there });
    // ---- the small drawings in the lists keep her inks' own colors ----
    const line = (ink, y) => ({ points: [{ x: 0.2, y }, { x: 0.5, y: y + 0.01 }, { x: 0.8, y }], tip: 'pen', nib: 'broad', ink });
    A.rows.journalEntries.clear();
    put('journalEntries', row('m-inks', { pageType: 'note', strokes: [line('walnut', 0.1), line('sea', 0.3), line('oxblood', 0.5)] }));
    put('journalEntries', row('np-notes', { pageType: 'board', text: 'Notes', origin: 'system', boxes: [{ id: 'np-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' }] }));
    const HUES = (sel) => `(() => { const c = document.querySelector('${sel}'); if (!c || !c.width) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let teal = 0, red = 0, all = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 120) continue; all += 1; const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; if (b > r + 30 && g > r + 25) teal += 1; if (r > g + 40 && r > b + 30) red += 1; } return { teal, red, all }; })()`;
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800); await js('localStorage.clear(); sessionStorage.clear(); null');
    await app.cdp('Page.navigate', { url: `${url}/m/?anew` }); await sleep(3500);
    await js("location.hash = '#/notes'; null"); await until("document.querySelector('.mc-card canvas.mc-drawing')"); await sleep(1500);
    const onPhone = await js(HUES('.mc-card canvas.mc-drawing'));
    await shot('inks-phone-notes');
    ok("M6 in the phone's Notes her drawing keeps its inks", !!onPhone && onPhone.teal > 10 && onPhone.red > 10, onPhone);
    await size(1366, 768, false);
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(1200);
    await js(`localStorage.clear(); sessionStorage.clear(); ${flags} null`);
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
    // her Notes' own page is on this machine before she is sent to it (else the desk opens what it has)
    await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('m-inks') && (localStorage.getItem('writer-studio-journal-entries') || '').includes('np-notes')", 40000);
    await app.cdp('Page.navigate', { url: `${url}/#/page/np-notes` }); await sleep(2000);
    await until("document.querySelector('[data-notes-home]')", 60000); await sleep(800);
    await js("(() => { const b = document.querySelector('[data-notes-reach=\"all\"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); return null; })()");
    await until("document.querySelector('canvas[data-note-drawing]')", 60000); await sleep(2000);
    const atDesk = await js(HUES('canvas[data-note-drawing]'));
    await shot('inks-desk-notes');
    ok("M7 on the computer's Cards her drawing keeps its inks", !!atDesk && atDesk.teal > 10 && atDesk.red > 10, atDesk);
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nNOTE-MEASURE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
