// THE TWO PICKERS, LIVE (PRESETS-B; B2; Fable, Dec 22, 3:57 pm). Machina. Real pictures: a signed-in writer against a stand-in server in the page (as stored-files-client-live does), two drawn portraits added through
// the file seam. A Drawer holds a People Board (two Photo Cards, a Person, a House) and The Map (a place, Varn); a loose Board has neither.
//   at 2560 x 1250 and 1366 x 768, night and day:
//     P [size room]  Portrait offers "Choose…"; the grid holds this Board's two pictures, drawn; picking one saves a link to that Card and shows its square
//   once:
//     S   Seat: nothing on this Board, so "On Another Board…" lists The Map and its place; picking Varn saves a link to that Board and shows the name
//     F   the Fields panel calls them "link · Picture" and "link · Place"
//     X   × clears a picture
//     N   a Board with neither says "No Pictures on This Board Yet" and "No Places Yet"
//
// Run:  node apps/desktop/scripts/harness/people-pickers-live.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 8;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.08, w: 0.18, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const PERSON = def('person', 'Person', [{ id: 'house', name: 'House', type: 'link', to: 'house' }, { id: 'portrait', name: 'Portrait', type: 'link' }]);
const HOUSE = def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }, { id: 'seat', name: 'Seat', type: 'link' }]);

