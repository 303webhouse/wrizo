# Parked whole: nomad-presets-one.mjs, as it stood until Dec 25, 2026 (NOMAD)

RETIRED, NOT DELETED. Every line of it read the old presets panel of a Board (`.deck-wizard-dialog--presets`): its row of kinds, its cards, its "‹ Board Menu", its foot. By Fable's word (Dec 25, 7:49 am: "One window for presets, everywhere"; PRESETS-B's `presets-b/board-every`) a Board's presets are New's own Every Preset, and that panel does not open there any more.
What holds now is the live `nomad-presets-one.mjs`, written for Nomad as it is worn today, line for line P1 to P10 [successor]. Nick's word of Dec 17 (nothing of the first step left on the screen, one panel in the middle of a dimmed Board) is asked there again. The file as it stood, VERBATIM:

```js
// nomad-presets-one.mjs - NOMAD: PRESETS ON A BOARD, PICTURE 05 (Nick, Dec 17, 8:22 pm: "Presets on the Board (when opened) go almost all the way to the bottom of the screen and confuse the
// User since the first step of options remains on the screen"; Fable, Dec 17, 10:32 pm, item 3e: "Presets on a Board to picture 05: the Board's menu closes, the Board dims, one panel in the middle
// that never comes within 48 px of the window's edge, the six kinds as a row of tabs, "‹ Board Menu" back one step"; the Wrizors' nomad-ui-05). The first step is the Front menu's Board rows.
// On a Board in Nomad, at 2560 x 1250 and at 1366 x 768, night and day: the Front menu opened with Ctrl+[ (nomad/keys.ts; real key events), then "From a Preset" pressed with a real click. Read live:
//   P4  the Presets open at all four (theme, room and size read back), so the rest is not read on nothing
//   P1  one layer at a time: none of the first step's rows (Add Card, New Page, Place Pages, From a Preset) is shown once Presets is open
//   P2  the Board dims: a scrim covers the whole window behind the panel (its own background, 30% or more opaque)
//   P3  one panel in the middle: it stands 48 px or more from every edge of the window, centred within 4 px each way
//   P5  the kinds are one row of tabs, not tiles: five or more shown, on one line, none taller than 48 px, no door picture shown; Story is open from the start, its Presets shown with no press
//   P6  Story's Presets show: every one inside the panel at 2560 x 1250 (no scrolling), and at 1366 x 768 any the panel cuts off is reached by the panel's own scroll; the page never scrolls
//   P7  "‹ Board Menu" (a real click) goes back one step: the panel closes and the Board's menu stands open again
//   P8  the foot says how many Presets the open kind holds and that Esc closes ("8 Presets · Esc closes"), and Esc (a real key) does close it
//   P9  round 2's dress (picture 07): the open kind wears a capsule in her act colour, the Preset under the pointer is ringed in it, and no point of light shows over the dimmed Board; the list of what it makes, beside it, has a ground of its own (it had none, and its words lay on the Presets behind it: seen in the app, Dec 22)
//   P10 My Presets and Save as Preset (Plans) stand at the right end of the kinds' own row, in the Search field's fill, with no line round them, and the "?" on a Preset is a circle (Fable, Dec 23, 12:20 am)
// Verdict: `NOMAD-PRESETS-ONE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const BOXES = [
  { id: 'pr-a', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The bell rings at low water.' },
  { id: 'pr-b', kind: 'text', x: 0.4, y: 0.3, w: 0.2, h: 0.1, z: 2, text: 'Mara counts the steps.' },
];

// THE PRODUCT LOOK, as she has it and as the frames job draws it: the reorg's chrome and the flourish on, no account (runtime-verify.mjs pins both off for older files)
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const press = async (p) => { await app.mouseMove(p.x, p.y); await mouse('mousePressed', p.x, p.y); await sleep(40); await mouse('mouseReleased', p.x, p.y); };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); };
  const SHOWN = `const shown = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right <= 0 || r.left >= innerWidth || r.bottom <= 0 || r.top >= innerHeight) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false; } return true; };`;
  const rows = `[...document.querySelectorAll('button.wz-sliver-item-btn')]`;
  const at = (sel, test) => ev(`(() => { ${SHOWN} const b = [...document.querySelectorAll(${J(sel)})].find((x) => shown(x) && ${test}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  const frontMenu = async () => { await ev("document.activeElement && document.activeElement.blur && document.activeElement.blur()"); await key('[', 'BracketLeft', 219, 2); await sleep(900); };
  const fromPreset = async () => { const b = await at('button.wz-sliver-item-btn', "/preset/i.test(x.textContent)"); if (b) await press(b); return !!b; };

  const run = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'pr-board', text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })})`);
    await sleep(400);
    await ev("location.hash = '#/page/pr-board'");
    if (!(await soft("!!document.querySelector('.board-canvas [data-box-id=\"pr-b\"]')", 20000))) throw new Error('the Board did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(size[0] - 6, size[1] - 6);
    await sleep(900);
    await frontMenu();
    const before = await ev(`(() => { ${SHOWN} return ${rows}.filter(shown).map((b) => b.textContent.trim()); })()`);
    const btn = await fromPreset();
    const opened = await soft("!!document.querySelector('.deck-wizard-dialog--presets')", 6000);
    await app.mouseMove(size[0] - 6, size[1] - 6);
    await sleep(1200);   // the Front menu's own fade has run out
    const seen = await ev(`(() => { ${SHOWN}
      const rgb = (c) => { const m = String(c || '').match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length === 3 ? [...p, 1] : p; };
      const d = document.querySelector('.deck-wizard-dialog--presets'), bd = d && d.closest('.deck-wizard-backdrop');
      const r = d && d.getBoundingClientRect(), br = bd && bd.getBoundingClientRect();
      const tabs = d ? [...d.querySelectorAll('.wz-bp-doors .wz-door')].filter(shown).map((b) => { const q = b.getBoundingClientRect(); return { word: (b.querySelector('.wz-door-word') || b).textContent.trim(), top: Math.round(q.top), h: Math.round(q.height), open: b.getAttribute('aria-expanded'), door: b.getAttribute('data-door'), art: [...b.querySelectorAll('.wz-door-art, svg')].filter(shown).length }; }) : [];
      const cards = d ? [...d.querySelectorAll('.wz-bp-cards .wz-bp-card')].filter((c) => getComputedStyle(c).display !== 'none') : [];
      const inside = cards.filter((c) => { const q = c.getBoundingClientRect(); return q.top >= r.top - 1 && q.bottom <= r.bottom + 1 && shown(c); }).length;
      const scrollers = d ? [...d.querySelectorAll('*')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 4).length : 0;
      const foot = d ? (d.querySelector('.wz-bp-foot') || null) : null;
      const back = d ? [...d.querySelectorAll('button')].find((b) => /board menu/i.test(b.textContent) && shown(b)) : null;
      return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight,
        rows: ${rows}.filter(shown).map((b) => b.textContent.trim()),
        panel: r && { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) },
        scrim: bd ? { bg: rgb(getComputedStyle(bd).backgroundColor), rect: [Math.round(br.left), Math.round(br.top), Math.round(br.width), Math.round(br.height)] } : null,
        tabs, cards: cards.length, inside, scrollers, pageScrolls: document.scrollingElement.scrollHeight > innerHeight + 2,
        foot: foot && shown(foot) ? [...foot.children].filter(shown).map((c) => c.textContent.replace(/\\s+/g, ' ').trim()).join(' | ') : null, back: !!back };   /* the foot read part by part, so a number is not run into the word before it */
    })()`);
    // P7: "‹ Board Menu", a real click
    const backAt = await at('.deck-wizard-dialog--presets button', "/board menu/i.test(x.textContent)");
    if (backAt) await press(backAt);
    await sleep(1000);
    const backed = await ev(`(() => { ${SHOWN} return { dialog: !!document.querySelector('.deck-wizard-dialog--presets'), rows: ${rows}.filter(shown).map((b) => b.textContent.trim()) }; })()`);
    // P8: open again from the menu (re-opened by Ctrl+[ if Back left it shut), then Esc
    if (!backed.rows.length) await frontMenu();
    const again = await fromPreset();
    const reopened = await soft("!!document.querySelector('.deck-wizard-dialog--presets')", 6000);
    await sleep(500);
    const card = await ev("(() => { const c = document.querySelectorAll('.deck-wizard-dialog--presets .wz-bp-card')[1]; if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.left + 30), y: Math.round(r.top + 30) }; })()");
    if (card) await app.mouseMove(card.x, card.y); await sleep(400);
    const own = await ev("(() => { const d = document.querySelector('.deck-wizard-dialog--presets'), s = d.querySelector('.wz-bp-search'), k = d.querySelector('.wz-bp-doors'), g = d.querySelector('.wz-bp-grid'), q = d.querySelector('.wz-bp-item--noted > :not(.wz-bp-card)'), mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }, b = [...d.querySelectorAll('.wz-bp-own .wz-bp-mine')], h = q && (q.matches('button') ? q : q.querySelector('button')); const clear = (v) => /rgba\\([^)]*, 0\\)|transparent/.test(v); return { n: b.length, fill: b.every((e) => getComputedStyle(e).backgroundColor === getComputedStyle(s).backgroundColor), lines: b.filter((e) => { const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && !clear(c.borderTopColor); }).length, row: Math.max(...b.map((e) => Math.abs(mid(e) - mid(k)))), right: Math.abs(b[b.length - 1]?.getBoundingClientRect().right - g.getBoundingClientRect().right), over: b.some((e) => e.getBoundingClientRect().left < k.lastElementChild.getBoundingClientRect().right + 8), cut: b.filter((e) => e.scrollWidth > e.clientWidth + 1).length, round: h ? parseFloat(getComputedStyle(h).borderTopLeftRadius) >= h.offsetHeight / 2 - 1 : null }; })()");
    const dress = await ev("(() => { const o = document.querySelector('.deck-wizard-dialog--presets .wz-door[aria-expanded=\"true\"]'), c = document.querySelectorAll('.deck-wizard-dialog--presets .wz-bp-card')[1]; if (!o || !c) return null; const s = getComputedStyle(o), k = getComputedStyle(c); const p = document.querySelector('.wz-bp-plate'), g = p && getComputedStyle(p).backgroundColor.match(/[\\d.]+/g).map(Number), r = o.getBoundingClientRect(), b = o.closest('.wz-doors, .deck-wizard-body').getBoundingClientRect(); return { plate: p ? (g.length > 3 ? g[3] : 1) : null, whole: r.left >= b.left - 0.5, line: s.borderTopColor, w: parseFloat(s.borderTopWidth), round: parseFloat(s.borderTopLeftRadius) >= o.offsetHeight / 2 - 1, stroke: s.backgroundImage, ring: [k.outlineStyle, k.outlineColor], points: [...document.querySelectorAll('.nomad-door')].filter((d) => getComputedStyle(d).visibility !== 'hidden').length }; })()");
    await key('Escape', 'Escape', 27);
    await sleep(800);
    const escaped = await ev("!document.querySelector('.deck-wizard-dialog--presets')");
    return { size, room, btn, opened, before, ...seen, backAt: !!backAt, backed, again, reopened, escaped, dress, own };
  };

  const seen = [];
  for (const size of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) seen.push(await run(size, room));
  console.log('seen', J(seen));
  const brief = (f) => J(seen.map((s) => ({ size: s.size[0], room: s.room, ...f(s) })));
  const all = (f) => seen.length === 4 && seen.every((s) => s.opened && f(s));
  ok('P4 the Presets open from the Front menu at both sizes, night and day', seen.length === 4 && seen.every((s) => s.theme === 'nomad' && s.btn && s.opened && s.before.length >= 4 && s.w === s.size[0]) && seen.filter((s) => s.room === 'dark').length === 2,
    brief((s) => ({ btn: s.btn, opened: s.opened, before: s.before, room2: s.room })));
  ok('P1 one layer at a time: the first step\'s menu is gone once Presets is open', all((s) => s.rows.length === 0), brief((s) => ({ rows: s.rows })));
  ok('P2 the Board dims: a scrim covers the whole window behind the panel', all((s) => !!s.scrim && !!s.scrim.bg && s.scrim.bg[3] >= 0.3 && s.scrim.rect[0] <= 0 && s.scrim.rect[1] <= 0 && s.scrim.rect[2] >= s.w && s.scrim.rect[3] >= s.h), brief((s) => ({ scrim: s.scrim })));
  const middle = (s) => !!s.panel && s.panel.left >= 48 && s.panel.top >= 48 && s.panel.right <= s.w - 48 && s.panel.bottom <= s.h - 48 && Math.abs((s.panel.left + s.panel.right) / 2 - s.w / 2) <= 4 && Math.abs((s.panel.top + s.panel.bottom) / 2 - s.h / 2) <= 4;
  ok('P3 one panel in the middle, 48 px or more from every edge', all(middle), brief((s) => ({ panel: s.panel, w: s.w, h: s.h })));
  const tabRow = (s) => s.tabs.length >= 5 && s.tabs.every((t) => Math.abs(t.top - s.tabs[0].top) <= 4 && t.h <= 48 && t.art === 0) && s.tabs.some((t) => t.door === 'story' && t.open === 'true') && s.cards >= 1;
  ok('P5 the kinds are one row of tabs, Story open from the start with its Presets shown', all(tabRow), brief((s) => ({ tabs: s.tabs.map((t) => [t.word, t.top, t.h, t.open, t.art]), cards: s.cards })));
  ok('P6 Story\'s Presets show: all inside the panel at 2560, reachable by its own scroll at 1366; the page never scrolls', all((s) => s.cards >= 1 && !s.pageScrolls && (s.size[0] === 2560 ? s.inside === s.cards : (s.inside === s.cards || s.scrollers >= 1))),
    brief((s) => ({ cards: s.cards, inside: s.inside, scrollers: s.scrollers, pageScrolls: s.pageScrolls })));
  ok('P7 "‹ Board Menu" (a real click) goes back one step: the panel closes and the Board\'s menu stands open', all((s) => s.back && s.backAt && !s.backed.dialog && s.backed.rows.length >= 4), brief((s) => ({ back: s.back, backed: s.backed })));
  ok('P8 the foot counts the open kind\'s Presets and says Esc closes; Esc does close it', all((s) => !!s.foot && new RegExp(`\\b${s.cards}\\b`).test(s.foot) && /esc/i.test(s.foot) && s.reopened && s.escaped), brief((s) => ({ foot: s.foot, cards: s.cards, reopened: s.reopened, escaped: s.escaped })));
  const act = (s) => (s.room === 'dark' ? 'rgb(255, 152, 0)' : 'rgb(166, 83, 0)');
  ok('P9 the open kind in a capsule, the Preset under the pointer ringed, no point of light over the dimmed Board', all((s) => !!s.dress && s.dress.line === act(s) && s.dress.w > 0 && s.dress.round && s.dress.stroke === 'none' && s.dress.ring[0] === 'solid' && s.dress.ring[1] === act(s) && s.dress.points === 0 && s.dress.plate === 1 && s.dress.whole), brief((s) => ({ dress: s.dress })));
  ok('P10 My Presets and Save as Preset at the right end of the kinds\' row, the Search field\'s fill and no line; the "?" a circle', all((s) => !!s.own && s.own.n === 2 && s.own.fill && s.own.lines === 0 && s.own.row <= 3 && s.own.right <= 12 && !s.own.over && s.own.cut === 0 && s.own.round === true), brief((s) => ({ own: s.own })));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 10 ? 0 : 1);
console.log(failed ? `NOMAD-PRESETS-ONE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-PRESETS-ONE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
```
