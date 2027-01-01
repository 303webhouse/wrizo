// nomad-walk-dec23.mjs - WHAT A WALK THROUGH L111 FOUND IN NOMAD (Fable, Dec 23, 10:36 pm: "mend what is yours"). A Map with a coast and three places with a Size, a Page of 350 words; by night and by day:
//   K1  the Map's heading in the World room: its name, a tag she pressed, 2D, 3D and Look, the zoom and the split stand in that order and none lies on another, at 2560, at 1366, in a narrow window and beside her Page
//   K2  a place with a sign carries the sign alone, on the Board and in the room; chosen, a ring stands round the sign; a Card with no sign keeps its point
//   K3  the last Page's stars (by day, its marks) go when she opens her World by its door, and are there again on her Page
//   K4  the left menu opened by its handle, and the right one by its own: their tabs have no boxes and one height, a chosen word stands in a capsule
//   K5  "Keep" in the terrain tray and "This Page" in Where Did I Say That? are read at 4.5 to 1
// Verdict: `NOMAD-WALK-DEC23 VERIFY: PASS|FAIL`. Run on Actions (harness.yml).
import { menuAt } from '../menu-at.mjs';
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.16, h: 0.07, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, SIZE = [{ id: 'size', name: 'Size', type: 'text' }];
const at = (id, name, size, x, y) => card(id, `${name}\nPort town. #varn`, x, y, { cardKind: 'place', fields: { size } }), SIGNS = ['varn', 'ford', 'light'];
const MAP = [META, def('place', 'Place', SIZE), at('varn', 'Varn', 'city', 0.42, 0.2), at('ford', 'Orrin’s Ford', 'village', 0.2, 0.34), at('light', 'Tern Light', 'ruin', 0.64, 0.3), card('reef', 'A reef, they say', 0.7, 0.5)];
const CAST = [def('person', 'Person'), card('maren', 'Maren Oake\nHarbourmaster. #varn', 0.05, 0.05, { cardKind: 'person' }), card('jory', 'Jory Oake\nMaren’s brother. #varn', 0.05, 0.2, { cardKind: 'person' })];
const TEXT = 'Maren Oake counted the hulls again, and the Varn tide went out.\n\n'.repeat(3) + 'The harbour book has a page for each of them. '.repeat(33);

