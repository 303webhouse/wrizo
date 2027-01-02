// THE CHARACTER SCREEN (VISUAL-B; Fable, Dec 24, 8:09 am; character-screen-brief-dec24.md). One person at full size, and everybody else on one line under them. Nothing new is kept: the screen writes only by the
// Card's own roads. Machina first.
//   C1  a person with everything: the name and words are the Card's letter for letter; their lines; their House above the name and not again in the rows; no Kind row; the family, parents first; the lines that
//       name them; their years with the age
//   C2  a new person: the initial stands on the line with the grey question; every empty line asks; "No line names them yet." and "No event names them yet."; no Family
//   C3  a picture is shown whole, never cut, and stands in the Cast as a sheet
//   C4  a very long name takes two lines at most, at the smaller size
//   C5  a Card with nobody else on its Board: the Cast holds them alone
//   C6  a word typed in the name, the words and a line stands on the Card, on the Board and after a reload
//   C7  the Cast holds everybody once, in the Board's order, at one scale (two builds keep their ratio) on one ground line
//   C8  a press on the Cast, on a Family name, and the arrow keys turn the screen; the arrows do not while a line has the caret
//   C9  a press on a line goes to the line on their Page, and Back brings her here; a press on an event goes to its Board, and Back
//   C10 Back and Escape return to where she came from
//   D1  the Card's small mark at the portrait opens the screen
//   D2  in the World, a press on the figure opens the screen; on the name, the Card as ever
//   D3  Silhouettes opens the tray where the Cast stands, what she points at is tried on the large figure, Keep keeps it; Picture is the Portrait's own picker
//   S1  beside her Page (Split Screen) a press on a figure in the World opens them in one column: the Cast 90 high, no Back mark; a line of that Page puts her caret there; the Cast turns it; an event and Full
//       Screen go where they say, and Back brings her to her Page with the column beside it
//   C14 at 1920 and 1707 the middle keeps its room: the name on one line, no line's words outside it, a whole person on one sheet (no scrolling), nothing over anything
//   C11 every word reads at 4.5 to 1, night and day, at 2560 and 1366
//   C12 nothing under 14 px at 2560, 11.5 at 1366
//   C13 nothing is written by opening, turning and closing
//   R1  ROUND TWO (the Wrizors, Dec 24): the Cast at one scale that the tallest of them allows (0.42 at most), each by the middle of their body over their name, names 14 px apart at least
//   R2  the family is the chart's own line: an elbow from the parents, a stub over every child, head and shoulders in the frames, who is who kept for a screen reader
//   R3  under the lines, the Names tab's own offer: its press adds the first name to Also Called and its Undo takes it back
//   R4  Back is the same mark as the World's other ways back; her years follow the lines about them, not the foot of the window
//   S2  in a narrow column (a laptop) the lines are on the screen when it opens: the figure 150 to 206 wide beside their facts, the Cast 78
//   C0  every page and control was reached
// Run: node scripts/harness/character-screen-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_MACHINA2: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('CHARACTER-SCREEN-DEC24 PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// the kept people, thrown and painted by the app's own engine (INK's), so the seed is what a Keep writes
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw'; export { paintLine } from './studio/people/colours'; export { keepValue, personOfKept } from './studio/people/kept'; export { PALETTES } from './studio/people/palettes'; export { roomBox } from './studio/people/draw';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const kept = (world, seed, i) => P.keepValue(P.paintLine(P.throwTwelve({ world, locks: {}, seed }), seed, P.PALETTES, world)[i]);
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'D1', 'D2', 'D3', 'S1', 'C14', 'C11', 'C12', 'C13', 'R1', 'R2', 'R3', 'R4', 'S2', 'C0'];
const checks = [], unreached = [], costs = {};
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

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
const ORDER = ['maren', 'jory', 'hesper', 'kit', 'pell', 'pic', 'long'];
const LONE = [PERSON, person('lone', 'Lone Wen', 'Alone on their own Board.', null)];
const TIME = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]),
  card('flood', 'The flood\nMaren takes the Low Hallow people in.', { cardKind: 'event', fields: { when: 'Ledger 398' } }),
  card('missing', 'The ledger goes missing\nThe hook in the office of Maren Oake is empty.', { cardKind: 'event', fields: { when: 'Ledger 426' } })];
