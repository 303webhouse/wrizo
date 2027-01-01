// A STORY'S NAMES, LIVE (PRESETS-B; Fable, Dec 23, today-dec23.md). Machina and Arbor. Real presses. Seeded through the app's own seams.
//   L [theme size]  a Story's Front menu reads Text, Names, Sections; Names lists her People and Places Cards with their Sections and mentions, a Card she hasn't mentioned after with 0, and no name cut short
//   J               a press goes to the next mention from her caret, the caret just after it, on into the next Section and round
//   C               the Card mark opens her Card on its Board, and Back brings her to the Page
//   W               what she types is counted two seconds after she stops
//   M               Page Settings' Middle Tab brings Ink back, and Names again
//   K               a Story Page with ink on it starts on Ink; she may pick Names, and Ink again, and her ink stays (Fable, Dec 23, 8:53 am)
//   F               Free Write has no Front menu to change, and a Page with no type keeps Ink
//   O               "+2" beside Maren Oake says "Maren" stands alone twice; nothing is written until the press, which puts it in her Card's Also Called and counts it; Undo puts the Card back (Fable, Dec 23, 8:24 am)
// Run:  node apps/desktop/scripts/harness/story-names-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 15;   // 11 before piece C (Dec 25): B, a press on a person, and R, Rename Everywhere, are new

const ONE = 'Maren Oake watched the harbour from the Anchor.\n\nJonah came late. The Harbourmaster did not wait for him.\n\nShe will not say it.';
const TWO = "Jonah's boat was gone. Jonah was not in it.";
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.1, z: 1, text, ...extra });
const BOXES = [
  def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('studio-place', 'Place'),
  card('maren', 'Maren Oake\nKeeps the harbour.', 0.05, 0.05, { cardKind: 'person', fields: { alsocalled: 'Harbourmaster' } }),
  card('jonah', 'Jonah\nLate.', 0.3, 0.05, { cardKind: 'person' }), card('ada', 'Ada\nNot yet met.', 0.55, 0.05, { cardKind: 'person' }),
  card('anchor', 'The Anchor\nA pub.', 0.05, 0.3, { cardKind: 'studio-place' }),
];
// PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces now; the columns of Sections and mentions are gone). As it stood, verbatim; the live successor below:
//> const STATE = "(() => { const w = document.querySelector('[data-story-names]'); const of = (h) => Array.from(w ? w.querySelectorAll('[data-names-head=\"' + h + '\"] [data-name-row]') : []).map((li) => [li.dataset.nameRow, li.querySelector('[data-name-sections]')?.textContent, li.querySelector('[data-name-mentions]')?.textContent]);"
//>   + " return { tabs: Array.from(document.querySelectorAll('[id^=wz-sliver-tab-]')).map((b) => b.textContent.trim()), there: !!w, people: of('characters'), places: of('locations'), heads: w ? Array.from(w.querySelectorAll('[data-names-col]')).map((h) => h.textContent) : [], cut: w ? Array.from(w.querySelectorAll('[data-name]')).filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent) : [], counts: Number(w?.dataset.counts || 0) }; })()";
const STATE = "(() => { const w = document.querySelector('[data-story-names]'); const rows = (h) => Array.from(w ? w.querySelectorAll(h + ' [data-name-row]') : []);"
  + " return { tabs: Array.from(document.querySelectorAll('[id^=wz-sliver-tab-]')).map((b) => b.textContent.trim()), there: !!w, here: rows('[data-cast-here]').map((li) => [li.dataset.nameRow, li.querySelector('.wz-cast-lines')?.textContent]), rest: rows('.wz-cast-rest').map((li) => li.dataset.nameRow), places: rows('[data-names-head=\"locations\"]').map((li) => li.dataset.nameRow), counts_: Object.fromEntries(Array.from(w ? w.querySelectorAll('[data-name-row]') : []).map((li) => [li.dataset.nameRow, li.dataset.mentions])), people: [...rows('[data-cast-here]'), ...rows('.wz-cast-rest')].map((li) => [li.dataset.nameRow]), cut: w ? Array.from(w.querySelectorAll('[data-name]')).filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent) : [], counts: Number(w?.dataset.counts || 0) }; })()";
