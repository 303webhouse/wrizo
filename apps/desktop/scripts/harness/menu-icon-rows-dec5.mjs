// ICONS BEFORE WORDS IN THREE MENUS (Fable, Dec 4 and Dec 5, 12:53 am; Nick's rule). Read live in the redesign, real pointer, 1366 x 768, in each theme (Arbor in its day room):
//   R1  a Board's rail row menu draws its colours as ONE line of seven swatches ("no colour" and the six), each named; no "Colour: ..." line is left
//   R2  a swatch's name stands in a pop-up OVER the menu on hover; pressing it stores that slot and nothing is lost
//   R3  the swatch she wears is the one marked; pressing "no colour" removes it
//   B1  over selected words in Draft the menu is one line, B I U, each named with its keys
//   B2  pressing B with the pointer wraps those words, as the bar's B does
//   S1  a Section's menu leads with Move up, Move down, Nest, Unnest as one line of icons, each named; Merge stays a word under them
//   S2  "Colour..." is the last of the swatches' line, drawn, and still named
//   S3  pressing the Move down icon moves the Section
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
    const tip = () => ev(`(() => { const t = document.querySelector('.wz-ink-pop'); if (!t) return null; const m = document.querySelector('.wz-ctx'); return { text: t.textContent, over: !m || Number(getComputedStyle(t).zIndex) > Number(getComputedStyle(m).zIndex) }; })()`);
    const line = (sel) => ev(`(() => { const bs = [...document.querySelectorAll(${J(sel)})]; return bs.map((b) => { const r = b.getBoundingClientRect(); return { name: b.getAttribute('aria-label'), words: (b.textContent || '').trim(), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), checked: b.getAttribute('aria-checked') }; }); })()`);
    const oneLine = (l) => l.length > 0 && l.every((b) => b.top === l[0].top && b.w >= 14 && b.h >= 14 && !!b.name);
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
      window.wrizoFlushNow(); return null; })()`);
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
    ok(`R1 [${theme}] one line of seven named swatches, and no "Colour: ..." line`, opened && sw.length === 7 && oneLine(sw) && new Set(sw.map((b) => b.name)).size === 7 && !words.some((w) => /^Colour:/.test(w)), { opened, sw, words });
    await rest('.wz-ctx [data-ctx-pick="c"]');
    const t1 = await tip();
    await shot('rail-row-menu');
    const picked = await press('.wz-ctx [data-ctx-pick="c"]');
    const s1 = await color();
    ok(`R2 [${theme}] the swatch names itself over the menu, and pressing it stores its slot`, !!t1 && t1.over && t1.text === sw[3]?.name && picked && s1.color === 'c' && s1.text === 'Beats', { t1, picked, s1 });
    await press(`${ROW} [data-row-more="mi-b"]`);
    const sw2 = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
    const off = await press('.wz-ctx [data-ctx-pick="none"]');
    const s2 = await color();
    ok(`R3 [${theme}] the worn swatch is the one marked, and "no colour" removes it`, sw2.map((b) => b.checked).join() === 'false,false,false,true,false,false,false' && off && s2.color === null, { sw2, off, s2 });

    // ---- B I U over selected words
    await go('#/page/mi-1', '.forward-only-editor');
    const menu = await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const n = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT).nextNode(); const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 10); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      const b = r.getClientRects()[0]; return !ed.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, button: 2 })); })()`);
    await sleep(500);
    const biu = await line('.wz-ctx .wz-ctx-picks .wz-ctx-pick');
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
    await press('#wz-sliver-tab-parts');
    const ids = await ev("[...document.querySelectorAll('.wz-sliver [data-part-li]')].map((l) => l.getAttribute('data-part-li'))");
    const first = ids[0];
    const more = await press(`.wz-sliver [data-part-more="${first}"]`);
    const acts = await line(`[data-part-menu="${first}"] .reorg-part-move`);
    const merge = await ev(`(() => { const m = document.querySelector('[data-part-menu="${first}"] [data-part-act="join"]'); const a = document.querySelector('[data-part-menu="${first}"] .reorg-part-move'); return m && a ? { words: m.textContent.trim(), under: m.getBoundingClientRect().top >= a.getBoundingClientRect().bottom - 1 } : null; })()`);
    ok(`S1 [${theme}] the moves are one line of named icons, and Merge stays a word under them`, more && acts.length >= 2 && oneLine(acts) && acts.every((b) => b.words === '') && !!merge && !!merge.words && merge.under, { ids, more, acts, merge });
    const col = await ev(`(() => { const o = document.querySelector('[data-part-menu="${first}"] [data-part-act="colour"]'); const s = document.querySelector('[data-part-menu="${first}"] [data-part-colour="f"]'); if (!o || !s) return null; const a = o.getBoundingClientRect(), b = s.getBoundingClientRect(); return { name: o.getAttribute('aria-label'), words: o.textContent.trim(), beside: Math.abs(a.top - b.top) < 8 && a.left > b.left }; })()`);
    ok(`S2 [${theme}] "Colour..." is the last on the swatches' line, drawn, and named`, !!col && !!col.name && col.words === '+' && col.beside, col);
    await rest(`[data-part-menu="${first}"] [data-part-act="down"]`);
    const t3 = await tip();
    await shot('section-menu');
    const down = await press(`[data-part-menu="${first}"] [data-part-act="down"]`, 1200);
    const after = await ev("[...document.querySelectorAll('.wz-sliver [data-part-li]')].map((l) => l.getAttribute('data-part-li'))");
    ok(`S3 [${theme}] the icon names itself on hover, and pressing Move down moves the Section`, !!t3 && !!t3.text && down && ids.length > 1 && after.indexOf(first) === 1, { t3, down, ids, after });
  }); } catch (e) { ok(`HARNESS [${theme}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`FRAMES in ${FRAMES}`);
console.log(`\nMENU-ICON-ROWS-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
