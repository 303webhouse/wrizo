// nomad-tabtip-live.mjs - NOMAD'S TAB NAMES COME OUT AS A POP-UP (Fable, Dec 4, 9:17 pm: "Nomad's mode and menu tabs growing a word on hover: yes, the rail's pop-up instead"; the head's
// "Icons before words": "Every icon-only item names itself in a small pop-up on hover and on keyboard focus ... Nothing changes shape or grows a word on hover").
// A fresh device asks for Nomad, takes a Page, and every gesture is real input (CDP mouse, keys and touch), read from what is on screen:
//   T0       at rest: Nomad, the mode she is in drawn as its glyph alone, no pop-up.
//   T1-T2    a pointer on it: one pop-up beside it, inside the window, saying its name; the tab neither moves nor grows; the pop-up wears no box and takes no press.
//   T3-T5    it goes when the pointer leaves, on Esc and on a press (T4b: Esc out of her page lands on her mode, which names itself, and the next Esc takes it).
//   T6       each mode shown names itself, and its pop-up covers no mode.
//   (T1, T6: 'beside' was above or below; since N1c it may be to the side, level with it: near() below)
//   T7       keyboard focus brings it out; focus gone, it goes.
//   T8-T9    each tab of the Front menu and of the Back menu names itself, inside the window.
//   T10      a finger's tap brings none.
//   T11      another theme (read back from <html>) gets none of Nomad's.
// Run: node scripts/harness/nomad-tabtip-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const PAGE = 'nomad-tabtip';
const ED = '.forward-only-editor';
const CURRENT = ".desk-mode-strip > .desk-mode-tab[aria-selected='true']";
// the name a button carries: its text, without anything hidden from a screen reader (the Boards switch's arrow)
const WORD = "const wordOf = (el) => [...el.childNodes].filter((n) => !(n.nodeType === 1 && n.getAttribute('aria-hidden') === 'true')).map((n) => n.textContent).join('').trim();";
const TIPS = `(() => [...document.querySelectorAll('.wz-rail-tip[data-nomad-tip]')].map((t) => { const b = t.getBoundingClientRect(), s = getComputedStyle(t);
  return { text: t.textContent.trim(), x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, seen: s.visibility === 'visible' && s.display !== 'none' && Number(s.opacity) > 0.5 && b.width > 8 && b.height > 8,
    inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, hidden: t.getAttribute('aria-hidden'), press: s.pointerEvents, border: s.borderTopWidth, shadow: s.boxShadow, bg: s.backgroundColor, color: s.color }; }))()`;
const tabState = (sel) => `(() => { ${WORD} const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const b = el.getBoundingClientRect(); const hit = b.width ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) : null;
  return { word: wordOf(el), size: getComputedStyle(el).fontSize, x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, reach: !!(hit && el.contains(hit)) }; })()`;
const apart = (a, b) => a.r <= b.x + 0.5 || a.x >= b.r - 0.5 || a.b <= b.y + 0.5 || a.y >= b.b - 0.5;
// PARKED, NOT DELETED (N1c, Nick's C, picture 03b: the modes stand in a column at the window's right edge, and the word comes out to the LEFT of the one under the pointer, level with it). The former, verbatim:
//> const near = (tip, tab) => Math.max(0, tip.y - tab.b, tab.y - tip.b) <= 14 && Math.min(tip.r, tab.r) > Math.max(tip.x, tab.x);
const above = (tip, tab) => Math.max(0, tip.y - tab.b, tab.y - tip.b) <= 14 && Math.min(tip.r, tab.r) > Math.max(tip.x, tab.x);
// its successor: above or below it as before, or to its side, within 14 px and level with it (sharing some of its height)
const near = (tip, tab) => above(tip, tab) || (Math.max(0, tip.x - tab.r, tab.x - tip.r) <= 14 && Math.min(tip.b, tab.b) > Math.max(tip.y, tab.y));

