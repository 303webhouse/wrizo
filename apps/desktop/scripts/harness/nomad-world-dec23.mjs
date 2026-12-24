// nomad-world-dec23.mjs - THE WORLD ROOM IN NOMAD (Fable, Dec 23, 6:31 pm; the Wrizors' pictures world-b-01, -02 and -06a nomad). What the room DOES is world-room.mjs's to hold (in Machina); this reads how it stands in Nomad.
// At 2560 x 1250 and 1366 x 768, by day and by night, in a Project with a People, a Map and a Timeline Board:
//   W1  World is on the rail as a word, with no other theme's globe beside it, and a press on it opens the room
//   W2  nothing is a panel: no ground, no line and no shadow on the table, its three places, their rows or the Map; no rule under the heads
//   W3  the lists are 540 wide at 2560 and 320 at 1366, a portrait is a circle of 72 and 46, a name 17.5 and 13.5; the tag stands at the row's end and her words run under it to the row's edge
//   W4  the Timeline: a round point at each When, the one with no When hollow, and walked marks between them that stop at the last event
//   W5  an opened Card stands in a list's place, on the ground, inside the room, clear of the Map; the list under it is not seen; its × brings the list back
//   W6  the corner says World in words, wears no glyph, and a press unfolds the rail; the other corner's glyph takes her back to her Page
//   W7  nothing lies on anything: each list ends above the corner's word and before the Map; no point of light and no kept figure lies on the room's words
//   W8  every word is 4.5 to 1 or better on Nomad's ground, by its light and dark ends
//   W9  a place on the Map is a point with its name, not a Card's bar; an empty world asks its questions with nothing round them, and Draw is a word
//   W10 the whole World beside her Page stands on the same ground: no panel, the places not shown are not seen, the Map's numbers lie on no name, and Full Screen can be pressed
// Verdict: `NOMAD-WORLD VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.05, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
const P = (id, text, y) => card(id, text, y, { cardKind: 'person' }), E = (id, text, y, when) => card(id, text, y, { cardKind: 'event', ...(when ? { fields: { when } } : {}) });
const CAST = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), P('maren', 'Maren Oake\nHarbourmaster. Counts every hull that comes in on the tide, and then counts it again on the way out. #varn', 0.05), P('jory', 'Jory Oake\nMaren’s brother.', 0.2)];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]), E('abbey', 'The Glass Abbey is founded\nThe first ledger is begun. #abbey', 0.05, 'Ledger 371'), E('flood', 'The flood\nLow Hallow goes under.', 0.2, 'Ledger 398'), E('home', 'Jory comes home', 0.35)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `window.nw = (() => {
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width < 1 ? null : { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
    const rgba = (c) => { const m = (c || '').match(/[\\d.]+/g); if (!m) return [0, 0, 0, 0]; const v = m.map(Number); return /^color\\(/.test(c) ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : [v[0], v[1], v[2], v[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const bare = (e) => { const s = getComputedStyle(e); return rgba(s.backgroundColor)[3] < .02 && s.backgroundImage === 'none' && s.boxShadow === 'none' && ['Top', 'Right', 'Bottom', 'Left'].every((k) => !parseFloat(s['border' + k + 'Width']) || s['border' + k + 'Style'] === 'none' || rgba(s['border' + k + 'Color'])[3] < .02); };
    const all = (s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden');
    return { box, rgba, ratio, bare, all };
  })();` });
  const start = async (w, h, room, boards) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'nw-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(boards)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return true; })()`); await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/nw-page'); null"); await app.reload(); await soft("!!document.querySelector('.nomad-here') && !document.querySelector('.wz-splash')", 20000);
    await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(1600);
  };
  // by the rail, as she would: the corner's sign unfolds it
  const enter = async () => { await ev("document.querySelector('.nomad-here')?.click(); null"); await sleep(700);
    const door = await ev("(() => { const d = nw.all('[data-world-door]')[0]; if (!d) return null; const g = d.querySelector('.wz-strip-glyph'), l = d.querySelector('.wz-strip-label'); return { word: (d.innerText || '').trim(), glyph: !!g && g.getBoundingClientRect().width > 0, seen: !!l && l.getBoundingClientRect().width > 12 }; })()");
    const went = await press('[data-world-door]', 2200); await app.mouseMove(900, 8); await ev('document.activeElement?.blur(); null'); await sleep(1200); return { door, went, room: await ev("!!document.querySelector('.wz-world') && location.hash.startsWith('#/world/')") }; };
  const FULL = [['nw-cast', 'People', CAST], ['nw-time', 'Timeline', TIME], ['nw-map', 'Map', [META, card('varn', 'Varn', 0.2, { x: 0.4, w: 0.14, h: 0.08 })]]];
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) {
    const big = w === 2560, o = { tag: `${w} ${room}`, big }; await start(w, h, room, FULL); o.in = await enter();
    o.bare = await ev("[...document.querySelectorAll('.wz-world, .wz-world-cell, .wz-world-panel, .wz-world-head, .wz-world-body, .wz-world-row, .wz-world-canvas, .wz-split-board, .wz-split-board-bar, .wz-split-board-wrap, .wz-split-board-canvas')].filter((e) => !nw.bare(e)).map((e) => e.className)");
    o.rule = await ev("nw.all('.wz-world-rule').length");
    const people = "(() => { const c = nw.box(document.querySelector('[data-world-panel=\"people\"]')), row = document.querySelector('[data-world-card=\"maren\"]'), p = row && row.querySelector('.wz-world-portrait'), n = row && row.querySelector('.wz-world-name'), l = row && row.querySelector('.wz-world-line'), g = row && row.querySelector('.wz-world-tags'); if (!p || !n || !l || !g) return null; const s = getComputedStyle(p); const rg = document.createRange(); rg.selectNodeContents(l); return { panel: c, p: nw.box(p), round: s.borderTopLeftRadius === '50%', name: parseFloat(getComputedStyle(n).fontSize), row: nw.box(row), words: nw.box(rg), lineBox: nw.box(l), tag: nw.box(g), nameBox: nw.box(n) }; })()";
    o.people = await ev(people);
    const rowsAt = "(() => { const f = nw.box(document.querySelector('.nomad-here')), m = nw.box(document.querySelector('[data-world-panel=\"map\"]')); return { foot: f, map: m, lists: nw.all('.wz-world-body').map((b) => ({ box: nw.box(b), last: nw.box(b.lastElementChild) })), lights: nw.all('.nomad-door').length, kept: nw.all('.nomad-kept-star').length }; })()";
    o.at = [await ev(rowsAt)];
    if (!big) { await press('[data-world-other="timeline"]'); await app.mouseMove(900, 8); await sleep(400); o.at.push(await ev(rowsAt)); }
    o.time = await ev(`[...document.querySelectorAll('.wz-world-when')].map((e) => { const d = getComputedStyle(e, '::before'), t = getComputedStyle(e, '::after'), r = e.getBoundingClientRect(); return { when: e.getAttribute('data-world-when'), dot: [parseFloat(d.width), parseFloat(d.height), d.borderTopLeftRadius], hollow: nw.rgba(d.backgroundColor)[3] < .02 && parseFloat(d.borderTopWidth) > 0, walk: /svg/.test(t.maskImage || t.webkitMaskImage || ''), top: Math.round(r.top + parseFloat(t.top)), end: Math.round(r.bottom - parseFloat(t.bottom)), bottom: Math.round(r.bottom) }; })`);
    const words = "nw.all('.wz-world h2, .wz-world-count, .wz-world-other, .wz-world-add, .wz-world-name, .wz-world-line, .wz-world-tags, .wz-world-when-words, .wz-split-board-scale, .wz-world .board-text, .nomad-here-word, .wz-world-pages, .board-popup-backdrop.wz-pc-beside .board-popup-editor, .board-popup-backdrop.wz-pc-beside dt').map((e) => { const c = nw.rgba(getComputedStyle(e).color), ends = document.documentElement.getAttribute('data-nomad-room') === 'dark' ? [[20, 7, 8], [115, 41, 33]] : [[245, 244, 230], [232, 215, 182]]; return [String(e.className || e.tagName).split(' ')[0], Math.round(Math.min(...ends.map((g) => nw.ratio(c, g))) * 100) / 100]; }).sort((a, b) => a[1] - b[1])";
    o.low = (await ev(words)).slice(0, 4);
    o.mark = await ev("(() => { const e = document.querySelector('.wz-world [data-split-box=\"varn\"]'); if (!e) return null; const s = getComputedStyle(e, '::before'); const g = document.createRange(); g.selectNodeContents(e.querySelector('.board-text')); const ln = [...g.getClientRects()].find((r) => r.width > 2), k = e.getBoundingClientRect().height / e.offsetHeight; return { off: ln ? Math.round((e.getBoundingClientRect().top + (parseFloat(s.top) + parseFloat(s.height) / 2) * k - (ln.top + ln.height / 2)) * 10) / 10 : null, bar: /linear-gradient/.test(s.backgroundImage), light: /radial-gradient/.test(s.backgroundImage), star: /svg/.test(s.maskImage || s.webkitMaskImage || ''), bold: getComputedStyle(e.querySelector('.board-text'), '::first-line').fontWeight }; })()");
    o.opened = await press(big ? '[data-world-card="maren"]' : '[data-world-card="abbey"]', 1800);
    o.card = await ev("(() => { const p = document.querySelector('.board-popup-backdrop.wz-pc-beside > .board-popup'); if (!p) return null; const seat = [...document.querySelectorAll('.wz-world-panel')].find((e) => e.querySelector('[data-world-close]')); const list = seat && seat.querySelector('.wz-world-body'); return { box: nw.box(p), bare: nw.bare(p), list: list ? getComputedStyle(list).visibility : null, listBox: nw.box(list), map: nw.box(document.querySelector('[data-world-panel=\"map\"]')), head: seat && seat.querySelector('h2').textContent.trim() }; })()");
    o.low = [...o.low, ...(await ev(words)).slice(0, 2)].sort((a, b) => a[1] - b[1]).slice(0, 4);
    await press('[data-world-close]', 900); o.shut = await ev("!document.querySelector('.board-popup-backdrop.wz-pc-beside') && [...document.querySelectorAll('.wz-world-body')].every((e) => getComputedStyle(e).visibility === 'visible')");
    o.sign = await ev("(() => { const e = document.querySelector('.nomad-here'); if (!e) return null; const v = e.querySelector('svg'), wd = e.querySelector('.nomad-here-word'); return { word: wd.textContent.trim(), seen: parseFloat(getComputedStyle(wd).opacity) > .9, glyph: v.getBoundingClientRect().width > 0, ring: getComputedStyle(e, '::after').display !== 'none' && getComputedStyle(e, '::after').content !== 'none' }; })()");
    await press('.nomad-here', 900); o.unfold = await ev("document.documentElement.getAttribute('data-nomad-here') === 'open' && nw.all('.wz-reorg-rail').length === 1"); await app.mouseMove(900, 8); await app.key('Escape'); await sleep(1400);
    o.still = await ev("location.hash.startsWith('#/world/')");
    if (!o.still) await enter();
    o.back = await ev("(() => { const e = document.querySelector('.wz-world-pages'); if (!e) return null; const r = nw.box(e), s = getComputedStyle(e, '::before'); return { box: r, glyph: /svg/.test(s.maskImage || s.webkitMaskImage || ''), name: e.textContent.trim(), vw: innerWidth, vh: innerHeight }; })()");
    await press('.wz-world-pages', 1800); o.home = await ev("location.hash");
    await enter(); await press('[data-world-split="all"]', 2600); await app.mouseMove(300, 8); await sleep(500);
    o.beside = await ev("(() => { const w = document.querySelector('.wz-split-world .wz-world'); if (!w) return null; const f = document.querySelector('.wz-split-world [data-split-full]'), bar = nw.box(nw.all('.wz-split-world .wz-split-board-bar')[0]), names = nw.all('.wz-split-world .wz-world-mapcell .wz-world-head > :is(h2, .wz-world-other)').map(nw.box); return { tier: w.getAttribute('data-tier'), w: Math.round(w.clientWidth), page: !!document.querySelector('.forward-only-editor'), bare: [w, ...w.querySelectorAll('.wz-world-cell, .wz-world-mapcell, .wz-world-panel, .wz-world-head, .wz-world-body, .wz-world-row, .wz-world-canvas, .wz-split-board-wrap')].filter((e) => !nw.bare(e)).map((e) => e.className), seen: nw.all('.wz-split-world .wz-world-panel').map((e) => e.getAttribute('data-world-panel')), bar, names, on: bar ? names.filter((n) => n.l < bar.r && n.r > bar.l && n.t < bar.b && n.b > bar.t).length : -1, full: !!f && !f.disabled, inside: nw.all('.wz-split-world .wz-world-panel').every((e) => e.getBoundingClientRect().right <= innerWidth + 1) }; })()");
    await press('.wz-split-asset [data-split-close]', 900); S.push(o);
  }
  const F = [];
  for (const [w, h, room] of [[2560, 1250, 'dark'], [1366, 768, 'light']]) { const o = { tag: `${w} ${room}`, big: w === 2560 }; await start(w, h, room, [['nw-map', 'Map', [META]]]); await enter();
    o.first = await ev("nw.all('.wz-world-first').map((e) => ({ of: e.getAttribute('data-world-first'), says: e.innerText.trim(), bare: nw.bare(e) }))"); o.draw = await ev("(() => { const e = nw.all('.wz-world-draw')[0]; return e ? { says: e.innerText.trim(), bare: nw.bare(e), h: Math.round(e.getBoundingClientRect().height) } : null; })()"); F.push(o); }

  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f, list = S) => J(list.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 60)]; } })), near = (a, b, d = 1) => Math.abs(a - b) <= d;
  ok('W1 World is a word on the rail, and a press opens the room', all((s) => s.in.went && s.in.room && /world/i.test(s.in.door.word) && s.in.door.seen && !s.in.door.glyph), say((s) => s.in));
  ok('W2 nothing in the room is a panel: no ground, no line, no shadow, no rule', all((s) => s.in.room && s.bare.length === 0 && s.rule === 0), say((s) => [s.bare, s.rule]));
  ok("W3 the list's width, the round portrait, the name's size; the tag at the row's end and her words under it to the edge", all((s) => { const p = s.people; return near(p.panel.w, s.big ? 540 : 320) && near(p.p.w, s.big ? 72 : 46) && p.p.w === p.p.h && p.round && near(p.name, s.big ? 17.5 : 13.5, 0.1) && near(p.tag.r, p.row.r, 2) && p.tag.b <= p.words.t + 2 && near(p.lineBox.r, p.row.r, 2) && p.words.r > p.tag.l; }), say((s) => s.people));
  ok('W4 the Timeline is a walked trail: a round point a When, a hollow one where there is none, marks between, none past the last', all((s) => s.time.length === 3 && s.time.every((t) => t.walk && t.dot[0] > 5 && near(t.dot[0], t.dot[1], 0.1) && t.dot[2] === '50%' && t.hollow === (t.when === '')) && s.time[0].end > s.time[0].bottom && s.time[0].end < s.time[1].top && near(s.time[2].end, s.time[2].bottom)), say((s) => s.time));
  ok("W5 an opened Card takes the list's place on the ground, clear of the Map, and its × brings the list back", all((s) => { const c = s.card; return s.opened && c.bare && c.list === 'hidden' && /person|event/i.test(c.head) && c.box.l >= c.listBox.l - 2 && c.box.r <= c.listBox.r + 2 && c.box.b <= c.listBox.b + 2 && (c.box.r <= c.map.l || c.box.l >= c.map.r) && s.shut; }), say((s) => [s.opened, s.card, s.shut]));
  ok('W6 the corner says World and unfolds the rail; the other corner takes her back to her Page', all((s) => s.sign.word === 'World' && s.sign.seen && !s.sign.glyph && !s.sign.ring && s.unfold && s.back.glyph && /pages/i.test(s.back.name) && s.back.box.w >= 40 && s.back.box.r > s.back.vw - 60 && s.back.box.b > s.back.vh - 30 && s.home === '#/page/nw-page'), say((s) => [s.sign, s.unfold, s.still, s.back, s.home]));
  ok('W7 nothing lies on anything: lists clear of the corner, of the Map and of points of light', all((s) => s.at.every((a) => a.lights === 0 && a.kept === 0 && a.lists.length > 0 && a.lists.every((l) => l.box.b <= a.foot.t && (l.box.r <= a.map.l + 4 || l.box.l >= a.map.r - 4) && l.last.b <= l.box.b + 1))), say((s) => s.at));
  ok("W8 every word 4.5 or better at both ends of Nomad's ground", all((s) => s.low.length >= 3 && s.low[0][1] >= 4.5), say((s) => s.low));
  ok('W9 a place is a point level with its name; an empty world asks, with nothing round the questions', all((s) => !s.mark.bar && s.mark.off !== null && Math.abs(s.mark.off) <= 3 && (s.tag.endsWith('dark') ? s.mark.light : s.mark.star) && Number(s.mark.bold) >= 600) && F.length === 2 && all((s) => s.first.length === (s.big ? 2 : 1) && s.first.every((f) => f.bare && /\?$/.test(f.says)) && s.draw.bare && /^draw$/i.test(s.draw.says) && s.draw.h >= 40, F), say((s) => s.mark) + say((s) => [s.first, s.draw], F));
  ok('W10 the World beside her Page: on the ground, one or two places seen, the numbers on no name, Full Screen alive', all((s) => { const b = s.beside; return b && b.page && b.bare.length === 0 && b.seen.includes('map') && b.seen.length === (b.tier === 'narrow' ? 1 : 2) && b.on === 0 && b.full && b.inside; }), say((s) => s.beside));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 10 ? 0 : 1);
console.log(failed ? `NOMAD-WORLD VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-WORLD VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
