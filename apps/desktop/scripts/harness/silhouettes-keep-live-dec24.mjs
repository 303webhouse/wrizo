// SILHOUETTES: KEEP, THE SCREEN (INK, Dec 24; Fable's order of 12:46 am). The real app, a real pointer, real keys. Hosted (Fable runs it; no lane starts a hosted run until L111's pair is read).
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   K1 Keep stands in the bar before Roll Again, quiet until somebody is pressed; K2 pressed, it makes one nameless Person with only the kept person in its Portrait; K3 "Kept · Undo" where it stood, the new Card open, her caret in it
//   K4 Undo puts back exactly what stood there; K5/K6 a Card she has named stays after Undo; K7 reload: the same person, key for key; K8 with a Person's Card selected it says Keep and the person takes the Portrait; K9 Undo points back at her picture
//   K10 nothing is sent. (The newer-press-wins join of two devices, the readers of a Card's lines and the exports are the browserless keep-writes-dec24 J1/J2 and keep-readers-dec24.)
// Run (from apps/desktop; dist-web built; needs a box turn on the PC, or a hosted run):  node scripts/harness/silhouettes-keep-live-dec24.mjs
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


  // (Fable, Dec 24: a Board writes itself down two seconds after her last act, AUTOSAVE_MS in board/geometry.ts, so what is stored is read once that has passed)
  const stored = async () => { await sleep(2300); return ev("JSON.stringify(window.wrizoStoredBoxes('sl-b'))").then((s) => JSON.parse(s)); };
  const persons = (bx) => bx.filter((b) => b.cardKind === 'person' && !b.deletedAt);   // a Card taken away leaves its marker, so that her other device takes it away too
  const label = () => ev("document.querySelector('[data-ppl-keep]')?.textContent ?? null");
  const keepOff = () => ev("document.querySelector('[data-ppl-keep]')?.disabled ?? null");
  const keptLine = () => ev("(() => { const k = document.querySelector('[data-ppl-kept]'); return k ? k.textContent : null; })()");

  await app.emulateDpr(1, width, height);
  await app.goto('/');
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null`);
  await app.reload();
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  await ev(`(() => { const at = '2026-04-01T00:00:00.000Z';
    window.wrizoCreateJournalPage({ id: 'sl-b', text: 'Salt road', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
      { id: 'sl-varn', kind: 'text', text: 'Varn\\nA harbour town.', x: 0.03, y: 0.03, w: 0.2, h: 0.1, z: 1 },
    ] });
    window.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/sl-b'");
  await until(`!!document.querySelector('.board-box[data-box-id="sl-varn"]') && !document.querySelector('.wz-splash')`, 'the Board');
  await sleep(1500);
  await press('[data-dice-mark]', 1200);
  await press('[data-dice-tool="people"]', 400);
  await until(`!!document.querySelector(${J(SHEET)})`, 'the sheet', 20000);
  await sleep(700);
  await ev(SPY);

  // K1: quiet before anybody is pressed, then "Keep as a New Person" (no Person Card is open: the Card she has selected is Varn's, a Card of no kind)
  const quiet0 = await keepOff(), word0 = await label();
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('K1 Keep stands in the bar before anybody is pressed, quiet', quiet0 === true && word0 === 'Keep as a New Person' && (await ev("(() => { const k = document.querySelector('[data-ppl-keep]'), r = document.querySelector('[data-ppl-roll]'); return !!k && !!r && k.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING ? true : false; })()")) === true, { quiet0, word0 });
  ok('K1 Keep stands in the bar before anybody is pressed, quiet', quiet0 === true && word0 === 'Keep as New Person' && (await ev("(() => { const k = document.querySelector('[data-ppl-keep]'), r = document.querySelector('[data-ppl-roll]'); return !!k && !!r && k.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING ? true : false; })()")) === true, { quiet0, word0 });
  await pressPerson(3);
  const open1 = await keepOff();
  const bx0 = await stored(), before = persons(bx0).length;
  await press('[data-ppl-keep]', 900);
  const bx1 = await stored(), made = persons(bx1);
  const kv = made[0]?.fields?.portrait;
  ok('K2 pressed, Keep makes ONE new Person on the Board, nameless, with only the kept person in its Portrait (e empty, no picture, no seed, no count; in colour three names: the set, the skin, the hair; in black none)', open1 === false && before === 0 && made.length === 1 && !(made[0].text ?? '').trim() && Object.keys(made[0].fields).join() === 'portrait' && kv?.e === '' && !('b' in kv) && kv?.sil?.v === 1 && (!kv.sil.colours || J(Object.keys(kv.sil.colours)) === J(['set', 'skin', 'hair'])) && Object.keys(kv.sil).every((k) => ['v', 'face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item', 'flip', 'colours'].includes(k)), { before, n: made.length, kv });
  const line1 = await keptLine();
  const caret = await ev("(() => { const a = document.activeElement; return !!a && !!a.closest('.board-popup, .board-popup-backdrop') ; })()");
  ok('K3 "Kept · Undo" stands where Keep stood (one Undo), and the new Card is open in front of her with the caret in it', !!line1 && /Kept/.test(line1) && /Undo/.test(line1) && (await ev("document.querySelectorAll('[data-ppl-undo]').length")) === 1 && (await ev("!!document.querySelector('[data-ppl-keep]')")) === false && caret === true, { line1, caret });
  // K4: Undo takes the Card away, only while it is as it was made
  await press('[data-ppl-undo]', 700);
  const bx2 = await stored();
  ok('K4 Undo puts back exactly what stood there: the new Card is gone and nothing else of the Board changed', persons(bx2).length === 0 && bx2.some((b) => b.id === 'sl-varn') && bx2.filter((b) => b.kind === 'text' && !b.deletedAt).length === bx0.filter((b) => b.kind === 'text' && !b.deletedAt).length, { n: persons(bx2).length });
  // K5: keep again, name the Card, then Undo leaves it
  await pressPerson(5);
  await press('[data-ppl-keep]', 900);
  const bx3 = await stored(), card3 = persons(bx3)[0];
  ok('K5 pressed once more, Keep makes the Person again; she presses Keep and a person kept is a person kept', persons(bx3).length === 1 && !!card3?.fields?.portrait?.sil, { n: persons(bx3).length });
  await ev(`(() => { const e = document.querySelector('.board-popup-editor'); if (e) e.focus(); return null; })()`);
  await app.type('Ilse'); await sleep(900);
  await press('[data-ppl-undo]', 700);
  const bx4 = await stored();
  ok('K6 Undo after she has named the Card leaves it: the Card is hers now', persons(bx4).length === 1 && /Ilse/.test(persons(bx4)[0].text ?? ''), { text: persons(bx4)[0]?.text });
  // K7: reload: the same person
  const keptNow = JSON.stringify(persons(bx4)[0].fields.portrait);
  await ev('window.wrizoFlushNow(); null'); await app.reload();
  await until("typeof window.wrizoStoredBoxes === 'function'", 'the seams');
  const bx5 = await stored();
  ok('K7 reload: the same person, whole, key for key', JSON.stringify(persons(bx5)[0]?.fields?.portrait) === keptNow, { keptNow });
  // K8: with her Card open, Keep fills its Portrait ("Keep"); Undo brings back the picture she had
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'sl-b2', text: 'Salt road, again', pageType: 'board', origin: 'loose', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: [] }); return null; })()`);
  const link = { e: 'sl-b', b: 'sl-pic' };
  const cardId = persons(bx5)[0].id;
  const { fields: _none, ...bare } = bx5.find((b) => b.id === cardId);
  const patched = [...bx5.map((b) => (b.id === cardId ? { ...b, fields: { ...b.fields, portrait: link } } : b)), { ...bare, id: 'sl-two', text: 'Tomas', x: 0.62, y: 0.03 }];   // (K11: a second Person beside her)
  await ev(`window.wrizoPatchEntry('sl-b', { boxes: ${J(patched)} }); null`);
  await app.reload();
  await until(`!!document.querySelector('.board-box[data-box-id=${J(cardId)}]') && !document.querySelector('.wz-splash')`, 'the Board again');
  await sleep(1200);
  await press(`.board-box[data-box-id=${J(cardId)}]`, 500);
  await press('[data-dice-mark]', 1000); await press('[data-dice-tool="people"]', 500);
  await until(`!!document.querySelector(${J(SHEET)})`, 'the sheet', 20000);
  await pressPerson(2);
  const word8 = await label();
  await press('[data-ppl-keep]', 900);
  const bx6 = await stored(), p6 = persons(bx6).find((b) => b.id === cardId);
  ok('K8 with a Person\'s Card selected it says Keep, and the kept person takes the Portrait where her picture\'s link stood; the picture\'s own Card is untouched', word8 === 'Keep' && !!p6?.fields?.portrait?.sil && persons(bx6).length === 2 && !persons(bx6).find((b) => b.id === 'sl-two')?.fields?.portrait, { word8, f: p6?.fields });
  await press('[data-ppl-undo]', 700);
  const bx7 = await stored(), p7 = persons(bx7).find((b) => b.id === cardId);
  ok('K9 Undo points the Portrait back at her picture exactly as it was', JSON.stringify(p7?.fields?.portrait) === JSON.stringify(link), { f: p7?.fields });
  // K11: "Kept" is that person on that Card: with another Person's Card open the same person can be kept there too, and its Undo is that Card's own (Fable, Dec 24, 2:02 am)
  const hue = await ev("(() => { const k = document.querySelector('[data-ppl-keep]'), s = getComputedStyle(k), d = document.createElement('i'); d.style.color = getComputedStyle(document.documentElement).getPropertyValue('--brass').trim(); document.body.appendChild(d); const want = getComputedStyle(d).color; d.remove(); return { word: s.color, line: s.borderTopColor, want }; })()");
  await press('[data-ppl-keep]', 900);
  const kept1 = await keptLine();
  await press('.board-box[data-box-id="sl-two"]', 700);
  const word11 = await label();
  await press('[data-ppl-keep]', 900);
  const kept2 = await keptLine(), bx8 = await stored(), of8 = (id) => persons(bx8).find((b) => b.id === id)?.fields?.portrait;
  await press('[data-ppl-undo]', 700);
  const bx9 = await stored(), of9 = (id) => persons(bx9).find((b) => b.id === id)?.fields?.portrait;
  ok('K11 kept on her Card, the same person can be kept on another Person\'s Card too, and Undo takes back that one alone; Keep wears her colour, not the app\'s green',
    /Kept/.test(kept1 ?? '') && word11 === 'Keep' && /Kept/.test(kept2 ?? '') && !!of8(cardId)?.sil && JSON.stringify(of8('sl-two')) === JSON.stringify(of8(cardId)) && !of9('sl-two') && !!of9(cardId)?.sil && hue.word === hue.want && hue.line === hue.want, { kept1, word11, kept2, two: of8('sl-two'), after: of9('sl-two'), hue });
  // K10: newer press wins across two devices: a picture picked on the other device five minutes later
  const calls = await ev('JSON.stringify(window.__calls || [])').then((s) => JSON.parse(s));
  ok('K10 nothing was sent: no request of its own is made by Keep or its Undo, and nothing but the Board\'s own words is written', others(calls).length === 0, others(calls));
  ok('K0 every control pressed was reached by a real pointer', unreached.length === 0, unreached);
}

for (const [w, h] of [[1366, 768], [2560, 1250]]) {
  W = `${w} · `;
  try { await withHarness((app) => run(app, w, h)); } catch (e) { ok(`RUN ${w}: the scenario ran to its end`, false, String(e?.stack || e).slice(0, 600)); }
}
let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 ? `\nSILHOUETTES-KEEP-LIVE-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nSILHOUETTES-KEEP-LIVE-DEC24 VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 ? 0 : 1);
