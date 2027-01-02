// PRESETS-B (Dec 4): a Board's picker stands as doors (components/BoardPresets.tsx), and a Preset's card is on the page only once its door is open. A script for the page: open the doors in turn until that card is there.
// Resolves true when it is. A check that is about the picker itself presses the doors with a real pointer; this is for the checks that only pass through on their way to a deal.
export const openDoorFor = (id) => `(async () => { const sel = '[data-deck-id="${id}"], [data-visual-id="${id}"]';
  for (const d of ['story', 'script', 'paper', 'work', 'visual']) {
    if (document.querySelector(sel)) return true;
    const door = document.querySelector('.wz-bp [data-door="' + d + '"]');
    if (door && door.getAttribute('aria-expanded') !== 'true') { door.click(); await new Promise((r) => setTimeout(r, 250)); }
  }
  return !!document.querySelector(sel); })()`;

// every Preset behind the doors of the panel under `root`: the doors opened one at a time, the last one shut again. Resolves with the ids, door by door.
export const behindDoors = (root) => `(async () => { const R = ${JSON.stringify(root)}; const out = []; const wait = () => new Promise((r) => setTimeout(r, 300));
  const door = (d) => document.querySelector(R + ' .wz-bp [data-door="' + d + '"]');
  const names = [...document.querySelectorAll(R + ' .wz-bp [data-door]')].map((e) => e.getAttribute('data-door')).filter((d) => d !== 'guide' && d !== 'visual');
  for (const d of names) { if (door(d).getAttribute('aria-expanded') !== 'true') { door(d).click(); await wait(); } out.push(...[...document.querySelectorAll(R + ' .wz-bp [data-deck-id]')].map((b) => b.getAttribute('data-deck-id'))); }
  if (names.length) { door(names[names.length - 1]).click(); await wait(); }
  return out; })()`;

// PRESETS-B (Dec 25; piece H): a Board with squares on its edges has its Presets on the preset square, and no Tools to open first. Elsewhere, the Tools' From a Preset, as before.
// `press(selector, ms)` is the check's own real-pointer press. Resolves true when the door was there to press.
export const hasPresetSquare = (app) => app.evalJs("!!document.querySelector('[data-board-edge=\"preset\"]')");
export const openBoardPresets = async (app, press) => {
  if (await hasPresetSquare(app)) { await press('[data-board-edge="preset"]', 900); return true; }
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip', 800);
  // SUCCESSOR (FIX, Jan 1: L138 takes "a" out of buttons: "From Preset"). The old line:
  //> const found = await app.evalJs("(() => { document.querySelectorAll('[data-bd-door]').forEach((e) => e.removeAttribute('data-bd-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-bd-door', ''); return !!b; })()");
  const found = await app.evalJs("(() => { document.querySelectorAll('[data-bd-door]').forEach((e) => e.removeAttribute('data-bd-door')); const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From (a )?(Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-bd-door', ''); return !!b; })()");
  if (found) await press('[data-bd-door]', 900);
  return !!found;
};

// PRESETS-B (Dec 25; piece H): the way in for a deal that only passes through (clicks, no pointer): the Board's preset square; where none is drawn, the Tools' From a Preset, as before. A script for the page.
// SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
//> export const CLICK_PRESETS = "(async () => { const s = document.querySelector('[data-board-edge=\"preset\"]'); if (s) { s.click(); return true; } if (document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true') { document.querySelector('.wz-sliver-grip')?.click(); await new Promise((r) => setTimeout(r, 500)); } const b = [...document.querySelectorAll('.wz-sliver-item-btn, button')].find((x) => /^\\s*From a Preset/i.test(x.textContent || '')); b?.click(); return !!b; })()";
export const CLICK_PRESETS = "(async () => { const s = document.querySelector('[data-board-edge=\"preset\"]'); if (s) { s.click(); return true; } if (document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true') { document.querySelector('.wz-sliver-grip')?.click(); await new Promise((r) => setTimeout(r, 500)); } const b = [...document.querySelectorAll('.wz-sliver-item-btn, button')].find((x) => /^\\s*From Preset/i.test(x.textContent || '')); b?.click(); return !!b; })()";
