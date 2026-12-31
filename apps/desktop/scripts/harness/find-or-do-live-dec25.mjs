import { pressFindRow } from '../find-door.mjs';
// FIND OR DO ON THE SCREEN (TRUST; build brief, piece J; Fable, Dec 25, 1:15 am). Ctrl + K and the top row's Search open one box in the middle; never in Free Write; the Page does not move under it and
// Escape puts her back with her caret; her person, her line and her Card are found and a press goes there; a tool opens its home and lights it once. Three looks.
// Run (from apps/desktop, after build:web): node scripts/harness/find-or-do-live-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'find-or-do');
fs.mkdirSync(FRAMES, { recursive: true });
const WIDTHS = [[1366, 768], [1920, 970], [2560, 1300]];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['machina', 'machina'], ['plateau', 'arbor'], ['flux', 'flux']];
const EXPECTED = THEMES.length * 17;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(400); };
    const CTRL = 2;
    const box = () => soft("!!document.querySelector('[data-find-or-do] [data-find-q]')", 3000);
    const gone = () => soft("!document.querySelector('[data-find-or-do]')", 3000);
    const type = async (word) => { await ev("(() => { const i = document.querySelector('[data-find-q]'); if (i) { i.focus(); i.select(); } return !!i; })()"); await app.cdp('Input.insertText', { text: word }); await sleep(600); };
    const rows = () => ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.textContent.replace(/\\s+/g, ' ').trim())");
    const page = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); const r = e && e.getBoundingClientRect(); return e ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(',') : null; })()");
    await app.emulateDpr(1, 1920, 970);

    for (const [theme, name] of THEMES) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => {
        const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
        window.wrizoCreateJournalPage({ id: 's1', text: 'The water had been in the kitchen. Maren Oake stood on the third stair.', createdAt: when(9), origin: 'loose', source: 'page', pageType: 'manuscript' });
        window.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: when(5), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 'p1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'Maren Oake\\nHarbormaster of Varn', cardKind: 'person' }] });
        localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      await app.reload();
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1200);
      // her caret in the middle of the line
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const t = w.nextNode(); const s = window.getSelection(); s.removeAllRanges(); const r = document.createRange(); r.setStart(t, 10); r.collapse(true); s.addRange(r); return true; })()");
      const caret = () => ev("(() => { const s = window.getSelection(); return document.activeElement?.classList.contains('forward-only-editor') ? s.anchorOffset : null; })()");
      const before = { page: await page(), caret: await caret() };

      await key('k', 'KeyK', 75, CTRL);
      const open = await box();
      const under = await page();
      await key('Escape', 'Escape', 27);
      const shut = await gone(); await sleep(300);
      const after = { page: await page(), caret: await caret() };
      ok(`[${name}] K1 Ctrl + K opens the box, the Page does not move, and Escape puts her back with her caret`, open && shut && under === before.page && after.page === before.page && after.caret === before.caret && before.caret === 10, { open, shut, before, under, after });

      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
      //> await ev("document.querySelector('.reorg-top [data-top-search]')?.click(); true");
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> await ev("document.querySelector('[data-rail-search]')?.click(); true");
      await pressFindRow(app);
      const door = await box();
      await type('mar');
      const found = await rows();
      ok(`[${name}] K2 the top row's Search opens it too, and "mar" finds her person, her line and then Margins`, door && /Maren Oake.*Harbormaster/.test(found[0] ?? '') && found.some((r) => /third stair|kitchen/.test(r)) && found.some((r) => /^Margins/.test(r)), found);

      await key('Enter', 'Enter', 13);
      const card = await soft("!!document.querySelector('.board-popup')", 6000);
      ok(`[${name}] K3 Enter on her person goes to her Card, open`, card && (await gone()), { card, hash: await ev('location.hash') });
      await key('Escape', 'Escape', 27); await sleep(500);

      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1200);
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('dark');
      const dark = await rows();
      ok(`[${name}] K4 an everyday word finds its tool: "dark" finds Themes`, dark.some((r) => /^Themes/.test(r)), dark);

      await type('chapter');
      await key('Enter', 'Enter', 13);
      const lit = await soft("!!document.querySelector('#wz-sliver-tab-parts.wz-lit-once')", 6000);
      const on = await ev("document.querySelector('#wz-sliver-tab-parts')?.getAttribute('aria-selected')");
      ok(`[${name}] K5 a tool opens its home and lights it: "chapter" opens Sections`, lit && on === 'true', { lit, on });
      await sleep(2200);
      const stale = await ev("document.querySelectorAll('.wz-lit-once').length");
      ok(`[${name}] K6 the light goes out`, stale === 0, stale);

      // A FIND GOES THERE AND IS LIT (Fable, Dec 25, 5:13 am: today it closed the box, nothing moved, and the keyboard was left nowhere)
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'long', text: Array.from({ length: 60 }, (_, i) => 'Line ' + i + ' of the long page.').join('\\n') + '\\nAt nineteen she kept the harbor book.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); window.wrizoCreateJournalPage({ id: 'bt', text: 'Salt notes', createdAt: new Date(Date.now() - 1000).toISOString(), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 't1', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The pans #salt' }] }); localStorage.setItem('wrizo-mode-page-long', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/long'; return true; })()`);
      await soft("document.querySelector('.forward-only-editor')?.textContent.includes('nineteen') && !document.querySelector('.wz-splash')", 20000); await sleep(1200);
      await ev("(() => { const e = document.querySelector('.forward-only-editor').closest('.mode-scroll'); if (e) e.scrollTop = 0; return true; })()");
      const glow = () => ev("[...(CSS.highlights ? CSS.highlights.keys() : [])].filter((k) => k.startsWith('wz-search')).length");
      const where = () => ev("({ top: Math.round(document.querySelector('.forward-only-editor')?.closest('.mode-scroll')?.scrollTop ?? -1), inPage: !!document.activeElement?.closest?.('.forward-only-editor') })");
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('nineteen');
      await key('Enter', 'Enter', 13); await sleep(900);
      const there = { ...(await where()), lit: await glow() };
      ok(`[${name}] K9 a find on the Page she is on goes there: the Page scrolls to it, the word is lit, and the keyboard is in her Page`, there.top > 0 && there.lit > 0 && there.inPage, there);
      await key('Escape', 'Escape', 27); await sleep(500);
      const out = await glow();
      ok(`[${name}] K10 the light goes at her next key`, out === 0, out);

      await key('k', 'KeyK', 75, CTRL); await box();
      await type('tags');
      const byWord = await rows();
      await type('salt');
      const byName = await rows();
      await ev("(() => { const r = document.querySelector('[data-find-row^=\"tag-\"]'); if (r) r.click(); return !!r; })()"); await sleep(900);
      const panel = await ev("({ tags: !!document.querySelector('[data-search-menu] [data-tag-row=\"salt\"]'), rows: [...document.querySelectorAll('[data-search-menu] [data-tag-row]')].map((e) => e.getAttribute('data-tag-row')) })");
      ok(`[${name}] K11 Tags has its own line, a tag's own name finds it, and it opens the panel's Tags on it`, byWord.some((r) => /^Tags/.test(r)) && byName.some((r) => /#salt/.test(r)) && panel.tags && panel.rows.length === 1, { byWord, byName, panel });
      await ev("document.querySelector('[data-search-back]')?.click(); location.hash = '#/page/s1'; true");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1000);

      // the Find and Search boxes inside the menus go (build brief, piece J): the Back menu, open, holds no search field
      await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(1200);
      const boxes = await ev("({ open: !!document.querySelector('.wz-tutor-panel[data-open=\"true\"]'), field: !!document.querySelector('.wz-tutor-panel [data-search-field]') })");
      ok(`[${name}] K8 the Back menu, open, holds no search field of its own`, boxes.open && !boxes.field, boxes);

      // THE WORDS THAT FOUND NOTHING (Fable, Dec 25, 7:49 am)
      await ev(`(() => { const now = new Date().toISOString(); const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
        const meta = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: now };
        window.wrizoCreateJournalPage({ id: 'wm', pageType: 'board', text: 'Map', boxes: [meta, { id: 'v', kind: 'text', x: 0.4, y: 0.2, w: 0.14, h: 0.08, z: 1, text: 'Varn' }], projectId: set.id, createdAt: now, origin: 'project', source: 'page' });
        window.wrizoCreateJournalPage({ id: 'wp', text: 'The road out of Varn.', pageType: 'manuscript', projectId: set.id, createdAt: now, origin: 'project', source: 'page' });
        localStorage.setItem('wrizo-mode-page-wp', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      await ev("location.hash = '#/page/wp'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", 20000); await sleep(1500);
      const press = (id) => ev(`(() => { const r = document.querySelector('[data-find-row^="${id}"]'); if (r) r.click(); return !!r; })()`);
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('font');
      const fonts = await rows();
      await press('typeface');
      const face = await soft("!!document.querySelector('.wz-type-face.wz-lit-once')", 6000);
      ok(`[${name}] K12 "font" finds Typeface and Size, and Typeface opens the Text menu and lights the face`, fonts.some((r) => /^Typeface/.test(r)) && fonts.some((r) => /^Size/.test(r)) && face, { fonts, face });
      await sleep(2000);
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('beside');
      const stand = await rows();
      await press('worldbeside');
      const world = await soft("!!document.querySelector('[data-world-beside].wz-lit-once')", 6000);
      ok(`[${name}] K13 in a Project with a World, "beside" finds Your World Beside, and lights it in Notes`, stand.some((r) => /^Your World Beside/.test(r)) && world, { stand, world });
      await sleep(2000);
      await ev("location.hash = '#/page/wm'; null");
      await soft("!!document.querySelector('[data-map-tool=land]')", 20000); await sleep(1200);
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('star chart');
      const stars = await rows();
      await key('Enter', 'Enter', 13);
      const tray = await soft("document.querySelector('[data-terrain-kind=stars]')?.getAttribute('aria-pressed') === 'true'", 9000);
      ok(`[${name}] K14 on a Map, "star chart" opens its Land on the Star Chart`, /^Star Chart/.test(stars[0] ?? '') && tray, { stars, tray });
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1200);
      const had = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').length");
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('novel');
      const novels = await rows();
      await press('preset-preset-novel');
      await soft("!!document.querySelector('.forward-only-editor') && !location.hash.includes('/page/s1')", 15000); await sleep(1500);
      await ev('window.wrizoFlushNow(); null');
      const made = await ev("({ hash: location.hash, n: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').length })");
      ok(`[${name}] K15 "novel" finds the preset and a press makes one, as New does`, novels.some((r) => /^Novel/.test(r)) && made.n > had && !made.hash.includes('/page/s1') && (await gone()), { novels, had, made });
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1000);

      // EVERY SWITCH AND ROW BY NAME (Fable, Dec 25, 9:09 am)
      await key('k', 'KeyK', 75, CTRL); await box();
      await type('names on icons');
      const icons = await rows();
      await key('Enter', 'Enter', 13);
      const lamp = await soft("!!document.querySelector('[data-rail-names-switch].wz-lit-once')", 6000);
      ok(`[${name}] K16 "names on icons" finds its switch, opens Settings and lights it`, icons.some((r) => /^Names on Icons/i.test(r)) && lamp, { icons, lamp });
      await sleep(2000);
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1000);
      const [rowWord, rowSel] = { machina: ['run strip', '[data-tc-row="runStrip"]'], arbor: ['leaves', '[data-tc-row="leaves"]'], flux: ['glitch', '[data-tc-row="glitch"]'] }[name];
      await key('k', 'KeyK', 75, CTRL); await box();
      await type(rowWord);
      const look = await rows();
      await key('Enter', 'Enter', 13);
      const rowLit = await soft(`!!document.querySelector('${rowSel}.wz-lit-once')`, 9000);
      ok(`[${name}] K17 "${rowWord}" finds that row of Themes, opens it and lights it`, look.length > 0 && rowLit, { look, rowLit });
      await sleep(2000);
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1000);

      // the frames she is shown (no verdict of their own): the box with tools, and with a preset, at three widths
      for (const [w, h] of WIDTHS) {
        await app.emulateDpr(1, w, h); await sleep(600);
        for (const [tag, word] of [['tools', 'name'], ['preset', 'novel']]) {
          await key('k', 'KeyK', 75, CTRL); await box(); await type(word);
          fs.writeFileSync(path.join(FRAMES, `${name}-${tag}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
          await key('Escape', 'Escape', 27); await gone(); await sleep(300);
        }
      }
      await app.emulateDpr(1, 1920, 970); await sleep(600);

      await ev("localStorage.setItem('wrizo-mode-page-s1', 'journal'); null");
      await app.reload();
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000); await sleep(1500);
      await key('k', 'KeyK', 75, CTRL);
      const inFree = await ev("!!document.querySelector('[data-find-or-do]')");
      ok(`[${name}] K7 never in Free Write`, !inFree, inFree);
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const pass = fails === 0 && count === EXPECTED;
console.log(pass ? `\nFIND-OR-DO-LIVE-DEC25 VERIFY: PASS (${count} checks)` : `\nFIND-OR-DO-LIVE-DEC25 VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(pass ? 0 : 1);
