// THE TEXT MENU (EXPORT; Fable, Dec 25, 1:58 am, piece B: menu-review/build-brief.md, round-2 "Text Menu" and "Text Menu in Machina"). Machina at 2560 x 1250 first, then
// 1920 x 970, 1366 x 768, Arbor, Flux, and Nomad, which waits and keeps today's tab. The frames go with the run.
//   B1  a Story's Page: the five Aa's and the break, the row of eight, her font and its size, then at the foot More Tools, Page Settings, Section Settings. No Typeface or Format heading,
//       no Page Kind, no Find and no icons at the foot
//   B2  the Aa's are in her Page's face at the numbers' sizes (36/28/22 bold, 18, 18 italic; Arbor 40/30/24, 19, 19), and the one in use wears its line
//   B3  H1, Quote and Paragraph change her line and the lit one follows; the break goes in centred, her caret on the line after it
//   B4  B I U, left, centre, right, outdent, indent: eight in one row, no boxes
//   B5  her face's name in its own letters, with - and +; pressed, every face shows her Page's first line and still names itself
//   B6  each foot row says what is in it; a press opens above its row; the Page does not move
//   B7  Revise: Track Changes is the first row at the foot; Draft has none
//   B8  a Paper: Footnote and Cite first, her guide on one line; Cite opens Sources
//   B9  Settings carries "No Erasing in Free Write", the same switch as before
//   B10 the eye counts what a Story keeps out of sight; pressed, those come back with their eyes
//   B11 Nomad keeps today's tab
//   B12 (Fable, Dec 25, 2:44 am: one set of words) Arbor and Flux read the same words as Machina: Page Settings, Section Settings, Insert Symbol, Tags
//   B13 (the same) while Track Changes is on the Page itself shows it, in Draft too; its sign asks and turns it off there; not in Free Write
//   B14 (the same) Free Write's own switch says "No Erasing in Free Write"
//   B15 (Fable, 2:51 am) inside More Tools the one row: Insert Symbol and Tags are rows with "›", no lines, no capitals; no tool wears a box
//   B17 every picture names itself: to a screen reader, and in the small pop-up under a pointer and under the keyboard's focus (no browser tooltip)
//   B16 every glyph she presses is at least the smallest press (24 at 1366, 28 at 2560), and at 1366 with BOTH menus open, when this one stands narrow, nothing overlaps or
//       runs past its edge and her face still names itself
//       (EXPORT, Dec 25: at 1366 only one side panel stands, #133, so the successor reads this menu alone there and that the right one shuts it)
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/export-text-menu-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';

const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got)}`}`); };

const FIRST = 'The water had been in the kitchen before it was in the street.';
const BODY = `${FIRST}\n\nMaren Oake stood on the third stair and counted what was floating.`;
const BAR = '.wz-sliver-panel .wz-sliver-body';

// what stands in the tab, top to bottom, and what may not
const ORDER = `(() => { const b = document.querySelector('${BAR}'); if (!b) return null;
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const name = (e) => e.hasAttribute('data-text-first') ? 'first' : e.hasAttribute('data-aa-row') ? 'aa' : e.hasAttribute('data-eight') ? 'eight' : e.hasAttribute('data-font-line') ? 'font' : e.hasAttribute('data-track-switch') ? 'track' : e.getAttribute('data-text-fold');
  const name = (e) => e.hasAttribute('data-text-first') ? 'first' : e.hasAttribute('data-row') ? e.getAttribute('data-row') : e.hasAttribute('data-font-line') ? 'font' : e.hasAttribute('data-track-switch') ? 'track' : e.getAttribute('data-text-fold');
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const all = [...b.querySelectorAll('[data-text-first], [data-aa-row], [data-eight], [data-font-line], [data-text-foot] [data-track-switch], [data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].filter(vis);
  const all = [...b.querySelectorAll('[data-text-first], [data-row], [data-font-line], [data-tm-headings] > [data-text-fold], [data-text-foot] [data-track-switch], [data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].filter(vis);
  const panel = b.closest('.wz-sliver-panel');
  return { menu: b.hasAttribute('data-text-menu'), order: all.map(name), tops: all.map((e) => Math.round(e.getBoundingClientRect().top)),
    heads: [...b.querySelectorAll('.wz-sliver-h')].filter(vis).map((h) => h.textContent.trim()), kind: !!b.querySelector('.wz-sliver-page-kind'),
    find: !!panel.querySelector('[data-front-find]'), icons: [...panel.querySelectorAll('[data-action="header-footer"], [data-action="forward-lock"], [data-action="copy"], [data-action="delete"]')].filter(vis).length,
    over: (() => { const br = b.getBoundingClientRect(); return [...b.querySelectorAll('button, input')].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); return r.right > br.right + 0.5 || r.left < br.left - 0.5; }).length; })() }; })()`;
const AAS = `(() => { const row = document.querySelector('${BAR} [data-aa-row]'); if (!row) return null; const ed = document.querySelector('.forward-only-editor');
  const fam = (e) => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  return { page: fam(ed), aas: [...row.querySelectorAll('button')].map((x) => { const w = x.querySelector('.reorg-aa-word') || x, cs = getComputedStyle(w);
    return { key: x.getAttribute('data-para-pick') || (x.hasAttribute('data-scene-break') ? 'break' : x.getAttribute('data-format-glyph')), title: x.getAttribute('aria-label') || x.title, size: parseFloat(cs.fontSize), weight: Number(cs.fontWeight), italic: cs.fontStyle === 'italic', fam: fam(w),
      on: x.getAttribute('data-on') === 'true', line: getComputedStyle(x, '::after').content !== 'none' && x.getAttribute('data-on') === 'true' }; }) }; })()`;
