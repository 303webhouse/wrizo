// SWITCHING SECTIONS FEELS LIKE ONE DOCUMENT (POLISH; Nick, Dec 2, note B4; Fable, Dec 2, 4:17 pm: "The new Section appears in place, and the Front menu stays open on Sections. Only the footer may arrive late").
// Every frame from the press on is read: the Front menu, the page, the rail and the top row must be where they were, as they were. Read live in each theme on the redesign as it ships (?reorg=1),
// at 1366 x 768 and 1920 x 1080, on a Doc of three Sections in Draft.
//
//   S1  a Section's row pressed: the Front menu stays open on Sections, and the pressed row is the current one
//   S2  in every frame from the press on, the Front menu is open on Sections, where it was and as solid as it was (it never closes, slides or fades in)
//   S3  in every frame, the page, the rail and the top row are where they were and as solid as they were
//   S8  nothing in the menu, the page or the rail starts animating that was not already moving (a menu that unrolls again would not show as moved)
//   S9  no frame is blank (Fable, Dec 2, 5:21 pm): the page always holds one Section's words or the other's, the menu always lists the Sections, the rail always holds its doors
//   S4  the new Section's words are on the page, with her caret in them
//   S5  the same by the line at the Section's foot (Next), with the menu open
//   S6  with the menu shut, the foot's line opens the next Section and leaves the menu shut
//   P1-P5  the same on a screenplay of two Sections (Fable, Dec 2, 6:25 pm): the menu stays open on Sections, no frame of it, the page, the rail or the top row moves, starts animating or is blank, and the new
//          Section's lines are on the page. Where her caret lands there is printed, not judged: a screenplay never took the Section caret (only the prose page does).
//   S7  CONTROL: a Page opened by its address (not her own move) still arrives with the menu shut
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/sections-inplace-dec2.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SIZES = [[1366, 768], [1920, 1080]];
const TEXTS = ['First Section, its own words.', 'Second Section, other words here.', 'Third Section, more of them.'];

// one reading of what must not change: [left, top, width, height] and how solid each thing is
const READ = `(() => {
  const solid = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); o *= parseFloat(s.opacity); if (s.visibility === 'hidden' || s.display === 'none') o = 0; } return Math.round(o * 20) / 20; };
  const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), solid(el)]; };
  return { open: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null, tab: document.getElementById('wz-sliver-tab-parts')?.getAttribute('aria-selected') ?? null,
    anims: [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('.wz-sliver, .mode-page, [data-reorg-rail], .reorg-top')).map((a) => (a.animationName || a.transitionProperty || 'script') + ' on ' + (a.effect.pseudoElement || '') + a.effect.target.outerHTML.slice(0, 200) + ' in ' + String(a.effect.target.parentElement?.className || '')))].filter((x) => !/caret|blink/i.test(x)).sort(),
    words: document.querySelector('.script-sheet') ? [...document.querySelectorAll('.script-sheet .script-el')].map((e) => (e.textContent || '').trim()).join(' | ') : (document.querySelector('.mode-page .forward-only-editor')?.textContent || '').replace(/\u200b/g, '').trim(), rows: document.querySelectorAll('.wz-sliver-panel [data-part-row]').length,
    doors: document.querySelectorAll('[data-reorg-rail] [data-category]').length,
    menu: box('.wz-sliver-panel'), page: box('.mode-page') || box('.script-sheet'), rail: box('[data-reorg-rail]'), top: box('.reorg-top') };
})()`;
// read every frame for 1.6 s, from just before the press
const record = (press) => `(() => { window.__frames = []; const t0 = performance.now(); const read = () => (${READ});
  const tick = () => { window.__frames.push({ t: Math.round(performance.now() - t0), ...read() }); if (performance.now() - t0 < 1600) requestAnimationFrame(tick); };
  const el = document.querySelector(${JSON.stringify(press)}); if (!el) return false; tick(); el.click(); return true; })()`;
