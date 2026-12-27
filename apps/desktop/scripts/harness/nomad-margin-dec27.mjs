// THE LAST TWO ROOMS OF THE EVENING, AND WHAT STANDS IN HER PAGE'S MARGIN IN NOMAD (NOMAD, Dec 27; Fable, Dec 26, 11:18 pm: "open EVERY window"; Dec 27, 5:50 am: "The Continuity Check and Where Did I Say That next"). By night and by day at 2560 x 1250, the margin at 1366 x 768 too.
//   M1  the rules of scripts/nomad-rules.mjs in each: the Checks open, the Continuity Check before she presses, what she agrees to, its answer; Where Did I Say That, its list and one name
//   M2  "Check" is no slab and has the orange line; what is only said has no ground
//   M3  a Comment's number stands in the margin beside its line, past her words and inside the Page (with no paper to measure, the column was taken for the sheet and the number was never drawn: components/MarkNumbers.tsx sheetOf); the kind of a pair stands under it, on the same edge
//   M4  the pencil that says her changes are kept stands inside the Page's top left corner and touches no word of hers
//   M6  the count at her Page's foot is one line in one size
//   M5  pressed, the number opens the Comment's box, and the box stays on the Page
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { at } = await import('../frames/nomad-land-frames.mjs');
const { menuAt } = await import('../menu-at.mjs');
const { RULES } = await import('../nomad-rules.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null; if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 26, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const KIN = 'Her younger brother Jory was late, as usual.', NAME = 'Dob had brought them down from the Ford and wanted paying.', def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } }), card = (id, text, x, extra) => ({ id, kind: 'text', x, y: 0.05, w: 0.2, h: 0.1, z: 1, text, ...extra });
const PEOPLE = [def('person', 'Person', [{ id: 'born', name: 'Born', type: 'text' }]), card('jory', 'Jory Oake\nHer brother.', 0.05, { cardKind: 'person', fields: { born: 'Ledger 389' } }), card('maren', 'Maren Oake\nKeeps the harbor.', 0.3, { cardKind: 'person', fields: { born: 'Ledger 391' } })];
const ANSWER = { ok: true, raw: { pairs: [{ kind: 'Kin', lines: [KIN, 'Born: Ledger 389', 'Born: Ledger 391'] }, { kind: 'Name', lines: [NAME, 'Keeps the harbor.'] }], note: 'MORE' } };
const MARGIN = `(() => { const ed = document.querySelector('.forward-only-editor'), pg = ed.closest('.mode-page').getBoundingClientRect(), b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; }, words = document.createRange(); words.selectNodeContents(ed); const col = Math.round(ed.getBoundingClientRect().right - (parseFloat(getComputedStyle(ed).paddingRight) || 0)), line = [...words.getClientRects()].find((r) => r.width > 8), sign = document.querySelector('[data-track-on]')?.getBoundingClientRect();
  return { page: { left: Math.round(pg.left), right: Math.round(pg.right), top: Math.round(pg.top) }, col, line: { top: Math.round(line.top), bottom: Math.round(line.bottom), left: Math.round(line.left) }, number: b(document.querySelector('[data-mark-number]')), kinds: [...document.querySelectorAll('[data-cc-margin]')].map((e) => ({ word: e.textContent, ...b(e) })), sign: b(document.querySelector('[data-track-on]')), hit: !!sign && [...words.getClientRects()].some((w) => w.width > 0 && sign.left < w.right && sign.right > w.left && sign.top < w.bottom && sign.bottom > w.top), box: b(document.querySelector('.wz-markbox, [data-mark-box]')) }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const press = async (q, wait = 900) => { const p = await ev(`(() => { for (const e of document.querySelectorAll(${J(q)})) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 16, p[1] + 9); await sleep(60); await app.mouseMove(...p); await sleep(110); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
    // her own Page, two Cards, one Comment and her changes kept
    const seed = async () => { await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); null"); await app.goto('/');
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 40000 });
      await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), a = W.wrizoCreateProject('Chapter One'), b = W.wrizoCreateProject('Chapter Seven'), text = ${J(`${KIN}\n\n${NAME}`)}; W.wrizoSetProjectDrawer(a.id, d.id); W.wrizoSetProjectDrawer(b.id, d.id);
        W.wrizoCreateJournalPage({ id: 'mg-one', text: 'Jory Oake came home on the salt barge with one boot.', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoCreateJournalPage({ id: 'mg-seven', text, projectId: b.id, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:01.000Z' });
        W.wrizoCreateJournalPage({ id: 'mg-people', text: 'People', pageType: 'board', projectId: a.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z', boxes: ${J(PEOPLE)} });
        W.wrizoPatchEntry('mg-seven', { pageSettings: { marks: [{ id: 'cm1', q: 'younger', pre: 'Her ', post: ' brother Jory was late, ', c: 1, note: 'a note', at: '2026-12-23T10:00:00.000Z', h: 4 }], track: { at: '2026-12-23T10:00:00.000Z', words: text } } });
        localStorage.setItem('wrizo-mode-page-mg-seven', 'drafting'); W.wrizoFlushNow(); return null; })()`); };
    const checks = async () => { await menuAt(app, 'right', 'tutor'); if (await ev("!!document.querySelector('[data-fb-foot=checks] > button[aria-expanded=false]')")) await press('[data-fb-foot=checks] > button[aria-expanded=false]', 600); };
    for (const tone of ['dark', 'light']) {
      const tag = tone === 'dark' ? '[night]' : '[day]';
      const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `margin-${tone}-${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
      const held = async (name, did, there) => { let got; try { await app.mouseMove(1280, 4); await sleep(500); got = { did, seen: await ev(`[...document.querySelectorAll(${J(there)})].some((e) => e.getClientRects().length)`), ...(await ev(RULES('body'))) }; await shot(name.replace(/\W+/g, '-')); } catch (e) { got = { threw: String(e).slice(0, 220) }; } ok(`${tag} M1 ${name}`, got.did !== false && !!got.seen && Object.keys(got.bad ?? { x: 1 }).length === 0, got); };
      await app.emulateDpr(1, 2560, 1250); await seed(); await at(app, '#/page/mg-seven', tone); await sleep(900);
      await ev(`window.wrizoContinuityRoad = { calls: [], store: {}, ask(s) { this.calls.push(s); return Promise.resolve(${J(ANSWER)}); }, kept(p) { return this.store[p] || []; }, keep(p, k) { this.store[p] = k; } }; null`);
      const bare = await ev(MARGIN);
      ok(`${tag} M3 a Comment's number stands in the margin, beside its line and inside the Page`, !!bare.number && bare.number.left >= bare.col && bare.number.right <= bare.page.right && bare.number.top < bare.line.bottom && bare.number.bottom > bare.line.top, bare);
      ok(`${tag} M4 the pencil stands inside the Page's own corner and touches no word`, !!bare.sign && !bare.hit && bare.sign.left >= bare.page.left && bare.sign.left - bare.page.left <= 24 && bare.sign.right <= bare.line.left, bare); await shot('the-margin');
      await press('[data-mark-number]', 900); const box = await ev(MARGIN); await shot('the-comment'); ok(`${tag} M5 pressed, it opens its Comment, and the box stays on the Page`, !!box.box && box.box.right <= box.page.right && box.box.left >= box.page.left, box);
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500);
      await checks(); await held('the Checks, open', true, '[data-cc-door]');
      const door = await press('[data-cc-door]', 1100); await held('the Continuity Check, before she presses', door, '[data-cc-check]');
      const go = await ev(`(() => { const e = document.querySelector('[data-cc-check]'); if (!e) return null; const cs = getComputedStyle(e), m = (e.computedStyleMap ? cs.backgroundColor : cs.backgroundColor).match(/[\\d.]+/g).map(Number); return { solid: m[3] === undefined ? 1 : m[3], line: /inset/.test(cs.boxShadow), said: [...document.querySelectorAll('[data-cc-send]')].map((r) => getComputedStyle(r).backgroundColor) }; })()`);
      ok(`${tag} M2 "Check" is no slab and has the orange line; what goes is only said, without a ground`, !!go && go.solid < 0.05 && go.line && go.said.length >= 2 && go.said.every((c) => /, 0\)$/.test(c)), go);
      const asks = await press('[data-cc-check]', 900); await held('what she agrees to', asks, '[data-tutor-agree-yes]');
      const yes = await press('[data-tutor-agree-yes]', 1500); await held('its answer', yes, '[data-cc-pair]');
      const pairs = await ev(MARGIN);
      ok(`${tag} M3 the kind of a pair stands in the margin, under the number, on the same edge`, !!pairs.number && pairs.kinds.length === 2 && pairs.kinds.every((k) => k.left >= pairs.col && k.right <= pairs.page.right) && pairs.kinds[0].top >= pairs.number.bottom && pairs.kinds[0].top - pairs.number.bottom <= 10 && Math.abs(pairs.kinds[0].left - pairs.number.left) <= 2, pairs);
      await at(app, '#/page/mg-seven', tone); await checks(); const said = await press('[data-said-door]', 1100); await held('Where Did I Say That, the list', said, '[data-said="list"]');
      if (await ev("!!document.querySelector('[data-said-more][aria-expanded=false]')")) await press('[data-said-more]', 700);   // the Page says "Jory": the Card "Jory Oake" stands in the group below, shut
      const who = await press('[data-said="list"] [data-said-row="Jory Oake"]', 1100); await held('one name, and every line', who, '[data-said="card"]');
      await app.emulateDpr(1, 1366, 768); await at(app, '#/page/mg-seven', tone); await sleep(900); const low = await ev(MARGIN); await shot('a-laptop');
      const foot = await ev("[...document.querySelectorAll('.desk-frame-instrument *')].filter((e) => e.getClientRects().length && [...e.childNodes].some((n) => n.nodeType === 3 && /[a-z0-9]/i.test(n.data))).map((e) => [e.textContent.trim().slice(0, 20), Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10])");
      ok(`${tag} M6 on a laptop the words and the page beside them are of one size, 13 or more`, foot.length >= 2 && foot.every((f) => f[1] === foot[0][1] && f[1] >= 13), foot);
      ok(`${tag} M3 M4 on a laptop too: the number past her words, the pencil before them`, !!low.number && low.number.left >= low.col && low.number.right <= low.page.right && !!low.sign && !low.hit && low.sign.left >= low.page.left && low.sign.right <= low.line.left, low);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-MARGIN-DEC27 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
