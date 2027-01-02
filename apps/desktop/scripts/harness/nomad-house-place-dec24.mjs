// nomad-house-place-dec24.mjs - A HOUSE AND A PLACE IN NOMAD (NOMAD; Fable, Dec 24, 3:48 and 6:12 pm: the four drawings "yes, as drawn, all four"). The screen, its doors and its lines are VISUAL-B's and house-place-dec24.mjs
// holds them; the people, the sign and the Map here are that file's own. Here is Nomad's ground:
//   G1  the House: no paper; everybody's feet on one dune that runs from edge to edge, names and years on its sand; the sign on the moon, whole
//   G2  the Place: her picture over the ridge, and her own Map the ground under it, from edge to edge and to the window's foot; the land comes up over the picture's foot; the act's line under this place's name
//   G3  a House with no sign, a Place with no picture: the question on the moon; a Place on no Map stands on bare sand
//   G4  beside her Page, 2560 and 1366: the sign on the moon, the land under its small ridge, nothing wider than its room
//   G5  every word read at 4.5, by night and by day, at both sizes, the names on the sand and "World" on the land too
//   G0  every page and control was reached
// Verdict: `NOMAD-HOUSE-PLACE VERIFY: PASS|FAIL`. WS_FRAMES: a folder for pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('NOMAD-HOUSE-PLACE PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes'; export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['G1', 'G2', 'G3', 'G4', 'G5', 'G0'], FRAMES = process.env.WS_FRAMES || '';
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
  const press = async (sel, label) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, covered: !(top && (e === top || e.contains(top) || e.closest('g')?.contains(top))) }; })()`); if (!hit) { unreached.push(label ?? sel); return false; } if (hit.covered) unreached.push(`${label ?? sel} (covered)`); await app.mouseMove(hit.x, hit.y); await app.mouseDown(hit.x, hit.y); await app.mouseUp(hit.x, hit.y); await sleep(500); return true; };
  let drawer = '';
  const boot = async (w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    // SUCCESSOR (FIX, Jan 2: L139B's new map stands at a Place's foot where the machine can draw it (place-window-jan1 holds that one). This file reads the older map, so it asks for it by name). The old line:
//>     await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); history.replaceState(null, '', '/?reorg=1'); null");
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas', '0'); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); history.replaceState(null, '', '/?reorg=1'); null");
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
  const room = async (tone) => { await ev(`document.documentElement.setAttribute('data-room', ${J(tone)}); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === ${J(tone)}`, `the ${tone} room`, 6000); await sleep(600); };

  const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100) / 100; };
  // the moon, from the box that paints it: its middle and its half, on the screen
  const MOON = "const fig = w.querySelector('[data-who-fig]'), F = fig.getBoundingClientRect(), P = getComputedStyle(fig, '::before'), shown = P.display !== 'none' && P.content !== 'none', pw = parseFloat(P.width), ph = parseFloat(P.height), z = P.backgroundSize.split(',')[0].trim().split(/\\s+/)[0], size = z.endsWith('%') ? parseFloat(z) * pw / 100 : parseFloat(z), moon = shown ? { x: F.left + parseFloat(P.left) + pw / 2, y: F.top + parseFloat(P.top) + ph / 2, r: size / 2 } : null, on = (e) => { if (!e || !moon) return null; const r = e.getBoundingClientRect(); return { off: Math.round(Math.hypot(r.left + r.width / 2 - moon.x, r.top + r.height / 2 - moon.y)), share: Math.round(r.height / 2 / moon.r * 100) / 100 }; };";
  const clear = (c) => c === 'transparent' || /,\s*0\)$/.test(c);
  // every word, and what it lies on: its own fill, else the room's ground; on the moon and on the sand, the palest or darkest of the paint it can meet
  const READ = `(() => { const w = document.querySelector('.wz-who'), rgb = (c) => { const k = document.createElement('canvas').getContext('2d'); k.fillStyle = '#000'; k.fillStyle = c; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data]; }, over = (a, b) => a.slice(0, 3).map((v, i) => Math.round(v * a[3] / 255 + b[i] * (1 - a[3] / 255))), night = document.documentElement.getAttribute('data-nomad-room') === 'dark', base = rgb(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground').trim());
    const raw = (c) => { const k = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); k.clearRect(0, 0, 1, 1); k.fillStyle = c; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data]; };
    const under = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = raw(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 255) break; } } let g = layers.length && layers[layers.length - 1][3] === 255 ? layers.pop().slice(0, 3) : (night ? [58, 22, 26] : [234, 217, 184]); while (layers.length) g = over(layers.pop(), g); return g; };
    const out = []; for (const el of w.querySelectorAll('*')) { const svg = el instanceof SVGTextElement, field = el.matches('input, textarea, select'), words = field ? (el.value || el.placeholder || '') : [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim(); if (!words || el.matches('option') || el.closest('[data-kind-row], .wz-who-landsheet')) continue; const b = el.getBoundingClientRect(), s = getComputedStyle(el); if (!b.width || !b.height || s.visibility === 'hidden') continue;
      const ink = raw(svg ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color).slice(0, 3), ground = svg ? (night ? [180, 148, 113] : [227, 205, 162]) : el.matches('.wz-who-noshape') ? (night ? [231, 201, 154] : [251, 239, 208]) : under(el); out.push([words.slice(0, 30), ink, ground]); }
    const sign = document.querySelector('.nomad-here-word'), land = w.matches('[data-who-kind="place"]'); if (sign) out.push(['World', raw(getComputedStyle(sign).color).slice(0, 3), land ? (night ? [70, 28, 28] : [196, 168, 120]) : (night ? [180, 148, 113] : [227, 205, 162])]); return out; })()`;
  const words = [], houses = [], places = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await boot(w, h);
    for (const tone of ['dark', 'light']) {
      await open('oake'); await room(tone);
      if (!houses.length && !(await soft("!!document.querySelector('[data-who-kind=\"house\"]')", 'the House screen', 6000))) { for (const name of NAMES) ok(`${name} Nomad has no House screen on this build`, false, await ev('location.hash')); return; }
      await soft("document.querySelectorAll('[data-who-year]').length >= 3 && !!document.querySelector('img.wz-who-sign')", 'the House years and its sign'); await sleep(500);
      houses.push([w, tone, await ev(`(() => { const w = ${who('oake')}, W = w.getBoundingClientRect(); ${MOON} const sand = getComputedStyle(w, '::after'), top = W.bottom + 90 - parseFloat(sand.height), feet = [...w.querySelectorAll('[data-who-cast] > g')].map((e) => Math.round(e.getBoundingClientRect().bottom - top)), under = [...w.querySelectorAll('.wz-who-castname, .wz-who-castunder')].map((e) => e.getBoundingClientRect()), cast = w.querySelector('[data-who-castline]').getBoundingClientRect(); return { paper: [getComputedStyle(fig).backgroundColor, getComputedStyle(w.querySelector('.wz-who-cast')).backgroundColor], feet, edge: [Math.round(W.left), Math.round(innerWidth - W.right)], sand: sand.display, names: under.length, low: Math.round(Math.max(...under.map((r) => r.bottom)) - innerHeight), foot: Math.round(cast.height), sign: on(w.querySelector('img.wz-who-sign')), up: moon ? Math.round(cast.top - moon.y - moon.r) : null }; })()`)]);
      words.push([w, tone, 'oake', await ev(READ)]); await frame(`house-${w}-${tone}`);
      await open('varn', 'hp-map'); await soft("document.querySelectorAll('.wz-who-land [data-who-place]').length >= 3 && !!document.querySelector('.wz-who-land canvas') && !!document.querySelector('img.wz-who-placepic')", 'the land and the picture', 14000); await sleep(1600);
      places.push([w, tone, await ev(`(() => { const w = ${who('varn')}, l = w.querySelector('.wz-who-land').getBoundingClientRect(), p = w.querySelector('img.wz-who-placepic').getBoundingClientRect(), me = w.querySelector('[data-me] .wz-place-name'), m = me.getBoundingClientRect(), k = document.createElement('canvas').getContext('2d'); k.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--nomad-act').trim(); const act = k.fillStyle; k.fillStyle = (getComputedStyle(me).boxShadow.match(/rgba?\\([^)]*\\)/) || ['#000'])[0]; const at = document.elementFromPoint(p.left + p.width / 2, l.top - 6); return { land: [Math.round(l.left), Math.round(innerWidth - l.right), Math.round(innerHeight - l.bottom)], pic: [Math.round(p.width), Math.round(p.height)], over: Math.round(p.bottom - l.top), crest: getComputedStyle(w.querySelector('.wz-who-cast'), '::before').height, mask: getComputedStyle(w.querySelector('.wz-who-land')).maskImage !== 'none', line: k.fillStyle === act, seen: m.top > l.top + 30 && m.bottom < innerHeight - 4 && m.left > 0 && m.right < innerWidth, above: at?.className ?? '', moon: getComputedStyle(w.querySelector('[data-who-fig]'), '::before').display }; })()`)]);
      words.push([w, tone, 'varn', await ev(READ)]); await frame(`place-${w}-${tone}`);
    }
  }
  ok('G1 the House on one dune, its names on the sand, its sign on the moon', houses.length === 4 && houses.every(([w, , h]) => h && h.paper.every(clear) && h.feet.length === 5 && Math.max(...h.feet) - Math.min(...h.feet) <= 4 && h.feet.every((f) => f >= 4 && f <= 32) && h.edge.every((e) => e <= 0) && h.sand !== 'none' && h.names >= 9 && h.low <= -4 && h.foot >= (w === 2560 ? 470 : 250) && h.foot <= (w === 2560 ? 500 : 268) && h.sign && h.sign.share !== null && h.sign.off <= 4 && h.sign.share > 0.4 && h.sign.share < 0.9 && h.up >= 0), houses);
  ok('G2 the Place: her picture over the ridge, her Map the ground', places.length === 4 && places.every(([w, , p]) => p && p.land.every((v) => v <= 0) && p.pic[0] === (w === 2560 ? 920 : 432) && p.pic[1] >= (w === 2560 ? 690 : 372) && p.over >= (w === 2560 ? 32 : 20) && p.over <= 60 && parseFloat(p.crest) >= 28 && p.mask && p.line && p.seen && /placepic/.test(p.above) && p.moon === 'none'), places);

  // G3: nothing drawn yet
  const bare = []; for (const tone of ['dark', 'light']) {
    for (const [id, board] of [['vell', 'hp-cast'], ['nowhere', 'hp-loose'], ['ford', 'hp-map']]) { await open(id, board); await room(tone); await sleep(500); bare.push([id, tone, await ev(`(() => { const w = ${who(id)}; ${MOON} const q = w.querySelector('.wz-who-noshape'), before = getComputedStyle(w, '::before'); return { ask: q?.textContent, at: on(q), wide: q && moon ? Math.round(q.getBoundingClientRect().width / moon.r / 2 * 100) / 100 : null, land: !!w.querySelector('.wz-who-land'), sand: before.display !== 'none' && /data:image/.test(before.backgroundImage), foot: Math.round(w.getBoundingClientRect().bottom - parseFloat(before.bottom) - innerHeight), whole: before.backgroundSize }; })()`)]); words.push([1366, tone, id, await ev(READ)]); await frame(`${id}-1366-${tone}`); }
  }
  ok('G3 the question on the moon, and bare sand where there is no Map', bare.length === 6 && bare.every(([id, , b]) => b && b.at && b.at.off <= 6 && b.wide <= 0.9 && b.ask === (id === 'vell' ? 'What mark?' : 'What do you see first?') && b.land === (id === 'ford') && b.sand === (id !== 'ford') && (id !== 'nowhere' || (b.foot >= 0 && b.whole === '100% 100%'))), bare);

  // G4
  const beside = []; for (const [w, h] of [[2560, 1250], [1366, 768]]) { await boot(w, h); for (const tone of ['dark', 'light']) for (const [id, board] of [['oake', 'hp-cast'], ['varn', 'hp-map']]) {
    await go('#/page/hp-p1'); await sleep(900); await room(tone); await ev(`window.wrizoSplit.open('hp-p1', { entryId: ${J(`who:${board}:${id}`)} }); null`); await soft(`!!document.querySelector('.wz-split-who [data-who="${id}"]')`, `${id} beside her Page`); await sleep(1900);
    beside.push([w, tone, id, await ev(`(() => { const w = document.querySelector('.wz-split-who [data-who="${id}"]'); if (!w) return null; ${MOON} const s = w.querySelector('img.wz-who-sign')?.getBoundingClientRect(), c = getComputedStyle(w.querySelector('.wz-who-cast')); return { in: s ? [Math.round(s.top - F.top), Math.round(F.bottom - s.bottom), Math.round(s.height)] : null, held: c.position, sign: on(w.querySelector('img.wz-who-sign')), land: !!w.querySelector('.wz-who-land canvas'), cast: Math.round(w.querySelector('[data-who-castline]').getBoundingClientRect().height), wider: w.scrollWidth - w.clientWidth, pic: !!w.querySelector('img.wz-who-placepic'), moon: shown }; })()`)]); await frame(`${id}-beside-${w}-${tone}`); await ev('window.wrizoSplit.close?.(); null'); await sleep(300); } }
  ok('G4 beside her Page', beside.length === 8 && beside.every(([w, , id, b]) => b && b.cast === (w === 2560 ? 120 : 78) && b.wider <= 1 && (id === 'oake' ? b.sign && b.sign.share !== null && b.sign.off <= 4 && b.sign.share < 0.95 && b.in[0] >= 0 && b.in[1] >= 0 && b.in[2] >= 40 : b.land && b.pic && !b.moon && b.held !== 'static')), beside);

  const dim = words.flatMap(([w, tone, id, list]) => list.map(([t, a, b]) => [w, tone, id, t, ratio(a, b)]).filter((x) => x[4] < 4.5));
  ok('G5 every word read, by night and by day', words.length === 14 && words.every((x) => x[3].length > 5) && !dim.length, { dim: dim.slice(0, 14), n: words.map((x) => x[3].length) });
  ok('G0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail.slice(0, 1800)}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === NAMES.length ? 0 : 1);
console.log(failed ? `NOMAD-HOUSE-PLACE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-HOUSE-PLACE VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