const TABS = "Array.from(document.querySelectorAll('[id^=wz-sliver-tab-]')).map((b) => b.textContent.trim())";
// the page's words up to her caret, as its text nodes give them
const BEFORE = "(() => { const ed = document.querySelector('.forward-only-editor'); const s = getSelection(); if (!ed || !s.focusNode || !ed.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return r.toString(); })()";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const missed = [];
  const press = async (sel, wait = 500) => {
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit) || hit.contains(e)) ? { x, y } : null; })()`);
    if (!p) { missed.push(sel); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
    return true;
  };
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme && !!localStorage.getItem('wz.owner')", { label: 'a new document, signed in', timeout: 45000 }); };
  const openMenu = async () => {
    if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await press('.wz-sliver-grip', 1100);
  };
  let n = 0;
  const open = async ({ theme = 'machina', width, height, mode = 'drafting', type = 'story', ink = false, two = TWO }) => {
    const tag = `${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, width, height);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await fresh();
    const ids = [`sn-${tag}-1`, `sn-${tag}-2`];
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); ${type ? `W.wrizoPatchProject(p.id, { docSettings: { menuType: ${J(type)} } });` : ''}
      W.wrizoCreateJournalPage({ id: ${J(ids[0])}, text: ${J(ONE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
      W.wrizoCreateJournalPage({ id: ${J(ids[1])}, text: ${J(two)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-01T00:00:01.000Z' });
      W.wrizoCreateJournalPage({ id: 'sn-${tag}-b', text: 'People', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(BOXES)} });
      ${ink ? `W.wrizoPatchEntry(${J(ids[0])}, { strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.1 }] }] });` : ''}
      for (const id of ${J(ids)}) localStorage.setItem('wrizo-mode-page-' + id, ${J(mode)});
      W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${ids[0]}'); null`);
    await fresh();
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    await openMenu();
    return { ids, board: `sn-${tag}-b` };
  };
  // A press on the open menu's own tab shuts it now (piece A, meant: Fable, Dec 25): so a tab is pressed only when it is not the open one
  const tab = async (sel) => { if (await ev(`document.querySelector(${J(sel)})?.getAttribute('aria-selected') !== 'true' || document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true'`)) await press(sel, 700); else await sleep(300); };
  const toNames = async () => { await tab('#wz-sliver-tab-names'); await until("!!document.querySelector('[data-story-names] [data-name-row]')", 'the names'); };
  const toStart = () => ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); const t = w.nextNode(); getSelection().setBaseAndExtent(t, 0, t, 0); return null; })()");

  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces now; who is here, with lines; the rest; places). As it stood, verbatim; the live successor below:
  //> const WANT_PEOPLE = [['Jonah', '2', '3'], ['Maren Oake', '1', '2'], ['Ada', '0', '0']];
  //> const WANT_PLACES = [['The Anchor', '1', '1']];
  const WANT_HERE = [['Jonah', '1 line here'], ['Maren Oake', '2 lines here']], WANT_COUNTS = { Jonah: '3', 'Maren Oake': '2', Ada: '0', 'The Anchor': '1' };
  let at;
  for (const [theme, name, width, height] of [['machina', 'machina', 2560, 1250], ['machina', 'machina', 1366, 768], ['plateau', 'arbor', 1366, 768]]) {
    at = await open({ theme, width, height });
    await toNames();
    const s = await ev(STATE);
    // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces now; no Sections column, no mentions column). As it stood, verbatim; the live successor below:
    //> ok(`L [${name} ${width}] Text, Names, Sections; her Cards with their Sections and mentions, the unmentioned after with 0, no name cut`,
    //>   J(s.tabs) === J(['Text', 'Names', 'Sections']) && J(s.people) === J(WANT_PEOPLE) && J(s.places) === J(WANT_PLACES) && s.heads.includes('Sections') && s.heads.includes('Mentions') && s.cut.length === 0 && s.counts >= 1 && s.counts <= 3, s);
    ok(`L [${name} ${width}] Text, Names, Sections; who is in this Section stands with its lines, the rest wait, places are rows, no name cut`,
      J(s.tabs) === J(['Text', 'Names', 'Sections']) && J(s.here) === J(WANT_HERE) && J(s.rest) === J(['Ada']) && J(s.places) === J(['The Anchor']) && Object.entries(WANT_COUNTS).every(([n, v]) => s.counts_[n] === v) && s.cut.length === 0 && s.counts >= 1 && s.counts <= 3, s);
  }

  // J and W, C on one page at 1366
  at = await open({ width: 1366, height: 768 });
  await toNames();
  await toStart();
  // PARKED 2026-12-25 (MOBILE-B, piece C: the Names are faces now; a press on a person opens their page now; the arrow mark goes to the next mention). As it stood, verbatim; the live successor below:
  //> const jonah = '[data-name-row="Jonah"] [data-name]';
  //> const seen = [];
  //> for (let i = 0; i < 4; i += 1) {
  //>   await press(jonah, 1400);
  //>   seen.push(await ev(`[location.hash.includes(${J(at.ids[1])}) ? 2 : 1, ${BEFORE}]`));
  //> }
  const hover = async (sel) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + 14)]; })()`); if (p) { await app.mouseMove(p[0], p[1]); await sleep(300); } };
  const seen = [];
  for (let i = 0; i < 4; i += 1) {
    await hover('[data-name-row="Jonah"]'); await press('[data-name-row="Jonah"] [data-mark="next"]', 1400);
    seen.push(await ev(`[location.hash.includes(${J(at.ids[1])}) ? 2 : 1, ${BEFORE}]`));
  }
  const ends = (s, tail) => typeof s === 'string' && s.endsWith(tail);
  ok('J the arrow mark goes to the next mention from her caret, just after it, into the next Section and round',
    seen[0][0] === 1 && ends(seen[0][1], 'Jonah') && seen[0][1].includes('Anchor.') && seen[1][0] === 2 && seen[1][1] === 'Jonah' && seen[2][0] === 2 && ends(seen[2][1], 'gone. Jonah') && seen[3][0] === 1 && ends(seen[3][1], 'Jonah'), seen);

  // W: typing at the end of Section 1
  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()");
  const was = await ev(STATE);
  await app.type(' Ada saw it.');
  await sleep(3600);
  await openMenu();
  const now = await ev(STATE);
  // PARKED 2026-12-25 (MOBILE-B, piece C). As it stood, verbatim; the live successor below:
  //> ok('W what she types is counted two seconds after she stops', J(was.people[2]) === J(['Ada', '0', '0']) && now.people.some((r) => J(r) === J(['Ada', '1', '1'])) && now.counts > was.counts, { was: was.people, now: now.people, counts: [was.counts, now.counts] });
  ok('W what she types is counted two seconds after she stops: Ada comes up to the Section', J(was.rest) === J(['Ada']) && now.here.some((r) => J(r) === J(['Ada', '1 line here'])) && now.counts_.Ada === '1' && now.counts > was.counts, { was: was.rest, now: now.here, counts: [was.counts, now.counts] });

  // B: a press on a person opens their page beside hers; her Page stays where it is (on a fresh Page: just after typing the menu has stepped back, and the first press only brings it)
  at = await open({ width: 1366, height: 768 });
  await toNames();
  const home = await ev('location.hash');
  await press('[data-name-row="Maren Oake"] [data-name]', 2500);
  const beside = await ev("[location.hash, !!document.querySelector('[data-split-asset^=\"who:\"]'), !!document.querySelector('.forward-only-editor')]");
  ok('B a press on a person opens their page beside hers, and her Page stays', beside[0] === home && beside[1] && beside[2], { beside, home });
  // C: her Card
  at = await open({ width: 1366, height: 768 });
  await toNames();
  await hover('[data-name-row="Maren Oake"]');
  await ev("document.querySelector('[data-name-row=\"Maren Oake\"] [data-name]')?.focus(); null");
  await sleep(400);
  await press('[data-name-row="Maren Oake"] [data-mark="card"]', 1800);
  const card1 = await ev(`[location.hash, !!document.querySelector('[data-box-id="maren"]')]`);
  await ev("history.back(); null"); await sleep(1800);
  const back = await ev("[location.hash, !!document.querySelector('.forward-only-editor')]");
  ok('C the Card mark opens her Card on its Board, and Back brings her to the Page', card1[0].includes(at.board) && card1[1] && back[1] && back[0].includes(at.ids[0]), { card1, back });

  // M: Middle Tab
  at = await open({ width: 1366, height: 768 });
  await tab('#wz-sliver-tab-text');
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: in the Text menu Page Settings, Section Settings and Saved Copies stand under Settings, shut as the menu comes; it is opened first, as she would). The old line, verbatim:
  //> const fold = async () => { if (await ev("!document.querySelector('[data-middle-tab]')?.getClientRects().length")) await press('[data-text-fold="pagesetup"]', 900); };
  const fold = async () => { await ev("(() => { const b = document.querySelector('[data-text-fold=\"settings\"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return null; })()"); await new Promise((r) => setTimeout(r, 300)); if (await ev("!document.querySelector('[data-middle-tab]')?.getClientRects().length")) await press('[data-text-fold="pagesetup"]', 900); };
  await fold();
  await press('.wz-sliver-panel [data-middle-tab="ink"]', 900);
  const inked = await ev(TABS);
  await fold();
  await press('.wz-sliver-panel [data-middle-tab="names"]', 900);
  const named = await ev(TABS);
  ok('M Page Settings\' Middle Tab brings Ink back, and Names again', J(inked) === J(['Text', 'Ink', 'Sections']) && J(named) === J(['Text', 'Names', 'Sections']), { inked, named });

  // K: a Page with ink
  at = await open({ width: 1366, height: 768, ink: true });
  await tab('#wz-sliver-tab-text');
  await fold();
  const chips = () => ev("Array.from(document.querySelectorAll('.wz-sliver-panel [data-middle-tab]')).map((b) => [b.dataset.middleTab, b.getAttribute('aria-checked'), b.disabled])");
  const inkOf = () => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(at.ids[0])}); return (e?.strokes || []).length; })()`);
  const start = { tabs: await ev(TABS), chips: await chips(), ink: await inkOf() };
  await press('.wz-sliver-panel [data-middle-tab="names"]', 900);
  const picked = { tabs: await ev(TABS), ink: await inkOf() };
  await fold();
  await press('.wz-sliver-panel [data-middle-tab="ink"]', 900);
  const again = { tabs: await ev(TABS), ink: await inkOf() };
  // SUCCESSOR (Fable, Dec 23, 8:53 am: she may pick Names on a Page with ink). The former line, verbatim:
  //>ok('K a Story Page with ink keeps Ink, and Names can\'t be picked there', J(kept.tabs) === J(['Text', 'Ink', 'Sections']) && J(kept.chips) === J([['ink', 'true', false], ['names', 'false', true]]), kept);
  // PARKED 2026-12-23 (INK, Figures tip 1b: Figures is built, so the Middle Tab row of any ordinary Page offers it as a third chip, as Page Settings has always offered each built tab). The line as it stood, verbatim; live successor below:
  //> ok('K a Story Page with ink starts on Ink; Names can be picked, and Ink again, and her ink stays', J(start.tabs) === J(['Text', 'Ink', 'Sections']) && J(start.chips) === J([['ink', 'true', false], ['names', 'false', false]])
  ok('K a Story Page with ink starts on Ink; Names can be picked, and Ink again, and her ink stays', J(start.tabs) === J(['Text', 'Ink', 'Sections']) && J(start.chips) === J([['ink', 'true', false], ['names', 'false', false], ['figures', 'false', false]])
    && J(picked.tabs) === J(['Text', 'Names', 'Sections']) && J(again.tabs) === J(['Text', 'Ink', 'Sections']) && start.ink === 1 && picked.ink === 1 && again.ink === 1, { start, picked, again });

  // F: Free Write, and a Page with no type
  at = await open({ width: 1366, height: 768, mode: 'journal' });
  const free = await ev(TABS);
  at = await open({ width: 1366, height: 768, type: null });
  const plain = await ev(TABS);
  ok('F Free Write has no Front menu to change, and a Page with no type keeps Ink', J(free) === J([]) && J(plain) === J(['Text', 'Ink', 'Sections']), { free, plain });
  // O: a part of her name, offered and never counted by itself
  at = await open({ width: 1366, height: 768, two: `${TWO} Maren waited. Maren left.` });
  await toNames();
  const card = () => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(at.board)}); return e ? e.boxes.find((b) => b.id === 'maren')?.fields?.alsocalled ?? null : null; })()`);
  // PARKED 2026-12-25 (MOBILE-B, piece C: the count is carried by the row). As it stood, verbatim; the live successor below:
  //> const offer = () => ev("(() => { const r = document.querySelector('[data-name-row=\"Maren Oake\"]'); const o = r && r.querySelector('[data-offer]'); const s = document.querySelector('[data-names-taken]'); return { offer: o ? o.textContent : null, says: o ? o.title : null, mentions: r?.querySelector('[data-name-mentions]')?.textContent.replace(o ? o.textContent : '', '') ?? null, line: s ? s.textContent : null }; })()");
  const offer = () => ev("(() => { const r = document.querySelector('[data-name-row=\"Maren Oake\"]'); const o = r && r.querySelector('[data-offer]'); const s = document.querySelector('[data-names-taken]'); return { offer: o ? o.textContent : null, says: o ? o.title : null, mentions: r?.dataset.mentions ?? null, line: s ? s.textContent : null }; })()");
  const o0 = await offer(), c0 = await card();
  await press('[data-name-row="Maren Oake"] [data-offer]', 1200);
  const o1 = await offer(), c1 = await card();
  await press('[data-names-taken] [data-names-undo]', 1200);
  const o2 = await offer(), c2 = await card();
  ok('O "+2" says "Maren" stands alone twice; the press puts it on her Card and counts it; Undo puts the Card back',
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> o0.offer === '+2' && o0.says === '“Maren” 2 Times. Count Them Too' && o0.mentions === '2' && c0 === 'Harbourmaster' && o1.offer === null && o1.mentions === '4' && c1 === 'Harbourmaster, Maren' && /“Maren” is on Maren Oake’s Card now\./.test(o1.line || '')
    o0.offer === '+2' && o0.says === '“Maren” 2 Times. Count Them Too' && o0.mentions === '2' && c0 === 'Harbourmaster' && o1.offer === null && o1.mentions === '4' && c1 === 'Harbourmaster, Maren' && /“Maren” is on Maren Oake’s Note now\./.test(o1.line || '')
    // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
    //> o0.offer === '+2' && o0.says === '“Maren” 2 Times. Count Them Too' && o0.mentions === '2' && c0 === 'Harbourmaster' && o1.offer === null && o1.mentions === '4' && c1 === 'Harbourmaster, Maren' && /“Maren” is on Maren Oake's Card now\./.test(o1.line || '')
      && o2.offer === '+2' && o2.mentions === '2' && c2 === 'Harbourmaster' && o2.line === null, { o0, c0, o1, c1, o2, c2 });
  // her Project holds another set: a Page with its own Board, and a Board of the Project's own (Fable, Dec 23, 8:41 pm: the Names tab and a script's Facts read every Board of the Project)
  const elsewhere = (first) => ev(`(() => { const W = window; const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === ${J(first)}); const d = W.wrizoCreateDrawer('Harbour'); W.wrizoSetProjectDrawer(e.projectId, d.id);
    const other = W.wrizoCreateProject('Side Story'); W.wrizoSetProjectDrawer(other.id, d.id);
    const person = (id, text) => ({ id, kind: 'text', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, text, cardKind: 'person' });
    const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [] } };
    const page = (x) => W.wrizoCreateJournalPage({ projectId: other.id, origin: 'project', source: 'page', createdAt: '2026-04-03T00:00:00.000Z', ...x });
    page({ id: 'elsewhere-page', text: 'A side story.' });
    page({ id: 'elsewhere-its-board', text: 'Side People', pageType: 'board', boxes: [def, person('dob', 'Dob')] });
    page({ id: 'elsewhere-own-board', text: 'Crew', pageType: 'board', boxes: [def, person('bo', 'Bo Ferrow')] });
    W.wrizoPatchEntry('elsewhere-page', { planBoardId: 'elsewhere-its-board' });
    W.wrizoFlushNow(); return null; })()`);
  at = await open({ width: 1366, height: 768 });
  await elsewhere(at.ids[0]);
  await fresh(); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000); await sleep(1500); await openMenu();
  await toNames();
  const all = (await ev(STATE)).people.map((r) => r[0]);
  ok('J2 a Person on another Page\'s Board, and one on the Project\'s own Board, are listed', all.includes('Dob') && all.includes('Bo Ferrow') && all.includes('Maren Oake'), all);
  // R: Rename Everywhere: the words and their Card change together, and one Undo puts both back (Fable, Dec 25, 2:20 am)
  at = await open({ width: 1366, height: 768 });
  await toNames();
  const world = () => ev(`(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const of = (id) => all.find((x) => x.id === id); return { words: ${J(at.ids)}.map((id) => of(id)?.text ?? ''), card: of(${J(at.board)})?.boxes.find((b) => b.id === 'jonah')?.text ?? '' }; })()`);
  const w0 = await world();
  await press('[data-cast-rename]', 600);
  await press('[data-cast-rename-name="Jonah"]', 600);
  await app.type('Silas');
  await app.key('Enter');
  await sleep(1500);
  const w1 = await world();
  const done = await ev("document.querySelector('[data-renamed]')?.textContent ?? null");
  await press('[data-rename-undo]', 1500);
  const w2 = await world();
  ok('R Rename Everywhere changes the words and their Card, and one Undo puts both back', w0.words.join(' ').includes('Jonah') && !w1.words.join(' ').includes('Jonah') && w1.words.join(' ').split('Silas').length === 4 && w1.card.startsWith('Silas\n') && /Jonah is now Silas/.test(done || '') && J(w2) === J(w0), { w0, w1, w2, done });
  // R2: a name she has typed on the Card since the rename is hers: Undo leaves it, as it leaves a Section changed since (Fable, Dec 25, 4:11 am)
  await openMenu();
  if (!(await ev("!!document.querySelector('[data-cast-rename-name]')"))) await press('[data-cast-rename]', 600);   // the fold stays open after a rename
  await press('[data-cast-rename-name="Jonah"]', 600);
  await app.type('Silas');
  await app.key('Enter');
  await sleep(1500);
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(at.board)}); window.wrizoPatchEntry(${J(at.board)}, { boxes: e.boxes.map((b) => (b.id === 'jonah' ? { ...b, text: 'Silas Penn\\nLate.', updatedAt: new Date().toISOString() } : b)) }); window.wrizoFlushNow(); return null; })()`);
  await press('[data-rename-undo]', 1500);
  const w3 = await world();
  ok('R2 Undo leaves a Card she has renamed by hand since, and puts the words back', w3.card.startsWith('Silas Penn\n') && J(w3.words) === J(w0.words), { w3 });
  // P1: a place's count stands on its name's line (Fable, Dec 25, 5:30 am)
  const line = await ev("(() => { const r = document.querySelector('[data-story-names] .wz-cast-place'); const box = (e) => { if (!e) return null; const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); return (b.top + b.bottom) / 2; }; return r ? [box(r.querySelector('.wz-name span')), box(r.querySelector('.wz-cast-num'))] : null; })()");
  ok('P1 a place\'s count stands on the line of its name', !!line && line[0] !== null && line[1] !== null && Math.abs(line[0] - line[1]) <= 1.5, { line });
  if (missed.length) console.log(`MISSED PRESSES  ${J(missed)}`);
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nSTORY-NAMES-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
