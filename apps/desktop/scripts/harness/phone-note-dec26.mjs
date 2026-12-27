// THE NOTE, WHERE THE APP OPENS (MOBILE-B; Fable's phone brief, Dec 26, section 3; Nick said yes at 6:50 pm): blank, the cursor on the first line; no Send, no title, no box; kept as she types and sent when
// she leaves it; back within ten minutes, the same Note; "Kept in Notes" says where it goes; a small plus starts a fresh one once this one has something. Behind the old screens until the phone is whole
// (?anew). On the built phone at /m/ (390 x 844) against a stand-in account that keeps what it is sent. Record is not built. Draw, on a blank Note, opens today's pad (ink on the Note's own sheet is not built), so
// the row is Draw, Photo and Menu there and Photo and Menu once it has words. Left standing ten minutes it comes back blank, and the home-screen's New Note and Photo open this Note, never the old sheet.
// Run:  node apps/desktop/scripts/harness/phone-note-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-note');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const WANT = 11;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const then = new Date(Date.now() - 3600e3).toISOString();
put('journalEntries', { id: 'b-harbor', pageType: 'board', text: 'Harbor', projectId: null, boxes: [], source: 'page', origin: 'loose', createdAt: then, updatedAt: then });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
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
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
    if (p.startsWith('/api/file/') && req.method === 'PUT') return send(res, 201, { id: p.slice('/api/file/'.length) });
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: null });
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
// every live Page or Card of hers on the account whose words hold a mark, and where it is
const found = (mark) => [...A.rows.journalEntries.values()].flatMap(({ row }) => row.deletedAt ? [] : row.pageType === 'board'
  ? (row.boxes ?? []).filter((b) => !b.deletedAt && (b.text || '').includes(mark)).map((b) => ({ id: b.id, text: b.text, on: row.id, file: b.file ?? null }))
  : (row.text || '').includes(mark) ? [{ id: row.id, text: row.text, on: null }] : []);
const seenOn = async (mark, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { if (found(mark).length) break; await sleep(250); } await sleep(700); return found(mark); };