const near = (a, b) => (a === null || b === null ? a === b : a.every((v, i) => Math.abs(v - b[i]) <= (i === 4 ? 0.051 : 1)));
const changed = (frames, was, keys) => frames.filter((f) => keys.some((k) => (typeof was[k] === 'object' ? !near(f[k], was[k]) : f[k] !== was[k]))).slice(0, 3);
const STATE = `(() => { const ed = document.querySelector('.forward-only-editor'); const a = document.activeElement; const s = getSelection();
  return { hash: location.hash, text: ed ? ed.innerText.replace(/\\u200b/g, '').trim() : null, caret: !!(a && a.closest && a.closest('.forward-only-editor') && s && s.rangeCount && ed.contains(s.anchorNode)),
    here: document.querySelector('.wz-sliver-panel [data-part-row][aria-current="true"]')?.getAttribute('data-part-row') ?? null, open: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });

  let n = 0;
  const openDoc = async () => {
    const tag = `si${n += 1}`;
    await ev("location.hash = '#/'; null"); await sleep(300);
    const ids = await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Doc ${n}'); const ids = [];
      ${JSON.stringify(TEXTS)}.forEach((t, i) => { const id = '${tag}-' + i; ids.push(id); W.wrizoCreateJournalPage({ id, text: t, createdAt: new Date(Date.now() + i).toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: i });
        localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); });
      W.wrizoFlushNow(); return ids; })()`);
    await ev(`location.hash = '#/page/${ids[0]}'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.mode-page') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
    await sleep(1400);
    return ids;
  };
  const openSections = async () => {
    await ev("(() => { const s = document.querySelector('.wz-sliver'); if (s?.getAttribute('data-open') !== 'true') s?.querySelector('.wz-sliver-grip')?.click(); return true; })()"); await sleep(900);
    await ev("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(900);
  };

  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of THEMES) {
      const tag = `[${name} ${w}]`;
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
      await sleep(600);

      // by a Section's row in the Front menu
      let ids = await openDoc();
      await openSections();
      const was = await ev(READ);
      const pressed = await ev(record(`.wz-sliver-panel [data-part-row="${ids[1]}"]`));
      await sleep(2200);
      const frames = (await ev('window.__frames')) || [];
      const st = await ev(STATE);
      ok(`S1 ${tag}: a Section's row pressed, the Front menu stays open on Sections and that row is the current one`,
        pressed === true && was.open === 'true' && was.tab === 'true' && st.open === 'true' && st.here === ids[1], { pressed, was, st });
      const menuChanged = changed(frames, was, ['open', 'tab', 'menu']);
      ok(`S2 ${tag}: in every frame the Front menu is open on Sections, where it was and as solid`, frames.length > 20 && menuChanged.length === 0, { frames: frames.length, was: { open: was.open, tab: was.tab, menu: was.menu }, first: menuChanged });
      const roomChanged = changed(frames, was, ['page', 'rail', 'top']);
      ok(`S3 ${tag}: in every frame the page, the rail and the top row are where they were and as solid`, frames.length > 20 && !!was.page && !!was.rail && !!was.top && roomChanged.length === 0,
        { frames: frames.length, was: { page: was.page, rail: was.rail, top: was.top }, first: roomChanged });
      // one thing may: the page's own glow, which comes up as her caret arrives, exactly as when she clicks into it (12-studio-chrome.css .mode-page.focused; seen in Flux)
      const moving = frames.map((f) => (f.anims || []).filter((a) => !(was.anims || []).includes(a) && a !== 'box-shadow on mode-page')).flat();
      ok(`S8 ${tag}: nothing starts animating that was not already moving`, frames.length > 20 && moving.length === 0, { was: was.anims, started: [...new Set(moving)] });
      const blank = frames.filter((f) => !TEXTS.includes(f.words) || f.rows !== was.rows || f.doors !== was.doors).slice(0, 3);
      ok(`S9 ${tag}: no frame is blank: one Section's words or the other's on the page, the Sections listed, the rail's doors there`, frames.length > 20 && was.rows === TEXTS.length && was.doors > 0 && blank.length === 0, { rows: was.rows, doors: was.doors, first: blank.map((f) => ({ t: f.t, words: f.words, rows: f.rows, doors: f.doors })) });
      ok(`S4 ${tag}: the new Section's words are on the page, with her caret in them`, st.hash.includes(ids[1]) && st.text === TEXTS[1] && st.caret === true, st);

      // by the line at the Section's foot, with the menu open
      const was2 = await ev(READ);
      const pressed2 = await ev(record(`[data-part-go="${ids[2]}"]`));
      await sleep(2200);
      const frames2 = (await ev('window.__frames')) || [];
      const st2 = await ev(STATE);
      const changed2 = changed(frames2, was2, ['open', 'tab', 'menu', 'page', 'rail', 'top']);
      ok(`S5 ${tag}: by the line at the foot, the same: the next Section in place, the menu still open on Sections`,
        pressed2 === true && st2.text === TEXTS[2] && st2.open === 'true' && st2.here === ids[2] && frames2.length > 20 && changed2.length === 0, { pressed2, st2, was2, first: changed2 });

      // with the menu shut, it stays shut
      ids = await openDoc();
      const shut = await ev(STATE);
      const pressed3 = await ev(record(`[data-part-go="${ids[1]}"]`));
      await sleep(2200);
      const frames3 = (await ev('window.__frames')) || [];
      const st3 = await ev(STATE);
      const blank3 = frames3.filter((f) => !TEXTS.includes(f.words) || !f.page || !f.rail || f.page[4] < 0.9).slice(0, 3);
      ok(`S6 ${tag}: with the menu shut, the foot's line opens the next Section, the menu stays shut, and no frame is blank`,
        shut.open === 'false' && pressed3 === true && st3.text === TEXTS[1] && frames3.length > 20 && frames3.every((f) => f.open !== 'true') && blank3.length === 0, { frames: frames3.length, everyShut: frames3.every((f) => f.open !== 'true'), shut: shut.open, pressed3, st3, first: blank3.map((f) => ({ t: f.t, words: f.words, page: f.page })) });

      // CONTROL: by the address, not her own move
      ids = await openDoc();
      await openSections();
      await ev(`location.hash = '#/page/${ids[1]}'; null`); await sleep(1800);
      const st4 = await ev(STATE);
      ok(`S7 ${tag}: CONTROL: a Page opened by its address arrives with the menu shut, as before`, st4.text === TEXTS[1] && st4.open === 'false', st4);
    }
  }
});

