// nomad-cards-b.mjs - NOMAD: CARDS, OPTION B (Nick, Dec 17, 8:22 pm, ruling 7: "Let's go with the bracket mockup for now"; Fable's order item 2a, sketches F:\wrizo-work\fable-orders\nomad-cards-dec17\
// "B"): no edge at rest, her words on the ground, a short line starts each Card; corner brackets show the Card's bounds while the pointer is over it, and while it is selected, dragged or sized, and
// on a touch screen after a tap (a tap selects). The loop stone and its wobbling line go. Two Cards close together must still read as two. The open Card keeps today's cream sheet.
// Read live on a Board in Nomad with five text Cards (two of them 1% of the Board apart), from the browser's computed styles (the Card's ::before is the line, and the brackets while they show):
//   B1  at rest: no loop is drawn round any Card (no mask on its ::before) and no box (its words' border and background are clear)
//   B2  at rest: a short line starts each Card - above its top-left corner, 16 to 40 px long and 1 to 3 px thick, 3:1 or more on the ground
//   B3  the pointer over a Card (a real mouse move): its corner brackets stand round its bounds (its ::before encloses the Card and carries eight more strokes); the other Cards stay at rest
//   B4  a Card selected with a real click keeps its brackets after the pointer leaves it
//   B5  the two Cards 1% apart read as two: each has its own line, the lines do not touch, and each Card's words start at its own left edge (left-aligned)
// PARKED, NOT DELETED (Fable, Dec 22, 5:32 pm: "The open Card is day cream at night. It wears the night's own colours, like every other window"):
//>   B6  the open Card (a real double-click) keeps today's cream sheet (#FBF6EA)
//   B6b the open Card (a real double-click), by night, wears the night's own window ground (#200D0E)
//   B7  day: B1, B2 and B3 hold by day too
// PICTURE 04 (Fable, Dec 17, 10:32 pm, item 3a: "your nomad/cards-b, brought to picture 04's five states (rest, pointer over, selected, dragged, two close together)"; the Wrizors' nomad-ui-04):
//   B8  the pointer over a Card brightens its words from the muted tone to the ink
//   B12 two Cards 1% apart, the pointer over the first: its brackets stay inside its own width and touch nothing of its neighbour's start line, night and day (Fable, Dec 18, 2:25 am, 1.3)
//   B13 a Card selected: its size handle stands clear of the bottom-right bracket corner, night and day (Fable, Dec 18, 5:31 am)
//   B9  a Card selected with a real click: its brackets are orange (--choice), and a tick stands above its top-right corner, in orange
//   B10 a Card dragged with a real pointer (pressed, moved, not yet let go): it lifts - its face on a tone, with a shadow, its brackets in the ink - and a dashed line holds its place where it
//       started (one line, at its old top-left, at least 60% of its width); let go, the line goes and the Card lies down again
//   B11 day: B8, B9 and B10 hold by day, and the orange carries the ink keyline (a drop shadow), as Nomad's other orange marks do by day
// ROUND 2, N1b (Nick, Dec 18, notes B and E; the Wrizors' picture 06; ruled Dec 19, 12:54 pm): round 1's corner brackets are gone. Each line that read them is parked beside its successor:
//   B2b at rest: a small orange caret starts each Card, just left of its first line (2 px wide, 12 to 24 px tall, 3:1 on the ground), and no circle shows
//   B3b the pointer over a Card: an orange circle comes in round its caret (28 to 40 px, round); the other Cards show none
//   B4b a Card selected with a real click keeps its circle after the pointer leaves
//   B5b two Cards 1% apart read as two: each has its own caret, the carets do not touch, the right one's caret stands clear of the left Card, words from each Card's own left edge
//   B7b day: no loop or box, the caret starts each Card, and the circle comes in under the pointer
//   B9b a Card selected: its circle stays lit (orange, solid, with an orange tint inside), and no tick or underline is drawn
//   B10b a Card dragged: it lifts on a tone with a shadow, its circle in her ink, and a dashed line holds its place; let go, it lies down
//   B11b day: the words brighten, the selection's circle is lit with the ink keyline, and the drag lifts and holds its place
//   B12b two Cards 1% apart, the pointer over the first: its circle touches neither its neighbour's caret nor its neighbour, night and day
//   B14 the circle stands clear of her words: at least 5 px between its outer edge and the first glyph of the Card under the pointer, at 1366 and at 2560, night and day (Fable, Dec 19, 9:03 pm)
//   B13b a Card selected: its size handle stands within 24 px of its bottom-right corner, clear of its circle, night and day
// Every opening reads back the theme and the room it wears. Verdict: `NOMAD-CARDS-B VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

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
const STOCK = [251, 246, 234], NIGHT = [32, 13, 14];   // --card-stock (B6, parked) and the night's --chrome-surface (nomad-v1.css)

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
    // ROUND 2, N1b: a colour-mix tint computes as color(srgb r g b / a), read too
    const rgb = (s) => { const c = /^color\\(srgb ([\\d.]+) ([\\d.]+) ([\\d.]+)(?: \\/ ([\\d.]+))?\\)/.exec(s || ''); if (c) return c[4] !== undefined && parseFloat(c[4]) === 0 ? null : [1, 2, 3].map((i) => Math.round(parseFloat(c[i]) * 255)); const m = /^rgba?\\(([^)]+)\\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length > 3 && p[3] === 0 ? null : p.slice(0, 3).map(Math.round); };
    const hex = (h) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((h || '').trim()); return m ? [1, 2, 3].map((i) => parseInt(m[i], 16)) : null; };
    const ground = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground'));
    const ink = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ink')), muted = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-muted')), choice = hex(getComputedStyle(document.documentElement).getPropertyValue('--choice'));
    const act = hex(getComputedStyle(document.documentElement).getPropertyValue('--nomad-act')) || choice;   // ROUND 2: the act colour (#A65300 by day)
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
          ring: parseFloat(b.borderTopWidth) > 0 ? rgb(b.borderTopColor) : null, ringStyle: b.borderTopStyle, radius: b.borderTopLeftRadius, caret: (b.backgroundSize.split(',')[0] || '').trim(),
          rect: left === null || top === null || w === null || h === null ? null : [Math.round(r.left + left), Math.round(r.top + top), Math.round(w), Math.round(h)] },
        text: ts ? { border: rgb(ts.borderTopColor) && parseFloat(ts.borderTopWidth) > 0 ? ts.borderTopColor : null, bg: rgb(ts.backgroundColor), align: ts.textAlign, first: Math.round(t.getBoundingClientRect().left), glyph: (() => { const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.search(/\\S/); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getBoundingClientRect(); return q.width ? q.left : null; } } return null; })(), color: rgb(ts.color), shadow: ts.boxShadow } : null,
        cols, filter: b.filter, lifted: box.getAttribute('data-lifted'),
        handle: (() => { const hd = box.querySelector(':scope > .board-handle'); if (!hd) return null; const q = hd.getBoundingClientRect(); return q.width < 1 ? null : [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; })(),
        after: { content: a.content, color: rgb(a.color), filter: a.filter, rect: al === null || at === null || aw === null || ah === null ? null : [Math.round(r.left + al), Math.round(r.top + at), Math.round(aw), Math.round(ah)] } };
    }
    const held = [...document.querySelectorAll('.nomad-held-place')].map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], style: s.borderTopStyle, width: parseFloat(s.borderTopWidth), color: rgb(s.borderTopColor), shown: s.display !== 'none' && s.visibility !== 'hidden' }; });
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), ground, ink, muted, choice, act, cards: out, held };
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

  // ROUND 2, N1b: the caret (the ::before's first layer, drawn at its middle) and the circle (the ::before's own border)
  const caretRect = (c) => { if (!c || !c.before.rect) return null; const m = /^([\d.]+)px ([\d.]+)px$/.exec(c.before.caret || ''); if (!m) return null; const [x, y, w, h] = c.before.rect, cw = +m[1], ch = +m[2]; return [x + w / 2 - cw / 2, y + h / 2 - ch / 2, cw, ch]; };
  const caretOk = (s) => { const bad = []; for (const id of IDS) { const c = s.cards[id]; if (!c) { bad.push(id + ' missing'); continue; } const k = caretRect(c), [cx, cy] = c.card;
    if (!k) { bad.push(id + ' no caret'); continue; } const mx = k[0] + k[2] / 2, my = k[1] + k[3] / 2;
    if (!(k[2] >= 1.5 && k[2] <= 3 && k[3] >= 12 && k[3] <= 24)) bad.push(`${id} caret ${k[2]}x${k[3]}`);
    if (!(mx >= cx - 18 && mx <= cx - 4 && my >= cy && my <= cy + 24)) bad.push(`${id} caret at ${Math.round(mx)},${Math.round(my)} card ${cx},${cy}`);
    if (!s.act || !c.cols.some((x) => x.every((v, i) => Math.abs(v - s.act[i]) <= 2)) || ratio(s.act, s.ground) < 3) bad.push(`${id} not the act orange, 3:1 ${J(c.cols)} ${J(s.act)}`);
    if (c.before.ring) bad.push(`${id} circle at rest ${J(c.before.ring)}`); } return bad; };
  const ringed = (c, col, style = 'solid') => !!(c && c.before.rect && c.before.ring && col) && c.before.ring.every((v, i) => Math.abs(v - col[i]) <= 2) && c.before.ringStyle === style && c.before.radius === '50%'
    && c.before.rect[2] >= 22 && c.before.rect[2] <= 40 && Math.abs(c.before.rect[2] - c.before.rect[3]) <= 1;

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

  // B14 at 2560: the same Board in the wide window, the pointer over cb-b
  const wide = async (room) => { await open(room); await app.emulateDpr(1, 2560, 1250); await sleep(900); const p = await centre('cb-b'); await app.mouseMove(p.x, p.y); await sleep(400); const s = await ev(READ); await app.mouseMove(2550, 1240); await sleep(200); return s; };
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
  const wideNight = await wide('dark'), wideDay = await wide('light');
  // B14: the hovered circle's outer edge (its ::before box, the ring drawn on its border) and the first glyph's left edge
  const gapOf = (s) => { const c = s && s.cards && s.cards['cb-b']; if (!c || !c.before.rect || !c.text || c.text.glyph == null || !c.before.ring) return null; return Math.round((c.text.glyph - (c.before.rect[0] + c.before.rect[2])) * 10) / 10; };
  { const g = { n1366: gapOf(night.over), d1366: gapOf(day.over), n2560: gapOf(wideNight), d2560: gapOf(wideDay) }; ok('B14 the circle stands clear of her words: 5 px or more between its outer edge and the first glyph, at 1366 and 2560, night and day', Object.values(g).every((v) => v !== null && v >= 5), J({ gap: g, wide: wideNight && wideNight.cards['cb-b'] && { card: wideNight.cards['cb-b'].card, ring: wideNight.cards['cb-b'].before.rect, glyph: wideNight.cards['cb-b'].text && wideNight.cards['cb-b'].text.glyph } })); }
  console.log('night', J(night));
  console.log('picked', J(picked));
  console.log('day', J(day));

  const r1 = restOk(night.rest);
  ok('B1 at rest: no loop round any Card and no box', night.rest.room === 'dark' && r1.length === 0, J(r1));
  const r2 = lineOk(night.rest);
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B2 at rest: a short line starts each Card, above its top-left corner, 3:1 on the ground', night.rest.room === 'dark' && r2.length === 0, J({ bad: r2, sample: night.rest.cards['cb-a'] && night.rest.cards['cb-a'].before }));
  const r2b = caretOk(night.rest);
  ok('B2b at rest: a small orange caret starts each Card, just left of its first line, 3:1 on the ground, and no circle shows [N1b successor]', night.rest.room === 'dark' && r2b.length === 0, J({ bad: r2b, sample: night.rest.cards['cb-a'] && night.rest.cards['cb-a'].before }));
  const others = IDS.filter((id) => id !== 'cb-b');
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B3 the pointer over a Card: its corner brackets stand round it; the others stay at rest', bracketed(night.over.cards['cb-b']) && others.every((id) => !bracketed(night.over.cards[id])), J({ over: night.over.cards['cb-b'], rest: night.rest.cards['cb-b'] && night.rest.cards['cb-b'].before }));
  ok('B3b the pointer over a Card: an orange circle comes in round its caret; the others show none [N1b successor]', ringed(night.over.cards['cb-b'], night.over.act) && others.every((id) => night.over.cards[id] && !night.over.cards[id].before.ring), J({ over: night.over.cards['cb-b'] && night.over.cards['cb-b'].before, choice: night.over.choice }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B4 a Card selected with a real click keeps its brackets after the pointer leaves', !!picked.cards['cb-d'] && picked.cards['cb-d'].selected === 'true' && bracketed(picked.cards['cb-d']), J(picked.cards['cb-d']));
  ok('B4b a Card selected with a real click keeps its circle after the pointer leaves [N1b successor]', !!picked.cards['cb-d'] && picked.cards['cb-d'].selected === 'true' && ringed(picked.cards['cb-d'], picked.act), J(picked.cards['cb-d'] && picked.cards['cb-d'].before));
  const b = night.rest.cards['cb-b'], c = night.rest.cards['cb-c'];
  const apart = !!(b && c && b.before.rect && c.before.rect && (b.before.rect[0] + b.before.rect[2] < c.before.rect[0] || c.before.rect[0] + c.before.rect[2] < b.before.rect[0]));
  const own = [b, c].every((x) => x && x.text && /^(left|start)$/.test(x.text.align) && Math.abs(x.text.first - x.card[0]) <= 2);
  const meet = (p, q) => !!(p && q) && p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
  const overB = night.over.cards['cb-b'], restC = night.over.cards['cb-c'], dayOverB = day.over.cards['cb-b'], dayRestC = day.over.cards['cb-c'];
  const clear12 = (ob, rc) => !!(ob && rc && ob.before.rect && rc.before.rect) && !meet(ob.before.rect, rc.before.rect) && ob.before.rect[0] + ob.before.rect[2] <= rc.card[0];
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B12 two Cards 1% apart, the pointer over the first: its brackets stay inside its own width and touch nothing of its neighbour (its start line), night and day', clear12(overB, restC) && clear12(dayOverB, dayRestC),
//>    J({ night: { b: overB && { card: overB.card, brackets: overB.before.rect }, c: restC && { card: restC.card, line: restC.before.rect } }, day: { b: dayOverB && dayOverB.before.rect, c: dayRestC && dayRestC.before.rect } }));
  const clear12b = (ob, rc) => !!(ob && rc && ob.before.rect && caretRect(rc)) && !meet(ob.before.rect, caretRect(rc)) && !meet(ob.before.rect, rc.card);
  ok('B12b two Cards 1% apart, the pointer over the first: its circle touches neither its neighbour\'s caret nor its neighbour, night and day [N1b successor]', clear12b(overB, restC) && clear12b(dayOverB, dayRestC),
    J({ night: { b: overB && overB.before.rect, cCaret: caretRect(restC), c: restC && restC.card }, day: { b: dayOverB && dayOverB.before.rect, cCaret: caretRect(dayRestC) } }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B5 two Cards 1% apart read as two: a line each, not touching, words from each Card\'s own left edge', apart && own, J({ b: b && { card: b.card, line: b.before.rect, text: b.text }, c: c && { card: c.card, line: c.before.rect, text: c.text } }));
  const kb = caretRect(b), kc = caretRect(c);
  ok('B5b two Cards 1% apart read as two: a caret each, not touching, the right one clear of the left Card, words from each Card\'s own left edge [N1b successor]', !!(kb && kc) && !meet(kb, kc) && kc[0] >= b.card[0] + b.card[2] - 0.5 && own, J({ b: b && { card: b.card, caret: kb, text: b.text }, c: c && { card: c.card, caret: kc, text: c.text } }));
  // PARKED, NOT DELETED (Fable, Dec 22, 5:32 pm: "The open Card is day cream at night. It wears the night's own colours, like every other window"):
//>  ok('B6 the open Card keeps the cream sheet', opened && !!sheet && sheet.every((v, i) => Math.abs(v - STOCK[i]) <= 2), J({ opened, sheet }));
  ok('B6b the open Card wears the night\'s own window ground', opened && !!sheet && sheet.every((v, i) => Math.abs(v - NIGHT[i]) <= 2), J({ opened, sheet }));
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
  // ROUND 2, N1b: selected, the circle stays lit (solid orange, an orange tint inside) and no tick or underline is drawn; dragged, the circle is in her ink
  const chosenOkB = (s, day) => { const c = s.chosen.cards['cb-d']; if (!c || c.selected !== 'true' || !ringed(c, s.chosen.act)) return false;
    const tint = !!c.before.bg && c.before.bg[0] > c.before.bg[2] + 20; const plain = c.after.content === 'none' || !/\u2713/.test(c.after.content);
    return tint && plain && (!day || /drop-shadow/.test(c.filter)); };
  const heldOkB = (s) => { const c = s.held.cards['cb-e'], b0 = s.before; if (!c || !b0) return false; const lifted = c.lifted === 'true' && !!c.text.bg && c.text.shadow !== 'none' && ringed(c, s.held.ink);
    const moved = Math.abs(c.card[0] - b0.card[0]) >= 40; const line = s.held.held.length === 1 && s.held.held[0].shown && s.held.held[0].style === 'dashed' && Math.abs(s.held.held[0].rect[0] - b0.card[0]) <= 3 && s.held.held[0].rect[1] <= b0.card[1] && s.held.held[0].rect[1] >= b0.card[1] - 20 && s.held.held[0].rect[2] >= b0.card[2] * 0.6;
    const down = s.after.held.length === 0 && !!s.after.cards['cb-e'] && s.after.cards['cb-e'].lifted !== 'true' && !s.after.cards['cb-e'].text.bg; return lifted && moved && line && down; };
  ok('B8 the pointer over a Card brightens its words to the ink', brighten(night), J({ rest: night.rest.cards['cb-b'] && night.rest.cards['cb-b'].text, over: night.over.cards['cb-b'] && night.over.cards['cb-b'].text, ink: night.over.ink }));
  // B13: the bottom-right bracket corner is the last 10 px of the ::before box, both ways; the handle's box must not meet it, with 2 px to spare
  const cornerBR = (c) => c && c.before.rect ? [c.before.rect[0] + c.before.rect[2] - 10, c.before.rect[1] + c.before.rect[3] - 10, 10, 10] : null;
  const grow = (p, n) => p && [p[0] - n, p[1] - n, p[2] + 2 * n, p[3] + 2 * n];
  const handleClear = (s) => { const c = s.chosen.cards['cb-d']; return !!(c && c.handle && cornerBR(c)) && !meet(grow(c.handle, 2), cornerBR(c)); };
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B13 a Card selected: its size handle stands clear of the bottom-right bracket corner, night and day', handleClear(night) && handleClear(day),
//>    J({ night: night.chosen.cards['cb-d'] && { handle: night.chosen.cards['cb-d'].handle, corner: cornerBR(night.chosen.cards['cb-d']) }, day: day.chosen.cards['cb-d'] && { handle: day.chosen.cards['cb-d'].handle, corner: cornerBR(day.chosen.cards['cb-d']) } }));
  const handleNear = (s) => { const c = s.chosen.cards['cb-d']; if (!c || !c.handle || !c.before.rect) return false; const [x, y, w, h] = c.card, hx = c.handle[0] + c.handle[2] / 2, hy = c.handle[1] + c.handle[3] / 2; return Math.hypot(hx - (x + w), hy - (y + h)) <= 24 && !meet(grow(c.handle, 2), c.before.rect); };
  ok('B13b a Card selected: its size handle stands within 24 px of its bottom-right corner, clear of its circle, night and day [N1b successor]', handleNear(night) && handleNear(day), J({ night: night.chosen.cards['cb-d'] && { handle: night.chosen.cards['cb-d'].handle, card: night.chosen.cards['cb-d'].card }, day: day.chosen.cards['cb-d'] && day.chosen.cards['cb-d'].handle }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B9 a Card selected with a real click: orange brackets and a tick above its top-right corner', chosenOk(night, false), J({ card: night.chosen.cards['cb-d'], choice: night.chosen.choice }));
  ok('B9b a Card selected with a real click: its circle stays lit, orange with an orange tint, and no tick or underline [N1b successor]', chosenOkB(night, false), J({ card: night.chosen.cards['cb-d'], choice: night.chosen.choice }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B10 a Card dragged with a real pointer lifts on a tone with a shadow, and a dashed line holds its place; let go, it lies down', heldOk(night), J({ before: night.before && night.before.card, held: night.held.cards['cb-e'], line: night.held.held, after: night.after.held, afterCard: night.after.cards['cb-e'] && night.after.cards['cb-e'].lifted }));
  ok('B10b a Card dragged with a real pointer lifts on a tone with a shadow, its circle in her ink, and a dashed line holds its place; let go, it lies down [N1b successor]', heldOkB(night), J({ before: night.before && night.before.card, held: night.held.cards['cb-e'], line: night.held.held, after: night.after.held }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B11 day: the words brighten, the selection is orange with the ink keyline, and the drag lifts and holds its place', brighten(day) && chosenOk(day, true) && heldOk(day), J({ chosen: day.chosen.cards['cb-d'], held: day.held.cards['cb-e'], line: day.held.held, after: day.after.held }));
  ok('B11b day: the words brighten, the selection\'s circle is lit with the ink keyline, and the drag lifts and holds its place [N1b successor]', brighten(day) && chosenOkB(day, true) && heldOkB(day), J({ chosen: day.chosen.cards['cb-d'], held: day.held.cards['cb-e'], line: day.held.held, after: day.after.held }));
  // PARKED, NOT DELETED (round 2, N1b: round 1's corner brackets are gone; a small orange caret starts each Card and a circle comes in round it):
//>  ok('B7 day: no loop or box, a line starts each Card, and the brackets show under the pointer', day.rest.room === 'light' && d1.length === 0 && d2.length === 0 && bracketed(day.over.cards['cb-b']), J({ d1, d2, over: day.over.cards['cb-b'] }));
  const d2b = caretOk(day.rest);
  ok('B7b day: no loop or box, the caret starts each Card, and the circle comes in under the pointer [N1b successor]', day.rest.room === 'light' && d1.length === 0 && d2b.length === 0 && ringed(day.over.cards['cb-b'], day.over.act), J({ d1, d2b, over: day.over.cards['cb-b'] && day.over.cards['cb-b'].before }));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 14 ? 0 : 1);
console.log(failed ? `NOMAD-CARDS-B VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-CARDS-B VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
