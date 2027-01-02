// character-themes-dec24.mjs - THE CHARACTER SCREEN IN ARBOR AND FLUX (Fable, Dec 24, 10:36 am; fable-orders/character-themes-dec24). The screen's own roads are read by character-screen-dec24 in Machina and its Nomad dress by
// nomad-character-dec24; here, the two dresses of styles/arbor-character.css and styles/flux-character.css, at 2560 x 1250, 1920 x 970 and 1366 x 768:
//   T1  her feet stand on the floor the sheet draws, and the Cast's on the shelf (Arbor) or the wire (Flux); nothing leaves the window
//   T2  every word reads at 4.5 to 1 on the ground it stands on: Arbor by night and by day, Flux; for a person with everything and for a new one
//   T3  nothing under 14 px at 2560 and 1920, 11.5 at 1366
//   T4  a 1920 window is no narrow column: her name stands on one line, the middle is 440 px wide or more, and the family's names are whole
//   T5  the tray's own buttons are whole inside the place where the Cast stood, at all three sizes
//   T6  an event named after her counts for her, though the event's own name is the longer
//   T7  one orange: the one she is on, in the family and in the Cast, and nobody else
//   T8  the Card's small mark opens it in both themes, and Back returns
// Verdict: `CHARACTER-THEMES VERIFY: PASS|FAIL`. WS_FRAMES: a folder for pictures.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('CHARACTER-THEMES PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'error' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z', FRAMES = process.env.WS_FRAMES || '';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(typeof detail === 'string' ? detail : J(detail)).slice(0, 1500) });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
let n = 0;
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.02 + (n % 6) * 0.16, y: 0.02 + Math.floor((n += 1) / 6) * 0.16, w: 0.14, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const person = (id, name, words, k, fields = {}) => card(id, words ? `${name}\n${words}` : name, { cardKind: 'person', fields: { ...(k ? { portrait: k } : {}), ...fields } });
const at = (b) => ({ e: 'ct-cast', b });
const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'parent', name: 'Parent', type: 'link', to: 'person' }, { id: 'parent2', name: 'Other Parent', type: 'link', to: 'person' }, { id: 'partner', name: 'Partner', type: 'link', to: 'person' }, { id: 'house', name: 'House', type: 'link', to: 'house' }, { id: 'born', name: 'Born', type: 'text' }]);
const CAST = [PERSON, def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]),
  person('maren', 'Maren Oake', 'Harbormaster of Varn. Counts every hull twice, and writes the second number down.', kept('p', 11, 2), { alsocalled: 'the Counter', born: 'Ledger 391', parent: at('hesper'), house: at('oake') }),
  person('jory', 'Jory Oake', 'Sails the salt barges.', kept('p', 11, 3), { born: 'Ledger 389', parent: at('hesper') }),
  person('hesper', 'Hesper Oake', 'Counted the hulls before her.', kept('h', 7, 4), { born: 'Ledger 362' }),
  person('kit', 'Kit', 'Runs errands.', kept('p', 29, 10)),
  person('pell', 'Sister Pell', '', null),
  card('oake', 'Oake\nA harbour House.', { cardKind: 'house' })];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]),
  card('takes', 'Maren takes the harbour\nThe office key changes hands.', { cardKind: 'event', fields: { when: 'Ledger 412' } }),
  card('flood', 'The flood\nThe low streets go under.', { cardKind: 'event', fields: { when: 'Ledger 398' } })];