// A SCREENPLAY of two Sections (its own pass, the same readings)
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  const HEADS = ['INT. MILL - DAY', 'EXT. RIVER - NIGHT'];
  let n = 0;
  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of THEMES) {
      const tag = `[${name} ${w} screenplay]`;
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
      await sleep(600);
      const pre = `sp${n += 1}`;
      const ids = await ev(`(() => { const W = window; const set = W.wrizoCreateProject('Film ${n}'); const ids = [];
        ${JSON.stringify(HEADS)}.forEach((head, i) => { const id = '${pre}-' + i; ids.push(id);
          W.wrizoCreateJournalPage({ id, text: head, pageType: 'script', createdAt: new Date(Date.now() + i).toISOString(), origin: 'project', source: 'page', projectId: set.id, orderIndex: i });
          W.wrizoPatchEntry(id, { script: { v: 1, scenes: [{ id: id + 's', heading: { id: id + 's', t: 'scene', text: head }, body: [{ id: id + 'a', t: 'action', text: 'A line in it.' }] }] } }); });
        W.wrizoFlushNow(); return ids; })()`);
      await ev(`location.hash = '#/page/${ids[0]}'; null`);
      await app.waitFor("!!document.querySelector('.script-sheet') && !!document.querySelector('[data-reorg-rail]')", { label: 'the screenplay', timeout: 20000 }).catch(() => {});
      await sleep(1400);
      await ev("(() => { const s = document.querySelector('.wz-sliver'); if (s?.getAttribute('data-open') !== 'true') s?.querySelector('.wz-sliver-grip')?.click(); return true; })()"); await sleep(900);
      await ev("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(900);
      const was = await ev(READ);
      const pressed = await ev(record(`.wz-sliver-panel [data-part-row="${ids[1]}"]`));
      await sleep(2200);
      const frames = (await ev('window.__frames')) || [];
      const st = await ev(`({ hash: location.hash, open: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null,
        here: document.querySelector('.wz-sliver-panel [data-part-row][aria-current="true"]')?.getAttribute('data-part-row') ?? null,
        words: [...document.querySelectorAll('.script-sheet .script-el')].map((e) => (e.textContent || '').trim()).join(' | '),
        caretInScript: !!document.activeElement?.closest?.('.script-sheet') })`);
      console.log(`CARET ${tag}: after the move her caret is ${st.caretInScript ? 'in the screenplay' : 'not in the screenplay'}`);
      ok(`P1 ${tag}: a Section's row pressed, the Front menu stays open on Sections and that row is the current one`, pressed === true && was.open === 'true' && was.tab === 'true' && st.open === 'true' && st.here === ids[1], { pressed, was, st });
      const moved = changed(frames, was, ['open', 'tab', 'menu', 'rail', 'top']);
      ok(`P2 ${tag}: in every frame the menu, the rail and the top row are where they were and as solid`, frames.length > 20 && !!was.menu && !!was.rail && !!was.top && moved.length === 0, { frames: frames.length, was, first: moved });
      const pageMoved = frames.filter((f) => !f.page || !was.page || Math.abs(f.page[0] - was.page[0]) > 1 || Math.abs(f.page[1] - was.page[1]) > 1 || Math.abs(f.page[2] - was.page[2]) > 1 || f.page[4] < 0.9).slice(0, 3);
      ok(`P3 ${tag}: in every frame the page stands where it stood, as wide and as solid (its height is the script's own)`, frames.length > 20 && pageMoved.length === 0, { was: was.page, first: pageMoved });
      const blank = frames.filter((f) => !HEADS.some((x) => (f.words || '').includes(x)) || f.rows !== was.rows || f.doors !== was.doors).slice(0, 3);
      const moving = frames.map((f) => (f.anims || []).filter((a) => !(was.anims || []).includes(a) && a !== 'box-shadow on mode-page')).flat();
      ok(`P4 ${tag}: no frame is blank and nothing starts animating`, frames.length > 20 && was.rows === 2 && was.doors > 0 && blank.length === 0 && moving.length === 0, { rows: was.rows, doors: was.doors, blank: blank.map((f) => ({ t: f.t, words: f.words, rows: f.rows })), started: [...new Set(moving)] });
      ok(`P5 ${tag}: the new Section's lines are on the page`, st.hash.includes(ids[1]) && st.words.includes(HEADS[1]) && !st.words.includes(HEADS[0]), st);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nSECTIONS-INPLACE-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSECTIONS-INPLACE-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
