// nomad-cards-b.mjs - NOMAD: CARDS, OPTION B (Nick, Dec 17, 8:22 pm, ruling 7: "Let's go with the bracket mockup for now"; Fable's order item 2a, sketches F:\wrizo-work\fable-orders\nomad-cards-dec17\
// "B"): no edge at rest, her words on the ground, a short line starts each Card; corner brackets show the Card's bounds while the pointer is over it, and while it is selected, dragged or sized, and
// on a touch screen after a tap (a tap selects). The loop stone and its wobbling line go. Two Cards close together must still read as two. The open Card keeps today's cream sheet.
// Read live on a Board in Nomad with five text Cards (two of them 1% of the Board apart), from the browser's computed styles (the Card's ::before is the line, and the brackets while they show):
//   B1  at rest: no loop is drawn round any Card (no mask on its ::before) and no box (its words' border and background are clear)
//   B2  at rest: a short line starts each Card - above its top-left corner, 16 to 40 px long and 1 to 3 px thick, 3:1 or more on the ground
//   B3  the pointer over a Card (a real mouse move): its corner brackets stand round its bounds (its ::before encloses the Card and carries eight more strokes); the other Cards stay at rest
//   B4  a Card selected with a real click keeps its brackets after the pointer leaves it
//   B5  the two Cards 1% apart read as two: each has its own line, the lines do not touch, and each Card's words start at its own left edge (left-aligned)
//   B6  the open Card (a real double-click) keeps today's cream sheet (#FBF6EA)
//   B7  day: B1, B2 and B3 hold by day too
// Every opening reads back the theme and the room it wears. Verdict: `NOMAD-CARDS-B VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const ID = 'cb-board';
const BOXES = [
  { id: 'cb-a', kind: 'text', x: 0.06, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The bell rings at low water and nobody owns up to it.' },
  { id: 'cb-b', kind: 'text', x: 0.36, y: 0.1, w: 0.2, h: 0.1, z: 2, text: 'Find out who holds the guild key.' },
  { id: 'cb-c', kind: 'text', x: 0.57, y: 0.1, w: 0.2, h: 0.1, z: 3, text: 'Mara crosses before dawn. She counts the steps.' },
  { id: 'cb-d', kind: 'text', x: 0.06, y: 0.4, w: 0.2, h: 0.1, z: 4, text: 'Move the letter to chapter three.' },
  { id: 'cb-e', kind: 'text', x: 0.36, y: 0.4, w: 0.22, h: 0.1, z: 5, text: 'A card with no tag, for comparison.' },
];
const IDS = BOXES.map((b) => b.id);
const STOCK = [251, 246, 234];

const lum = ([r, g, b]) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y, o = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...o });
  const click = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await sleep(40); await mouse('mouseReleased', x, y); };
  const dbl = async (x, y) => { await app.mouseMove(x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(60); await mouse('mousePressed', x, y, { clickCount: 2 }); await mouse('mouseReleased', x, y, { clickCount: 2 }); await sleep(300); };
  const AWAY = [1360, 760];

  const open = async (room) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })})`);
    await sleep(500);
    await ev(`location.hash = '#/page/${ID}'`);
    if (!(await soft("!!document.querySelector('.board-canvas [data-box-id=\"cb-e\"]')", 20000))) throw new Error('the Board did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await soft("document.fonts.status === 'loaded'");
    await app.mouseMove(...AWAY);
    await sleep(1000);
  };

  // each Card: its box, its ::before (box in page px, its paint and how many strokes it carries), its words' border, background and alignment
  const READ = `(() => {
    const rgb = (s) => { const m = /^rgba?\\(([^)]+)\\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length > 3 && p[3] === 0 ? null : p.slice(0, 3).map(Math.round); };
    const hex = (h) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((h || '').trim()); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16)) : null; };
    const ground = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground'));
    const px = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
    const out = {};
    for (const id of ${J(IDS)}) {
      const box = document.querySelector('.board-canvas [data-box-id="' + id + '"]');
      if (!box) { out[id] = null; continue; }
      const r = box.getBoundingClientRect(), b = getComputedStyle(box, '::before'), t = box.querySelector('.board-text'), ts = t && getComputedStyle(t);
      const left = px(b.left), top = px(b.top), w = px(b.width), h = px(b.height);
      const strokes = (b.backgroundImage.match(/gradient\\(/g) || []).length;
      out[id] = { card: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], selected: box.getAttribute('data-selected'),
        before: { content: b.content, display: b.display, mask: b.webkitMaskImage || b.maskImage, bg: rgb(b.backgroundColor), strokes, img: b.backgroundImage.slice(0, 60),
          rect: left === null || top === null || w === null || h === null ? null : [Math.round(r.left + left), Math.round(r.top + top), Math.round(w), Math.round(h)] },
        text: ts ? { border: rgb(ts.borderTopColor) && parseFloat(ts.borderTopWidth) > 0 ? ts.borderTopColor : null, bg: rgb(ts.backgroundColor), align: ts.textAlign, first: Math.round(t.getBoundingClientRect().left) } : null };
    }
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), ground, cards: out };
  })()`;
  const centre = (id) => ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);

  const restOk = (s) => {
    const bad = [];
    for (const id of IDS) {
      const c = s.cards[id];
      if (!c) { bad.push(id + ' missing'); continue; }
      const m = c.before.mask;
      if (m && m !== 'none') bad.push(id + ' loop');
      if (c.text && (c.text.border || c.text.bg)) bad.push(id + ' box');
    }
    return bad;
  };
  const lineOk = (s) => {
    const bad = [];
    for (const id of IDS) {
      const c = s.cards[id]; if (!c) { bad.push(id + ' missing'); continue; }
      const R = c.before.rect, [cx, cy] = c.card;
      if (!R || c.before.display === 'none' || c.before.content === 'none') { bad.push(id + ' no line'); continue; }
      const [lx, ly, lw, lh] = R;
      if (!(lw >= 16 && lw <= 40 && lh >= 1 && lh <= 3)) bad.push(`${id} size ${lw}x${lh}`);
      if (!(ly + lh <= cy && ly >= cy - 18 && Math.abs(lx - cx) <= 2)) bad.push(`${id} place ${lx},${ly} card ${cx},${cy}`);
      if (!c.before.bg || !s.ground || ratio(c.before.bg, s.ground) < 3) bad.push(`${id} faint ${J(c.before.bg)}`);
    }
    return bad;
  };
  const bracketed = (c) => { if (!c || !c.before.rect) return false; const [x, y, w, h] = c.before.rect, [cx, cy, cw, ch] = c.card; return x <= cx - 4 && y <= cy - 4 && x + w >= cx + cw + 4 && y + h >= cy + ch + 4 && c.before.strokes >= 9; };

  const run = async (room) => {
    await open(room);
    const rest = await ev(READ);
    const p = await centre('cb-b');
    await app.mouseMove(p.x, p.y);
    await sleep(400);
    const over = await ev(READ);
    await app.mouseMove(...AWAY);
    await sleep(300);
    return { rest, over };
  };

  const night = await run('dark');
  // B4: a real click selects cb-d; the pointer leaves
  const d = await centre('cb-d');
  await click(d.x, d.y);
  await sleep(300);
  await app.mouseMove(...AWAY);
  await sleep(400);
  const picked = await ev(READ);
  // B6: a real double-click opens cb-a
  await ev("document.activeElement && document.activeElement.blur && document.activeElement.blur()");
  const a = await centre('cb-a');
  await dbl(a.x, a.y);
  const opened = await soft("!!document.querySelector('.board-popup')", 6000);
  const sheet = opened ? await ev("(() => { const s = getComputedStyle(document.querySelector('.board-popup')).backgroundColor; return s.replace(/[^0-9.,]/g, '').split(',').slice(0, 3).map((x) => Math.round(parseFloat(x))); })()") : null;
  const day = await run('light');
  console.log('night', J(night));
  console.log('picked', J(picked));
  console.log('day', J(day));

  const r1 = restOk(night.rest);
  ok('B1 at rest: no loop round any Card and no box', night.rest.room === 'dark' && r1.length === 0, J(r1));
  const r2 = lineOk(night.rest);
  ok('B2 at rest: a short line starts each Card, above its top-left corner, 3:1 on the ground', night.rest.room === 'dark' && r2.length === 0, J({ bad: r2, sample: night.rest.cards['cb-a'] && night.rest.cards['cb-a'].before }));
  const others = IDS.filter((id) => id !== 'cb-b');
  ok('B3 the pointer over a Card: its corner brackets stand round it; the others stay at rest', bracketed(night.over.cards['cb-b']) && others.every((id) => !bracketed(night.over.cards[id])), J({ over: night.over.cards['cb-b'], rest: night.rest.cards['cb-b'] && night.rest.cards['cb-b'].before }));
  ok('B4 a Card selected with a real click keeps its brackets after the pointer leaves', !!picked.cards['cb-d'] && picked.cards['cb-d'].selected === 'true' && bracketed(picked.cards['cb-d']), J(picked.cards['cb-d']));
  const b = night.rest.cards['cb-b'], c = night.rest.cards['cb-c'];
  const apart = !!(b && c && b.before.rect && c.before.rect && (b.before.rect[0] + b.before.rect[2] < c.before.rect[0] || c.before.rect[0] + c.before.rect[2] < b.before.rect[0]));
  const own = [b, c].every((x) => x && x.text && /^(left|start)$/.test(x.text.align) && Math.abs(x.text.first - x.card[0]) <= 2);
  ok('B5 two Cards 1% apart read as two: a line each, not touching, words from each Card\'s own left edge', apart && own, J({ b: b && { card: b.card, line: b.before.rect, text: b.text }, c: c && { card: c.card, line: c.before.rect, text: c.text } }));
  ok('B6 the open Card keeps the cream sheet', opened && !!sheet && sheet.every((v, i) => Math.abs(v - STOCK[i]) <= 2), J({ opened, sheet }));
  const d1 = restOk(day.rest), d2 = lineOk(day.rest);
  ok('B7 day: no loop or box, a line starts each Card, and the brackets show under the pointer', day.rest.room === 'light' && d1.length === 0 && d2.length === 0 && bracketed(day.over.cards['cb-b']), J({ d1, d2, over: day.over.cards['cb-b'] }));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 7 ? 0 : 1);
console.log(failed ? `NOMAD-CARDS-B VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-CARDS-B VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
