// house-place-themes-dec24.mjs - A HOUSE AND A PLACE IN ARBOR AND FLUX (POLISH; Fable, Dec 24, 8:06 pm: "Arbor and Flux are yours to dress"). The screen, its doors and its lines are VISUAL-B's and house-place-dec24.mjs
// holds them; the people, the sign and the Map here are that file's own (by way of NOMAD's copy). Here are the two dresses' grounds, at 2560, 1920 and 1366, Arbor by night and by day:
//   T1  the House: the screen is there; five stand on one line, their feet on the floor the dress draws; the foot is its row of 500, 360 and 268, less the look's own air over it (30 at most, as house-place-dec24 H2 allows)
//   T2  the Place: her picture 920, 660 and 432 wide and 4 by 3 or taller, her own Map along the foot with its mark that opens it
//   T3  a House with no sign, a Place on no Map: the question stands on the sheet, and there is no land
//   T4  beside her Page, 2560 and 1366: the foot 120 and 78 high, nothing wider than its room
//   T5  every word read at 4.5 to 1 on the ground it stands on (the Map's own names are MAPS's and are not read here)
//   T0  every page and control was reached
// Run: node scripts/harness/house-place-themes-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('HOUSE-PLACE-THEMES PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes'; export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T0'], FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const checks = [], unreached = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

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
  const boot = async (theme, w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    // SUCCESSOR (FIX, Jan 2: L139B's new map stands at a Place's foot where the machine can draw it (place-window-jan1 holds that one). This file reads the older map, so it asks for it by name). The old line:
//>     await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas', '0'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', ${J(theme)}); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !document.querySelector('.wz-splash')", 'the seams', 30000);
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const pic = (paint) => ev(`(async () => { const k = document.createElement('canvas'); k.width = 400; k.height = 300; const g = k.getContext('2d'); ${paint} const blob = await new Promise((res) => k.toBlob(res, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'p.png', { type: 'image/png' })); })()`);
    const crest = await pic("g.fillStyle = '#5B7F8D'; g.beginPath(); g.moveTo(90, 20); g.lineTo(310, 20); g.lineTo(310, 170); g.quadraticCurveTo(200, 300, 90, 170); g.fill(); g.fillStyle = '#F7F3E8'; g.beginPath(); g.arc(200, 110, 56, 0, 7); g.fill(); g.fillRect(186, 150, 28, 70);");
    const view = await pic("g.fillStyle = '#B9CCCB'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#4A7583'; g.fillRect(0, 170, 400, 130); g.fillStyle = '#C7543F'; for (let i = 0; i < 6; i += 1) g.fillRect(190 + i * 34, 100 + (i % 2) * 20, 28, 80);");
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Draft One', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'hp-p1', text: ${J(PAGE1)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      window.wrizoCreateJournalPage({ id: 'hp-hist', text: 'The Oakes, Before the Wall\\n\\nThey counted boats before there were any.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['hp-cast', 'People', cast(crest?.ref ?? 'file:none')], ['hp-map', 'The Salt Coast', map(view?.ref ?? 'file:none')], ['hp-loose', 'Loose', LOOSE], ['hp-time', 'Timeline', TIME]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return true; })()`);
    await sleep(500);
  };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`); await soft(`document.documentElement.getAttribute('data-arbor2-room') === ${J(room)}`, `Arbor's ${room}`, 6000); await sleep(600); };
  // each word against the worst of the ground it can stand on: the room's two ends, the sheet's, the foot's, with the fills between laid over (character-themes-dec24's reader, its grounds)
  // SUCCESSOR (Fable, Jan 1, 2027: Upload, Draw, Silhouettes and Faces stand in the floor of the sheet now; in Arbor that is paper by night too, and in Flux at 1366 the floor is 64 deep, not 46). The old line, verbatim:
  //> const GROUNDS = { 'plateau-night': { room: ['#0A0503', '#241710'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#F3E8CB', '#E6D4AA'] }, 'plateau-day': { room: ['#F7F1E1', '#C9C5AA'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#F3E8CB', '#E6D4AA'] }, flux: { room: ['#04080F', '#0F1F30'], plate: ['#030A12', '#14506E'], names: ['#040B14', '#0D3349'] } };
  const GROUNDS = { 'plateau-night': { paper: true, room: ['#0A0503', '#241710'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#F3E8CB', '#E6D4AA'] }, 'plateau-day': { paper: true, room: ['#F7F1E1', '#C9C5AA'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#F3E8CB', '#E6D4AA'] }, flux: { room: ['#04080F', '#0F1F30'], plate: ['#030A12', '#14506E'], names: ['#040B14', '#0D3349'] } };
  // SUCCESSOR (the same): a line inside the text below, where no comment may stand. The old one, verbatim:
  //> const ink = rgba(svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color).slice(0, 3), grounds = (el.matches('.wz-who-castname, .wz-who-castunder') ? G.names : el.matches('.wz-who-noshape, .wz-who-shape') ? G.plate : G.room).map((c) => (svgText ? rgba(c) : over(el, c))); out.push([words.slice(0, 26), Math.min(...grounds.map((q) => ratio(ink, q)))]); } return out; })()`;
  const READ = (g) => `(() => { const G = ${J(g)}, root = document.querySelector('.wz-who'), out = [], k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = (c) => { const [r, g2, b] = c.map((v) => { const y = v / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g2 + 0.0722 * b; };
    const ratio = (a, b) => { const p = lum(a), q = lum(b); return Math.round(((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05)) * 100) / 100; };
    const over = (e, base) => { const up = []; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c[3] > .01) up.push(c); if (c[3] > .98) break; } let g2 = up.length && up[up.length - 1][3] > .98 ? up.pop() : rgba(base); for (const c of up.reverse()) g2 = g2.map((v, i) => (i < 3 ? c[i] * c[3] + v * (1 - c[3]) : 1)); return g2; };
    for (const el of root.querySelectorAll('*')) { const svgText = el instanceof SVGTextElement, field = el.matches('input, textarea, select'), own = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim(), words = field ? (el.value || el.placeholder || el.selectedOptions?.[0]?.textContent || '') : own;
      if (!words || el.matches('option, .wz-who-initial, .wz-who-letter, .wz-who-kin-initial') || el.closest('[data-kind-row], .wz-who-land')) continue; const b = el.getBoundingClientRect(), s = getComputedStyle(el); if (!b.width || !b.height || s.visibility === 'hidden') continue;
      const ink = rgba(svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color).slice(0, 3), grounds = (el.matches('.wz-who-castname, .wz-who-castunder') ? G.names : el.matches('.wz-who-noshape, .wz-who-shape') || (G.paper && el.closest('.wz-who-doors')) ? G.plate : G.room).map((c) => (svgText ? rgba(c) : over(el, c))); out.push([words.slice(0, 26), Math.min(...grounds.map((q) => ratio(ink, q)))]); } return out; })()`;

  const words = [], houses = [], places = [], bare = [], beside = [];
  for (const theme of ['plateau', 'flux']) {
    for (const [w, h, footH, picW, picH] of [[2560, 1250, 500, 920, 690], [1920, 970, 360, 660, 496], [1366, 768, 268, 432, 372]]) {
      await boot(theme, w, h);
      for (const room of theme === 'plateau' ? ['night', 'day'] : ['night']) {
        const G = GROUNDS[theme === 'plateau' ? `plateau-${room}` : 'flux'], at = [theme, w, room];
        await open('oake'); if (theme === 'plateau') await turn(room);
        await soft("!!document.querySelector('[data-who-kind=\"house\"] img.wz-who-sign') && document.querySelectorAll('.wz-who-stand').length >= 5", 'the House, its sign and its people'); await sleep(700);
        houses.push([...at, footH, await ev(`(() => { const w = ${who('oake')}; if (!w) return null; const c = w.querySelector('.wz-who-cast'), C = c.getBoundingClientRect(), floor = parseFloat(getComputedStyle(c).getPropertyValue('--floor')), line = C.bottom - floor; return { foot: Math.round(C.height + parseFloat(getComputedStyle(c).marginTop)), feet: [...w.querySelectorAll('.wz-who-stand > g')].map((e) => Math.round(e.getBoundingClientRect().bottom - line)), wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight }; })()`)]);
        words.push([...at, 'oake', await ev(READ(G))]); await frame(`house-${theme}-${w}-${room}`);
        await open('varn', 'hp-map'); await soft("document.querySelectorAll('.wz-who-land [data-who-place]').length >= 3 && !!document.querySelector('.wz-who-land canvas') && !!document.querySelector('img.wz-who-placepic')", 'the land and the picture', 14000); await sleep(1600);
        places.push([...at, picW, picH, await ev(`(() => { const w = ${who('varn')}; if (!w) return null; const p = w.querySelector('img.wz-who-placepic')?.getBoundingClientRect(), l = w.querySelector('.wz-who-land')?.getBoundingClientRect(); return { pic: p ? [Math.round(p.width), Math.round(p.height)] : null, land: l ? [Math.round(l.width), Math.round(l.height)] : null, open: !!w.querySelector('[data-who-openmap]'), wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight }; })()`)]);
        words.push([...at, 'varn', await ev(READ(G))]); await frame(`place-${theme}-${w}-${room}`);
        for (const [id, board] of [['vell', 'hp-cast'], ['nowhere', 'hp-loose']]) { await open(id, board); await sleep(400); bare.push([...at, id, await ev(`(() => { const w = ${who(id)}; return w ? { ask: w.querySelector('.wz-who-noshape')?.textContent ?? null, land: !!w.querySelector('.wz-who-land') } : null; })()`)]); words.push([...at, id, await ev(READ(G))]); if (id === 'vell') await frame(`bare-${theme}-${w}-${room}`); }
      }
      if (w !== 1920) for (const [id, board] of [['oake', 'hp-cast'], ['varn', 'hp-map']]) {
        await go('#/page/hp-p1'); await sleep(900); await ev(`window.wrizoSplit.open('hp-p1', { entryId: ${J(`who:${board}:${id}`)} }); null`); await soft(`!!document.querySelector('.wz-split-who [data-who="${id}"]')`, `${id} beside her Page`); await sleep(1900);
        beside.push([theme, w, id, await ev(`(() => { const w = document.querySelector('.wz-split-who [data-who="${id}"]'); if (!w) return null; return { cast: Math.round(w.querySelector('.wz-who-cast').getBoundingClientRect().height), wider: w.scrollWidth - w.clientWidth }; })()`)]); await frame(`beside-${theme}-${id}-${w}`);
      }
    }
  }
  const off = houses.filter((x) => { const h = x[4]; return !h || h.foot > x[3] || h.foot < x[3] - 30 || h.feet.length !== 5 || Math.max(...h.feet) - Math.min(...h.feet) > 4 || h.feet.some((f) => Math.abs(f) > 14) || h.wide > 0 || h.tall > 0; });
  ok('T1 the House: five on one line, their feet on the floor, the foot 500, 360 and 268 high', houses.length === 9 && !off.length, { off: off.slice(0, 4), n: houses.length });
  const offP = places.filter((x) => { const p = x[5]; return !p || !p.pic || Math.abs(p.pic[0] - x[3]) > 2 || p.pic[1] < x[4] - 2 || !p.land || p.land[1] < 120 || !p.open || p.wide > 0 || p.tall > 0; });
  ok('T2 the Place: her picture at its size and her Map along the foot', places.length === 9 && !offP.length, { off: offP.slice(0, 4), n: places.length });
  const offB = bare.filter((x) => !x[4] || !x[4].ask || x[4].land);
  ok('T3 nothing drawn: the question on the sheet, and no land', bare.length === 18 && !offB.length, { off: offB.slice(0, 4), n: bare.length });
  const offS = beside.filter(([, w, , b]) => !b || b.cast !== (w === 2560 ? 120 : 78) || b.wider > 1);
  ok('T4 beside her Page: the foot 120 and 78, nothing wider than its room', beside.length === 8 && !offS.length, { off: offS.slice(0, 4), n: beside.length });
  const dim = words.flatMap((x) => (x[4] ?? []).filter(([, q]) => q < 4.5).map(([t, q]) => [x[0], x[1], x[2], x[3], t, q]));
  ok('T5 every word read at 4.5 to 1', words.length === 36 && words.every((x) => x[4] && x[4].length > 3) && !dim.length, { dim: dim.slice(0, 14), n: words.length });
  ok('T0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}  ${c.pass ? '' : c.detail.slice(0, 1800)}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === NAMES.length ? 0 : 1);
console.log(failed ? `HOUSE-PLACE-THEMES VERIFY: FAIL (${failed} of ${checks.length})` : `HOUSE-PLACE-THEMES VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
