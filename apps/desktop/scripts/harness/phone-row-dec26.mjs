// ONE ROW, FOUR BUTTONS (MOBILE-B; Fable's phone brief, Dec 26, sections 1, 2 and 10): the same row at the foot of every screen, its fourth button a Menu whose list rises out of it. Built so far: New Note,
// Photo, Menu where she is finding her way (New Card on a Board); Record, Themes, Settings and Minimal View are not built, so they are not drawn. Measured on the built phone at /m/ against a stand-in
// account holding each theme in turn, at 360 x 780 and 412 x 892.
// Until the new phone is whole it stands behind the old screens (Fable, Dec 26, 6:51 pm): the check opens it with ?anew.
// Run:  node apps/desktop/scripts/harness/phone-row-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-row');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const WANT = 18;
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
    if (p === '/api/prefs') return send(res, 200, { prefs: { deskTheme: { id: theme, at: new Date().toISOString() } } });
    if (p.startsWith('/api/')) return send(res, 200, { rail: null });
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
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('.mc-head, .mc-bar, textarea')", 30000); await sleep(2000); };
    const goto = async (hash) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(450); };
    const tap = async (sel) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(350); return true; };
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const row = () => js(`(() => { const n = document.querySelector('[data-row4]'); if (!n) return null; const bs = [...n.querySelectorAll('button')]; const boxes = bs.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; });
      const all = bs.map((b) => b.getBoundingClientRect()); const l = Math.min(...all.map((r) => r.left)), rt = Math.max(...all.map((r) => r.right)), bt = Math.max(...all.map((r) => r.bottom));
      return { names: bs.map((b) => b.getAttribute('aria-label')), boxes, centre: Math.round((l + rt) / 2 - innerWidth / 2), foot: Math.round(innerHeight - bt), words: bs.map((b) => { const w = b.querySelector('.mc-wd'); return !!w && w.getBoundingClientRect().width > 0; }), cut: bs.filter((b) => { const w = b.querySelector('.mc-wd'); return w && w.scrollWidth > w.clientWidth + 1; }).length, wide: Math.max(0, document.documentElement.scrollWidth - innerWidth), oldBar: !!document.querySelector('.mc-bar') }; })()`);
    const seen = {}, dress = {};
    for (const look of ['machina', 'plateau', 'flux', 'nomad']) {
      theme = look;
      for (const [w, h] of [[360, 780], [412, 892]]) {
        await size(w, h);
        await openAt('/m/?anew#/desk');
        seen[`${look} ${w}`] = await row();
        await frame(`${look}-${w}-desk`);
        // one shape for all of them: the buttons and their signs' grounds are dressed alike
        dress[`${look} ${w}`] = await js("(() => { const of = (e) => { const s = getComputedStyle(e), a = getComputedStyle(e, '::before'); return [s.backgroundColor, s.borderTopWidth, s.borderTopLeftRadius, s.boxShadow, a.content, a.backgroundColor].join('/'); }; const bs = [...document.querySelectorAll('[data-row4] > button')]; return [new Set(bs.map(of)).size, new Set(bs.map((b) => of(b.querySelector('.mc-fx')))).size]; })()");
        await tap('[data-row4] [data-menu]');
        await frame(`${look}-${w}-menu`);
      }
    }
    const all = Object.values(seen);
    ok('R1 where she is finding her way the row is New Note, Photo, Menu, in every look, and the old bar is gone', all.every((r) => r && r.names.join() === 'New Note,Photo,Menu' && !r.oldBar), seen);
    ok('R2 every button is 48px or more, the row is centred 8 to 30px from the foot, nothing sideways, no word cut', all.every((r) => r && r.boxes.every((b) => b[2] >= 48 && b[3] >= 48) && Math.abs(r.centre) <= 2 && r.foot >= 8 && r.foot <= 30 && r.wide === 0 && r.cut === 0), Object.fromEntries(Object.entries(seen).map(([k, r]) => [k, r && { c: r.centre, f: r.foot, cut: r.cut, b: r.boxes }])));
    ok('R3 the names stand under the signs, except in Nomad, where a long press says them', Object.entries(seen).every(([k, r]) => r && (k.startsWith('nomad') ? r.words.every((x) => !x) : r.words.every(Boolean))) && (await js("[...document.querySelectorAll('[data-row4] button')].every((b) => b.title)")), Object.fromEntries(Object.entries(seen).map(([k, r]) => [k, r?.words])));

    ok('R9 the buttons of the row wear one shape: none stands out with a ground of another', Object.values(dress).every((d) => d && d[0] === 1 && d[1] === 1), dress);
    await openAt('/m/?anew=0#/desk');
    ok('R10 without ?anew the old screens stand, with their own bar', await js("!!document.querySelector('.mc-bar .mc-plus') && !document.querySelector('[data-row4]')"));

    theme = 'plateau'; await size(390, 844); await openAt('/m/?anew#/desk');
    const places = [];
    for (const hash of ['#/desk', '#/notes', '#/library/docs', '#/find/']) { await goto(hash); const r = await row(); places.push(r && JSON.stringify(r.boxes)); }
    ok('R4 the row never moves between her places', places.every((p) => p && p === places[0]), places);
    await goto('#/desk');
    await tap('[data-row4] [data-menu]');
    const open = await js("({ rows: [...document.querySelectorAll('[data-menu-row]')].map((e) => e.dataset.menuRow), fog: !!document.querySelector('[data-fog]'), expanded: document.querySelector('[data-row4] [data-menu]')?.getAttribute('aria-expanded'), inside: [...document.querySelectorAll('[data-menu-row]')].every((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.right <= innerWidth + 0.5 && r.height >= 40; }) })");
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: 24, y: 70, button: 'left', clickCount: 1 });   // her faded page, clear of the list
    await sleep(350);
    const shut = await js("!document.querySelector('[data-menu-row]') && !document.querySelector('[data-fog]')");
    // PARKED - SUPERSEDED (VISUAL-B, Dec 27; the phone brief, 2): the Menu's list ends in Themes, Settings and Minimal View. As it stood:
    //> ok('R5 Menu: New, Open, Notes, Pages, Search rise out of it over her faded words; a press on them shuts it', open.rows.join() === 'new,open,notes,pages,search' && open.fog && open.expanded === 'true' && open.inside && shut, { open, shut });
    ok('R5 Menu: New, Open, Notes, Pages, Search, Themes, Settings and Minimal View rise out of it over her faded words; a press on them shuts it', open.rows.join() === 'new,open,notes,pages,search,themes,settings,minimal' && open.fog && open.expanded === 'true' && open.inside && shut, { open, shut });
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="notes"]');
    const atNotes = await js("({ hash: location.hash, shut: !document.querySelector('[data-menu-row]') })");
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="new"]');
    const news = await js("[...document.querySelectorAll('[data-menu-row]')].map((e) => e.dataset.menuRow).join()");
    await tap('[data-menu-row="note"]'); await sleep(300);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; the phone brief, 3): New > Note opens the Note's own screen, not the old sheet. As it stood:
    //> const note = await js("!!document.querySelector('#mc-note')");
    const note = await js("!!document.querySelector('[data-note-text]')");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, 3:45 am: New holds Note, Page and Board). As it stood:
    //> ok('R6 a row takes her there and shuts the menu; New swaps the list for Note and Page, with New beneath; Note opens one', atNotes.hash.startsWith('#/notes') && atNotes.shut && news === 'note,page,new' && note, { atNotes, news, note });
    ok('R6 a row takes her there and shuts the menu; New swaps the list for Note, Page and Board, with New beneath; Note opens one', atNotes.hash.startsWith('#/notes') && atNotes.shut && news === 'note,page,board,new' && note, { atNotes, news, note });
    await openAt('/m/?anew#/desk');
    await js("window.__picked = 0; const was = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { if (this.type === 'file') { window.__picked += 1; return; } return was.call(this); }; null");
    await tap('[data-row4] [data-row-photo]');
    ok('R7 Photo asks the phone for a picture at once, from her press', (await js('window.__picked')) === 1, await js('window.__picked'));
    // Arbor's open Menu (Fable, Dec 26, 7:13 pm, from Nick's line): a green outline with nothing behind it, as whatever is open on the desk
    const lit = [];
    for (const [scheme, green] of [['dark', 'rgb(168, 188, 98)'], ['light', 'rgb(78, 97, 32)']]) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await openAt('/m/?anew#/desk');
      await tap('[data-row4] [data-menu]');
      const got = await js("(() => { const fx = document.querySelector('[data-row4] [data-menu] .mc-fx'); if (!fx) return null; const d = getComputedStyle(fx, '::before'), ink = getComputedStyle(fx).color; return [d.backgroundColor, d.borderTopWidth, d.borderTopColor, ink].join(' | '); })()");
      await frame(`arbor-open-${scheme}`);
      lit.push({ scheme, got, want: ['rgba(0, 0, 0, 0)', '2px', green, green].join(' | ') });
    }
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    ok('R11 in Arbor the fourth button, while its list is open, is a green outline with nothing behind it, its sign in the same green', lit.every((l) => l.got === l.want), lit);
    // NEVER TWO WAYS ROUND (the brief, 9.1): what the Menu opens says the Menu's word, and keeps none of the old doors
    theme = 'machina';
    await openAt('/m/?anew#/desk');
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="pages"]');
    const pages = await js("document.querySelector('.mc-head h1')?.textContent.trim()");
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="search"]');
    const search = await js("({ title: document.querySelector('.mc-head h1')?.textContent.trim(), typing: document.activeElement === document.querySelector('.mc-find input'), none: /Nothing found/.test(document.querySelector('.mc-body')?.textContent || '') })");
    await app.typeKeys('lantern');
    for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined });
    await sleep(700);
    const found = await js("({ hash: location.hash, value: document.querySelector('.mc-find input')?.value, none: /Nothing found/.test(document.querySelector('.mc-body')?.textContent || '') })");
    ok('R12 Menu > Pages is called Pages, not Library; Menu > Search is one field with her keyboard in it, and finds nothing only once she has asked', pages === 'Pages' && search.title === 'Search' && search.typing && !search.none && found.hash === '#/find/lantern' && found.value === 'lantern' && found.none, { pages, search, found });
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; the brief, 2): Menu > Open stopped leading to the old Desk; it opens over where she is (phone-open-dec26). As it stood:
    //> await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="open"]');
    await openAt('/m/?anew#/desk');
    const opened = await js("({ title: document.querySelector('.mc-head h1')?.textContent.trim(), write: !!document.querySelector('[data-write]'), notes: !!document.querySelector('[data-notes]'), find: !!document.querySelector('[data-find]') })");
    ok('R13 the Desk, where something still leads to it, is called Open and has none of its old doors to Write, Notes and Find (the Menu has them)', opened.title === 'Open' && !opened.write && !opened.notes && !opened.find, opened);
    const fogs = [];
    for (const scheme of ['dark', 'light']) {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      theme = 'nomad'; await openAt('/m/?anew#/desk');
      await tap('[data-row4] [data-menu]');
      fogs.push(await js("(() => { const n = (c) => (c.match(/[\\d.]+/g) || []).slice(0, 3).map(Number); const fog = document.querySelector('[data-fog]'); return fog ? { fog: n(getComputedStyle(fog).backgroundColor), room: n(getComputedStyle(document.body).backgroundColor) } : null; })()"));
    }
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    theme = 'plateau';
    ok('R14 the faded sheet behind the Menu is the room\'s own colour, in Nomad too, day and night', fogs.every((f) => f && f.fog.every((v, i) => Math.abs(v - f.room[i]) <= 6)), fogs);
    // AN EMPTY PLACE (Fable, Dec 26, 10:16 pm): no "Nothing here yet" on the new phone; the blank thing itself and one press
    theme = 'machina';
    const empty = () => js("({ words: /Nothing here|\\byet\\b/.test(document.querySelector('.mc-main')?.textContent || ''), blank: document.querySelector('[data-blank]')?.getAttribute('aria-label') ?? null })");
    await openAt('/m/?anew#/notes');
    const bare = { notes: await empty() };
    await tap('[data-blank]', 700);
    bare.notes.then = await js("location.hash + ':' + (document.querySelector('[data-note-text]')?.value ?? null)");
    await openAt('/m/?anew#/library/docs');
    bare.pages = await empty();
    await tap('[data-blank]', 900);
    bare.pages.then = await js('location.hash');
    await openAt('/m/?anew');
    await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="open"]', 700);
    bare.open = await js("({ words: /Nothing here|\\byet\\b/.test(document.querySelector('[data-open-panel]')?.textContent || ''), blank: document.querySelector('[data-open-panel] [data-blank]')?.getAttribute('aria-label') ?? null })");
    ok('R15 an empty place is the blank thing and one press, with no "Nothing here yet": Notes to a blank Note, Pages to a new Page, Open to a new Note', !bare.notes.words && bare.notes.blank === 'New Note' && bare.notes.then === '#/note:' && !bare.pages.words && bare.pages.blank === 'New Page' && bare.pages.then.startsWith('#/write') && !bare.open.words && bare.open.blank === 'New Note', bare);
    await openAt('/m/?anew=0#/notes');
    ok('R16 without ?anew the old screens say what they said', await js("/Nothing here yet/.test(document.querySelector('.mc-main')?.textContent || '') && !document.querySelector('[data-blank]')"));
    // THE PHONE'S OWN BACK (Fable, Dec 26, 10:49 pm): what lies over her page closes first and her page stays
    const at = () => js("({ hash: location.hash, over: !!document.querySelector('[data-menu-row], [data-open-panel], [data-fog], .mc-note-places') })");
    const back = async () => { await js('(() => { history.back(); return null; })()'); await sleep(700); };
    // (each in its own try: where Back walks out of the app, as it did before the mend, the check says so and goes on to its verdict)
    try {
      await openAt('/m/?anew#/notes');
      for (let i = 0; i < 6; i += 1) { await goto('#/desk'); await goto('#/notes'); }   // steps enough inside the app, so that a Back that walks too far fails here and does not leave it
      await goto('#/library/docs');
      const walk = [];
      await tap('[data-row4] [data-menu]'); await back(); walk.push(await at());
      await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="open"]'); await back(); walk.push(await at());
      await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="new"]'); await back(); walk.push(await at());
      await tap('[data-row4] [data-menu]'); await tap('[data-row4] [data-menu]');   // shut by a press: it leaves no step behind
      await back(); walk.push(await at());
      await goto('#/library/docs');
      await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="notes"]', 700); walk.push(await at()); await back(); walk.push(await at());
      ok('R17 the phone\'s Back closes the Menu, Open and New and leaves her page, every time; shut or used, the Menu leaves no dead step behind', walk.slice(0, 3).every((w) => w.hash.startsWith('#/library') && !w.over) && walk[3].hash.startsWith('#/notes') && walk[4].hash.startsWith('#/notes') && walk[5].hash.startsWith('#/library') && !walk[5].over, walk);
    } catch (e) { ok('R17 the phone\'s Back closes the Menu, Open and New and leaves her page', false, e.message); }
    try {
      await openAt('/m/?anew');
      await goto('#/notes'); await goto('#/note');   // (a step inside the app behind the Note)
      await tap('[data-note-kept]'); const chooser = await at(); await back(); const after = await at();
      ok('R18 Back closes "Kept in" too, and the Note stays', chooser.over && !after.over && after.hash === '#/note', { chooser, after });
    } catch (e) { ok('R18 Back closes "Kept in" too, and the Note stays', false, e.message); }
    await openAt('/m/?anew#/desk');
    await goto('#/write');
    ok('R8 on a page she is writing there is no row', !(await js("!!document.querySelector('[data-row4]')")));
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-ROW VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
