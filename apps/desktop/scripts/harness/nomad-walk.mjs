// nomad-walk.mjs - THE WALK OF NOMAD (Fable, Dec 23, 12:39 am and 12:44 am: "walk the whole theme, find what round 2 never reached, and mend it as you go"). In Nomad, at 2560 x 1250 and 1366 x 768, night and day, in the new look:
// (Fable, Dec 31: no Board shows the die to a writer any more. 'wrizo-die' = '1' is a builder's key that shows it, so that what is in the tray stays checked here; that no writer sees it is import-board-dec31's to say.)
//   W1  the delete question: its two words are capsules, the window has no drawn line, and "Trash" is 4.5 to 1 or better on its own ground (it was 1.8 by day)
//   W2  Publish's row: every button a capsule (none the browser's grey), its words 4.5 or better, the ticks in Nomad's act colour
//   W3  the seven rail pop-outs: no line down either side (the thick one broke at a chosen row)
//   W4  Settings: the switches are round and its doors are capsules; Themes: the chosen room is a capsule with no line under it
//   B1  a Board's top row: the chosen view stands in a circle in the act colour; "Blank", "Connect Page" and "Start Pages" are capsules, and "Blank" has no dotted square
//   B2  in Storyboard, Outline, Walk, Table and Lineage a point of light stands each side, clear of the column, and no edge handle shows
//   B3  Lineage: Family and Houses are two capsules with air between, only the chosen one ringed
//   B4  the die at a Board's foot is a circle; the Walk's doors are capsules; the Storyboard's lanes and Cards have no drawn line
//   B5  the strip of shapes under a chosen Card: no point of light stands on it
//   B6  the open dice tray: no drawn line, Roll a capsule, its tools in circles, the one in hand ringed in the act colour (Fable, Dec 23, 3:16 am: "one theme, one button")
//   B7  the Board stands still when Undo comes to the top row (Dec 23: it went down 8 px as she let go of the first Card she moved); Undo is a capsule
//   L1  at 1366 a tab longer than its room takes the column over its point: taller than the rule's way gives it, between the top row and the corner signs, its x in sight; what fits its room stays by the rule
// Verdict: `NOMAD-WALK VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';
import { META, PERSON, HOUSE } from '../frames/people.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, i, text, x = {}) => ({ id, kind: 'text', x: 0.05 + i * 0.23, y: 0.12, w: 0.2, h: 0.1, z: i + 1, text, updatedAt: AT, ...x });
const BOXES = [T('wa', 0, 'Hesper Oake', { cardKind: 'person', laneId: 'l1', seq: 1 }), T('wb', 1, 'Jory Oake', { cardKind: 'person', fields: { parent: { e: 'wk-board', b: 'wa' } }, laneId: 'l1', seq: 2 }), T('wc', 2, 'The bell rings at low water.', { laneId: 'l2', seq: 1 }),
  { ...META, lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }] }, PERSON, HOUSE];
