// FLUX-CARD-INK (Chat 1 ledger 47, Nick: live Journal board, "Flux dark... card
// text on the board is pale teal on cream stock - nearly unreadable"; Arbor is
// fine). Root cause: --card-stock is deliberately un-themed (the SAME cream in
// every theme/tone, index.css FX4 S7) but the card's text/footer/label colour
// read straight from --ink-on-paper, which Flux's dark page flips LIGHT to suit
// its own dark --paper - a light ink landing on the card's own light stock
// regardless. Fix: a card-scoped --ink-on-card/-low pair, aliased to
// --ink-on-paper/-low everywhere that already worked (Arbor, Flux light) and
// overridden only under [data-theme='flux'][data-page='dark'].
//
// Contrast is COMPUTED (WCAG 2.x relative luminance against the first opaque
// ancestor background), never eyeballed, the same method bg2.mjs's own S1/S2
// established. Every theme/tone this ticket names is walked: Plateau (light
// only - canon's own flagged debt, no dark pair), Flux light, Flux dark.
// Run: node scripts/harness/flux-card-ink.mjs   (from apps/desktop, dist-web freshly built, box turn granted)
import { openDoorFor } from './presets-b/board-door.mjs';
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CARD = '[data-box-id="fci-card"]';

const mouse = (app, type, x, y, clickCount, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount, pointerType: 'mouse' });
const click = async (app, p, clickCount = 1) => {
  await mouse(app, 'mouseMoved', p.x, p.y, 0, 0);
  await mouse(app, 'mousePressed', p.x, p.y, clickCount, 1);
  await mouse(app, 'mouseReleased', p.x, p.y, clickCount, 0);
};
const centerOf = (app, sel) => app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null;
  const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);

// WCAG 2.x contrast, computed element-side, same method as bg2.mjs's own
// CONTRAST_JS: the element's own rendered colour against the first opaque
// background walking up the ancestor chain, never an assumed token.
const contrastOf = (app, sel) => app.evalJs(`(() => {
  const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null;
  const parse = (c) => c.match(/[\\d.]+/g).slice(0, 3).map(Number);
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  let bgEl = el, bg = null;
  while (bgEl) {
    const c = getComputedStyle(bgEl).backgroundColor;
    if (c && c !== 'transparent' && !/rgba\\(0, 0, 0, 0\\)/.test(c)) { bg = c; break; }
    bgEl = bgEl.parentElement;
  }
  const fg = getComputedStyle(el).color;
  const L1 = lum(parse(fg)), L2 = lum(parse(bg || 'rgb(255,255,255)'));
  const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  return { fg, bg, ratio: Math.round(ratio * 100) / 100 };
})()`);

