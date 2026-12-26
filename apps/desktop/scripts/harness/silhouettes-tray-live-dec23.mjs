// SILHOUETTES: THE TRAY'S FIFTH TOOL ON A BOARD, THE SCREEN (INK, Dec 23, 11:50 pm; silhouettes brief, section 3; plain looks until the Wrizors' pictures stand for it). The real app, a real pointer, real keys. Written after studio-dice-screen (D numbers are TUTOR-B's; these are L).
//   L1  the tool's files are not loaded until its mark is first pressed; then they are (a Page opened cold loads none of it)
//   L2  the Board neither moves, resizes nor remounts as the tool opens, is used and shuts; the open tray stays inside the Board's frame and clear of the zoom bar (1366 and 2560)
//   L3  twelve people stand on one sheet, inside the tray, on one ground line; the Rolled tag stands on it; nobody is pressed and no part has a picture
//   L4  a press on a person (a real pointer, on her) is the one: a brass bar stands under her feet and only hers; her seven parts have small pictures, each with a padlock
//   L5  a part locked holds through Roll Again while the others change; the arrow brings the twelve before back; the worlds are one button and a list: a world pressed is selected, Any World lets them go
//   L6  the keys: the sheet is one stop (Tab reaches it once), the arrows move a quiet bar, Home and End go to the ends, Enter presses
//   L7  In Color shows her colours and its three swatches; a swatch opens its colours on the sheet; a press takes one and the choices stay open; the swatch again brings the twelve back with her first; In Color again takes the colours away
//   L11 a part's picture opens its shapes on the sheet (the person once for each); a press takes one, the choices stay open and the part locks itself; Escape brings the twelve back with her first; the line is sideways to scroll
//   L8  the line slides in .45 s, and not in Minimal
//   L9  nothing here is sent: no request of its own is made by any press, and nothing is written to the browser's storage
//   L10 Escape shuts the tray (and Backspace and Delete never reach the Board's selected Card); back at the Board the tool's last roll is there again at the next press
//   L12-L14 (the Wrizors' moves; Fable, Dec 24, 3:48 pm) a head's choices stand cut close in two rows, all in sight; the one she pressed stands on her Card's Portrait with the pointer away; shut with the corner's cross, the tray opens as she left it, padlock and all, and a world pressed rolls at once
// RED on the tree without the build. Run (from apps/desktop; dist-web built; needs a box turn on the PC, or a hosted run):  node scripts/harness/silhouettes-tray-live-dec23.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
let W = '';
const ok = (name, pass, detail = '') => checks.push({ name: W + name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const TRAY = '[data-dice-tray]', SHEET = '[data-ppl-sheet]';

async function run(app, width, height) {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const press = async (sel, wait = 350) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const top = document.elementFromPoint(x, y); return { x, y, covered: top && !(e === top || e.contains(top)) ? (top.className || top.tagName) : null }; })()`);
    if (!at || at.covered) { unreached.push(sel + ': ' + (at ? 'covered by ' + at.covered : 'not there')); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(wait);
    return true;
  };
  // a press on the i-th person of the sheet: the point is on her feet, in the sheet's own drawing, so a press that misses her finds somebody else
  const personAt = (i) => ev(`(() => { const g = document.querySelectorAll('${SHEET} [data-person]')[${i}]; if (!g) return null; const r = g.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.6) }; })()`);
  const pressPerson = async (i, wait = 350) => { const at = await personAt(i); if (!at) { unreached.push('person ' + i); return false; } await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait); return true; };
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; })()`);
  const loaded = () => ev("performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()).filter((n) => /PeopleTray|studioDice/i.test(n))");
  const storage = () => ev("JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])))");
  const trayOpen = () => ev(`(() => { const t = document.querySelector(${J(TRAY)}); return !!t && !t.hidden && t.getBoundingClientRect().height > 0; })()`);
  const sheetKey = () => ev(`(() => [...document.querySelectorAll('${SHEET} [data-person]')].map((g) => g.innerHTML.length + ':' + g.getAttribute('transform')).join('|'))()`);
  const bars = () => ev(`(() => ({ bar: [...document.querySelectorAll('${SHEET} .wz-ppl-bar')].map((r) => Math.round(r.getBoundingClientRect().left)), point: [...document.querySelectorAll('${SHEET} .wz-ppl-point')].map((r) => Math.round(r.getBoundingClientRect().left)), feet: [...document.querySelectorAll('${SHEET} [data-person]')].map((g) => Math.round(g.getBoundingClientRect().left)) }))()`);
  const parts = () => ev("[...document.querySelectorAll('[data-ppl-part]')].map((p) => p.getAttribute('data-ppl-part') + (p.querySelector('[data-ppl-lock]') ? ':lock' : ''))");
  const countP = () => ev(`document.querySelectorAll('${SHEET} [data-person]').length`);
  const SPY = `(() => { window.__calls = []; const note = (url, body) => window.__calls.push({ url: String(url), body: typeof body === 'string' ? body : '' });
    const f = window.fetch; window.fetch = (u, o) => { note(u?.url ?? u, o?.body); return f(u, o); };
    const open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.open = function (m, u) { this.__u = u; return open.apply(this, arguments); }; XMLHttpRequest.prototype.send = function (b) { note(this.__u, b); return send.apply(this, arguments); };
    const b = navigator.sendBeacon?.bind(navigator); if (b) navigator.sendBeacon = (u, d) => { note(u, d); return b(u, d); }; null; })()`;
  const OWN = ['/api/sync', '/api/prefs', '/api/rail'];
  const others = (list) => list.map((c) => c.url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]).filter((u) => !OWN.includes(u));

  await app.emulateDpr(1, width, height);
  await app.goto('/');
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
    window.wrizoCreateJournalPage({ id: 'sl-p', text: 'A Page\\nIts words.', origin: 'loose', source: 'page', createdAt: at });
    window.wrizoCreateJournalPage({ id: 'sl-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
      { id: 'sl-varn', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.03, y: 0.03, w: 0.2, h: 0.1, z: 1 },
    ] });
    window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/sl-b'");
  await until(`!!document.querySelector('.board-box[data-box-id="sl-varn"]') && !document.querySelector('.wz-splash')`, 'the Board');
  await sleep(1500);
  await ev("document.querySelector('.board-canvas').__sl = 1; null");

  // L1
  const files0 = await loaded();
  await press('[data-dice-mark]', 1200);
  const files1 = await loaded();
  const board0 = await rect('.board-canvas-wrap');
  await press('[data-dice-tool="people"]', 400);
  await until(`!!document.querySelector(${J(SHEET)})`, 'the sheet', 20000);
  await sleep(700);
  const files2 = await loaded();
  ok('L1 the tool\'s file is not loaded when the Board is opened or the dice tray is; the press of its mark loads exactly one more', files0.length === 0 && files1.every((f) => /studioDice/i.test(f)) && files2.filter((f) => /PeopleTray/i.test(f)).length === 1, { files0, files1, files2 });

  // L2, L3
  await ev(SPY);
  const store0 = await storage();
  const tray = await rect(TRAY), frame = await rect('.board-canvas-wrap'), zoom = await rect('.board-zoom'), sheet = await rect(SHEET);
  const same = await ev("document.querySelector('.board-canvas')?.__sl === 1");
  const apart = (a, b) => !!a && !!b && (a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
  ok('L2 the Board does not move, resize or remount as the tool opens, and the open tray stays inside its frame and clear of the zoom bar', J(frame) === J(board0) && same === true && !!tray && tray.l >= frame.l && tray.r <= frame.r && tray.t >= frame.t && apart(tray, zoom), { board0, frame, tray, zoom, same });
  const persons = await ev(`document.querySelectorAll('${SHEET} [data-person]').length`);
  const ground = await ev(`document.querySelectorAll('${SHEET} .wz-ppl-ground').length`);
  await app.waitFor(`(() => { const l = document.querySelector('${SHEET} .wz-ppl-line'); return !!l && l.getAnimations().every((x) => x.playState === 'finished'); })()`, { label: 'the line has slid in', timeout: 5000 }).catch(() => {});   // (Fable, Dec 24: on a busy machine the look came while the twelve were still sliding in)
  const inside = await ev(`(() => { const s = document.querySelector(${J(SHEET)}).getBoundingClientRect(); return [...document.querySelectorAll('${SHEET} [data-person]')].every((g) => { const r = g.getBoundingClientRect(); return r.left >= s.left - 2 && r.right <= s.right + 2 && r.top >= s.top - 2 && r.bottom <= s.bottom + 2; }); })()`);
  const tag = await ev("!!document.querySelector('[data-ppl-rolled]') && getComputedStyle(document.querySelector('[data-ppl-rolled]')).display !== 'none'");
  ok('L3 twelve people on one sheet, all inside it, on one ground line, with the Rolled tag; nobody pressed, and the seven small pictures stand empty and cannot be pressed', persons === 12 && ground === 1 && inside === true && tag === true && (await bars()).bar.length === 0 && (await parts()).length === 7 && (await ev("[...document.querySelectorAll('[data-ppl-pic]')].every((b) => b.disabled)")) === true, { persons, ground, inside, tag, sheet });

  // L4
  const b4 = await bars();
  await pressPerson(3);
  const b5 = await bars(), p5 = await parts();
  // PARKED (Dec 24, the Wrizors: far to near): ... J(p5 order) === J(['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'])
  ok('L4 a press on her feet is a press on her: one brass bar stands under her and only hers, and her seven parts have small pictures (Body, Clothes, Face, Hair, Beard, Hat, In Hand) with a padlock each', b5.bar.length === 1 && Math.abs(b5.bar[0] - b5.feet[3]) <= 6 && p5.length === 7 && p5.every((q) => q.endsWith(':lock')) && J(p5.map((q) => q.split(':')[0])) === J(['build', 'clothes', 'face', 'hair', 'beard', 'hat', 'item']), { b4, b5, p5 });

  // L5
  const hairBefore = await ev("document.querySelector('[data-ppl-part=\"hair\"] .wz-ppl-pic')?.innerHTML.length ?? -1");
  const line0 = await sheetKey();
  await press('[data-ppl-lock="hair"]', 200);
  const locked = await ev("document.querySelector('[data-ppl-lock=\"hair\"]')?.getAttribute('aria-pressed')");
  await press('[data-ppl-roll]', 800);
  const line1 = await sheetKey();
  await press('[data-ppl-back]', 600);
  const line2 = await sheetKey();
  const listShut = await ev("!document.querySelector('[data-ppl-any]')");
  await press('[data-ppl-worldbtn]', 300);
  const listUp = await ev("[...document.querySelectorAll('[role=option][data-ppl-any], [role=option][data-ppl-world]')].length");
  const fits = await ev("(() => { const l = document.querySelector('.wz-ppl-worldlist'); if (!l) return false; const r = l.getBoundingClientRect(), rows = [...l.querySelectorAll('[role=option]')].map((b) => b.getBoundingClientRect()); return r.top >= 0 && r.bottom <= innerHeight && rows.length === 14 && rows.every((b) => b.top >= r.top - 1 && b.bottom <= r.bottom + 1) && l.scrollHeight <= l.clientHeight + 1; })()");
  await press('[data-ppl-world="w"]', 250);
  const world = await ev("document.querySelector('[data-ppl-world=\"w\"]')?.getAttribute('aria-selected')");
  const label = await ev("document.querySelector('[data-ppl-worldbtn]')?.textContent.trim()");
  await press('[data-ppl-any]', 250);
  const anyBack = await ev("document.querySelector('[data-ppl-any]')?.getAttribute('aria-selected') === 'true' && !document.querySelector('[data-ppl-world][aria-selected=\"true\"]')");
  await app.key('Escape'); await sleep(250);
  const listGone = await ev("!document.querySelector('[data-ppl-any]')"), stillOpen = await trayOpen();
  ok('L5 a padlock pressed is shut and Roll Again throws a different line; the arrow back brings the line before back; the worlds are one button with a list that is shut until pressed (Any World and thirteen rows, all fourteen on the screen at once, the list standing over the sheet and not cut by it), a world pressed is selected and named on the button, Any World lets it go, and Escape shuts the list and not the tray', locked === 'true' && line1 !== line0 && line2 === line0 && listShut === true && listUp === 14 && fits === true && world === 'true' && /Western/.test(label ?? '') && anyBack === true && listGone === true && stillOpen === true && hairBefore !== -2, { locked, same01: line0 === line1, back: line2 === line0, listShut, listUp, fits, world, label, anyBack, listGone, stillOpen });

  // L6
  await ev(`document.querySelector(${J(SHEET)}).blur(); null`);
  await app.key('Tab');
  const stops = [];
  for (let i = 0; i < 120; i++) { const on = await ev("document.activeElement === document.querySelector('[data-ppl-sheet]')"); stops.push(on); if (on) break; await app.key('Tab'); }   // (Fable, Dec 24: 40 before; the one she pressed stays pressed through a throw now, so her fourteen buttons stand between, and Tab goes once round the page)
  const focused = stops[stops.length - 1] === true;
  if (focused) {
    await app.key('Home'); await app.key('ArrowRight'); await app.key('ArrowRight');
    const k1 = await bars();
    await app.key('End');
    const k2 = await bars();
    // PARKED (Dec 24, a second press lets go): Home, Enter - the first one is already the one pressed here, and Enter would let them go
    await app.key('End'); await app.key('Enter'); await sleep(250);
    const k3 = await bars();
    await app.key('Enter'); await sleep(250);
    const k4 = await bars();
    ok('L6 the sheet is one stop (Tab reaches it), the arrows move a quiet bar (Home, then two to the right: the third), End goes to the last, Enter presses the one it stands under, and Enter again lets them go', k1.point.length === 1 && Math.abs(k1.point[0] - k1.feet[2]) <= 6 && Math.abs(k2.point[0] - k2.feet[11]) <= 6 && k3.bar.length === 1 && Math.abs(k3.bar[0] - k3.feet[11]) <= 6 && k4.bar.length === 0, { k1, k2, k3, k4 });
  } else ok('L6 the sheet is one stop (Tab reaches it)', false, { stops });

  // L7
  await pressPerson(5);
  const before = await ev(`[...document.querySelectorAll('${SHEET} [data-person]')].map((g) => g.innerHTML)`);
  const swBlack = await ev("document.querySelectorAll('[data-ppl-swatch]').length");
  await press('[data-ppl-ink]', 400);
  const sw3 = await ev("[...document.querySelectorAll('[data-ppl-swatch]')].map((b) => b.getAttribute('data-ppl-swatch'))");
  const colourLine = await ev(`[...document.querySelectorAll('${SHEET} [data-person]')].map((g) => g.innerHTML)`);
  await press('[data-ppl-swatch="set"]', 500);
  const nSets = await countP(), chosenKind = await ev(`document.querySelector('${SHEET}')?.getAttribute('data-ppl-choices')`), wide = await ev(`!!document.querySelector('${SHEET} .wz-ppl-wide')`);
  const barAt = await bars(), meAt = barAt.bar.length;
  const mineBefore = await ev(`document.querySelector('${SHEET} .wz-ppl-bar') ? 1 : 0`);
  await pressPerson(2, 450);
  const after1 = await countP(), still = await ev(`document.querySelector('${SHEET}')?.getAttribute('data-ppl-choices')`), barMoved = await bars();
  await press('[data-ppl-swatch="set"]', 500);
  const back12 = await countP(), first = await bars(), noChoices = await ev(`!document.querySelector('${SHEET}')?.hasAttribute('data-ppl-choices')`);
  await press('[data-ppl-ink]', 400);
  const black = await ev(`[...document.querySelectorAll('${SHEET} [data-person]')].map((g) => g.innerHTML)`);
  ok('L7 In Black has no swatches; In Color shows the colours and three swatches (set, skin, tint); a swatch opens its colours on the sheet (the sheet scrolls sideways, her own under the bar); a press takes one and the choices stay open; the swatch again brings the twelve back with her first under the bar; In Color again takes the colours away', swBlack === 0 && J(sw3) === J(['set', 'skin', 'tint']) && colourLine.some((h, i) => h !== before[i]) && nSets >= 10 && chosenKind === 'set' && wide === true && meAt === 1 && after1 === nSets && still === 'set' && barMoved.bar.length === 1 && back12 === 12 && noChoices === true && first.bar.length === 1 && Math.abs(first.bar[0] - first.feet[0]) <= 6 && black.length === 12 && black.some((h, i) => h !== colourLine[i]), { swBlack, sw3, nSets, chosenKind, wide, meAt, after1, still, back12, first, mineBefore });

  // L8
  const anim = await ev(`getComputedStyle(document.querySelector('${SHEET} .wz-ppl-line')).animationDuration`);
  await ev("document.documentElement.setAttribute('data-distraction-free', ''); null");
  const quietAnim = await ev(`getComputedStyle(document.querySelector('${SHEET} .wz-ppl-line')).animationName`);
  await ev("document.documentElement.removeAttribute('data-distraction-free'); null");
  ok('L8 the line slides in in .45 s, and does not in Minimal', anim === '0.45s' && quietAnim === 'none', { anim, quietAnim });

  // L11
  // (Fable, Dec 24: the twelve are thrown afresh each time, and a wolf or a skull wears no hat; so the first of them who has a choice of hats is asked, and never the hat they have on. The two lines before: pressPerson(6), then a press on her hat)
  const barOn = () => ev(`(() => { const b = document.querySelector('${SHEET} .wz-ppl-bar'); if (!b) return -1; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, ds = [...document.querySelectorAll('${SHEET} [data-person]')].map((g) => { const q = g.getBoundingClientRect(); return Math.hypot(q.left + q.width / 2 - x, q.bottom - r.top); }); return ds.indexOf(Math.min(...ds)); })()`);
  const openHats = async () => {
    for (const i of [6, 4, 3, 1, 0, 8, 9, 10, 11, 2, 5, 7]) {
      if ((await barOn()) !== i) await pressPerson(i, 400);
      await press('[data-ppl-pic="hat"]', 500);
      if ((await countP()) > 12) return true;
      await app.key('Escape'); await sleep(400);
    }
    return false;
  };
  await openHats();
  const hatN = await countP(), hatKind = await ev(`document.querySelector('${SHEET}')?.getAttribute('data-ppl-choices')`);
  const scrolls = await ev(`(() => { const e = document.querySelector('${SHEET}'); return e.scrollWidth >= e.clientWidth && getComputedStyle(e).overflowX === 'auto'; })()`);
  const lockBefore = await ev("document.querySelector('[data-ppl-lock=\"hat\"]')?.getAttribute('aria-pressed')");
  await pressPerson((await barOn()) === 3 ? 5 : 3, 450);
  const lockAfter = await ev("document.querySelector('[data-ppl-lock=\"hat\"]')?.getAttribute('aria-pressed')"), stays = await ev(`document.querySelector('${SHEET}')?.getAttribute('data-ppl-choices')`), hatN2 = await countP();
  await app.key('Escape'); await sleep(450);
  const twelve = await countP(), f2 = await bars(), shutTray = await trayOpen();
  ok('L11 a part\'s picture opens its shapes on the sheet (the person once for each, more than twelve, the sheet scrolls sideways); a press takes one, the choices stay open and the part\'s padlock closes by itself; Escape brings the twelve back with her first under the bar, and does not shut the tray', hatN > 3 && hatKind === 'hat' && scrolls === true && stays === 'hat' && hatN2 === hatN && lockAfter === 'true' && twelve === 12 && f2.bar.length === 1 && Math.abs(f2.bar[0] - f2.feet[0]) <= 6 && shutTray === true, { hatN, hatKind, scrolls, lockBefore, lockAfter, stays, hatN2, twelve, f2, shutTray });

  // L9
  const calls = await ev('window.__calls.slice()');
  const store1 = await storage();
  ok('L9 no press makes a request of its own and none writes to storage (only the app\'s own save and settings calls may be seen)', others(calls).length === 0 && store1 === store0, { others: others(calls), storeSame: store1 === store0, changed: (() => { const a = JSON.parse(store0), b = JSON.parse(store1); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => { const x = String(a[k]), y = String(b[k]); let i = 0; while (i < x.length && x[i] === y[i]) i++; return k + ' @' + i + ' ' + x.slice(Math.max(0, i - 40), i + 60) + ' -> ' + y.slice(Math.max(0, i - 40), i + 60); }); })() });

  // L10
  await ev("document.querySelector('.board-box[data-box-id=\"sl-varn\"]')?.click(); null");
  await sleep(200);
  const cardBefore = await ev("!!document.querySelector('.board-box[data-box-id=\"sl-varn\"]')");
  await ev(`document.querySelector(${J(SHEET)}).focus(); null`);
  await app.key('Backspace'); await app.key('Delete'); await sleep(250);
  const cardAfter = await ev("!!document.querySelector('.board-box[data-box-id=\"sl-varn\"]')");
  const keep = await sheetKey();
  await app.key('Escape'); await sleep(400);
  const shut = (await trayOpen()) === false;
  await press('[data-dice-mark]', 700);
  const again = (await trayOpen()) === true && (await ev("document.querySelector('[data-dice-tool=\"people\"]')?.getAttribute('aria-pressed')")) === 'true';
  const back = await sheetKey();
  ok('L10 Backspace and Delete in the sheet never reach the Board\'s Card; Escape shuts the tray; the next press of the mark opens it on the same tool with the same twelve', cardBefore && cardAfter && shut && again && back === keep, { cardBefore, cardAfter, shut, again, same: back === keep });
  // L12: the hat's choices, cut close in two rows, all in sight
  await press('[data-dice-tool="people"]', 300);
  await openHats(); await sleep(200);
  const two = await ev(`(() => { const s = document.querySelector(${J(SHEET)}), sb = s.getBoundingClientRect(), c = [...s.querySelectorAll('[data-person]')].map((r) => r.getBoundingClientRect()); return { n: c.length, rows: new Set(c.map((r) => Math.round(r.top))).size, square: c.every((r) => Math.abs(r.width - r.height) < 1 && r.width <= 105), inside: c.every((r) => r.top >= sb.top - 1 && r.bottom <= sb.bottom + 1), across: s.scrollWidth <= s.clientWidth + 1, side: Math.round(c[0].width), rolled: !!document.querySelector('[data-ppl-rolled]') }; })()`);
  ok('L12 a hat\'s choices are squares cut close, in two rows, all inside the sheet and never over 104; at a wide desk all are in sight across; "Rolled" does not stand over them', two.n > 8 && two.rows === 2 && two.square && two.inside && two.rolled === false && (width < 2000 || two.across), two);
  await app.key('Escape'); await sleep(300);
  // L13, L14: shut at the corner and open again: as she left it
  if ((await ev("document.querySelector('[data-ppl-lock=\"hair\"]')?.getAttribute('aria-pressed')")) !== 'true') await press('[data-ppl-lock="hair"]', 200);   // L5 shut it, and it stays shut: a press here would open it (Fable, Dec 24)
  const leftLine = await sheetKey(), leftBars = await bars();
  await press('.wz-ppl-shut', 500);
  const wasShut = (await trayOpen()) === false;
  await press('[data-dice-mark]', 900);
  const openedAgain = await sheetKey(), lockStill = await ev("document.querySelector('[data-ppl-lock=\"hair\"]')?.getAttribute('aria-pressed')");
  ok('L13 the cross at the sheet\'s corner shuts the tray, and it opens as she left it: the same twelve, the one she pressed, her padlock', wasShut && openedAgain === leftLine && (await bars()).bar.length === leftBars.bar.length && lockStill === 'true', { wasShut, same: openedAgain === leftLine, lockStill, bars: [leftBars.bar.length, (await bars()).bar.length], moved: leftLine.split('|').map((k, i) => [i, k, openedAgain.split('|')[i]]).filter((r) => r[1] !== r[2]).slice(0, 4), many: [leftLine.split('|').length, openedAgain.split('|').length] });
  await press('[data-ppl-worldbtn]', 300); await press('[data-ppl-world="m"]', 700); await app.key('Escape'); await sleep(300);
  const rolledAtOnce = await sheetKey(), lockShown = await ev("(() => { const l = document.querySelector('[data-ppl-lock=\"hair\"]'), p = l?.closest('[data-ppl-part]'); return !!p && getComputedStyle(p).visibility === 'visible'; })()");
  const oneRow = await ev("(() => { const b = document.querySelector('.wz-dice-body.wz-ppl'), kids = [...b.querySelectorAll(':scope > *')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }); return Math.max(...kids) - Math.min(...kids) < 14; })()");
  ok('L14 a world pressed rolls at once; her shut padlock stands on the bar; the bar is one row', rolledAtOnce !== openedAgain && lockShown === true && oneRow === true, { rolled: rolledAtOnce !== openedAgain, lockShown, oneRow });
  ok('L0 every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

for (const [w, h] of [[1366, 768], [2560, 1250]]) {
  W = `${w} · `;
  try { await withHarness((app) => run(app, w, h)); } catch (e) { ok(`RUN ${w}: the scenario ran to its end`, false, String(e?.stack || e).slice(0, 600)); }
}
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 ? `\nSILHOUETTES-TRAY-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nSILHOUETTES-TRAY-LIVE-DEC23 VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