// read in the page: a colour's four parts, and one colour's strength on the first solid ground behind it
const TOOLS = `window.wk = { all: (q, d = document) => [...d.querySelectorAll(q)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }),
  box: (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }; },
  rgba: (c) => { const k = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const d = k.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; },
  read: (e) => { if (!e) return null; const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }; let g = null; for (let p = e; p && !g; p = p.parentElement) { const c = wk.rgba(getComputedStyle(p).backgroundColor); if (c[3] > .98) g = c; } if (!g) return null; const [a, b] = [lum(wk.rgba(getComputedStyle(e).color)), lum(g)].sort((x, y) => y - x); return Math.round((a + .05) / (b + .05) * 100) / 100; },
  head: (root) => { const h = root && root.querySelector('.wz-world-mapcell .wz-world-head, [data-world-panel="map"] .wz-world-head'), cell = h && h.closest('.wz-world-panel'); if (!h) return null; const parts = [...[...h.querySelectorAll('h2, .wz-world-pick, .wz-world-other, .wz-world-tagoff, .wz-map-looks, [data-world-split]')], ...cell.querySelectorAll('.wz-split-board-zoom, .wz-split-board-bar .wz-map-looks')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ is: e.matches('h2') ? 'name' : e.matches('.wz-map-looks') ? 'looks' : e.matches('.wz-split-board-zoom') ? 'zoom' : e.matches('.wz-world-tagoff') ? 'tag' : e.matches('[data-world-split]') ? 'split' : 'other', ...wk.box(e) })).sort((a, b) => a.l - b.l);
    const on = []; parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1) on.push(a.is + ' on ' + b.is); })); const f = wk.box(h); return { tier: h.closest('.wz-world').getAttribute('data-tier'), w: f.r - f.l, order: parts.map((p) => p.is).join(' '), on, out: parts.filter((p) => p.l < f.l - 2 || p.r > f.r + 2).map((p) => p.is), at: parts.map((p) => [p.is, p.l - f.l, p.r - f.l]) }; },
  mark: (id) => { const e = document.querySelector('.board-canvas :is([data-box-id="' + id + '"], [data-split-box="' + id + '"])'); if (!e) return null; const s = getComputedStyle(e, '::before'), sign = e.querySelector('.wz-place-sign'), ring = s.content !== 'none' && parseFloat(s.borderTopWidth) > 0 && wk.rgba(s.borderTopColor)[3] > .2, dot = s.content !== 'none' && (s.backgroundImage !== 'none' || wk.rgba(s.backgroundColor)[3] > .05 || /svg/.test(s.maskImage || s.webkitMaskImage || ''));
    let round = null; if (sign && s.content !== 'none') { const r = e.getBoundingClientRect(), k = r.width / e.offsetWidth, w = parseFloat(s.width), h = parseFloat(s.height), tr = (s.translate || 'none') === 'none' ? [0, 0] : s.translate.split(' ').map((v, i) => (v.endsWith('%') ? parseFloat(v) / 100 * [w, h][i] : parseFloat(v))); const cx = r.left + (parseFloat(s.left) + (tr[0] || 0) + w / 2) * k, cy = r.top + (parseFloat(s.top) + (tr[1] ?? tr[0] ?? 0) + h / 2) * k, g = sign.getBoundingClientRect(); round = { off: Math.round(Math.hypot(cx - (g.left + g.width / 2), cy - (g.top + g.height / 2)) * 10) / 10, wide: Math.round(w * k), sign: Math.round(g.width) }; }
    return { sign: !!sign, ring, dot, round }; } }; true`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const go = async (id, sel, room) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await up(); await soft(`!!document.querySelector(${J(sel)})`); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(900); await ev(TOOLS); };
  const world = async () => { await ev("document.querySelector('.nomad-here')?.click(); null"); await sleep(700); await ev("document.querySelector('[data-world-door]')?.click(); null"); await soft("!!document.querySelector('.wz-world')"); await sleep(1300); };
  const looked = () => soft("!!document.querySelector('.wz-world-head .wz-map-looks, .wz-split-board-bar .wz-map-looks')", 30000);
  const sky = () => ev("({ svg: !!document.querySelector('svg.nomad-sky'), n: document.querySelectorAll('svg.nomad-sky :is(.nomad-star, .nomad-dent)').length })");
  const TABS = (attrs, panel) => "((A, P) => { const f = A.some((a) => document.documentElement.hasAttribute(a)); return { floats: f, tabs: wk.all('' + P + ' .wz-drawer-tabs > .wz-drawer-tab').map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { id: e.id.replace(/^wz-(sliver|tutor)-tab-/, ''), h: Math.round(r.height), on: e.getAttribute('aria-selected') === 'true', line: parseFloat(s.borderTopWidth) > 0 ? wk.rgba(s.borderTopColor)[3] : 0, round: parseFloat(s.borderTopLeftRadius) >= r.height / 2 || s.borderTopLeftRadius === '50%', read: wk.read(e) }; }) }; })(" + attrs + ", '" + panel + "')";
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await up();
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id); const make = (id, text, boxes) => window.wrizoCreateJournalPage({ id, text, ...(boxes ? { pageType: 'board', boxes } : {}), createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    make('nk-page', ${J(TEXT)}); make('nk-cast', 'People', ${J(CAST)}); make('nk-map', 'Map', ${J(MAP)}); make('nk-bare', 'New Land', ${J([META])}); window.wrizoPatchEntry('nk-page', { pageSettings: { menuType: 'paper' } }); localStorage.setItem('wrizo-mode-page-nk-page', 'drafting'); window.wrizoFlushNow(); return true; })()`); await sleep(400);
  await go('nk-map', '.board-canvas', 'dark'); await soft("typeof window.wrizoKeepLand === 'function'"); await ev("window.wrizoKeepLand('coast', 5)"); await sleep(1500); await ev('window.wrizoFlushNow(); null');

  const S = [];
  for (const [w, h] of [[1366, 768], [2560, 1250]]) for (const room of ['dark', 'light']) {
    await app.emulateDpr(1, w, h); const o = { tag: `${w} ${room}` }; S.push(o);
    await go('nk-map', '.board-canvas [data-box-id="varn"]', room); await soft("!!document.querySelector('.wz-place-sign')", 30000); await app.mouseMove(w / 2, 4); await sleep(500);
    o.board = await ev(`(${J([...SIGNS, 'reef'])}).map(wk.mark)`);
    await go('nk-page', '.forward-only-editor', room); await soft("document.querySelectorAll('svg.nomad-sky :is(.nomad-star, .nomad-dent)').length > 0", 9000); o.sky = await sky();
    await world(); o.skyWorld = await sky(); await looked(); await app.mouseMove(w / 2, 4); await sleep(900);
    o.plain = await ev("wk.head(document.querySelector('.wz-world'))"); o.room = await ev(`(${J([...SIGNS, 'reef'])}).map(wk.mark)`);
    o.pressed = await press('[data-world-tag="varn"]'); await app.mouseMove(w / 2, 4); await sleep(300); o.tagged = await ev("wk.head(document.querySelector('.wz-world'))"); await press('[data-world-tag-off]');
    await press('[data-split-box="varn"]', 1200); await app.mouseMove(w / 2, 4); await sleep(400); o.chosen = await ev("wk.mark('varn')");
    await ev("document.querySelector('.wz-world-pages')?.click(); null"); await sleep(1500);
    // her Page again: the sky has its stars, then the World beside it
    await go('nk-page', '.forward-only-editor', room); await soft("document.querySelectorAll('svg.nomad-sky :is(.nomad-star, .nomad-dent)').length > 0", 9000); o.skyBack = await sky();
    await press('.wz-sliver-grip', 1100) || await ev("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(500); await ev("document.querySelector('#wz-sliver-tab-figures')?.click(); null"); await sleep(700); await app.mouseMove(w / 2, 4); await sleep(300);
    o.tabs = await ev(TABS("['data-nomad-front-at', 'data-nomad-laid-out']", '.wz-sliver-panel'));
    await go('nk-page', '.forward-only-editor', room); await ev("document.activeElement?.blur?.(); null"); await ev("(() => { const g = document.querySelector('.wz-tutor-grip'); if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true') g?.click(); return null; })()"); await sleep(1300);
    await menuAt(app, 'right', 'tutor'); /* was: await ev("document.getElementById('wz-tutor-tab-tutor')?.click(); null"); await sleep(900); */ o.right = await ev(TABS("['data-nomad-back-at']", '.wz-tutor-panel')); /* NOMAD, Dec 26, the known reds: Where Did I Say That? stands in Feedback's Checks, which is shut at first */ if (!(await ev("!!document.querySelector('[data-said-door]')"))) await press('[data-fb-foot=checks] .wz-fb-foot-head', 900); await press('[data-said-door]', 1400); await press('[data-said-row]', 1500); o.here = await ev("wk.read(document.querySelector('[data-said-thispage]'))");
    await go('nk-bare', '.board-canvas', room); for (let i = 0; i < 3 && !(await ev("!!document.querySelector('[data-terrain-keep]')")); i++) { await soft("!!document.querySelector('[data-beginning=terrain]')", 9000); await press('[data-beginning=terrain]', 1200); await soft("!!document.querySelector('[data-terrain-keep]')", 9000); }   // on a busy machine the offer comes late (Fable's run, Dec 24, 1:06 am)
    o.keep = await ev("wk.read(document.querySelector('[data-terrain-keep]'))");
  }
  // the window made narrow with the room open (a window that narrow has no World door): one place at a time, the three names in one line with all the rest
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> await app.emulateDpr(1, 1366, 768); await go('nk-page', '.forward-only-editor', 'dark'); await world(); await looked(); await app.emulateDpr(1, 1000, 768); await soft("document.querySelector('.wz-world')?.getAttribute('data-tier') === 'narrow'", 6000); await sleep(900); const narrow = await ev("wk.head(document.querySelector('.wz-world'))");
  await app.emulateDpr(1, 1366, 768); await go('nk-page', '.forward-only-editor', 'dark'); await world(); await looked(); await app.emulateDpr(1, 600, 768); await soft("document.querySelector('.wz-world')?.getAttribute('data-tier') === 'narrow'", 6000); await sleep(900); const narrow = await ev("wk.head(document.querySelector('.wz-world'))");
  // and beside her Page, by the way her World check opens it
  await app.emulateDpr(1, 1366, 768); await go('nk-page', '.forward-only-editor', 'dark'); await world(); await press('[data-world-split="all"]', 2600); await looked(); await sleep(900); const beside = await ev("(() => { const w = document.querySelector('.wz-split-world'); return w ? wk.head(w) : null; })()");

  const all = (f) => S.length === 4 && S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 70)]; } }));
  // SUCCESSOR (FIX, Jan 1: L137's room hides the Map's name wherever the Map stands beside a list). The old line:
  //> const clean = (h, tag) => h && h.on.length === 0 && h.out.length === 0 && /name/.test(h.order) && /looks.*zoom.*split/.test(h.order) && (!tag || /tag looks/.test(h.order));
  const clean = (h, tag) => h && h.on.length === 0 && h.out.length === 0 && (h.tier !== 'narrow' || /name/.test(h.order)) && /looks.*zoom.*split/.test(h.order) && (!tag || /tag looks/.test(h.order));
  ok('K1 the heading in its order, nothing on anything', all((s) => s.pressed && clean(s.plain) && clean(s.tagged, true)) && narrow?.tier === 'narrow' && clean(narrow) && beside && beside.on.length === 0 && beside.out.length === 0 && /name.*looks/.test(beside.order) && /zoom/.test(beside.order), J({ wide: S.map((s) => [s.tag, s.plain?.on, s.tagged?.order, s.tagged?.on, s.tagged?.out]), narrow, beside }));
  const alone = (l) => l.slice(0, 3).every((m) => m && m.sign && !m.dot && !m.ring) && l[3] && !l[3].sign && l[3].dot;
  ok('K2 a sign stands alone, a ring round it when chosen, a Card with none keeps its point', all((s) => alone(s.board) && alone(s.room) && s.chosen.ring && s.chosen.round.off <= 1.5 && s.chosen.round.wide > s.chosen.round.sign), say((s) => [s.board.map((m) => m && [m.sign, m.dot, m.ring]), s.room.map((m) => m && [m.sign, m.dot, m.ring]), s.chosen]));
  ok("K3 the last Page's stars do not come into her World", all((s) => s.sky.n > 0 && s.skyWorld.n === 0 && s.skyBack.n > 0), say((s) => [s.sky, s.skyWorld, s.skyBack]));
  ok('K4 the left menu by its handle: no boxes, one height, a capsule', all((s) => { const t = s.tabs.tabs; return !s.tabs.floats && t.length >= 2 && new Set(t.map((x) => x.h)).size === 1 && t.every((x) => (x.on && /figures|names/.test(x.id) ? x.line > .5 && x.round && x.read >= 4.5 : x.line < .05)) && t.some((x) => x.on && x.id === 'figures') && !s.right.floats && s.right.tabs.length >= 2 && new Set(s.right.tabs.map((x) => x.h)).size === 1 && s.right.tabs.every((x) => x.line < .05); }), say((s) => [s.tabs, s.right]));
  ok('K5 Keep and This Page are read', all((s) => s.keep >= 4.5 && s.here >= 4.5), say((s) => [s.keep, s.here]));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 5 ? 0 : 1);
console.log(failed ? `NOMAD-WALK-DEC23 VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-WALK-DEC23 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
