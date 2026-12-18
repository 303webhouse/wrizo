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
// PICTURE 04 (Fable, Dec 17, 10:32 pm, item 3a: "your nomad/cards-b, brought to picture 04's five states (rest, pointer over, selected, dragged, two close together)"; the Wrizors' nomad-ui-04):
//   B8  the pointer over a Card brightens its words from the muted tone to the ink
//   B12 two Cards 1% apart, the pointer over the first: its brackets stay inside its own width and touch nothing of its neighbour's start line, night and day (Fable, Dec 18, 2:25 am, 1.3)
//   B13 a Card selected: its size handle stands clear of the bottom-right bracket corner, night and day (Fable, Dec 18, 5:31 am)
//   B9  a Card selected with a real click: its brackets are orange (--choice), and a tick stands above its top-right corner, in orange
//   B10 a Card dragged with a real pointer (pressed, moved, not yet let go): it lifts - its face on a tone, with a shadow, its brackets in the ink - and a dashed line holds its place where it
//       started (one line, at its old top-left, at least 60% of its width); let go, the line goes and the Card lies down again
//   B11 day: B8, B9 and B10 hold by day, and the orange carries the ink keyline (a drop shadow), as Nomad's other orange marks do by day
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
    const ink = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ink')), muted = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-muted')), choice = hex(getComputedStyle(document.documentElement).getPropertyValue('--choice'));
    const px = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
    const out = {};
    for (const id of ${J(IDS)}) {
      const box = document.querySelector('.board-canvas [data-box-id="' + id + '"]');
      if (!box) { out[id] = null; continue; }
      const r = box.getBoundingClientRect(), b = getComputedStyle(box, '::before'), t = box.querySelector('.board-text'), ts = t && getComputedStyle(t);
      const left = px(b.left), top = px(b.top), w = px(b.width), h = px(b.height);
      const strokes = (b.backgroundImage.match(/gradient\\(/g) || []).length;
      const a = getComputedStyle(box, '::after'), al = px(a.left), at = px(a.top), aw = px(a.width), ah = px(a.height);
      const cols = (b.backgroundImage.match(/rgba?\\([^)]+\\)/g) || []).map(rgb).filter(Boolean);
      out[id] = { card: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], selected: box.getAttribute('data-selected'),
        before: { content: b.content, display: b.display, mask: b.webkitMaskImage || b.maskImage, bg: rgb(b.backgroundColor), strokes, img: b.backgroundImage.slice(0, 60),
          rect: left === null || top === null || w === null || h === null ? null : [Math.round(r.left + left), Math.round(r.top + top), Math.round(w), Math.round(h)] },
        text: ts ? { border: rgb(ts.borderTopColor) && parseFloat(ts.borderTopWidth) > 0 ? ts.borderTopColor : null, bg: rgb(ts.backgroundColor), align: ts.textAlign, first: Math.round(t.getBoundingClientRect().left), color: rgb(ts.color), shadow: ts.boxShadow } : null,
        cols, filter: b.filter, lifted: box.getAttribute('data-lifted'),
        handle: (() => { const hd = box.querySelector(':scope > .board-handle'); if (!hd) return null; const q = hd.getBoundingClientRect(); return q.width < 1 ? null : [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; })(),
        after: { content: a.content, color: rgb(a.color), filter: a.filter, rect: al === null || at === null || aw === null || ah === null ? null : [Math.round(r.left + al), Math.round(r.top + at), Math.round(aw), Math.round(ah)] } };
    }
    const held = [...document.querySelectorAll('.nomad-held-place')].map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], style: s.borderTopStyle, width: parseFloat(s.borderTopWidth), color: rgb(s.borderTopColor), shown: s.display !== 'none' && s.visibility !== 'hidden' }; });
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), ground, ink, muted, choice, cards: out, held };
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
  // PARKED, NOT DELETED (Fable, Dec 18, 2:25 am, item 1.3: the over-Card's top-right bracket landed on its neighbour's start line; "pull the bracket inside the Card's own width"). The former, verbatim:
  //>const bracketed = (c) => { if (!c || !c.before.rect) return false; const [x, y, w, h] = c.before.rect, [cx, cy, cw, ch] = c.card; return x <= cx - 4 && y <= cy - 4 && x + w >= cx + cw + 4 && y + h >= cy + ch + 4 && c.before.strokes >= 9; };
  // [inside-the-width successor] the brackets stand above and below the Card (4 px or more) and within its own width, left and right, with eight strokes besides the line
  const bracketed = (c) => { if (!c || !c.before.rect) return false; const [x, y, w, h] = c.before.rect, [cx, cy, cw, ch] = c.card; return x >= cx - 1 && y <= cy - 4 && x + w <= cx + cw + 1 && y + h >= cy + ch + 4 && c.before.strokes >= 9; };

  const run = async (room) => {
    await open(room);
    const rest = await ev(READ);
    const p = await centre('cb-b');
    await app.mouseMove(p.x, p.y);
    await sleep(400);
    const over = await ev(READ);
    await app.mouseMove(...AWAY);
    await sleep(300);
    // B9: a real click selects cb-d; the pointer leaves
    const d0 = await centre('cb-d');
    await click(d0.x, d0.y);
    await sleep(300);
    await app.mouseMove(...AWAY);
    await sleep(400);
    const chosen = await ev(READ);
    // B10: a real drag of cb-e: pressed at its middle, moved in steps (buttons held), read while held, then let go
    const e0 = await centre('cb-e');
    await app.mouseMove(e0.x, e0.y);
    await mouse('mousePressed', e0.x, e0.y);
    for (let i = 1; i <= 8; i++) { await mouse('mouseMoved', e0.x + i * 14, e0.y + i * 10); await sleep(40); }
    await sleep(300);
    const held = await ev(READ);
    await mouse('mouseReleased', e0.x + 112, e0.y + 80);
    await sleep(400);
    await app.mouseMove(...AWAY);
    await sleep(300);
    const after = await ev(READ);
    return { rest, over, chosen, held, after, before: rest.cards['cb-e'] };
  };

  const night = await run('dark');
  // B4: the real click inside run() selected cb-d and the pointer left (one click, not two: a second press on a selected Card may start editing it)
  const picked = night.chosen;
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
  const meet = (p, q) => !!(p && q) && p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
  const overB = night.over.cards['cb-b'], restC = night.over.cards['cb-c'], dayOverB = day.over.cards['cb-b'], dayRestC = day.over.cards['cb-c'];
  const clear12 = (ob, rc) => !!(ob && rc && ob.before.rect && rc.before.rect) && !meet(ob.before.rect, rc.before.rect) && ob.before.rect[0] + ob.before.rect[2] <= rc.card[0];
  ok('B12 two Cards 1% apart, the pointer over the first: its brackets stay inside its own width and touch nothing of its neighbour (its start line), night and day', clear12(overB, restC) && clear12(dayOverB, dayRestC),
    J({ night: { b: overB && { card: overB.card, brackets: overB.before.rect }, c: restC && { card: restC.card, line: restC.before.rect } }, day: { b: dayOverB && dayOverB.before.rect, c: dayRestC && dayRestC.before.rect } }));
  ok('B5 two Cards 1% apart read as two: a line each, not touching, words from each Card\'s own left edge', apart && own, J({ b: b && { card: b.card, line: b.before.rect, text: b.text }, c: c && { card: c.card, line: c.before.rect, text: c.text } }));
  ok('B6 the open Card keeps the cream sheet', opened && !!sheet && sheet.every((v, i) => Math.abs(v - STOCK[i]) <= 2), J({ opened, sheet }));
  const d1 = restOk(day.rest), d2 = lineOk(day.rest);
  // PICTURE 04's states
  const same = (a, b) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= 2);
  const brighten = (s) => !!s.over.cards['cb-b'] && same(s.over.cards['cb-b'].text.color, s.over.ink) && same(s.rest.cards['cb-b'].text.color, s.rest.muted);
  const chosenOk = (s, day) => { const c = s.chosen.cards['cb-d']; if (!c || c.selected !== 'true' || !bracketed(c)) return false; const orange = c.cols.filter((x) => same(x, s.chosen.choice)).length >= 8;
    const tick = /\u2713/.test(c.after.content) && same(c.after.color, s.chosen.choice) && !!c.after.rect && c.after.rect[0] + c.after.rect[2] >= c.card[0] + c.card[2] - 24 && c.after.rect[1] + c.after.rect[3] <= c.card[1] + 6;
    return orange && tick && (!day || (/drop-shadow/.test(c.filter) && /drop-shadow/.test(c.after.filter))); };
  const heldOk = (s) => { const c = s.held.cards['cb-e'], b0 = s.before; if (!c || !b0) return false; const lifted = c.lifted === 'true' && !!c.text.bg && c.text.shadow !== 'none' && c.cols.some((x) => same(x, s.held.ink)) && !c.cols.some((x) => same(x, s.held.choice));
    const moved = Math.abs(c.card[0] - b0.card[0]) >= 40; const line = s.held.held.length === 1 && s.held.held[0].shown && s.held.held[0].style === 'dashed' && Math.abs(s.held.held[0].rect[0] - b0.card[0]) <= 3 && s.held.held[0].rect[1] <= b0.card[1] && s.held.held[0].rect[1] >= b0.card[1] - 20 && s.held.held[0].rect[2] >= b0.card[2] * 0.6;
    const down = s.after.held.length === 0 && !!s.after.cards['cb-e'] && s.after.cards['cb-e'].lifted !== 'true' && !s.after.cards['cb-e'].text.bg; return lifted && moved && line && down; };
  ok('B8 the pointer over a Card brightens its words to the ink', brighten(night), J({ rest: night.rest.cards['cb-b'] && night.rest.cards['cb-b'].text, over: night.over.cards['cb-b'] && night.over.cards['cb-b'].text, ink: night.over.ink }));
  // B13: the bottom-right bracket corner is the last 10 px of the ::before box, both ways; the handle's box must not meet it, with 2 px to spare
  const cornerBR = (c) => c && c.before.rect ? [c.before.rect[0] + c.before.rect[2] - 10, c.before.rect[1] + c.before.rect[3] - 10, 10, 10] : null;
  const grow = (p, n) => p && [p[0] - n, p[1] - n, p[2] + 2 * n, p[3] + 2 * n];
  const handleClear = (s) => { const c = s.chosen.cards['cb-d']; return !!(c && c.handle && cornerBR(c)) && !meet(grow(c.handle, 2), cornerBR(c)); };
  ok('B13 a Card selected: its size handle stands clear of the bottom-right bracket corner, night and day', handleClear(night) && handleClear(day),
    J({ night: night.chosen.cards['cb-d'] && { handle: night.chosen.cards['cb-d'].handle, corner: cornerBR(night.chosen.cards['cb-d']) }, day: day.chosen.cards['cb-d'] && { handle: day.chosen.cards['cb-d'].handle, corner: cornerBR(day.chosen.cards['cb-d']) } }));
  ok('B9 a Card selected with a real click: orange brackets and a tick above its top-right corner', chosenOk(night, false), J({ card: night.chosen.cards['cb-d'], choice: night.chosen.choice }));
  ok('B10 a Card dragged with a real pointer lifts on a tone with a shadow, and a dashed line holds its place; let go, it lies down', heldOk(night), J({ before: night.before && night.before.card, held: night.held.cards['cb-e'], line: night.held.held, after: night.after.held, afterCard: night.after.cards['cb-e'] && night.after.cards['cb-e'].lifted }));
  ok('B11 day: the words brighten, the selection is orange with the ink keyline, and the drag lifts and holds its place', brighten(day) && chosenOk(day, true) && heldOk(day), J({ chosen: day.chosen.cards['cb-d'], held: day.held.cards['cb-e'], line: day.held.held, after: day.after.held }));
  ok('B7 day: no loop or box, a line starts each Card, and the brackets show under the pointer', day.rest.room === 'light' && d1.length === 0 && d2.length === 0 && bracketed(day.over.cards['cb-b']), J({ d1, d2, over: day.over.cards['cb-b'] }));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 13 ? 0 : 1);
console.log(failed ? `NOMAD-CARDS-B VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-CARDS-B VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
