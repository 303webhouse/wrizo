// THE FRONT MENU'S TEXT TAB, TIDIED (POLISH; Nick, Dec 2, notes A10 and C4; Fable, Dec 2, 4:17 pm item 3: "superscript and subscript look different; one case for the headings; no lone 'H' row; no stray '·';
// names on the four COMMANDS icons; no empty '···' row or blank box"). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768, on a Draft Page.
//
//   M1  x² and x₂ read as two things: the raised 2 stands above the lowered one
//   M2  the folds' words (Paragraph, More) are drawn as the sections' headings are
//   M3  no row of its own for "H": the picker holds P to H3, and on a heading line the + and - join that row
//   M4  the block quote has a drawn mark, not a bare character that reads as a stray dot
//   M5  the four commands are drawings alone, each named to a screen reader (Nick's rule, Dec 4: icons before words; the pop-up that names each is read by sweep-icons-dec5)
//   M6  Find stands at the foot of the menu with nothing blank below it (Dec 13: the three dots are drawn only where they open something; first read: Find and the dots sharing one line)
//   M7  at that foot, Find stands inside the menu's left margin and whole, and the three dots at its right (seen in the first frames: Find ran into the edge and the dots stood mid-foot)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/front-menu-dec3.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
// a real press (Fable's rule: a check that presses something first shows a pointer can reach it)
const click = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
};
const PANEL = '.wz-sliver-panel';

const SUPSUB = `(() => { const a = document.querySelector('${PANEL} [data-style-pick="sup"] sup'), b = document.querySelector('${PANEL} [data-style-pick="sub"] sub'); if (!a || !b) return null;
  const m = (el) => { const r = el.getBoundingClientRect(); return Math.round((r.top + r.height / 2) * 10) / 10; }; return { sup: m(a), sub: m(b) }; })()`;
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The folds, the heading row and the four Actions were the old tab's.) As it stood, verbatim:
// const HEADS = `(() => { const look = (el) => { if (!el) return null; const s = getComputedStyle(el); return [s.textTransform, s.fontVariantCaps, s.fontFamily, s.fontSize, s.letterSpacing].join(' | '); };
//   const section = [...document.querySelectorAll('${PANEL} .wz-sliver-section > .wz-sliver-h')][0];
//   const fold = (k) => document.querySelector('${PANEL} [data-text-fold="' + k + '"] > span:first-child');
//   return { section: look(section), paragraph: look(fold('paragraph')), more: look(fold('more')) }; })()`;
// const PARA = `(() => { const f = document.querySelector('${PANEL} [data-text-fold-body="paragraph"]'); if (!f) return null;
//   const buttons = [...f.querySelectorAll('button')]; const top = (b) => Math.round(b.getBoundingClientRect().top);
//   const pick = f.querySelector('[data-para-pick="h1"]'); const q = buttons.find((b) => /quote/i.test(b.getAttribute('title') || ''));
//   return { loneH: buttons.filter((b) => (b.textContent || '').trim() === 'H').length,
//     steps: buttons.filter((b) => ['+', '\\u2212'].includes((b.textContent || '').trim())).map((b) => Math.abs(top(b) - top(pick))),
//     quoteDrawn: !!q && !!q.querySelector('svg') && (q.textContent || '').trim() === '' }; })()`;
// const COMMANDS = `[...document.querySelectorAll('${PANEL} .wz-actions .wz-action-btn')].map((b) => { const w = [...b.querySelectorAll('span')].map((s) => s).find((s) => (s.textContent || '').trim()); const r = w ? w.getBoundingClientRect() : null;
//   return { says: w ? w.textContent.trim() : '', label: b.getAttribute('aria-label'), seen: !!r && r.width > 8 && r.height > 6 && r.right <= b.getBoundingClientRect().right + 1 }; })`;
const HEADS = `(() => { const look = (el) => { if (!el) return null; const s = getComputedStyle(el); return [s.textTransform, s.fontVariantCaps, s.fontFamily, s.fontSize, s.letterSpacing].join(' | '); };
  const section = [...document.querySelectorAll('${PANEL} .wz-sliver-section > .wz-sliver-h')][0];
  const fold = (k) => document.querySelector('${PANEL} [data-text-fold="' + k + '"] > span:first-child');
  return { section: look(section), tags: look(fold('tags')), more: look(fold('more')) }; })()`;
