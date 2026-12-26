// ICONS BEFORE WORDS IN THREE MENUS (Fable, Dec 4 and Dec 5, 12:53 am; Nick's rule). Read live in the redesign, real pointer, 1366 x 768, in each theme (Arbor in its day room):
//   R1  a Board's rail row menu draws its colours as ONE line of seven swatches ("no colour" and the six), each named; no "Colour: ..." line is left
//   R2  a swatch's name stands in a pop-up OVER the menu on hover; pressing it stores that slot and nothing is lost
//   R3  the swatch she wears is the one marked; pressing "no colour" removes it
//   B1  over selected words in Draft the menu is one line, B I U, each named with its keys
//   B2  pressing B with the pointer wraps those words, as the bar's B does
//   S1  a Section's menu leads with Move up, Move down, Nest, Unnest as one line of icons, each named; Merge stays a word under them
//   S2  "Colour..." is the last of the swatches' line, drawn, and still named
//   S3  pressing the Move down icon moves the Section
//   M1  (Fable, Dec 5, 5:36) Nest and Unnest are not bare arrows: they are the indent and outdent marks (lines with a small arrow); Move up and Move down stay arrows
//   H1  every swatch in the rail's menu and the Section's menu wears a hairline in the menu's text colour
//   Q1  a Sources row's menu draws the same line of seven swatches, no "Colour: ..." line, and pressing one stores that colour
//   F1  the Structure fold's moves are the same named marks on one line; pressing Move up there moves the Section back
//   K1  (Fable, Dec 5, 1:27 pm) a Sources row's "Colour" button is a small swatch wearing the Source's colour, with no word on it; it names itself "Colour" in the pop-up
//   K2  it opens the same one line of seven named swatches; pressing one stores it, and the button wears it
//   K3  every one of the seven is wholly reached by a real pointer (Flux's Back menu cut the first two off: found in K2's own frames)
//   K4  and so is the list "-> Section" opens on the same row
//   W1  (Fable, Dec 5, 1:27 pm) in Flux a swatch says its colour without the pop-up: its stripe is half of it or more (it was a thin edge, and the last three could not be told apart)
//   A1  (Fable, Dec 5, 1:27 pm) a menu's swatch is a menuitemradio: it says aria-checked alone, no aria-pressed, and the one worn still wears its ring
// Run (from apps/desktop): node scripts/harness/menu-icon-rows-dec5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'menu-icon-rows');
fs.mkdirSync(FRAMES, { recursive: true });
const ALL = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";

