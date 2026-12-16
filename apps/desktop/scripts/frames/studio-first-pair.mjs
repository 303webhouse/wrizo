// STUDIO · THE FIRST PAIR, FROM THE REAL BUILD (TUTOR-B; Fable, Dec 14, 2:28 am: "Fable reads the diff and the frames from the real build"). The six screens of STUDIO's frames of Dec 13, and one of an opened waiting Card (Fable, Dec 14, 3:39 pm), as the app draws them, in each theme and page tone.
// The two Studio addresses are stood in (the page's own fetch), so no AI is called; the world is STUDIO's made up one (SEED in apps/server/scripts/tutor-eval/studio.mjs).
// Run: gh workflow run frames.yml --ref ci/actions-harness -f ref=<tip> -f screens_file=apps/desktop/scripts/frames/studio-first-pair.mjs
//   -f screens=studio-1-buttons,studio-2-which-pages,studio-3-tick-list,studio-4-disagree,studio-5-board-after-add,studio-6-whats-missing,studio-7-waiting-card -f themes=plateau,machina,flux -f tones=light -f widths=1366
import { pathToFileURL } from 'node:url';
import { guarded, withRoomPin } from './mockup-kit.mjs';

const { SEED } = await import(pathToFileURL(new URL('../../../server/scripts/tutor-eval/studio.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')).href);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const say = (name, data) => console.log(`STUDIO-FRAMES ${name} ${JSON.stringify(data)}`);
const fail = (name, data) => { console.log(`STUDIO-FRAMES-FAIL ${name} ${JSON.stringify(data)}`); throw new Error(`${name} FAILED ${JSON.stringify(data)}`.slice(0, 1200)); };
const J = (v) => JSON.stringify(v);
const S = SEED.worldBible;
const WB = `World Bible\n${S.join('\n')}`;
const C2 = `Chapter 2\n${SEED.chapter2}`;
const PLACES = [['Varn', 0], ["Orrin's Ford", 1], ['Glass Abbey', 2], ['Kettle Pass', 3], ['Salt Marsh', 4], ['Low Hallow', 5], ['Tern Light', 6]].map(([name, i], k) => ({ name, sentence: S[i], pageId: 'WB' }));
const RELS = [
  { a: "Orrin's Ford", b: 'Varn', sentence: S[1], pageId: 'WB' }, { a: 'Glass Abbey', b: 'Varn', sentence: S[2], pageId: 'WB' },
  { a: 'Kettle Pass', b: "Orrin's Ford", sentence: S[3], pageId: 'WB' }, { a: 'Salt Marsh', b: 'Varn', sentence: S[4], pageId: 'WB' },
  { a: 'Varn', b: 'Salt Marsh', sentence: SEED.chapter2, pageId: 'C2' },
];
const QUESTIONS = ['What lies in the three days between Varn and the Salt Marsh?', 'What does the only crossing on the Ash mean for Varn?', 'What lies east of Varn?', 'Why does nobody go to Low Hallow anymore?', 'Where does the road go after Kettle Pass?'];
const click = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`);

async function open(app) {
  const n = Math.random().toString(36).slice(2, 7);
  const id = { wb: `st-wb-${n}`, c2: `st-c2-${n}`, b: `st-b-${n}` };
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-studio','1'); true");
  await app.reload();
  if (!(await waitSoft(app, "typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }))) fail('OPEN-SEAMS', {});
  await app.evalJs(`(() => { const d = window.wrizoCreateDrawer('Saltwater ${n}'); const p = window.wrizoCreateProject('Saltwater ${n}'); window.wrizoSetProjectDrawer(p.id, d.id);
    const at = '2026-04-01T00:00:00.000Z';
    window.wrizoCreateJournalPage({ id: ${J(id.wb)}, text: ${J(WB)}, projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: at });
    window.wrizoCreateJournalPage({ id: ${J(id.c2)}, text: ${J(C2)}, projectId: p.id, pageType: 'manuscript', origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' });
    window.wrizoCreateJournalPage({ id: ${J(id.b)}, text: 'Saltwater board', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z',
      boxes: [{ id: 'st-varn', kind: 'text', text: 'Varn\\nA harbour town. Tide tables in every kitchen.', x: 0.42, y: 0.4, w: 0.2, h: 0.12, z: 1 }, { id: 'st-tax', kind: 'text', text: 'Who taxes the harbour?', x: 0.7, y: 0.1, w: 0.2, h: 0.08, z: 2 }] });
    window.wrizoPatchEntry(${J(id.b)}, { pageLinks: [{ id: 'st-l1', aEntryId: ${J(id.b)}, bEntryId: ${J(id.wb)}, createdAt: at, updatedAt: at }] });
    window.wrizoFlushNow(); return null; })()`);
  const places = PLACES.map((p) => ({ ...p, pageId: id.wb }));
  const rels = RELS.map((r) => ({ ...r, pageId: r.pageId === 'WB' ? id.wb : id.c2 }));
  await app.evalJs(`(() => { window.__places = ${J(places)}; window.__rels = ${J(rels)}; window.__questions = ${J(QUESTIONS)};
    if (!window.__realFetch) window.__realFetch = window.fetch; const real = window.__realFetch; const json = (o) => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
    window.fetch = async (u, o) => { const url = String(u);
      if (url.includes('/api/tutor/notes')) return json({ notes: [] });
      if (url.includes('studio-find')) return json({ configured: true, places: window.__places, relations: window.__rels, read: [] });
      if (url.includes('studio-missing')) return json({ configured: true, questions: window.__questions, read: [] });
      return real(u, o); }; return null; })()`);
  await app.evalJs(`location.hash = '#/page/${id.b}'`);
  if (!(await waitSoft(app, "!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 25000 }))) fail('OPEN-BOARD', { id });
  await sleep(1500);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(1000); }
  if (await app.evalJs("!!document.querySelector('#wz-tutor-tab-tutor')")) { await click(app, '#wz-tutor-tab-tutor'); await sleep(600); }
  if (!(await waitSoft(app, "!!document.querySelector('[data-studio]')", { label: 'the Studio line', timeout: 8000 }))) fail('OPEN-STUDIO', { id });
  return id;
}
const state = (app) => app.evalJs(`(() => { const s = document.querySelector('[data-studio]'); return { view: s?.getAttribute('data-studio-view') ?? null, theme: document.documentElement.getAttribute('data-theme'), cards: document.querySelectorAll('.board-canvas .board-box[data-kind="text"]').length, band: document.querySelector('[data-studio-band]')?.getAttribute('data-count') ?? null, text: (s?.innerText || '').replace(/\\s+/g, ' ').slice(0, 160) }; })()`);
const pickFind = async (app) => { await click(app, '[data-studio-find]'); await sleep(500); };
const goFind = async (app) => { await click(app, '[data-studio-go]'); await sleep(1200); };
const tick = async (app, name) => { await app.evalJs(`document.querySelector(${J(`[data-studio-row=${J(name)}]`)})?.click(); null`); await sleep(200); };

async function addFive(app, name) {
  await open(app); await pickFind(app);
  await app.evalJs("[...document.querySelectorAll('[data-studio-page]')].find((i) => !i.checked)?.click(); null"); await sleep(300);
  await goFind(app);
  for (const n of ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass', 'Salt Marsh', 'Low Hallow']) await tick(app, n);
  await click(app, '[data-studio-add]'); await sleep(1800);
  if (await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) { await click(app, '.wz-tutor-grip'); await sleep(900); }
  if (await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'")) fail(name, { why: 'the menu did not shut' });
}
/** the pairs of Cards, one of them Studio's, that overlap as drawn, a theme's header and footer included (Fable, Dec 15, 2:02 pm, mend 1) */
const coveredPairs = (app) => app.evalJs(`(() => {
  const all = [...document.querySelectorAll('.board-canvas .board-box[data-kind="text"]')].map((b) => {
    const t = b.querySelector('.board-text'); let r = b.getBoundingClientRect(); let top = r.top, bottom = r.bottom;
    b.querySelectorAll('.flux3-node-h, .flux3-node-f, .flux3-node-t').forEach((f) => { const q = f.getBoundingClientRect(); if (q.height) { top = Math.min(top, q.top); bottom = Math.max(bottom, q.bottom); } });
    return { name: (t?.textContent || '').trim().slice(0, 16), place: !!t?.hasAttribute('data-studio-from'), l: r.left, r: r.right, t: top, b: bottom };
  });
  const out = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i], q = all[j];
    if ((p.place || q.place) && p.l < q.r - 1 && q.l < p.r - 1 && p.t < q.b - 1 && q.t < p.b - 1) out.push(p.name + ' / ' + q.name); }
  if (all.filter((c) => c.place).length !== 5) out.push('expected five Cards with a Page chip, saw ' + all.filter((c) => c.place).length);
  // Flux prints a Card's position inside its bottom edge (.flux-card-coord): the Page chip must end above it
  for (const t of document.querySelectorAll('.board-canvas .board-text[data-studio-from]')) {
    const c = t.closest('.board-box')?.querySelector('.flux-card-coord'); if (!c) continue;
    const cs = getComputedStyle(t), chip = getComputedStyle(t, '::after'), r = t.getBoundingClientRect(), k = t.offsetWidth ? r.width / t.offsetWidth : 1;
    const end = r.bottom - ((parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0) + (parseFloat(chip.borderBottomWidth) || 0)) * k;
    if (c.getBoundingClientRect().top < end - 1) out.push('the position readout is over the Page chip: ' + (t.textContent || '').trim().slice(0, 16));
  }
  return out;
})()`);
/** is every Card seen (its middle and its four corners are a Card to the pointer) and is the band's label inside the Board's frame */
const wholeBoard = (app) => app.evalJs(`(() => {
  const cards = [...document.querySelectorAll('.board-canvas .board-box[data-kind="text"]')];
  const hidden = [];
  for (const c of cards) { const r = c.getBoundingClientRect(); const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]];
    const floor = (document.querySelector('.board-canvas')?.parentElement?.getBoundingClientRect().bottom ?? window.innerHeight) - 30;   // clear of a theme's foot bar, which takes no pointer
    if (r.bottom > floor || !pts.every(([x, y]) => { const h = document.elementFromPoint(x, y); return !!h && !!h.closest('.board-box'); })) hidden.push((c.textContent || '').trim().slice(0, 16)); }
  const l = document.querySelector('.wz-studio-band-label')?.getBoundingClientRect(); const v = document.querySelector('.board-canvas')?.parentElement?.getBoundingClientRect();
  const label = !!l && !!v && l.top >= 0 && l.bottom <= Math.min(window.innerHeight, v.bottom);
  const north = !!document.querySelector('[data-studio-north]');
  return { ok: cards.length === 7 && hidden.length === 0 && label && north, hidden, label, north };
})()`);

const screens = {
  'studio-1-buttons': async (app, ctx) => { await open(app); const s = await state(app); if (s.view !== 'idle') fail('studio-1-buttons', s); say('studio-1-buttons', { ...s, tone: ctx.tone }); },
  'studio-2-which-pages': async (app, ctx) => { await open(app); await pickFind(app); const s = await state(app); if (s.view !== 'pick') fail('studio-2-which-pages', s); say('studio-2-which-pages', { ...s, tone: ctx.tone }); },
  'studio-3-tick-list': async (app, ctx) => {
    await open(app); await pickFind(app); await goFind(app);
    for (const n of ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass', 'Salt Marsh', 'Low Hallow']) await tick(app, n);
    const s = await state(app); if (s.view !== 'find') fail('studio-3-tick-list', s); say('studio-3-tick-list', { ...s, tone: ctx.tone });
  },
  'studio-4-disagree': async (app, ctx) => {
    await open(app); await pickFind(app);
    await app.evalJs("[...document.querySelectorAll('[data-studio-page]')].find((i) => !i.checked)?.click(); null"); await sleep(300);
    await goFind(app);
    for (const n of ["Orrin's Ford", 'Glass Abbey', 'Kettle Pass', 'Salt Marsh', 'Low Hallow']) await tick(app, n);
    const asked = await app.evalJs("!!document.querySelector('[data-studio-asked]')");
    const s = await state(app); if (s.view !== 'find' || !asked) fail('studio-4-disagree', { ...s, asked }); say('studio-4-disagree', { ...s, asked, tone: ctx.tone });
  },
  'studio-5-board-after-add': async (app, ctx) => {
    await addFive(app, 'studio-5-board-after-add');
    // the whole Board on the picture (Fable, Dec 14, 3:39 pm, b): the menu shut, and the Board's own zoom taken out until every Card and the band stand clear inside the frame
    let fit = await wholeBoard(app);
    for (let k = 0; k < 8 && !fit.ok; k += 1) { await app.keyCombo('-', { ctrl: true }); await sleep(700); fit = await wholeBoard(app); }
    const s = await state(app);
    const covered = await coveredPairs(app);
    if (covered.length) fail('studio-5-board-after-add', { why: 'a Card covers another, as drawn', covered });
    if (s.cards !== 7 || s.band !== '2' || !fit.ok) fail('studio-5-board-after-add', { ...s, fit });
    say('studio-5-board-after-add', { ...s, fit, tone: ctx.tone });
  },
  'studio-7-waiting-card': async (app, ctx) => {
    await addFive(app, 'studio-7-waiting-card');
    const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll('.board-canvas .board-box[data-kind="text"]')].find((e) => (e.textContent || '').trim().startsWith('Low Hallow')); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 14 }; })()`);
    if (!p) fail('studio-7-waiting-card', { why: 'no Card' });
    await sleep(500);
    await app.mouseMove(p.x, p.y);
    for (const n of [1, 2]) {
      await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: n, pointerType: 'mouse' });
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: n, pointerType: 'mouse' });
    }
    await sleep(1200);
    const shown = await app.evalJs(`(() => { const d = document.querySelector('.board-popup-done'); let e = d; for (let i = 0; e && i < 6 && !(e.getAttribute('role') === 'dialog'); i += 1) e = e.parentElement; if (!e) return null; return (e.innerText + ' | ' + [...e.querySelectorAll('input, textarea, select')].map((x) => x.value).join(' | ')).replace(/\\s+/g, ' '); })()`);
    if (!shown || !/Place/i.test(shown) || !/From/i.test(shown) || !/Where/i.test(shown) || !/Not placed yet/i.test(shown)) fail('studio-7-waiting-card', { shown });
    say('studio-7-waiting-card', { shown: shown.slice(0, 300), tone: ctx.tone });
  },
  'studio-6a-which-pages-missing': async (app, ctx) => {
    // What's Missing? before she asks: the line under the Pages list names who they go to (sentence 12's second line)
    await open(app); await click(app, '[data-studio-missing]'); await sleep(700);
    const line = await app.evalJs("document.querySelector('[data-studio-travels]')?.textContent.trim() ?? null");
    const s = await state(app);
    if (s.view !== 'pick' || !/go to DeepSeek, a company in China, when you press What's Missing\?/.test(line || '')) fail('studio-6a-which-pages-missing', { ...s, line });
    say('studio-6a-which-pages-missing', { ...s, line, tone: ctx.tone });
  },
  'studio-6-whats-missing': async (app, ctx) => {
    await open(app); await click(app, '[data-studio-missing]'); await sleep(500); await goFind(app);
    const q = await app.evalJs("document.querySelectorAll('[data-studio-question]').length");
    const s = await state(app); if (q !== 5) fail('studio-6-whats-missing', { ...s, q }); say('studio-6-whats-missing', { ...s, q, tone: ctx.tone });
  },
};
export default withRoomPin(guarded(screens, { verdict: ['STUDIO-FRAMES'] }));