const EIGHT = `(() => { const row = document.querySelector('${BAR} [data-eight]'); if (!row) return null; const b = [...row.querySelectorAll('button')].filter((e) => e.getClientRects().length);
  return { titles: b.map((x) => (x.getAttribute('aria-label') || x.title).split(' (')[0]), tops: [...new Set(b.map((x) => Math.round(x.getBoundingClientRect().top / 6)))].length, boxed: b.filter((x) => { const bg = getComputedStyle(x).backgroundColor; return bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; }).length,
    spread: (() => { const r = row.getBoundingClientRect(), f = b[0].getBoundingClientRect(), l = b[b.length - 1].getBoundingClientRect(); return [Math.round(f.left - r.left), Math.round(r.right - l.right)]; })() }; })()`;
const FONT = `(() => { const l = document.querySelector('${BAR} [data-font-line]'); if (!l) return null; const face = l.querySelector('.wz-type-face'), num = l.querySelector('.wz-type-num'), steps = [...l.querySelectorAll('.wz-type-step')];
  const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
  return { name: face && face.textContent.trim(), own: face && getComputedStyle(face).fontFamily.split(',')[0].replace(/["']/g, '').trim(), size: num && num.value, steps: steps.length,
    oneLine: !!face && !!num && Math.abs(mid(face) - mid(num)) <= 3, scopes: [...l.querySelectorAll('[data-scope]')].filter((e) => e.getClientRects().length).length }; })()`;
const LIST = `(() => { const rows = [...document.querySelectorAll('${BAR} [data-font-line] .wz-type-row')].filter((e) => e.getClientRects().length);
  return { n: rows.length, samples: [...new Set(rows.map((r) => r.getAttribute('data-sample')))], shown: rows.length ? getComputedStyle(rows[1] || rows[0], '::before').content : null, names: rows.slice(0, 4).map((r) => r.textContent.trim()) }; })()`;
const ROWS = `[...document.querySelectorAll('${BAR} [data-text-foot] > [data-text-fold-wrap] > [data-text-fold]')].map((x) => [x.getAttribute('data-text-fold'), (x.querySelector('.reorg-foot-word') || {}).textContent || null, (x.querySelector('.reorg-foot-quiet') || {}).textContent || ''])`;
// each glyph of the two rows and the size's - and +: overlaps, anything past the menu's edge or spilling its own box, anything under the smallest press; and her face's box
const FIT = `(() => { const b = document.querySelector('${BAR}'); if (!b) return null;
  const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const br = b.getBoundingClientRect(), one = (x) => Math.round(x * 10) / 10;
  const probe = document.createElement('div'); probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--sz-press-min)'; document.body.appendChild(probe); const press = probe.getBoundingClientRect().width; probe.remove();
  // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
  //> const got = [...b.querySelectorAll('[data-aa-row] button, [data-eight] button, [data-font-line] .wz-type-step')].filter(vis).map((e) => { const r = e.getBoundingClientRect();
  const got = [...b.querySelectorAll('[data-row] button, [data-font-line] .wz-type-step')].filter(vis).map((e) => { const r = e.getBoundingClientRect();
    return { n: (e.getAttribute('aria-label') || e.title || e.textContent).split(' (')[0], l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height, spill: e.scrollWidth > e.clientWidth + 1 }; });
  const overlap = []; for (let i = 0; i < got.length; i += 1) for (let j = i + 1; j < got.length; j += 1) { const A = got[i], B = got[j]; if (A.l < B.r - 0.5 && B.l < A.r - 0.5 && A.t < B.b - 0.5 && B.t < A.b - 0.5) overlap.push([A.n, B.n]); }
  const face = b.querySelector('[data-font-line] .wz-type-face');
  return { col: one(br.width), press: one(press), n: got.length, overlap, past: got.filter((x) => x.l < br.left - 0.5 || x.r > br.right + 0.5).map((x) => x.n), spill: got.filter((x) => x.spill).map((x) => x.n),
    small: got.filter((x) => x.w < press - 0.5 || x.h < press - 0.5).map((x) => [x.n, one(x.w), one(x.h)]), face: face ? one(face.getBoundingClientRect().width) : 0, sideways: b.scrollWidth > b.clientWidth + 1 }; })()`;
// SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
//> const fits = (f) => !!f && f.n >= 14 && f.press >= 23.5 && !f.overlap.length && !f.past.length && !f.spill.length && !f.small.length && f.face >= 90 && !f.sideways;
const fits = (f) => !!f && f.n >= 20 && f.press >= 23.5 && !f.overlap.length && !f.past.length && !f.spill.length && !f.small.length && f.face >= 90 && !f.sideways;
// the three rows, each on one line: what each holds, by its names, and no button boxed
const ROW3 = `(() => ['style', 'lines', 'page'].map((k) => { const row = document.querySelector('${BAR} [data-row="' + k + '"]'); if (!row) return null; const b = [...row.querySelectorAll('button')].filter((e) => e.getClientRects().length);
  const mids = b.map((x) => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; });
  return { k, names: b.map((x) => (x.getAttribute('aria-label') || '').split(' (')[0]), one: mids.length > 0 && Math.max(...mids) - Math.min(...mids) <= 4, boxed: b.filter((x) => { const bg = getComputedStyle(x).backgroundColor; return x.getAttribute('data-on') !== 'true' && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent'; }).length }; }))()`;