const PAGE = 'Low Water\n\nNobody argued with the Counter about a hull.\n\nIt was the first night Maren Oake did not walk the wall.';
const TOOLS = `window.gk = { rgba: (c) => { const k = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); k.fillStyle = c; k.fillRect(0, 0, 1, 1); const d = k.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }, lum: (c) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio: (a, b) => { const [x, y] = [gk.lum(a), gk.lum(b)].sort((p, q) => q - p); return Math.round((x + .05) / (y + .05) * 100) / 100; } }; null`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), soft = async (e, t = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const spot = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(); return b.width ? { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await spot(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const boot = async (theme, w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000); await soft("!!localStorage.getItem('wz.owner')", 6000);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'ct-p1', text: ${J(PAGE)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['ct-cast', 'People', CAST], ['ct-time', 'Timeline', TIME]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); })(); null`);
    await sleep(400);
  };
  const turn = async (room) => { await ev(`document.documentElement.setAttribute('data-room', '${room === 'day' ? 'light' : 'dark'}'); null`); await soft(`document.documentElement.getAttribute('data-arbor2-room') === '${room}'`, 6000); await sleep(500); };
  const open = async (id) => { await ev(`location.hash = '#/who/ct-cast/${id}'; null`); const there = await soft(`!!document.querySelector('[data-who="${id}"] [data-who-figure]')`, 9000); await sleep(900); await ev(TOOLS); return there; };

  // where she stands, and where the Cast do: the ground line of the large drawing against the line the sheet draws, the names' strip against the shelf's or the wire's own height
  const STAND = `(() => { const f = document.querySelector('[data-who-fig]'), s = document.querySelector('.wz-who-stage'), g = document.querySelector('svg.wz-who-big > g'), c = document.querySelector('.wz-who-cast'), m = document.querySelector('.wz-who-mid'), w = document.querySelector('.wz-who'); if (!f || !s || !g || !c) return null;
    const F = f.getBoundingClientRect(), S = s.getBoundingClientRect(), G = g.getBoundingClientRect(), C = c.getBoundingClientRect(), big = innerWidth >= 1600, arbor = document.documentElement.dataset.theme === 'plateau';
    // SUCCESSOR (Fable, Jan 1, 2027: Upload, Draw, Silhouettes and Faces stand in the floor of the sheet now; in Arbor that is paper by night too, and in Flux at 1366 the floor is 64 deep, not 46). The old line, verbatim:
    //> const floor = arbor ? S.top + (big ? 8 : 5) : F.bottom - (big ? 118 : 46), names = big ? 48 : 34, line = C.bottom - names;
    const floor = arbor ? S.top + (big ? 8 : 5) : F.bottom - (big ? 118 : 64), names = big ? 48 : 34, line = C.bottom - names;
    const name = document.querySelector('[data-who-name]'), lines = name ? Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight)) : 0, M = m.getBoundingClientRect();
    return { feet: Math.round((G.bottom - floor) * 10) / 10, cast: [...document.querySelectorAll('.wz-who-stand > g')].map((e) => Math.round((e.getBoundingClientRect().bottom - line) * 10) / 10), inside: [G.left - F.left, F.right - G.right, G.top - F.top].map(Math.round), wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight, foot: Math.round(innerHeight - C.bottom), lines, mid: Math.round(M.width), side: (() => { const e = document.querySelector('.wz-who-mid'); return e.scrollWidth - e.clientWidth; })(), family: [...document.querySelectorAll('.wz-who-kin')].map((e) => Math.round(M.bottom - e.getBoundingClientRect().bottom)) }; })()`;
  // each word against the worst of the ground it can stand on: the room's two ends, the plate's, the shelf's or the wire's, with the fills between laid over
  // SUCCESSOR (Fable, Jan 1, 2027: Upload, Draw, Silhouettes and Faces stand in the floor of the sheet now; in Arbor that is paper by night too, and in Flux at 1366 the floor is 64 deep, not 46). The old line, verbatim:
  //> const GROUNDS = { 'plateau-night': { room: ['#0A0503', '#241710'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#5E3E29', '#2B1A10'] }, 'plateau-day': { room: ['#F7F1E1', '#C9C5AA'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#80583A', '#553822'] }, flux: { room: ['#04080F', '#0F1F30'], plate: ['#030A12', '#14506E'], names: ['#040B14', '#0D3349'] } };
  const GROUNDS = { 'plateau-night': { paper: true, room: ['#0A0503', '#241710'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#5E3E29', '#2B1A10'] }, 'plateau-day': { paper: true, room: ['#F7F1E1', '#C9C5AA'], plate: ['#F5ECD3', '#D6BF8D'], names: ['#80583A', '#553822'] }, flux: { room: ['#04080F', '#0F1F30'], plate: ['#030A12', '#14506E'], names: ['#040B14', '#0D3349'] } };
  const READ = (g) => `(() => { const G = ${J(g)}, root = document.querySelector('.wz-who'), out = [];
    const over = (e, base) => { const up = []; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = gk.rgba(getComputedStyle(p).backgroundColor); if (c[3] > .01) up.push(c); if (c[3] > .98) break; } let g = up.length && up[up.length - 1][3] > .98 ? up.pop() : gk.rgba(base); for (const c of up.reverse()) g = g.map((v, i) => (i < 3 ? c[i] * c[3] + v * (1 - c[3]) : 1)); return g; };
    for (const el of root.querySelectorAll('*')) { const svgText = el instanceof SVGTextElement, field = el.matches('input, textarea, select'), own = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim(), words = field ? (el.value || el.placeholder || el.selectedOptions?.[0]?.textContent || '') : own;
      if (!words || el.matches('option, .wz-who-initial, .wz-who-letter, .wz-who-kin-initial') || el.closest('[data-kind-row]')) continue; const b = el.getBoundingClientRect(), s = getComputedStyle(el); if (!b.width || !b.height || s.visibility === 'hidden') continue;
      // SUCCESSOR (Fable, Jan 1, 2027: Upload, Draw, Silhouettes and Faces stand in the floor of the sheet now; in Arbor that is paper by night too, and in Flux at 1366 the floor is 64 deep, not 46). The old line, verbatim:
      //> const ink = gk.rgba(svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color), grounds = (el.matches('.wz-who-castname') ? G.names : el.matches('.wz-who-shape') ? G.plate : G.room).map((c) => (svgText ? gk.rgba(c) : over(el, c))); let size = parseFloat(s.fontSize); if (svgText) { const v = el.ownerSVGElement.viewBox.baseVal; if (v && v.width) size *= el.ownerSVGElement.getBoundingClientRect().width / v.width; }
      const ink = gk.rgba(svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color), grounds = (el.matches('.wz-who-castname') ? G.names : el.matches('.wz-who-shape') || (G.paper && el.closest('.wz-who-doors')) ? G.plate : G.room).map((c) => (svgText ? gk.rgba(c) : over(el, c))); let size = parseFloat(s.fontSize); if (svgText) { const v = el.ownerSVGElement.viewBox.baseVal; if (v && v.width) size *= el.ownerSVGElement.getBoundingClientRect().width / v.width; }
      out.push([words.slice(0, 26), Math.min(...grounds.map((g) => gk.ratio(ink, g))), Math.round(size * 10) / 10]); } return out; })()`;
  const ORANGE = `(() => { const o = (c) => { const [r, g, b, a] = gk.rgba(c); return a > .5 && r > 220 && g > 110 && g < 190 && b < 60; }; return { kin: [...document.querySelectorAll('.wz-who-kin')].filter((e) => { const s = getComputedStyle(e.querySelector('.wz-who-kinframe')); return o(s.borderTopColor) && parseFloat(s.borderTopWidth) > 0 || /255, 15[0-9], 0/.test(s.boxShadow); }).map((e) => e.classList.contains('me')), bars: [...document.querySelectorAll('.wz-who-onbar')].map((e) => [e.closest('[data-who-cast]').dataset.whoCast, o(getComputedStyle(e).fill)]) }; })()`;

  const stands = [], reads = [], trays = [], oranges = [], years = [], doors = []; let dressed = true;
  for (const theme of ['plateau', 'flux']) for (const [w, h] of [[2560, 1250], [1920, 970], [1366, 768]]) {
    if (!dressed) break;
    await boot(theme, w, h);
    for (const room of theme === 'plateau' ? ['night', 'day'] : ['night']) {
      if (theme === 'plateau') await turn(room);
      for (const id of ['maren', 'pell']) {
        const there = await open(id); if (!there) { dressed = false; break; }
        if (id === 'maren') { await soft("document.querySelectorAll('.wz-who .wz-said-line').length > 0", 8000); const s = await ev(STAND); stands.push([theme, w, room, s]); oranges.push([theme, w, await ev(ORANGE)]); years.push([theme, w, await ev("[...document.querySelectorAll('[data-who-year]')].map((e) => e.dataset.whoYear)")]); }
        const list = await ev(READ(GROUNDS[theme === 'plateau' ? `plateau-${room}` : 'flux'])); reads.push([theme, w, room, id, list.length, list.filter((x) => x[1] < 4.5), list.filter((x) => x[2] < (w >= 1600 ? 14 : 11.5) - .01)]);
        await frame(`${theme}-${id}-${w}-${room}`);
      }
      if (!dressed) break;
    }
    if (!dressed) break;
    await open('maren'); await press('[data-who-sil]', 600); await soft("document.querySelectorAll('.wz-who-tray .wz-dice-end button').length > 1", 9000); await sleep(900);
    trays.push([theme, w, await ev("(() => { const c = document.querySelector('.wz-who-cast, .wz-who-tray'), b = (document.querySelector('.wz-who-cast') || c)?.getBoundingClientRect(), all = [...document.querySelectorAll('.wz-who-tray .wz-dice-end button, .wz-who-tray .wz-dice-end select')].filter((e) => e.getBoundingClientRect().width > 0); return b && { n: all.length, cut: all.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > b.bottom + .5 || r.top < b.top - .5; }).map((e) => e.textContent || e.getAttribute('aria-label')) }; })()")]);
    await frame(`${theme}-tray-${w}`);
    if (w === 2560) {
      await ev("location.hash = '#/page/ct-cast'; null"); await soft("!!document.querySelector('.board-box[data-box-id=\"maren\"]')", 12000); await sleep(1300);
      const q = await spot('.board-box[data-box-id="maren"]'); if (q) await app.doubleClick(q.x, q.y); await soft("!!document.querySelector('[role=\"dialog\"] [data-card-full]')", 8000);
      const mark = await press('[role="dialog"] [data-card-full]', 1200), through = await ev("!!document.querySelector('[data-who=\"maren\"]')"); await press('[data-who-back]', 900); doors.push([theme, mark, through, await ev('location.hash')]);
    }
  }
  if (!dressed) { for (const x of ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']) ok(`${x} there is no Character screen in this theme`, false, await ev("[location.hash, document.documentElement.dataset.theme, document.body.innerText.slice(0, 200), localStorage.getItem('wz.owner'), typeof window.wrizoCreateJournalPage].join(' | ')")); await frame('no-screen'); return; }
  // parked (Fable, Dec 24: somebody with no portrait stands as a plain shape now, not a letter, so all five stand):
  // ok('T1 her feet on the floor, the Cast on the shelf or the wire, nothing outside the window', stands.length === 9 && stands.every(([, , , s]) => s && Math.abs(s.feet) <= 6 && s.cast.length === 4 && s.cast.every((d) => Math.abs(d) <= 6) && s.inside.every((v) => v >= 0) && s.wide <= 0 && s.side <= 0 && s.tall <= 0 && s.foot >= 0), stands.map(([t, w, room, s]) => [t, w, room, s && [s.feet, s.cast, s.inside, s.wide, s.tall, s.foot]]));
  ok('T1 her feet on the floor, the Cast on the shelf or the wire, nothing outside the window', stands.length === 9 && stands.every(([, , , s]) => s && Math.abs(s.feet) <= 6 && s.cast.length === 5 && s.cast.every((d) => Math.abs(d) <= 6) && s.inside.every((v) => v >= 0) && s.wide <= 0 && s.side <= 0 && s.tall <= 0 && s.foot >= 0), stands.map(([t, w, room, s]) => [t, w, room, s && [s.feet, s.cast, s.inside, s.wide, s.tall, s.foot]]));
  ok('T2 every word reads at 4.5', reads.length === 18 && reads.every((x) => x[4] > 8 && !x[5].length), reads.filter((x) => x[5].length || x[4] <= 8).map((x) => x.slice(0, 6)));
  ok('T3 no small words', reads.every((x) => !x[6].length), reads.filter((x) => x[6].length).map((x) => [x[0], x[1], x[3], x[6]]));
  ok('T4 at 1920 her name is on one line, the middle is wide, the family is whole', stands.filter((s) => s[1] === 1920).length === 3 && stands.filter((s) => s[1] === 1920).every(([, , , s]) => s.lines === 1 && s.mid >= 440 && s.family.length === 3 && s.family.every((d) => d >= 0)), stands.filter((s) => s[1] === 1920).map(([t, , room, s]) => [t, room, s.lines, s.mid, s.family]));
  ok('T5 the tray’s own buttons are whole', trays.length === 6 && trays.every(([, , x]) => x && x.n > 1 && !x.cut.length), trays);
  ok('T6 an event named after her counts for her', years.length === 9 && years.every(([, , y]) => y.length === 1 && y[0] === 'takes'), years.slice(0, 3));
  ok('T7 one orange, the one she is on', oranges.length === 9 && oranges.every(([, , o]) => o.kin.length === 1 && o.kin[0] === true && o.bars.length === 1 && o.bars[0][0] === 'maren' && o.bars[0][1] === true), oranges.slice(0, 6));
  ok('T8 the Card’s mark opens it, and Back returns', doors.length === 2 && doors.every(([, mark, through, back]) => mark && through && /ct-cast/.test(back)), doors);
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 8 ? 0 : 1);
console.log(failed ? `CHARACTER-THEMES VERIFY: FAIL (${failed} of ${checks.length})` : `CHARACTER-THEMES VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