await withHarness(async (app) => {
  const tips = () => app.evalJs(TIPS);
  const tab = (sel) => app.evalJs(tabState(sel));
  const over = async (sel) => { const t = await tab(sel); if (!t || !t.reach) return null; await app.mouseMove(Math.round(t.x + t.w / 2), Math.round(t.y + t.h / 2)); await sleep(250); return t; };
  const press = async (sel) => { const t = await over(sel); if (!t) return false; const x = Math.round(t.x + t.w / 2), y = Math.round(t.y + t.h / 2); await app.mouseDown(x, y); await sleep(50); await app.mouseUp(x, y); await sleep(500); return true; };
  const away = async () => { await app.mouseMove(683, 300); await sleep(250); };
  const reset = async () => { await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(500); };
  // each tab matched by `list` names itself in a pop-up beside it, inside the window
  const nameEach = async (list, covers) => {
    const ids = await app.evalJs(`[...document.querySelectorAll(${JSON.stringify(list)})].map((el, i) => { el.setAttribute('data-tt', ${JSON.stringify(list.length + '-')} + i); const b = el.getBoundingClientRect(); return b.width ? el.getAttribute('data-tt') : null; }).filter(Boolean)`);
    const out = [];
    for (const id of ids) {
      await away();
      const t = await over(`[data-tt="${id}"]`);
      const up = await tips();
      const rects = covers ? await app.evalJs(`[...document.querySelectorAll(${JSON.stringify(list)})].map((el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom, w: b.width }; }).filter((r) => r.w)`) : [];
      // PARKED (TRUST, Dec 18; a tab that DRAWS its word needs no pop-up, as tabTip.ts says: Nomad's Notes tab is a word, Nick's rule Dec 16, a place with no glyph of his stays a word). The former, verbatim:
      //> out.push({ word: t?.word ?? null, got: up.map((u) => u.text).join('|'), ok: !!t && !!t.word && t.size === '0px' && up.length === 1 && up[0].text === t.word && up[0].seen && up[0].inside && near(up[0], t) && rects.every((r) => apart(up[0], r)) });
      const named = !!t && !!t.word && t.size === '0px' && up.length === 1 && up[0].text === t.word && up[0].seen && up[0].inside && near(up[0], t) && rects.every((r) => apart(up[0], r));
      const drawn = !!t && !!t.word && !covers && t.size !== '0px' && parseFloat(t.size) >= 9 && up.length === 0 && t.w > 8 && t.reach;   // its word is on screen, and no pop-up says it twice
      out.push({ word: t?.word ?? null, got: up.map((u) => u.text).join('|'), drawn, ok: named || drawn });
    }
    await away();
    return out;
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: PAGE, text: 'The morning light came in low across the table, and she began to write.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.waitFor("!!document.querySelector('.nomad-here') && !!document.querySelector('.desk-mode-tab[aria-selected=\"true\"]')", { label: 'the mode strip and the cairn', timeout: 12000 });
  await sleep(1600);
  await away();

  const theme = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  const rest = await tab(CURRENT);
  let up = await tips();
  ok('T0 at rest: Nomad, the mode she is in is reachable and drawn as its glyph alone, and no pop-up', theme === 'nomad' && !!rest && rest.reach && !!rest.word && rest.size === '0px' && up.length === 0, JSON.stringify({ theme, rest, up }));

  await over(CURRENT);
  up = await tips();
  const held = await tab(CURRENT);
  ok('T1 a pointer on it brings one pop-up beside it, inside the window, with its name; the tab neither moves nor grows', up.length === 1 && up[0].text === rest?.word && up[0].seen && up[0].inside && up[0].hidden === 'true' && near(up[0], rest) && apart(up[0], rest) && !!held && held.size === '0px' && Math.abs(held.w - rest.w) < 0.5 && Math.abs(held.x - rest.x) < 0.5 && Math.abs(held.y - rest.y) < 0.5, JSON.stringify({ up, rest, held }));
  const ground = await app.evalJs("(() => { const d = document.createElement('div'); d.style.cssText = 'background:var(--nomad-ground);color:var(--nomad-ink)'; document.body.appendChild(d); const s = getComputedStyle(d), o = { bg: s.backgroundColor, color: s.color }; d.remove(); return o; })()");
  // PARKED, NOT DELETED (L99, Fable, Dec 20, 9:47 am: "The word beside a glyph is a label, not a pop-up: no box behind it"; a fill of the ground's colour is a box over the sky's gradient; the successor reads no fill at all), verbatim:
  //>ok('T2 the pop-up wears no box: no border, no shadow, ink on the ground\'s own colour; and it takes no press', up.length === 1 && up[0].border === '0px' && up[0].shadow === 'none' && up[0].bg === ground.bg && up[0].color === ground.color && up[0].press === 'none', JSON.stringify({ up, ground }));
  const clearBg = (c) => c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c || '');
  ok('T2 the pop-up wears no box: no border, no shadow, no fill behind it, the ground\'s own ink; and it takes no press', up.length === 1 && up[0].border === '0px' && up[0].shadow === 'none' && clearBg(up[0].bg) && up[0].color === ground.color && up[0].press === 'none', JSON.stringify({ up, ground }));

  const hadOne = (await tips()).length;
  await away(); up = await tips();
  ok('T3 the pointer gone, the pop-up goes', hadOne === 1 && up.length === 0, JSON.stringify({ hadOne, up }));

  // nothing holds the keyboard's focus here (the page takes it when it opens), so Esc has only the pop-up to put away
  await app.evalJs('document.activeElement && document.activeElement.blur()'); await away();
  await over(CURRENT); const beforeEsc = (await tips()).length;
  await app.key('Escape'); await sleep(400); up = await tips();
  ok('T4 Esc puts it away while the pointer still rests there', beforeEsc === 1 && up.length === 0, JSON.stringify({ beforeEsc, up }));
  await reset();

  // from her page Esc is the way out (store/escapeExit.ts): it puts the keyboard's focus on the mode she is in, which then names itself; the next Esc folds the modes and the name goes
  const inPage = await press(ED);
  await app.key('Escape'); await sleep(450);
  const landed = await app.evalJs(`(() => { ${WORD} const a = document.activeElement; return a && a.matches && a.matches('.desk-mode-tab') ? wordOf(a) : null; })()`);
  const named = (await tips()).map((u) => u.text);
  await app.key('Escape'); await sleep(450); up = await tips();
  ok('T4b Esc from her page lands on the mode she is in, which names itself; Esc again and the name goes', inPage && landed !== null && landed === rest?.word && named.length === 1 && named[0] === landed && up.length === 0, JSON.stringify({ inPage, landed, named, up }));
  await reset();

  await over(CURRENT); const beforePress = (await tips()).length;
  const pressed = await press(CURRENT); up = await tips();
  const opened = await app.evalJs("[...document.querySelectorAll('.desk-mode-strip > [role=tab]')].filter((t) => getComputedStyle(t).display !== 'none').length");
  ok('T5 a press puts it away (and the modes blow out as before)', beforePress === 1 && pressed && opened >= 4 && up.length === 0, JSON.stringify({ beforePress, opened, up }));

  const modes = await nameEach('.desk-mode-strip > .desk-mode-tab, .desk-mode-strip > .page-plan-door', true);
  ok('T6 each mode shown names itself in a pop-up beside it that covers no mode', modes.length >= 4 && modes.every((m) => m.ok), JSON.stringify(modes));
  await reset();

  // keyboard: the focus on the mode she is in is the script's (it opens the strip); the move to its neighbour is a real Tab
  await app.evalJs(`document.querySelector(${JSON.stringify(CURRENT)})?.focus()`);   // a folded tab cannot take focus: only the one she is in can
  await sleep(400);
  await app.key('Tab'); await sleep(350);
  const kb = await app.evalJs(`(() => { ${WORD} const a = document.activeElement; return a && a.matches && a.matches('.desk-mode-tab') ? { word: wordOf(a), visible: a.matches(':focus-visible'), size: getComputedStyle(a).fontSize } : null; })()`);
  up = await tips();
  await app.evalJs('document.activeElement && document.activeElement.blur()'); await sleep(250);
  const afterBlur = (await tips()).length;
  ok('T7 keyboard focus on a mode brings its pop-up and its word stays shrunk; the focus gone, it goes', !!kb && kb.visible && kb.size === '0px' && up.length === 1 && up[0].text === kb.word && up[0].inside && afterBlur === 0, JSON.stringify({ kb, up, afterBlur }));
  await reset();

  for (const [n, side, key, panel] of [['T8', 'Front', '[', '.wz-drawer-slide--left'], ['T9', 'Back', ']', '.wz-drawer-slide--right']]) {
    await app.keyCombo(key); await sleep(900);
    const tabs = await nameEach(`${panel} .wz-drawer-tab`, false);
    ok(`${n} each tab of the ${side} menu names itself in a pop-up beside it, inside the window`, tabs.length >= 2 && tabs.every((m) => m.ok), JSON.stringify(tabs));
    await reset();
  }

  const t = await tab(CURRENT);
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: Math.round(t.x + t.w / 2), y: Math.round(t.y + t.h / 2) }] });
  await sleep(80);
  await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(400);
  up = await tips();
  const touched = await app.evalJs("[...document.querySelectorAll('.desk-mode-strip > [role=tab]')].filter((x) => getComputedStyle(x).display !== 'none').length");
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  // the premise: a pointer on it still brings one, so the tap's silence is not a pop-up that never works
  await reset(); await over(CURRENT); const mouseAgain = (await tips()).length;
  ok('T10 a finger\'s tap brings no pop-up (a pointer on the same tab still does)', touched >= 4 && up.length === 0 && mouseAgain === 1, JSON.stringify({ touched, up, mouseAgain }));
  await reset();

  await app.evalJs("document.documentElement.setAttribute('data-theme', 'machina')");
  await sleep(600);
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  const there = await over(CURRENT);
  up = await tips();
  await app.evalJs("document.documentElement.setAttribute('data-theme', 'nomad')");
  await away(); await sleep(400); await over(CURRENT);
  const back = (await tips()).length;
  ok('T11 another theme gets none of Nomad\'s pop-ups (and Nomad gets it again)', worn === 'machina' && !!there && up.length === 0 && back === 1, JSON.stringify({ worn, there: !!there, up, back }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 13 ? `NOMAD-TABTIP-LIVE VERIFY: PASS (${checks.length} checks)` : `NOMAD-TABTIP-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length >= 13 ? 0 : 1);
