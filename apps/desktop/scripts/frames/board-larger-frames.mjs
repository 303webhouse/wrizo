// board-larger-frames.mjs - THE OPEN BOARD AT 2560, THREE WAYS (Fable, Dec 23, 7:31 am: "the open Board painted larger at 2560"). For Fable's choice only: NEVER MERGE, no product code is changed.
//   today    as it is; ordered  the Board's own zoom at the ruled 1.308 (Arbor 1.385); words  the size table's Card rows on the Cards, nothing scaled
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const soft = async (app, e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout: t }); return true; } catch { return false; } };
const T = (id, x, y, text, m = {}) => ({ id, kind: 'text', x, y, w: 0.17, h: 0.03, z: 1, text, updatedAt: AT, ...m });
const L = (id, name, to) => ({ id, name, type: 'link', ...(to ? { to } : {}) });
const BOXES = [
  T('a1', 0.03, 0.03, 'The bell rings at low water and nobody owns up to it. Ask Mara who was on the wall that night, and who said they were. #odren'), T('a2', 0.22, 0.03, 'Mara crosses before dawn. She counts the posts on the way out and again on the way home, and the second count is one short.'),
  T('a3', 0.41, 0.03, 'Hesper Oake\nKeeps the harbour at Varn. Knows the tables by heart and lies about them.', { cardKind: 'person', fields: { born: 'Ledger 361' } }), T('a4', 0.6, 0.03, 'What the sea lends, it wants back. #theme'), { id: 'pp', kind: 'page-pin', x: 0.79, y: 0.03, w: 0.17, h: 0.06, z: 2, entryId: 'bl-page', updatedAt: AT },
  T('b1', 0.03, 0.19, 'Find out who holds the guild key. #todo'), T('b2', 0.22, 0.19, 'The guild meets on Tuesdays, and lies about it. Three of them voted twice.'), T('b3', 0.41, 0.19, 'Jory Oake\nSails the salt barges.', { cardKind: 'person', fields: { parent: { e: 'bl-board', b: 'a3' } } }), T('b4', 0.6, 0.19, 'The crown is a bell.'),
  { id: 'c1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, from: 'a1', to: 'b1', updatedAt: AT }, { id: 'c2', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, from: 'a2', to: 'b2', updatedAt: AT },
  { id: 'kd', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [L('parent', 'Parent', 'person'), { id: 'born', name: 'Born', type: 'text' }] } }];
const WORDS = (w, title, tag) => `.board-canvas .board-box > .board-text{ font-size:${w}px !important; line-height:1.55 !important; padding:12px 14px !important; } .board-canvas .board-box .wz-tag{ font-size:inherit !important; } .board-canvas .board-pin-title{ font-size:${title}px !important; } .board-canvas .board-pin-excerpt{ font-size:${w - 2}px !important; line-height:1.45 !important; } .board-canvas .board-pin-badge{ font-size:${tag}px !important; }`;
const K = { machina: 1.308, plateau: 1.385, flux: 1.308 }, ROW = { machina: [17, 18, 13], plateau: [18, 19, 14], flux: [17, 18, 13], nomad: [17, 17, 13.5] };
const shoot = (theme, way) => async (app) => {
  process.env.WS_ANON = '1'; process.env.WS_REORG = '1';
  await app.emulateDpr(1, 2560, 1250);
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await app.reload(); await soft(app, "typeof window.wrizoCreateJournalPage === 'function'", 20000); await soft(app, "!document.querySelector('.wz-splash')", 20000);
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: 'bl-page', text: 'The tide went out farther than anyone in Corrow had seen it go.\n\nBehind her someone was ringing the harbour bell, the long slow strokes that meant come home.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'bl-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/bl-board'); null`);
  if (way === 'words') await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `if (/bl-board/.test(location.hash)) document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${J(WORDS(...ROW[theme]))}; document.head.append(s); });` });
  const SAVED = "(() => { let out = ''; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)); if (v && v.includes('\"bl-board\"')) { try { const j = JSON.parse(v), all = Array.isArray(j) ? j : Object.values(j); const e = all.find((x) => x && x.id === 'bl-board'); if (e) out = JSON.stringify(e.boxes); } catch {} } } return out; })()";
  const before = await app.evalJs(SAVED);
  await app.reload(); await soft(app, "!!document.querySelector('.board-canvas [data-box-id=\"a1\"]') && !document.querySelector('.wz-splash')", 20000);
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light'); null"); await sleep(2600);
  if (way === 'ordered') { await app.evalJs(`window.wrizoFluxZoomTo && window.wrizoFluxZoomTo(${K[theme]}); document.querySelector('.board-canvas-wrap').scrollTo(0, 0); null`); await sleep(700); }
  await app.mouseMove(1280, 1240); await sleep(2600);
  const after = await app.evalJs(SAVED);
  console.log(`BOARD ${theme} ${way}`, await app.evalJs("(() => { const c = document.querySelector('.board-canvas'), w = document.querySelector('.board-canvas-wrap'), r = c.getBoundingClientRect(), t = (id) => { const b = document.querySelector(`.board-canvas [data-box-id=\"${id}\"]`), q = b.getBoundingClientRect(); return id + ' ' + Math.round(q.width) + 'x' + Math.round(q.height); }; return ['canvas ' + Math.round(r.width) + ' in ' + w.clientWidth, 'scroll ' + (w.scrollWidth - w.clientWidth), 'words ' + getComputedStyle(document.querySelector('.board-canvas .board-text')).fontSize, ...['a1', 'a2', 'b4', 'pp'].map(t)].join(' | '); })()"), 'saved the same:', before.length > 100 && before === after, before.length);
};
const out = { warm: shoot('machina', 'today') };
for (const [n, theme] of [['machina', 'machina'], ['arbor', 'plateau'], ['flux', 'flux'], ['nomad', 'nomad']]) for (const way of theme === 'nomad' ? ['today', 'words'] : ['today', 'ordered', 'words']) out[`${n}-${way}`] = shoot(theme, way);
export default out;