const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');   // the picture waits on the device and shows from the device's own copy: this stand-in serves no files (an upload taken would send the app to an address that 404s)
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
// two drawn portraits: a head and shoulders on a plain ground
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
  const choose = async (sel, label) => { const done = await ev(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return [...s.options].map((x) => x.textContent); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(700); return done; };
  const openCard = async (id) => {
    const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(900); }
    return soft("!!document.querySelector('.board-popup')", 6000);
  };
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const saved = async (board, id) => { await sleep(2600); return ev(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(board)}); return ((e && e.boxes) || []).find((b) => b.id === ${J(id)})?.fields || null; })()`); };
  const open = async (board, room) => {
    await ev(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/${board}'); null`);
    await app.reload();
    await soft("!!document.querySelector('.board-canvas [data-box-id]')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    if (room) await ev(`document.documentElement.setAttribute('data-room', ${J(room === 'day' ? 'light' : 'dark')}); null`);
    await sleep(900);
  };
  const boot = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('wrizo-files'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoFiles === 'object' && typeof window.wrizoCreateDrawer === 'function'", { label: 'the seams', timeout: 20000 });
    await sleep(1200);
    await ev(DRAW + 'null');
    const refs = await ev(`(async () => { const a = await wrizoFiles.addFile(await __portrait('#c5cbd3'), 'a.png'); const b = await wrizoFiles.addFile(await __portrait('#d8d2c4'), 'b.png'); return [a.ref || a.why, b.ref || b.why]; })()`);
    const people = [card('ph1', 'Hesper at the harbour', 0.04, { file: refs[0] }), card('ph2', '', 0.25, { file: refs[1] }), card('ser', 'Ser Odren', 0.46, { cardKind: 'person' }), card('oake', 'Oake', 0.67, { cardKind: 'house' }), META, PERSON, HOUSE];
    const map = [card('varn', 'Varn', 0.04, { cardKind: 'pl' }), card('note', 'A note', 0.3), META, def('pl', 'Place', [])];
    const bare = [card('lone', 'Ilse', 0.04, { cardKind: 'person' }), card('reed', 'Reed', 0.3, { cardKind: 'house' }), META, PERSON, HOUSE];
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const s = window.wrizoCreateBinder('The Salt Road', 'other', d.id);
      const make = (id, text, boxes, at) => window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', ...at, boxes });
      make('pk-people', 'People', ${J(people)}, { origin: 'project', projectId: s.id }); make('pk-map', 'The Map', ${J(map)}, { origin: 'project', projectId: s.id }); make('pk-bare', 'A bare Board', ${J(bare)}, { origin: 'loose' }); window.wrizoFlushNow(); return true; })()`);
    await open('pk-people', room);
    return refs;
  };

  let first = true;
  for (const size of [[2560, 1250], [1366, 768]]) {
    for (const room of ['night', 'day']) {
      const tag = `${size[0]} ${room}`;
      const refs = await boot(size, room);
      const opened = await openCard('ser');
      // PARKED (PRESETS-B, Dec 22, the face: Portrait and Crest are no longer rows; a press on the face opens the pictures). The former lines, verbatim:
      //>const offer = await ev("(() => { const b = document.querySelector('.board-popup [data-card-picture-pick]'); return b ? b.textContent.trim() : null; })()");
      //>await press('.board-popup [data-card-picture-pick]');
      //>const grid = await ev("(async () => { const list = [...document.querySelectorAll('.board-popup [data-picture]')]; await Promise.all(list.map((b) => b.querySelector('img')?.decode().catch(() => {}))); return list.map((b) => ({ id: b.dataset.picture, drawn: (b.querySelector('img')?.naturalWidth || 0) > 0, side: Math.round(b.getBoundingClientRect().width), label: b.getAttribute('aria-label') })); })()");
      //>await press('.board-popup [data-picture="ph1"]');
      //>const shown = await ev("(() => { const r = document.querySelector('.board-popup [data-card-field=\"portrait\"]'); return r ? { thumb: !!r.querySelector('img.wz-cf-thumb'), name: (r.querySelector('[data-card-link]')?.textContent || '').trim() } : null; })()");
      //>await closeCard();
      //>const fields = await saved('pk-people', 'ser');
      //>ok(`P [${tag}] Portrait offers "Choose…", the grid holds this Board's two pictures, drawn; picking one saves a link to it and shows its square`,
      //>refs.every((r) => String(r).startsWith('file:')) && opened && offer === 'Choose…' && grid.length === 2 && grid.every((g) => g.drawn && g.side >= (size[0] >= 2560 ? 80 : 64)) && grid[0].label === 'Hesper at the harbour' && grid[1].label === 'Picture 2'
      //>&& !!shown && shown.thumb && shown.name === 'Hesper at the harbour' && J(fields?.portrait) === J({ e: 'pk-people', b: 'ph1' }), { refs, offer, grid, shown, fields });
      const offer = await ev("(() => { const b = document.querySelector('.board-popup [data-card-face] button.wz-cf-face-open'); return b ? b.getAttribute('aria-label') : null; })()");
      await press('.board-popup [data-card-face] button.wz-cf-face-open');
      const grid = await ev("(async () => { const list = [...document.querySelectorAll('.board-popup [data-card-face] [data-picture]')]; await Promise.all(list.map((b) => b.querySelector('img')?.decode().catch(() => {}))); return list.map((b) => ({ id: b.dataset.picture, drawn: (b.querySelector('img')?.naturalWidth || 0) > 0, side: Math.round(b.getBoundingClientRect().width), label: b.getAttribute('aria-label') })); })()");
      await press('.board-popup [data-card-face] [data-picture="ph1"]', 900);
      const shown = await ev("(async () => { const i = document.querySelector('.board-popup [data-card-face] button.wz-cf-face-open img'); if (!i) return null; await i.decode().catch(() => {}); return { drawn: i.naturalWidth > 0 }; })()");
      await closeCard();
      const fields = await saved('pk-people', 'ser');
      ok(`P [${tag}] [successor] the face offers "Portrait", its grid holds this Board's two pictures, drawn; picking one saves a link to it and the face shows it`,
        refs.every((r) => String(r).startsWith('file:')) && opened && offer === 'Portrait' && grid.length === 2 && grid.every((g) => g.drawn && g.side >= (size[0] >= 2560 ? 80 : 64)) && grid[0].label === 'Hesper at the harbour' && grid[1].label === 'Picture 2'
        && !!shown && shown.drawn && J(fields?.portrait) === J({ e: 'pk-people', b: 'ph1' }), { refs, offer, grid, shown, fields });
      if (!first) continue;
      first = false;

      await openCard('oake');
      const list = await ev("[...(document.querySelector('.board-popup [data-card-place-pick]')?.options || [])].map((o) => o.textContent)");
      await choose('.board-popup [data-card-place-pick]', 'On Another Board…');
      const groups = await ev("[...document.querySelectorAll('.board-popup [data-card-place-other] optgroup')].map((g) => [g.label, [...g.children].map((o) => o.textContent)])");
      await choose('.board-popup [data-card-place-other]', 'Varn');
      const seat = await ev("(document.querySelector('.board-popup [data-card-field=\"seat\"] [data-card-link]')?.textContent || '').trim()");
      // SUCCESSOR (VISUAL-B, Dec 26; Fable: a kind's set-up stands behind a press now): "Fields" under the last field opens the list; pressed only where it is shut.
      await ev(`(() => { document.querySelector('.board-popup [data-kind-setup] button[aria-expanded="false"]')?.click(); return null; })()`); await sleep(900);
      const types = await ev("[...document.querySelectorAll('.board-popup [data-kind-field]')].map((li) => [li.querySelector('.wz-cf-name').value, (li.querySelector('.wz-cf-type')?.textContent || '').trim()])");
      await closeCard();
      const house = await saved('pk-people', 'oake');
      ok('S: Seat lists no place of this Board and offers "On Another Board…", which lists The Map and Varn; picking it saves a link to that Board and shows its name',
        J(list) === J(['Choose…', 'On Another Board…']) && J(groups) === J([['The Map', ['Varn']]]) && seat === 'Varn' && J(house?.seat) === J({ e: 'pk-map', b: 'varn' }), { list, groups, seat, house });
      ok('F: the Fields panel calls the picture fields "link · Picture" and the place "link · Place"', J(types) === J([['Crest', 'link · Picture'], ['Seat', 'link · Place']]), types);

      await openCard('ser');
      // PARKED (PRESETS-B, Dec 22, the face: Portrait and Crest are no longer rows; a press on the face opens the pictures). The former lines, verbatim:
      //>await press('.board-popup [data-card-field="portrait"] .wz-cf-icon');
      //>await closeCard();
      //>const cleared = await saved('pk-people', 'ser');
      //>ok('X: × clears a picture', !cleared?.portrait, cleared);
      await press('.board-popup [data-card-face] button.wz-cf-face-open');
      await press('.board-popup [data-card-face] [data-face-clear]', 900);
      await closeCard();
      const cleared = await saved('pk-people', 'ser');
      ok('X [successor]: "Clear" under the pictures takes it back', !cleared?.portrait, cleared);

      await open('pk-bare', room);
      await openCard('lone');
      // PARKED (PRESETS-B, Dec 22, the face: Portrait and Crest are no longer rows; a press on the face opens the pictures). The former lines, verbatim:
      //>const none1 = await ev("(document.querySelector('.board-popup [data-card-field=\"portrait\"] [data-card-none]')?.textContent || '').trim()");
      //>await closeCard();
      //>await openCard('reed');
      //>const none2 = await ev("['crest', 'seat'].map((f) => (document.querySelector('.board-popup [data-card-field=\"' + f + '\"] [data-card-none]')?.textContent || '').trim())");
      //>await closeCard();
      //>ok('N: a Board with neither says "No Pictures on This Board Yet" and "No Places Yet"', none1 === 'No Pictures on This Board Yet' && J(none2) === J(['No Pictures on This Board Yet', 'No Places Yet']), { none1, none2 });
      await press('.board-popup [data-card-face] button.wz-cf-face-open');
      // SUCCESSOR (Fable, Jan 1, 2027; Nick, 5:40 pm: a picture from her own computer, or a drawing: under the face stand Upload and Draw, so a Board with no picture on it has them and no line that there is none). The old line, verbatim:
      //> const none1 = await ev("(document.querySelector('.board-popup [data-card-face] [data-card-none]')?.textContent || '').trim()");
      const none1 = await ev("[...document.querySelectorAll('.board-popup [data-card-face] .wz-cf-hand')].map((b) => b.textContent.trim()).join()");
      await closeCard();
      await openCard('reed');
      await press('.board-popup [data-card-face] button.wz-cf-face-open');
      // SUCCESSOR (Fable, Jan 1, 2027; Nick, 5:40 pm: a picture from her own computer, or a drawing: under the face stand Upload and Draw, so a Board with no picture on it has them and no line that there is none). The old line, verbatim:
      //> const crest = await ev("(document.querySelector('.board-popup [data-card-face] [data-card-none]')?.textContent || '').trim()");
      const crest = await ev("[...document.querySelectorAll('.board-popup [data-card-face] .wz-cf-hand')].map((b) => b.textContent.trim()).join()");
      const none2 = [crest, await ev("(document.querySelector('.board-popup [data-card-field=\"seat\"] [data-card-none]')?.textContent || '').trim()")];
      await closeCard();
      // SUCCESSOR (Fable, Jan 1, 2027; Nick, 5:40 pm: a picture from her own computer, or a drawing: under the face stand Upload and Draw, so a Board with no picture on it has them and no line that there is none). The old line, verbatim:
      //> ok('N [successor]: a Board with neither says "No Pictures on This Board Yet" under the face, and "No Places Yet"', none1 === 'No Pictures on This Board Yet' && J(none2) === J(['No Pictures on This Board Yet', 'No Places Yet']), { none1, none2 });
      ok('N [successor]: a Board with neither offers Upload and Draw under the face, and says "No Places Yet"', none1 === 'Upload,Draw' && J(none2) === J(['Upload,Draw', 'No Places Yet']), { none1, none2 });
    }
  }
});

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nPEOPLE-PICKERS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPEOPLE-PICKERS-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
