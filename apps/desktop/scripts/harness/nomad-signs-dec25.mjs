// THE FIFTEEN SIGNS IN NOMAD (Fable, Dec 25, 1:38 pm; styles/nomad-signs.css, nomad/signs.ts). Approved by Nick, Dec 25, 7:10 pm: on, with no switch. 1366 and 2560.
//   G0  control: in the old look (?land=0), while it stays, no mark is on the page and none of these signs is worn
//   G3  every rule of the sheet is under Nomad's own name, so no other look can wear one
//   G1  each of the fifteen is a sign: painted from its own drawing, no word beside it, the button's name kept, no two alike among those that stand together
//   G2  with Names on Icons the word stands with its sign
// Pictures: WS_FRAMES=<folder>
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt, oldSign } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z', FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1500)}`}`); };
const TEXT = 'Nobody argued with Mar about a hull. Jory Oake had learned that at nine, and again at nineteen, and he did not say anything now about the twelfth.', at = TEXT.indexOf('about a hull');
const MARKS = [{ id: 'sg-1', q: 'about a hull', pre: TEXT.slice(Math.max(0, at - 32), at), post: '.', c: 1, at: AT, h: at, note: 'Whose hull?' }];
const CARD = (id, text, x) => ({ id, kind: 'text', x, y: 0.08, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT });
const META = (k) => ({ id: 'm-' + k, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: k, updatedAt: AT });
const BOARD = ['card', 'line', 'picture'].map((k) => [k, `[data-board-edge="${k}"]`]), MAP = ['land', 'shape', 'river', 'place', 'road', 'border', 'name', 'ruler'].map((k) => [k, `[data-map-tool="${k}"]`]);
// what a button wears: the sign painted before it, and any word that shows in it or is written by its styles
const WEAR = (list) => `(() => ${J(list)}.map(([name, q]) => { const e = [...document.querySelectorAll(q)].find((x) => x.getBoundingClientRect().width > 2); if (!e) return { name, there: false };
  const host = e.matches('[data-world-door]') ? e.querySelector('.wz-strip-glyph') : e, ring = e.matches('[data-sign-of]'), b = ring ? getComputedStyle(e.querySelector('i')) : getComputedStyle(host, '::before'), a = getComputedStyle(e, '::after'), said = (c) => (/^"[^"]*[A-Za-z]/.test(c.content) && c.display !== 'none' ? c.content.slice(1, -1) : '');
  const texts = [...e.querySelectorAll('*')].filter((x) => !x.closest('svg') && [...x.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((x) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); let o = 1; for (let p = x; p && p !== e.parentElement; p = p.parentElement) o *= +getComputedStyle(p).opacity; return r.width > 3 && r.height > 3 && s.display !== 'none' && s.visibility !== 'hidden' && o > 0.05 && s.clipPath === 'none' && s.clip === 'auto'; }).map((x) => x.textContent.trim());
  const m = b.maskImage && b.maskImage !== 'none' ? b.maskImage : b.webkitMaskImage || ''; return { name, there: true, ring, sign: b.content !== 'none' && m.includes('data:image/svg') && parseFloat(b.width) >= 16 && b.display !== 'none' ? m.slice(-160) : '', word: [said(b), said(a), ...texts].filter(Boolean).join(' '), label: e.getAttribute('aria-label') || e.textContent.trim() }; }))()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `signs-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    for (const [W, H] of [[1366, 768], [2560, 1250]]) for (const [on, names, room] of [[false, false, 'dark'], [true, false, 'dark'], [true, false, 'light'], [true, true, 'dark']]) {   // `on` false: the old look
      const tag = `[${W} ${on ? 'signs' : 'old look'}${names ? ' names' : ''} ${room === 'dark' ? 'night' : 'day'}]`;
      try {
        await app.emulateDpr(1, W, H); await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','nomad'); Storage.prototype.setItem = () => {}; null");
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPrefs", { label: 'the seams', timeout: 30000 }).catch(() => {});
        await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road'), p = W.wrizoCreateProject('Chapters', 'creative'), mk = (o) => W.wrizoCreateJournalPage({ createdAt: '${AT}', source: 'page', origin: 'project', projectId: p.id, ...o }); mk({ id: 'sb', text: 'Who Knew', pageType: 'board', boxes: ${J([CARD('a', 'The Ninth Boat', 0.1), CARD('b', 'The Ledger', 0.4)])} }); mk({ id: 'sm', text: 'The Coast', pageType: 'board', boxes: ${J([META('map')])} }); mk({ id: 'sc', text: 'The Cast', pageType: 'board', boxes: ${J([META('people'), CARD('p', 'Maren Oake', 0.1)])} });
          W.wrizoSetProjectDrawer(p.id, d.id); W.wrizoPatchProject(p.id, { docSettings: { menuType: 'paper' } }); mk({ id: 'sp', text: ${J(TEXT)}, pageType: 'paper' }); W.wrizoPatchEntry('sp', { pageSettings: { marks: ${J(MARKS)} } }); localStorage.setItem('wrizo-mode-page-sp', 'drafting'); W.wrizoPrefs.set('railNames', { on: ${names} }); W.wrizoFlushNow(); return true; })()`);
        const go = async (id, ready) => { await ev(`history.replaceState(null, '', '/?reorg=1${on ? '' : '&land=0'}#/page/${id}'); null`); await app.reload(); await app.waitFor(`!document.querySelector('.wz-splash') && !!document.querySelector(${J(ready)})`, { label: id, timeout: 25000 }).catch(() => {}); await sleep(1400); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 20000 }).catch(() => {}); await sleep(1500); };
        await go('sb', '[data-board-edge="card"]'); /* NOMAD, Dec 26: a Board's squares and a Page's tabs stand round the one floating sign, each with its name always (Nick, 6:02 pm) */ if (on) await oldSign(app, '[data-board-edge="line"]'); const board = await ev(WEAR(on ? BOARD.map(([k]) => [k, `[data-sign-of="${k}"]`]) : BOARD)); await shot(`${W}-${on ? 'on' : 'off'}${names ? '-names' : ''}-${room}-board`);
        await go('sm', '[data-map-tool]'); await ev("typeof window.wrizoKeepLand === 'function' && window.wrizoKeepLand('coast', 5); null"); await sleep(1600); const map = await ev(WEAR(MAP)); await shot(`${W}-${on ? 'on' : 'off'}${names ? '-names' : ''}-${room}-map`);
        await go('sp', '.forward-only-editor'); const rail = await ev(WEAR([['world', '[data-world-door]']])); await menuAt(app, 'left', 'text'); await menuAt(app, 'left', 'figures'); const fig = await ev(WEAR([['figures', on ? '[data-sign-of="figures"]' : '#wz-sliver-tab-figures']])); await shot(`${W}-${on ? 'on' : 'off'}${names ? '-names' : ''}-${room}-page`);
        await menuAt(app, 'right', 'tutor'); await ev("document.querySelector('.wz-marks-eye')?.scrollIntoView({ block: 'center' }); null"); await sleep(400); const eye = await ev(WEAR([['hide-marks', '.wz-marks-eye']]));
        await ev("(() => { const e = document.querySelector('.forward-only-editor'), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const n = w.nextNode(); e.focus(); const s = getSelection(), r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 14); s.removeAllRanges(); s.addRange(r); document.dispatchEvent(new Event('selectionchange')); e.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); return true; })()"); await sleep(1200); const bar = await ev(WEAR([['comment', '.wz-marksbar [data-mark-comment]']])); await shot(`${W}-${on ? 'on' : 'off'}${names ? '-names' : ''}-${room}-marks`);
        const all = [...board, ...rail, ...map, ...fig, ...eye, ...bar], mark = await ev("document.documentElement.hasAttribute('data-nomad-signs')"), gone = all.filter((s) => !s.there).map((s) => s.name);
        if (!on) ok(`${tag} G0 control: no mark, and none of the signs`, !mark && all.filter((x) => x.there).length > 5 && all.filter((x) => x.sign && x.name !== 'comment' && x.name !== 'hide-marks').length === 0, { mark, signed: all.filter((x) => x.sign).map((x) => x.name), there: all.filter((x) => x.there).map((x) => x.name) });
        else if (!names) ok(`${tag} G1 each of the fifteen is a sign, with no word beside it, its name kept, no two alike`, mark && all.length === 15 && gone.length === 0 && all.every((s) => s.sign && (s.ring ? s.word : !s.word) && s.label) && new Set(all.map((s) => s.sign)).size === 15, { mark, gone, bad: all.filter((s) => s.there && (!s.sign || (s.ring ? !s.word : s.word) || !s.label)), kinds: new Set(all.map((s) => s.sign)).size });
        else ok(`${tag} G2 with Names on Icons the rail, the strip and the Map's tools say their word with the sign`, mark && [...board, ...rail, ...map].every((s) => s.there && s.sign && s.word), [...board, ...rail, ...map].filter((s) => !s.sign || !s.word));
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
    const own = await ev("(() => { const out = []; let n = 0; const go = (rs) => { for (const r of rs) { if (r.selectorText && r.selectorText.includes('data-nomad-signs')) { n += 1; if (!r.selectorText.split(/,(?![^(]*\\))/).every((x) => /data-theme=.nomad/.test(x))) out.push(r.selectorText.slice(0, 160)); } if (r.cssRules && r.cssRules.length) go(r.cssRules); } }; for (const s of document.styleSheets) { try { go(s.cssRules); } catch {} } return { n, out }; })()");
    ok('G3 every rule of the signs is under Nomad', own.n > 20 && own.out.length === 0, own);
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`NOMAD-SIGNS-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
