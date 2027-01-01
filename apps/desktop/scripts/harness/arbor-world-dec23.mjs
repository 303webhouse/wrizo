// arbor-world-dec23.mjs - THE WORLD ROOM IN ARBOR (VISUAL-B; Fable, Dec 23, 8:48 pm; the Wrizors' final Arbor pictures, wrizors-dec23-maps/7-arbor-final, and the recipe's section 4). What the room DOES is
// world-room.mjs's to hold (in Machina); this reads how it stands in Arbor. At 2560 x 1250 and 1366 x 768, by day and by night, in a Project with a People, a Map and a Timeline Board:
//   W1  World is on Arbor's rail, and a press on it opens the room, in Arbor's own room by night and by day
//   W2  the two lists are panels in the menus' ground with a two point wood edge; the room paints nothing over the table
//   W3  a list is 540 wide at 2560 and 320 at 1366; her Cards are cream paper, a portrait on the Card's own picture ground
//   W4  the Timeline is a peg strip with a red pin at each When, none where there is no When
//   W5  an opened Card stands in a list's place, cream, inside it, clear of the Map; the list under it is not seen; its × brings the list back
//   W6  every word of the room is 4.5 to 1 or better on what lies under it
//   W7  an empty world asks its questions on cream paper
// Verdict: `ARBOR-WORLD VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('ARBOR-WORLD PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 700) });
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.05, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const P = (id, text, y) => card(id, text, y, { cardKind: 'person' }), E = (id, text, y, when) => card(id, text, y, { cardKind: 'event', ...(when ? { fields: { when } } : {}) });
const CAST = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), P('maren', 'Maren Oake\nHarbourmaster. Counts every hull twice. #varn', 0.05), P('jory', 'Jory Oake\nMaren’s brother. Sails the salt barges. #varn', 0.2), P('hull', 'The Hull-Counter\nA boy Maren pays in bread.', 0.35)];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]), E('abbey', 'The Glass Abbey is founded\nThe first ledger is begun. #abbey', 0.05, 'Ledger 371'), E('flood', 'The flood\nLow Hallow goes under.', 0.2, 'Ledger 398'), E('home', 'Jory comes home', 0.35)];
const FULL = [['aw-cast', 'People', CAST], ['aw-time', 'Timeline', TIME], ['aw-map', 'Map', [META, card('varn', 'Varn', 0.2, { x: 0.4, w: 0.14, h: 0.08 })]]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(60); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.aw = (() => {
    const rgba = (c) => { const m = (c || '').match(/[\\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); return /^color\\(/.test(c) ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : [v[0], v[1], v[2], v[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const token = (name) => { const d = document.createElement('div'); d.style.color = 'var(' + name + ')'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
    const under = (e) => { if (e.closest('.sprint-nav')) return rgba(token('--arbor2-bar'));   // the top bar is painted by its own rule
      for (let n = e; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > .9) return c; } return rgba(token('--ink-950')); };
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width < 1 ? null : { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
    const all = (s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden');
    const low = (s) => all(s).filter((e) => e.textContent.trim()).map((e) => [e.className.toString().slice(0, 30), Math.round(ratio(rgba(getComputedStyle(e).color), under(e)) * 100) / 100]).sort((a, b) => a[1] - b[1]).slice(0, 4);
    return { rgba, token, box, all, low };
  })();` });
  const start = async (w, h, room, boards) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', 'plateau'); null");
    await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', 'plateau'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'aw-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(boards)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return true; })()`); await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/aw-page'); null"); await app.reload(); await soft("!!document.querySelector('[data-world-door]') && !document.querySelector('.wz-splash')", 20000);
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-arbor2-room') === '${room === 'dark' ? 'night' : 'day'}'`, 6000); await sleep(1400);
  };
  const enter = async () => { const went = await press('[data-world-door]', 2400); await app.mouseMove(900, 8); await ev('document.activeElement?.blur(); null'); await sleep(1000);
    return { went, at: await ev("({ room: !!document.querySelector('.wz-world') && location.hash.startsWith('#/world/'), theme: document.documentElement.getAttribute('data-theme'), arbor: document.documentElement.hasAttribute('data-arbor2'), tone: document.documentElement.getAttribute('data-arbor2-room') })") }; };

  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) {
    const big = w === 2560, o = { tag: `${w} ${room}`, big, night: room === 'dark' }; await start(w, h, room, FULL); o.in = await enter();
    o.panels = await ev(`aw.all('.wz-world-body').map((e) => { const s = getComputedStyle(e); return { bg: s.backgroundColor, want: aw.token('--ink-900'), bw: s.borderTopWidth, edge: s.borderTopColor, wantEdge: aw.token('--ink-border'), w: Math.round(e.getBoundingClientRect().width) }; })`);
    // SUCCESSOR (FIX, Jan 1: L137's Map head and zoom stand in the Map's own corner, each on a small ground of its own). The old line:
    //> o.bare = await ev("['.wz-world', '.wz-world-host', '.wz-world-cell', '.wz-world-panel', '.wz-world-head'].flatMap((s) => aw.all(s).filter((e) => aw.rgba(getComputedStyle(e).backgroundColor)[3] > .02).map(() => s))");
    o.bare = await ev("['.wz-world', '.wz-world-host', '.wz-world-cell', '.wz-world-panel', '.wz-world-head:not([data-tier=mid] .wz-world-map > *)'].flatMap((s) => aw.all(s).filter((e) => aw.rgba(getComputedStyle(e).backgroundColor)[3] > .02).map(() => s))");
    o.cell = await ev("aw.box(document.querySelector('.wz-world-cell'))?.w");
    o.cards = await ev("(() => { const r = document.querySelector('.wz-world-person'), p = r && r.querySelector('.wz-world-portrait'); return r ? { bg: getComputedStyle(r).backgroundColor, edge: getComputedStyle(r).borderTopColor, portrait: getComputedStyle(p).backgroundColor } : null; })()");
    // SUCCESSOR (FIX, Jan 1: L137 shows one list at a time on every width, so the Timeline is pressed on a large screen too, and People again after it). The old line:
    //> if (!big) { await press('[data-world-other="timeline"]'); await app.mouseMove(900, 8); await sleep(500); }
    if (await ev("!!document.querySelector('[data-world-other=\"timeline\"]')")) { await press('[data-world-other="timeline"]'); await app.mouseMove(900, 8); await sleep(500); }
    o.time = await ev("(() => { const b = aw.all('.wz-world-body[data-world-rows=\"timeline\"]')[0]; return b ? { image: getComputedStyle(b).backgroundImage, pins: aw.all('.wz-world-when').map((e) => { const d = getComputedStyle(e, '::before'); return [e.getAttribute('data-world-when'), d.content, parseFloat(d.width) || 0, /radial-gradient/.test(d.backgroundImage)]; }) } : null; })()");
    if (big) await press('[data-world-other="people"]', 900);
    o.low = await ev("aw.low('.wz-world h2, .wz-world-count, .wz-world-other, .wz-world-name, .wz-world-line, .wz-world-house, .wz-world-tags, .wz-world-when-words, .wz-split-board-scale, .wz-world-pages')");
    o.opened = await press(big ? '[data-world-card="maren"]' : '[data-world-card="abbey"]', 1800);
    o.card = await ev("(() => { const p = document.querySelector('.board-popup-backdrop.wz-pc-beside > .board-popup'); if (!p) return null; const seat = [...document.querySelectorAll('.wz-world-panel')].find((e) => e.querySelector('[data-world-close]')); const body = seat.querySelector('.wz-world-body'); const map = aw.box(document.querySelector('.wz-world-mapcell')); return { bg: getComputedStyle(p).backgroundColor, box: aw.box(p), seat: aw.box(body), list: body.firstElementChild ? getComputedStyle(body.firstElementChild).visibility : 'empty', map, low: aw.low('.board-popup-backdrop .wz-cf-row dt, .board-popup-backdrop textarea, .board-popup-backdrop [contenteditable]') }; })()");
    await press('[data-world-close]', 900); o.shut = await ev("!document.querySelector('.board-popup-backdrop.wz-pc-beside') && [...document.querySelectorAll('.wz-world-body > *')].every((e) => getComputedStyle(e).visibility === 'visible')");
    S.push(o);
  }
  const F = [];
  for (const [w, h, room] of [[2560, 1250, 'dark'], [1366, 768, 'light']]) {
    const o = { tag: `${w} ${room}` }; await start(w, h, room, [['aw-map', 'Map', [META]]]); await enter();
    o.first = await ev("aw.all('.wz-world-first').map((e) => ({ of: e.getAttribute('data-world-first'), bg: getComputedStyle(e).backgroundColor }))");
    o.draw = await ev("(() => { const e = aw.all('.wz-world-draw')[0]; return e ? getComputedStyle(e).backgroundColor : null; })()");
    o.low = await ev("aw.low('.wz-world-first .wz-world-ask, .wz-world-draw')");
    F.push(o);
  }

  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f, list = S) => J(list.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 60)]; } }));
  const CREAM = 'rgb(251, 246, 234)', near = (a, b, by = 2) => Math.abs(a - b) <= by;
  ok('W1 World is on Arbor\'s rail and opens the room, in Arbor\'s own night and day', all((s) => s.in.went && s.in.at.room && s.in.at.theme === 'plateau' && s.in.at.arbor && s.in.at.tone === (s.night ? 'night' : 'day')), say((s) => s.in.at));
  ok('W2 the lists are panels in the menus\' ground with a two point wood edge; the room paints nothing over the table', all((s) => s.panels.length >= 1 && s.panels.every((p) => p.bg === p.want && p.bw === '2px' && p.edge === p.wantEdge) && s.bare.length === 0), say((s) => [s.panels[0], s.bare]));
  ok('W3 a list is 540 wide at 2560 and 320 at 1366; Cards are cream paper, a portrait on the picture ground', all((s) => near(s.cell, s.big ? 540 : 320) && s.cards.bg === CREAM && s.cards.edge === 'rgb(217, 207, 182)' && s.cards.portrait === 'rgb(226, 215, 188)'), say((s) => [s.cell, s.cards]));
  ok('W4 the Timeline is a peg strip with a red pin at each When, none where there is no When', all((s) => /radial-gradient/.test(s.time.image) && /linear-gradient/.test(s.time.image) && s.time.pins.length === 3 && s.time.pins.every(([when, content, width, pin]) => (when ? content !== 'none' && near(width, 14, 0.5) && pin : content === 'none'))), say((s) => s.time && [s.time.image.slice(0, 40), s.time.pins]));
  ok('W5 an opened Card stands cream in a list\'s place, clear of the Map; the list under it is not seen; × brings it back', all((s) => { const c = s.card; return s.opened && c.bg === CREAM && c.list === 'hidden' && c.box.l >= c.seat.l - 2 && c.box.r <= c.seat.r + 2 && c.box.b <= c.seat.b + 14 && (c.map === null || c.box.l >= c.map.r - 4 || c.box.r <= c.map.l + 4) && s.shut; }), say((s) => s.card && [s.card.bg, s.card.list, s.card.box, s.card.seat, s.shut]));
  ok('W6 every word of the room is 4.5 to 1 or better on what lies under it', all((s) => s.low.length >= 3 && s.low[0][1] >= 4.5 && (!s.card.low.length || s.card.low[0][1] >= 4.5)), say((s) => [s.low, s.card && s.card.low]));
  ok('W7 an empty world asks its questions on cream paper', all((o) => o.first.length >= 1 && o.first.every((f) => f.bg === CREAM) && o.draw === CREAM && o.low.length >= 1 && o.low[0][1] >= 4.5, F), say((o) => [o.first, o.draw, o.low], F));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 7 ? 0 : 1);
console.log(failed ? `ARBOR-WORLD VERIFY: FAIL (${failed} of ${checks.length})` : `ARBOR-WORLD VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
