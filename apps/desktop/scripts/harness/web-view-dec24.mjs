// web-view-dec24.mjs - THE WEB, ONE MORE VIEW OF A BOARD (VISUAL-B; links-web-index-brief-dec24.md, A; studio/web/). In Machina at 2560, then Arbor and Flux at 1366, on the drawing's own people:
//   V1  a Board with two Cards or more offers the Web by its own icon; a Map does not
//   V2  every Card a dot and every tie drawn; most names stand, none on another or on a dot; a person kept from the tray stands in her dot (Machina, Arbor, Flux)
//   V3  a press lights a dot and its ties and quiets the rest; the panel says its name, its ties and the Pages that name it; Escape lets go
//   V4  Show Only These leaves the dot and what it is tied to, Show All brings them back; Open Card opens the Card
//   V5  a dragged dot moves, and nothing is written: the Board is as it was
//   V6  fewer than two ties: one quiet line, and no dots
// Verdict: `WEB-VIEW VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('WEB-VIEW PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 600) });
let i = 0;
const card = (id, text, cardKind) => ({ id, kind: 'text', x: 0.05 + (i % 5) * 0.18, y: 0.05 + Math.floor((i += 1) / 5) * 0.2, w: 0.15, h: 0.1, z: 1, text, updatedAt: AT, ...(cardKind ? { cardKind } : {}) });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const tie = (a, b) => ({ id: `t-${a}-${b}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, connA: a, connB: b });
const PEOPLE = [def('person', 'Person'), def('place', 'Place'), def('house', 'Faction'), def('event', 'Event'),
  card('ilse', 'Ilse Varro', 'person'), { ...card('odren', 'Ser Odren', 'person'), fields: { portrait: { e: '', sil: { v: 1, face: 'old', hair: 'bob', beard: 'none', hat: 'beret', build: 'petite', clothes: 'skirt', item: 'none', flip: true } } } }, card('hessa', 'Hessa Varro', 'person'), card('warden', 'The Warden', 'person'), card('hask', 'Hask', 'person'), card('tamar', 'Tamar Quell', 'person'),
  card('brey', 'Widow Brey', 'person'), card('fen', 'Old Fen', 'person'), card('corrow', 'Corrow', 'place'), card('gate', 'The Drowned Gate', 'place'), card('reach', 'The Grey Reach', 'place'), card('guild', 'The Salt Guild', 'house'),
  card('burning', 'The Burning of Corrow', 'event'), card('crown', 'The Salt Crown'), card('rites', 'Diver’s Rope Rites'),
  tie('ilse', 'hessa'), tie('ilse', 'odren'), tie('ilse', 'crown'), tie('ilse', 'corrow'), tie('ilse', 'warden'), tie('hessa', 'crown'), tie('hessa', 'rites'), tie('odren', 'guild'), tie('odren', 'corrow'), tie('odren', 'burning'),
  tie('guild', 'hask'), tie('guild', 'tamar'), tie('guild', 'reach'), tie('corrow', 'reach'), tie('corrow', 'burning'), tie('corrow', 'brey'), tie('corrow', 'fen'), tie('crown', 'gate'), tie('gate', 'warden'), tie('rites', 'brey')];
const FEW = [card('one', 'Alone'), card('two', 'Another'), tie('one', 'two')];
const MAP = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, card('m1', 'Varn'), card('m2', 'Low Hallow')];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const spot = (sel) => ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const mouse = (type, p, extra = {}) => app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1, ...extra });
  const press = async (sel, wait = 700) => { const p = await spot(sel); if (!p) return false; await mouse('mouseMoved', p, { button: 'none' }); await mouse('mousePressed', p); await mouse('mouseReleased', p); await sleep(wait); return true; };
  const open = async (theme, board, w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'", 20000); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { const d = window.wrizoCreateDrawer('Salt Crown'), set = window.wrizoCreateProject('The Drowned Kingdom', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'wv-page', text: 'Ilse Varro rowed out to the Drowned Gate.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J([['wv-board', 'Who and Where', PEOPLE], ['wv-few', 'Two Of Them', FEW], ['wv-map', 'Map', MAP]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${board}'); null`); await app.reload();
    await soft("!!document.querySelector('.board-canvas, .show-as, [data-web]')", 20000); await soft("!document.querySelector('.wz-splash')"); await sleep(900);
  };
  // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
  //> const toWeb = async () => { const went = await press('.show-as-btn[data-view="web"]', 1400); await app.mouseMove(6, 400); await sleep(300); return went; };
  const toWeb = async () => { await ev("(() => { if (!document.querySelector('.show-as-btn[data-view=\"web\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(300); const went = await press('.show-as-btn[data-view="web"]', 1400); await app.mouseMove(6, 400); await sleep(300); return went; };
  const read = () => ev(`(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const names = [...document.querySelectorAll('.wz-web-name:not(.wz-web-waits)')].map((e) => ({ id: e.dataset.webName, ...R(e) })), dots = [...document.querySelectorAll('[data-web-dot]')].map((e) => { const r = R(e); return { id: e.dataset.webDot, x: (r.l + r.r) / 2, y: (r.t + r.b) / 2 }; });
    let on = 0;
    for (const n of names) { for (const m of names) if (n.id < m.id && n.l < m.r - 1 && m.l < n.r - 1 && n.t < m.b - 2 && m.t < n.b - 2) on += 1; for (const d of dots) if (d.id !== n.id && d.x > n.l + 1 && d.x < n.r - 1 && d.y > n.t + 1 && d.y < n.b - 1) on += 1; }
    const s = document.querySelector('[data-web-sheet]'), tie = document.querySelector('.wz-web-tie');
    return { dots: dots.length, names: names.length, on, tie: (tie?.getAttribute('d') || '').length, quiet: document.querySelectorAll('.wz-web-mark.wz-web-quiet').length, lit: (document.querySelector('.wz-web-tie-lit')?.getAttribute('d') || '').length,
      panel: document.querySelector('[data-web-panel]')?.innerText.replace(/\\s+/g, ' ') ?? null, empty: document.querySelector('[data-web-empty]')?.innerText ?? null, sheet: !!s, kept: !!document.querySelector('[data-web-face="kept"] .wz-kept'), inside: s ? dots.every((d) => { const r = R(s); return d.x > r.l && d.x < r.r && d.y > r.t && d.y < r.b; }) : false }; })()`);
  const stored = () => ev("JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'wv-board').boxes)");

  await open('machina', 'wv-board', 2560, 1250);
  // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
  //> const offered = await ev("(() => { const b = document.querySelector('.show-as-btn[data-view=\"web\"]'); return b ? b.getAttribute('aria-label') : null; })()");
  await ev("(() => { if (!document.querySelector('.show-as-btn[data-view=\"web\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(300);
  // SUPERSEDED (Dec 25, piece H: a view is a word, named by its own text), verbatim:
  //> const offered = await ev("(() => { const b = document.querySelector('.show-as-btn[data-view=\"web\"]'); return b ? b.getAttribute('aria-label') : null; })()");
  const offered = await ev("(() => { const b = document.querySelector('.show-as-btn[data-view=\"web\"]'); return b ? b.getAttribute('aria-label') || b.textContent.trim() : null; })()");
  await open('machina', 'wv-map', 2560, 1250);
  const onMap = await ev("!!document.querySelector('.show-as-btn[data-view=\"web\"]')");
  // SUCCESSOR (FIX, Jan 1: L137 says under each view in More what it is for). The old line:
  //> ok('V1 a Board offers the Web by its own icon; a Map does not', offered === 'Web' && !onMap, J({ offered, onMap }));
  ok('V1 a Board offers the Web by its own icon; a Map does not', offered === 'WebWhat is tied to what' && !onMap, J({ offered, onMap }));

  const themes = [];
  for (const [theme, w, h] of [['machina', 2560, 1250], ['plateau', 1366, 768], ['flux', 1366, 768]]) {
    await open(theme, 'wv-board', w, h); const went = await toWeb(); themes.push({ theme, went, worn: await ev("document.documentElement.getAttribute('data-theme')"), ...(await read()) });
  }
  ok('V2 every Card a dot and every tie drawn; names stand on nothing (Machina, Arbor, Flux)', themes.every((t) => t.went && t.worn === t.theme && t.dots === 15 && t.tie > 200 && t.names >= 12 && t.on === 0 && t.inside && !t.panel && t.kept), J(themes.map((t) => [t.theme, t.dots, t.names, t.on, t.tie, t.inside, t.kept])));

  await open('machina', 'wv-board', 2560, 1250); await toWeb();
  await press('[data-web-dot="ilse"]'); const lit = await read();
  await app.key('Escape'); await sleep(500); const let_ = await read();
  // SUCCESSOR (FIX, Jan 1: L137 says under each view in More what it is for). The old line:
  //> ok('V3 a press lights a dot and its ties; the panel names it, its ties and its Pages; Escape lets go', lit.quiet === 9 && lit.lit > 40 && /Ilse Varro 5 Ties · Named in 1 Page Open Card Show Only These/.test(lit.panel) && !let_.panel && let_.quiet === 0, J({ lit: [lit.quiet, lit.lit, lit.panel], let_: [let_.quiet, let_.panel] }));
  ok('V3 a press lights a dot and its ties; the panel names it, its ties and its Pages; Escape lets go', lit.quiet === 9 && lit.lit > 40 && /Ilse Varro 5 Ties · Named in 1 Page Open Note Tie to Another Show Only These/.test(lit.panel) && !let_.panel && let_.quiet === 0, J({ lit: [lit.quiet, lit.lit, lit.panel], let_: [let_.quiet, let_.panel] }));

  await press('[data-web-dot="ilse"]'); await press('[data-web-only]'); const only = await read();
  await press('[data-web-only]'); const all = await read();
  // SUCCESSOR (FIX, Jan 1: L137 says under each view in More what it is for). The old line:
  //> await press('[data-web-open]', 1200); const popup = await ev("document.querySelector('.board-popup')?.innerText ?? null");
  // SUCCESSOR (FIX, Jan 1: L137 writes a note's name in a field of its own, a textarea). The old line:
  //> await press('[data-web-open]', 1200); const popup = await ev("(() => { const p = document.querySelector('.board-popup'); return p ? [...p.querySelectorAll('input')].map((i) => i.value).join(' ') + ' ' + p.innerText : null; })()");
  await press('[data-web-open]', 1200); const popup = await ev("(() => { const p = document.querySelector('.board-popup'); return p ? [...p.querySelectorAll('input, textarea')].map((i) => i.value).join(' ') + ' ' + p.innerText : null; })()");
  ok('V4 Show Only These leaves the dot and its ties, Show All brings them back; Open Card opens the Card', only.dots === 6 && all.dots === 15 && !!popup && /Ilse Varro/.test(popup), J({ only: only.dots, all: all.dots, popup: (popup || '').slice(0, 80) }));

  await open('machina', 'wv-board', 2560, 1250); await toWeb();
  const before = await stored(), from = await spot('[data-web-dot="hask"]');
  if (from) { await mouse('mouseMoved', from, { button: 'none' }); await mouse('mousePressed', from); for (let s = 1; s <= 8; s += 1) await mouse('mouseMoved', { x: from.x + s * 15, y: from.y - s * 9 }, { buttons: 1 }); await mouse('mouseReleased', { x: from.x + 120, y: from.y - 72 }); }
  await sleep(1200);
  const to = await spot('[data-web-dot="hask"]'), after = await stored(), held = await read();
  ok('V5 a dragged dot moves, opens nothing and writes nothing', !!from && !!to && Math.abs(to.x - from.x - 120) < 3 && Math.abs(to.y - from.y + 72) < 3 && before === after && !held.panel, J({ from, to, same: before === after, panel: held.panel }));

  await open('machina', 'wv-few', 2560, 1250); await toWeb(); const few = await read();
  // SUCCESSOR (FIX, Jan 1: L137's quiet line names the one tie she has). The old line:
  //> ok('V6 fewer than two ties: one quiet line, and no dots', few.dots === 0 && !few.sheet && /Connect two Cards/.test(few.empty || ''), J(few));
  ok('V6 fewer than two ties: one quiet line, and no dots', few.dots === 0 && !few.sheet && /One tie\. One more, and the web stands\./.test(few.empty || ''), J(few));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 6 ? `WEB-VIEW VERIFY: FAIL (${failed} of ${checks.length})` : `WEB-VIEW VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 6 ? 1 : 0);