const PAGE = 'The tide went out farther than anyone in Corrow had seen it go.\n\nBehind her someone was ringing the harbour bell.';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const LIB = `window.wk = (() => { const nums = (c) => { const m = (c.match(/-?[\\d.]+/g) || []).map(Number); return /^color\\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
    const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const shown = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
    const clear = (c) => nums(c)[3] === 0; const line = (e) => { const s = getComputedStyle(e); return ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none' && !clear(s['border' + k + 'Color'])); };
    const act = () => { const i = document.createElement('i'); i.style.color = getComputedStyle(document.documentElement).getPropertyValue('--nomad-act'); document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
    return { shown, line, clear, act, all: (sel) => [...document.querySelectorAll(sel)].filter(shown), capsule: (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 1 && r.height > 12; }, round: (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return Math.abs(r.width - r.height) <= 1 && (s.borderTopLeftRadius === '50%' || parseFloat(s.borderTopLeftRadius) >= r.width / 2 - 1); },
      ratio: (e) => { const g = []; let x = e, base = null; while (x) { const c = nums(getComputedStyle(x).backgroundColor); if (c[3] >= .97) { base = c; break; } if (c[3] > 0) g.push(c); x = x.parentElement; } if (!base) return 0; let b = base; for (const c of g.reverse()) b = over(c, b); const f = over(nums(getComputedStyle(e).color), b), p = lum(f), q = lum(b); return Math.round(100 * (Math.max(p, q) + .05) / (Math.min(p, q) + .05)) / 100; } }; })(); true`;
  const tap = (sel, words = '') => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].filter((x) => !${J(words)} || new RegExp(${J(words)}, 'i').test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || '')))[0]; if (!e) return false; e.click(); return true; })()`);
  const rail = (i) => `[data-reorg-rail] [data-category="${i}"]`;
  const go = async (id, room, wait) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await soft("!!window.wrizoTheme && !document.querySelector('.wz-splash')", 20000); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); const there = await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}' && !!document.querySelector(${J(wait)})`); await sleep(1300); await ev(LIB); return there; };

  const run = async (size, room) => {
    const o = { tag: `${size[0]} ${room}` };
    await app.emulateDpr(1, size[0], size[1]); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-die','1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-notes-journal-told', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage(${J({ id: 'wk-1', text: PAGE, createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id }); W.wrizoCreateJournalPage(${J({ id: 'wk-2', text: 'The guild met on Tuesdays, and lied about it.', createdAt: AT, source: 'page', origin: 'project', pageType: 'chapter' }).slice(0, -1)}, projectId: p.id }); W.wrizoCreateJournalPage(${J({ id: 'wk-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); localStorage.setItem('wrizo-mode-page-wk-1', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    // the Page
    o.page = await go('wk-1', room, '.forward-only-editor');
    o.pops = [];
    for (const id of ['reorg-unfiled', 'reorg-projects', 'reorg-docs', 'plan', 'journal', 'theme', 'settings']) {
      await tap(rail(id)); await sleep(900);
      o.pops.push(await ev(`(() => { const p = wk.all('.wz-cascade-panel')[0]; if (!p) return null; const s = getComputedStyle(p), inset = s.boxShadow === 'none' ? 'none' : s.boxShadow.match(/^(rgba?\\([^)]*\\)|color\\([^)]*\\))/)?.[0]; return { id: '${id}', line: wk.line(p), edge: inset === 'none' || (!!inset && wk.clear(inset)) }; })()`));
      if (id === 'theme') o.room = await ev(`(() => { const b = wk.all('.wz-cascade-panel .mode-seg button').find((x) => x.classList.contains('on') || x.getAttribute('aria-pressed') === 'true'); if (!b) return null; return { capsule: wk.capsule(b), under: getComputedStyle(b, '::after').content, ratio: wk.ratio(b) }; })()`);
      if (id === 'settings') o.settings = await ev(`(() => { const t = wk.all('.wz-cascade-panel .wz-cascade-switch-track'), d = wk.all('.wz-cascade-panel .wz-cascade-action, .wz-cascade-panel .wz-fullscreen-toggle'); return { full: wk.all('.wz-cascade-panel .wz-fullscreen-toggle').length, tracks: t.length, round: t.every((x) => wk.capsule(x)), doors: d.length, capsules: d.every((x) => parseFloat(getComputedStyle(x).borderTopLeftRadius) > 12 && !wk.line(x)), plain: d.every((x) => { const c = getComputedStyle(x); return parseFloat(c.borderTopWidth) === 0 && c.backgroundColor === 'rgba(0, 0, 0, 0)'; }) }; })()`);
    }
    await tap(rail('reorg-docs')); await sleep(900); o.asked = await tap('.wz-cascade-panel button', 'Trash|Delete'); await sleep(800);
    o.del = await ev(`(() => { const d = wk.all('.wz-delete-dialog')[0]; if (!d) return null; const b = wk.all('.wz-delete-btn'), g = wk.all('.wz-delete-go')[0]; return { n: b.length, capsules: b.every(wk.capsule), line: wk.line(d), ratio: g ? wk.ratio(g) : 0 }; })()`);
    await tap('.wz-delete-btn', '^ *Cancel'); await sleep(400); await tap('.desk-mode-tab[data-mode-key="publish"]'); await sleep(1600);
    o.pub = await ev(`(() => { const b = wk.all('.reorg-pub-btn'), c = wk.all('.reorg-pub input[type=checkbox]'); return { n: b.length, capsules: b.every((x) => parseFloat(getComputedStyle(x).borderTopLeftRadius) > 12), grey: b.filter((x) => getComputedStyle(x).backgroundColor === 'rgb(240, 240, 240)' || getComputedStyle(x).backgroundColor === 'rgb(239, 239, 239)').length, low: Math.min(...b.map(wk.ratio)), ticks: c.length, accent: c.every((x) => getComputedStyle(x).accentColor === wk.act()) }; })()`);
    // the Front menu, asked from its point
    await go('wk-1', room, '.nomad-door[data-side="left"]');
    o.pressed = await tap('.nomad-door[data-side="left"]'); await sleep(1500);
    o.menu = await ev(`(() => { const p = wk.all('.wz-sliver-panel')[0], s = p && p.querySelector('.wz-drawer-body'); if (!p) return null; const r = p.getBoundingClientRect(), root = document.documentElement, bar = Math.max(0, ...wk.all('.chrome-top').map((e) => e.getBoundingClientRect().bottom)), foot = Math.min(innerHeight, ...wk.all('.nomad-here').map((e) => e.getBoundingClientRect().top)); const x = wk.all('.wz-sliver-panel button').find((e) => /close|^×$/i.test((e.getAttribute('aria-label') || '') + (e.textContent || '').trim())), q = x && x.getBoundingClientRect();
      return { way: root.getAttribute('data-nomad-front-at'), top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), want: Math.round(r.height + (s ? s.scrollHeight - s.clientHeight : 0)), bar: Math.round(bar), foot: Math.round(foot), x: !!q && q.top >= r.top - 1 && q.bottom <= r.bottom + 1 }; })()`);
    // the Board
    o.board = await go('wk-board', room, '.board-canvas [data-box-id]');
    o.top = await ev(`(() => { const on = wk.all('.show-as-btn[aria-pressed="true"]')[0], caps = ['.wz-kind-chip', '.reorg-top-connect', '.reorg-top [data-board-door="page"][data-start]' /* it was '.board-pair', a second Start Pages button (the Nomad five, Dec 23) */].map((s) => wk.all(s)[0]); return { circle: !!on && wk.round(on) && getComputedStyle(on).borderTopColor === wk.act(), others: wk.all('.show-as-btn[aria-pressed="false"]').every((e) => !wk.line(e)), found: caps.filter(Boolean).length, caps: caps.every((e) => !!e && wk.capsule(e) && !wk.line(e)), dotted: wk.all('.wz-kind-chip > svg').length }; })()`);
    o.die = await ev("(() => { const d = wk.all('.wz-dice-mark')[0]; return d ? { round: wk.round(d), line: wk.line(d) } : null; })()");
    await tap('.wz-dice-mark'); await sleep(900);
    o.tray = await ev(`(() => { const go = wk.all('.wz-dice-tray .wz-dice-go')[0], tools = wk.all('.wz-dice-tray .wz-dice-tool'), on = tools.filter((e) => e.getAttribute('aria-pressed') === 'true'), tray = wk.all('.wz-dice-tray')[0]; return { go: !!go && wk.capsule(go) && !wk.line(go), tools: tools.length, round: tools.every(wk.round), on: on.length, act: on.every((e) => getComputedStyle(e).borderTopColor === wk.act()), line: !!tray && wk.line(tray) }; })()`);
    await tap('.wz-dice-mark'); await sleep(700);
    const c = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="wc"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + 60), y: Math.round(r.top + 14) }; })()`);
    if (c) { await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); await app.mouseUp(c.x, c.y); await sleep(1300); }
    o.strip = await ev(`(() => { const s = wk.all('.nomad-shape-strip')[0]; if (!s) return null; const r = s.getBoundingClientRect(); return { on: wk.all('.nomad-door').filter((d) => { const b = d.getBoundingClientRect(); return b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom; }).length, doors: wk.all('.nomad-door').length }; })()`);
    // her first change: a Card moved by the pointer
    const top = () => ev("Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top)"), undo = () => ev("(() => { const u = wk.all('.chrome-top .sprint-actions > button').find((b) => b.textContent.trim() === 'Undo'); return u ? { capsule: wk.capsule(u) && !wk.line(u), h: Math.round(u.getBoundingClientRect().height) } : null; })()");
    o.still = { before: await top(), none: (await undo()) === null };
    if (c) { await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); for (let i = 1; i <= 6; i += 1) { await app.mouseMove(c.x + 5 * i, c.y + 8 * i); await sleep(30); } await app.mouseUp(c.x + 30, c.y + 48); await sleep(2600); }
    o.still.after = await top(); o.still.undo = await undo();
    await ev('document.activeElement?.blur(); null');
    o.views = [];
    for (const v of ['storyboard', 'outline', 'walk', 'table', 'chart']) {
      const pressed = await tap(`.show-as-btn[data-view="${v}"]`); await sleep(1500);
      o.views.push(await ev(`(() => { const a = document.querySelector('.board-area').getBoundingClientRect(), d = wk.all('.nomad-door').map((e) => { const r = e.getBoundingClientRect(); return { s: e.dataset.side, x: r.left + r.width / 2 }; }); return { v: '${v}', pressed: ${pressed}, lanes: !!document.querySelector('[data-board-lanes]'), left: d.filter((q) => q.s === 'left').length, right: d.filter((q) => q.s === 'right').length, clear: d.every((q) => q.x < a.left || q.x > a.right), grips: wk.all('.wz-sliver-grip, .wz-tutor-grip').length }; })()`));
      if (v === 'storyboard') o.story = await ev("({ lanes: wk.all('.board-lane').length, cards: wk.all('.board-sb-card').length, line: wk.all('.board-lane, .board-sb-card').filter(wk.line).length })");
      if (v === 'walk') o.doors = await ev("({ n: wk.all('.walk-door').length, capsules: wk.all('.walk-door').every((e) => wk.capsule(e) && !wk.line(e)) })");
      if (v === 'chart') o.modes = await ev(`(() => { const b = wk.all('.wz-pc-mode'); if (b.length !== 2) return { n: b.length }; const [p, q] = b.map((e) => e.getBoundingClientRect()); return { n: 2, capsules: b.every(wk.capsule), gap: Math.round(q.left - p.right), ringed: b.filter(wk.line).map((e) => e.getAttribute('aria-pressed')), act: b.filter(wk.line).every((e) => getComputedStyle(e).borderTopColor === wk.act()) }; })()`);
    }
    return o;
  };

  const S = [];
  for (const size of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) S.push(await run(size, room));
  const all = (f) => S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => [s.tag, f(s)]));
  ok('W1 the delete question: capsules, no drawn line, Trash 4.5 or better', all((s) => s.asked && s.del.n === 2 && s.del.capsules && !s.del.line && s.del.ratio >= 4.5), say((s) => s.del));
  // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 3: Arbor's, Flux's and Nomad's Publish have the one Export for the row of buttons), the old line verbatim:
  // ok("W2 Publish's row, All and None with it (black on black by night, before): capsules, none the browser's grey, words 4.5, the ticks in the act colour", all((s) => s.pub.n >= 10 && s.pub.capsules && s.pub.grey === 0 && s.pub.low >= 4.5 && s.pub.ticks > 0 && s.pub.accent), say((s) => s.pub));
  // PARKED (EXPORT, Dec 25; Fable's way out: where the window is, Publish's two Copies stand in it, so its row holds four buttons). The line as it stood, verbatim:
  // ok("W2 Publish's row, All and None with it (black on black by night, before): capsules, none the browser's grey, words 4.5, the ticks in the act colour", all((s) => s.pub.n >= 6 && s.pub.capsules && s.pub.grey === 0 && s.pub.low >= 4.5 && s.pub.ticks > 0 && s.pub.accent), say((s) => s.pub));
  ok("W2 Publish's row, All and None with it (black on black by night, before): capsules, none the browser's grey, words 4.5, the ticks in the act colour", all((s) => s.pub.n >= 4 && s.pub.capsules && s.pub.grey === 0 && s.pub.low >= 4.5 && s.pub.ticks > 0 && s.pub.accent), say((s) => s.pub));
  ok('W3 the seven pop-outs: no line down either side', all((s) => s.pops.length === 7 && s.pops.every((p) => p && !p.line && p.edge)), say((s) => s.pops.map((p) => p && `${p.id}:${p.line ? 'line' : ''}${p.edge ? '' : ' edge'}`)));
  // SUPERSEDED (MOBILE-B, Dec 25: piece O, the rail's foot: Settings is one row and one switch, no box). The original, verbatim:
  //>ok('W4 Settings: round switches, doors in capsules; the chosen room a capsule, nothing under it, 4.5', all((s) => s.settings.tracks > 0 && s.settings.round && s.settings.full === 1 && s.settings.doors > 1 && s.settings.capsules && s.room.capsule && s.room.under === 'none' && s.room.ratio >= 4.5), say((s) => [s.settings, s.room]));
  ok('W4 [successor] Settings: round switches, one plain row each with no box; the chosen room a capsule, nothing under it, 4.5', all((s) => s.settings.tracks > 0 && s.settings.round && s.settings.full === 1 && s.settings.doors > 1 && s.settings.plain && s.room.capsule && s.room.under === 'none' && s.room.ratio >= 4.5), say((s) => [s.settings, s.room]));
  ok("B1 the top row: the chosen view in a circle, the three words in capsules, no dotted square", all((s) => s.board && s.top.circle && s.top.others && s.top.found === 3 && s.top.caps && s.top.dotted === 0), say((s) => s.top));
  ok('B2 the five list views: a point of light each side, clear of the column, no handle', all((s) => s.views.length === 5 && s.views.every((v) => v.pressed && v.lanes && v.left > 0 && v.right > 0 && v.clear && v.grips === 0)), say((s) => s.views.map((v) => `${v.v} ${v.pressed ? '' : 'NOT PRESSED '}${v.left}+${v.right}${v.clear ? '' : ' over'} grips ${v.grips}`)));
  ok('B3 Lineage: two capsules with air between, only the chosen one ringed', all((s) => s.modes.n === 2 && s.modes.capsules && s.modes.gap >= 4 && J(s.modes.ringed) === '["true"]' && s.modes.act), say((s) => s.modes));
  ok("B4 the die a circle, the Walk's doors capsules, the Storyboard with no drawn line", all((s) => s.die.round && !s.die.line && s.doors.n >= 2 && s.doors.capsules && s.story.lanes >= 2 && s.story.cards >= 3 && s.story.line === 0), say((s) => [s.die, s.doors, s.story]));
  ok('B5 no point of light on the strip of shapes', all((s) => s.strip.on === 0 && s.strip.doors > 0), say((s) => s.strip));
  ok('B6 the open dice tray: no drawn line, Roll a capsule, its tools in circles, the one in hand ringed in the act colour', all((s) => s.tray.go && s.tray.tools >= 2 && s.tray.round && s.tray.on === 1 && s.tray.act && !s.tray.line), say((s) => s.tray));
  ok('B7 the Board stands still when Undo comes to the top row, and Undo is a capsule', all((s) => s.still.none && !!s.still.undo && s.still.undo.capsule && s.still.before === s.still.after), say((s) => s.still));
  // SUPERSEDED (NOMAD, Dec 27: since L128 her Page is as wide on a laptop as she reads it, so in this old look no margin at 1366 has the 240 a floating menu needs, and the menu is the drawer (keys.ts: no word on <html>), which its handle closes and which has no x of its own), kept verbatim:
  //>ok('L1 at 1366 a long tab takes the column over its point, or stands beside it; it shows two thirds of its room or all it holds, and its x is in sight', all((s) => s.pressed && s.menu.x && s.menu.top >= s.menu.bar && s.menu.bottom <= s.menu.foot + 1 && (s.menu.want <= s.menu.h + 1 || s.menu.h >= 0.8 * (s.menu.foot - s.menu.bar))), say((s) => s.menu));
  ok('L1 [successor] at 1366 a long tab takes the column over its point, or stands beside it, or is the drawer where no margin has 240; it shows two thirds of its room or all it holds, and a floating one has its x in sight', all((s) => s.pressed && (s.menu.x || (s.menu.way === null && /^1366/.test(s.tag))) && s.menu.top >= s.menu.bar && s.menu.bottom <= s.menu.foot + 1 && (s.menu.want <= s.menu.h + 1 || s.menu.h >= 0.8 * (s.menu.foot - s.menu.bar))), say((s) => s.menu));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 12 ? 0 : 1);
console.log(failed ? `NOMAD-WALK VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-WALK VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
