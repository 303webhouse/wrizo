// board-views-dec23.mjs - ONE SET OF ICONS, AND A STORYBOARD THAT SHOWS HER WORDS (Fable, Dec 23, 1:11 pm: "Split Screen's Board: icons, not words. Its views are the Board's own icons, in the same order; Full Screen and Close are icons at
// the right end" and "Storyboard cuts her words. A Card shows all its words up to eight lines, then fades as your Cards do now; the lane chooser wakes under the pointer or on focus"). Four themes, at 2560 x 1250 and 1366 x 768:
//   I1  beside a Page the Board's views are drawn with the Board's own icons (the same paths as its top row), in its order, no word shown; each says its name to a screen reader, and in the small pop-up under the pointer
//   I2  Full Screen and Close are icons at the right end of the panel's head, 24 px or more to press, named; Full Screen opens the Board and Close shuts the panel
//   S1  in Storyboard a Card of up to eight lines shows every word; a longer one stops at eight and fades
//   S2  at rest its arrows and its lane chooser are not seen and take no line; under the pointer they are there and can be pressed, and on the keyboard's focus too; the chooser moves the Card to its lane
//   S3  the same words in the Storyboard beside a Page
// Verdict: `BOARD-VIEWS VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const T = (id, x, text, m = {}) => ({ id, kind: 'text', x, y: 0.05, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT, ...m });
const LONG = Array.from({ length: 60 }, (_, i) => `The toll book, page ${i + 1}: a boat, a debt, a name in red.`).join(' ');
const MID = 'The bell rings at low water and nobody owns up to it. Ask Mara who was on the wall that night, and nobody else, until morning.';
const BOXES = [T('v1', 0.03, MID, { laneId: 'l1', seq: 1 }), T('v2', 0.24, LONG, { laneId: 'l1', seq: 2 }), T('v3', 0.45, 'Hesper Oake\nKeeps the harbour at Varn.\nLies about the tables.', { laneId: 'l2', seq: 1 }),
  { id: 'bm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', lanes: [{ id: 'l1', title: 'Low water' }, { id: 'l2', title: 'The guild' }], updatedAt: AT }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const LIB = `window.vw = { seen: (e) => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; } }; true`;
  const go = async (id, wait) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); const there = await soft(`!!document.querySelector(${J(wait)}) && !document.querySelector('.wz-splash')`, 20000); await sleep(1300); await ev(LIB); return there; };
  const CARD = (root, id) => `(() => { const c = document.querySelector('${root} [data-sb-card="${id}"]'); if (!c) return null; const l = c.querySelector('.board-sb-card-label'), s = getComputedStyle(l), k = c.querySelector('.board-sb-card-ctl'), r = c.getBoundingClientRect(), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
    return { words: l.textContent.replace(/\\s+/g, ' ').trim(), lines: Math.round(10 * l.clientHeight / lh) / 10, hid: Math.max(0, l.scrollHeight - l.clientHeight), side: Math.max(0, l.scrollWidth - l.clientWidth), more: l.hasAttribute('data-more'), mask: s.maskImage !== 'none' && s.maskImage !== '', h: Math.round(r.height), text: l.clientHeight, ctl: vw.seen(k), x: r.left + r.width / 2, y: r.top + Math.min(20, r.height / 2) }; })()`;
  const S = [];
  for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    const o = { tag: `${theme} ${w}`, theme };
    await app.emulateDpr(1, w, h); await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-vw-page', 'drafting'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'vw-page', text: 'The tide went out farther than anyone in Corrow had seen it go.', createdAt: AT, source: 'page', origin: 'loose' })}); window.wrizoCreateJournalPage(${J({ id: 'vw-board', text: 'The Crossing', pageType: 'board', origin: null, source: null, createdAt: AT, boxes: BOXES })}); window.wrizoFlushNow(); true`); await sleep(300);
    // the Board itself: its icons, then its Storyboard
    o.board = await go('vw-board', '.board-canvas [data-box-id="v1"]');
    o.own = await ev("[...document.querySelectorAll('.reorg-top .show-as-btn[data-view]')].map((b) => [b.dataset.view, b.querySelector('path')?.getAttribute('d') || null, b.getAttribute('aria-label')])");
    await ev("document.querySelector('.show-as-btn[data-view=\"storyboard\"]')?.click(); null"); await app.mouseMove(w / 2, h - 6); await sleep(1000);
    o.mid = await ev(CARD('.board-storyboard', 'v1')); o.long = await ev(CARD('.board-storyboard', 'v2')); o.three = await ev(CARD('.board-storyboard', 'v3'));
    if (o.mid) {
      await app.mouseMove(o.mid.x, o.mid.y); await sleep(450);
      o.over = await ev(`(() => { const c = document.querySelector('.board-storyboard [data-sb-card="v1"]'), s = c.querySelector('.board-sb-lane'), d = c.querySelector('.board-sb-down'), at = (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t === e || e.contains(t); }; return { lane: vw.seen(s) && at(s), down: vw.seen(d) && at(d), h: Math.round(c.getBoundingClientRect().height) }; })()`);
      await app.mouseMove(w / 2, h - 6); await sleep(450);
      o.focus = await ev("(() => { const s = document.querySelector('.board-storyboard [data-sb-card=\"v1\"] .board-sb-lane'); s.focus(); return true; })()"); await sleep(400); o.focus = await ev("vw.seen(document.querySelector('.board-storyboard [data-sb-card=\"v1\"] .board-sb-card-ctl'))");
      await ev("(() => { const s = document.querySelector('.board-storyboard [data-sb-card=\"v3\"] .board-sb-lane'); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, 'l1'); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()"); await sleep(500);
      o.lane = await ev("document.querySelector('[data-sb-card=\"v3\"]').closest('.board-lane').dataset.laneId");
    }
    // beside a Page
    await go('vw-page', '.forward-only-editor'); await ev("window.wrizoSplit.open('vw-page', { entryId: 'vw-board' }); null"); await soft("!!document.querySelector('[data-split-view]')", 9000); await sleep(1000);
    o.split = await ev(`(() => { const p = document.querySelector('.wz-split-asset').getBoundingClientRect(), b = [...document.querySelectorAll('[data-split-view]')], act = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { icon: !!e.querySelector('svg') && vw.seen(e.querySelector('svg')), word: e.innerText.trim(), name: e.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), gap: Math.round(p.right - r.right), top: Math.round(r.top - p.top) }; };
      return { views: b.map((e) => [e.getAttribute('data-split-view'), e.querySelector('path')?.getAttribute('d') || null, e.getAttribute('aria-label')]), shown: b.map((e) => e.innerText.trim()).join(''), pressed: b.filter((e) => e.getAttribute('aria-pressed') === 'true').length, full: act('[data-split-full]'), close: act('[data-split-close]') }; })()`);
    // SUCCESSOR (FIX; Nick, Dec 30, 6:53: Nomad says a mark's word only after the pointer has rested on it for two seconds, in its own pop-up). The old line, verbatim:
    //> const v = await ev("(() => { const r = document.querySelectorAll('[data-split-view]')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"); await app.mouseMove(v.x, v.y); await sleep(500);
    const v = await ev("(() => { const r = document.querySelectorAll('[data-split-view]')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"); await app.mouseMove(v.x, v.y); await sleep(2400);
    // SUCCESSOR (FIX; Nick, Dec 30, 6:53: Nomad says a mark's word only after the pointer has rested on it for two seconds, in its own pop-up). The old line, verbatim:
    //> o.tip = await ev("(() => { const t = [...document.querySelectorAll('.wz-rail-tip')].find(vw.seen); return t ? t.textContent.trim() : null; })()");
    o.tip = await ev("(() => { const t = [...document.querySelectorAll('.wz-rail-tip, .nomad-word[data-nomad-tip]')].find(vw.seen); return t ? t.textContent.trim() : null; })()");
    await ev("document.querySelector('[data-split-view=\"storyboard\"]').click(); null"); await app.mouseMove(10, h - 6); await sleep(900);
    o.beside = await ev(CARD('.wz-split-asset .board-storyboard', 'v1')); o.besideLong = await ev(CARD('.wz-split-asset .board-storyboard', 'v2'));
    await ev("document.querySelector('[data-split-close]').click(); null"); await sleep(500); o.shut = await ev("!document.querySelector('.wz-split-asset')");
    S.push(o);
  }
  const all = (f) => S.every((s) => { try { return !!f(s); } catch { return false; } }), say = (f) => J(S.map((s) => { try { return [s.tag, f(s)]; } catch (e) { return [s.tag, String(e).slice(0, 50)]; } }));
  // SUPERSEDED (Dec 25, piece H: the Board's own row is words now, so there are no top-row icons to match; beside a Page the views stay icons and are called by the row's words), verbatim:
  //> const same = (s) => { const own = Object.fromEntries(s.own.map((q) => [q[0], q[1]])), order = s.own.map((q) => q[0]); const v = s.split.views; return v.length >= 3 && v.every((q) => q[1] && q[1] === own[q[0]] && q[2]) && v.every((q, i) => i === 0 || order.indexOf(q[0]) > order.indexOf(v[i - 1][0])); };
  // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
  //> const same = (s) => { const v = s.split.views; return v.map((q) => q[0]).join() === 'open,storyboard,outline' && v.every((q) => q[1]) && v.map((q) => q[2]).join() === 'Cards,Storyboard,Plan'; };
  const same = (s) => { const v = s.split.views; return v.map((q) => q[0]).join() === 'open,storyboard,outline' && v.every((q) => q[1]) && v.map((q) => q[2]).join() === 'Board,Storyboard,Plan'; };
  // SUPERSEDED (Dec 25, piece H: the row holds two words and More, so it has two entries, not three), verbatim:
  //> ok("I1 beside a Page the views are the Board's own icons, in its order, no word shown, named under the pointer", all((s) => s.board && s.own.length >= 3 && same(s) && s.split.shown === '' && s.split.pressed === 1 && s.tip === s.split.views[1][2]), say((s) => [s.split.shown, s.split.views.map((q) => [q[0], !!q[1], q[2]]), s.tip]));
  ok("I1 beside a Page the views are icons, in the Board's order, called by its row's words, no word shown, named under the pointer", all((s) => s.board && s.own.length >= 2 && same(s) && s.split.shown === '' && s.split.pressed === 1 && s.tip === s.split.views[1][2]), say((s) => [s.split.shown, s.split.views.map((q) => [q[0], !!q[1], q[2]]), s.tip]));
  ok('I2 Full Screen and Close are icons at the right end, named, big enough to press; Close shuts it', all((s) => [s.split.full, s.split.close].every((q) => q.icon && q.word === '' && !!q.name && q.w >= 24 && q.h >= 24) && s.split.close.gap <= 24 && s.split.full.gap > s.split.close.gap && s.split.full.top <= 24 && s.shut), say((s) => [s.split.full, s.split.close, s.shut]));
  // SUCCESSOR (FIX, Jan 1: Fable, Jan 1 (l137-6): the words never leave the frame; where they are longer than it they fade, at any number of lines; beside a Page the large screen's frames show a short note whole). The old line:
  //> ok('S1 up to eight lines every word shows; a longer Card stops at eight and fades', all((s) => s.mid.words.endsWith('until morning.') && s.mid.hid <= 1 && s.mid.side <= 1 && !s.mid.more && s.three.words.includes('Lies about the tables.') && s.three.hid <= 1 && s.long.lines <= 8.1 && s.long.lines >= 7.5 && s.long.hid > 20 && s.long.more && s.long.mask), say((s) => [s.mid.lines, s.mid.hid, s.three.lines, s.long.lines, s.long.hid, s.long.more]));
  ok('S1 the words never leave the frame: a note that fits shows whole, a longer one fades', all((s) => s.mid.words.endsWith('until morning.') && s.mid.side <= 1 && s.mid.text <= s.mid.h && (s.mid.hid <= 1 || s.mid.mask) && s.three.words.includes('Lies about the tables.') && s.three.hid <= 1 && s.long.text <= s.long.h && s.long.hid > 20 && s.long.mask), say((s) => [s.mid.lines, s.mid.hid, s.three.lines, s.long.lines, s.long.hid, s.long.mask, s.long.text, s.long.h]));
  ok('S2 the arrows and the lane chooser take no line at rest, wake under the pointer and on focus, and work', all((s) => !s.mid.ctl && s.mid.h - s.mid.text <= 24 && s.over.lane && s.over.down && Math.abs(s.over.h - s.mid.h) <= 1 && s.focus === true && s.lane === 'l1'), say((s) => [s.mid.ctl, s.mid.h, s.mid.text, s.over, s.focus, s.lane]));
  // SUCCESSOR (FIX, Jan 1: Fable, Jan 1 (l137-6): the words never leave the frame; where they are longer than it they fade, at any number of lines; beside a Page the large screen's frames show a short note whole). The old line:
  //> ok('S3 the same words in the Storyboard beside a Page', all((s) => s.beside.words.endsWith('until morning.') && s.beside.hid <= 1 && s.beside.side <= 1 && s.besideLong.lines <= 8.1 && s.besideLong.more), say((s) => [s.beside && s.beside.lines, s.beside && s.beside.hid, s.besideLong && s.besideLong.lines]));
  ok('S3 the same words in the Storyboard beside a Page: whole on a large screen, and never out of the frame', all((s) => s.beside.words.endsWith('until morning.') && s.beside.side <= 1 && s.beside.text <= s.beside.h && (/2560/.test(s.tag) ? s.beside.hid <= 1 : s.beside.hid <= 1 || s.beside.mask) && s.besideLong.text <= s.besideLong.h && (s.besideLong.hid <= 1 || s.besideLong.mask)), say((s) => [s.beside && s.beside.lines, s.beside && s.beside.hid, s.beside && s.beside.mask, s.besideLong && s.besideLong.lines, s.besideLong && s.besideLong.mask]));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 5 ? 0 : 1);
console.log(failed ? `BOARD-VIEWS VERIFY: FAIL (${failed} of ${checks.length})` : `BOARD-VIEWS VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