try {
  mkdirSync(FRAMES, { recursive: true });
  const picture = path.join(os.tmpdir(), 'phone-note-dec26.png');
  writeFileSync(picture, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpUhwAAAABJRU5ErkJggg==', 'base64'));
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head, .mc-bar')", 30000); await sleep(2000); };
    const tap = async (sel, wait = 450) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const type = async (text) => { await js("(() => { const e = document.querySelector('[data-note-text]'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); return null; })()"); await app.typeKeys(text); };
    const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes.map((n) => ({ id: n.id, text: n.text })))");
    const words = () => js("document.querySelector('[data-note-text]')?.value ?? null");
    const toNotes = async () => { await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="notes"]', 800); };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    await openAt('/m/?anew');
    await frame('blank');
    const blank = await js("({ hash: location.hash, value: document.querySelector('[data-note-text]')?.value, focused: document.activeElement === document.querySelector('[data-note-text]'), title: !!document.querySelector('#mc-title'), send: !!document.querySelector('[data-send]'), row: [...document.querySelectorAll('[data-row4] button')].map((b) => b.getAttribute('aria-label')).join(), size: getComputedStyle(document.querySelector('[data-note-text]') ?? document.body).fontSize, plus: !!document.querySelector('[data-note-plus]'), kept: document.querySelector('[data-note-kept]')?.textContent.trim() })");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, Dec 26, 11:54 pm: one measure, her letters follow the width: 17 em between margins, about 20 px at 390). As it stood:
    //> ok('N1 the app opens on a blank Note: the cursor on the first line, her letters, "Kept in Notes", no title, no Send, no plus yet; the row is Draw, Photo and Menu', blank.hash === '#/note' && blank.value === '' && blank.focused && !blank.title && !blank.send && !blank.plus && blank.row === 'Draw,Photo,Menu' && blank.size === '19px' && blank.kept === 'Kept in Notes', blank);
    ok('N1 the app opens on a blank Note: the cursor on the first line, her letters, "Kept in Notes", no title, no Send, no plus yet; the row is Draw, Photo and Menu', blank.hash === '#/note' && blank.value === '' && blank.focused && !blank.title && !blank.send && !blank.plus && blank.row === 'Draw,Photo,Menu' && Math.abs(parseFloat(blank.size) - 390 * (1 - 48 / 390) / 17) < 0.3 && blank.kept === 'Kept in Notes', blank);

    await type('The ferryman counts heads twice.'); await sleep(900);
    const q = await queued(), up0 = found('counts heads twice').length;
    await frame('typed');
    await toNotes();
    const one = await seenOn('counts heads twice');
    ok('N2 kept within a second with nothing to press; leaving the Note sends it, once, under the id it had', q.length === 1 && up0 === 0 && one.length === 1 && one[0].id === q[0].id, { q, up0, one });

    await openAt('/m/?anew');
    const back = await words();
    await type(' Nobody has told him.'); await sleep(900); await toNotes();
    await sleep(1500);
    const same = await seenOn('Nobody has told him');
    ok('N3 back within ten minutes: the same Note, and more words change the same one', back === 'The ferryman counts heads twice.' && same.length === 1 && same[0].id === one[0]?.id && found('counts heads twice').length === 1, { back, same });

    await openAt('/m/?anew');
    const plus = await js("!!document.querySelector('[data-note-plus]')");
    await tap('[data-note-plus]', 700);
    const fresh = await words();
    ok('N4 the plus, there once the Note has something, starts a blank one; the other stays kept', plus && fresh === '', { plus, fresh });

    await type('Eleven aboard, he says.'); await sleep(700); await toNotes(); await seenOn('Eleven aboard');
    // eleven minutes on: the clock the app reads is put ahead for the next opening (nothing of hers is written by the check)
    const clock = await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'const was = Date.now.bind(Date); Date.now = () => was() + 11 * 60 * 1000;' });
    await openAt('/m/?anew');
    const late = await words();
    await app.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: clock.identifier });
    ok('N5 after ten minutes it opens blank, the old one in Notes', late === '', { late });

    await type('Low water at four.'); await sleep(500);
    await tap('[data-note-kept]', 500);
    const places = await js("[...document.querySelectorAll('[data-note-place]')].map((e) => e.textContent.trim())");
    await frame('places');
    await tap('[data-note-place="b-harbor"]', 500);
    const label = await js("document.querySelector('[data-note-kept]')?.textContent.trim()");
    await toNotes();
    const onBoard = await seenOn('Low water at four');
    ok('N6 "Kept in Notes", pressed, says where else it can go; the Board she picks holds it', places.includes('Notes') && places.includes('Harbor') && label === 'Kept in Harbor' && onBoard.length === 1 && onBoard[0].on === 'b-harbor', { places, label, onBoard });

    await openAt('/m/?anew');
    await tap('[data-note-plus]', 700);
    const node = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[data-row-input]')" });
    if (node.result?.objectId) await app.cdp('DOM.setFileInputFiles', { files: [picture], objectId: node.result.objectId });
    await until("document.querySelector('[data-note-photo]')", 15000); await sleep(1500);
    const shot = await js("({ shown: !!document.querySelector('[data-note-photo]'), kept: document.querySelector('[data-note-kept]')?.textContent.trim() })");
    const off = await js("(() => { const b = document.querySelector('[data-photo-remove]'), p = document.querySelector('[data-note-photo]'); if (!b || !p) return null; const r = b.getBoundingClientRect(); return { words: b.textContent.trim(), name: b.getAttribute('aria-label'), tip: b.getAttribute('title'), sign: !!b.querySelector('svg'), w: Math.round(r.width), h: Math.round(r.height) }; })()");
    ok('N11 the picture is taken off by a sign with its name, not a worded button', off && off.words === '' && off.name === 'Remove Photo' && off.tip === 'Remove Photo' && off.sign && off.w >= 48 && off.h >= 48, off);
    await type('This is how Hesper writes.'); await sleep(900);
    await frame('photo');
    await toNotes();
    const withShot = await seenOn('how Hesper writes');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 9:52 pm: a note with a picture is a Page of type 'note', and says "Kept in Notes"). As it stood:
    //> ok('N7 Photo puts her picture on the Note she is on; it says where a picture goes, and one Card holds both', shot.shown && shot.kept === 'Kept in Mobile' && withShot.length === 1 && !!withShot[0].file, { shot, withShot });
    ok('N7 Photo puts her picture on the Note she is on; it says "Kept in Notes", and one Page holds her words and the picture', shot.shown && shot.kept === 'Kept in Notes' && withShot.length === 1 && /!\[\]\(file:[^)]+\)\{w=\d+ h=\d+\}/.test(withShot[0].text), { shot, withShot });
    await openAt('/m/?anew');
    await tap('[data-note-plus]', 700);
    const names = () => js("[...document.querySelectorAll('[data-row4] button')].map((b) => b.getAttribute('aria-label')).join()");
    await tap('[data-row4] [data-row-draw]', 900);
    const pad = await js("({ hash: location.hash, canvas: !!document.querySelector('canvas') })");
    await tap('[data-draw-stop]', 500);   // Draw off again: her words are hers to type
    await type('No room for a drawing.'); await sleep(300);
    const withWords = await names();
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; ink on the Note's own sheet, Fable 9:52 pm: Draw lights a drawing row there; phone-ink-dec26 has its checks). As it stood:
    //> ok('N8 Draw stands on a blank Note and opens the pad; with words on the Note it is not drawn', pad.hash === '#/sketch' && pad.canvas && withWords === 'Photo,Menu', { pad, withWords });
    ok('N8 Draw stands on the Note, blank or with words, and draws on that same sheet', withWords === 'Draw,Photo,Menu' && pad.hash === '#/note', { pad, withWords });

    // left standing: the app put away and brought back, at once and then eleven minutes on (the check says what the page is, and what time it is; it writes nothing of hers)
    const away = async (minutes) => {
      await js("(() => { if (!window.__vis) { window.__vis = 'visible'; Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__vis }); } window.__vis = 'hidden'; document.dispatchEvent(new Event('visibilitychange')); return null; })()");
      await sleep(400);
      if (minutes) await js(`(() => { const was = Date.now.bind(Date); Date.now = () => was() + ${minutes} * 60 * 1000; return null; })()`);
      await js("(() => { window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange')); return null; })()");
      await sleep(900);
    };
    await away(0);
    const soon = await words();
    await away(11);
    const later = await words();
    const sentOnce = await seenOn('No room for a drawing');
    ok('N9 left standing: back at once the Note is as she left it; after ten minutes it is blank, and the old one is hers', soon === 'No room for a drawing.' && later === '' && sentOnce.length === 1, { soon, later, sentOnce });

    await openAt('/m/?anew');
    await tap('[data-note-plus]', 700);
    await type('Held for the icon.'); await sleep(700);
    await openAt('/m/?anew#/new');
    const icon = await js("({ hash: location.hash, value: document.querySelector('[data-note-text]')?.value ?? null, sheet: !!document.querySelector('.mc-sheet') })");
    await openAt('/m/?anew#/new/photo');
    const cam = await js("({ hash: location.hash, value: document.querySelector('[data-note-text]')?.value ?? null, sheet: !!document.querySelector('.mc-sheet'), onPhoto: document.activeElement === document.querySelector('[data-row-photo]') })");
    ok('N10 the icon\'s New Note opens a blank Note and Photo opens one with the camera\'s button held, neither over the old sheet', icon.hash === '#/note' && icon.value === '' && !icon.sheet && cam.hash === '#/note' && cam.value === '' && !cam.sheet && cam.onPhoto && found('Held for the icon').length === 1, { icon, cam });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-NOTE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
