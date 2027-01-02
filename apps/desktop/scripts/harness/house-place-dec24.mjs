// A HOUSE AND A PLACE AT FULL SIZE (VISUAL-B; Fable, Dec 24, 3:48 pm; house-place-brief-dec24.md). The person's screen with two things changed: what stands on the sheet, and what lies along the foot. Machina.
//   H1  a House: its sign on the sheet, "House" over its name, its History and Seat lines; no family, no Silhouettes
//   H2  along the foot everybody whose House line names it, eldest first by Born and no year last, when they were born under each name; the foot 500 high at 2560 with a grown person about 380
//   H3  its Timeline: every event that names the House or anybody of it, and who
//   H4  a press on one of them opens them; their House line leads back; the Seat opens the Place; the arrows go to the next House
//   P1  a Place: its picture 920 by 690 at 2560, "Seat of Oake" over the name, its own lines
//   P2  along the foot its own Map, this place on the screen with the orange line under its name; a press on another turns to it; the mark at the corner opens the Map
//   P3  a Place on no Map has no foot
//   P4  beside her Page: the same two layouts by the column's width, the foot 120 high and 78 on a laptop; a History's title comes first and its count goes on a second line in a narrow column
//   P5  a dress can run the foot to the window's edges, and the Place's picture under it, by four variables
//   C1  every word reads at 4.5 to 1, night and day, at 2560 and 1366
//   C0  every page and control was reached
// Run: node scripts/harness/house-place-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('HOUSE-PLACE-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes'; export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['H1', 'H2', 'H3', 'H4', 'P1', 'P2', 'P3', 'P4', 'P5', 'C1', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
let n = 0;
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.02 + (n % 6) * 0.16, y: 0.02 + Math.floor((n += 1) / 6) * 0.16, w: 0.14, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const PERSON = def('person', 'Person', [{ id: 'parent', name: 'Parent', type: 'link', to: 'person' }, { id: 'house', name: 'House', type: 'link', to: 'house' }, { id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }]);
const HOUSE = def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }, { id: 'history', name: 'History', type: 'link', to: 'page' }, { id: 'seat', name: 'Seat', type: 'link' }]);
const PLACE = def('studio-place', 'Place', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'picture', name: 'Picture', type: 'link' }, { id: 'size', name: 'Size', type: 'text' }, { id: 'condition', name: 'Condition', type: 'text' }, { id: 'terrain', name: 'Terrain', type: 'text' }, { id: 'weather', name: 'Weather', type: 'text' }, { id: 'history', name: 'History', type: 'link', to: 'page' }]);
const person = (id, name, born, k, house = true) => card(id, name, { cardKind: 'person', fields: { ...(k ? { portrait: k } : {}), ...(born ? { born } : {}), ...(house ? { house: { e: 'hp-cast', b: 'oake' } } : {}) } });
const cast = (crest) => [PERSON, HOUSE,
  person('maren', 'Maren Oake', 'Ledger 391', kept('p', 11, 2)), person('jory', 'Jory Oake', 'Ledger 389', kept('p', 11, 3)), person('wick', 'Wick Oake', '', kept('p', 29, 10)),
  person('hesper', 'Hesper Oake', 'Ledger 362', kept('h', 7, 4)), person('corin', 'Corin Oake', 'Ledger 331', kept('h', 5, 1)), person('dob', 'Dob', 'Ledger 370', kept('p', 29, 5), false),
  card('oake', 'Oake\nHarbor-keepers of Varn since the flood.', { cardKind: 'house', fields: { crest: { e: 'hp-cast', b: 'crest' }, history: { e: 'hp-hist' }, seat: { e: 'hp-map', b: 'varn' } } }),
  card('vell', 'Vell\nBoatwrights.', { cardKind: 'house' }),
  card('crest', 'The Oake sign', { file: crest }),
];
const place = (id, name, x, y, fields = {}) => ({ id, kind: 'text', x, y, w: 0.14, h: 0.08, z: 1, text: name, cardKind: 'studio-place', fields, updatedAt: AT });
const LAND = P.hold(P.roll('coast', 7));
const map = (picture) => [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, boardKind: 'map', land: { held: LAND, at: AT } }, PLACE,
  place('varn', 'Varn\nPort town. Every kitchen keeps a tide table.', 0.55, 0.3, { alsocalled: 'Old Varn', size: 'town', condition: 'old', terrain: 'river delta', picture: { e: 'hp-map', b: 'view' } }),
  place('ford', 'Orrin’s Ford', 0.78, 0.36, { size: 'village' }), place('abbey', 'The Glass Abbey', 0.68, 0.22, { size: 'tower' }),
  { id: 'view', kind: 'text', x: 0.02, y: 0.66, w: 0.14, h: 0.08, z: 1, text: 'Varn from the water', file: picture, updatedAt: AT },
];
const LOOSE = [PLACE, place('nowhere', 'The Sunk Bell', 0.3, 0.3)];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]),
  card('quay', 'Hesper Oake finishes the long quay', { cardKind: 'event', fields: { when: 'Ledger 384' } }),
  card('flood', 'The flood\nMaren Oake takes the Low Hallow people into Varn.', { cardKind: 'event', fields: { when: 'Ledger 398' } }),
  card('salt', 'Jory Oake leaves by the salt road', { cardKind: 'event', fields: { when: 'Ledger 415' } }),
  card('other', 'A wedding at Orrin’s Ford', { cardKind: 'event', fields: { when: 'Ledger 420' } })];
