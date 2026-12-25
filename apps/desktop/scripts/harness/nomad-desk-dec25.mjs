// NOMAD'S DOORS AND MENUS ON THE NEW LAND (Fable's patch and order of Dec 25, 6:50 am; Nick, 5:59 am: "Yes on Nomad"; styles/nomad-desk.css, nomad/newLand.ts oldNomad). Behind the switch (?land=1). 2560, 1920 and 1366.
//   D1  the rail and the modes stand where Machina has them, the rail always out; no sign in a corner
//   D2  no star opens anything: nothing in the margins takes a press; the two icons at the Page do
//   D3  the seven menus (Text, Ink, Sections; Plan, Notes, Feedback; the one list) open at their own door, each a pane with a head of 22 and a × in it
//   D4  a menu is no taller than what it holds, and never over the window's foot; when it holds more than there is room for, its body scrolls inside it and its head stays
//   D5  above 1600 no side menu moves the Page
//   D6  every word on a pane reads at 4.5 to 1 or better over the brightest and the darkest of the land behind it, at twelve hours
//   D7  no word in the rail, the modes or a menu is under 13 px (two letters in a Project's mark aside)
//   D8  a script stands on the land too: no paper, two corners a page, land between
//   D9  Customize Nomad holds one switch
//   D10 the switch off: Nomad's old doors, all of them, and none of this
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const near = (a, b, d = 2) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= d;
const TEXT = Array.from({ length: 9 }, (_, i) => `${i + 1}. Nobody argued with Mar, the Counter about a hull. Jory Oake had learned that at nine, and again at nineteen, and he did not say anything now about the twelfth.`).join('\n\n');
const SCENE = (u) => ({ id: 's' + u, heading: { id: 's' + u, t: 'scene', text: `INT. ROOM ${u} - NIGHT` }, body: Array.from({ length: 6 }, (_, i) => ({ id: `s${u}-${i}`, t: 'action', text: 'Water to the third stair. MAREN OAKE counts what floats, and nobody argues with her about a hull.' })) });
const CLOCK = `(() => { const at = Number(localStorage.getItem('zz-minute') ?? NaN); if (!Number.isFinite(at)) return; const R = Date, n = new R(), off = new R(n.getFullYear(), n.getMonth(), n.getDate(), Math.floor(at / 60), at % 60).getTime() - n.getTime(); window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })()`;
const LIB = `(() => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), num = (c) => { cv.clearRect(0, 0, 1, 1); cv.globalCompositeOperation = 'copy'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, L = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]), con = (a, b) => (Math.max(L(a), L(b)) + 0.05) / (Math.min(L(a), L(b)) + 0.05), over = (p, g) => [0, 1, 2].map((i) => p[i] * p[3] + g[i] * (1 - p[3])).concat(1);
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== 'hidden' ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null; };
  // the land behind a box: its darkest and its brightest, one pixel in two hundred aside
  const behind = (b) => { const c = document.querySelector('.nomad-land-back'); if (!c || !c.width) return [[20, 8, 9, 1]]; const k = c.width / innerWidth, x = Math.max(0, Math.round(b.l * k)), y = Math.max(0, Math.round(b.t * k)), w = Math.min(c.width - x, Math.round(b.w * k)), h = Math.min(c.height - y, Math.round(b.h * k)); if (w < 1 || h < 1) return [[20, 8, 9, 1]];
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(x, y, w, h).data, all = []; for (let i = 0; i < d.length; i += 4 * 37) all.push([d[i], d[i + 1], d[i + 2], 1]); all.sort((p, q) => L(p) - L(q)); return [all[Math.floor(all.length / 200)], all[Math.floor(all.length * 199 / 200)]]; };
  const seen = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.1) return false; } return true; };
  // every word in a pane: its ink on what it stands on, down to the pane, and the pane on the land
  const words = (pane) => { const pb = box(pane), land = behind(pb), low = [], small = []; let n = 0; const w = document.createTreeWalker(pane, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode, e = t.parentElement, s = t.textContent.trim(); if (!s || !/[A-Za-z]{2}/.test(s) || !e || !seen(e) || e.closest('.wz-sr-only, [disabled], [aria-disabled=true], [data-disabled=true]')) continue; const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(); if (q.width < 3 || q.bottom < pb.t || q.top > pb.b) continue; n += 1;
      const cs = getComputedStyle(e), stack = []; let a = 1; for (let x = e; x; x = x.parentElement) { const st = getComputedStyle(x); a *= Number(st.opacity); const g = num(st.backgroundColor); if (g[3] > 0) stack.push(g); if (x === pane) break; }
      const worst = Math.min(...land.map((g) => { const ground = stack.reduceRight((u, p) => over(p, u), g), ink = num(cs.color); return con(over([ink[0], ink[1], ink[2], ink[3] * a], ground), ground); })); if (worst < 4.5) low.push([s.slice(0, 24), Math.round(worst * 100) / 100]); if (parseFloat(cs.fontSize) < 12.99 && (s === 'AI' || !/^[A-Z]{1,3}$/.test(s))) small.push([s.slice(0, 24), cs.fontSize]); }
    return { n, low, small }; };
  window.__nd = { box, words, seen }; return true; })()`;