const freshBoard = async (app, theme, page) => {
  await app.emulateDpr(1, 1400, 900);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the theme premise below still records */ }
  if (theme === 'flux') await app.evalJs("window.wrizoTheme.set('flux')");
  if (page === 'dark') await app.evalJs("window.wrizoThemePrefs.set({ page: 'dark' })");
  await sleep(200);
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'fci-board', text: 'Ink board', pageType: 'board', origin: 'loose', source: 'page', createdAt: '2026-05-01T00:00:00.000Z',
    boxes: [{ id: 'fci-card', kind: 'text', x: 0.1, y: 0.08, w: 0.22, h: 0.14, z: 1, text: 'Card ink check' }] })})`);
  await sleep(400);
  await app.evalJs("location.hash = '#/page/fci-board'");
  await app.waitFor(`!!document.querySelector('${CARD}')`, { label: 'the card' });
  await sleep(600);
};

const openPopup = async (app) => {
  const c = await centerOf(app, CARD);
  if (!c) return false;
  await click(app, c, 1);
  await sleep(60);
  await click(app, c, 2);
  try { await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'card popup open', timeout: 4000 }); } catch { return false; }
  await sleep(250);
  return true;
};

await withHarness(async (app) => {
  const FLOOR = 4.5; // Fable's own line: "contrast at least 4.5:1"

  for (const [theme, page] of [['plateau', 'light'], ['flux', 'light'], ['flux', 'dark']]) {
    const T = `[${theme}/${page}]`;
    await freshBoard(app, theme, page);
    const now = await app.evalJs("(() => ({ theme: document.documentElement.getAttribute('data-theme') || 'plateau', page: document.documentElement.getAttribute('data-page') || 'light' }))()");
    ok(`${T} (premise) the board is in theme=${theme} page=${page}`, now.theme === theme && now.page === page, JSON.stringify(now));

    // C1 - the card's own body text (the symptom Nick saw directly: "card
    // text on the board... nearly unreadable")
    const textC = await contrastOf(app, '.board-text');
    ok(`${T} C1: a card's own body text carries against its stock (computed ${textC?.ratio}:1, >= ${FLOOR})`, !!textC && textC.ratio >= FLOOR, JSON.stringify(textC));

    const opened = await openPopup(app);
    ok(`${T} (premise) a real double-click opens the card's pop-up`, opened);
    if (opened) {
      // C2 - the opened card's own editor text (same stock, same ink family,
      // the card's text as the writer actually edits it)
      const editC = await contrastOf(app, '.board-popup-editor');
      ok(`${T} C2: the card's own editor text carries against the pop-up's stock (computed ${editC?.ratio}:1, >= ${FLOOR})`, !!editC && editC.ratio >= FLOOR, JSON.stringify(editC));

      // C3 - "footers and labels too" (Fable's own words): the eyebrow label
      // and the close-X, both small, both on the SAME card stock. This
      // ticket's own fix only OVERRIDES --ink-on-card-low in flux/dark - in
      // plateau/light and flux/light it still ALIASES to --ink-on-paper-low
      // unchanged (C4 below proves that), and that low tier was ALREADY
      // under 4.5:1 against --card-stock before this ticket touched anything
      // (measured: Arbor ~3.77:1, Flux light ~4.44:1) - a pre-existing,
      // all-themes gap this ticket never claimed to close (card-label-
      // contrast is the one that does, for a different set of selectors).
      // The floor is asserted ONLY where this ticket actually moved the
      // value; the other two tones assert no worse than their own
      // already-shipped number, so a future regression still goes red here.
      // SUCCESSOR (FIX, Jan 1: L137, the window has no eyebrow line; the note's name stands at its head). The old line:
      //> const eyebrowC = await contrastOf(app, '.board-popup-eyebrow');
      const eyebrowC = await contrastOf(app, '.wz-nw-name');
      const closeC = await contrastOf(app, '.board-popup-close');
      // ARCHIVED PARK (#13 step 14): archive/flux-card-ink.mjs.parked.md record 1
      ok(`${T} C3 [faint-text-sweep successor]: the pop-up's eyebrow label carries against its stock (computed ${eyebrowC?.ratio}:1, >= ${FLOOR})`, !!eyebrowC && eyebrowC.ratio >= FLOOR, JSON.stringify(eyebrowC));
      ok(`${T} C3 [faint-text-sweep successor]: the pop-up's close-X carries against its stock (computed ${closeC?.ratio}:1, >= ${FLOOR})`, !!closeC && closeC.ratio >= FLOOR, JSON.stringify(closeC));

      await app.key('Escape');
      await sleep(300);
    }

    // C5 - DECKWIZARD-INK (Chat 1 ledger 53; Fable, Oct 15: "in Flux the deck titles on the wizard's cream sheet are pale and nearly
    // illegible - same bug flux-card-ink fixed. Use the --ink-on-card tokens; >= 4.5:1 in every theme; extend the contrast check.")
    // The wizard's sheet is the same un-themed cream (--card-stock), so every text on it is measured, in every tone, against 4.5:1:
    // the library (a deck title, a room heading, the eyebrow, the close X, Cancel) and a deck's question step (the question, an option).
    // Opened from the board's own "From a deck…" tool (b3's door 2); a missing control is a failed check, never a crash.
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const wOpen = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find(x => x.textContent.trim() === 'From a deck…'); if (!b) return false; b.click(); return true; })()");
    const wOpen = await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-sliver-item-btn')].find(x => x.textContent.trim() === 'From deck…'); if (!b) return false; b.click(); return true; })()");
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> const wUp = wOpen && await app.waitFor("!!document.querySelector('.deck-wizard-dialog')", { label: 'deck wizard', timeout: 4000 }).then(() => true, () => false);
    const wUp = wOpen && await app.waitFor("!!document.querySelector('[data-new-window][data-view=board]')", { label: "New's Every Preset", timeout: 4000 }).then(() => true, () => false);
    ok(`${T} (premise) C5: the deck wizard opens over the board`, !!wUp, JSON.stringify({ wOpen }));
    if (wUp) {
      await sleep(250);
      // PARKED (PRESETS-B, Dec 4: the library is doors and cards, and has no foot, so no Cancel; Fable, Dec 4, 5:05 pm). The former lines, verbatim:
      //>const lib = {
      //>'a deck title': await contrastOf(app, '.deck-wizard-deck-row[data-deck-id="character-study"]'),
      //>'a room heading': await contrastOf(app, '.deck-wizard-room-heading'),
      //>'the eyebrow': await contrastOf(app, '.deck-wizard-eyebrow'),
      //>'the close X': await contrastOf(app, '.deck-wizard-close'),
      //>'Cancel': await contrastOf(app, '.deck-wizard-cancel'),
      //>};
      //>for (const [what, c] of Object.entries(lib)) ok(`${T} C5: the deck wizard's ${what} carries against its cream sheet (computed ${c?.ratio}:1, >= ${FLOOR})`, !!c && c.ratio >= FLOOR, JSON.stringify(c));
      //>await app.evalJs("document.querySelector('.deck-wizard-deck-row[data-deck-id=\"character-study\"]')?.click()");
      // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions). New's view has names and family heads, no card sentence or count. The former lines, verbatim:
      //> await app.evalJs(openDoorFor('character-study'));
      //> const lib = {
      //> 'a Preset name': await contrastOf(app, '[data-deck-id="character-study"] .wz-bp-name'),
      //> 'a card sentence': await contrastOf(app, '[data-deck-id="character-study"] .wz-bp-line'),
      //> 'a card count': await contrastOf(app, '[data-deck-id="character-study"] .wz-bp-makes'),
      //> 'the eyebrow': await contrastOf(app, '.deck-wizard-eyebrow'),
      //> 'the close X': await contrastOf(app, '.deck-wizard-close'),
      //> };
      //> await app.evalJs("document.querySelector('.wz-bp [data-door=\"work\"]')?.click()");
      //> await sleep(300);
      //> lib['a room heading'] = await contrastOf(app, '.wz-bp-kicker');
      //> for (const [what, c] of Object.entries(lib)) ok(`${T} C5 [PRESETS successor]: the deck wizard's ${what} carries against its own ground (computed ${c?.ratio}:1, >= ${FLOOR})`, !!c && c.ratio >= FLOOR, JSON.stringify(c));
      //> await app.evalJs(openDoorFor('character-study'));
      const lib = {
        'a Preset name': await contrastOf(app, '[data-new-window] [data-deck-id="character-study"] span'),
        'the window\'s head': await contrastOf(app, '[data-new-window] .wz-new-head h2'),
        // SUCCESSOR (FIX, Jan 1: L137 groups a Board's presets by what she needs). The old line:
        //> 'a family head': await contrastOf(app, '[data-new-window] [data-new-group="work"] h3'),
        'a family head': await contrastOf(app, '[data-new-window] [data-new-group="win"] h3'),
        'the close X': await contrastOf(app, '[data-new-window] [data-new-close]'),
      };
      for (const [what, c] of Object.entries(lib)) ok(`${T} C5 [New's view successor]: ${what} carries against its own ground (computed ${c?.ratio}:1, >= ${FLOOR})`, !!c && c.ratio >= FLOOR, JSON.stringify(c));
      await app.evalJs("document.querySelector('[data-deck-id=\"character-study\"]')?.click()");
      const qUp = await app.waitFor("document.querySelectorAll('.deck-wizard-option-btn').length > 0", { label: 'deck question', timeout: 4000 }).then(() => true, () => false);
      ok(`${T} (premise) C5: a deck's question step opens (character-study)`, qUp);
      if (qUp) {
        const q = { 'question': await contrastOf(app, '.deck-wizard-question'), 'first option': await contrastOf(app, '.deck-wizard-option-btn') };
        for (const [what, c] of Object.entries(q)) ok(`${T} C5: the deck wizard's ${what} carries against its cream sheet (computed ${c?.ratio}:1, >= ${FLOOR})`, !!c && c.ratio >= FLOOR, JSON.stringify(c));
      }
      await app.evalJs("document.querySelector('.deck-wizard-close')?.click()");
      await sleep(300);
    }
  }

  // C4 - the mechanism, not just the outcome: --ink-on-card/-low alias to
  // --ink-on-paper/-low verbatim in every tone EXCEPT flux/dark, where they
  // diverge. Proves the fix is the override actually firing, not two
  // separately-tuned values that coincidentally pass contrast the same way.
  for (const [theme, page] of [['plateau', 'light'], ['flux', 'light'], ['flux', 'dark']]) {
    const T = `[${theme}/${page}]`;
    await freshBoard(app, theme, page);
    const vars = await app.evalJs(`(() => { const cs = getComputedStyle(document.documentElement);
      return { card: cs.getPropertyValue('--ink-on-card').trim(), cardLow: cs.getPropertyValue('--ink-on-card-low').trim(),
        paper: cs.getPropertyValue('--ink-on-paper').trim(), paperLow: cs.getPropertyValue('--ink-on-paper-low').trim() }; })()`);
    // ARCHIVED PARK (#13 step 14): archive/flux-card-ink.mjs.parked.md record 2
    const glass = theme === 'flux';
    ok(`${T} C4 [flux-inputs successor]: --ink-on-card ${glass ? 'is Flux\'s glass-card ink #E8F6FA in both tones' : 'aliases --ink-on-paper'} (${vars.card} vs ${vars.paper})`,
      glass ? vars.card.toUpperCase() === '#E8F6FA' : vars.card === vars.paper, JSON.stringify(vars));
    ok(`${T} C4 [flux-inputs successor]: --ink-on-card-low ${glass ? 'is Flux\'s cyan #57D0F5 in both tones' : 'aliases --ink-on-paper-low'} (${vars.cardLow} vs ${vars.paperLow})`,
      glass ? vars.cardLow.toUpperCase() === '#57D0F5' : vars.cardLow === vars.paperLow, JSON.stringify(vars));
  }

});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nFLUX-CARD-INK VERIFY: PASS (${checks.length} checks)` : `\nFLUX-CARD-INK VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
