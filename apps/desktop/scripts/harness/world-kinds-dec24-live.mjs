// RULES, CANON, FACTIONS, LIVE (PRESETS-B; Fable, Dec 24, next-wave brief 1). Machina, a Board seeded through the seams, real presses.
//   K1  Tools → From a Preset → the Story door: Rules, Canon, Factions stand after Places, each with its name, line and what it adds
//   K2  Factions: its kind with its seven lines in order, and one Card of it, opened with them empty (the Sign is the Card's face, as a House's Crest); the line after says so
//   K3  its Sign lists the Board's pictures; one set, it is the Card's face, square, as a House's Crest is
//   K4  pressed again, the Board is left as it was and says so
//   K5  Rules (five lines) and Canon (four): one Card each, opened
//   K6  a kind she made herself under the same name is kept as it is, and only the Card is added
//   K7  one Undo takes back what the press brought, the kind and its Card; pressed again they are back and stay (Fable, Dec 24, 6:14 am)
//   K8  once she has written in the Card, Undo leaves it and its kind
//   K9  People and Houses: one Undo takes both kinds back
// WR_DIST names another built app, for seeing it red on the one before.
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/world-kinds-dec24-live.mjs
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { openBoardPresets } = await import('./presets-b/board-door.mjs');
const fs = await import('node:fs'); const path = await import('node:path'); const FRAMES = process.env.WR_FRAMES;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 9;

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', canvasW: 1600, canvasH: 1000, updatedAt: AT };
const card = (id, text, x, extra = {}) => ({ id, kind: 'text', x, y: 0.05, w: 0.2, h: 0.14, z: 1, text, updatedAt: AT, ...extra });
// a picture for the Sign: kept on the device (the server refuses the upload), as board-faces-dec24 does it
const FAKE_SERVER = `(() => {
  const orig = window.fetch.bind(window);
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, init) => {
    const u = String(url);
    if (u.includes('/auth/me')) return json({ id: 'test-user', email: 'writer@example.invalid', name: 'Test' });
    if (u.includes('/api/sync')) return json({ serverTime: new Date().toISOString(), pull: {} });
    if (u.includes('/api/file/')) throw new TypeError('Failed to fetch');
    if (/\\/api\\/(prefs|rail|page-defaults|proofing|theme-unlock)/.test(u)) return json({}, 404);
    return orig(url, init);
  };
})();`;
const DRAW = `window.__sign = () => new Promise((res) => { const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#c5cbd3'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#3c434c'; g.beginPath(); g.arc(100, 100, 60, 0, 7); g.fill(); c.toBlob(res, 'image/png'); });`;
const boxesWith = (file) => [card('a', 'The Salt Guild', 0.04), card('pic', 'A sign', 0.3, { file }), META];
const BOXES_PLAIN = [card('a', 'The Salt Guild', 0.04), META];
const HERS = [card('a', 'Tides', 0.04), { id: 'k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'mine', name: 'Rule', fields: [{ id: 'f1', name: 'Mine', type: 'text' }] } }, META];
// SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
//> const PANEL = '.deck-wizard-dialog';
const PANEL = '[data-new-window][data-view="board"]';
const PRESET = (id) => `${PANEL} [data-kinds-preset="${id}"]`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 500) => {
    const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`);
    if (!at) return false;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
    return true;
  };

  const boot = async (boxes, size = [1366, 768]) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFiles === 'object' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
    await sleep(900);
    if (typeof boxes === 'function') { await ev(DRAW + 'null'); boxes = boxes(await ev("(async () => { const a = await wrizoFiles.addFile(await __sign(), 'sign.png'); return a.ref || a.why; })()")); }
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'wk-board', text: 'The world of Corrow', createdAt: AT, source: 'page', origin: 'loose', pageType: 'board', boxes })}); window.wrizoFlushNow(); null`);
    await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=1#/page/wk-board'); null");
    await app.reload();
    await soft("!!document.querySelector('.board-canvas [data-box-id=\"a\"]') && !!document.querySelector('.wz-sliver-grip')", 20000);
    await soft("!document.querySelector('.wz-splash')", 15000);
    await sleep(800);
  };
  const openPresets = async () => {
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges (piece H) has its Presets on the preset square; it has no Tools to open first). As it stood:
    //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 700);
    //> const found = await ev("(() => { document.querySelectorAll('[data-pp-door]').forEach((e) => e.removeAttribute('data-pp-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || x.getAttribute('aria-label') || '')); if (b) b.setAttribute('data-pp-door', ''); return !!b; })()");
    //> if (found) await press('[data-pp-door]', 900);
    await openBoardPresets(app, press);
    await soft(`!!document.querySelector('${PANEL}')`, 8000);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> if ((await ev(`document.querySelector('${PANEL} [data-door="story"]')?.getAttribute('aria-expanded')`)) !== 'true') await press(`${PANEL} [data-door="story"]`, 700);
  };
  const toast = () => ev("(() => { const e = document.querySelector('.action-toast[data-shown=\"true\"]'); return e ? e.textContent.trim() : null; })()");
  const take = async (id) => { await openPresets(); await press(PRESET(id), 900); return toast(); };
  const saved = async () => { await sleep(2600); return ev("(() => { window.wrizoFlushNow(); return window.wrizoStoredBoxes('wk-board'); })()"); };
  const defs = (boxes) => boxes.filter((b) => b.cardKindDef).map((b) => `${b.cardKindDef.id}:${b.cardKindDef.name}:${b.cardKindDef.fields.map((f) => f.name).join('|')}`);
  const cardsOf = (boxes, kind) => boxes.filter((b) => b.kind === 'text' && b.cardKind === kind && !b.deletedAt);   // a Card taken back stays marked in storage
  // the opened Card: its kind's name and its lines' names, and whether any line holds something
  const opened = () => ev(`(() => { const p = document.querySelector('.board-popup'); if (!p) return null; const rows = [...p.querySelectorAll('[data-card-field]')];
    return { kind: p.querySelector('[data-card-kind]')?.selectedOptions[0]?.textContent ?? null, rows: rows.map((r) => (r.querySelector('dt')?.textContent || r.querySelector('dt input')?.value || '').trim()),
      filled: rows.filter((r) => [...r.querySelectorAll('input, textarea')].some((i) => i.closest('dd') && i.value)).length }; })()`);
  const closeCard = async () => { await press('.board-popup-done', 900); };
  const FACTION = ['Leader', 'Answers To', 'Seat', 'Sign', 'Ally', 'Rival', 'History'];

  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVER });
  await boot(boxesWith);
  await openPresets();
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). The script's second line as it stood, without its closing mark:
  //> return all.map((c) => ({ id: c.dataset.kindsPreset, name: t(c, '.wz-bp-name'), line: t(c, '.wz-bp-line'), makes: t(c, '.wz-bp-makes') })); })());
  // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
  //> return all.map((c) => ({ id: c.dataset.kindsPreset, name: c.textContent.trim(), line: '', makes: c.title })); })()`);
  const offered = await ev(`(() => { const all = [...document.querySelectorAll('${PANEL} [data-kinds-preset]')]; const t = (c, s) => (c.querySelector(s)?.textContent || '').trim();
    return all.map((c) => ({ id: c.dataset.kindsPreset, name: c.querySelector('b')?.textContent.trim(), line: '', makes: c.title })); })()`);
  await shot('world-kinds-door-1366');
  // SUPERSEDED (TRUST, Dec 24: Words stands after them). The old line, verbatim:
  // const three = offered.slice(-3);
  const three = offered.slice(2, 5);
