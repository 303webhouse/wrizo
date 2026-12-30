// THE FRONT MENU'S THREE DOTS OPEN SOMETHING, OR THEY ARE NOT DRAWN (POLISH; Nick, Dec 13: "the phantom three-dot menu"; Fable's order of 3:01 am, step 2: "A ⋯ that opens nothing, or an empty row or
// empty boxed area anywhere, is a bug: mend it, red first"). Measured on the frames job first (Arbor, Machina, Flux, 1366 and 1920): in Draft the foot's dots open a bordered box 26 px high with nothing in it
// (SliverInstrumentRow: the Typewriter fields mount only on Free Write, the Progress fields only where the Session is not Settings'; the reorg's Front menu turns the Session off).
//
//   D1  Draft:    the foot has no dots that open an empty box (no dots at all, or a panel holding at least one control)
//   D2  Revise:   the same
//   D3  the classic Front menu (?reorg=0): the dots are still there and still open the Progress fields (the mend must not take away dots that hold something)
//   D6  Free Write: no dots that open an empty box
//   D4  Draft:    Find still stands at the foot, whole and inside the menu's left margin (the Dec 3 tidy's M7 keeps its meaning without the dots)
//   D5  Draft:    nothing bordered and empty stands anywhere in the open Front menu
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/front-foot-dots-dec13.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
// a real press (a check that presses something first shows a pointer can reach it)
const click = async (app, sel) => {
  const p = await app.evalJs(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.getClientRects().length); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
};
const PANEL = '.wz-sliver-panel';
// the foot, read: are there dots, and what stands in the panel they open
const DOTS = `(() => { const d = document.querySelector('${PANEL} .wz-sliver-instruments-btn'); return d ? { there: true, open: d.getAttribute('aria-expanded') } : { there: false }; })()`;
const OPENED = `(() => { const p = document.querySelector('${PANEL} .wz-sliver-instruments-panel'); if (!p) return { panel: false };
  const r = p.getBoundingClientRect(); return { panel: true, h: Math.round(r.height), controls: p.querySelectorAll('button, input, select, [role=switch], [role=radio]').length, text: (p.textContent || '').trim().slice(0, 60) }; })()`;
// bordered or filled, a real size, and no words, no drawing and no control in it
const EMPTY = `(() => { const panel = document.querySelector('${PANEL}'); if (!panel) return null; const out = [];
  for (const el of panel.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width < 24 || r.height < 12) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const border = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none');
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'; if (!border && !bg) continue;
    if (el.closest('label, button, [role=switch], [role=radio], .wz-cascade-switch') || (el.textContent || '').trim() || el.querySelector('svg, img, canvas, input, textarea, select, button, [contenteditable]') || ['svg', 'img', 'input', 'textarea', 'select', 'button', 'canvas', 'hr'].includes(el.tagName.toLowerCase())) continue;
    out.push((el.getAttribute('class') || el.tagName).slice(0, 60)); }
  return out; })()`;
