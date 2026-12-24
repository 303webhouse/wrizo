// nomad-character-dec24.mjs - THE CHARACTER SCREEN IN NOMAD (NOMAD; Fable, Dec 24, 10:15 am: "Yes: no paper"; reports/NOMAD-character-1 to 4). The screen's own roads are read by character-screen-dec24 in Machina; here, its dress:
//   N1  (2560, 1920, 1707 and 1366 wide) no paper: she and the Cast stand on the land, which runs off the window's foot; Project / World / Name stands over the sky, the sign on the sand is read, her lines start where her name does. The figure's feet are on the crest of the dune, the Cast's on the ridge, and the moon (by day the low sun) stands behind her and clear of her words
//   N2  every word reads at 4.5 to 1 on the ground it stands on, by night and by day, at 2560 and 1366, for a person with everything and for a new one
//   N3  nothing under 14 px at 2560, 11.5 at 1366; nothing green; the marks in circles; the one she is on in the orange ring
//   N4  from the World a press on the figure brings her here: she comes up over the crest and the moon with her, in 420 ms, ended by her first key; turning to another is not that; with less motion nothing moves
//   N5  by night a line of the moon's light goes round every figure; by day the Cast needs none
//   N6  the Card's small mark opens the screen; Back returns; the sign says World
//   N7  a picture of hers stands whole on its mat, inside her side of the screen
// Verdict: `NOMAD-CHARACTER VERIFY: PASS|FAIL`. WS_FRAMES: a folder for pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('NOMAD-CHARACTER PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1' });
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue, personOfKept } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes'; export { roomBox } from './studio/people/draw';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z', FRAMES = process.env.WS_FRAMES || '';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(typeof detail === 'string' ? detail : J(detail)).slice(0, 1300) });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
let n = 0;
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.02 + (n % 6) * 0.16, y: 0.02 + Math.floor((n += 1) / 6) * 0.16, w: 0.14, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const person = (id, name, words, k, fields = {}) => card(id, words ? `${name}\n${words}` : name, { cardKind: 'person', fields: { ...(k ? { portrait: k } : {}), ...fields } });
const at = (b) => ({ e: 'cs-cast', b });
const LONG = 'Aurelia Wilhelmina Margarethe of the Lower Salt Reaches';
const WORDS = 'Harbormaster of Varn. Counts every hull twice, and writes the second number down.';
const tall = kept('p', 11, 2), small = kept('p', 29, 10);
const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'parent', name: 'Parent', type: 'link', to: 'person' }, { id: 'parent2', name: 'Other Parent', type: 'link', to: 'person' }, { id: 'partner', name: 'Partner', type: 'link', to: 'person' }, { id: 'house', name: 'House', type: 'link', to: 'house' }, { id: 'born', name: 'Born', type: 'text' }, { id: 'portrait', name: 'Portrait', type: 'link' }, { id: 'bio', name: 'Biography', type: 'link', to: 'page' }]);
const HOUSE = def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]);
const cast = (photo) => [PERSON, HOUSE,
  person('maren', 'Maren Oake', WORDS, tall, { alsocalled: 'Mar, the Counter', born: 'Ledger 391', parent: at('hesper'), house: at('oake'), bio: { e: 'cs-bio' } }),
  person('jory', 'Jory Oake', 'Sails the salt barges and is never where he said.', kept('p', 11, 3), { born: 'Ledger 389', parent: at('hesper') }),
  person('hesper', 'Hesper Oake', 'Counted the hulls before Maren.', kept('h', 7, 4), { born: 'Ledger 362' }),
  person('kit', 'Kit', 'Runs errands.', small),
  person('pell', 'Sister Pell', '', null),
  person('pic', 'Odren', 'A clerk.', at('photo')),
  person('long', LONG, '', null),
  card('photo', 'A photograph', { file: photo }),
  card('oake', 'Oake\nA harbour House.', { cardKind: 'house' }),
];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]),
  card('flood', 'The flood\nMaren takes the Low Hallow people in.', { cardKind: 'event', fields: { when: 'Ledger 398' } }),
  card('missing', 'The ledger goes missing\nThe hook in the office of Maren Oake is empty.', { cardKind: 'event', fields: { when: 'Ledger 426' } })];