for (const theme of ['plateau', 'flux', 'machina']) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${theme}-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
    const at = (sel) => ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b || b.disabled) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    const press = async (sel, wait = 800) => {
      const p = await at(sel);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
      return true;
    };
    const rest = async (sel) => { const p = await at(sel); if (p) { await app.mouseMove(p.x, p.y); await sleep(500); } return !!p; };
    const tab = async (sel, wait) => ((await ev(`document.querySelector(${J(sel)})?.getAttribute('aria-selected') === 'true' && !!document.querySelector(${J(sel)}).closest('[data-open="true"]')`)) ? true : press(sel, wait));
    const tip = () => ev(`(() => { const t = document.querySelector('.wz-ink-pop'); if (!t) return null; const m = document.querySelector('.wz-ctx'); return { text: t.textContent, over: !m || Number(getComputedStyle(t).zIndex) > Number(getComputedStyle(m).zIndex) }; })()`);
    const line = (sel) => ev(`(() => { const bs = [...document.querySelectorAll(${J(sel)})]; return bs.map((b) => { const r = b.getBoundingClientRect(); return { name: b.getAttribute('aria-label'), words: (b.textContent || '').trim(), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), checked: b.getAttribute('aria-checked') }; }); })()`);
    const oneLine = (l) => l.length > 0 && l.every((b) => b.top === l[0].top && b.w >= 14 && b.h >= 14 && !!b.name);
    const reach = (sel) => ev(`(() => [...document.querySelectorAll(${J(sel)})].map((b) => { const r = b.getBoundingClientRect(), y = r.top + r.height / 2; return { name: b.getAttribute('aria-label') || b.textContent.trim(), left: Math.round(r.left), right: Math.round(r.right), reached: [r.left + 2, r.right - 2].every((x) => { const h = document.elementFromPoint(x, y); return !!h && (h === b || b.contains(h)); }) }; }))()`);
    const room = async () => { if (theme === 'plateau') { await ev("document.documentElement.setAttribute('data-room','light'); null"); await sleep(400); } };
    const go = async (hash, ready) => {
      await ev("location.hash = '#/'"); await sleep(300);
      await ev(`location.hash = '${hash}'`);
      await app.waitFor(`!!document.querySelector(${J(ready)}) && !document.querySelector('.wz-splash')`, { label: ready, timeout: 20000 }).catch(() => {});
      await room(); await sleep(1200);
    };

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const d = window.wrizoCreateDrawer('Fiction'); const p = window.wrizoCreateProject('Novel'); window.wrizoSetProjectDrawer(p.id, d.id);
      ['one', 'two', 'three'].forEach((w, i) => window.wrizoCreateJournalPage({ id: 'mi-' + (i + 1), text: i === 0 ? 'Alpha beta gamma delta epsilon.' : 'Chapter ' + w, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
      window.wrizoCreateJournalPage({ id: 'mi-b', text: 'Beats', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 3, pageType: 'board', boxes: [] });
      window.wrizoAddPageLink('mi-1', { bEntryId: 'mi-2' });
      window.wrizoFlushNow(); return null; })()`);
    await ev("localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); null");
    await ev("localStorage.setItem('wrizo-mode-page-mi-1', 'drafting'); null");
    await go('#/page/mi-1', '.forward-only-editor');
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`T [${theme}] the page wears the theme${theme === 'plateau' ? ' and the day room' : ''}`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day'), worn);

    // ---- the rail row's colours
    const ROW = '.wz-reorg-list-row[data-entry-id="mi-b"]';
    if (!(await ev(`!!document.querySelector(${J(ROW)})`))) await press('[data-reorg-rail] [data-reorg-where]');
    const color = () => ev(`(() => { window.wrizoFlushNow(); const e = ${ALL}.find((x) => x.id === 'mi-b'); return { color: e?.pageSettings?.color ?? null, text: e?.text }; })()`);
    const opened = await press(`${ROW} [data-row-more="mi-b"]`);
    const sw = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
    const words = await ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> ok(`R1 [${theme}] one line of seven named swatches, and no "Colour: ..." line`, opened && sw.length === 7 && oneLine(sw) && new Set(sw.map((b) => b.name)).size === 7 && !words.some((w) => /^Colour:/.test(w)), { opened, sw, words });
    ok(`R1 [${theme}] one line of seven named swatches, and no "Colour: ..." line`, opened && sw.length === 7 && oneLine(sw) && new Set(sw.map((b) => b.name)).size === 7 && !words.some((w) => /^Color:/.test(w)), { opened, sw, words });
    const hair = (sel, ink) => ev(`(() => { const t = document.querySelector(${J(ink)}); const bs = [...document.querySelectorAll(${J(sel)})]; if (!t || !bs.length) return null; const want = getComputedStyle(t).color; const got = bs.map((b) => getComputedStyle(b).boxShadow); return { want, n: bs.length, all: got.every((g) => g.includes(want) && g.includes('0px 0px 0px 1px')), got: got[1] }; })()`);
    const h1 = await hair('.wz-ctx .reorg-part-swatch', '.wz-ctx .wz-ctx-item');
    await rest('.wz-ctx [data-ctx-pick="c"]');
    const t1 = await tip();
    await shot('rail-row-menu');
    const picked = await press('.wz-ctx [data-ctx-pick="c"]');
    const s1 = await color();
    ok(`R2 [${theme}] the swatch names itself over the menu, and pressing it stores its slot`, !!t1 && t1.over && t1.text === sw[3]?.name && picked && s1.color === 'c' && s1.text === 'Beats', { t1, picked, s1 });
    await press(`${ROW} [data-row-more="mi-b"]`);
    const sw2 = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
    const ring = await ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-picks .wz-ctx-pick')].map((b) => { const s = getComputedStyle(b); return { id: b.getAttribute('data-ctx-pick'), checked: b.getAttribute('aria-checked'), pressed: b.hasAttribute('aria-pressed'), ringed: s.outlineStyle !== 'none' && s.outlineWidth === '2px' }; })");
    ok(`A1 [${theme}] a swatch says aria-checked alone, and the one worn wears its ring`, ring.length === 7 && ring.every((b) => !b.pressed && b.checked !== null && b.ringed === (b.id === 'c')), ring);
    if (theme === 'flux') {
      const STRIPES = "[...document.querySelectorAll('.wz-ctx .wz-ctx-pick[data-colour]')].map((b) => { const s = getComputedStyle(b); return { stripe: parseFloat(s.borderLeftWidth), w: b.getBoundingClientRect().width, colour: s.borderLeftColor }; })";
      const says = (l) => l.length === 6 && l.every((b) => b.stripe >= b.w / 2 - 0.5) && new Set(l.map((b) => b.colour)).size === 6;
      const stripes = await ev(STRIPES);
      await shot('swatches');
      ok(`W1 [${theme}] each colour swatch's stripe is half of it or more, six colours apart`, says(stripes), stripes);
      await ev("document.querySelectorAll('.wz-ctx .wz-ctx-pick[data-colour]').forEach((b) => b.style.setProperty('border-left-width', '3px', 'important')); null");
      const thin = await ev(STRIPES);
      await ev("document.querySelectorAll('.wz-ctx .wz-ctx-pick[data-colour]').forEach((b) => b.style.removeProperty('border-left-width')); null");
      ok(`W1 (mutant) [${theme}] the thin edge put back is caught`, thin.length === 6 && !says(thin), thin);
    }
    const off = await press('.wz-ctx [data-ctx-pick="none"]');
    const s2 = await color();
    ok(`R3 [${theme}] the worn swatch is the one marked, and "no colour" removes it`, sw2.map((b) => b.checked).join() === 'false,false,false,true,false,false,false' && off && s2.color === null, { sw2, off, s2 });

    // ---- B I U over selected words
    await go('#/page/mi-1', '.forward-only-editor');
    const menu = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const n = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 10); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      const b = r.getClientRects()[0]; return !ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, button: 2 })); })()`);
    await sleep(500);
    // PARKED (TRUST, Dec 25; piece G: Cut, Copy and Paste stand in the same bar before B, I, U), the old line verbatim:
    //>const biu = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
    const biu = await line('.wz-ctx .wz-ctx-picks [data-ctx-pick="bold"], .wz-ctx .wz-ctx-picks [data-ctx-pick="italic"], .wz-ctx .wz-ctx-picks [data-ctx-pick="underline"]');
    ok(`B1 [${theme}] the menu over selected words is one line, B I U, each named with its keys`, menu && oneLine(biu) && biu.map((b) => b.words).join('') === 'BIU' && /Ctrl\+B/.test(biu[0].name) && /Ctrl\+I/.test(biu[1].name) && /Ctrl\+U/.test(biu[2].name), { menu, biu });
    await rest('.wz-ctx [data-ctx-pick="italic"]');
    await shot('page-menu');
    const bold = await press('.wz-ctx [data-ctx-pick="bold"]', 1500);
    const STORED = `(() => { window.wrizoFlushNow(); return ${ALL}.find((x) => x.id === 'mi-1')?.text; })()`;
    await app.waitFor(`String(${STORED}).includes('**')`, { label: 'Bold stored', timeout: 8000 }).catch(() => {});   // the editor saves a beat after the edit
    const text = await ev(STORED);
    ok(`B2 [${theme}] pressing B with the pointer wraps those words`, bold && /\*\*Alpha beta\*\*/.test(text || ''), { bold, text });

    // ---- a Section's menu
    await go('#/page/mi-1', '.forward-only-editor');
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
    // PARKED (TRUST, Dec 25; piece A: a press on the open menu's own tab shuts it), the old line verbatim:
    //>await press('#wz-sliver-tab-parts');
    await tab('#wz-sliver-tab-parts');
    const ids = await ev("[...document.querySelectorAll('.wz-sliver [data-part-li]')].map((l) => l.getAttribute('data-part-li'))");
    const first = ids[0];
    const more = await press(`.wz-sliver [data-part-more="${first}"]`);
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>const acts = await line(`[data-part-menu="${first}"] .reorg-part-move`);
    const acts = await ev(`[...document.querySelectorAll('[data-part-menu="${first}"] .wz-ctx-item')].filter((b) => /^(up|down|in|out)$/.test(b.getAttribute('data-part-act') || '')).map((b) => ({ act: b.getAttribute('data-part-act'), words: b.textContent.trim(), drawn: b.querySelector('svg')?.innerHTML ?? '' }))`);
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>const merge = await ev(`(() => { const m = document.querySelector('[data-part-menu="${first}"] [data-part-act="join"]'); const a = document.querySelector('[data-part-menu="${first}"] .reorg-part-move'); return m && a ? { words: m.textContent.trim(), under: m.getBoundingClientRect().top >= a.getBoundingClientRect().bottom - 1 } : null; })()`);
    const merge = await ev(`(() => { const m = document.querySelector('[data-part-menu="${first}"] [data-part-act="join"]'); return m ? { words: m.textContent.trim(), sign: !!m.querySelector('svg') } : null; })()`);
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>ok(`S1 [${theme}] the moves are one line of named icons, and Merge stays a word under them`, more && acts.length >= 2 && oneLine(acts) && acts.every((b) => b.words === '') && !!merge && !!merge.words && merge.under, { ids, more, acts, merge });
    ok(`S1 [${theme}] each move is a line with its sign and its word, and Merge among them`, more && acts.length >= 2 && acts.every((b) => !!b.words && !!b.drawn) && !!merge && !!merge.words && merge.sign, { ids, more, acts, merge });
    const col = await ev(`(() => { const o = document.querySelector('[data-part-menu="${first}"] [data-part-act="colour"]'); const s = document.querySelector('[data-part-menu="${first}"] [data-part-colour="f"]'); if (!o || !s) return null; const a = o.getBoundingClientRect(), b = s.getBoundingClientRect(); return { name: o.getAttribute('aria-label'), words: o.textContent.trim(), beside: Math.abs(a.top - b.top) < 8 && a.left > b.left }; })()`);
    ok(`S2 [${theme}] "Colour..." is the last on the swatches' line, drawn, and named`, !!col && !!col.name && col.words === '+' && col.beside, col);
    const marks = await ev(`[...document.querySelectorAll('[data-part-menu="${first}"] .reorg-part-move svg')].map((v) => ({ way: v.getAttribute('data-move-mark'), strokes: (v.querySelector('path')?.getAttribute('d').match(/M/g) || []).length, line: getComputedStyle(v).strokeWidth }))`);
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>ok(`M1 [${theme}] up and down are arrows; in and out are the indent and outdent marks`, marks.map((m) => m.way).join() === 'up,down,in,out' && marks[0].strokes === 2 && marks[1].strokes === 2 && marks[2].strokes > 4 && marks[3].strokes > 4, marks);
    ok(`M1 [${theme}] up, down, in and out wear four drawings of their own`, acts.map((a) => a.act).join() === 'up,down,in,out' && new Set(acts.map((a) => a.drawn)).size === 4, acts);
    const h2 = await ev(`(() => [...document.querySelectorAll('[data-part-menu="${first}"] .reorg-part-swatch')].map((b) => getComputedStyle(b).boxShadow))()`);
    ok(`H1 [${theme}] every swatch wears a hairline in the menu's text colour, in the rail's menu and the Section's`, !!h1 && h1.n === 7 && h1.all && h2.length === 7 && h2.every((g) => g.includes(h1.want) && g.includes('0px 0px 0px 1px')), { h1, h2: h2.slice(0, 2) });
    await rest(`[data-part-menu="${first}"] [data-part-act="down"]`);
    const t3 = await tip();
    await shot('section-menu');
    const down = await press(`[data-part-menu="${first}"] [data-part-act="down"]`, 1200);
    const after = await ev("[...document.querySelectorAll('.wz-sliver [data-part-li]')].map((l) => l.getAttribute('data-part-li'))");
    // PARKED (TRUST, Dec 25; Fable, 8:17 am: a Section's row opens the one right-click, each line a sign and a word), the old line verbatim:
    //>ok(`S3 [${theme}] the icon names itself on hover, and pressing Move down moves the Section`, !!t3 && !!t3.text && down && ids.length > 1 && after.indexOf(first) === 1, { t3, down, ids, after });
    ok(`S3 [${theme}] pressing Move down moves the Section`, down && ids.length > 1 && after.indexOf(first) === 1, { down, ids, after });

    // ---- the Structure fold
    const ORDER = "[...document.querySelectorAll('.wz-sliver [data-part-li]')].map((l) => l.getAttribute('data-part-li'))";
    await go('#/page/mi-1', '.forward-only-editor');
    if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
    // PARKED (TRUST, Dec 25; piece A: a press on the open menu's own tab shuts it), the old line verbatim:
    //>await press('#wz-sliver-tab-parts');
    await tab('#wz-sliver-tab-parts');
    if (!(await ev("document.querySelector('.wz-sliver [data-parts-structure-toggle]')?.getAttribute('aria-expanded') === 'true'"))) await press('.wz-sliver [data-parts-structure-toggle]');
    const fold = await line('.wz-sliver [data-parts-structure] .reorg-part-move');
    const was = await ev(ORDER);
    await rest('.wz-sliver [data-parts-structure] [data-structure-act="up"]');
    const t4 = await tip();
    await shot('structure-fold');
    const up = await press('.wz-sliver [data-parts-structure] [data-structure-act="up"]', 1200);
    const now = await ev(ORDER);
    ok(`F1 [${theme}] the fold's moves are named marks on one line, and Move up moves the Section back`, fold.length === 4 && oneLine(fold) && fold.every((b) => b.words === '') && !!t4 && !!t4.text && up && was.indexOf(first) === 1 && now.indexOf(first) === 0, { fold, t4, up, was, now });

    // ---- a Sources row's menu
    await go('#/page/mi-1', '.forward-only-editor');
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 1200);
    // PARKED (TRUST, Dec 25; piece A: a press on the open menu's own tab shuts it), the old line verbatim:
    //>await press('#wz-tutor-tab-links', 1000);
    await tab('#wz-tutor-tab-links', 1000);
    const SRC = '[data-sources] [data-back-asset][data-graft-entry="mi-2"]';
    await rest(SRC);
    const sOpen = await press(`${SRC} [data-row-more]`);
    const ssw = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
    const swords = await ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
    await rest('.wz-ctx [data-ctx-pick="c"]');
    await shot('sources-row-menu');
    const spick = await press('.wz-ctx [data-ctx-pick="c"]');
    const stored = await ev(`(() => { window.wrizoFlushNow(); return ${ALL}.find((x) => x.id === 'mi-2')?.pageSettings?.color ?? null; })()`);
    ok(`Q1 [${theme}] a Sources row's menu has the one line of swatches, no "Colour: ..." line, and pressing one stores it`, sOpen && ssw.length === 7 && oneLine(ssw) && !swords.some((w) => /^Colou?r/i.test(w)) && spick && stored === 'c', { sOpen, ssw, swords, spick, stored });

    // ---- the row's own Colour button (the row wears slot c from Q1)
    await go('#/page/mi-1', '.forward-only-editor');
    if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 1200);
    // PARKED (TRUST, Dec 25; piece A: a press on the open menu's own tab shuts it), the old line verbatim:
    //>await press('#wz-tutor-tab-links', 1000);
    await tab('#wz-tutor-tab-links', 1000);
    const BTN = `${SRC} [data-asset-colour]`;
    const face = () => ev(`(() => { const b = document.querySelector(${J(BTN)}); if (!b) return null; const r = b.getBoundingClientRect(); return { words: b.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), wears: b.getAttribute('data-part-colour'), name: b.getAttribute('aria-label') }; })()`);
    await rest(SRC);
    await rest(BTN);
    const k1 = await face();
    const kt = await tip();
    await shot('sources-colour-button');
    // SUCCESSOR (POLISH, Dec 24; Fable, 1:29 pm: American spelling in every word she reads). As it stood, verbatim:
    //> ok(`K1 [${theme}] the Colour button is a small swatch wearing the Source's colour, no word on it, and its pop-up says "Colour"`, !!k1 && k1.words === '' && k1.w >= 14 && k1.w <= 22 && k1.h >= 14 && k1.h <= 22 && k1.wears === 'c' && !!k1.name && kt?.text === 'Colour', { k1, kt });
    ok(`K1 [${theme}] the Colour button is a small swatch wearing the Source's colour, no word on it, and its pop-up says "Colour"`, !!k1 && k1.words === '' && k1.w >= 14 && k1.w <= 22 && k1.h >= 14 && k1.h <= 22 && k1.wears === 'c' && !!k1.name && kt?.text === 'Color', { k1, kt });
    const kOpen = await press(BTN);
    const ksw = await line('[data-asset-colour-menu] [data-colour-pick]');
    const k3 = await reach('[data-asset-colour-menu] [data-colour-pick]');
    await rest('[data-asset-colour-menu] [data-colour-pick="e"]');
    await shot('sources-colour-line');
    const kPick = await press('[data-asset-colour-menu] [data-colour-pick="e"]');
    const kStored = await ev(`(() => { window.wrizoFlushNow(); return ${ALL}.find((x) => x.id === 'mi-2')?.pageSettings?.color ?? null; })()`);
    const k2 = await face();
    ok(`K2 [${theme}] it opens one line of seven named swatches; pressing one stores it and the button wears it`, kOpen && ksw.length === 7 && oneLine(ksw) && ksw.every((b) => b.words === '') && new Set(ksw.map((b) => b.name)).size === 7 && kPick && kStored === 'e' && k2?.wears === 'e', { kOpen, ksw, kPick, kStored, k2 });
    ok(`K3 [${theme}] every one of the seven swatches is wholly reached by a real pointer`, k3.length === 7 && k3.every((b) => b.reached), { k3 });
    await rest(SRC);
    const secOpen = await press(`${SRC} [data-to-part]`);
    const k4 = await reach('[data-to-part-menu] [data-to-part-pick]');
    await shot('sources-section-menu');
    ok(`K4 [${theme}] the list "-> Section" opens is wholly reached by a real pointer`, secOpen && k4.length > 0 && k4.every((b) => b.reached), { secOpen, k4 });
    await ev("document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); null");
    await sleep(300);
  }); } catch (e) { ok(`HARNESS [${theme}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`FRAMES in ${FRAMES}`);
console.log(`\nMENU-ICON-ROWS-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