const PAGE1 = 'Low Water\n\nHouse Oake had kept the harbor since before there was a wall.\n\nEverybody in Varn knew the ninth berth took water at spring tide.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const go = async (route) => { await ev(`location.hash = ${J(route)}; null`); await sleep(150); };
  const who = (id) => `document.querySelector('[data-who="${id}"]')`;
  const open = async (id, board = 'hp-cast') => { await go(`#/who/${board}/${id}`); await soft(`!!${who(id)}`, `the screen for ${id}`); await sleep(1100); };
  const press = async (sel, label) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, covered: !(top && (e === top || e.contains(top) || e.closest('g')?.contains(top))) }; })()`); if (!hit) { unreached.push(label ?? sel); return false; } if (hit.covered) unreached.push(`${label ?? sel} (covered)`); await app.mouseMove(hit.x, hit.y); await app.mouseDown(hit.x, hit.y); await app.mouseUp(hit.x, hit.y); await sleep(500); return true; };
  let drawer = '';
  const boot = async (w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    // SUCCESSOR (FIX, Jan 2: L139B's new map stands at a Place's foot where the machine can draw it (place-window-jan1 holds that one). This file reads the older map, so it asks for it by name). The old line:
//>     await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas', '0'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles", 'the seams', 30000);
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const pic = (paint) => ev(`(async () => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const g = k.getContext('2d'); ${paint} const blob = await new Promise((res) => k.toBlob(res, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'p.png', { type: 'image/png' })); })()`);
    const crest = await pic("g.fillStyle = '#5B7F8D'; g.beginPath(); g.moveTo(90, 20); g.lineTo(310, 20); g.lineTo(310, 170); g.quadraticCurveTo(200, 300, 90, 170); g.fill(); g.fillStyle = '#F7F3E8'; g.beginPath(); g.arc(200, 110, 56, 0, 7); g.fill(); g.fillRect(186, 150, 28, 70);");
    const view = await pic("g.fillStyle = '#B9CCCB'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#4A7583'; g.fillRect(0, 170, 400, 130); g.fillStyle = '#C7543F'; for (let i = 0; i < 6; i += 1) g.fillRect(190 + i * 34, 100 + (i % 2) * 20, 28, 80);");
    drawer = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Draft One', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'hp-p1', text: ${J(PAGE1)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      window.wrizoCreateJournalPage({ id: 'hp-hist', text: 'The Oakes, Before the Wall\\n\\nThey counted boats before there were any.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['hp-cast', 'People', cast(crest?.ref ?? 'file:none')], ['hp-map', 'The Salt Coast', map(view?.ref ?? 'file:none')], ['hp-loose', 'Loose', LOOSE], ['hp-time', 'Timeline', TIME]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return d.id; })()`);
    await sleep(500);
  };
  const room = async (tone) => { await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`); await sleep(400); };

  await boot(2560, 1250);
  await open('oake');
  if (!(await soft("!!document.querySelector('[data-who-kind=\"house\"]')", 'the House screen', 6000))) { for (const name of NAMES) ok(`${name} no House screen on this build`, false, await ev('location.hash')); return; }
  await soft("document.querySelectorAll('[data-who-year]').length >= 3", 'the House years');
  const h1 = await ev(`(() => { const w = ${who('oake')}; return { sign: !!w.querySelector('img.wz-who-sign'), over: w.querySelector('[data-who-house-line]').textContent.trim(), name: w.querySelector('[data-who-name]').value,
    rows: [...w.querySelectorAll('.wz-cf-row[data-card-field]')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getAttribute('data-card-field')), seat: w.querySelector('[data-card-field="seat"] button.wz-cf-go')?.textContent,
    family: !!w.querySelector('[data-who-family]'), sil: !!w.querySelector('[data-who-sil]'), asks: w.querySelector('[data-who-bio]')?.placeholder }; })()`);
  // PARKED (VISUAL-B, Dec 26; Fable: a Place is asked "What is it like?" under its name, a House keeps its own). As it stood:
  //> ok('H1 a House: its sign, "House", its History and Seat, no family, no Silhouettes', h1.sign && h1.over === 'House' && h1.name === 'Oake' && J(h1.rows) === J(['history', 'seat']) && h1.seat === 'Varn' && !h1.family && !h1.sil, h1);
  ok('H1 a House: its sign, "House", its History and Seat, no family, no Silhouettes', h1.sign && h1.over === 'House' && h1.name === 'Oake' && J(h1.rows) === J(['history', 'seat']) && h1.seat === 'Varn' && !h1.family && !h1.sil && h1.asks === 'Who are they?', h1);
  const h2 = await ev(`(() => { const w = ${who('oake')}, items = [...w.querySelectorAll('[data-who-cast]')], band = w.querySelector('[data-who-castline]'), foot = band.getBoundingClientRect(), floor = parseFloat(getComputedStyle(band).backgroundSize.split(' ')[1]), ground = w.querySelector('.wz-who-ground').getBoundingClientRect().top; const tall = Math.max(...items.map((e) => e.querySelector(':scope > g')?.getBoundingClientRect().height ?? 0));
    return { order: items.map((e) => e.getAttribute('data-who-cast')), born: items.map((e) => e.querySelector('.wz-who-castunder')?.textContent ?? ''), foot: Math.round(foot.height), tall: Math.round(tall), off: Math.round(ground - (foot.bottom - floor)) }; })()`);
  ok('H2 its people along the foot, eldest first and no year last, born under each, a grown person about 380 in the 500 foot, the ground on the floor', J(h2.order) === J(['corin', 'hesper', 'jory', 'maren', 'wick']) && J(h2.born.slice(0, 2)) === J(['Ledger 331', 'Ledger 362']) && h2.foot >= 470 && h2.foot <= 500 && h2.tall >= 345 && h2.tall <= 420 && Math.abs(h2.off) <= 3, h2);
  const h3 = await ev(`[...${who('oake')}.querySelectorAll('[data-who-year]')].map((e) => [e.getAttribute('data-who-year'), e.querySelector('u').textContent])`);
  ok('H3 every event that names it or anybody of it, and who', J(h3) === J([['quay', 'Hesper'], ['flood', 'Maren'], ['salt', 'Jory']]), h3);
  await frame('house-night-2560');
  await room('light'); await frame('house-day-2560'); await room('dark');
  await press('[data-who="oake"] [data-who-cast="maren"] .wz-who-castname', 'Maren from the House');
  const m1 = await soft(`!!${who('maren')}`, 'Maren opened from her House');
  await sleep(900); await press('[data-who="maren"] [data-who-housego]', 'her House line');
  const m2 = await soft("!!document.querySelector('[data-who=\"oake\"][data-who-kind=\"house\"]')", 'back to the House by the House line');
  await sleep(900); await ev('document.activeElement?.blur(); null'); await app.key('ArrowRight'); await sleep(900);
  const next = await ev("document.querySelector('[data-who]')?.getAttribute('data-who')");
  await open('oake'); await press('[data-who="oake"] button.wz-cf-go', 'the Seat');
  const m3 = await soft("!!document.querySelector('[data-who=\"varn\"][data-who-kind=\"place\"]')", 'the Seat opens the Place');
  await go(`#/world/${drawer}`); await soft("!!document.querySelector('[data-world-card=\"maren\"] .wz-world-house')", 'the World room people'); await sleep(900);
  await press('[data-world-card="maren"] .wz-world-house', 'the House name in the World room');
  const m4 = await soft("!!document.querySelector('[data-who=\"oake\"][data-who-kind=\"house\"]')", 'the World room House name opens the House');
  ok('H4 its people, their House line, the Seat, the arrows and the World room’s House name all lead where they say', m1 && m2 && next === 'vell' && m3 && m4, { m1, m2, next, m3, m4 });

  await open('varn', 'hp-map'); await sleep(1400);   // the World room's door left the screen on the House
  const p1 = await ev(`(() => { const w = ${who('varn')}, fig = w.querySelector('[data-who-fig]').getBoundingClientRect(), img = w.querySelector('img.wz-who-placepic'); return { w: Math.round(fig.width), h: Math.round(fig.height), pic: !!img && getComputedStyle(img).objectFit,
    over: w.querySelector('[data-who-house-line]').textContent.trim(), name: w.querySelector('[data-who-name]').value, rows: [...w.querySelectorAll('.wz-cf-row[data-card-field]')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getAttribute('data-card-field')), asks: w.querySelector('[data-who-bio]')?.placeholder }; })()`);
  // PARKED (VISUAL-B, Dec 26; Fable: a Place is asked "What is it like?" under its name, a House keeps its own). As it stood:
  //> ok('P1 a Place: its picture 920 by 690, "Seat of Oake", its own lines', p1.w === 920 && p1.h === 690 && p1.pic === 'cover' && p1.over === 'Seat of Oake' && p1.name === 'Varn' && J(p1.rows) === J(['alsocalled', 'size', 'condition', 'terrain', 'weather', 'history']), p1);
  ok('P1 a Place: its picture 920 by 690, "Seat of Oake", its own lines', p1.w === 920 && p1.h === 690 && p1.pic === 'cover' && p1.over === 'Seat of Oake' && p1.name === 'Varn' && J(p1.rows) === J(['alsocalled', 'size', 'condition', 'terrain', 'weather', 'history']) && p1.asks === 'What is it like?', p1);
  await soft("document.querySelectorAll('.wz-who-land [data-who-place]').length >= 3 && !!document.querySelector('.wz-who-land canvas')", 'the land at the foot', 12000); await sleep(1500);
  const land = await ev(`(() => { const l = document.querySelector('[data-who-land]'), b = l.getBoundingClientRect(), me = l.querySelector('[data-me]'), m = me?.getBoundingClientRect(), name = me?.querySelector('.wz-place-name'); return { h: Math.round(b.height), places: l.querySelectorAll('[data-who-place]').length, seen: !!m && m.top >= b.top && m.bottom <= b.bottom, line: name ? getComputedStyle(name).boxShadow : null }; })()`);
  await frame('place-night-2560');
  const p5 = await ev(`(() => { const w = ${who('varn')}, c = w.querySelector('[data-who-castline]'), f = w.querySelector('[data-who-fig]'), a = c.getBoundingClientRect(), g = f.getBoundingClientRect();
    for (const [k, v] of [['--who-foot-left', '-40px'], ['--who-foot-right', '-30px'], ['--who-foot-bottom', '-20px'], ['--who-pic-under', '-42px']]) w.style.setProperty(k, v);
    const b = c.getBoundingClientRect(), h = f.getBoundingClientRect(); w.removeAttribute('style'); return [a.left - b.left, b.right - a.right, b.bottom - a.bottom, h.bottom - g.bottom].map(Math.round); })()`);
  ok('P5 a dress can run the foot wider and the picture under it', J(p5) === J([40, 30, 20, 42]), p5);
  await sleep(800);
  await press('.wz-who-land [data-who-place="abbey"]', 'another place on the land');
  const turned = await soft("!!document.querySelector('[data-who=\"abbey\"]')", 'the land turns the screen');
  await sleep(1200); await press('[data-who="abbey"] [data-who-openmap]', 'the Map mark');
  const opened = await ev('location.hash');
  ok('P2 its own Map along the foot, this place seen with the orange line, a press turns, the mark opens the Map', land.places === 3 && land.seen && /255, 15\d, 0/.test(land.line ?? '') && land.h > 300 && turned && /#\/page\/hp-map/.test(opened), { land, turned, opened });
  await open('nowhere', 'hp-loose');
  const p3 = await ev(`(() => { const w = ${who('nowhere')}, f = w.querySelector('[data-who-fig]').getBoundingClientRect(); return { land: !!w.querySelector('[data-who-land]'), ask: w.querySelector('.wz-who-noshape')?.textContent, fig: Math.round(f.height), cast: Math.round(w.querySelector('[data-who-castline]').getBoundingClientRect().height) }; })()`);
  ok('P3 a Place on no Map has no foot, and asks what she sees', !p3.land && p3.ask === 'What do you see first?' && p3.cast < 40 && p3.fig > 700, p3);

  const beside = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await boot(w, h);
    for (const [id, board] of [['oake', 'hp-cast'], ['varn', 'hp-map']]) {
      await go('#/page/hp-p1'); await sleep(900);
      await ev(`window.wrizoSplit.open('hp-p1', { entryId: ${J(`who:${board}:${id}`)} }); null`);
      await soft(`!!document.querySelector('.wz-split-who [data-who="${id}"]')`, `${id} beside her Page`); await sleep(1800);
      const m = await ev(`(() => { const w = document.querySelector('.wz-split-who [data-who="${id}"]'); if (!w) return null; const len = w.querySelector('.wz-cf-length'), row = len?.closest('.wz-cf-linked'), x = row?.querySelector('.wz-cf-icon'), edge = row?.closest('dd').getBoundingClientRect().right; const t = row?.querySelector('.wz-cf-link'), box = (e) => e.getBoundingClientRect(), narrow = w.clientWidth < 1000; return { count: len ? box(len).right <= edge + 1 && !!x && box(x).right <= edge + 1 && (!narrow || (box(len).top >= box(t).bottom - 3 && box(x).top < box(t).bottom && box(t).width >= 60)) : null, title: t ? Math.round(box(t).width) : null, head: w.closest('.wz-split-who').querySelector('.wz-link-dock-kind').textContent, cast: Math.round(w.querySelector('[data-who-castline]').getBoundingClientRect().height), land: !!w.querySelector('[data-who-land]'), people: w.querySelectorAll('[data-who-cast]').length, over: w.scrollWidth - w.clientWidth }; })()`);
      beside.push({ w, id, ...m });
      await frame(`${id}-beside-${w}`);
      await ev('window.wrizoSplit.close?.(); null'); await sleep(300);
    }
  }
  ok('P4 beside her Page: the same two layouts by the column’s width, the foot 120 and 78', beside.length === 4 && beside.every((b) => b.cast === (b.w === 2560 ? 120 : 78) && (b.id === 'oake' ? b.people === 5 : b.land) && b.head === (b.id === 'oake' ? 'House' : 'Place') && b.over <= 1 && (b.id !== 'oake' || b.count === true)), beside);

  const reads = () => ev(`(() => {
    const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const solid = (c) => c && c !== 'transparent' && !/rgba\\([^)]*,\\s*0(\\.\\d+)?\\)/.test(c);
    const under = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (solid(c)) return c; } return getComputedStyle(document.body).backgroundColor; };
    const out = [];
    for (const el of document.querySelectorAll('.wz-who *')) {
      const svg = el instanceof SVGTextElement, field = el.matches('input, textarea, select');
      const words = field ? (el.value || el.placeholder || '') : [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim();
      if (!words || el.matches('option') || el.closest('[data-kind-row], .wz-who-landsheet')) continue;
      const b = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (!b.width || !b.height || s.visibility === 'hidden') continue;
      const ink = svg ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color, ground = svg ? getComputedStyle(document.querySelector('.wz-who-cast')).backgroundColor : el.matches('.wz-who-noshape') ? getComputedStyle(el.closest('[data-who-fig]')).backgroundColor : under(el);
      const x = lum(ink), y = lum(ground);
      out.push({ words: words.slice(0, 40), ratio: Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100 });
    }
    return out; })()`);
  const rooms = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await boot(w, h);
    for (const tone of ['dark', 'light']) {
      for (const [id, board] of [['oake', 'hp-cast'], ['varn', 'hp-map']]) {
        await open(id, board); await room(tone); await sleep(900);
        const list = await reads();
        rooms.push({ w, tone, id, n: list.length, dim: list.filter((x) => x.ratio < 4.5) });
        await frame(`${id}-${tone}-${w}`);
      }
      await go('#/'); await sleep(300);
    }
  }
  ok('C1 every word reads at 4.5 to 1, night and day, at 2560 and 1366', rooms.length === 8 && rooms.every((x) => x.n > 6 && !x.dim.length), rooms.filter((x) => x.dim.length || x.n <= 6));
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nHOUSE-PLACE-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nHOUSE-PLACE-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