const rowsFine = (r) => !!r && r.length === 3 && r.every((x) => !!x && x.one && !x.boxed);
const RECT = "(() => { const r = document.querySelector('.forward-only-editor').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { const hit = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const size = async (w, h) => { await app.emulateDpr(1, w, h); await sleep(600); };
    await size(2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    // a story of three Sections, a Paper, and a plain loose story (the eye)
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Ninth Boat'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      for (const [i, id] of ['tx-1', 'tx-2', 'tx-3'].entries()) { W.wrizoCreateJournalPage({ id, text: i ? 'Section ' + (i + 1) + ' waits.' : ${J(BODY)}, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id, orderIndex: i }); W.wrizoPatchEntry(id, { pageSettings: { menuType: 'story' } }); }
      W.wrizoCreateJournalPage({ id: 'tx-paper', text: 'The harbour keeps two calendars.', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoPatchEntry('tx-paper', { pageSettings: { menuType: 'paper' } });
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id, mode = null) => {
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', '${mode || 'drafting'}'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: `page ${id}`, timeout: 25000 }).catch(() => {});
      await sleep(2000);
      // the drawer is open when the Sliver says so (forward-lock-works' own test); asking the grip's parent left Free Write's drawer shut
      const shut = "!document.querySelector('.wz-sliver[data-open=\"true\"]')";
      if (await ev(shut)) await click('.wz-sliver-grip', 1200);
      if (await ev(shut)) { await app.mouseMove(40, 400); await sleep(400); await click('.wz-sliver-grip', 1200); }
      // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
      await click('#wz-sliver-tab-text:not([aria-selected="true"])', 900);
    };
    const storedOf = (id) => ev(`(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}) || {}).text || ''; })()`);
    const untilStored = async (id, test) => { let t = ''; for (let i = 0; i < 25; i += 1) { t = await storedOf(id); if (test(t)) return t; await sleep(200); } return t; };
    const caretToEndOfFirstLine = async () => { await ev(`(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const walk = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n;
      while ((n = walk.nextNode())) { const at = n.textContent.indexOf('street.'); if (at >= 0) { const r = document.createRange(); r.setStart(n, at + 7); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; })()`); await sleep(500); };
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). The Aa's stand under Headings, shut as the menu comes; the quote has its own sign in the third row, and it too stands lit on a quoted line. As it stood, verbatim:
    //> const lit = async () => (await ev(AAS))?.aas.filter((a) => a.on).map((a) => a.key) ?? null;
    const headings = async () => { await ev(`(() => { const b = document.querySelector('${BAR} [data-text-fold="headings"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()`); await sleep(400); };
    const settings = async () => { await ev(`(() => { const b = document.querySelector('${BAR} [data-text-fold="settings"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()`); await sleep(500); };
    const QUOTE = `${BAR} [data-row="page"] button[aria-label="Quote"]`;
    const lit = async () => { const aa = (await ev(AAS))?.aas.filter((a) => a.on).map((a) => a.key) ?? []; const q = await ev(`document.querySelector('${QUOTE}')?.getAttribute('data-on') === 'true'`); return q ? [...aa, 'quote'] : aa; };

    // ---------------------------------------------------------------- B1
    await open('tx-1');
    const o = await ev(ORDER);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('B1 the order: the Aa\'s, the row of eight, her font, then More Tools, Page Settings, Section Settings at the foot; no heading, no Page Kind, no Find, no icons; nothing past the menu\'s edge',
    //>   !!o && o.menu && J(o.order) === J(['aa', 'eight', 'font', 'more', 'pagesetup', 'sectionsetup']) && o.tops.every((t, i) => !i || t > o.tops[i - 1]) && !o.heads.length && !o.kind && !o.find && !o.icons && !o.over, o);
    // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
    //> ok('B1 [successor] the order: her font, the three rows, Headings shut, then More Tools and Settings; one head (Headings), no Page Kind, no Find, no icons; nothing past the menu\'s edge',
    ok('B1 [successor] the order: her font, the three rows, Headings shut, then More Tools and Settings; no small head, no Page Kind, no Find, no icons; nothing past the menu\'s edge',
      // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
      //> !!o && o.menu && J(o.order) === J(['font', 'style', 'lines', 'page', 'headings', 'more', 'settings']) && o.tops.every((t, i) => !i || t > o.tops[i - 1]) && J(o.heads) === J(['Headings']) && !o.kind && !o.find && !o.icons && !o.over, o);
      !!o && o.menu && J(o.order) === J(['font', 'style', 'lines', 'page', 'headings', 'more', 'settings']) && o.tops.every((t, i) => !i || t > o.tops[i - 1]) && J(o.heads) === J([]) && !o.kind && !o.find && !o.icons && !o.over, o);
    await frame('B-machina-2560-story');

    // ---------------------------------------------------------------- B2
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const a = await ev(AAS);
    await headings();
    const a = await ev(AAS);
    const by = Object.fromEntries((a?.aas || []).map((x) => [x.key, x]));
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('B2 the five Aa\'s and the break, in her face, at 36/28/22 bold, 18 and 18 italic; Paragraph wears its line',
    //>   !!a && J(a.aas.map((x) => x.key)) === J(['h1', 'h2', 'h3', 'para', 'quote', 'break']) && ['h1', 'h2', 'h3', 'para', 'quote'].every((k) => by[k].fam === a.page)
    //>   && Math.abs(by.h1.size - 36) <= 1 && Math.abs(by.h2.size - 28) <= 1 && Math.abs(by.h3.size - 22) <= 1 && Math.abs(by.para.size - 18) <= 1 && Math.abs(by.quote.size - 18) <= 1
    //>   && by.h1.weight >= 600 && by.para.weight < 600 && by.quote.italic && by.para.on && by.para.line && J(a.aas.map((x) => x.title)) === J(['Heading 1', 'Heading 2', 'Heading 3', 'Paragraph', 'Quote', 'Scene Break']), a);
    ok('B2 [successor] Headings, opened, shows the three headings and Paragraph in her face, at 36/28/22 bold and 18; Paragraph wears its line',
      !!a && J(a.aas.map((x) => x.key)) === J(['h1', 'h2', 'h3', 'para']) && ['h1', 'h2', 'h3', 'para'].every((k) => by[k].fam === a.page)
      && Math.abs(by.h1.size - 36) <= 1 && Math.abs(by.h2.size - 28) <= 1 && Math.abs(by.h3.size - 22) <= 1 && Math.abs(by.para.size - 18) <= 1
      && by.h1.weight >= 600 && by.para.weight < 600 && by.para.on && by.para.line && J(a.aas.map((x) => x.title)) === J(['Heading 1', 'Heading 2', 'Heading 3', 'Paragraph']), a);

    // ---------------------------------------------------------------- B3
    await caretToEndOfFirstLine();
    await click('[data-aa-row] [data-para-pick="h1"]');
    const h1 = await untilStored('tx-1', (t) => t.startsWith('# '));
    const litH1 = await lit();
    await click('[data-aa-row] [data-para-pick="para"]');
    const back = await untilStored('tx-1', (t) => t.startsWith(FIRST.slice(0, 10)));
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the quote has its own sign in the third row). As it stood, verbatim:
    //> await click('[data-aa-row] [data-format-glyph="quote"]');
    await click(QUOTE);
    const quoted = await untilStored('tx-1', (t) => t.startsWith('> '));
    const litQ = await lit();
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the quote has its own sign in the third row). As it stood, verbatim:
    //> await click('[data-aa-row] [data-format-glyph="quote"]');
    await click(QUOTE);
    const unquoted = await untilStored('tx-1', (t) => !t.startsWith('> '));
    await caretToEndOfFirstLine();
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> await click('[data-aa-row] [data-scene-break]', 800);
    await click(`${BAR} [data-row="page"] [data-scene-break]`, 800);
    const broken = await untilStored('tx-1', (t) => t.includes('* * *'));
    const caretLine = await ev("(() => { const s = getSelection(), ed = document.querySelector('.forward-only-editor'); if (!s.rangeCount || !ed.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); return r.toString().length > 0 ? r.cloneContents().textContent.slice(-12) : ''; })()");
    ok('B3 Heading 1, Paragraph and Quote change her line and the lit one follows; the break goes in centred after her line, with her caret on the line after it',
      h1 === `# ${BODY}` && J(litH1) === J(['h1']) && back === BODY && quoted === `> ${BODY}` && J(litQ) === J(['quote']) && unquoted === BODY
      && broken === `${FIRST}\n>< * * *\n\nMaren Oake stood on the third stair and counted what was floating.` && typeof caretLine === 'string' && caretLine.includes('* * *'), { h1, litH1, back, quoted, litQ, unquoted, broken, caretLine });
    await frame('B-machina-2560-break');
    // put the words back for the rest
    await ev(`(() => { window.wrizoPatchEntry('tx-1', { text: ${J(BODY)} }); window.wrizoFlushNow(); return true; })()`);
    await open('tx-1');

    // ---------------------------------------------------------------- B4
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const e8 = await ev(EIGHT);
    //> ok('B4 B I U, left, centre, right, outdent and indent in one row of eight, margin to margin, no boxes',
    //>   !!e8 && J(e8.titles) === J(['Bold', 'Italic', 'Underline', 'Align left', 'Align center', 'Align right', 'Outdent', 'Indent']) && e8.tops === 1 && !e8.boxed && e8.spread[0] <= 4 && e8.spread[1] <= 4, e8);
    const r3 = await ev(ROW3);
    ok('B4 [successor] the marks and the highlighter in one row, align, lists and indents in the next, the page\'s in the third: each one line, no boxes',
      rowsFine(r3) && J(r3[0].names) === J(['Bold', 'Italic', 'Underline', 'Strikethrough', 'Highlight: Blue', 'Highlight: Rose', 'Highlight: Stone'])
      && ['Align left', 'Align center', 'Align right', 'Outdent', 'Indent'].every((n) => r3[1].names.includes(n)) && ['Line Spacing 1', 'Line Spacing 1.15', 'Line Spacing 1.5', 'Line Spacing 2', 'Quote', 'Scene Break', 'Clear Formatting'].every((n) => r3[2].names.includes(n)), r3);

    // ---------------------------------------------------------------- B5
    const f = await ev(FONT);
    await click('[data-font-line] .wz-type-face', 700);
    const l = await ev(LIST);
    await frame('B-machina-2560-fonts');
    ok('B5 her face\'s name in its own letters with - and +; pressed, every face shows her first line and still names itself',
      !!f && !!f.name && f.name === String(f.own).replace(/ Variable$/, '') && f.steps === 2 && f.oneLine && !f.scopes && l.n > 5 && l.samples.length === 1 && l.samples[0] === FIRST && !!l.shown && l.shown.includes('The water') && l.names.every((n) => !n.includes('water')), { f, l });
    await ev("document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); null"); await sleep(300);

    // ---------------------------------------------------------------- B6
    const rows = await ev(ROWS);
    const before = await ev(RECT);
    await click(`${BAR} [data-text-fold="more"]`, 700);
    const above = await ev(`(() => { const body = document.querySelector('${BAR} [data-text-fold-body="more"]'), row = document.querySelector('${BAR} [data-text-fold="more"]'); const b = body.getBoundingClientRect(), r = row.getBoundingClientRect();
      return { shown: b.height > 0, above: b.bottom <= r.top + 1, lists: !!body.querySelector('[data-list-pick], [data-format-glyph="bullet"]'), notes: !!body.querySelector('[data-note-pick="footnote"]'), strike: !!body.querySelector('[aria-label="Strikethrough"]'), tags: !!body.querySelector('[data-text-fold="tags"]'), spacing: !!body.querySelector('[data-spacing]'), symbols: !!body.querySelector('[data-text-fold="symbols"]') }; })()`);
    await frame('B-machina-2560-more');
    const dress = await ev(`(() => { const body = document.querySelector('${BAR} [data-text-fold-body="more"]');
      const rows = [...body.querySelectorAll('[data-text-fold]')].map((x) => { const cs = getComputedStyle(x), w = x.querySelector('.reorg-text-fold-word');
        return { k: x.getAttribute('data-text-fold'), lines: ['Top', 'Bottom'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none'), mark: (x.querySelector('.reorg-text-fold-mark') || {}).textContent, caps: w ? getComputedStyle(w).textTransform : null }; });
      const clear = (c) => c === 'transparent' || c === 'rgba(0, 0, 0, 0)';
      const boxed = [...body.querySelectorAll('.reorg-tm-tools button')].filter((b) => b.getClientRects().length).filter((b) => { const cs = getComputedStyle(b); return !clear(cs.backgroundColor) || (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && !clear(cs.borderTopColor)) || cs.boxShadow !== 'none'; }).map((b) => b.getAttribute('data-style-pick') || b.title || b.textContent.trim());
      return { rows, boxed }; })()`);
    ok('B15 inside More Tools: Insert Symbol and Tags are the one row (no lines, "›", no capitals) and no tool wears a box',
      J(dress.rows) === J([{ k: 'symbols', lines: false, mark: '›', caps: 'none' }, { k: 'tags', lines: false, mark: '›', caps: 'none' }]) && !dress.boxed.length, dress);
    await click(`${BAR} [data-text-fold="more"]`, 500);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> await click(`${BAR} [data-text-fold="pagesetup"]`, 900);
    await settings();
    const inner = await ev(`[...document.querySelectorAll('${BAR} [data-text-fold-body="settings"] [data-text-fold]')].map((x) => [x.getAttribute('data-text-fold'), (x.querySelector('.reorg-foot-word') || x).textContent.trim(), (x.querySelector('.reorg-foot-quiet') || {}).textContent || ''])`);
    await click(`${BAR} [data-text-fold="pagesetup"]`, 900);
    const ps = await ev(`(() => { const body = document.querySelector('${BAR} [data-text-fold-body="pagesetup"]'); return { shown: body.getBoundingClientRect().height > 0, type: !!body.querySelector('[data-page-type]'), headers: /Headers/.test(body.textContent), footers: /Footers/.test(body.textContent), about: !!body.closest('[data-text-fold-wrap]').querySelector('[aria-label="About export and print"]') }; })()`);
    await frame('B-machina-2560-page-settings');
    await click(`${BAR} [data-text-fold="pagesetup"]`, 500);
    const after = await ev(RECT);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('B6 each foot row says what is in it; More Tools opens above its row; Page Settings holds the type and headers and footers, with no "?"; the Page does not move',
    //>   J(rows.map((r) => [r[0], r[1]])) === J([['more', 'More Tools'], ['pagesetup', 'Page Settings'], ['sectionsetup', 'Section Settings']]) && /more/i.test(rows[0][2]) && rows[1][2] === 'Letter, 1.6' && rows[2][2] === 'Same as the Page'
    //>   && above.shown && above.above && above.strike && above.tags && above.spacing && above.symbols && ps.shown && ps.type && ps.headers && ps.footers && !ps.about && J(before) === J(after), { rows, above, ps, before, after });
    ok('B6 [successor] More Tools and Settings at the foot; More Tools opens above its row and holds no Strikethrough (it stands with B, I and U); under Settings stand Page Settings, Section Settings and Saved Copies; Page Settings holds the type and headers and footers, with no "?"; the Page does not move',
      J(rows.map((r) => [r[0], r[1]])) === J([['more', 'More Tools'], ['settings', 'Settings']]) && /more/i.test(rows[0][2])
      && J(inner.slice(0, 3).map((x) => x[1])) === J(['Page Settings', 'Section Settings', 'Saved Copies']) && inner[0][2] === 'Letter, 1.6' && inner[1][2] === 'Same as the Page'
      && above.shown && above.above && !above.strike && above.tags && above.spacing && above.symbols && ps.shown && ps.type && ps.headers && ps.footers && !ps.about && J(before) === J(after), { rows, inner, above, ps, before, after });

    // ---------------------------------------------------------------- B10 (the story's eye)
    const eye0 = await ev(`(document.querySelector('${BAR} [data-text-foot] [data-eye]') || {}).textContent || null`);
    await click(`${BAR} [data-text-foot] [data-eye]`, 800);
    const shown = await ev(`(() => { const b = document.querySelector('${BAR}'); return { eye: (b.querySelector('[data-eye]') || {}).textContent || null, eyed: [...b.querySelectorAll('[data-eyed]')].map((e) => e.getAttribute('data-eyed')) }; })()`);
    await frame('B-machina-2560-eye');
    await click(`${BAR} [data-text-foot] [data-eye]`, 800);
    ok('B10 the eye at the foot counts what a Story keeps out of sight; pressed, each comes back with its eye', /Hidden$/.test(eye0 || '') && /Shown$/.test(shown.eye || '') && ['bullets', 'footnote', 'superscript', 'subscript'].every((k) => shown.eyed.includes(k)), { eye0, shown });

    // ---------------------------------------------------------------- B7
    const draftTrack = await ev(`!!document.querySelector('${BAR} [data-track-switch]')`);
    await open('tx-1', 'revise');
    const rv = await ev(ORDER);
    await frame('B-machina-2560-revise');
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('B7 Draft has no Track Changes; in Revise it is the first row at the foot', !draftTrack && !!rv && J(rv.order) === J(['font', 'track', 'pagesetup', 'sectionsetup']), { draftTrack, rv });
    ok('B7 [successor] Draft has no Track Changes; in Revise it is the first row at the foot', !draftTrack && !!rv && J(rv.order) === J(['font', 'track', 'settings']), { draftTrack, rv });

    // ---------------------------------------------------------------- B8
    await open('tx-paper');
    const p = await ev(ORDER);
    const cite = await ev(`(() => { const c = document.querySelector('${BAR} [data-text-first]'); return c ? [...c.querySelectorAll('button')].map((x) => x.textContent.trim()) : null; })()`);
    const prow = await ev(ROWS);
    await frame('B-machina-2560-paper');
    await click(`${BAR} [data-text-cite]`, 1500);
    const src = await ev("(() => ({ open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), sources: !!document.querySelector('.wz-tutor-panel [data-cite-sources]') }))()");
    await frame('B-machina-2560-cite');
    ok('B8 a Paper: Footnote and Cite first, her guide on one line; Cite opens Sources',
      !!p && p.order[0] === 'first' && J(cite) === J(['Footnote', 'Cite']) && prow[0][0] === 'styleguide' && src.open === 'true' && src.sources, { p, cite, prow, src });

    // ---------------------------------------------------------------- B9
    await open('tx-1');
    await click('[data-reorg-rail] [data-category="settings"]', 1200);
    const lock0 = await ev(`(() => { const s = document.querySelector('[data-no-erasing]'); return s ? [s.textContent.trim(), s.getAttribute('aria-checked'), localStorage.getItem('wrizo-forward-lock')] : null; })()`);
    await click('[data-no-erasing]', 500);
    const lock1 = await ev(`(() => { const s = document.querySelector('[data-no-erasing]'); return s ? [s.getAttribute('aria-checked'), localStorage.getItem('wrizo-forward-lock')] : null; })()`);
    await frame('B-machina-2560-settings');
    await click('[data-no-erasing]', 500);
    ok('B9 Settings carries "No Erasing in Free Write", on as before; a press turns the same saved switch', !!lock0 && lock0[0] === 'No Erasing in Free Write' && lock0[1] === 'true' && J(lock1) === J(['false', '0']), { lock0, lock1 });

    // ---------------------------------------------------------------- B13
    const TRACKED = "(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'tx-1'); const t = (e.pageSettings || {}).track; return !!(t && t.at); })()";
    const SIGN = `(() => { const s = document.querySelector('[data-track-on]'), ed = document.querySelector('.forward-only-editor'); if (!s || !ed) return null; const r = s.getBoundingClientRect();
      const words = document.createRange(); words.selectNodeContents(ed); const hit = [...words.getClientRects()].some((w) => w.width > 0 && r.left < w.right && r.right > w.left && r.top < w.bottom && r.bottom > w.top);
      return { title: s.title, at: [Math.round(r.left), Math.round(r.top)], size: [Math.round(r.width), Math.round(r.height)], inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, hit }; })()`;
    await open('tx-1');
    const sign0 = await ev(SIGN);
    const r0 = await ev(RECT);
    await open('tx-1', 'revise');
    await click(`${BAR} [data-track-switch] .wz-sliver-toggle`, 900);
    const onNow = await ev(TRACKED);
    await open('tx-1');
    await app.waitFor("!!document.querySelector('[data-track-on]')", { label: 'the sign', timeout: 8000 }).catch(() => {});
    const sign = await ev(SIGN);
    const r1 = await ev(RECT);
    await caretToEndOfFirstLine();
    await app.cdp('Input.insertText', { text: ' x' });
    await sleep(1600);
    const signTyped = await ev(SIGN);
    await frame('B-machina-2560-track-on');
    await open('tx-1', 'journal');
    const signFree = await ev(SIGN);
    await open('tx-1');
    await app.waitFor("!!document.querySelector('[data-track-on]')", { label: 'the sign again', timeout: 8000 }).catch(() => {});
    await click('[data-track-on]', 600);
    const ask = await ev("(() => { const b = document.querySelector('[data-track-on-ask]'); return b ? [b.querySelector('p').textContent.trim(), [...b.querySelectorAll('button')].map((x) => x.textContent.trim())] : null; })()");
    await frame('B-machina-2560-track-ask');
    await click('[data-track-on-ask] [data-track-keep]', 700);
    const kept = [await ev(TRACKED), await ev("!!document.querySelector('[data-track-on-ask]')"), await ev("!!document.querySelector('[data-track-on]')")];
    await click('[data-track-on]', 600);
    await click('[data-track-on-ask] [data-track-off]', 900);
    const off = [await ev(TRACKED), await ev("!!document.querySelector('[data-track-on]')")];
    ok('B13 off, the Page shows nothing; on, a small sign stands on the Page in Draft, clear of her words, the Page unmoved, and it holds still while she types; not in Free Write; pressed, it asks in the switch\'s words; Keep keeps, Stop Tracking turns it off and the sign goes',
      !sign0 && onNow && !!sign && /Track Changes/.test(sign.title) && sign.inside && !sign.hit && J(r0) === J(r1) && !!signTyped && J(signTyped.at) === J(sign.at) && !signFree
      && J(ask) === J(['Stop tracking? The words you took out will be gone. Your Page stays as it is.', ['Stop Tracking', 'Keep']]) && J(kept) === J([true, false, true]) && J(off) === J([false, false]),
      { sign0, onNow, sign, r0, r1, signTyped, signFree, ask, kept, off });
    await ev(`(() => { window.wrizoPatchEntry('tx-1', { text: ${J(BODY)} }); window.wrizoFlushNow(); return true; })()`);

    // ---------------------------------------------------------------- B14
    // PARKED (EXPORT, Dec 25: in the new frame Free Write draws no drawer at all (PageEditor: no sliver when journal and the reorg's top), so its own switch is where it still draws one, with ?reorg=0; Settings carries it (B9)). As the lines stood, verbatim:
    //   await open('tx-1', 'journal');
    //   const fw = await ev("(() => { const b = document.querySelector('.wz-sliver-forwardlock'); if (!b) return null; b.scrollIntoView({ block: 'center' }); return b.textContent.trim(); })()");
    //   await frame('B-machina-2560-freewrite');
    //   ok('B14 Free Write\'s own switch says the same words as Settings: "No Erasing in Free Write"', fw === 'No Erasing in Free Write', { fw });
    await open('tx-1', 'journal');
    const newFrame = await ev("!!document.querySelector('.wz-sliver')");
    await ev(`localStorage.setItem('wrizo-mode-page-tx-1', 'journal'); history.replaceState(null, '', '/?reorg=0#/page/tx-1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'Free Write, the drawer it keeps', timeout: 25000 }).catch(() => {});
    await sleep(2000);
    if (await ev("!document.querySelector('.wz-sliver[data-open=\"true\"]')")) await click('.wz-sliver-grip', 1200);
    await click('#wz-sliver-tab-text:not([aria-selected="true"])', 900);
    const fw =await ev("(() => { const b = document.querySelector('.wz-sliver-forwardlock'); if (!b) return null; b.scrollIntoView({ block: 'center' }); return b.textContent.trim(); })()");
    await frame('B-machina-2560-freewrite');
    ok('B14 [successor] Free Write draws no drawer in the new frame; where it draws its own switch, it says the same words as Settings: "No Erasing in Free Write"', !newFrame && fw === 'No Erasing in Free Write', { newFrame, fw });

    // ---------------------------------------------------------------- the other sizes and looks
    for (const [w, h] of [[1920, 970], [1366, 768]]) {
      await size(w, h);
      await open('tx-1');
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> const s = await ev(ORDER), sf = await ev(FONT), se = await ev(EIGHT);
      //> ok(`B1 at ${w}: the same order, the font on one line, the eight on one line, nothing past the menu's edge`, !!s && J(s.order) === J(['aa', 'eight', 'font', 'more', 'pagesetup', 'sectionsetup']) && !s.over && sf.oneLine && se.tops === 1, { s, sf, se });
      const s = await ev(ORDER), sf = await ev(FONT), se = await ev(ROW3);
      ok(`B1 [successor] at ${w}: the same order, the font on one line, each of the three rows on one line, nothing past the menu's edge`, !!s && J(s.order) === J(['font', 'style', 'lines', 'page', 'headings', 'more', 'settings']) && !s.over && sf.oneLine && rowsFine(se), { s, sf, se });
      await frame(`B-machina-${w}-story`);
      await click(`${BAR} [data-text-fold="more"]`, 700);
      await frame(`B-machina-${w}-more`);
      await click(`${BAR} [data-text-fold="more"]`, 400);
      await open('tx-paper');
      await frame(`B-machina-${w}-paper`);
    }
    for (const theme of ['plateau', 'flux']) {
      await size(2560, 1250);
      await ev(`window.wrizoTheme.set('${theme}'); null`);
      await open('tx-1');
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> const s = await ev(ORDER), t = await ev(AAS);
      const s = await ev(ORDER); await headings(); const t = await ev(AAS);
      const tb = Object.fromEntries((t?.aas || []).map((x) => [x.key, x]));
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> const sizes = theme === 'plateau' ? [40, 30, 24, 19, 19] : [36, 28, 22, 18, 18];
      //> ok(`B2 ${theme}: the same order, the Aa's in her face at ${sizes.join('/')}`, !!s && J(s.order) === J(['aa', 'eight', 'font', 'more', 'pagesetup', 'sectionsetup']) && !s.over && !!t && ['h1', 'h2', 'h3', 'para', 'quote'].every((k, i) => Math.abs(tb[k].size - sizes[i]) <= 1 && tb[k].fam === t.page), { s, t });
      const sizes = theme === 'plateau' ? [40, 30, 24, 19] : [36, 28, 22, 18];
      ok(`B2 [successor] ${theme}: the same order, Headings' four in her face at ${sizes.join('/')}`, !!s && J(s.order) === J(['font', 'style', 'lines', 'page', 'headings', 'more', 'settings']) && !s.over && !!t && ['h1', 'h2', 'h3', 'para'].every((k, i) => Math.abs(tb[k].size - sizes[i]) <= 1 && tb[k].fam === t.page), { s, t });
      await frame(`B-${theme === 'plateau' ? 'arbor' : 'flux'}-2560-story`);
      const words = (await ev(ROWS)).map((r) => r[1]);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> const inner = await ev(`[...document.querySelectorAll('${BAR} [data-text-fold-body="more"] [data-text-fold]')].map((x) => [x.getAttribute('data-text-fold'), (x.querySelector('.reorg-text-fold-word') || x).textContent.trim()])`);
      //> ok(`B12 ${theme}: the same words as Machina: More Tools, Page Settings, Section Settings; Insert Symbol and Tags`,
      //>   J(words) === J(['More Tools', 'Page Settings', 'Section Settings']) && J(inner) === J([['symbols', 'Insert Symbol'], ['tags', 'Tags']]), { words, inner });
      const inner = await ev(`[...document.querySelectorAll('${BAR} [data-text-fold-body="more"] [data-text-fold]')].map((x) => [x.getAttribute('data-text-fold'), (x.querySelector('.reorg-text-fold-word') || x).textContent.trim()])`);
      await settings();
      const under = await ev(`[...document.querySelectorAll('${BAR} [data-text-fold-body="settings"] [data-text-fold]')].slice(0, 3).map((x) => (x.querySelector('.reorg-foot-word') || x).textContent.trim())`);
      ok(`B12 [successor] ${theme}: the same words as Machina: More Tools, Settings; under it Page Settings, Section Settings, Saved Copies; Insert Symbol and Tags`,
        J(words) === J(['More Tools', 'Settings']) && J(under) === J(['Page Settings', 'Section Settings', 'Saved Copies']) && J(inner) === J([['symbols', 'Insert Symbol'], ['tags', 'Tags']]), { words, under, inner });
      await size(1366, 768);
      await open('tx-1');
      const s2 = await ev(ORDER);
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> ok(`B1 ${theme} at 1366: the same order, nothing past the menu's edge`, !!s2 && J(s2.order) === J(['aa', 'eight', 'font', 'more', 'pagesetup', 'sectionsetup']) && !s2.over, s2);
      ok(`B1 [successor] ${theme} at 1366: the same order, nothing past the menu's edge`, !!s2 && J(s2.order) === J(['font', 'style', 'lines', 'page', 'headings', 'more', 'settings']) && !s2.over, s2);
      await frame(`B-${theme === 'plateau' ? 'arbor' : 'flux'}-1366-story`);
    }

    // ---------------------------------------------------------------- B16
    for (const theme of ['machina', 'plateau', 'flux']) {
      const who = theme === 'plateau' ? 'arbor' : theme;
      await ev(`window.wrizoTheme.set(${J(theme)}); null`);
      await size(2560, 1250);
      await open('tx-1');
      const wide = await ev(FIT);
      ok(`B16 ${who} at 2560: every glyph is at least the smallest press, none overlaps another or runs past the menu`, fits(wide) && wide.press >= 27.5, wide);
      await size(1366, 768);
      await open('tx-1');
      // PARKED (EXPORT, Dec 25: at 1366 one side panel stands at a time (#133), so opening the right menu shuts this one and "both open" cannot be: the glyphs read none). As the lines stood, verbatim:
      //   await click('.wz-tutor-grip', 1400);
      //   const both = await ev(FIT);
      //   ok(`B16 ${who} at 1366, both menus open: the same, in the narrow menu; her face still names itself`, fits(both), both);
      //   await frame(`B-${who}-1366-both`);
      //   await click('.wz-tutor-grip', 700);
      const alone = await ev(FIT);
      await click('.wz-tutor-grip', 1400);
      const shut = await ev("!document.querySelector('.wz-sliver[data-open=\"true\"]')");
      ok(`B16 [successor] ${who} at 1366 the same in the laptop's one menu, her face still naming itself; the right menu, opened, shuts this one`, fits(alone) && alone.col <= 321 && shut, { alone, shut });
      await frame(`B-${who}-1366-one`);
      await click('.wz-tutor-grip', 700);
    }

    // ---------------------------------------------------------------- B17
    await size(2560, 1250);
    await ev("window.wrizoTheme.set('machina'); null");
    await open('tx-1');
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const named = await ev(`[...document.querySelectorAll('${BAR} [data-aa-row] button, ${BAR} [data-eight] button')].map((b) => ({ label: b.getAttribute('aria-label') || '', tip: b.getAttribute('data-tip') || '', title: b.getAttribute('title') }))`);
    await headings();
    const named = await ev(`[...document.querySelectorAll('${BAR} [data-row] button, ${BAR} [data-aa-row] button')].map((b) => ({ label: b.getAttribute('aria-label') || '', tip: b.getAttribute('data-tip') || '', title: b.getAttribute('title') }))`);
    const on = await ev(`(() => { const r = document.querySelector('${BAR} [data-eight] button').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    await app.mouseMove(on.x, on.y); await sleep(450);
    const over = await ev("(document.querySelector('[data-ink-pop]') || {}).textContent || null");
    await app.mouseMove(5, 5); await sleep(300);
    await ev(`document.querySelector('${BAR} [data-aa-row] button').focus(); null`);
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await sleep(450);
    const keyed = await ev("({ focus: document.activeElement?.getAttribute('aria-label') || null, tip: (document.querySelector('[data-ink-pop]') || {}).textContent || null })");
    ok('B17 every picture in the menu names itself: to a screen reader, and in the small pop-up under a pointer and under the keyboard\'s focus; no browser tooltip',
      // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
      //> named.length === 14 && named.every((n) => n.label && n.tip === n.label && n.title === null) && over === named[6].label && !!keyed.focus && keyed.tip === keyed.focus, { named, over, keyed });
        named.length >= 23 && named.every((n) => n.label && n.tip === n.label && n.title === null) && over === named[0].label && !!keyed.focus && keyed.tip === keyed.focus, { n: named.length, named: named.filter((x) => !(x.label && x.tip === x.label && x.title === null)), over, first: named[0], keyed });

    // ---------------------------------------------------------------- B11
    await size(2560, 1250);
    await ev("window.wrizoTheme.set('nomad'); null");
    await open('tx-1');
    const n = await ev(`(() => { const b = document.querySelector('${BAR}'); return b ? { menu: b.hasAttribute('data-text-menu'), heads: [...b.querySelectorAll('.wz-sliver-h')].map((h) => h.textContent.trim()).filter(Boolean).slice(0, 3) } : null; })()`);
    // PARKED, NOT DELETED (Fable, Dec 25, 7:19 am: Nomad has the common doors and menus; its old look is ?land=0). It stood as
    //> ok('B11 Nomad keeps today\'s tab', !!n && !n.menu && n.heads.includes('Font'), n);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('B11b [successor] Nomad has the same menu, with no heading in it', !!n && n.menu && n.heads.length === 0, n);
    // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
    //> ok('B11b [successor 2] Nomad has the same menu, its one head Headings', !!n && n.menu && J(n.heads) === J(['Headings']), n);
    ok('B11b [successor 3] Nomad has the same menu, with no small head in it', !!n && n.menu && n.heads.length === 0, n);
    await frame('B-nomad-2560-story');
  });
} catch (e) {
  ok('the run reached its end', false, String(e && e.message || e));
}
console.log(fails ? `\nEXPORT-TEXT-MENU-DEC25 VERIFY: FAIL - ${fails}/${count} failed` : `\nEXPORT-TEXT-MENU-DEC25 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