const PAGE1 = 'Low Water\n\nNobody argued with Mar, the Counter about a hull.\n\nIt was the first night Maren Oake did not walk the wall.';
const TOOLS = `window.gk = { rgba: (c) => { const k = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const d = k.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }, lum: (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio: (a, b) => { const [x, y] = [gk.lum(a), gk.lum(b)].sort((p, q) => q - p); return Math.round((x + .05) / (y + .05) * 100) / 100; },
  ground: (e, last) => { const up = []; for (let p = e; p; p = p.parentElement) { const c = gk.rgba(getComputedStyle(p).backgroundColor); if (c[3] > .01) up.push(c); if (c[3] > .98) break; } let g = up.length && up[up.length - 1][3] > .98 ? up.pop() : gk.rgba(getComputedStyle(document.documentElement).getPropertyValue(last || '--nomad-ground')); for (const c of up.reverse()) g = g.map((v, i) => (i < 3 ? c[i] * c[3] + v * (1 - c[3]) : 1)); return g; }, read: (e) => gk.ratio(gk.rgba(getComputedStyle(e).color), gk.ground(e)), line: (e) => { const s = getComputedStyle(e), b = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' ? gk.rgba(s.borderTopColor)[3] : 0, o = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? gk.rgba(s.outlineColor)[3] : 0; return Math.round(Math.max(b, o) * 100) / 100; }, box: (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); } }; null`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), soft = async (e, t = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(); return b.width ? { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await spot(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); await sleep(500); };
  let drawer = null;
  const boot = async (w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !document.querySelector('.wz-splash')", 30000); await soft("!!localStorage.getItem('wz.owner')", 6000);
    const added = await ev("(async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 600; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 300, 600); g.fillStyle = '#3A424B'; g.fillRect(40, 20, 220, 560); const blob = await new Promise((res) => k.toBlob(res, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'odren.png', { type: 'image/png' })); })()");
    drawer = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'cs-p1', text: ${J(PAGE1)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      window.wrizoCreateJournalPage({ id: 'cs-bio', text: 'Maren, Before the Flood', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['cs-cast', 'People', cast(added?.ref ?? 'file:none')], ['cs-time', 'Timeline', TIME]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return d.id ?? d; })()`);
    await sleep(400);
  };
  const open = async (id) => { await ev(`location.hash = '#/who/cs-cast/${id}'; null`); const there = await soft(`!!document.querySelector('[data-who="${id}"] [data-who-figure]')`, 9000); await sleep(900); await ev(TOOLS); return there; };

  // the land, the moon and the feet, as they stand on the screen. The two crests are the sheet's own curves (styles/nomad-character.css), read at her x
  const STAND = `(() => { const w = document.querySelector('.wz-who'), f = document.querySelector('[data-who-fig]'), c = document.querySelector('.wz-who-cast'), g = document.querySelector('svg.wz-who-big > g'); if (!w || !f || !c || !g) return null;
    const px = (e, p, k) => parseFloat(getComputedStyle(e, p)[k]), W = w.getBoundingClientRect(), F = f.getBoundingClientRect(), fig = g.getBoundingClientRect(), small = innerWidth < 1600;
    const bez = (a, b, c1, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c1 + t ** 3 * d, crest = (pts, x) => { let y = pts[0][1]; for (let t = 0; t <= 1; t += .002) if (bez(pts[0][0], pts[1][0], pts[2][0], pts[3][0], t) <= x) y = bez(pts[0][1], pts[1][1], pts[2][1], pts[3][1], t); return y; };
    const top = (p) => W.bottom - parseFloat(getComputedStyle(w, p).bottom) - px(w, p, 'height'), duneK = small ? 268 / 460 : 1, x = (fig.left + fig.width / 2 - W.left) / W.width * 2560;
    const dune = top('::before') + crest([[0, 58], [256, 24], [666, 24], [1075, 56]], x) * duneK;
    const stands = [...document.querySelectorAll('.wz-who-stand > g')].map((e) => e.getBoundingClientRect().bottom), ridge = top('::after') + 10 * (small ? 97 / 162 : 1);
    const bar = document.querySelector('.wz-who-host > .chrome-top'), crumb = document.querySelector('[data-who-crumb]'), host = document.querySelector('.wz-who-host').getBoundingClientRect(), name = document.querySelector('.wz-who-name').getBoundingClientRect(), row = document.querySelector('.wz-who .wz-cf-row:not([data-kind-row]) > dt'), sign = document.querySelector('.nomad-here-word') || document.querySelector('.nomad-here'), sandy = document.documentElement.getAttribute('data-nomad-room') === 'light' ? ['#E3CDA2', '#EBDBB9'] : ['#D9BE94', '#B4946F'];
    const m = { l: F.left + px(f, '::before', 'left'), w: px(f, '::before', 'width'), h: px(f, '::before', 'height'), b: F.bottom - px(f, '::before', 'bottom') }, words = document.querySelector('.wz-who-mid').getBoundingClientRect();
    return { feet: Math.round((fig.bottom - dune) * 10) / 10, cast: stands.map((b) => Math.round((b - ridge) * 10) / 10), paper: [gk.rgba(getComputedStyle(f).backgroundColor)[3], gk.rgba(getComputedStyle(c).backgroundColor)[3]], floor: [...document.querySelectorAll('.wz-who-floor, .wz-who-ground')].every((e) => getComputedStyle(e).display === 'none'),
      moon: { round: px(f, '::before', 'borderTopLeftRadius') > 0 && m.w === m.h, behind: m.l < fig.left + fig.width * .4 && m.l + m.w > fig.left + fig.width * .6, over: Math.round(dune - m.b), clear: Math.round(words.left - m.l - m.w) }, column: Math.round(words.width), start: row ? Math.round(row.getBoundingClientRect().left - name.left) : null, sand: Math.round(Math.min(host.bottom, W.bottom - parseFloat(getComputedStyle(w, '::after').bottom)) - innerHeight), top: bar && crumb ? [Number(getComputedStyle(bar).zIndex) >= 1 && getComputedStyle(bar).position !== 'static', crumb.textContent, Math.round(crumb.getBoundingClientRect().width)] : null, sign: sign ? Math.min(...sandy.map((c) => gk.ratio(gk.rgba(getComputedStyle(sign).color), gk.rgba(c)))) : null, left: Math.round(W.left), right: Math.round(innerWidth - W.right), foot: Math.round(innerHeight - W.bottom), wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight }; })()`;
  // each word against the worst of the ground it can stand on: the sky's end nearest to its own colour, with the fills between laid over it; a name in the Cast on the ridge's sand; the question on the moon
  const READ = `(() => { const day = document.documentElement.getAttribute('data-nomad-room') === 'light', sky = day ? ['#F6F1E0', '#F2E8CF'] : ['#0B0405', '#4A1C22'], sand = day ? ['#E3CDA2', '#EBDBB9'] : ['#D9BE94', '#B4946F'], moon = day ? ['#FFFEF8', '#FBEFD0'] : ['#F4EBD3', '#EFDFBF'], root = document.querySelector('.wz-who'), out = [];
    const over = (e, base) => { const up = []; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = gk.rgba(getComputedStyle(p).backgroundColor); if (c[3] > .01) up.push(c); if (c[3] > .98) break; } let g = up.length && up[up.length - 1][3] > .98 ? up.pop() : gk.rgba(base); for (const c of up.reverse()) g = g.map((v, i) => (i < 3 ? c[i] * c[3] + v * (1 - c[3]) : 1)); return g; };
    for (const el of root.querySelectorAll('*')) { const svgText = el instanceof SVGTextElement, field = el.matches('input, textarea, select'), own = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim(), words = field ? (el.value || el.placeholder || el.selectedOptions?.[0]?.textContent || '') : own;
      if (!words || el.matches('option, .wz-who-initial, .wz-who-letter, .wz-who-kin-initial') || el.closest('[data-kind-row]')) continue; const b = el.getBoundingClientRect(), s = getComputedStyle(el); if (!b.width || !b.height || s.visibility === 'hidden') continue; if (field && b.height < 4) continue;
      const ink = gk.rgba(svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color), grounds = (el.matches('.wz-who-castname') ? sand : el.matches('.wz-who-shape') ? moon : sky).map((c) => (svgText ? gk.rgba(c) : over(el, c))); let size = parseFloat(s.fontSize); if (svgText) { const v = el.ownerSVGElement.viewBox.baseVal; if (v && v.width) size *= el.ownerSVGElement.getBoundingClientRect().width / v.width; }
      out.push([words.slice(0, 26), Math.min(...grounds.map((g) => gk.ratio(ink, g))), Math.round(size * 10) / 10]); } return out; })()`;
  const LOOK = `(() => { const act = gk.rgba(getComputedStyle(document.documentElement).getPropertyValue('--nomad-act')), green = (c) => c[3] > .04 && c[1] > c[0] + 25 && c[1] > c[2] + 25, all = [...document.querySelectorAll('.wz-who, .wz-who *')].filter((e) => !e.closest('svg, .wz-dice-tray') && e.getBoundingClientRect().width > 0), me = document.querySelector('.wz-who-kin.me .wz-who-kinframe');
    return { green: all.filter((e) => { const s = getComputedStyle(e); return green(gk.rgba(s.color)) || green(gk.rgba(s.backgroundColor)) || (s.textDecorationLine !== 'none' && green(gk.rgba(s.textDecorationColor))); }).map((e) => e.className).slice(0, 5), marks: [...document.querySelectorAll('.wz-who-tool')].map((e) => getComputedStyle(e).borderTopLeftRadius), ring: me ? gk.rgba(getComputedStyle(me).outlineColor).slice(0, 3).join() === act.slice(0, 3).join() && getComputedStyle(me).outlineStyle === 'solid' : null, big: getComputedStyle(document.querySelector('svg.wz-who-big > g') || document.body).filter !== 'none', cast: [...document.querySelectorAll('.wz-who-stand > g')].map((e) => getComputedStyle(e).filter !== 'none') }; })()`;

  const lands = [], reads = [], looks = []; let first = true;
  for (const [w, h] of [[2560, 1250], [1366, 768], [1920, 970], [1707, 830]]) {
    await boot(w, h);
    for (const room of ['dark', 'light']) { await turn(room); for (const id of ['maren', 'pell']) { const there = await open(id); if (first && !there) { for (const x of ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7']) ok(`${x} there is no Character screen in Nomad`, false, await ev('location.hash')); return; } first = false; if (id === 'maren') { await soft("document.querySelectorAll('.wz-who .wz-said-line').length > 0", 8000); lands.push([w, room, await ev(STAND)]); looks.push([w, room, await ev(LOOK)]); } const list = await ev(READ); reads.push([w, room, id, list.length, list.filter((x) => x[1] < 4.5), list.filter((x) => x[2] < (w >= 1600 ? 14 : 11.5) - .01)]); await frame(`${id}-${w}-${room}`); } }
  }
  ok('N1 no paper: her feet on the dune, the Cast on the ridge, the moon behind her', lands.every(([, , s]) => s && Math.abs(s.feet) <= 8 && s.cast.length >= 4 && s.cast.every((d) => Math.abs(d) <= 8) && s.paper.every((a) => a === 0) && s.floor && s.moon.round && s.moon.behind && s.moon.over > 0 && s.moon.clear >= 0 && s.left <= 1 && s.right <= 1 && s.wide <= 0 && s.tall <= 0 && s.sand >= 0 && s.column >= 480 && Math.abs(s.start) <= 1 && s.top && s.top[0] && s.top[1] === 'Maren Oake' && s.top[2] > 20 && s.sign >= 4.5), lands);
  ok('N2 every word reads at 4.5', reads.length === 16 && reads.every((x) => x[3] > 8 && !x[4].length), reads.filter((x) => x[4].length || x[3] <= 8).map((x) => [x[0], x[1], x[2], x[3], x[4]]));
  ok('N3 no small words, no green, marks in circles, the orange ring', reads.every((x) => !x[5].length) && looks.every(([, , l]) => l && !l.green.length && l.marks.length === 3 && l.marks.every((m) => m === '50%') && l.ring === true), { small: reads.filter((x) => x[5].length).map((x) => [x[0], x[2], x[5]]), looks });
  ok('N5 the moon’s light round every figure by night, by day round her alone', looks.every(([, room, l]) => l && l.big && l.cast.length >= 4 && l.cast.every((c) => c === (room === 'dark'))), looks.map(([w, room, l]) => [w, room, l?.big, l?.cast]));

  // N4, N6: from the World, by the figure
  const MOVES = "document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.wz-who, [data-who-ghost]')).map((a) => [a.effect.pseudoElement || a.effect.target.tagName, a.effect.getTiming().duration])", WORLD = `location.hash = '#/world/${drawer}'; null`, FIG = '[data-world-card="jory"] .wz-world-portrait';
  const toWorld = async () => { await ev(WORLD); await soft(`!!document.querySelector(${J(FIG)})`, 12000); await sleep(1500); };
  const enter = async () => { const p = await spot(FIG); if (!p) return null; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); return ev(`(async () => { for (let i = 0; i < 90; i += 1) { await new Promise((r) => requestAnimationFrame(r)); const m = ${MOVES}; if (m.length) return m; } return []; })()`); };
  await turn('dark'); await toWorld(); const rise = await enter(); await frame('rise'); await sleep(700); const still = await ev(MOVES), here = await ev("document.querySelector('.nomad-here')?.textContent ?? null");
  await press('[data-who-back]', 900); const back = await ev('location.hash'); await toWorld(); await enter(); await app.key('Shift'); await sleep(60); const cut = await ev(MOVES); await sleep(500);
  await press('[data-who-cast="maren"] .wz-who-castname', 60); const turned = await ev(MOVES); await sleep(600);
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await toWorld(); const calm = await enter(); await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  ok('N4 she comes up over the crest with the moon; a key ends it; less motion, none', rise && rise.some((m) => m[0] === '::before' && m[1] === 420) && rise.some((m) => m[0].toLowerCase() === 'svg' && m[1] === 420) && !still.length && !cut.length && !turned.some((m) => m[0] === '::before') && calm && !calm.length, { rise, still, cut, turned, calm });
  await open('maren'); await press('.nomad-here', 900); const rail = await ev("(() => { const b = [...document.querySelectorAll('.wz-reorg-rail button')].filter((e) => e.getBoundingClientRect().width > 0)[0]; if (!b) return null; const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === b || b.contains(h)); })()"); await frame('rail-1366'); await app.key('Escape'); await sleep(400);
  await ev("location.hash = '#/page/cs-cast'; null"); await soft("!!document.querySelector('.board-box[data-box-id=\"maren\"]')", 12000); await sleep(1300); const q = await spot('.board-box[data-box-id="maren"]'); if (q) await app.doubleClick(q.x, q.y); await soft("!!document.querySelector('[role=\"dialog\"] [data-card-full]')", 8000); const mark = await press('[role="dialog"] [data-card-full]', 1200), through = await ev("!!document.querySelector('[data-who=\"maren\"]')");
  ok('N6 the Card’s mark opens it, Back returns, the sign says World', mark && through && rail && back === `#/world/${drawer}` && /world/i.test(here || ''), { mark, through, rail, back, here });

  // N7
  const pics = []; for (const room of ['dark', 'light']) { await turn(room); await open('pic'); await soft("!!document.querySelector('img.wz-who-picture')?.naturalHeight", 9000); await sleep(400); pics.push(await ev("(() => { const i = document.querySelector('img.wz-who-picture'), f = document.querySelector('[data-who-fig]').getBoundingClientRect(); if (!i) return null; const r = i.getBoundingClientRect(), s = getComputedStyle(i), pad = parseFloat(s.paddingLeft); return { shape: Math.round((r.width - 2 * pad) / (r.height - 2 * pad) * 100) / 100, own: Math.round(i.naturalWidth / i.naturalHeight * 100) / 100, pad, inside: r.left >= f.left && r.right <= f.right && r.top >= f.top - 1, mid: Math.round(r.left + r.width / 2 - f.left - f.width / 2) }; })()")); await frame(`pic-1366-${room}`); }
  ok('N7 a picture of hers, whole, on its mat', pics.every((p) => p && Math.abs(p.shape - p.own) <= 0.03 && p.pad > 4 && p.inside && Math.abs(p.mid) <= 2), pics);
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 7 ? 0 : 1);
console.log(failed ? `NOMAD-CHARACTER VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-CHARACTER VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
