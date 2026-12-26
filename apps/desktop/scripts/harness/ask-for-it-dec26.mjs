// SHE ASKS FOR IT BY ITS EVERYDAY NAME, LIVE (PRESETS-B; Fable, Dec 26, 7:54 am: brief-ask-for-it-dec26.md, slice A). Ctrl + K, typed in; the whole table is ask-for-it-dec26-unit.mjs.
//   A1  on the Shelf "homework" gives Class Essay, "book" Novel, "research paper" Academic Research, "webcomic" the Scroll Strip
//   A2  on the Shelf "mla" gives "Class Essay in MLA" first; its press makes the paper: it opens on its Heading Block, MLA its guide, double spaced, the number at the top right of page one (seen in Revise)
//   A3  on that paper "style guide" opens the Style Guide with MLA, the one it has, lit for her to press
//   A4  on it "double spaced" gives Line Spacing first and "times new roman" the Typeface
//   A5  on it "abstract" lights Abstract among the Sections' special parts
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const said = [];   // what the box held and where the keyboard was, told with a red
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail === undefined ? '' : JSON.stringify(detail) });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(150); } return false; };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); };
  const where = () => ev("(() => { const a = document.activeElement; return a ? a.tagName + ' ' + (a.getAttribute('class') || '') + ' ' + [...a.attributes].map((x) => x.name).filter((n) => n.startsWith('data-')).join(' ') : 'nothing'; })()");
  const shut = async () => { if (await ev("!!document.querySelector('[data-find-q]')")) { await key('Escape', 'Escape', 27); await sleep(500); if (await ev("!!document.querySelector('[data-find-q]')")) said.push('Escape left the box open, keyboard: ' + await where()); } };
  /** Ctrl + K, the word typed, and the rows that stand: [key, label]. */
  const box = async (word) => {
    await shut();
    await key('k', 'KeyK', 75, 2);
    if (!(await until("!!document.querySelector('[data-find-q]')", 5000))) return [['not opened', await ev("(() => { const a = document.activeElement; return a ? a.tagName + ' ' + (a.getAttribute('class') || '') + ' ' + [...a.attributes].map((x) => x.name).filter((n) => n.startsWith('data-')).join(' ') : 'nothing'; })()")]];
    const opened = await ev("(() => { const all = document.querySelectorAll('[data-find-q]'); return 'opened: ' + all.length + ' box, holding \"' + (all[0]?.value ?? '') + '\"'; })()");
    said.push(opened);
    if (!opened.endsWith('\"\"')) said.push(await ev("(window.__fod || []).filter((x) => !/render open=false/.test(x)).slice(-40)"));
    await app.cdp('Input.insertText', { text: word });
    await sleep(700);
    said.push(await ev(`(() => { const i = document.querySelector('[data-find-q]'); return ${JSON.stringify(word)} + ' -> box "' + (i?.value ?? 'gone') + '", keyboard ' + (document.activeElement === i ? 'in it' : 'elsewhere: ' + (document.activeElement?.tagName ?? '') + ' ' + (document.activeElement?.getAttribute('class') ?? ''))})()`));
    return ev("[...document.querySelectorAll('[data-find-row]')].map((r) => [r.getAttribute('data-find-row'), r.querySelector('.wz-find-label')?.textContent ?? ''])");
  };
  const firstPreset = (rows) => rows.find((r) => /^(preset-|paper-)/.test(r[0]))?.[0] ?? null;
  const press = async (row, wait = 1500) => { const hit = await ev(`(() => { const e = document.querySelector('[data-find-row="${row}"]'); if (!e) return false; e.click(); return true; })()`); await sleep(wait); said.push(await ev("(() => { const i = document.querySelector('[data-find-q]'); return i ? 'after the press the box is still open, holding \"' + i.value + '\"' : 'after the press the box is shut'; })()")); return hit; };

  await app.emulateDpr(1, 1600, 1000);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'af-1', text: 'The water had been in the kitchen.', origin: 'journal', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoFlushNow(); window.wrizoTheme.set('machina'); return null; })()`);
  // a reload on a Page, then to the Shelf by its address: a reload there stands at the front door
  await ev("location.hash = '#/page/af-1'; null"); await app.reload();
  await ev("window.machina2Clock?.('23:00'); null");
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
  await sleep(900);
  await ev("location.hash = '#/shelf-board'; null");
  await app.waitFor("!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the shelf', timeout: 30000 });
  await sleep(900);

  const got = {};
  for (const [word, want] of [['homework', 'preset-preset-class-essay'], ['book', 'preset-preset-novel'], ['research paper', 'preset-preset-academic-research'], ['webcomic', 'preset-deck-visual-scroll']]) {
    const rows = await box(word);
    got[word] = { first: firstPreset(rows), want };
  }
  ok('A1 on the Shelf "homework", "book", "research paper" and "webcomic" each give their preset first', Object.values(got).every((g) => g.first === g.want), got);

  const mla = await box('mla');
  const pressed = await press('paper-mla', 2500);
  await until("!!document.querySelector('.forward-only-editor') && /#\\/page\\//.test(location.hash)", 10000);
  await sleep(1200);
  const made = await ev("(() => { window.wrizoFlushNow(); const id = /#\\/page\\/([^?/]+)/.exec(location.hash)?.[1]; const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === id) || {}; const s = e.pageSettings || {}; const set = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((p) => p.id === e.projectId); const ed = document.querySelector('.forward-only-editor'), head = ed?.parentElement?.querySelector('.wz-page-end[data-end=\"head\"]'); const cs = ed ? getComputedStyle(ed) : null; return { id: id ?? null, guide: set?.docSettings?.styleGuide ?? s.styleGuide ?? null, sp: s.lineSpacing ?? null, num: s.pageNumbers ? [s.pageNumbers.on, s.pageNumbers.placement] : null, head: head ? { number: head.getAttribute('data-b'), right: head.hasAttribute('data-right') } : null, lines: cs ? Math.round((parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)) * 10) / 10 : null, name: s.name ?? null, parts: all.filter((x) => x.projectId && x.projectId === e.projectId && !x.deletedAt).map((x) => x.pageSettings?.name ?? null) }; })()");
  await ev("document.querySelector('[data-mode-key=\"revise\"]')?.click(); null"); await sleep(1500);
  made.head = await ev("(() => { const h = document.querySelector('.forward-only-editor')?.parentElement?.querySelector('.wz-page-end[data-end=\"head\"]'); return h ? { number: h.getAttribute('data-b'), right: h.hasAttribute('data-right') } : null; })()");
  await ev("document.querySelector('[data-mode-key=\"draft\"]')?.click(); null"); await sleep(1200);
  ok('A2 "mla" gives "Class Essay in MLA" first; its press makes the paper: its Heading Block open, MLA its guide, double spaced, the number at the top right of page one',
    mla[0]?.[0] === 'paper-mla' && mla[0]?.[1] === 'Class Essay in MLA' && pressed && made.guide === 'mla' && made.sp === 2 && JSON.stringify(made.num) === JSON.stringify([true, 'top-right']) && made.head?.number === '1' && made.head.right && made.lines >= 1.8 && made.name === 'Heading Block' && made.parts.length === 7 && made.parts.includes('Works Cited'), { mla: mla.slice(0, 3), pressed, made });

  const style = await box('style guide');
  await press('styleguide', 900);
  const lit = await ev("(() => { const c = document.querySelector('.wz-sliver-panel [data-style-guide=\"mla\"]'); return c ? { seen: c.getClientRects().length > 0, lit: c.classList.contains('wz-lit-once') || document.activeElement === c, checked: c.getAttribute('aria-checked') } : null; })()");
  ok('A3 "style guide" opens the Style Guide with MLA, the one the paper has, lit for her to press', style[0]?.[0] === 'styleguide' && !!lit && lit.seen && lit.lit && lit.checked === 'true', { rows: style.slice(0, 3), lit });
  await sleep(1500);

  const spaced = await box('double spaced');
  const times = await box('times new roman');
  await shut();
  ok('A4 "double spaced" gives Line Spacing first and "times new roman" the Typeface', spaced[0]?.[0] === 'spacing' && times[0]?.[0] === 'typeface', { spaced: spaced.slice(0, 3), times: times.slice(0, 3) });

  const abs = await box('abstract');
  await press('abstract', 900);
  const special = await ev("(() => { const c = document.querySelector('[data-special-pick=\"abstract\"]'); return c ? { seen: c.getClientRects().length > 0, lit: c.classList.contains('wz-lit-once') || document.activeElement === c } : null; })()");
  ok('A5 "abstract" lights Abstract among the special parts', abs[0]?.[0] === 'abstract' && !!special && special.seen && special.lit, { rows: abs.slice(0, 3), special });
});

if (checks.some((c) => !c.pass)) console.log('SAID ' + JSON.stringify(said).slice(0, 6000));
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === 5 && passed === checks.length;
console.log(all ? `ASK-FOR-IT-DEC26 LIVE VERIFY: PASS (${checks.length} checks)` : `ASK-FOR-IT-DEC26 LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);
