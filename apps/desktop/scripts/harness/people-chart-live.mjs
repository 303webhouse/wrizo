// THE PEOPLE CHART, LIVE (PRESETS-B; Part C; Fable, Dec 22, 4:21 pm: world-a 02 to 04). Machina. A People Board with three generations, two couples, a parent in the Trash, two Cards that name each other as
// Parent, one person with no parent and no House, three Houses, and drawn pictures (a signed-in writer against a stand-in server in the page, as people-pickers-live does).
//   once:
//     V   the Lineage mark is offered on the People Board; not on a Board whose kinds have no Person, nor on a Board with no kinds, nor in Arbor yet
//   the first room of each size:
//     O [size]    a press opens the Card at the chart's right, clear of the chart and dimming nothing; another press moves it; × leaves the chart standing
//     R   the view marks do not move when the chart opens
//     S   looking saves nothing
//   at 2560 x 1250 and 1366 x 768, night and day:
//     F [size room]  Family: the rows, the couples' double line box to box, a line to each child ending on their head, children centred under their parents, filled boxes of the drawn size, the Trash gap,
//                    "No Parent Yet", the loop in its own strip with its large arrow, an initial that skips "The"; Born at 2560, left out at 1366
//     H [size room]  Houses: three columns with their counts, filled rows with Born at the right end (left out at 1366), "No House Yet"
//
// Run:  node apps/desktop/scripts/harness/people-chart-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 13;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
let spot = 0;
const card = (id, text, extra = {}) => { const i = spot++; return { id, kind: 'text', x: 0.02 + (i % 5) * 0.19, y: 0.04 + Math.floor(i / 5) * 0.17, w: 0.17, h: 0.13, z: 1, text, updatedAt: AT, ...extra }; };
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const link = (id, name, to) => ({ id, name, type: 'link', ...(to ? { to } : {}) });
const PERSON = def('person', 'Person', [link('parent', 'Parent', 'person'), link('parent2', 'Other Parent', 'person'), link('partner', 'Partner', 'person'), link('house', 'House', 'house'), { id: 'born', name: 'Born', type: 'text' }, link('portrait', 'Portrait')]);
const HOUSE = def('house', 'House', [link('crest', 'Crest'), link('seat', 'Seat')]);
const BOARD = 'pk-chart';
const to = (b) => ({ e: BOARD, b });
const person = (id, name, house, born, extra = {}) => card(id, name, { cardKind: 'person', fields: { ...(house ? { house: to(house) } : {}), ...(born ? { born: `Ledger ${born}` } : {}), ...extra } });
const kin = (a, b) => ({ parent: to(a), ...(b ? { parent2: to(b) } : {}) });

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');   // the picture waits on the device and shows from the device's own copy: this stand-in serves no files
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
// drawn stand-ins: a head and shoulders, and a shield
const DRAW = `window.__portrait = (ground) => new Promise((res) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = ground; g.fillRect(0, 0, 320, 400); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(160, 140, 72, 0, 7); g.fill(); g.beginPath(); g.ellipse(160, 370, 130, 140, 0, 0, 7); g.fill(); c.toBlob(res, 'image/png'); });
window.__shield = () => new Promise((res) => { const c = document.createElement('canvas'); c.width = 300; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = '#f0ede4'; g.fillRect(0, 0, 300, 300); g.strokeStyle = '#23272c'; g.lineWidth = 14; g.beginPath(); g.moveTo(60, 50); g.lineTo(240, 50); g.lineTo(240, 150); g.quadraticCurveTo(230, 230, 150, 265); g.quadraticCurveTo(70, 230, 60, 150); g.closePath(); g.stroke(); c.toBlob(res, 'image/png'); });`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  const press = async (sel, wait = 600) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };
  const open = async (board, room, theme = 'machina') => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${board}'); null`);
    await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas [data-box-id], [data-people-chart]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`);
    await sleep(900);
  };
  const boot = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('wrizo-files'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await sleep(1200);
    await ev(DRAW + 'null');
    const refs = await ev(`(async () => { const out = []; for (const p of [await __portrait('#c5cbd3'), await __portrait('#d8d2c4'), await __shield()]) { const a = await wrizoFiles.addFile(p, out.length + '.png'); out.push(a.ref || a.why); } return out; })()`);
    spot = 0;
    const people = [
      person('ansel', 'Ansel Ferrow', 'ferrow', 352),
      person('hesper', 'Hesper Oake', 'oake', 361, { partner: to('tam'), portrait: to('ph1') }),
      person('tam', 'Tam Oake', 'oake', 358),
      person('dob', 'Dob', 'ferrow', 386, { ...kin('ansel'), partner: to('sela'), portrait: to('ph2') }),
      person('sela', 'Sela Oake', 'oake', 393, kin('hesper', 'tam')),
      person('maren', 'Maren Oake', 'oake', 391, kin('hesper', 'tam')),
      person('jory', 'Jory Oake', 'oake', 389, kin('hesper', 'tam')),
      person('pip', 'Pip', 'ferrow', 418, kin('dob', 'sela')),
      person('wen', 'Abbot Wen', 'abbey', null, kin('ilse')),
      person('ilse', 'Brother Ilse', 'abbey', null, kin('wen')),
      person('hull', 'The Hull-Counter', null, null),
      person('wat', 'Wat', null, null, kin('orrin')),
      person('orrin', 'Orrin', null, null),
      card('oake', 'Oake\nHarbour-keepers of Varn since the flood.', { cardKind: 'house', fields: { crest: to('cr1') } }),
      card('ferrow', 'Ferrow\nFerrymen at Orrin’s Ford.', { cardKind: 'house' }),
      card('abbey', 'Glass Abbey', { cardKind: 'house' }),
      card('ph1', 'Hesper at the harbour', { file: refs[0] }), card('ph2', 'Dob at the ford', { file: refs[1] }), card('cr1', 'The Oake shield', { file: refs[2] }),
      META, PERSON, HOUSE];
    people.find((b) => b.id === 'orrin').deletedAt = AT;
    const places = [card('varn', 'Varn', { cardKind: 'pl' }), META, def('pl', 'Place', [])];
    const bare = [card('lone', 'A note'), META];
    await ev(`(() => { const make = (id, text, boxes) => window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'loose', boxes });
      make(${J(BOARD)}, 'People', ${J(people)}); make('pk-places', 'Places', ${J(places)}); make('pk-bare', 'A bare Board', ${J(bare)}); window.wrizoFlushNow(); return true; })()`);
    await open(BOARD, room);
    return refs;
  };
  const stored = () => ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(BOARD)}); return JSON.stringify(e && e.boxes); })()`);
  // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
  //> const marks = () => ev("[...document.querySelectorAll('.show-as-btn')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.view, b.getAttribute('aria-label'), Math.round(r.left), Math.round(r.top)]; })");
  const marks = async () => {
    await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(300);
    const m = await ev("[...document.querySelectorAll('.show-as-btn[data-view]')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.view, b.getAttribute('aria-label') || b.textContent.trim(), Math.round(r.left), Math.round(r.top)]; })");
    await app.key('Escape'); await sleep(300);
    return m;
  };

  const FAMILY = () => ev(`(async () => {
    const root = document.querySelector('[data-people-chart="family"]'); if (!root) return null;
    await Promise.all([...root.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    const rows = [...root.querySelectorAll('[data-chart-row]')].map((r) => [...r.querySelectorAll('.wz-pc-couple')].map((c) => [...c.querySelectorAll('.wz-pc-seat')].map((s) => s.dataset.chartCard || ('gap:' + s.dataset.chartGap)).join('+')).sort());
    const area = root.querySelector('.wz-pc-family').getBoundingClientRect();
    const tops = [...root.querySelectorAll('[data-chart-row] .wz-pc-seat[data-chart-card]')].map((s) => { const r = s.getBoundingClientRect(); return { id: s.dataset.chartCard, x: r.left + r.width / 2 - area.left, y: r.top - area.top }; });
    const paths = [...root.querySelectorAll('.wz-pc-lines path')].map((p) => { const end = p.getPointAtLength(p.getTotalLength()); const hit = tops.find((t) => Math.abs(t.x - end.x) < 2 && Math.abs(t.y - end.y) < 2); return hit ? hit.id : null; });
    const mate = root.querySelector('.wz-pc-mate + .wz-pc-mate');
    const double = mate ? [getComputedStyle(mate, '::before').borderTopStyle, getComputedStyle(mate, '::before').borderBottomStyle] : null;
    const strips = [...root.querySelectorAll('[data-chart-strip]')].map((s) => [s.dataset.chartStrip, s.querySelector('.wz-pc-strip-head').textContent.trim(), [...s.querySelectorAll('[data-chart-card]')].map((c) => c.dataset.chartCard), (s.querySelector('.wz-pc-loop-words')?.textContent || '').trim()]);
    const born = root.querySelector('[data-chart-row] [data-chart-card="jory"] .wz-pc-born');
    const faces = [...root.querySelectorAll('[data-chart-row] [data-chart-card="hesper"] img, [data-chart-row] [data-chart-card="dob"] img')].map((i) => i.naturalWidth > 0);
    const box = (id) => root.querySelector('[data-chart-row] .wz-pc-seat[data-chart-card="' + id + '"]').getBoundingClientRect();
    const mid = (id) => { const r = box(id); return r.left + r.width / 2; };
    const under = { pip: Math.abs(mid('pip') - (mid('dob') + mid('sela')) / 2), oake: Math.abs((mid('hesper') + mid('tam')) / 2 - (mid('sela') + mid('maren') + mid('jory')) / 3), ansel: Math.abs(mid('ansel') - mid('dob')) };
    const between = box('tam').left - box('hesper').right;
    const line = mate ? parseFloat(getComputedStyle(mate, '::before').width) : 0;
    const paint = (el) => getComputedStyle(el).backgroundColor;
    const initial = root.querySelector('[data-chart-row] [data-chart-card="maren"] .wz-pc-face.wz-pc-initial');
    const fill = { box: paint(root.querySelector('[data-chart-row] .wz-pc-seat[data-chart-card="maren"]')), tile: initial ? paint(initial) : null };
    const sized = [Math.round(box('maren').width), Math.round(box('maren').height)];
    const hull = (root.querySelector('[data-chart-strip="noparent"] [data-chart-card="hull"] .wz-pc-face')?.textContent || '').trim();
    const arrow = root.querySelector('.wz-pc-loop-arrow')?.getBoundingClientRect().width || 0;
    const gap = (root.querySelector('[data-chart-gap]')?.textContent || '').trim();
    return { under, between, line, fill, sized, hull, arrow: Math.round(arrow), rows, paths: paths.sort(), double, strips, born: born ? [born.textContent, getComputedStyle(born).display !== 'none'] : null, faces, gap, inside: root.getBoundingClientRect().left >= -1 && root.getBoundingClientRect().right <= window.innerWidth + 1 };
  })()`);
  const HOUSES = () => ev(`(() => {
    const root = document.querySelector('[data-people-chart="houses"]'); if (!root) return null;
    const columns = [...root.querySelectorAll('[data-chart-house]')].map((c) => [c.dataset.chartHouse, (c.querySelector('.wz-pc-count')?.textContent || '').trim(), [...c.querySelectorAll('.wz-pc-member')].map((m) => m.dataset.chartCard)]);
    const crest = !!root.querySelector('[data-chart-house="oake"] .wz-pc-house-head img');
    const row = root.querySelector('[data-chart-house="oake"] .wz-pc-member[data-chart-card="tam"]');
    const born = row.querySelector('.wz-pc-born');
    const member = { fill: getComputedStyle(row).backgroundColor, face: Math.round(row.querySelector('.wz-pc-face').getBoundingClientRect().width), born: born && getComputedStyle(born).display !== 'none' ? Math.round(row.getBoundingClientRect().right - born.getBoundingClientRect().right) : null };
    const strips = [...root.querySelectorAll('[data-chart-strip]')].map((s) => [s.dataset.chartStrip, s.querySelector('.wz-pc-strip-head').textContent.trim(), [...s.querySelectorAll('[data-chart-card]')].map((c) => c.dataset.chartCard)]);
    return { columns, crest, strips, member };
  })()`);

  let first = true;
  for (const size of [[2560, 1250], [1366, 768]]) {
    for (const room of ['night', 'day']) {
      const tag = `${size[0]} ${room}`;
      await boot(size, room);
      const before = await stored();
      const canvasMarks = await marks();
      await press('.show-as-btn[data-view="chart"]', 900);
      await soft("!!document.querySelector('[data-people-chart]')", 8000);
      if ((await ev("document.querySelector('[data-people-chart]')?.dataset.peopleChart")) !== 'family') await press('[data-chart-mode="family"]');
      await sleep(700);
      const f = await FAMILY();
      ok(`F [${tag}] Family: three rows with couples side by side on a double line, a line to each child ending on their head, the Trash gap, "No Parent Yet", the loop in its own strip; Born ${size[0] >= 1920 ? 'shown' : 'left out'}`,
        !!f && J(f.rows) === J([['ansel', 'gap:trash', 'hesper+tam'], ['dob+sela', 'jory', 'maren', 'wat'], ['pip']]) && J(f.paths) === J(['dob', 'jory', 'maren', 'pip', 'sela', 'wat']) && J(f.double) === J(['solid', 'solid'])
        && J(f.strips) === J([['noparent', 'No Parent Yet 1', ['hull'], ''], ['loop', 'Loop 2', ['wen', 'ilse'], 'Each Names The Other As Parent']]) && J(f.born) === J(['Ledger 389', size[0] >= 1920]) && f.faces.length >= 2 && f.faces.every(Boolean) && f.gap === 'In the Trash' && f.inside
        && f.under.pip < 2 && f.under.oake < 2 && f.under.ansel < 2 && Math.abs(f.between - f.line) < 1.5 && f.line === (size[0] >= 2560 ? 176 : 28) && f.fill.box !== f.fill.tile && f.fill.box !== 'rgba(0, 0, 0, 0)'
        && J(f.sized) === J(size[0] >= 2560 ? [300, 94] : [196, 60]) && f.hull === 'H' && f.arrow === (size[0] >= 2560 ? 52 : 34), f);

      await press('[data-chart-mode="houses"]', 900);
      const h = await HOUSES();
      ok(`H [${tag}] Houses: three columns with their counts, people by Born, and "No House Yet"`,
        !!h && J(h.columns) === J([['oake', '5 People', ['tam', 'hesper', 'jory', 'maren', 'sela']], ['ferrow', '3 People', ['ansel', 'dob', 'pip']], ['abbey', '2 People', ['wen', 'ilse']]]) && h.crest
        && J(h.strips) === J([['nohouse', 'No House Yet 2', ['hull', 'wat']]]) && h.member.fill !== 'rgba(0, 0, 0, 0)' && h.member.face === (size[0] >= 2560 ? 54 : 42)
        && (size[0] >= 1920 ? h.member.born !== null && h.member.born <= 24 : h.member.born === null), h);

      if (room === 'night') {
        // the Card at the chart's right (still in Houses)
        const side = () => ev(`(() => { const d = document.querySelector('.board-popup'); const back = document.querySelector('.board-popup-backdrop'); const chart = document.querySelector('[data-people-chart] .wz-pc-scroll'); if (!d || !back || !chart) return null;
          return { beside: back.classList.contains('wz-pc-beside'), dim: getComputedStyle(back).backgroundColor, gap: Math.round(d.getBoundingClientRect().left - chart.getBoundingClientRect().right), inside: d.getBoundingClientRect().right <= window.innerWidth, text: d.textContent || '' }; })()`);
        await press('[data-chart-house="oake"] .wz-pc-house-head', 1100);
        const one = await side();
        await press('[data-chart-house="ferrow"] [data-chart-card="dob"]', 1100);
        const two = await side();
        await press('.board-popup-done', 900);
        await press('[data-chart-mode="family"]', 900);
        await press('[data-chart-row] [data-chart-card="jory"]', 1100);
        const three = await side();
        // the drawn family fits beside the Card: its own right-hand box is wholly in view (without the gap child of this check's world, which the drawings have not)
        const fits = await ev(`(() => { const s = document.querySelector('[data-people-chart] .wz-pc-scroll').getBoundingClientRect(); return Math.round(s.right - document.querySelector('[data-chart-row] .wz-pc-seat[data-chart-card="jory"]').getBoundingClientRect().right); })()`);
        const marked = await ev("!!document.querySelector('[data-chart-card=\"jory\"][data-open-card]')");
        await press('.board-popup-done', 900);
        const stands = await ev("!!document.querySelector('[data-people-chart=\"family\"] [data-chart-card=\"jory\"]') && !document.querySelector('.board-popup')");
        const at = (v, words) => !!v && v.beside && v.dim === 'rgba(0, 0, 0, 0)' && v.gap >= 0 && v.inside && v.text.includes(words);
        ok(`O [${size[0]}]: a press opens the Card at the chart's right, clear of it and dimming nothing; another press moves it; × leaves the chart standing`,
          at(one, 'Harbour-keepers') && at(two, 'Dob') && !two.text.includes('Harbour-keepers') && at(three, 'Jory Oake') && marked && stands && fits >= 0,
          { one: one && { ...one, text: one.text.slice(0, 60) }, two: two && { ...two, text: two.text.slice(0, 60) }, three: three && { ...three, text: three.text.slice(0, 60) }, marked, stands, fits });
      }

      if (!first) continue;
      first = false;
      await press('[data-chart-mode="family"]', 700);
      const chartMarks = await marks();
      ok('R: the view marks do not move when the chart opens', chartMarks.length >= 3 && J(chartMarks) === J(canvasMarks), { canvasMarks, chartMarks });
      const after = await stored();
      ok('S: looking at the chart saves nothing', before === after && !after.includes('"chart"'), { same: before === after });

      await open('pk-places', room);
      const places = (await marks()).map((m) => m[0]);
      await open('pk-bare', room);
      const bare = (await marks()).map((m) => m[0]);
      await open(BOARD, null, 'plateau');
      const arbor = (await marks()).map((m) => m[0]);
      // PARKED (PRESETS-B, Dec 22: the chart is in every theme that has Plans now; Fable, 7:32 pm). The former lines, verbatim:
      //>ok('V: "Lineage" is offered on the People Board only: not on a Board whose kinds have no Person, not on one with no kinds, not in Arbor yet',
      //>canvasMarks.some((m) => m[0] === 'chart' && m[1] === 'Lineage') && places.includes('table') && !places.includes('chart') && !bare.includes('chart') && arbor.includes('table') && !arbor.includes('chart'), { canvas: canvasMarks.map((m) => m[0]), places, bare, arbor });
      ok('V [successor]: "Lineage" is offered on the People Board only: not on a Board whose kinds have no Person, not on one with no kinds, and in Arbor too',
        // SUPERSEDED (Dec 25, Fable 4:00 am: one set of words, the chart's view is Family), verbatim:
        //> canvasMarks.some((m) => m[0] === 'chart' && m[1] === 'Lineage') && places.includes('table') && !places.includes('chart') && !bare.includes('chart') && arbor.includes('table') && arbor.includes('chart'), { canvas: canvasMarks.map((m) => m[0]), places, bare, arbor });
        canvasMarks.some((m) => m[0] === 'chart' && m[1] === 'Family') && places.includes('table') && !places.includes('chart') && !bare.includes('chart') && arbor.includes('table') && arbor.includes('chart'), { canvas: canvasMarks.map((m) => m[0]), places, bare, arbor });
    }
  }
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-CHART-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-CHART-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
