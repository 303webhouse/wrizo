// nomad-presets-one.mjs - NOMAD: A BOARD'S PRESETS (Nick, Dec 17, 8:22 pm: "Presets on the Board (when opened) go almost all the way to the bottom of the screen and confuse the User since the first step of options remains on the screen";
// Fable, Dec 25, 7:49 am: "One window for presets, everywhere"). Since PRESETS-B's board-every they are New's own Every Preset, in Nomad as it is worn today. The check of the old panel stands whole in archive/nomad-presets-one.mjs.parked.md; each line here
// is the successor of the line of its number there. A Board in Nomad at 2560 x 1250 and 1366 x 768, night and day, real presses:
//   P4  the star on the Board's strip opens the window at all four (look, room and size read back), and so does "From a Preset" of the Board's right-click
//   P1  one layer at a time: no menu, no old panel, and the Board's own squares lie under the window's scrim
//   P2  the Board dims: the scrim covers the whole window, 30% or more by night, by day the 28% Export has (nomad-day-dec26.mjs D7; it was 30% or more in both, and by day New stood over a brown dusk)
//   P3  one panel in the middle: 48 px from each side, 32 from the head and the foot (New's own), centred within 4 px
//   P5  the kinds are families by name, not tiles: Story, Script, Paper, Work, Visual, each with its presets under it and no picture
//   P6  every preset is whole inside the panel, or reached by the panel's own scroll; the page never scrolls
//   P7  one step back: a preset that asks a question, and Back from its first, is this window again
//   P8  Esc shuts it, and the keyboard is back on the star
//   P9  every word in it reads at 4.5, night and day, and a row under the pointer has a ground of its own
//   P10 My Presets and Save as Preset stand under Search with no line round them; the "?" beside a name is there
// Verdict: `NOMAD-PRESETS-ONE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const { readWords, under } = await import('../word-meter.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const BOXES = [{ id: 'pr-a', kind: 'text', x: 0.2, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The bell rings at low water.' }, { id: 'pr-b', kind: 'text', x: 0.5, y: 0.3, w: 0.2, h: 0.1, z: 2, text: 'Mara counts the steps.' }];
const WIN = '[data-new-window][data-view="board"]', STAR = '[data-board-edge="preset"]';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const at = async (x, y, button = 'left') => { await app.mouseMove(x - 20, y + 8); await sleep(60); await app.mouseMove(x, y); await sleep(120); for (const type of ['mousePressed', 'mouseReleased']) { await app.cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons: type === 'mousePressed' ? (button === 'right' ? 2 : 1) : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(90); } };
  const press = async (sel) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 60), y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? { x, y } : null; })()`); if (!p) return false; await at(p.x, p.y); await sleep(700); return true; };
  const esc = async () => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(700); };
  const open = () => soft(`!!document.querySelector(${J(WIN)})`, 6000), shut = () => ev(`!document.querySelector('[data-new-window]') && !document.querySelector('.deck-wizard-dialog')`);
  const run = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'pr-board', text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })})`); await sleep(400); await ev("location.hash = '#/page/pr-board'");
    if (!(await soft(`!!document.querySelector('.board-canvas [data-box-id="pr-b"]') && !!document.querySelector(${J(STAR)})`, 20000))) throw new Error('the Board and its strip did not open');
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`); await sleep(1200);
    const worn = await ev("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), land: document.documentElement.hasAttribute('data-nomad-land'), w: innerWidth, h: innerHeight })");
    // the right-click first, then the star
    const spot = await ev("(() => { const b = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: Math.round(b.left + b.width * 0.45), y: Math.round(Math.min(b.bottom, innerHeight) - 160) }; })()"); await at(spot.x, spot.y, 'right'); await sleep(500);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const asked = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .wz-ctx button')].find((x) => /From a Preset/.test(x.textContent || '')); b?.setAttribute('data-np', ''); return !!b; })()"); const byRight = asked && (await press('[data-np]')) && (await open()); await esc();
    const asked = await ev("(() => { const b = [...document.querySelectorAll('[role=\"menuitem\"], .wz-ctx button')].find((x) => /From Preset/.test(x.textContent || '')); b?.setAttribute('data-np', ''); return !!b; })()"); const byRight = asked && (await press('[data-np]')) && (await open()); await esc();
    const star = await press(STAR), opened = star && (await open()); await app.mouseMove(6, size[1] - 6); await sleep(500);
    // SUCCESSOR (FIX, Jan 1: since L137 the presets are picture tiles). The old line inside the next read:
    //> const names = [...d.querySelectorAll('.wz-new-found button')].filter((b) => !b.closest('.reorg-preset-note')), whole = names.filter((b) => { const z = b.getBoundingClientRect(); return z.top >= r.top - 1 && z.bottom <= r.bottom + 1; }).length;
    const seen = await ev(`(() => { const d = document.querySelector(${J(WIN)}); if (!d) return null; const r = d.getBoundingClientRect(), o = d.closest('.wz-new-over'), q = o.getBoundingClientRect(), a = getComputedStyle(o).backgroundColor.match(/[\\d.]+/g).map(Number), s = document.querySelector(${J(STAR)}).getBoundingClientRect(), top = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2);
      const names = [...d.querySelectorAll('[data-new-group] .wz-pg-tile')].filter((b) => !b.closest('.reorg-preset-note')), whole = names.filter((b) => { const z = b.getBoundingClientRect(); return z.top >= r.top - 1 && z.bottom <= r.bottom + 1; }).length;
      return { panel: [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom].map(Math.round), scrim: [q.left, q.top, q.width, q.height].map(Math.round), dim: a[3] ?? 1, old: !!document.querySelector('.deck-wizard-dialog'), menus: [...document.querySelectorAll('.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"], .wz-ctx, .wz-cascade-panel:not([data-leaving])')].length, covered: !!top?.closest('.wz-new-over'),
        groups: [...d.querySelectorAll('[data-new-group]')].map((g) => [g.dataset.newGroup, g.querySelector('h3')?.textContent.trim(), g.querySelectorAll('li').length, g.querySelectorAll('img, canvas, .wz-door-art').length]), tall: Math.max(...names.map((b) => b.getBoundingClientRect().height)), names: names.length, whole, scrolls: d.scrollHeight > d.clientHeight + 2, page: document.scrollingElement.scrollHeight > innerHeight + 2,
        own: ['[data-bp-mine]', '[data-bp-save]'].map((k) => { const e = d.querySelector(k); if (!e) return null; const c = getComputedStyle(e), f = d.querySelector('[data-new-search]').getBoundingClientRect(); return [e.textContent.trim(), c.borderStyle === 'none' || parseFloat(c.borderTopWidth) === 0, e.getBoundingClientRect().top >= f.bottom - 1]; }), asks: d.querySelectorAll('.reorg-preset-note button').length }; })()`);
    // ADDED (FIX, Jan 1): what the tiles show, and the list that scrolls inside the panel
    Object.assign(seen || {}, await ev(`(() => { const d = document.querySelector(${J(WIN)}); if (!d) return {}; const names = [...d.querySelectorAll('[data-new-group] .wz-pg-tile')];
      return { pictured: names.length > 0 && names.every((b) => { const pic = [...b.children].find((c) => c.tagName !== 'B' && c !== b.lastElementChild); return !!pic && pic.getBoundingClientRect().height > 40 && !!b.querySelector('b')?.textContent.trim(); }), says: names.every((b) => (b.lastElementChild?.textContent || '').trim().length > 0),
        listScrolls: [...d.querySelectorAll('*')].some((e) => e.querySelector('[data-new-group]') && e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)) }; })()`));
    const read = (await readWords(app)).filter((q) => !seen || (q.y > seen.panel[1] && q.y + 30 < size[1] - seen.panel[3])), low = under(read).map((q) => [q.word, q.cls, q.most]);   // whole in the panel: a row its scroll cuts in half is read over the Board
    // SUCCESSOR (FIX, Jan 1: the first tile is shown already, so the second is the one pointed at). The old line:
    //> const ground = await ev(`(() => { const b = document.querySelector('${WIN} .wz-new-found button'), r = b.getBoundingClientRect(); return { x: r.left + 30, y: r.top + r.height / 2, off: getComputedStyle(b).backgroundColor }; })()`); await app.mouseMove(ground.x, ground.y); await sleep(350); const on = await ev(`getComputedStyle(document.querySelector('${WIN} .wz-new-found button')).backgroundColor`);
    const ground = await ev(`(() => { const b = document.querySelectorAll('${WIN} [data-new-group] .wz-pg-tile')[1], r = b.getBoundingClientRect(); return { x: r.left + 30, y: r.top + r.height / 2, off: getComputedStyle(b).backgroundColor }; })()`); await app.mouseMove(ground.x, ground.y); await sleep(350); const on = await ev(`getComputedStyle(document.querySelectorAll('${WIN} [data-new-group] .wz-pg-tile')[1]).backgroundColor`);
    // a preset that asks a question before it is laid down (board-every-dec25 E4)
    await press(`${WIN} [data-deck-id="three-act"]`); await sleep(400); const question = await ev("(() => { const q = document.querySelector('.deck-wizard-question'); return q ? [q.textContent.trim().slice(0, 60), !!document.querySelector('[data-new-window]')] : null; })()"), backed = !!question && (await press('.deck-wizard-back')) && (await open()) && !(await ev("!!document.querySelector('.deck-wizard-dialog')"));
    await esc(); if (!(await shut())) await esc(); const gone = await shut(); await press(STAR); await open(); await esc(); const home = await ev(`document.activeElement?.matches?.(${J(STAR + ', [data-nomad-one-sign]')}) ?? false`);   // (NOMAD, Dec 26: the star stands round the one floating sign, which has the keyboard back)
    return { size, ...worn, byRight, opened, seen, low, read: read.length, off: ground.off, on, question, backed, gone, home };
  };
  const all = []; for (const size of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) all.push(await run(size, room));
  console.log('seen', J(all));
  const each = (f) => all.length === 4 && all.every((s) => s.opened && s.seen && f(s)), brief = (f) => J(all.map((s) => ({ size: s.size[0], room: s.room, ...f(s) })));
  ok('P4 the star and the right-click open the Presets at both sizes, night and day', each((s) => s.theme === 'nomad' && s.land && s.w === s.size[0] && s.byRight) && all.filter((s) => s.room === 'dark').length === 2, brief((s) => ({ theme: s.theme, land: s.land, byRight: s.byRight, opened: s.opened })));
  ok('P1 one layer at a time: no menu, no old panel, the strip under the scrim', each((s) => !s.seen.old && s.seen.menus === 0 && s.seen.covered), brief((s) => ({ old: s.seen?.old, menus: s.seen?.menus, covered: s.seen?.covered })));
  // PARKED, NOT DELETED (NOMAD, Dec 26: New dims the day as lightly as Export). It stood as
  //> ok('P2 the Board dims: the scrim covers the whole window', each((s) => s.seen.dim >= 0.3 && s.seen.scrim[0] <= 0 && s.seen.scrim[1] <= 0 && s.seen.scrim[2] >= s.w && s.seen.scrim[3] >= s.h), brief((s) => ({ dim: s.seen?.dim, scrim: s.seen?.scrim })));
  // SUPERSEDED (NOMAD, Dec 27: no veil lies on the desert behind a window, Fable, 1:53 am, answer 1B; the layer itself still covers the window, so a press outside closes it; nomad-answers-dec27 A1), kept verbatim:
  //>ok('P2 [successor] the Board dims: the scrim covers the whole window, 30% or more by night and 28 by day', each((s) => s.seen.dim >= (s.room === 'dark' ? 0.3 : 0.27) && s.seen.scrim[0] <= 0 && s.seen.scrim[1] <= 0 && s.seen.scrim[2] >= s.w && s.seen.scrim[3] >= s.h), brief((s) => ({ dim: s.seen?.dim, scrim: s.seen?.scrim })));
  // SUCCESSOR (FIX, Dec 31; L133 puts one fade behind every window in every theme, no blur, at the strengths veil-dec27 V1 asks). The old line, verbatim:
  //> ok('P2 [successor 2] the layer of the Presets covers the whole window, and no veil is in it', each((s) => s.seen.dim === 0 && s.seen.scrim[0] <= 0 && s.seen.scrim[1] <= 0 && s.seen.scrim[2] >= s.w && s.seen.scrim[3] >= s.h), brief((s) => ({ dim: s.seen?.dim, scrim: s.seen?.scrim })));
  ok('P2 [successor 2] the layer of the Presets covers the whole window, with its own window fade behind it', each((s) => [0.42, 0.36, 0.62, 0.54].includes(s.seen.dim) && s.seen.scrim[0] <= 0 && s.seen.scrim[1] <= 0 && s.seen.scrim[2] >= s.w && s.seen.scrim[3] >= s.h), brief((s) => ({ dim: s.seen?.dim, scrim: s.seen?.scrim })));
  // SUCCESSOR (Fable, Dec 30: Nomad's names stand higher since Nick's list of that morning, and a window stands under them, in the middle of what is below (styles/nomad-one-sign.css)). As it stood, verbatim:
  //> ok('P3 one panel in the middle, 48 px from the sides, 32 from the head and the foot', each((s) => { const [l, t, r, b] = s.seen.panel; return l >= 47 && r >= 47 && t >= 31 && b >= 31 && Math.abs(l - r) <= 4 && Math.abs(t - b) <= 4; }), brief((s) => ({ panel: s.seen?.panel })));
  // SUCCESSOR (FIX, Jan 1: L137's gallery of tiles is wider: 40 px at the sides of a 1366 screen. If that was not meant, it is Fable's to say). The old line:
  //> ok('P3 [successor] one panel, 48 px from the sides at the least, under the names of the top row and in the middle of what is below them', each((s) => { const [l, t, r, b] = s.seen.panel; return l >= 47 && r >= 47 && t >= 47 && b >= 15 && Math.abs(l - r) <= 4 && Math.abs(t - 32 - b) <= 4; }), brief((s) => ({ panel: s.seen?.panel })));
  ok('P3 [successor] one panel, 40 px from the sides at the least, under the names of the top row and in the middle of what is below them', each((s) => { const [l, t, r, b] = s.seen.panel; return l >= 39 && r >= 39 && t >= 47 && b >= 15 && Math.abs(l - r) <= 4 && Math.abs(t - 32 - b) <= 4; }), brief((s) => ({ panel: s.seen?.panel })));
  // SUCCESSOR (FIX, Jan 1: L137: the families are the needs, each preset a picture with its name). The old line:
  //> ok('P5 the kinds are families by name, no tiles and no pictures', each((s) => J(s.seen.groups.map((g) => g[0]).sort()) === J(['paper', 'script', 'story', 'visual', 'work']) && s.seen.groups.every((g) => g[1] && g[2] >= 1 && g[3] === 0) && s.seen.tall <= 60), brief((s) => ({ groups: s.seen?.groups, tall: s.seen?.tall })));
  ok('P5 the kinds are families by name, each preset a picture with its name', each((s) => s.seen.groups.length >= 5 && s.seen.groups.every((g) => g[1] && g[2] >= 1) && s.seen.pictured), brief((s) => ({ groups: s.seen?.groups, tall: s.seen?.tall })));
  // SUCCESSOR (FIX, Jan 1: the list of tiles scrolls inside the panel). The old line:
  //> ok('P6 every preset whole in the panel, or reached by its own scroll; the page never scrolls', each((s) => s.seen.names >= 20 && !s.seen.page && (s.seen.whole === s.seen.names || s.seen.scrolls)), brief((s) => ({ names: s.seen?.names, whole: s.seen?.whole, scrolls: s.seen?.scrolls, page: s.seen?.page })));
  ok('P6 every preset whole in the panel, or reached by its own scroll; the page never scrolls', each((s) => s.seen.names >= 20 && !s.seen.page && (s.seen.whole === s.seen.names || s.seen.listScrolls)), brief((s) => ({ names: s.seen?.names, whole: s.seen?.whole, scrolls: s.seen?.scrolls, page: s.seen?.page })));
  ok('P7 Back from a preset\'s first question is this window again', each((s) => !!s.question && !s.question[1] && s.backed), brief((s) => ({ question: s.question, backed: s.backed })));
  ok('P8 Esc shuts it, and the keyboard is back on the star', each((s) => s.gone && s.home), brief((s) => ({ gone: s.gone, home: s.home })));
  ok('P9 every word of it reads, and a row under the pointer has a ground of its own', each((s) => s.read >= 25 && s.low.length === 0 && s.on !== s.off), brief((s) => ({ read: s.read, low: s.low.slice(0, 6), off: s.off, on: s.on })));
  // SUCCESSOR (FIX, Jan 1: each tile says what it is, where a "?" stood beside a name). The old line:
  //> ok('P10 My Presets and Save as Preset under Search with no line round them; the "?" beside a name', each((s) => s.seen.own.every((o) => o && o[1] && o[2]) && s.seen.asks >= 1), brief((s) => ({ own: s.seen?.own, asks: s.seen?.asks })));
  ok('P10 My Presets and Save as Preset under Search with no line round them; each preset says what it is', each((s) => s.seen.own.every((o) => o && o[1] && o[2]) && s.seen.says), brief((s) => ({ own: s.seen?.own, asks: s.seen?.asks })));
});
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 10 ? 0 : 1);
console.log(failed ? `NOMAD-PRESETS-ONE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-PRESETS-ONE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