const PAGE1 = 'Low Water\n\nNobody argued with Mar, the Counter about a hull.\n\nIt was the first night Maren Oake did not walk the wall.\n\nMaren counted again.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 8000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const who = (id) => `document.querySelector('[data-who="${id}"]')`;
  const hash = () => ev('location.hash');
  const go = async (route) => { await ev(`location.hash = ${J(route)}; null`); await sleep(120); };
  const open = async (id, board = 'cs-cast') => { await go(`#/who/${board}/${id}`); await soft(`!!${who(id)}`, `the screen for ${id}`); await soft(`!!${who(id)}?.querySelector('[data-who-figure]')`, `the figure of ${id}`); await sleep(500); };
  const press = async (sel, label) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, covered: !(top && (e === top || e.contains(top) || e.closest('g')?.contains(top))) }; })()`); if (!hit) { unreached.push(label ?? sel); return false; } if (hit.covered) unreached.push(`${label ?? sel} (covered)`); await app.mouseMove(hit.x, hit.y); await app.mouseDown(hit.x, hit.y); await app.mouseUp(hit.x, hit.y); await sleep(350); return true; };
  const boxesNow = (board) => ev(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(board)})?.boxes ?? [])`);
  const saved = () => ev(`JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.updatedAt, e.text, e.boxes]))`);
  let drawer = null;
  const boot = async (w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoFiles && !!window.wrizoThemePrefs", 'the seams', 30000);
    // no file server answers here: her picture stays on the device, as it does when she has no connection (TRUST's line, characters-portraits-dec24-live)
    await ev("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const added = await ev("(async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 600; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 300, 600); g.fillStyle = '#3A424B'; g.fillRect(40, 20, 220, 560); const blob = await new Promise((res) => k.toBlob(res, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'odren.png', { type: 'image/png' })); })()");
    drawer = await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'cs-p1', text: ${J(PAGE1)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      window.wrizoCreateJournalPage({ id: 'cs-bio', text: 'Maren, Before the Flood', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['cs-cast', 'People', cast(added?.ref ?? 'file:none')], ['cs-lone', 'Lone', LONE], ['cs-time', 'Timeline', TIME]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return d.id ?? d; })()`);
    await sleep(500);
  };
  // every word on the screen: its colour against what stands under it, and its size
  const reads = () => ev(`(() => {
    const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const solid = (c) => c && !/rgba\\([^)]*,\\s*0(\\.\\d+)?\\)/.test(c) && c !== 'transparent';
    const under = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (solid(c)) return c; } return getComputedStyle(document.body).backgroundColor; };
    const root = document.querySelector('.wz-who'), out = [];
    if (!root) return out;
    for (const el of root.querySelectorAll('*')) {
      const svgText = el instanceof SVGTextElement;
      const field = el.matches('input, textarea, select');
      const own = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim();
      const words = field ? (el.value || el.placeholder || el.selectedOptions?.[0]?.textContent || '') : own;
      if (!words || el.matches('option') || el.closest('.wz-who-initial, .wz-who-letter, .wz-who-kin-initial, [data-kind-row], .wz-dice-tray')) continue;
      if (el.matches('.wz-who-initial, .wz-who-letter, .wz-who-kin-initial')) continue;
      const box = el.getBoundingClientRect(), s = getComputedStyle(el);
      if (!box.width || !box.height || s.visibility === 'hidden') continue;
      const ink = svgText ? s.fill : field && !el.value ? getComputedStyle(el, '::placeholder').color : s.color;
      const ground = svgText ? getComputedStyle(document.querySelector('.wz-who-cast')).backgroundColor : under(el);
      const a = lum(ink), b = lum(ground);
      let size = parseFloat(s.fontSize);
      if (svgText) { const svg = el.ownerSVGElement, v = svg.viewBox.baseVal; if (v && v.width) size *= svg.getBoundingClientRect().width / v.width; }
      out.push({ words: words.slice(0, 40), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size: Math.round(size * 100) / 100 });
    }
    return out; })()`);

  await boot(2560, 1250);
  // C1: everything
  costs.firstOpen = await ev(`(async () => { const t0 = performance.now(); location.hash = '#/who/cs-cast/maren'; await new Promise((res) => { const tick = () => { const w = ${who('maren')}; if (w && w.querySelector('[data-who-name]')?.value && w.querySelector('[data-who-figure="kept"]') && w.querySelector('.wz-cf-row[data-card-field="born"]')) res(); else if (performance.now() - t0 > 8000) res(); else requestAnimationFrame(tick); }; tick(); }); return Math.round(performance.now() - t0); })()`);
  if (!(await soft("!!document.querySelector('[data-who]')", 'the Character screen', 4000))) { for (const name of NAMES) ok(`${name} no Character screen on this build`, false, await hash()); return; }
  await open('maren');
  await soft("document.querySelectorAll('.wz-who .wz-said-line').length > 0", 'the lines that name Maren');
  const c1 = await ev(`(() => { const w = ${who('maren')}; const f = (id) => w.querySelector('[data-card-field="' + id + '"]'); return {
    name: w.querySelector('[data-who-name]')?.value, words: w.querySelector('[data-who-bio]')?.value, also: f('alsocalled')?.querySelector('input')?.value, born: f('born')?.querySelector('input')?.value,
    parent: f('parent')?.querySelector('[data-card-link]')?.textContent, bio: f('bio')?.querySelector('[data-card-link]')?.textContent, house: w.querySelector('[data-who-house-line]')?.textContent.trim(),
    houseRow: !!f('house') && getComputedStyle(f('house')).display !== 'none', kindRow: [...w.querySelectorAll('[data-kind-row]')].some((e) => getComputedStyle(e).display !== 'none'),
    kin: [...w.querySelectorAll('[data-who-kin]')].map((e) => e.getAttribute('data-who-kin') + ':' + (e.querySelector('small')?.textContent ?? '') + '/' + (e.querySelector('.wz-sr-only')?.textContent ?? '')), said: [...w.querySelectorAll('.wz-said-line')].map((e) => e.textContent),
    years: [...w.querySelectorAll('[data-who-year]')].map((e) => [...e.children].map((c) => c.textContent).join('|')), builtIn: !!w.querySelector('[data-who-years] em') }; })()`);
  // SUPERSEDED (the Wrizors' round two, Dec 24: the role word is the line's to say, and ages read "At 7"), verbatim:
  //> ok('C1 a person with everything stands as their Card says', c1.name === 'Maren Oake' && c1.words === WORDS && c1.also === 'Mar, the Counter' && c1.born === 'Ledger 391' && c1.parent === 'Hesper Oake' && c1.bio === 'Maren, Before the Flood' && c1.house === 'Oake' && !c1.houseRow && !c1.kindRow
  //> && c1.kin[0] === 'hesper:Parent' && c1.kin.includes('maren:Ledger 391') && c1.kin.includes('jory:Ledger 389') && c1.said.length >= 2 && c1.said.some((l) => l.includes('did not walk the wall')) && c1.years.join(';') === 'Ledger 398|The flood|7;Ledger 426|The ledger goes missing|35' && c1.builtIn, c1);
  ok('C1 a person with everything stands as their Card says', c1.name === 'Maren Oake' && c1.words === WORDS && c1.also === 'Mar, the Counter' && c1.born === 'Ledger 391' && c1.parent === 'Hesper Oake' && c1.bio === 'Maren, Before the Flood' && c1.house === 'Oake' && !c1.houseRow && !c1.kindRow
    && c1.kin[0] === 'hesper:Ledger 362/Parent' && c1.kin.includes('maren:Ledger 391/') && c1.kin.includes('jory:Ledger 389/') && c1.said.length >= 2 && c1.said.some((l) => l.includes('did not walk the wall')) && c1.years.join(';') === 'Ledger 398|The flood|At 7;Ledger 426|The ledger goes missing|At 35' && c1.builtIn, c1);
  await frame('character-maren-2560');
  // C7: the Cast
  const c7 = await ev(`(() => { const w = ${who('maren')}, items = [...w.querySelectorAll('[data-who-cast]')]; const box = (id) => w.querySelector('[data-who-cast="' + id + '"] > g')?.getBoundingClientRect();
    return { ids: items.map((e) => e.getAttribute('data-who-cast')), nameY: [...new Set(items.map((e) => Math.round(e.querySelector('.wz-who-castname').getBoundingClientRect().bottom)))],
      a: box('maren') && { h: box('maren').height, b: box('maren').bottom }, k: box('kit') && { h: box('kit').height, b: box('kit').bottom } }; })()`);
  const rise = (v) => { const [, t] = P.roomBox(P.personOfKept(v)); return 690 - t; }, want = rise(tall) / rise(small), got = c7.a && c7.k ? c7.a.h / c7.k.h : 0;
  ok('C7 the Cast holds everybody once, in order, at one scale on one ground line', J(c7.ids) === J(ORDER) && c7.nameY.length === 1 && Math.abs(got - want) / want < 0.12 && Math.abs(c7.a.b - c7.k.b) < 9, { ...c7, want, got });
  // R1: the Cast by the body's middle, at the scale the tallest allows; R2: the family's line; R4: Back and the years
  const g1 = await ev(`(() => { const w = ${who('maren')}, svg = w.querySelector('.wz-who-castscroll > svg'), stands = [...w.querySelectorAll('.wz-who-stand')];
    const drawn = stands.map((e) => ({ g: e.querySelector(':scope > g'), name: e.querySelector('.wz-who-castname').getBoundingClientRect() })).filter((x) => x.g);
    const off = drawn.map(({ g, name }) => { const m = g.getScreenCTM(); return Math.abs(m.a * 270 + m.e - (name.left + name.width / 2)); });
    const names = stands.map((e) => e.querySelector('.wz-who-castname').getBoundingClientRect()), apart = names.slice(1).map((n, i) => n.left - names[i].right);
    return { scale: drawn.length ? drawn[0].g.getScreenCTM().a : 0, h: svg.getBoundingClientRect().height, off: Math.max(...off), apart: Math.min(...apart) }; })()`);
  const tops = [tall, kept('p', 11, 3), kept('h', 7, 4), small].map((v) => 690 - P.roomBox(P.personOfKept(v))[1]), allowed = Math.min(0.42, (g1.h - 34 - 14) / Math.max(430, 600, ...tops));
  ok('R1 the Cast: one scale that the tallest allows, each by the middle of their body over their name, names 14 px apart', Math.abs(g1.scale - allowed) < 0.01 && g1.off < 2 && g1.apart >= 13.5, { ...g1, allowed });
  const g2 = await ev(`(() => { const w = ${who('maren')}, c = w.querySelector('.wz-who-chart'), bust = c?.querySelector('.wz-who-kinframe svg');
    return { elbow: !!c?.querySelector('.wz-who-elbow'), stubs: [...(c?.querySelectorAll('.wz-who-kids:not(.plain) > .wz-who-kin') ?? [])].map((k) => getComputedStyle(k, '::before').height), tall: bust?.viewBox.baseVal.height,
      roles: [...(c?.querySelectorAll('.wz-sr-only') ?? [])].map((e) => e.textContent) }; })()`);
  ok('R2 the family is the chart\'s own line, head and shoulders, who is who kept for a screen reader', g2.elbow && g2.stubs.length === 2 && g2.stubs.every((h) => h === '14px') && g2.tall === 268 && J(g2.roles) === J(['Parent']), g2);
  const g4 = await ev(`(() => { const w = ${who('maren')}, b = w.querySelector('[data-who-back] path')?.getAttribute('d'), said = w.querySelector('[data-who-said]').getBoundingClientRect(), years = w.querySelector('[data-who-years]').getBoundingClientRect(); return { b, gap: Math.round(years.top - said.bottom) }; })()`);
  ok('R4 Back is the World\'s mark, and their years follow the lines', g4.b === 'M14.5 5.5 8 12l6.5 6.5' && g4.gap >= 0 && g4.gap <= 60, g4);
  // C2: a new person
  await open('pell');
  // SUCCESSOR (Fable, Jan 2: an empty place says what goes there, with no zero and no "yet"). The old line, verbatim:
  //> await soft(`(${who('pell')}?.querySelector('[data-who-said]')?.textContent ?? '').includes('No line')`, 'the empty lines of Pell');
  await soft(`(${who('pell')}?.querySelector('[data-who-said]')?.textContent ?? '').includes('Lines that name them')`, 'the empty lines of Pell');
  const c2 = await ev(`(() => { const w = ${who('pell')}; const asks = [...w.querySelectorAll('.wz-cf-row[data-card-field] input, .wz-cf-row[data-card-field] select')].map((e) => e.placeholder || e.selectedOptions?.[0]?.textContent || '');
    return { figure: w.querySelector('[data-who-figure]')?.getAttribute('data-who-figure'), letter: w.querySelector('.wz-who-initial')?.textContent, nobody: !!w.querySelector('[data-who-fig] .wz-who-nobody path') && !!w.querySelector('[data-who-cast="pell"] .wz-who-nobody path'), shape: w.querySelector('.wz-who-shape')?.textContent, asks,
      bio: w.querySelector('[data-who-bio]')?.placeholder, said: w.querySelector('[data-who-said]')?.textContent, years: w.querySelector('[data-who-years]')?.textContent, family: !!w.querySelector('[data-who-family]') }; })()`);
  // SUPERSEDED (round two, 7: somebody with no portrait stands as a plain shape), verbatim:
  //> ok('C2 a new person: the initial, the questions, the two empty sentences, no Family', c2.figure === 'initial' && c2.letter === 'S' && c2.shape === 'What shape, from far off?' && c2.asks.length >= 5 && c2.asks.every((a) => a.trim().endsWith('?')) && c2.bio === 'Who are they?' && c2.said.includes('No line names them yet.') && c2.years.includes('No event names them yet.') && !c2.family, c2);
  // SUCCESSOR (Fable, Jan 2: an empty place says what goes there, with no zero and no "yet"). The old line, verbatim:
  //> ok('C2 a new person: a plain shape in a coat, the questions, the two empty sentences, no Family', c2.figure === 'initial' && c2.letter === '' && c2.nobody && c2.shape === 'What shape, from far off?' && c2.asks.length >= 5 && c2.asks.every((a) => a.trim().endsWith('?')) && c2.bio === 'Who are they?' && c2.said.includes('No line names them yet.') && c2.years.includes('No event names them yet.') && !c2.family, c2);
  ok('C2 a new person: a plain shape in a coat, the questions, the two empty sentences, no Family', c2.figure === 'initial' && c2.letter === '' && c2.nobody && c2.shape === 'What shape, from far off?' && c2.asks.length >= 5 && c2.asks.every((a) => a.trim().endsWith('?')) && c2.bio === 'Who are they?' && c2.said === 'Where Did I Say That?Lines that name them show here.' && c2.years === 'TimelineEvents they take part in show here.' && !c2.family, c2);
  await frame('character-pell-2560');
  // C3: a picture
  await open('pic');
  await soft(`!!${who('pic')}?.querySelector('img.wz-who-picture')?.naturalHeight`, 'the picture');
  const c3 = await ev(`(() => { const w = ${who('pic')}, i = w.querySelector('img.wz-who-picture'), sheet = w.querySelector('[data-who-cast="pic"] .wz-who-sheet'), fig = w.querySelector('[data-who-fig]').getBoundingClientRect(), r = i?.getBoundingClientRect();
    return { fit: i && getComputedStyle(i).objectFit, inside: !!r && r.top >= fig.top && r.bottom <= fig.bottom + 1, natural: i && [i.naturalWidth, i.naturalHeight], sheet: !!sheet, inCast: !!w.querySelector('[data-who-cast="pic"] image') }; })()`);
  ok('C3 a picture is shown whole, and stands in the Cast as a sheet', c3.fit === 'contain' && c3.inside && c3.sheet && c3.inCast, c3);
  // C4: a very long name
  await open('long');
  const c4 = await ev(`(() => { const e = ${who('long')}?.querySelector('[data-who-name]'); if (!e) return null; const s = getComputedStyle(e); return { size: parseFloat(s.fontSize), lines: Math.round(e.getBoundingClientRect().height / parseFloat(s.lineHeight)), whole: e.scrollHeight - e.clientHeight < parseFloat(s.lineHeight) / 2, heights: [e.scrollHeight, e.clientHeight, s.lineHeight], value: e.value }; })()`);
  ok('C4 a very long name takes two lines at most, at the smaller size', !!c4 && c4.size === 40 && c4.lines <= 2 && c4.whole && c4.value === LONG, c4);
  // C5: nobody else on their Board
  await open('lone', 'cs-lone');
  const c5 = await ev(`(() => [...document.querySelectorAll('[data-who="lone"] [data-who-cast]')].map((e) => e.getAttribute('data-who-cast')))()`);
  ok('C5 with nobody else on their Board, the Cast holds them alone', J(c5) === J(['lone']), c5);

  // C13: nothing written by opening, turning and closing
  await go('#/'); await sleep(400); await ev('window.wrizoFlushNow(); null');
  const before = await saved();
  await open('maren'); await press(`[data-who="maren"] [data-who-cast="hesper"] .wz-who-castname`, 'Hesper in the Cast'); await soft(`!!${who('hesper')}`, 'Hesper turned to');
  await app.key('ArrowRight'); await sleep(500); await go('#/'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const after = await saved();
  ok('C13 nothing is written by opening, turning and closing', before === after, before === after ? '' : 'the saved entries differ');

  // C8: turning
  await open('maren');
  await press('[data-who="maren"] [data-who-kin="hesper"]', 'Hesper in the Family');
  const t1 = await soft(`!!${who('hesper')}`, 'the Family name turns');
  await sleep(300); await app.key('ArrowLeft'); await sleep(400);
  const t2 = await ev(`document.querySelector('[data-who]')?.getAttribute('data-who')`);
  await press(`[data-who="${t2}"] [data-who-cast="maren"] .wz-who-castname`, 'Maren in the Cast');
  const t3 = await soft(`!!${who('maren')}`, 'the Cast press turns'); await sleep(400);
  await ev(`(() => { const e = document.querySelector('[data-who="maren"] [data-card-field="born"] input'); e.focus(); e.setSelectionRange(2, 2); return true; })()`);
  await app.key('ArrowRight'); await app.key('ArrowLeft'); await sleep(500);
  const t4 = await ev(`document.querySelector('[data-who]')?.getAttribute('data-who')`);
  ok('C8 the Cast, a Family name and the arrows turn it; the arrows do not while a line has the caret', t1 && t2 === 'jory' && t3 && t4 === 'maren', { t1, t2, t3, t4 });

  // C9: a line, and back; an event, and back
  await ev('document.activeElement?.blur(); null');
  await soft("document.querySelectorAll('[data-who=\"maren\"] .wz-said-line').length > 0", 'the lines again');
  await press('[data-who="maren"] .wz-said-line', 'a line');
  const lineAt = await hash();
  await soft("!!document.querySelector('[data-back-box], .wz-back-to-board')", 'the way back on the Page');
  await press('[data-back-box], .wz-back-to-board', 'Back on the Page');
  const back1 = await soft(`!!${who('maren')}`, 'back from the Page');
  await sleep(600);
  await press('[data-who="maren"] [data-who-year="flood"]', 'the flood');
  const eventAt = await hash();
  await soft("!!document.querySelector('[role=\"dialog\"]')", 'the event Card opened');
  await app.key('Escape'); await sleep(500);
  await soft("!!document.querySelector('[data-back-box]')", 'the way back on the Board');
  await press('[data-back-box]', 'Back on the Board');
  const back2 = await soft(`!!${who('maren')}`, 'back from the Board');
  ok('C9 a line and an event go where they say, and Back brings her here', /#\/page\/cs-p1/.test(lineAt) && back1 && /#\/page\/cs-time/.test(eventAt) && back2, { lineAt, back1, eventAt, back2 });

  // C10, D2: from the World, by the figure; Back and Escape return there. D1: from the Card's mark.
  await go('#/'); await sleep(300);
  await go(`#/world/${drawer}`);
  await soft("!!document.querySelector('[data-world-card=\"jory\"]')", 'the World', 15000); await sleep(1500);
  await press('[data-world-card="jory"] .wz-world-name', 'the name in the World');
  const asCard = await ev(`({ hash: location.hash, dialog: !!document.querySelector('[role="dialog"]') })`);
  await app.key('Escape'); await sleep(600);
  await press('[data-world-card="jory"] .wz-world-portrait', 'the figure in the World');
  const asScreen = await soft(`!!${who('jory')}`, 'the figure opens the screen');
  ok('D2 in the World, the figure opens the screen and the name the Card', /#\/world\//.test(asCard.hash) && asCard.dialog && asScreen, { asCard, asScreen });
  await sleep(600);
  await press('[data-who="jory"] [data-who-back]', 'the Back mark');
  const r1 = await hash();
  await soft("!!document.querySelector('[data-world-card=\"jory\"] .wz-world-portrait')", 'the World again'); await sleep(900);
  await press('[data-world-card="jory"] .wz-world-portrait', 'the figure again');
  await soft(`!!${who('jory')}`, 'the screen again'); await sleep(600);
  await app.key('Escape'); await sleep(600);
  const r2 = await hash();
  ok('C10 Back and Escape return to where she came from', r1 === `#/world/${drawer}` && r2 === `#/world/${drawer}`, { r1, r2 });
  await go('#/page/cs-cast');
  await soft("!!document.querySelector('.board-box[data-box-id=\\'maren\\']')", 'the Board', 15000); await sleep(1200);
  const spot = await ev("(() => { const c = document.querySelector('.board-box[data-box-id=\\'maren\\']'); if (!c) return null; c.scrollIntoView({ block: 'center', inline: 'center' }); const b = c.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()");
  if (spot) await app.doubleClick(spot.x, spot.y);
  await soft("!!document.querySelector('[role=\"dialog\"] [data-card-full]')", 'the mark on the Card');
  const mark = await ev(`document.querySelector('[data-card-full]')?.title`);
  await press('[role="dialog"] [data-card-full]', 'the mark');
  const d1 = await soft(`!!${who('maren')}`, 'the mark opens the screen');
  ok('D1 the Card\'s mark at the portrait opens the screen', mark === 'Open Full Size' && d1, { mark, d1 });

  // D3: the two marks on the figure: Silhouettes (the tray where the Cast stands) and Picture (the Portrait's own picker)
  const portraitNow = async () => (await boxesNow('cs-cast')).find((b) => b.id === 'maren')?.fields?.portrait;
  const figureNow = () => ev("document.querySelector('[data-who-figure]')?.getAttribute('data-who-figure')");
  await open('maren');
  await press('[data-who="maren"] [data-who-sil]', 'the Silhouettes mark');
  await soft("!!document.querySelector('.wz-who-tray [data-ppl-sheet] svg')", 'the tray', 15000); await sleep(900);
  const trayFits = await ev("(() => { const t = document.querySelector('.wz-who-tray'), b = t.getBoundingClientRect(); return [...t.querySelectorAll('[data-ppl-keep], [data-ppl-roll], .wz-dice-shut, [data-ppl-worldbtn]')].map((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom <= b.bottom + 1 && r.right <= b.right + 1; }); })()");
  const inTray = await ev("document.querySelectorAll('[data-who-cast]').length");
  // the pointer reads the drawing itself: one of the twelve, left of the middle
  const opt = await ev(`(() => { const o = document.querySelector('.wz-who-tray [data-ppl-sheet] svg'); if (!o) return null; const b = o.getBoundingClientRect(), v = o.viewBox.baseVal, k = Math.min(b.width / v.width, b.height / v.height), used = v.width * k; return { x: b.left + (b.width - used) / 2 + used * 0.29, y: b.top + b.height / 2 }; })()`);
  if (opt) { await app.mouseMove(opt.x, opt.y); await sleep(600); }
  const tried = await figureNow();
  if (opt) { await app.mouseDown(opt.x, opt.y); await app.mouseUp(opt.x, opt.y); await sleep(600); }
  await press('.wz-who-tray [data-ppl-keep]', 'Keep'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const keptNew = await portraitNow();
  await press('.wz-who-tray [data-ppl-undo]', 'Undo'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const undone = await portraitNow();
  await press('[data-who="maren"] [data-who-sil]', 'the Silhouettes mark again'); await sleep(500);
  const castBack = await ev("document.querySelectorAll('[data-who-cast]').length");
  await press('[data-who="maren"] [data-who-pic]', 'the Picture mark');
  await press('[data-who-pick] [data-picture="photo"]', 'the photograph'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const pictured = await portraitNow(), shown = await figureNow();
  ok('D3 Silhouettes tries and keeps on the large figure; Picture is the Portrait\'s own picker', inTray === 0 && trayFits.length === 4 && trayFits.every(Boolean) && tried === 'tried' && keptNew?.e === '' && J(keptNew) !== J(tall) && J(undone) === J(tall) && castBack === ORDER.length && pictured?.b === 'photo' && shown === 'picture', { inTray, trayFits, tried, keptNew: !!keptNew, undone: J(undone) === J(tall), castBack, pictured, shown });
  await press('[data-who="maren"] [data-who-pic]', 'the Picture mark again');
  // SUCCESSOR (Fable, Jan 1, 2027; Nick, 5:40 pm: Upload, Draw, Silhouettes and Faces stand in the floor of the sheet, and Clear at their end). The old line, verbatim:
  //> await press('[data-who-pick] .wz-who-clear', 'Clear'); await sleep(900);
  await press('[data-who-doors] [data-who-clear]', 'Clear'); await sleep(900);

  // S1: beside her Page, in one column
  await go('#/'); await sleep(300); await go('#/page/cs-p1');
  await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 'the Page', 15000); await sleep(900);
  await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(700);
  if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(800); }
  await ev("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(800);
  await press('[data-world-beside]', 'the World beside her Page');
  await soft("!!document.querySelector('.wz-split-asset [data-world-card=\"maren\"] .wz-world-portrait')", 'her people beside', 15000); await sleep(1200);
  await press('.wz-split-asset [data-world-card="maren"] .wz-world-portrait', 'the figure beside');
  await soft("!!document.querySelector('.wz-split-who [data-who=\"maren\"] [data-who-figure]')", 'the column'); await sleep(900);
  const col = await ev(`(() => { const w = document.querySelector('.wz-split-who [data-who]'); if (!w) return null; const cast = w.querySelector('[data-who-castline]').getBoundingClientRect(), side = w.getBoundingClientRect(), fig = w.querySelector('[data-who-fig]').getBoundingClientRect();
    return { cast: Math.round(cast.height), fig: Math.round(fig.width), facts: w.querySelector('.wz-who-mid').getBoundingClientRect().left >= fig.right, quiet: [...w.querySelectorAll('.wz-who-stand:not(.on) .wz-who-castname')].every((n) => getComputedStyle(n).visibility === 'hidden'), lines: w.querySelector('.wz-who-said').getBoundingClientRect().top >= fig.bottom, back: !!w.querySelector('[data-who-back]'), hash: location.hash, people: w.querySelectorAll('[data-who-cast]').length }; })()`);
  await press('.wz-split-who .wz-said-line', 'a line of this Page');
  const caret = await ev("(() => { const e = document.querySelector('.forward-only-editor'), r = getSelection(); return { inPage: !!e && !!r.anchorNode && e.contains(r.anchorNode), hash: location.hash, still: !!document.querySelector('.wz-split-who') }; })()");
  await press('.wz-split-who [data-who-cast="jory"] .wz-who-castname', 'Jory in the column');
  const turned = await soft("!!document.querySelector('.wz-split-who [data-who=\"jory\"]')", 'the column turns');
  await press('.wz-split-who [data-who-cast="maren"] .wz-who-castname', 'Maren in the column'); await sleep(600);
  const whoNow = () => ev("document.querySelector('.wz-split-who [data-who]')?.getAttribute('data-who') ?? null");
  const atMaren = await whoNow();
  await press('.wz-split-who [data-who-year="flood"]', 'the flood from the column');
  const toBoard = await hash();
  await soft("!!document.querySelector('[role=\"dialog\"]')", 'the event Card from the column'); await app.key('Escape'); await sleep(500);
  await press('[data-back-box]', 'Back from the Timeline');
  const again1 = await soft("!!document.querySelector('.wz-split-who [data-who=\"maren\"]')", 'the column again'); await sleep(900);
  await press('.wz-split-who [data-split-full]', 'Full Screen');
  const full = await soft("!!document.querySelector('[data-who] [data-who-back]')", 'the whole screen'); await sleep(700);
  await press('[data-who-back]', 'Back from the whole screen');
  const again2 = await soft("!!document.querySelector('.wz-split-who [data-who=\"maren\"]')", 'the column after Full Screen');
  // SUPERSEDED (round two, 8: at 1,000 px and wider her shape stands 348 wide with their facts beside it, the Cast 120 with a name under the one they are on), verbatim:
  //> ok('S1 one column beside her Page: it turns, goes where it says, and Back brings the column back', !!col && col.cast === 90 && col.oneColumn && !col.back && /#\/page\/cs-p1/.test(col.hash) && col.people === ORDER.length
  //> && caret.inPage && caret.still && /#\/page\/cs-p1/.test(caret.hash) && turned && atMaren === 'maren' && /#\/page\/cs-time/.test(toBoard) && again1 && full && again2, { col, caret, turned, atMaren, toBoard, again1, full, again2, now: await whoNow() });
  ok('S1 beside her Page, by the column\'s width: her shape, facts, then lines and years; it turns, goes where it says, and Back brings the column back', !!col && col.cast === 120 && col.fig === 348 && col.facts && col.quiet && col.lines && !col.back && /#\/page\/cs-p1/.test(col.hash) && col.people === ORDER.length
    && caret.inPage && caret.still && /#\/page\/cs-p1/.test(caret.hash) && turned && atMaren === 'maren' && /#\/page\/cs-time/.test(toBoard) && again1 && full && again2, { col, caret, turned, atMaren, toBoard, again1, full, again2, now: await whoNow() });
  await frame('character-beside-2560');
  await press('.wz-split-who [data-split-close]', 'Close');

  // R3: the Names tab's own offer, pressed here, and its Undo
  await open('maren');
  await soft("!!document.querySelector('[data-who-offer]')", 'the offer');
  const offer = await ev("document.querySelector('[data-who-offer]')?.textContent ?? ''");
  const alsoNow = async () => (await boxesNow('cs-cast')).find((b) => b.id === 'maren')?.fields?.alsocalled;
  await press('[data-who-offer]', 'the offer\'s press'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const added = await alsoNow();
  await press('[data-who-taken] button', 'the offer\'s Undo'); await sleep(900); await ev('window.wrizoFlushNow(); null');
  const undone3 = await alsoNow();
  ok('R3 the count\'s own offer adds the first name to Also Called, and Undo takes it back', /^“Maren” \d+ Times?\. Count Them Too$/.test(offer.trim()) && added === 'Mar, the Counter, Maren' && undone3 === 'Mar, the Counter', { offer, added, undone3 });

  // S2: a narrow column on a laptop: their lines are there when it opens
  await boot(1366, 768);
  await go('#/page/cs-p1'); await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 'the Page at 1366', 15000); await sleep(900);
  await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(700);
  await ev("window.wrizoSplit.open('cs-p1', { entryId: 'who:cs-cast:maren' }); null");
  await soft("!!document.querySelector('.wz-split-who [data-who-figure]') && !!document.querySelector('.wz-split-who .wz-said-line')", 'the narrow column', 12000); await sleep(1200);
  const thin = await ev(`(() => { const w = document.querySelector('.wz-split-who .wz-who'), fig = w.querySelector('[data-who-fig]').getBoundingClientRect(), cast = w.querySelector('[data-who-castline]').getBoundingClientRect(), line = w.querySelector('.wz-said-line').getBoundingClientRect();
    return { column: Math.round(w.getBoundingClientRect().width), fig: Math.round(fig.width), cast: Math.round(cast.height), seen: line.bottom <= cast.top + 1 && line.top >= 0 }; })()`);
  ok('S2 in a narrow column the figure stands beside the facts, the lines are on the screen, the Cast 78', thin.column < 1000 && thin.fig >= 150 && thin.fig <= 207 && thin.cast === 78 && thin.seen, thin);
  await frame('character-beside-1366');
  await ev('window.wrizoSplit.close(); null'); await sleep(400);
  await boot(2560, 1250);

  // C6: typed words stand on the Card, on the Board and after a reload
  await open('maren');
  const typeInto = async (sel, text) => { await ev(`(() => { const e = document.querySelector(${J(sel)}); e.focus(); const n = e.value.length; e.setSelectionRange(n, n); return true; })()`); await app.type(text); await sleep(120); };
  await typeInto('[data-who="maren"] [data-who-name]', 'x');
  costs.letter = await ev(`(async () => { const e = document.querySelector('[data-who="maren"] [data-who-bio]'); e.focus(); e.setSelectionRange(e.value.length, e.value.length); const t = []; for (let i = 0; i < 12; i += 1) { const t0 = performance.now(); document.execCommand('insertText', false, '.'); await new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0))); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return Math.round(t[6] * 10) / 10; })()`);
  await typeInto('[data-who="maren"] [data-who-bio]', ' Again.');
  await typeInto('[data-who="maren"] [data-card-field="born"] input', '9');
  await ev('document.activeElement?.blur(); null'); await sleep(1100); await ev('window.wrizoFlushNow(); null');
  const on = (await boxesNow('cs-cast')).find((b) => b.id === 'maren');
  await app.reload(); await soft(`!!${who('maren')}`, 'after the reload', 20000); await sleep(1200);
  const again = await ev(`(() => { const w = ${who('maren')}; return { name: w.querySelector('[data-who-name]').value, bio: w.querySelector('[data-who-bio]').value, born: w.querySelector('[data-card-field="born"] input').value }; })()`);
  const wantText = `Maren Oakex\n${WORDS}............ Again.`;
  ok('C6 words typed here stand on the Card, on the Board and after a reload', on?.text === wantText && on?.fields?.born === 'Ledger 3919' && again.name === 'Maren Oakex' && again.bio === `${WORDS}............ Again.` && again.born === 'Ledger 3919', { text: on?.text, born: on?.fields?.born, again });

  // C14: the commonest desks
  const desks = [];
  for (const [w, h] of [[1920, 970], [1707, 830]]) {
    await boot(w, h); await open('maren'); await sleep(400);
    desks.push(await ev(`(() => { const x = ${who('maren')}, mid = x.querySelector('.wz-who-mid').getBoundingClientRect(), name = x.querySelector('[data-who-name]'), s = getComputedStyle(name);
      const rect = (sel) => x.querySelector(sel).getBoundingClientRect(), fig = rect('[data-who-fig]'), right = rect('.wz-who-right'), cast = rect('[data-who-castline]');
      const m = x.querySelector('.wz-who-mid'); return { w: innerWidth, over: m.scrollHeight - m.clientHeight, mid: Math.round(mid.width), nameLines: Math.round(name.getBoundingClientRect().height / parseFloat(s.lineHeight)), wide: [...x.querySelectorAll('.wz-cf-row > dd')].filter((d) => d.scrollWidth > d.clientWidth + 2).length,
        apart: fig.right <= mid.left && mid.right <= right.left && right.right <= innerWidth && cast.bottom <= innerHeight && fig.bottom <= cast.top && mid.bottom <= cast.top + 1, lines: rect('.wz-cf-facts').left - name.getBoundingClientRect().left }; })()`));
    await frame(`character-desk-${w}`);
  }
  ok('C14 at 1920 and 1707 the middle keeps its room, and nothing stands over anything', desks.length === 2 && desks.every((d) => d && d.mid >= 400 && d.nameLines === 1 && !d.wide && d.over <= 2 && d.apart && Math.abs(d.lines) < 2), desks);

  // C11, C12: every word, night and day, at both sizes
  const rooms = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await boot(w, h);
    for (const room of ['dark', 'light']) {
      await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`); await sleep(400);
      for (const id of ['maren', 'pell']) {
        await open(id); await sleep(300);
        const list = await reads();
        rooms.push({ w, room, id, roomSet: await ev("document.documentElement.getAttribute('data-machina2-room')"), n: list.length, dim: list.filter((x) => x.ratio < 4.5), small: list.filter((x) => x.size < (w >= 1600 ? 14 : 11.5) - 0.01) });
        await frame(`character-${id}-${room}-${w}`);
      }
      await go('#/'); await sleep(200);
    }
  }
  ok('C11 every word reads at 4.5 to 1, night and day, at 2560 and 1366', rooms.length === 8 && rooms.every((x) => x.n > 8 && x.roomSet === x.room && !x.dim.length), rooms.filter((x) => x.dim.length || x.roomSet !== x.room || x.n <= 8).map((x) => ({ ...x, small: undefined })));
  ok('C12 nothing under 14 px at 2560, 11.5 at 1366', rooms.length === 8 && rooms.every((x) => !x.small.length), rooms.filter((x) => x.small.length).map((x) => ({ w: x.w, id: x.id, small: x.small.slice(0, 6) })));
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

console.log(`COSTS ${J(costs)} (ms: first open to name, figure and lines; one letter in the words, median of 12)`);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nCHARACTER-SCREEN-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nCHARACTER-SCREEN-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
