// nomad-web-dec24.mjs - THE WEB IN NOMAD (NOMAD; links-web-index-brief-dec24.md, A7: "a constellation by night and tracks between stones by day"; nomad/webDraw.tsx on VISUAL-B's frame). At 2560 and 1366, night and day:
//   N1  the Board offers the Web; every Card a dot; at least twelve names of fifteen stand; no line and no track comes into a name or a dot, and none is drawn past its two Cards
//   N2  by night stars and thin lines, by day stones and tracks, never both; the room turns while she looks and the drawing turns with it, every dot where it stood
//   N3  a kind is told by its shape: a Person's star has no corner, a Place's four, a House its ring; by day a Place is three stones
//   N4  a press: her ties in the act colour and the rest quiet, a ring round the dot, the panel's words and every lit name read at 4.5 to 1
//   N5  nothing is written, and no picture of it is kept
// Verdict: `NOMAD-WEB-DEC24 VERIFY: PASS|FAIL`.
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('NOMAD-WEB-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 900) });
let i = 0;
const card = (id, text, cardKind) => ({ id, kind: 'text', x: 0.05 + (i % 5) * 0.18, y: 0.05 + Math.floor((i += 1) / 5) * 0.2, w: 0.15, h: 0.1, z: 1, text, updatedAt: AT, ...(cardKind ? { cardKind } : {}) });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const T = 'ilse-hessa ilse-odren ilse-crown ilse-corrow ilse-warden hessa-crown hessa-rites odren-guild odren-corrow odren-burning guild-hask guild-tamar guild-reach corrow-reach corrow-burning corrow-brey corrow-fen crown-gate gate-warden rites-brey'.split(' ').map((s) => s.split('-'));
const PEOPLE = [def('person', 'Person'), def('place', 'Place'), def('house', 'Faction'), def('event', 'Event'),
  ...[['ilse', 'Ilse Varro', 'person'], ['odren', 'Ser Odren', 'person'], ['hessa', 'Hessa Varro', 'person'], ['warden', 'The Warden', 'person'], ['hask', 'Hask', 'person'], ['tamar', 'Tamar Quell', 'person'], ['brey', 'Widow Brey', 'person'], ['fen', 'Old Fen', 'person'], ['corrow', 'Corrow', 'place'], ['gate', 'The Drowned Gate', 'place'], ['reach', 'The Grey Reach', 'place'], ['guild', 'The Salt Guild', 'house'], ['burning', 'The Burning of Corrow', 'event'], ['crown', 'The Salt Crown'], ['rites', 'Diver’s Rope Rites']].map((c) => card(...c)),
  ...T.map(([a, b]) => ({ id: `t-${a}-${b}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, connA: a, connB: b }))];
// what stands on the screen, in the sheet's own points
const READ = `(() => { const s = document.querySelector('[data-web-sheet]'); if (!s) return null; const css = (e) => getComputedStyle(e), k = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'), rgba = (c) => { k.clearRect(0, 0, 1, 1); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const d = k.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round((x + .05) / (y + .05) * 100) / 100; }, ground = rgba(css(document.documentElement).getPropertyValue('--nomad-ground'));
  const dots = [...s.querySelectorAll('[data-web-dot]')].map((e) => ({ id: e.dataset.webDot, kind: e.dataset.webKind, x: +e.getAttribute('cx'), y: +e.getAttribute('cy') })), names = [...s.querySelectorAll('.wz-web-name')].filter((e) => css(e).visibility === 'visible').map((e) => { const b = e.getBBox(); return { id: e.dataset.webName, l: b.x, t: b.y, r: b.x + b.width, b: b.y + b.height, quiet: e.classList.contains('wz-web-quiet'), read: ratio(rgba(css(e).fill), ground) }; });
  const segs = (q) => [...s.querySelectorAll(q)].flatMap((p) => [...(p.getAttribute('d') || '').matchAll(/M(-?[\\d.]+) (-?[\\d.]+)L(-?[\\d.]+) (-?[\\d.]+)/g)].map((m) => m.slice(1).map(Number)));
  const lines = segs('.nomad-web-line'), feet = segs('.nomad-web-track > path'), all = [...lines, ...feet]; let onName = 0, onDot = 0, long = 0;
  for (const [x1, y1, x2, y2] of all) { const len = Math.hypot(x2 - x1, y2 - y1); let hit = 0, dot = 0; for (let t = 0; t <= 1; t += 1 / Math.max(2, len / 2)) { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; if (names.some((n) => x > n.l && x < n.r && y > n.t + 3 && y < n.b - 3)) hit = 1; if (dots.some((d) => Math.hypot(d.x - x, d.y - y) < 5)) dot = 1; } onName += hit; onDot += dot; if (!dots.some((a) => dots.some((b) => a !== b && Math.abs(Math.hypot(a.x - x1, a.y - y1) + Math.hypot(x1 - b.x, y1 - b.y) - Math.hypot(a.x - b.x, a.y - b.y)) < 1.2 && Math.abs(Math.hypot(a.x - x2, a.y - y2) + Math.hypot(x2 - b.x, y2 - b.y) - Math.hypot(a.x - b.x, a.y - b.y)) < 1.2))) long += 1; }
  let clash = 0; names.forEach((a, n) => names.slice(n + 1).forEach((b) => { if (a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 3 && b.t < a.b - 3) clash += 1; }));
  const mark = (id) => { const d = dots.find((q) => q.id === id), g = [...s.querySelectorAll('.wz-web-mark')][dots.indexOf(d)]; return g ? { star: g.querySelectorAll('.nomad-web-star').length, corners: ((g.querySelector('.nomad-web-star')?.getAttribute('d') || '').match(/L/g) || []).length, ring: g.querySelectorAll('.nomad-web-ring').length, stones: g.querySelectorAll('.nomad-web-stone').length, open: g.querySelectorAll('.wz-web-open').length } : null; };
  const p = document.querySelector('[data-web-panel]'), pg = p && rgba(css(p).backgroundColor);
  return { room: document.documentElement.dataset.nomadRoom, dots: dots.length, at: dots.map((d) => [d.id, Math.round(d.x), Math.round(d.y)]), names: names.length, lines: lines.length, feet: feet.length, onName, onDot, long, clash, inside: names.every((n) => n.l >= 0 && n.t >= 0 && n.r <= s.clientWidth + 1 && n.b <= s.clientHeight + 1), marks: { person: mark('hessa'), place: mark('corrow'), house: mark('guild'), event: mark('burning'), ilse: mark('ilse') },
    hers: segs('.nomad-web-hers, .nomad-web-hers > path').length, quiet: s.querySelectorAll('.wz-web-mark.wz-web-quiet').length, lit: names.filter((n) => !n.quiet).map((n) => n.read), panel: p ? { text: p.innerText.replace(/\\s+/g, ' ').trim(), solid: pg[3] > .98, read: [...p.querySelectorAll('strong, span, button')].filter((e) => e.childElementCount === 0 || e.matches('button')).map((e) => { const own = rgba(css(e).backgroundColor), g = own[3] > .02 ? own.slice(0, 3).map((v, n) => v * own[3] + pg[n] * (1 - own[3])) : pg; return ratio(rgba(css(e).color), g); }) } : null }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const up = () => soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')");
  const press = async (sel, wait = 700) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(600); };
  const stored = () => ev("window.wrizoFlushNow(); JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'nw-board')?.boxes)");
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await up();
  await ev(`(() => { const d = window.wrizoCreateDrawer('Salt Crown'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id); window.wrizoCreateJournalPage({ id: 'nw-page', text: 'Ilse Varro went down to the gate.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id }); window.wrizoCreateJournalPage({ id: 'nw-board', text: 'The Drowned Kingdom', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J(PEOPLE)} }); window.wrizoFlushNow(); return true; })()`); await sleep(400);
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h); await ev("history.replaceState(null, '', '/?reorg=1#/page/nw-board'); null"); await app.reload(); await up(); await soft("!!document.querySelector('.show-as-btn[data-view=\"web\"]')"); await turn('dark');
    const o = { tag: w, before: await stored() }; S.push(o);
    o.offered = await press('.show-as-btn[data-view="web"]', 1200); await soft("document.querySelectorAll('[data-web-dot]').length === 15"); await app.mouseMove(w / 2, 4); await sleep(500);
    o.night = await ev(READ); await turn('light'); o.day = await ev(READ);
    await press('[data-web-dot="ilse"]'); await app.mouseMove(w / 2, 4); await sleep(300); o.dayOpen = await ev(READ); await turn('dark'); o.nightOpen = await ev(READ);
    o.after = await stored();
  }
  const all = (f) => S.length === 2 && S.every((o) => { try { return !!f(o); } catch { return false; } }), say = (f) => J(S.map((o) => { try { return [o.tag, f(o)]; } catch (e) { return [o.tag, String(e).slice(0, 60)]; } })), four = (o) => [o.night, o.day, o.nightOpen, o.dayOpen];
  ok('N1 every Card a dot; nothing crosses a name or a dot', all((o) => o.offered && four(o).every((r) => r.dots === 15 && r.names >= 12 && r.onName === 0 && r.onDot === 0 && r.long === 0 && r.clash === 0 && r.inside)), say((o) => four(o).map((r) => r && [r.dots, r.names, r.onName, r.onDot, r.long, r.clash, r.inside])));
  ok('N2 stars and lines, or stones and tracks; it turns with the room and no dot moves', all((o) => o.night.room === 'dark' && o.day.room === 'light' && o.night.lines >= 18 && o.night.feet === 0 && o.day.feet >= 36 && o.day.lines === 0 && J(o.night.at) === J(o.day.at)), say((o) => [o.night.lines, o.night.feet, o.day.lines, o.day.feet, J(o.night.at) === J(o.day.at)]));
  ok('N3 a kind is told by its shape', all((o) => { const n = o.night.marks, d = o.day.marks; return n.person.star === 1 && n.person.corners === 0 && n.person.ring === 0 && n.place.corners === 7 && n.house.ring === 1 && n.event.corners === 7 && d.person.stones === 1 && d.place.stones === 3 && d.house.stones === 2 && d.event.stones === 1; }), say((o) => [o.night.marks, o.day.marks]));
  ok('N4 a press lights her ties, and what it says is read', all((o) => [o.nightOpen, o.dayOpen].every((r) => r.hers >= 5 && r.quiet === 9 && r.marks.ilse.open === 1 && r.panel.solid && /^Ilse Varro 5 Ties · Named in 1 Page Open Card Show Only These$/.test(r.panel.text) && r.panel.read.every((v) => v >= 4.5) && r.lit.every((v) => v >= 4.5))), say((o) => [o.nightOpen, o.dayOpen].map((r) => r && [r.hers, r.quiet, r.panel, Math.min(...r.lit)])));
  ok('N5 nothing is written', all((o) => !!o.before && o.before === o.after), say((o) => [o.before?.length, o.before === o.after]));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 5 ? 0 : 1);
console.log(failed ? `NOMAD-WEB-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-WEB-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