// SUPERSEDED (TRUST, Dec 24: Words stands after Factions; Fable, 10:18 am). The old line, verbatim:
//   ok('K1: Rules, Canon, Factions stand after Places, each with its name, line and what it adds', J(offered.map((o) => o.id)) === J(['people-and-houses', 'places', 'rules', 'canon', 'factions'])
//     && J(three.map((o) => o.name)) === J(['Rules', 'Canon', 'Factions']) && three.every((o) => o.line && o.makes === 'Adds a kind and one Card'), offered);
  // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
  //> ok('K1 [successor: and Words] Rules, Canon, Factions and Words stand after Places, each with its name, line and what it adds', J(offered.map((o) => o.id)) === J(['people-and-houses', 'places', 'rules', 'canon', 'factions', 'words'])
  // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
  //> ok('K1 [successor: and Words] Rules, Canon, Factions and Words stand after Places, each with its name, line and what it adds', J(offered.map((o) => o.id)) === J(['canon', 'factions', 'people-and-houses', 'places', 'rules', 'words'])
  ok('K1 [successor: and Words] Factions stands with the people; Rules, Canon and Words after Places, each with its name, line and what it adds', J(offered.map((o) => o.id)) === J(['people-and-houses', 'factions', 'places', 'rules', 'canon', 'words'])
    // SUPERSEDED (PRESETS-B, Dec 25: a Board's Presets is New's own Every Preset now (Fable, 7:49 am): no doors, rows by name inside each family, each row its name, what it makes in its tip). As it stood:
    //> && J(three.map((o) => o.name)) === J(['Rules', 'Canon', 'Factions']) && three.every((o) => o.line && o.makes === 'Adds a kind and one Card'), offered);
    // SUCCESSOR (FIX, Jan 1: L137's preset tiles hold the name in its own line over what it is for). The old line:
    //> && [['rules', 'Rules'], ['canon', 'Canon'], ['factions', 'Factions']].every(([id, name]) => offered.some((o) => o.id === id && o.name === name && o.makes === 'Adds a kind and one Card')), offered);
    && [['rules', 'Rules'], ['canon', 'Canon'], ['factions', 'Factions']].every(([id, name]) => offered.some((o) => o.id === id && o.name === name && o.makes === 'Adds a kind and one Note')), offered);

  await press(PRESET('factions'), 900);
  const said = await toast();
  const open1 = await opened();
  await shot('world-kinds-faction-1366');
  const made = await saved();
  const signFace = await ev("document.querySelector('.board-popup [data-card-face]')?.dataset.faceKind ?? null");
  // SUCCESSOR (FIX, Jan 1: L137's note window has no Kind row, and says "A note for a faction"). The old second line of K2:
  //> && cardsOf(made, 'faction').length === 1 && cardsOf(made, 'faction')[0].text === '' && !!open1 && open1.kind === 'Faction' && J(open1.rows) === J(FACTION.filter((n) => n !== 'Sign')) && open1.filled === 0 && said === 'A Faction Note is on this Board.', { said, open1, defs: defs(made) });
  ok('K2: Factions: the kind with its seven lines, one Card of it, opened with its lines empty (the Sign is its face), and the line says so', signFace === 'house' && J(defs(made)) === J([`faction:Faction:${FACTION.join('|')}`])
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> && cardsOf(made, 'faction').length === 1 && cardsOf(made, 'faction')[0].text === '' && !!open1 && open1.kind === 'Faction' && J(open1.rows) === J(FACTION.filter((n) => n !== 'Sign')) && open1.filled === 0 && said === 'A Faction Card is on this Board.', { said, open1, defs: defs(made) });
    && cardsOf(made, 'faction').length === 1 && cardsOf(made, 'faction')[0].text === '' && !!open1 && open1.kind === null && J(open1.rows) === J(FACTION.filter((n) => n !== 'Sign')) && open1.filled === 0 && said === 'A note for a faction is on this Board.', { said, open1, defs: defs(made) });

  await press('.board-popup .wz-cf-face-open', 600);
  const listed = await ev("[...document.querySelectorAll('.board-popup [data-picture]')].map((b) => b.dataset.picture)");
  await press('.board-popup [data-picture="pic"]', 900);
  const face = await ev("(() => { const f = document.querySelector('.board-popup [data-card-face]'); if (!f) return null; const b = f.querySelector('.wz-cf-face-open').getBoundingClientRect(); return { kind: f.dataset.faceKind, img: !!f.querySelector('img'), w: Math.round(b.width), h: Math.round(b.height) }; })()");
  await shot('world-kinds-sign-1366');
  const signed = cardsOf(await saved(), 'faction')[0];
  // SUCCESSOR (FIX, Jan 1: L137's note window draws every face in one shape, 112 by 134). The old line:
  //> ok('K3: Sign lists the Board’s pictures; one set, it is the Card’s face, square, as a House’s Crest is', J(listed) === J(['pic']) && face?.kind === 'house' && face.img && Math.abs(face.w - face.h) <= 1 && J(signed.fields?.sign) === J({ e: 'wk-board', b: 'pic' }), { listed, face, sign: signed.fields?.sign });
  // SUCCESSOR (FIX, Jan 1: Fable's l137-4 draws a Sign and a Crest square, 112 by 112). The old line:
  //> ok('K3: Sign lists the Board’s pictures; one set, it is the Card’s face, in the one face shape the window draws, as a House’s Crest is', J(listed) === J(['pic']) && face?.kind === 'house' && face.img && face.w === 112 && face.h === 134 && J(signed.fields?.sign) === J({ e: 'wk-board', b: 'pic' }), { listed, face, sign: signed.fields?.sign });
  ok('K3: Sign lists the Board’s pictures; one set, it is the Card’s face, in the one face shape the window draws, as a House’s Crest is', J(listed) === J(['pic']) && face?.kind === 'house' && face.img && face.w === 112 && face.h === 112 && J(signed.fields?.sign) === J({ e: 'wk-board', b: 'pic' }), { listed, face, sign: signed.fields?.sign });
  await closeCard();

  const before = await saved();
  const again = await take('factions');
  const after = await saved();
  const reopened = await ev("!!document.querySelector('.board-popup')");
  ok('K4: pressed again, the Board is left as it was and says so', again === 'This Board already has Faction.' && J(after) === J(before) && !reopened, { again, same: J(after) === J(before), reopened });

  await take('rules');
  const rules = await opened();
  await closeCard();
  const withRules = await saved();
  await take('canon');
  const canon = await opened();
  await closeCard();
  const withCanon = await saved();
  ok('K5: Rules and Canon arrive with their lines and one Card each, opened',
    J(rules?.rows) === J(['What It Does', 'What It Costs', 'What It Can’t Do', 'Who Knows', 'History']) && J(canon?.rows) === J(['Says', 'From', 'Where', 'My Story'])
    && cardsOf(withRules, 'rule').length === 1 && cardsOf(withCanon, 'canon').length === 1 && cardsOf(withCanon, 'rule').length === 1,
    { rules: rules?.rows, canon: canon?.rows, kinds: defs(withCanon).map((d) => d.split(':')[0]) });

  const undo = async () => { await app.keyCombo('z'); await sleep(900); return saved(); };
  const has = (boxes, kind) => defs(boxes).some((d) => d.startsWith(`${kind}:`));
  const undone = await undo();
  await take('canon');
  await closeCard();
  const back = await saved();
  await app.reload(); await soft("!!document.querySelector('.board-canvas [data-box-id=\"a\"]')", 20000); await sleep(1200);
  const stood = await saved();
  ok('K7: one Undo takes back the kind and its Card; pressed again they are back and stay through a reload', !has(undone, 'canon') && cardsOf(undone, 'canon').length === 0 && has(undone, 'rule') && cardsOf(undone, 'rule').length === 1
    && has(back, 'canon') && cardsOf(back, 'canon').length === 1 && has(stood, 'canon') && cardsOf(stood, 'canon').length === 1, { undone: defs(undone).map((d) => d.split(':')[0]), back: cardsOf(back, 'canon').length, stood: cardsOf(stood, 'canon').length });

  await boot(BOXES_PLAIN);
  await take('canon');
  await press('.board-popup [data-card-field] input', 300);
  await app.cdp('Input.insertText', { text: 'The sea keeps what it takes.' });
  await sleep(400);
  await closeCard();
  const wrote = await undo();
  ok('K8: once she has written in the Card, Undo leaves it and its kind', has(wrote, 'canon') && cardsOf(wrote, 'canon').length === 1 && J(cardsOf(wrote, 'canon')[0].fields ?? {}).includes('The sea keeps'), { kinds: defs(wrote).map((d) => d.split(':')[0]), fields: cardsOf(wrote, 'canon')[0]?.fields });

  await boot(BOXES_PLAIN);
  await take('people-and-houses');
  const people = await saved();
  const unpeople = await undo();
  ok('K9: People and Houses: one Undo takes both kinds back', has(people, 'person') && has(people, 'house') && !has(unpeople, 'person') && !has(unpeople, 'house') && J(unpeople.filter((b) => b.kind === 'text').map((b) => b.id)) === J(people.filter((b) => b.kind === 'text').map((b) => b.id)),
    { before: defs(people).map((d) => d.split(':')[0]), after: defs(unpeople).map((d) => d.split(':')[0]) });

  await boot(HERS);
  await take('rules');
  const hers = await opened();
  await closeCard();
  const kept = await saved();
  ok('K6: a kind she made under the same name is kept as it is, and only the Card is added', J(defs(kept)) === J(['mine:Rule:Mine']) && cardsOf(kept, 'mine').length === 1 && !!hers && J(hers.rows) === J(['Mine']), { defs: defs(kept), hers });
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);

const passed = checks.filter((c) => c.pass).length;
const clean = passed === checks.length && checks.length === WANT;
console.log(clean ? `\nWORLD-KINDS VERIFY: PASS (${checks.length} checks)` : `\nWORLD-KINDS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
process.exit(clean ? 0 : 1);