const TABS = [['sliver', 'text'], ['sliver', 'ink'], ['sliver', 'parts'], ['tutor', 'plan'], ['tutor', 'links'], ['tutor', 'tutor']];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
    const start = async (W, H, theme = 'nomad') => { await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'nd', text: ${J(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoCreateJournalPage({ id: 'ns', text: 'INT. ROOM 0 - NIGHT', pageType: 'script', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoPatchEntry('ns', { script: ${J({ v: 1, scenes: Array.from({ length: 6 }, (_, u) => SCENE(u)) })} }); W.wrizoFlushNow(); return true; })()`); };
    const go = async (id, { land = true, room = 'dark', minute = 1260 } = {}) => { await ev(`localStorage.setItem('zz-minute', '${minute}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1${land ? '&land=1' : ''}#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor, .script-sheet')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(2200); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`);
      if (await ev("!!document.querySelector('.nomad-land-back')")) await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(1100); await ev(LIB); };
    const DOORS = "(() => { const b = window.__nd.box, q = (s) => document.querySelector(s); return { rail: b(q('.wz-reorg-rail')), railItems: [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item')].filter((e) => b(e) && window.__nd.seen(e)).length, modes: [...document.querySelectorAll('.desk-mode-tab[data-mode-key]')].map((e) => b(e)).filter(Boolean), sign: document.querySelectorAll('.nomad-here').length, stars: [...document.querySelectorAll('.nomad-door')].filter((e) => b(e) && getComputedStyle(e).pointerEvents !== 'none').length, edge: document.querySelectorAll('.wz-pgedge').length, page: b(q('.mode-page')) }; })()";
    const openTab = async (zone, tab) => { await ev(`(() => { const g = document.querySelector('.wz-${zone}-grip'), t = document.getElementById('wz-${zone}-tab-${tab}'); if (!t) return false; if (!(g?.getAttribute('aria-expanded') === 'true' && t.getAttribute('aria-selected') === 'true')) t.click(); return true; })()`); await sleep(1000); await app.mouseMove(8, 8); await sleep(250); };
    const shutAll = async () => { await ev("for (const g of ['.wz-sliver-grip', '.wz-tutor-grip']) { const e = document.querySelector(g); if (e?.getAttribute('aria-expanded') === 'true') e.click(); } null"); await sleep(700); };
    const PANE = (zone) => `(() => { const b = window.__nd.box, p = document.querySelector('.wz-${zone}-panel'), s = p?.querySelector('.wz-drawer-slide'), h = s?.querySelector('.wz-pgedge-word'), x = b(document.querySelector('.wz-${zone}-grip')), body = s?.querySelector('.wz-drawer-body'), r = b(s); if (!r) return null; const last = Math.max(...[...s.querySelectorAll('*')].filter((e) => e.getClientRects().length && window.__nd.seen(e)).map((e) => e.getBoundingClientRect().bottom).filter((v) => v < innerHeight + 4000)); return { open: p.getAttribute('data-open') === 'true', pane: r, head: h ? { word: h.textContent.trim(), fs: parseFloat(getComputedStyle(h).fontSize), t: h.getBoundingClientRect().top } : null, x, slack: Math.round(r.b - Math.min(last, r.b)), scrolls: body ? body.scrollHeight - body.clientHeight : 0, page: b(document.querySelector('.mode-page')) }; })()`;

    const machina = {};
    for (const [W, H] of [[2560, 1250], [1920, 1080], [1366, 768]]) { await start(W, H, 'machina'); await go('nd', { land: false }); machina[W] = await ev(DOORS); }
    for (const [W, H] of [[2560, 1250], [1920, 1080], [1366, 768]]) {
      const tag = `[${W}]`;
      try {
        await start(W, H); await go('nd'); const d = await ev(DOORS), m = machina[W]; await shot(`${W}-doors`);
        ok(`${tag} D1 the rail and the modes stand where the other looks have them, and no corner has a sign`, !!d.rail && !!m.rail && near(d.rail.l, m.rail.l) && near(d.rail.t, m.rail.t, 4) && near(d.rail.w, m.rail.w, 3) && d.railItems === m.railItems && d.railItems >= 6 && d.modes.length === m.modes.length && d.modes.length >= 4 && d.modes.every((b) => b.t < 130 && b.l > W * 0.5) && near(d.modes[d.modes.length - 1].r, m.modes[m.modes.length - 1].r, 90) && d.sign === 0, { nomad: d, machina: m });
        ok(`${tag} D2 no star opens anything; the Page's two icons do`, d.stars === 0 && d.edge === 2, { stars: d.stars, edge: d.edge });
        const panes = [], shutPage = d.page; let words = { n: 0, low: [], small: [] };
        for (const [zone, tab] of TABS) { await shutAll(); await openTab(zone, tab); const p = await ev(PANE(zone)); const w = await ev(`window.__nd.words(document.querySelector('.wz-${zone}-panel .wz-drawer-slide'))`); panes.push({ tab, ...p }); words.n += w.n; words.low.push(...w.low.map((v) => [tab, ...v])); words.small.push(...w.small.map((v) => [tab, ...v])); await shot(`${W}-${tab}`); }
        await shutAll();
        await ev("document.querySelector('.wz-reorg-rail .wz-strip-item[data-category=reorg-projects]')?.click(); null"); await sleep(1200); const list = await ev("(() => { const p = document.querySelector('.wz-cascade-panel[data-visible=true]') || document.querySelector('.wz-cascade-panel'), b = window.__nd.box(p); return b ? { b, words: window.__nd.words(p) } : null; })()"); await shot(`${W}-list`); await app.key('Escape'); await sleep(500);
        ok(`${tag} D3 the menus open at their doors, each a pane with its head and its ×`, panes.length === 6 && panes.every((p) => p.open && (p.head === null || near(p.head.fs, 22, 0.6)) && p.x && p.x.l >= p.pane.l - 1 && p.x.r <= p.pane.r + 1 && p.x.t - p.pane.t < 40) && panes.filter((p) => p.head).length >= 5 && !!list && list.b.w >= 300, panes.map((p) => [p.tab, p.open, p.head, p.x && Math.round(p.x.l), p.pane && Math.round(p.pane.l)]));
        ok(`${tag} D4 no menu is taller than what it holds, nor over the window's foot`, panes.every((p) => p.pane.b <= H + 1 && p.slack <= 34), panes.map((p) => [p.tab, Math.round(p.pane.b), p.slack, p.scrolls]));
        if (W > 1600) ok(`${tag} D5 no side menu moves the Page`, panes.every((p) => near(p.page.l, shutPage.l, 1) && near(p.page.r, shutPage.r, 1)), panes.map((p) => [p.tab, Math.round(p.page.l), Math.round(shutPage.l)]));
        ok(`${tag} D7 no word in a menu is under 13`, words.n > 40 && words.small.length === 0 && list.words.small.length === 0, { menus: words.small.slice(0, 14), list: list?.words.small.slice(0, 8) });
        const hours = [];
        for (const [room, minute] of W === 1920 ? [['dark', 1140], ['light', 720]] : [['dark', 1140], ['dark', 1260], ['dark', 1439], ['dark', 150], ['dark', 260], ['dark', 325], ['dark', 720], ['light', 330], ['light', 400], ['light', 720], ['light', 1050], ['light', 1135]]) {
          await go('nd', { room, minute }); for (const [zone, tab] of [['sliver', 'text'], ['tutor', 'plan'], ['tutor', 'tutor']]) { await shutAll(); await openTab(zone, tab); const w = await ev(`window.__nd.words(document.querySelector('.wz-${zone}-panel .wz-drawer-slide'))`); if (w.low.length || !w.n) hours.push([room, minute, tab, w.n, w.low.slice(0, 5)]); } }
        ok(`${tag} D6 every word on a pane reads, at every hour`, words.low.length === 0 && hours.length === 0, { night: words.low.slice(0, 10), hours: hours.slice(0, 8) });
        await go('ns'); const sheets = await ev("(() => { const s = [...document.querySelectorAll('.desk-frame-stage .script-sheet')], clear = (c) => c === 'transparent' || c.endsWith(', 0)') || c.endsWith('/ 0)'), r = s.map((e) => e.getBoundingClientRect()); return { n: s.length, bare: s.every((e) => { const c = getComputedStyle(e); return clear(c.backgroundColor) && (c.outlineStyle === 'none' || parseFloat(c.outlineWidth) === 0) && c.boxShadow === 'none' && (c.backgroundImage.match(/linear-gradient/g) || []).length === 4; }), gap: r.length > 1 ? Math.round(r[1].top - r[0].bottom) : null }; })()"); await shot(`${W}-script`);
        ok(`${tag} D8 a script stands on the land: no paper, two corners a page, land between`, sheets.n >= 2 && sheets.bare && sheets.gap >= 16, sheets);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    await start(1920, 1080); await go('nd'); await ev("document.querySelector('.wz-reorg-rail .wz-strip-item[data-category=theme]')?.click(); null"); await sleep(1100);
    await ev("([...document.querySelectorAll('button')].find((b) => /^\\s*Customize/i.test(b.textContent || '') && b.getClientRects().length))?.click(); null"); await sleep(1100);
    const custom = await ev("(() => { const d = [...document.querySelectorAll('[role=dialog], .wz-tc, .wz-cascade-panel')].filter((e) => e.getClientRects().length && /Customize/i.test(e.textContent || '')).sort((a, b) => a.textContent.length - b.textContent.length)[0]; return d ? { switches: d.querySelectorAll('[role=switch]').length, words: (d.textContent || '').replace(/\\s+/g, ' ').slice(0, 160) } : null; })()"); await shot('customize');
    ok('D9 Customize Nomad holds one switch', !!custom && custom.switches === 1, custom);
    await go('nd', { land: false }); const off = await ev(DOORS);
    ok('D10 the switch off: the old doors stand and none of this', off.sign >= 1 && off.edge === 0 && off.stars >= 1, { sign: off.sign, edge: off.edge, stars: off.stars });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-DESK-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
