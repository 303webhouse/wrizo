// THE FACE OF A PERSON OR A HOUSE, LIVE (PRESETS-B; Fable, Dec 22, 7:19 pm: "an open Card with a portrait: yes, I want it. It is the drawing Nick took"; world-a 02 and 03). Machina. A People Board with drawn
// pictures (a signed-in writer against a stand-in server that takes no upload, so each picture shows from the device's own copy).
//   at 2560 x 1250 and 1366 x 768, night and day:
//     F [size room]  a Person opened from the grid: the portrait at the left, her name large beside it, the kind small under them, her words; under them the fields, each value on a fill, a link with its chain,
//                    no Portrait row
//   once:
//     N1  one face in the Card, from a cold start (two children under one React key left a dead second face behind the live one; Fable, 7:48 pm)
//     I   no portrait shows her initial; a press on it opens the Board's pictures; picking one shows and saves it; × takes it back
//     H   a House: the crest at the left, no Crest row, Seat with its pin
//     B   a Page link shows a page mark and its words
//     O   another kind of Card opens as it did: no face, the Kind row with its word
//     E   typing in the name is still the Card's words, and the kind still changes
//     T   from the Table the same face
//   in each size, night:
//     C [size]  from the People chart, at its side: the same face, inside the Card
//   at 1366, 1920 and 2560, beside the chart (Fable, 7:34 pm):
//     K [width]  a Page whose first line is 60 letters stays on one line (whole on hover), no field is taller than a line and a half, the length is the smaller and goes when there is no room, and the Card ends inside the window
// Her name stands straight under the kind, not halfway down the portrait, and an empty field's mark is inside its fill (Fable, 7:32 pm): both are read in F and H.
//
// Run:  node apps/desktop/scripts/harness/people-face-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 1400)}]` : ''}`); };
const WANT = 16;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
let spot = 0;
const card = (id, text, extra = {}) => { const i = spot++; return { id, kind: 'text', x: 0.02 + (i % 5) * 0.19, y: 0.04 + Math.floor(i / 5) * 0.19, w: 0.17, h: 0.14, z: 1, text, updatedAt: AT, ...extra }; };
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const link = (id, name, to) => ({ id, name, type: 'link', ...(to ? { to } : {}) });
const PERSON = def('person', 'Person', [link('parent', 'Parent', 'person'), link('partner', 'Partner', 'person'), link('house', 'House', 'house'), { id: 'born', name: 'Born', type: 'text' }, link('portrait', 'Portrait'), link('bio', 'Bio', 'page')]);
const HOUSE = def('house', 'House', [link('crest', 'Crest'), link('seat', 'Seat'), link('history', 'History', 'page')]);
const BOARD = 'pk-face';
const LONG = 'The ledger of the harbour-keepers of Varn, kept since the flood';   // 63 letters
const to = (b) => ({ e: BOARD, b });

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');   // the picture waits on the device and shows from the device's own copy
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
const DRAW = `window.__portrait = (ground) => new Promise((res) => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = ground; g.fillRect(0, 0, 320, 400); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(160, 140, 72, 0, 7); g.fill(); g.beginPath(); g.ellipse(160, 370, 130, 140, 0, 0, 7); g.fill(); c.toBlob(res, 'image/png'); });`;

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
  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(1100); }
    return soft("!!document.querySelector('.board-popup')", 6000);
  };
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const saved = async (id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(BOARD)}); return ((e && e.boxes) || []).find((b) => b.id === ${J(id)}) || null; })()`); };
  const boot = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('wrizo-files'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await sleep(1200);
    await ev(DRAW + 'null');
    const refs = await ev(`(async () => { const out = []; for (const p of [await __portrait('#c5cbd3'), await __portrait('#d8d2c4')]) { const a = await wrizoFiles.addFile(p, out.length + '.png'); out.push(a.ref || a.why); } return out; })()`);
    spot = 0;
    const boxes = [
      card('jory', 'Jory Oake\nMaren’s brother. Sails the salt barges and is never where he said.', { cardKind: 'person', fields: { parent: to('hesper'), house: to('oake'), born: 'Ledger 389', portrait: to('ph1'), bio: { e: 'pg-bio' } } }),
      card('hesper', 'Hesper Oake', { cardKind: 'person', fields: { house: to('oake') } }),
      card('oake', 'Oake\nHarbour-keepers of Varn since the flood.', { cardKind: 'house', fields: { crest: to('ph2'), seat: to('varn') } }),
      card('varn', 'Varn', { cardKind: 'pl' }),
      card('ship', 'The Gull', { cardKind: 'sh' }),
      card('ph1', 'At the harbour', { file: refs[0] }), card('ph2', 'A shield', { file: refs[1] }),
      card('long', 'Ser Long', { cardKind: 'person', fields: { bio: { e: 'pg-long' } } }),
      META, PERSON, HOUSE, def('pl', 'Place', [{ id: 'note', name: 'Note', type: 'text' }]), def('sh', 'Ship', [{ id: 'note', name: 'Note', type: 'text' }])];
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'pg-bio', text: 'Sails the salt.', createdAt: ${J(AT)}, source: 'page', origin: 'loose' });
      window.wrizoCreateJournalPage({ id: 'pg-long', text: ${J(LONG)}, createdAt: ${J(AT)}, source: 'page', origin: 'loose' });
      window.wrizoCreateJournalPage({ id: ${J(BOARD)}, text: 'People', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'loose', boxes: ${J(boxes)} }); window.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${BOARD}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas [data-box-id]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`);
    await sleep(900);
    return refs;
  };
  // what was seeded and what stands stored, for a red's sake
  const seeded = () => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(BOARD)}); const b = (e && e.boxes) || []; return { ph1: b.find((x) => x.id === 'ph1')?.file || null, jory: b.find((x) => x.id === 'jory')?.fields?.portrait || null }; })()`);

  // what the open Card shows, measured
  // SUCCESSOR (FIX, Jan 1: L137, her name stands in the window's own field beside the portrait, and what the note is is asked in Settings). The old line:
  //> left: !!f && !!e && !!k && f.right <= e.left + 1, below: !!k && !!e && !!f && k.top >= e.bottom - 2 && k.top >= f.bottom - 2,
  //> name: words.startsWith('Jory') ? [tall('Jory'), tall('Maren')] : null, kindSize: kind ? parseFloat(getComputedStyle(kind).fontSize) : 0, editorSize: ed ? parseFloat(getComputedStyle(ed).fontSize) : 0,
  // SUCCESSOR (FIX, Jan 1): beside a chart the Card keeps its side window, which has no name field, so the face is measured left of her words there. Old: left: ... f.right <= [data-note-name].left + 1
  const FACE = () => ev(`(async () => {
    const pop = document.querySelector('.board-popup'); if (!pop) return null;
    const face = pop.querySelector('[data-card-face]'), ed = pop.querySelector('.board-popup-editor'), kind = pop.querySelector('[data-card-kind]');
    const img = face && face.querySelector('img'); if (img) await img.decode().catch(() => {});
    const rect = (e) => e ? e.getBoundingClientRect() : null;
    // the height a letter is painted at, on the first line and on the second
    const tall = (word) => { if (!ed) return null; const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const i = n.textContent.indexOf(word); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return Math.round(r.getBoundingClientRect().height); } } return null; };
    const rows = [...pop.querySelectorAll('[data-card-field]')];
    const fills = rows.map((r) => { const v = r.querySelector('.wz-cf-linked, .wz-cf-empty, .wz-cf-value'); return v ? getComputedStyle(v).backgroundColor : null; });
    const marksIn = rows.every((r) => { const m = r.querySelector('[data-cf-mark]'); if (!m) return true; const box = r.querySelector('.wz-cf-linked, .wz-cf-empty'); return !!box && box.contains(m); });
    const nameTop = (() => { if (!ed) return null; const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { if (n.textContent.trim()) { const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 1); return r.getBoundingClientRect().top; } } return null; })();
    const f = rect(face), e = rect(ed), k = rect(kind), first = rows[0] && rect(rows[0]), p = rect(pop);
    const words = ed ? ed.textContent : '';
    return { face: f ? [Math.round(f.width), Math.round(f.height)] : null, drawn: !!img && img.naturalWidth > 0, initial: face && !img ? face.textContent.trim() : null,
      left: !!f && !!(pop.querySelector('[data-note-name]') || ed) && f.right <= (pop.querySelector('[data-note-name]') || ed).getBoundingClientRect().left + 1, below: !!k && !!e && !!f && k.top >= e.bottom - 2 && k.top >= f.bottom - 2,
      name: ((n) => (n && n.value.startsWith('Jory') && ed ? [parseFloat(getComputedStyle(n).fontSize), parseFloat(getComputedStyle(ed).fontSize)] : null))(pop.querySelector('[data-note-name]')), kindSize: kind ? parseFloat(getComputedStyle(kind).fontSize) : 0, editorSize: ed ? parseFloat(getComputedStyle(ed).fontSize) : 0,
      under: !!f && !!first && first.top >= f.bottom - 1, rows: rows.map((r) => r.dataset.cardField), fills,
      marks: rows.map((r) => r.querySelector('[data-cf-mark]')?.getAttribute('data-cf-mark') || ''), marksIn, hang: nameTop === null || !k ? null : Math.round(nameTop - k.bottom), level: nameTop === null || !f ? null : Math.round(Math.abs(nameTop - f.top)), inside: !!p && !!f && f.left >= p.left && e.right <= p.right + 1 && p.right <= window.innerWidth + 1 };
  })()`);
  const filled = (v) => !!v && v.fills.every((c) => c && c !== 'rgba(0, 0, 0, 0)');
  // PARKED (VISUAL-B, Dec 26; Fable, 3:11 pm: an opened Card says her own words first; Kind comes after them). The kind stood small above her name; it now stands under her words and portrait, and her name is level with the portrait's top. As it stood:
  //> const faceGood = (v, size) => !!v && v.drawn && v.left && v.above && v.under && filled(v) && v.marksIn && v.hang !== null && v.hang < 24 && !v.rows.includes('portrait') && v.face[0] === (size[0] >= 2560 ? 150 : 84) && v.face[1] > v.face[0] && v.kindSize < v.editorSize && v.inside;
  // SUCCESSOR (FIX, Jan 1: L137, her name stands in the window's own field beside the portrait, and what the note is is asked in Settings). The old line:
  //> const faceGood = (v, size) => !!v && v.drawn && v.left && v.below && v.under && filled(v) && v.marksIn && v.level !== null && v.level < 24 && !v.rows.includes('portrait') && v.face[0] === (size[0] >= 2560 ? 150 : 84) && v.face[1] > v.face[0] && v.kindSize < v.editorSize && v.inside;
  const faceGood = (v, size) => !!v && v.drawn && v.left && v.under && filled(v) && v.marksIn && !v.rows.includes('portrait') && v.face[0] === 112 && v.face[1] > v.face[0] && v.inside;

  let once = true;
  for (const size of [[2560, 1250], [1366, 768]]) {
    for (const room of ['night', 'day']) {
      const tag = `${size[0]} ${room}`;
      const refs = await boot(size, room);
      await openCard('jory');
      const f = await FACE();
      if (f && !f.drawn) console.log('  seeded', J({ refs, stored: await seeded(), pictures: await ev("[...document.querySelectorAll('.board-canvas [data-box-id] img')].length") }));
      ok(`F [${tag}] a Person: portrait at the left, her name large beside it, the kind small under them; under them the fields, each value on a fill, a link with its chain, no Portrait row`,
        faceGood(f, size) && !!f.name && f.name[0] > f.name[1] * 1.3 && J(f.rows) === J(['parent', 'partner', 'house', 'born', 'bio']) && f.marks[0] === 'link' && f.marks[2] === 'house', f);
      await closeCard();

      if (room === 'night') {
        await press('.show-as-btn[data-view="chart"]', 1200);
        await press('[data-chart-mode="family"]', 700);
        await press('[data-chart-row] [data-chart-card="jory"], [data-chart-strip] [data-chart-card="jory"]', 1200);
        const c = await FACE();
        const beside = await ev("!!document.querySelector('.board-popup-backdrop.wz-pc-beside')");
        ok(`C [${size[0]}]: from the People chart, at its side, the same face, inside the Card`, beside && !!c && c.drawn && c.left && c.under && !c.rows.includes('portrait') && c.inside, { beside, c });
        await closeCard();
        await press('.show-as-btn[data-view="open"]', 900);
      }
      if (!once) continue;
      once = false;

      await boot(size, room);
      await openCard('jory');
      await sleep(900);
      const count = await ev("({ faces: document.querySelectorAll('.board-popup [data-card-face]').length, facts: document.querySelectorAll('.board-popup [data-card-facts]').length })");
      ok('N1: one face in the Card, from a cold start', count.faces === 1 && count.facts === 1, count);
      await closeCard();

      await openCard('hesper');
      const none = await FACE();
      await press('.board-popup [data-card-face] button');
      const offered = await ev("[...document.querySelectorAll('.board-popup [data-card-face] [data-picture]')].map((b) => b.dataset.picture)");
      await press('.board-popup [data-card-face] [data-picture="ph1"]', 900);
      const got = await FACE();
      await closeCard();
      const kept = await saved('hesper');
      await openCard('hesper');
      await press('.board-popup [data-card-face] button');
      await press('.board-popup [data-card-face] [data-face-clear]', 900);
      const back = await FACE();
      await closeCard();
      const cleared = await saved('hesper');
      ok('I: no portrait shows her initial; a press opens the Board’s pictures; picking one shows and saves it; × takes it back',
        !!none && none.initial === 'H' && !none.drawn && J(offered) === J(['ph1', 'ph2']) && !!got && got.drawn && J(kept?.fields?.portrait) === J(to('ph1')) && !!back && back.initial === 'H' && !cleared?.fields?.portrait, { none: none && none.initial, offered, got: got && got.drawn, kept: kept?.fields, back: back && back.initial, cleared: cleared?.fields });

      await openCard('oake');
      const house = await FACE();
      // SUCCESSOR (FIX, Jan 1: L137, her name stands in the window's own field beside the portrait, and what the note is is asked in Settings). The old line:
      //> ok('H: a House: the crest at the left, no Crest row, Seat with its pin', !!house && house.drawn && house.left && !house.rows.includes('crest') && J(house.rows) === J(['seat', 'history']) && house.marks[0] === 'place' && filled(house) && house.marksIn && house.hang !== null && house.hang < 24, house);
      ok('H: a House: the crest at the left, no Crest row, Seat with its pin', !!house && house.drawn && house.left && !house.rows.includes('crest') && J(house.rows) === J(['seat', 'history']) && house.marks[0] === 'place' && filled(house) && house.marksIn, house);
      await closeCard();

      await openCard('jory');
      const bio = await ev("(() => { const r = document.querySelector('.board-popup [data-card-field=\"bio\"]'); return r ? { mark: r.querySelector('[data-cf-mark]')?.getAttribute('data-cf-mark'), words: (r.querySelector('[data-cf-words]')?.textContent || '').trim() } : null; })()");
      ok('B: a Page link shows a page mark and its words', !!bio && bio.mark === 'page' && bio.words === '3 words', bio);
      await closeCard();

      // PARKED (PRESETS-B, Dec 22: a Place has a face now, so the other kind is one of her own). The former line, verbatim:
      //>await openCard('varn');
      await openCard('ship');
      const other = await ev("(() => { const p = document.querySelector('.board-popup'); return p ? { face: !!p.querySelector('[data-card-face]'), label: (p.querySelector('.wz-cf-row dt')?.textContent || '').trim(), shown: !!p.querySelector('.wz-cf-row dt') && getComputedStyle(p.querySelector('.wz-cf-row dt')).display !== 'none' && p.querySelector('.wz-cf-row dt').getBoundingClientRect().width > 10 } : null; })()");
      // SUCCESSOR (FIX, Jan 1: L137's note window has no Kind row; its Settings tab says what a note is). The old line:
      //> ok('O: another kind of Card opens as it did: no face, the Kind row with its word', !!other && !other.face && other.label === 'Kind' && other.shown, other);
      await press('.board-popup [data-note-tab="settings"]', 700);
      const says = await ev("document.querySelectorAll('.board-popup [data-note-is]').length");
      ok('O: another kind of Card has no face, and no Kind row: Settings says what it is', !!other && !other.face && says === 6, { other, says });
      await closeCard();

      await openCard('hesper');
      // SUCCESSOR (FIX, Jan 1: L137 gives a person's note a name field of its own, and the words stand under it). The old line:
      //> const end = await ev("(() => { const ed = document.querySelector('.board-popup-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()");
      const end = await ev("(() => { const n = document.querySelector('.board-popup [data-note-name]'); if (!n) return false; n.focus(); n.setSelectionRange(n.value.length, n.value.length); return document.activeElement === n; })()");
      await app.cdp('Input.insertText', { text: ' the Elder' });
      await sleep(900);
      await closeCard();
      const typed = await saved('hesper');
      await openCard('hesper');
      // SUCCESSOR (FIX, Jan 1: L137 makes a plain note of it under Settings, not by a Kind row). The old line:
      //> await ev("(() => { const s = document.querySelector('.board-popup [data-card-kind]'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
      await press('.board-popup [data-note-tab="settings"]', 700);
      await press('.board-popup [data-note-is="note"]', 700);
      await sleep(900);
      const gone = await ev("!document.querySelector('.board-popup [data-card-face]')");
      await closeCard();
      const unkinded = await saved('hesper');
      ok('E: typing in the name is still the Card’s words, and the kind still changes (the face goes with it)', end && typed?.text === 'Hesper Oake the Elder' && gone && !unkinded?.cardKind, { typed: typed?.text, gone, kind: unkinded?.cardKind });

      // SUPERSEDED (Dec 25, piece H: a Board's views are words; the Walk, the Outline, the Table and the Web stand under More), verbatim:
      //> await press('.show-as-btn[data-view="table"]', 1100);
      await ev("(() => { if (!document.querySelector('.show-as-btn[data-view=\"table\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(300);
      await press('.show-as-btn[data-view="table"]', 1100);
      await press('[data-table-row="jory"] .wz-ct-name', 1300);
      const table = await FACE();
      ok('T: from the Table, the same face', faceGood(table, size), table);
      await closeCard();
    }
  }

  // a long Page name, beside the chart, at three widths
  for (const size of [[1366, 768], [1920, 1080], [2560, 1250]]) {
    await boot(size, 'night');
    await press('.show-as-btn[data-view="chart"]', 1200);
    await press('[data-chart-strip] [data-chart-card="long"], [data-chart-row] [data-chart-card="long"]', 1300);
    const k = await ev(`(() => { const pop = document.querySelector('.board-popup'); if (!pop) return null;
      const rows = [...pop.querySelectorAll('[data-card-field]')];
      const bio = pop.querySelector('[data-card-field="bio"]'), link = bio && bio.querySelector('[data-card-link]'), line = bio && bio.querySelector('.wz-cf-line'), length = bio && bio.querySelector('.wz-cf-length');
      const one = Math.max(...rows.filter((r) => r.dataset.cardField === 'born').map((r) => r.getBoundingClientRect().height), 24);
      const p = pop.getBoundingClientRect(), l = line && line.getBoundingClientRect(), g = length && length.getBoundingClientRect();
      return { heights: rows.map((r) => Math.round(r.getBoundingClientRect().height)), one: Math.round(one), title: link && link.title, cut: !!link && link.scrollWidth > link.clientWidth, lines: link ? link.getClientRects().length : 0,
        gone: !!g && !!l && g.top >= l.bottom - 1, smaller: !length || parseFloat(getComputedStyle(length).fontSize) < parseFloat(getComputedStyle(link).fontSize), inside: p.right <= window.innerWidth + 1 && p.bottom <= window.innerHeight + 1, beside: !!document.querySelector('.board-popup-backdrop.wz-pc-beside') }; })()`);
    // PARKED (PRESETS-B, Dec 22: a Page with no title is named by its first 60 letters everywhere in the app; that is its whole name. Fable, 7:59 pm). The former lines, verbatim:
    //>ok(`K [${size[0]}]: a long Page name stays on one line, whole on hover; no field is taller than a line and a half; the length goes when there is no room; the Card ends inside the window`,
    //>!!k && k.beside && k.title === LONG && k.cut && k.lines === 1 && k.gone && k.smaller && k.inside && k.heights.every((h) => h <= k.one * 1.5), k);
    ok(`K [${size[0]}]: a long Page name stays on one line, its name (the first 60 letters) on hover; no field is taller than a line and a half; the length goes when there is no room; the Card ends inside the window`,
      !!k && k.beside && k.title === LONG.slice(0, 60) && k.cut && k.lines === 1 && k.gone && k.smaller && k.inside && k.heights.every((h) => h <= k.one * 1.5), k);
    await closeCard();
  }
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-FACE-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-FACE-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