const PARA = `(() => { const f = document.querySelector('${PANEL} [data-v2-format]'); if (!f) return null;
  const buttons = [...f.querySelectorAll('button')]; const top = (b) => Math.round(b.getBoundingClientRect().top);
  const style = f.querySelector('[data-v2-style]'); const q = f.querySelector('[data-v2-more-row] [data-format-glyph="quote"]');
  return { loneH: buttons.filter((b) => (b.textContent || '').trim() === 'H').length,
    steps: [...f.querySelectorAll('[data-heading-step]')].map((b) => (b.closest('[data-v2-lit]') ? Math.abs(top(b) - top(style)) : 999)),
    quoteDrawn: !!q && !!q.querySelector('svg') && (q.textContent || '').trim() === '' }; })()`;
const COMMANDS = `[...document.querySelectorAll('${PANEL} [data-v2-icons] [data-action]')].map((b) => ({ says: (b.textContent || '').trim(), label: b.getAttribute('aria-label'), icon: !!b.querySelector('svg') }))`;
// the foot's reading, dots optional since Dec 13 (they are not drawn where they open nothing). The line as it stood is kept in git history (085f10b14's parent).
const FOOT = `(() => { const find = document.querySelector('${PANEL} [data-front-find]'), panel = document.querySelector('${PANEL}'); if (!find || !panel) return { find: !!find };
  const p = panel.getBoundingClientRect(); const fr = find.getBoundingClientRect();
  return { find: true, dots: !!document.querySelector('${PANEL} .wz-sliver-instruments-btn'), findLeft: Math.round(fr.left - p.left), findBottom: Math.round(p.bottom - fr.bottom), scrolls: panel.scrollHeight - panel.clientHeight }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    ['fm-plateau', 'fm-flux', 'fm-machina'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, name] of THEMES) {
    await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone. This file reads the old Text tab's folds, its heading row and its four Actions. It opens with ?textv2=0 now, the way back, where that tab is still drawn; its checks are unchanged, and the new tab's own are in text-v2-dec13.mjs). The line as it stood, verbatim:
// await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-fm-${theme}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fm-${theme}'); null`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The address.) As it stood, verbatim:
//     await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-fm-${theme}', 'drafting'); history.replaceState(null, '', '/?reorg=1&textv2=0#/page/fm-${theme}'); null`);
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-fm-${theme}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fm-${theme}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1200);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu), verbatim:
    //> await click(app, '.wz-sliver-grip'); await sleep(900);
    //> await click(app, '#wz-sliver-tab-text'); await sleep(600);
    await menuAt(app, 'left', 'text');

    // a long tab (Machina's) is read at its end: the foot stands there
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): no headings, no Find (Search holds it), no command icons; the style picker is the row of Aa's and Page Settings a row at the foot). As the lines stood, verbatim:
    //   await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = p.scrollHeight; return true; })()"); await sleep(300);
    //   const foot = await ev(FOOT);
    //   // SUPERSEDED (POLISH, Dec 13: the three dots draw only where they open something; on a Draft Page they open nothing, so they are not drawn; front-foot-dots-dec13.mjs). As it stood, verbatim:
    //   //  ok(`M6 [${name}]: Find and the three dots share one line at the foot of the menu, nothing blank below`, foot.find && foot.dots && foot.apart <= 6 && foot.below <= 24, foot);
    //   ok(`M6 [successor] [${name}]: Find stands at the foot with nothing blank below it`, foot.find && foot.findBottom >= 4 && foot.findBottom <= 40, foot);
    //   // SUPERSEDED (same reason). As it stood, verbatim:
    //   //  ok(`M7 [${name}]: Find stands inside the left margin and whole, the three dots at the right`, foot.find && foot.findLeft >= 8 && foot.findLeft <= 24 && foot.findBottom >= 4 && foot.dotsRight >= 4 && foot.dotsRight <= 28, foot);
    //   ok(`M7 [successor] [${name}]: Find stands inside the left margin and whole`, foot.find && foot.findLeft >= 8 && foot.findLeft <= 24 && foot.findBottom >= 4, foot);
    //   await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = 0; return true; })()"); await sleep(200);
    //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. More is opened first.) As it stood, verbatim:
    //   //     const ss = await ev(SUPSUB);
    //   //     ok(`M1 [${name}]: x² and x₂ read as two things`, !!ss && ss.sub - ss.sup >= 3, ss);
    //   //     const heads = await ev(HEADS);
    //   //     ok(`M2 [${name}]: the folds' words are drawn as the sections' headings`, !!heads.section && heads.paragraph === heads.section && heads.more === heads.section, heads);
    //   //
    //   //     await click(app, `${PANEL} [data-text-fold="paragraph"]`); await sleep(500);
    //   const heads = await ev(HEADS);
    //   ok(`M2 [successor] [${name}]: the folds' words (More, Tags) are drawn as the sections' headings`, !!heads.section && heads.tags === heads.section && heads.more === heads.section, heads);
    //   // x², x₂ and the quote are under More in a narrow menu
    //   await click(app, `${PANEL} [data-text-fold="more"]`); await sleep(500);
    //   const ss = await ev(SUPSUB);
    //   ok(`M1 [${name}]: x² and x₂ read as two things`, !!ss && ss.sub - ss.sup >= 3, ss);
    //   const plain = await ev(PARA);
    //   // her caret into the line, then a heading: the two steps come
    //   await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToStart(); return true; })()");
    //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The picker is a menu now.) As it stood, verbatim:
    //   //     await click(app, `${PANEL} [data-para-pick="h2"]`); await sleep(700);
    //   //     const headed = await ev(PARA);
    //   //     ok(`M3 [${name}]: no row of its own for "H"; the + and - show only on a heading line, in the picker's row`,
    //   await click(app, `${PANEL} [data-v2-style]`); await sleep(400);
    //   await click(app, `${PANEL} [data-para-pick="h2"]`); await sleep(700);
    //   const headed = await ev(PARA);
    //   ok(`M3 [successor] [${name}]: no "H" button; the + and - show only on a heading line, in the lit box`,
    //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The box may wrap; what is read is that the two are in it.) As it stood, verbatim:
    //   //       !!plain && plain.loneH === 0 && plain.steps.length === 0 && headed.loneH === 0 && headed.steps.length === 2 && headed.steps.every((d) => d <= 6), { plain, headed });
    //     !!plain && plain.loneH === 0 && plain.steps.length === 0 && headed.loneH === 0 && headed.steps.length === 2 && headed.steps.every((d) => d < 999), { plain, headed });
    //   ok(`M4 [${name}]: the block quote has a drawn mark`, !!plain && plain.quoteDrawn === true, plain);
    //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The picker is a menu now.) As it stood, verbatim:
    //   //     await click(app, `${PANEL} [data-para-pick="para"]`); await sleep(500);
    //   //
    //   //     const cmds
    //   await click(app, `${PANEL} [data-v2-style]`); await sleep(400);
    //   await click(app, `${PANEL} [data-para-pick="para"]`); await sleep(500);

    //   const cmds = await ev(COMMANDS);
    //   // SUPERSEDED (Fable, Dec 4, 8:32 pm: the Text tab's Actions lose their words; Nick's rule, icons before words). As it stood, verbatim:
    //   //  ok(`M5 [${name}]: the four commands wear their names`, cmds.length === 4 && cmds.every((c) => c.seen && c.says === c.label), cmds);
    //   // SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. They are the new tab's icons.) As it stood, verbatim:
    //   //     ok(`M5 [successor] [${name}]: the four commands are drawings alone, each named`, cmds.length === 4 && cmds.every((c) => c.says === '' && !!c.label), cmds);
    //   ok(`M5 [successor 2] [${name}]: the four icons are drawings alone, each named`, cmds.length === 4 && cmds.every((c) => c.icon && c.says === '' && !!c.label), cmds);
    const MENU = `(() => { const p = document.querySelector('${PANEL}'), m = p && p.querySelector('[data-text-menu]'); if (!m) return null;
      const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; const pr = p.getBoundingClientRect();
      const rows = [...m.querySelectorAll('[data-text-foot] > .reorg-text-fold > .reorg-foot-row')].filter(vis);
      return { keys: rows.map((r) => r.dataset.textFold), left: rows.map((r) => Math.round(r.getBoundingClientRect().left - pr.left)), over: rows.filter((r) => r.getBoundingClientRect().right > pr.right + 0.5).length,
        below: rows.length ? Math.round(pr.bottom - rows[rows.length - 1].getBoundingClientRect().bottom) : null,
        look: rows.map((r) => { const s = getComputedStyle(r.querySelector('.reorg-foot-word')); return [s.textTransform, s.fontVariantCaps, s.fontFamily.split(',')[0], s.fontSize, s.fontWeight].join(' | '); }),
        heads: [...m.querySelectorAll('.wz-sliver-h')].filter(vis).length, find: [...p.querySelectorAll('[data-front-find]')].filter(vis).length,
        icons: [...p.querySelectorAll('[data-action="header-footer"], [data-action="forward-lock"], [data-action="copy"], [data-action="delete"]')].filter(vis).length }; })()`;
    const STEPS = `(() => { const m = document.querySelector('${PANEL} [data-text-menu]'); if (!m) return null; const vis = (e) => e.getClientRects().length > 0;
      const q = m.querySelector('[data-aa-row] [data-format-glyph="quote"]'), qw = q && q.querySelector('.reorg-aa-word');
      return { loneH: [...m.querySelectorAll('button')].filter((b) => (b.textContent || '').trim() === 'H').length, steps: [...m.querySelectorAll('[data-heading-step]')].filter(vis).length,
        quote: qw ? { word: qw.textContent.trim(), italic: getComputedStyle(qw).fontStyle } : null }; })()`;
    await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = p.scrollHeight; return true; })()"); await sleep(300);
    const menu = await ev(MENU);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok(`M6 [successor 3] [${name}]: the foot's rows stand at the bottom with nothing blank below, and no Find in the menu`, !!menu && menu.find === 0 && menu.keys.includes('more') && menu.keys.includes('pagesetup') && menu.below >= 0 && menu.below <= 40, menu);
    ok(`M6 [successor 4] [${name}]: the foot's rows (More Tools, Settings) stand at the bottom with nothing blank below, and no Find in the menu`, !!menu && menu.find === 0 && menu.keys.includes('more') && menu.keys.includes('settings') && menu.below >= 0 && menu.below <= 40, menu);
    ok(`M7 [successor 3] [${name}]: the foot's rows stand on one left edge, inside the menu and whole`, !!menu && menu.keys.length >= 2 && menu.left.every((x) => x >= 4 && x <= 32 && Math.abs(x - menu.left[0]) <= 1) && menu.over === 0, menu);
    // NOMAD's own lines for piece J (the magnifier gone) stand beside these two:
    const foot = await ev(FOOT);
    // SUPERSEDED (POLISH, Dec 13: the three dots draw only where they open something; on a Draft Page they open nothing, so they are not drawn; front-foot-dots-dec13.mjs). As it stood, verbatim:
    //  ok(`M6 [${name}]: Find and the three dots share one line at the foot of the menu, nothing blank below`, foot.find && foot.dots && foot.apart <= 6 && foot.below <= 24, foot);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the magnifier at the menu's foot is gone (Fable, Dec 25, 1:58 am); finding is one box, from the top row or Ctrl + K (piece J)), verbatim:
    //> ok(`M6 [successor] [${name}]: Find stands at the foot with nothing blank below it`, foot.find && foot.findBottom >= 4 && foot.findBottom <= 40, foot);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
    //> const topFind = await ev("(() => { const e = document.querySelector('[data-top-search]'), r = e?.getBoundingClientRect(); return { foot: !!document.querySelector('.wz-sliver-panel [data-front-find]'), door: !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible' }; })()");
    // SUCCESSOR (FIX; Fable, Dec 30, 11:21: the open Front menu lies over the rail and the rail goes out of sight under it (Nick, Nov 25), so Search's door is looked for with the menu shut). The old line, verbatim:
    //> const topFind = await ev("(() => { const e = document.querySelector('[data-rail-search]'), r = e?.getBoundingClientRect(); return { foot: !!document.querySelector('.wz-sliver-panel [data-front-find]'), door: !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible' }; })()");
    const inMenu = await ev("!!document.querySelector('.wz-sliver-panel [data-front-find]')");
    await click(app, '#wz-sliver-tab-text'); await sleep(700);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const topFind = { foot: inMenu, door: await ev("(() => { const e = document.querySelector('[data-rail-search]'), r = e?.getBoundingClientRect(); return !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible'; })()") };
    const topFind = { foot: inMenu, door: await ev("(() => { const e = document.querySelector('.wz-rail-more'), r = e?.getBoundingClientRect(); return !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible' && !document.querySelector('[data-rail-search]'); })()") };
    await menuAt(app, 'left', 'text');
    ok(`M6 [successor 2] [${name}]: no Find at the menu's foot`, foot.find === false && !topFind.foot, { foot, topFind });
    // SUPERSEDED (same reason). As it stood, verbatim:
    //  ok(`M7 [${name}]: Find stands inside the left margin and whole, the three dots at the right`, foot.find && foot.findLeft >= 8 && foot.findLeft <= 24 && foot.findBottom >= 4 && foot.dotsRight >= 4 && foot.dotsRight <= 28, foot);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the magnifier at the menu's foot is gone (Fable, Dec 25, 1:58 am); finding is one box, from the top row or Ctrl + K (piece J)), verbatim:
    //> ok(`M7 [successor] [${name}]: Find stands inside the left margin and whole`, foot.find && foot.findLeft >= 8 && foot.findLeft <= 24 && foot.findBottom >= 4, foot);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
    //> ok(`M7 [successor 2] [${name}]: its one door stands in the top row, whole`, topFind.door, topFind);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> ok(`M7 [successor 2] [${name}]: its one door stands in the rail, whole`, topFind.door, topFind);
    ok(`M7 [successor 2] [${name}]: Search's door is the rail's three dots, whole`, topFind.door, topFind);
    await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = 0; return true; })()"); await sleep(200);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok(`M2 [successor 2] [${name}]: no headings; the foot's rows are drawn alike, in Title Case`, !!menu && menu.heads === 0 && menu.look.length >= 2 && menu.look.every((l) => l === menu.look[0] && l.startsWith('none | normal')), menu);
    // SUCCESSOR (FIX; Nick, Dec 30: the Text menu laid anew; Headings is a shut row under her marks, not a small head). The old line, verbatim:
    //> ok(`M2 [successor 3] [${name}]: one head, Headings; the foot's rows are drawn alike, in Title Case`, !!menu && menu.heads === 1 && menu.look.length >= 2 && menu.look.every((l) => l === menu.look[0] && l.startsWith('none | normal')), menu);
    ok(`M2 [successor 4] [${name}]: no small head; the foot's rows are drawn alike, in Title Case`, !!menu && menu.heads === 0 && menu.look.length >= 2 && menu.look.every((l) => l === menu.look[0] && l.startsWith('none | normal')), menu);
    await click(app, `${PANEL} [data-text-fold="more"]`); await sleep(500);
    const ss = await ev(SUPSUB);
    ok(`M1 [${name}]: x² and x₂ read as two things`, !!ss && ss.sub - ss.sup >= 3, ss);
    const plain = await ev(STEPS);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToStart(); return true; })()");
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). The Aa's stand under Headings, shut as the menu comes: it is opened first, as she would. As it stood, verbatim:
    //> await click(app, `${PANEL} [data-aa-row] [data-para-pick="h2"]`); await sleep(700);
    await click(app, `${PANEL} [data-text-fold="headings"]`); await sleep(400);
    await click(app, `${PANEL} [data-aa-row] [data-para-pick="h2"]`); await sleep(700);
    const headed = await ev(STEPS);
    ok(`M3 [successor 2] [${name}]: no "H" button; the + and - show only on a heading line, among More Tools`, !!plain && !!headed && plain.loneH === 0 && plain.steps === 0 && headed.loneH === 0 && headed.steps === 2, { plain, headed });
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Marks alone: the quote is its own named sign in the third row. As it stood, verbatim:
    //> ok(`M4 [successor] [${name}]: the block quote is the quoted "Aa" in italic among the Aa's, not a bare mark`, !!plain && !!plain.quote && plain.quote.word.includes('Aa') && plain.quote.italic === 'italic', plain);
    const sign = await ev(`(() => { const b = document.querySelector('${PANEL} [data-row="page"] button[aria-label="Quote"]'); return b ? { drawn: !!b.querySelector('svg'), words: (b.textContent || '').trim(), tip: b.getAttribute('data-tip') } : null; })()`);
    ok(`M4 [successor 2] [${name}]: the block quote is a sign in the third row, named "Quote"`, !!sign && sign.drawn && sign.words === '' && sign.tip === 'Quote', sign);
    await click(app, `${PANEL} [data-aa-row] [data-para-pick="para"]`); await sleep(500);

    ok(`M5 [successor 3] [${name}]: the Text menu draws no command icons`, !!menu && menu.icons === 0, menu);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFRONT-MENU-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFRONT-MENU-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
