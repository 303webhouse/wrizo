// THE WHOLE WORLD BESIDE HER PAGE (PRESETS-B; the World room brief, 3a; reorg/split/SplitHost.tsx, reorg/world/). Machina, 2560 then 1366:
//   B1  a World row stands at the head of the Sources list in a Project that has a World, and in none that has none
//   B2  pressed, the World stands beside her Page, laid out by the side's own width: at 2560 the Map with one side; her Page neither remade nor re-sized
//   B3  she types on her Page and nothing in the World is drawn again
//   B4  a Card opens in its list's panel, takes her words to its Board, and Esc closes the Card and not the split
//   B5  the grip takes her to one at a time and back without making the Map again, the opened Card still open
//   B6  Full Screen opens the room itself, and Pages → gives her the Page with the World beside it again
//   B7  the room's split mark puts the whole room beside the Page she came from; Close gives the Page back exactly
//   B8  at 1366 the side is narrow: one of the three, the Map first, the three names across its head
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/world-beside.mjs
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'), path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;
const WANT = 8;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const press = async (sel) => { const p = await q(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const mapMeta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: T };
  const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]);
  const EVENT = def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]);
  const P = (id, words, y) => card(id, words, { cardKind: 'person', y });
  const E = (id, words, y, when) => card(id, words, { cardKind: 'event', y, ...(when ? { fields: { when } } : {}) });
  const LONG = Array.from({ length: 220 }, (_, i) => `Line ${i + 1} of the harbour book, counted twice.`).join('\n');

  const seed = async () => {
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/?reorg=1');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
    await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
    await q("window.wrizoTheme.set('machina'); null");
    await sleep(400);
    await q(`(() => {
      const make = (drawer, title, list) => { const set = window.wrizoCreateProject(title, 'creative'); window.wrizoSetProjectDrawer(set.id, drawer.id); for (const e of list) window.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: '${T}', origin: 'project', source: 'page' }); };
      const road = window.wrizoCreateDrawer('The Salt Road'), bare = window.wrizoCreateDrawer('Letters');
      make(road, 'Chapters', [{ id: 'page-road', text: ${J(LONG)} },
        { id: 'board-cast', pageType: 'board', text: 'People', boxes: ${J([PERSON, P('maren', 'Maren Oake\nHarbourmaster.', 0.05), P('jory', 'Jory Oake\nMaren’s brother.', 0.2)])} },
        { id: 'board-time', pageType: 'board', text: 'Timeline', boxes: ${J([EVENT, E('flood', 'The flood', 0.2, 'Ledger 398')])} },
        { id: 'board-map', pageType: 'board', text: 'Map', boxes: ${J([mapMeta, card('varn', 'Varn', { x: 0.4, y: 0.2, w: 0.14, h: 0.08 })])} }]);
      make(bare, 'Letters', [{ id: 'page-bare', text: 'Dear Hesper.' }]);
      window.wrizoFlushNow(); return null; })()`);
    await sleep(400);
  };
  const openPage = async (id) => {
    await q("location.hash = '#/'"); await sleep(300); await q(`location.hash = '#/page/${id}'`);
    await waitSoft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 'the Page'); await sleep(900);
    await q("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null"); await sleep(600);
  };
  const sources = async () => {
    if (!(await q("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await q("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
    // SUCCESSOR (Fable, Dec 24: an open menu's own tab shuts it, so the Sources tab is pressed only where it is not the one open).
    //> await q("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(700);
    await q("(() => { const t = document.getElementById('wz-tutor-tab-links'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); return null; })()"); await sleep(700);
  };
  const side = () => q(`(() => { const a = document.querySelector('.wz-split-asset'); const t = a?.querySelector('[data-world]'); if (!t) return { aside: !!a, world: false }; const shown = [...t.querySelectorAll('[data-world-panel]')].filter((p) => p.getClientRects().length); return { aside: true, world: true, tier: t.dataset.tier, width: Math.round(t.clientWidth), panels: shown.map((p) => p.dataset.worldPanel), names: [...t.querySelectorAll('.wz-world-head [data-world-name], .wz-world-head [data-world-other]')].filter((e) => e.getClientRects().length).map((e) => e.textContent.replace(/\\d+/g, '').trim()), inside: shown.every((p) => { const r = p.getBoundingClientRect(), o = a.getBoundingClientRect(); return r.left >= o.left - 1 && r.right <= o.right + 1; }) }; })()`);
  const paper = () => q("(() => { const p = document.querySelector('.mode-page'); const r = p.getBoundingClientRect(); return { w: Math.round(r.width), top: Math.round(r.top), left: Math.round(r.left) }; })()");

  await seed();
  await openPage('page-road');
  const before = await paper();
  await q("document.querySelector('.forward-only-editor').dataset.same = '1'; null");
  await sources();
  const road = await q("!!document.querySelector('[data-world-beside-row]')");
  await openPage('page-bare'); await sources();
  const bare = await q("!!document.querySelector('[data-world-beside-row]')");
  ok('B1: a World row at the head of the Sources list in a Project that has one, none in a Project without', road && !bare, J({ road, bare }));

  await openPage('page-road');
  await q("document.querySelector('.forward-only-editor').dataset.same = '1'; null");
  await sources();
  await press('[data-world-beside]');
  await waitSoft("!!document.querySelector('.wz-split-asset [data-world][data-tier]')", 'the World beside'); await sleep(900);
  const at = await side();
  await shot('beside-2560');
  const beside = await paper();
  const same = await q("document.querySelector('.forward-only-editor').dataset.same === '1'");
  // Dec 31 (Nick, 1:45 am: both lists on the map's right, the map takes the rest): this side is wide and tall enough for all three
  //> ok('B2: the World stands beside her Page by the side\'s width - the Map with one side - and her Page is neither remade nor re-sized', at.world && at.tier === 'mid' && J(at.panels) === J(['people', 'map']) && at.inside && same && beside.w === before.w && beside.top === before.top, J({ at, before, beside, same }));
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, People first (Nick, Dec 31)). The old line:
  //> ok('B2: the World stands beside her Page by the side\'s width - the Map, and both lists on its right - and her Page is neither remade nor re-sized', at.world && at.tier === 'both' && J(at.panels) === J(['map', 'people', 'timeline']) && at.inside && same && beside.w === before.w && beside.top === before.top, J({ at, before, beside, same }));
  ok('B2: the World stands beside her Page by the side\'s width - the Map, and her lists on tabs at its right - and her Page is neither remade nor re-sized', at.world && at.tier === 'mid' && J(at.panels) === J(['map', 'people']) && J(at.names) === J(['People', 'Places', 'Timeline']) && at.inside && same && beside.w === before.w && beside.top === before.top, J({ at, before, beside, same }));

  // she types: nothing in the World is drawn again (her Page's own saves included)
  await q("window.__drawn = 0; new MutationObserver((list) => { window.__drawn += list.length; }).observe(document.querySelector('.wz-split-asset [data-world]'), { childList: true, subtree: true, characterData: true, attributes: true }); const ed = document.querySelector('.forward-only-editor'); ed.focus(); null");
  await app.type(' The tide turned at noon and she counted again.'); await sleep(2500);
  const typed = await q("({ drawn: window.__drawn, saved: (window.wrizoFlushNow(), (JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'page-road').text || '').includes('counted again')) })");
  ok('B3: she types on her Page, it is saved, and nothing in the World is drawn again', typed.drawn === 0 && typed.saved, J(typed));

  await press('.wz-split-asset [data-world-card="maren"]');
  await sleep(600);
  const opened = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'); const p = document.querySelector('.wz-split-asset [data-world-panel=\"people\"]'); if (!d || !p) return null; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); return { inPanel: a.left >= b.left - 2 && a.right <= b.right + 2 }; })()");
  await q("(() => { const e = document.querySelector('[role=\"dialog\"] .board-popup-editor'); if (!e) return null; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  await app.type(' Never late.'); await sleep(1200);
  await app.key('Escape'); await sleep(900);
  const afterEsc = await q("({ dialog: !!document.querySelector('.board-popup-backdrop [role=\"dialog\"]'), aside: !!document.querySelector('.wz-split-asset [data-world]'), word: (window.wrizoFlushNow(), window.wrizoStoredBoxes('board-cast').find((b) => b.id === 'maren').text) })");
  ok('B4: a Card opens in its own panel, takes her words to its Board, and Esc closes the Card, not the split', !!opened && opened.inPanel && !afterEsc.dialog && afterEsc.aside && /Never late\./.test(afterEsc.word), J({ opened, afterEsc }));

  await press('.wz-split-asset [data-world-card="maren"]'); await sleep(600);
  await q("document.querySelector('.wz-split-asset [data-split-zoom=\"in\"]').click(); null"); await sleep(500);
  const scale = await q("(() => { const b = document.querySelector('.wz-split-asset [data-split-board]'); b.__mine = 1; return b.dataset.scale; })()");   // the Map's own zoom, hers to keep
  const dragTo = async (x) => { const g = await q("(() => { const r = document.querySelector('.wz-split-grip').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await sleep(80); for (let i = 1; i <= 4; i++) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(g.x + (x - g.x) * i / 4), y: g.y, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(80); } await app.mouseUp(x, g.y); await sleep(1200); };
  await dragTo(1900);
  const thin = await side();
  await shot('beside-thin-card');
  const thinCard = await q("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')");
  await dragTo(900);
  const wideAgain = await side();
  const kept = await q("(() => { const b = document.querySelector('.wz-split-asset [data-split-board]'); return { map: b?.__mine === 1, scale: b?.dataset.scale, card: !!document.querySelector('.board-popup-backdrop [role=\"dialog\"]') }; })()");
  // Dec 31 (Nick, 1:45 am: both lists on the map's right, the map takes the rest): this side is wide and tall enough for all three
  //> ok('B5: the grip takes her to one at a time and back; the Map is not made again and the opened Card stays open', thin.tier === 'narrow' && J(thin.panels) === J(['people']) && thinCard && wideAgain.tier === 'mid' && kept.map && kept.scale === scale && scale !== '1' && kept.card, J({ thin, thinCard, wideAgain, scale, kept }));
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, People first (Nick, Dec 31)). The old line:
  //> ok('B5: the grip takes her to one at a time and back; the Map is not made again and the opened Card stays open', thin.tier === 'narrow' && J(thin.panels) === J(['people']) && thinCard && wideAgain.tier === 'both' && kept.map && kept.scale === scale && scale !== '1' && kept.card, J({ thin, thinCard, wideAgain, scale, kept }));
  ok('B5: the grip takes her to one at a time and back; the Map is not made again and the opened Card stays open', thin.tier === 'narrow' && J(thin.panels) === J(['people']) && thinCard && wideAgain.tier === 'mid' && kept.map && kept.scale === scale && scale !== '1' && kept.card, J({ thin, thinCard, wideAgain, scale, kept }));
  await q("document.querySelector('[data-world-close]')?.click(); null"); await sleep(700);

  await press('.wz-split-asset [data-split-full]');
  await waitSoft("!!document.querySelector('[data-world][data-tier]') && !document.querySelector('.wz-split-asset')", 'the room itself'); await sleep(700);
  const room = await q("({ at: location.hash, room: !!document.querySelector('.wz-world-host [data-world]') })");
  await press('[data-world-pages]');
  const back = await waitSoft("!!document.querySelector('.wz-split-asset [data-world]')", 'beside again'); await sleep(900);
  ok('B6: Full Screen opens the room itself, and Pages → gives her the Page with the World beside it again', /world\//.test(room.at) && room.room && back && /page-road/.test(await q('location.hash')), J({ room, back }));

  await press('.wz-split-asset [data-split-close]'); await sleep(900);
  const closed = await paper();
  await press('[data-world-door]');
  await waitSoft("!!document.querySelector('.wz-world-host [data-world][data-tier]')", 'the room'); await sleep(900);
  await press('[data-world-split="all"]');
  const stood = await waitSoft("!!document.querySelector('.wz-split-asset [data-world]')", 'the room beside'); await sleep(900);
  const stoodAt = await q('location.hash');
  await press('.wz-split-asset [data-split-close]'); await sleep(900);
  const given = await paper();
  ok('B7: the room\'s split mark puts the whole World beside the Page she came from; Close gives the Page back exactly', stood && /page-road/.test(stoodAt) && J(given) === J(before) && J(closed) === J(before), J({ stood, stoodAt, before, closed, given }));

  await app.emulateDpr(1, 1366, 768); await sleep(900);
  await openPage('page-road'); await sources();
  await press('[data-world-beside]');
  await waitSoft("!!document.querySelector('.wz-split-asset [data-world][data-tier]')", 'beside at 1366'); await sleep(900);
  const small = await side();
  await shot('beside-1366');
  // SUCCESSOR (FIX, Jan 1: L137 stands the lists at the Map's right on tabs, People first (Nick, Dec 31)). The old line:
  //> ok('B8: at 1366 the side is narrow - the Map first, the three names across its head', small.tier === 'narrow' && J(small.panels) === J(['map']) && J(small.names) === J(['People', 'Map', 'Timeline']) && small.inside, J(small));
  ok('B8: at 1366 the side is narrow - the Map first, the four names across its head', small.tier === 'narrow' && J(small.panels) === J(['map']) && J(small.names) === J(['Map', 'People', 'Places', 'Timeline']) && small.inside, J(small));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nWORLD-BESIDE VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