const FIND = `(() => { const f = document.querySelector('${PANEL} [data-front-find]'), p = document.querySelector('${PANEL}'); if (!f || !p) return null; p.scrollTop = p.scrollHeight; const r = f.getBoundingClientRect(), q = p.getBoundingClientRect();
  return { left: Math.round(r.left - q.left), whole: r.width >= 16 && r.height >= 16 && r.right <= q.right && r.bottom <= q.bottom }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    ['ffd-plateau', 'ffd-flux', 'ffd-machina'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);

  const open = async (theme, id, mode, reorg = '1') => {
    await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); history.replaceState(null, '', '/?reorg=${reorg}#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1200);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and every reading below was of a shut one), verbatim:
    //> await click(app, '.wz-sliver-grip'); await sleep(900);
    //> if (reorg === '1') { await click(app, '#wz-sliver-tab-text'); await sleep(600); }
    if (reorg === '1') await menuAt(app, 'left', 'text'); else { await click(app, '.wz-sliver-grip'); await sleep(900); }
  };
  // the dots, if they are drawn: press them and read what stands in the panel
  const pressDots = async () => {
    const d = await ev(DOTS);
    if (!d.there) return { drawn: false };
    await click(app, `${PANEL} .wz-sliver-instruments-btn`); await sleep(700);
    return { drawn: true, opened: await ev(OPENED) };
  };

  for (const [theme, name] of THEMES) {
    const id = `ffd-${theme}`;
    await open(theme, id, 'drafting');
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
    //> const find = await ev(FIND), topFind = await ev("(() => { const e = document.querySelector('[data-top-search]'), r = e?.getBoundingClientRect(); return { foot: !!document.querySelector('.wz-sliver-panel [data-front-find]'), door: !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible' }; })()");
    const find = await ev(FIND), topFind = await ev("(() => { const e = document.querySelector('[data-rail-search]'), r = e?.getBoundingClientRect(); return { foot: !!document.querySelector('.wz-sliver-panel [data-front-find]'), door: !!r && r.width >= 16 && r.height >= 16 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && getComputedStyle(e).visibility === 'visible' }; })()");
    console.log('PROBE ' + name + ' ' + JSON.stringify(await ev("(() => { const all = [...document.querySelectorAll('[data-rail-search]')]; return { n: all.length, e: all.map((e) => { const r = e.getBoundingClientRect(); let p = e, hid = null; while (p && !hid) { const c = getComputedStyle(p); if (c.visibility !== 'visible' || c.display === 'none') hid = String(p.className).slice(0, 90) + ' ' + c.visibility + ' ' + c.display; p = p.parentElement; } return { r: [r.left, r.top, r.width, r.height].map(Math.round), op: getComputedStyle(e).opacity, up: e.parentElement.className, hid }; }), rail: !!document.querySelector('.wz-reorg-rail'), writing: document.documentElement.getAttribute('data-wz-writing'), w: innerWidth, h: innerHeight, front: !!document.querySelector('.wz-sliver-panel') }; })()")));
    console.log('PROBE2 ' + name + ' ' + JSON.stringify(await ev("(() => { const e = document.querySelector('[data-rail-search]'); const hits = []; const walk = (rules, cond) => { for (const r of rules) { if (r.media) { if (matchMedia(r.media.mediaText).matches) walk(r.cssRules, cond); continue; } if (r.style && r.style.visibility) { let p = e; let depth = 0; while (p && depth < 6) { try { if (p.matches(r.selectorText)) { hits.push({ up: depth, v: r.style.visibility, s: r.selectorText.slice(0, 260) }); break; } } catch (x) {} p = p.parentElement; depth += 1; } } if (r.cssRules) walk(r.cssRules, cond); } }; for (const s of document.styleSheets) { try { walk(s.cssRules); } catch (x) {} } const attrs = (n) => n ? [...n.attributes].map((a) => a.name + '=' + a.value.slice(0, 40)).join(' | ') : null; const others = [...document.querySelectorAll('.wz-reorg-rail .wz-strip-item')].map((x) => getComputedStyle(x).visibility[0]).join(''); return { others, inline: e.getAttribute('style'), rail: attrs(e.closest('.wz-reorg-rail')), root: attrs(document.documentElement).slice(0, 600), hits: hits.filter((h) => h.v !== 'visible').slice(0, 8) }; })()")));
    const draft = await pressDots();
    const draftEmpty = await ev(EMPTY);
    ok(`D1 [${name}] Draft: no dots that open an empty box`, !draft.drawn || (draft.opened.panel && draft.opened.controls > 0), draft);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the magnifier at the menu's foot is gone (Fable, Dec 25, 1:58 am); finding is one box, from the top row or Ctrl + K (piece J)), verbatim:
    //> ok(`D4 [${name}] Draft: Find stands at the foot, whole, inside the left margin`, !!find && find.whole && find.left >= 8 && find.left <= 24, find);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search left it for the rail, right under the way home). The old line, verbatim:
    //> ok(`D4 [successor] [${name}] Draft: no Find at the menu's foot, and its one door stands in the top row, whole`, find === null && topFind.door && !topFind.foot, { find, topFind });
    ok(`D4 [successor] [${name}] Draft: no Find at the menu's foot, and its one door stands in the rail, whole`, find === null && topFind.door && !topFind.foot, { find, topFind });
    // the box check reads the menu AFTER the dots were pressed (if they are drawn): nothing bordered and empty stands in it
    ok(`D5 [${name}] Draft: no bordered, empty area stands in the open Front menu`, Array.isArray(draftEmpty) && draftEmpty.length === 0, draftEmpty);

    await open(theme, id, 'revise');
    const revise = await pressDots();
    ok(`D2 [${name}] Revise: no dots that open an empty box`, !revise.drawn || (revise.opened.panel && revise.opened.controls > 0), revise);

    await open(theme, id, 'journal');
    const fw = await pressDots();
    ok(`D6 [${name}] Free Write: no dots that open an empty box`, !fw.drawn || (fw.opened.panel && fw.opened.controls > 0), fw);

    await open(theme, id, 'drafting', '0');
    const classic = await pressDots();
    ok(`D3 [${name}] the classic Front menu (?reorg=0): the dots still open the Progress fields`, classic.drawn && classic.opened.panel && classic.opened.controls > 0, classic);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFRONT-FOOT-DOTS-DEC13 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFRONT-FOOT-DOTS-DEC13 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
