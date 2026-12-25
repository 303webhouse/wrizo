// nomad-five-dec23.mjs - FIVE MENDS IN NOMAD (Fable, Dec 23, 2:40 pm: "all five yes"). At 2560 x 1250 and 1366 x 768, by day and by night; the one door in all four themes:
//   K1  on a Board a menu asked by key opens at the window's side (Front at the left, Back at the right), its head under the top row; a press on a point still opens it from the point
//   K2  Search, asked from the top row, floats at the right: her Page is as wide as it was, and the panel is 240 wide or more
//   K3  one door to a Board's Pages: it says "Start Pages" on a Board with none and "Pages" on a Board with one; it stands once, in every theme, and leads to a Page
//   K4  the Text tab: one row with the face in force and its two small marks, the size beside it or under it; no list until she presses it; then the whole list, with no scroll bar of its own
//   K5  the day's white path is masked under each Card's words, with a soft edge; while a Card is dragged the mask does not change, and when she lets go it is where the words are
//   K6  the one door took the second Start Pages button away, which held the top row's height: a Board stands still when Undo comes to the row, with Pages or without, in all four themes at 2560 and 1366 (with Pages it went down 4 px in Machina and 1 in Nomad: Fable, Dec 23, 6:02 pm)
// Verdict: `NOMAD-FIVE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';
import { openBox, shutBox, findAndReplace } from './find-box/doors.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, i, text) => ({ id, kind: 'text', x: 0.05 + i * 0.24, y: 0.3, w: 0.2, h: 0.1, z: i + 1, text, updatedAt: AT });
const BOXES = [T('f1', 0, 'The bell rings at low water and nobody owns up to it.'), T('f2', 1, 'Mara crosses before dawn.'), T('f3', 2, 'What the sea lends, it wants back.')];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const key = async (k, code, vk) => { await ev('document.activeElement?.blur(); null'); for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2 }); await sleep(1100); };
  const shut = async (sel) => { await ev(`(() => { const b = [...document.querySelectorAll('${sel} button')].find((e) => e.getBoundingClientRect().width && /close|^×$/i.test((e.getAttribute('aria-label') || '') + e.textContent.trim())); if (b) b.click(); return !!b; })()`); await sleep(600); };
  const RECT = (sel) => `(() => { const e = document.querySelector('${sel}'); if (!e || e.getAttribute('data-open') === 'false') return null; const r = e.getBoundingClientRect(); return r.width < 40 ? null : { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), vw: innerWidth }; })()`;
  const start = async (theme, w, h) => {
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'fv-page', text: 'The tide went out farther than anyone in Corrow had seen it go.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'fv-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); localStorage.setItem('wrizo-mode-page-fv-page', 'drafting'); window.wrizoFlushNow(); true`); await sleep(300);
  };
  const go = async (id, room, wait) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await soft(`!!document.querySelector(${J(wait)}) && !document.querySelector('.wz-splash')`, 20000); if (room) { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`, 6000); } await sleep(1700); };
  const S = [], D = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const room of ['light', 'dark']) {
    const o = { tag: `${w} ${room}`, room }; await start('nomad', w, h);
    await go('fv-board', room, '.board-canvas [data-box-id="f1"]');
    o.bar = await ev("Math.round(Math.max(0, ...[...document.querySelectorAll('.chrome-top')].map((e) => e.getBoundingClientRect().bottom)))");
    o.funnel = await ev("Math.round(document.querySelector('[data-filter-funnel]').getBoundingClientRect().bottom)");
    await key('[', 'BracketLeft', 219); o.front = await ev(RECT('.wz-sliver-panel')); await shut('.wz-sliver-panel');
    await key(']', 'BracketRight', 221); o.back = await ev(RECT('.wz-tutor-panel')); await shut('.wz-tutor-panel');
    o.point = await ev("(() => { const d = document.querySelector('.nomad-door[data-side=\"left\"]'); if (!d) return null; const r = d.getBoundingClientRect(); d.click(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await sleep(1100); o.from = await ev(RECT('.wz-sliver-panel')); await shut('.wz-sliver-panel');
    if (room === 'light') {
      const M = "(() => { const g = document.querySelector('.nomad-path[mask]'), m = [...document.querySelectorAll('#nomad-path-clear rect[data-clear]')]; return { masked: !!g && getComputedStyle(g).mask !== 'none', n: m.length, soft: m.every((e) => (e.getAttribute('filter') || '').includes('nomad-path-soft')), at: m.map((e) => ['x', 'y', 'width', 'height'].map((k) => +e.getAttribute(k))) }; })()";
      const W = "[...document.querySelectorAll('[data-board-window] .board-box > .board-text')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })";
      const under = (m, words) => m.n === words.length && words.every((q) => m.at.some(([x, y, ww, hh]) => x <= q[0] - 6 && y <= q[1] - 3 && x + ww >= q[2] + 6 && y + hh >= q[3] + 3));
      await sleep(2300); const a = await ev(M); o.path = { ...a, before: under(a, await ev(W)) };
      const c = await ev("(() => { const r = document.querySelector('[data-box-id=\"f2\"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + 12 }; })()");
      await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); for (let i = 1; i <= 6; i += 1) { await app.mouseMove(c.x + 6 * i, c.y + 16 * i); await sleep(30); } await sleep(2400); o.path.still = J((await ev(M)).at) === J(a.at); await app.mouseUp(c.x + 36, c.y + 96); await sleep(2600); const b = await ev(M); o.path.after = under(b, await ev(W)) && J(b.at) !== J(a.at);
    }
    await go('fv-page', room, '.forward-only-editor');
    const page = "(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; })()"; o.page = [await ev(page)];
    // PARKED (EXPORT; piece J, Dec 25: asked from the top row, Search is the box over her Page; the panel that floats at the right opens from its "Find and Replace"). As the lines stood, verbatim:
    //   await ev("document.querySelector('[data-top-search]').click(); null"); await sleep(1500); o.search = await ev(RECT('.wz-tutor-panel')); o.way = await ev("document.documentElement.getAttribute('data-nomad-back-at')"); o.page.push(await ev(page));
    await openBox(app); await sleep(600); o.box = await ev(RECT('.wz-find')); o.page.push(await ev(page)); await shutBox(app);
    await findAndReplace(app, { replace: false }); await sleep(1500); o.search = await ev(RECT('.wz-tutor-panel')); o.way = await ev("document.documentElement.getAttribute('data-nomad-back-at')"); o.page.push(await ev(page));
    await app.key('Escape'); await sleep(700); await shut('.wz-tutor-panel'); await go('fv-page', room, '.forward-only-editor');
    await key('[', 'BracketLeft', 219);
    const FONT = "(() => { const p = document.querySelector('.wz-sliver-panel'), q = (s) => { const e = p.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width < 1 ? null : { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), m: Math.round(r.top + r.height / 2) }; }; const pr = p.getBoundingClientRect(), l = p.querySelector('.wz-type-list-inline'), s = l && getComputedStyle(l); return { in: Math.round(pr.right), face: q('.reorg-v2-fontbox > .wz-type-face'), word: p.querySelector('.wz-type-face')?.textContent.trim(), marks: [...p.querySelectorAll('.reorg-v2-fontbox .reorg-v2-scope')].map((e) => { const r = e.getBoundingClientRect(), v = e.querySelector('svg')?.getBoundingClientRect(); return { m: Math.round(r.top + r.height / 2), r: Math.round(r.right), w: Math.round(r.width), icon: !!v && v.width > 8, name: e.getAttribute('aria-label') }; }), size: q('.wz-type-size'), list: l && s.display !== 'none' ? { own: l.scrollHeight - l.clientHeight, over: s.overflowY, rows: l.querySelectorAll('.wz-type-row').length, t: Math.round(l.getBoundingClientRect().top) } : null }; })()";
    o.font = await ev(FONT); await ev("document.querySelector('.reorg-v2-fontbox > .wz-type-face')?.click(); null"); await sleep(900); o.fontOpen = await ev(FONT);
    S.push(o);
  }
  // the Board's top before her first change and after it, and whether Undo came: [width, before, after, Undo]
  const still = async () => { const out = []; for (const [w, h] of [[2560, 1250], [1366, 768]]) {
    await app.emulateDpr(1, w, h); await go('fv-board', null, '.board-canvas [data-box-id="f2"]');
    const top = "Math.round(document.querySelector('.board-canvas').getBoundingClientRect().top * 2) / 2", undo = "[...document.querySelectorAll('.chrome-top .sprint-actions > button')].some((b) => b.getBoundingClientRect().width > 0 && b.textContent.trim() === 'Undo')";
    const a = await ev(top), none = !(await ev(undo)), c = await ev("(() => { const r = document.querySelector('[data-box-id=\"f2\"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + 12 }; })()");
    await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); for (let i = 1; i <= 6; i += 1) { await app.mouseMove(c.x + 5 * i, c.y + 8 * i); await sleep(30); } await app.mouseUp(c.x + 30, c.y + 48); await sleep(1800);
    out.push([w, a, await ev(top), none && await ev(undo)]); } return out; };
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    const o = { theme }; await start(theme, 1366, 768); o.still = await still(); await go('fv-board', null, '.board-canvas [data-box-id="f1"]');
    // SUPERSEDED (Dec 25, piece H: a Board's own doors (Pages, Start Pages) stand under More), verbatim:
    //> const DOORS = "[...document.querySelectorAll('.chrome-top button, .chrome-top a')].filter((e) => e.getBoundingClientRect().width > 0 && /start pages|^pages/i.test(e.textContent.trim())).map((e) => e.textContent.trim().replace(/\\s+/g, ' '))";
    const DOORS = "[...document.querySelectorAll('.chrome-top button, .chrome-top a, [data-board-more-menu] button, [data-board-more-menu] a')].filter((e) => e.getBoundingClientRect().width > 0 && /start pages|^pages/i.test(e.textContent.trim())).map((e) => e.textContent.trim().replace(/\\s+/g, ' '))";
    // SUPERSEDED (Dec 25, piece H: a Board's own doors (Pages, Start Pages) stand under More), verbatim:
    //> o.none = await ev(DOORS); await ev("[...document.querySelectorAll('.board-door')].find((e) => e.getBoundingClientRect().width > 0)?.click(); null"); await sleep(1600); o.led = await ev("[location.hash, !!document.querySelector('.forward-only-editor, .mode-page')]");
    await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400);
    // SUCCESSOR (POLISH, Dec 25: the door under More is a row of that menu, not a .board-door). The press as it stood:
    //> [...document.querySelectorAll('.board-door')].find((e) => e.getBoundingClientRect().width > 0)?.click()
    o.none = await ev(DOORS); await ev("[...document.querySelectorAll('[data-board-door=page]')].find((e) => e.getBoundingClientRect().width > 0)?.click(); null"); await sleep(1600); o.led = await ev("[location.hash, !!document.querySelector('.forward-only-editor, .mode-page')]");
    await ev("window.wrizoPairPages ? window.wrizoPairPages('fv-board', 'fv-page') : null"); await ev("document.querySelector('.forward-only-editor')?.focus(); null"); await app.typeKeys('The first words of it'); await sleep(2600);
    // SUPERSEDED (Dec 25, piece H: a Board's own doors (Pages, Start Pages) stand under More), verbatim:
    //> await go('fv-board', null, '.board-canvas [data-box-id="f1"]'); o.some = await ev(DOORS); o.paired = await still(); D.push(o);
    await go('fv-board', null, '.board-canvas [data-box-id="f1"]'); await ev("document.querySelector('[data-board-more]')?.click(); null"); await sleep(400); o.some = await ev(DOORS); o.paired = await still(); D.push(o);
  }
  const all = (f, list = S) => list.length > 0 && list.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f, list = S) => J(list.map((s) => { try { return [s.tag || s.theme, f(s)]; } catch (e) { return [s.tag || s.theme, String(e).slice(0, 60)]; } }));
  ok('K1 on a Board, by key, at the window\'s side; from the point on a press', all((s) => s.front.l <= 20 + (s.front.vw > 0 ? 84 : 0) && s.front.t >= s.bar && s.front.t <= s.bar + 40 && s.front.t >= s.funnel && s.back.r >= s.back.vw - 20 && s.back.t >= s.bar && s.back.t <= s.bar + 40 && s.from && s.point && s.from.l <= s.point.x + 14 && s.from.r >= s.point.x - 14), say((s) => [s.bar, s.funnel, s.front, s.back, s.point, s.from]));
  // PARKED (EXPORT; the same). As the lines stood, verbatim:
  //   ok('K2 Search floats at the right and her Page keeps its width', all((s) => !!s.way && s.search.w >= 240 && s.search.r >= s.search.vw - 20 && J(s.page[0]) === J(s.page[1])), say((s) => [s.way, s.search, s.page]));
  ok('K2 the box stands in the middle over her Page; its Find and Replace panel floats at the right; her Page keeps its width', all((s) => !!s.box && Math.abs(s.box.l + s.box.w / 2 - s.box.vw / 2) <= 40 && !!s.way && !!s.search && s.search.w >= 240 && s.search.r >= s.search.vw - 20 && s.page.length === 3 && s.page.every((p) => J(p) === J(s.page[0]))), say((s) => [s.box, s.way, s.search, s.page]));
  ok('K3 one door to a Board\'s Pages, Start Pages and then Pages, in four themes', all((s) => s.none.length === 1 && /start pages/i.test(s.none[0]) && s.led[1] && s.some.length === 1 && /^pages/i.test(s.some[0]), D) && D.length === 4, say((s) => [s.none, s.led, s.some], D));
  ok('K4 the face, its two marks and the size; the list on a press, whole, with no bar of its own', all((s) => { const f = s.font, g = s.fontOpen; return f.face && f.word && f.marks.length === 2 && f.marks.every((m) => m.icon && m.name && Math.abs(m.m - f.face.m) <= 3 && m.r <= f.in) && f.size && f.size.r <= f.in && (s.tag.startsWith('2560') ? Math.abs(f.size.m - f.face.m) <= 4 : f.size.t >= f.face.t - 12) && f.list === null && g.list && g.list.rows >= 5 && g.list.own <= 1 && g.list.over !== 'auto' && g.list.over !== 'scroll' && g.list.t >= g.face.b - 2; }), say((s) => [s.font, s.fontOpen && s.fontOpen.list]));
  ok('K5 the white path is masked under the words with a soft edge, stands still in a drag, and follows when she lets go', all((s) => s.path.masked && s.path.soft && s.path.n === 3 && s.path.before && s.path.still && s.path.after, S.filter((s) => s.room === 'light')), say((s) => s.path && { ...s.path, at: s.path.at[0] }));
  // PARKED, NOT DELETED (Fable, Dec 23, 6:02 pm: a Board with Pages too). As it stood, verbatim:
  //>ok('K6 a Board with no Pages stands still when Undo comes to its top row, in four themes', all((s) => s.still.length === 2 && s.still.every(([, a, b, u]) => u && a === b), D) && D.length === 4, say((s) => s.still, D));
  ok('K6 a Board stands still when Undo comes to its top row, without Pages and with them, in four themes', all((s) => [s.still, s.paired].every((m) => m.length === 2 && m.every(([, a, b, u]) => u && a === b)), D) && D.length === 4, say((s) => [s.still, s.paired], D));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
console.log(failed ? `NOMAD-FIVE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-FIVE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
