// GLITCH v3 AND "SCREEN TEARS" (flourish-v3 brief §1-§2, Nick's Nov 28 notes) on the real app, real defaults, Flux's Draft with the Pages menu to hand. The idle clock is told how long she has been still
// (window.__f3IdleShift) and, where a reading needs one, the beats are told their kind (window.__f3IdleKind). The pure rules are glitch-v3-unit.mjs.
//   LET  every covered word is replaced by letters and numbers only, its own length, with at least one of its own letters where it stood
//   ANY  from the first stage (30 s), not only her page: chrome words come too
//   REG  a region beat covers words of ONE region only - the top bar, the rail, or one menu
//   PAR  a paragraph beat covers words of ONE of her paragraphs, never the caret's line
//   BOTH a paragraph and a region together
//   KIND left alone, no two beats in a row are the same kind, and more than one kind comes
//   CAP  no beat covers more than about a quarter of the window
//   OFF  screen tears are off: no band even at the ceiling · TEAR her switch on: v2's bands; Distraction Free, Flicker off, reduced motion and Ambiance 0 still stop everything
//   ROW  Docs > Session: "Screen tears" directly under Flicker with its line; On saves users.prefs.screenTears { on: true } on this device; greyed under Distraction Free; Flux only
//   WIRE nothing in Wire In
// Run: node scripts/harness/glitch-v3.mjs (from apps/desktop; Actions or the box). GLITCH_SHOTS=<dir> writes frames.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// the app's switch (Dec 5): pressed with a real pointer, and only if it does not already read as wanted; false when no pointer can reach it
async function appSwitch(app, sel, on) {
  const p = await app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled || (b.getAttribute('aria-checked') === 'true') === ${on}) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
  if (!p) return false;
  await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
  return true;
}

const SHOTS = process.env.GLITCH_SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const ID = 'gv3-page';
const TEXT = Array.from({ length: 12 }, (_, i) => `Paragraph ${i} keeps going along the river under the window of the quiet room.`).join(String.fromCharCode(10));
const REGIONS = '.chrome-top, .desk-frame-strip, .wz-cascade-panel[data-visible="true"], .wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"]';

// each beat as it is put up: its kind, its words, where each stands (her paragraph's index, or the region's), the box they make
const WATCH = `(() => {
  const L = document.querySelector('[data-flux3-idle]'); window.__g3 = []; if (!L) return false;
  if (window.__g3mo) window.__g3mo.disconnect();
  const rows = () => [...document.querySelectorAll('.forward-only-editor > *')];
  const where = (cx, cy) => { const ri = rows().findIndex((r) => { const b = r.getBoundingClientRect(); return cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom; });
    if (ri >= 0) return 'row:' + ri;
    const gi = [...document.querySelectorAll(${J(REGIONS)})].findIndex((r) => { const b = r.getBoundingClientRect(); return cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom; });
    return gi >= 0 ? 'region:' + gi : 'else'; };
  (window.__g3mo = new MutationObserver((ms) => { const items = [];
    for (const m of ms) m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('flux3-idle-word')) { const r = n.getBoundingClientRect(); const at = where(r.left + r.width / 2, r.top + r.height / 2); const ed = document.querySelector('.forward-only-editor'), row = at.startsWith('row:') ? rows()[Number(at.slice(4))] : null; const scale = ed && ed.offsetWidth ? ed.getBoundingClientRect().width / ed.offsetWidth : 1; items.push({ word: n.dataset.word, shown: n.textContent, at, box: [r.left, r.top, r.right, r.bottom], size: parseFloat(getComputedStyle(n).fontSize), want: row ? parseFloat(getComputedStyle(row).fontSize) * scale : null, scale }); } });
    const band = ms.some((m) => [...m.addedNodes].some((n) => n.classList && n.classList.contains('flux3-glitch-fringe-top')));
    if (items.length || band) { const sel = getSelection(), c = sel.rangeCount ? sel.getRangeAt(0).getClientRects()[0] : null;
      window.__g3.push({ t: performance.now(), kind: L.dataset.beat || null, items, band, caret: c ? [c.top, c.bottom] : null, vw: innerWidth, vh: innerHeight }); } })).observe(L, { childList: true });
  return true;
})()`;

const reads = (w) => w.shown.length === w.word.length && /^[\p{L}\p{N}]+$/u.test(w.shown) && w.shown !== w.word && [...w.word].some((c, i) => w.shown[i] === c);
const union = (items) => { const l = Math.min(...items.map((i) => i.box[0])), t = Math.min(...items.map((i) => i.box[1])), r = Math.max(...items.map((i) => i.box[2])), b = Math.max(...items.map((i) => i.box[3])); return (r - l) * (b - t); };
const groups = (beat) => ({ rows: [...new Set(beat.items.filter((i) => i.at.startsWith('row:')).map((i) => i.at))], regions: [...new Set(beat.items.filter((i) => i.at.startsWith('region:')).map((i) => i.at))], other: beat.items.filter((i) => i.at === 'else').length });
const inCap = (beat) => { const g = groups(beat); const area = [...g.rows, ...g.regions].reduce((a, k) => a + union(beat.items.filter((i) => i.at === k)), 0); return area <= beat.vw * beat.vh * 0.26; };

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const shot = async (name) => { if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')); };
  const open = async ({ theme = 'flux', tears = false, df = false, flicker = true, dial = 50, reduced = false, mode = 'drafting', w = 1366, h = 768 } = {}) => {
    await app.emulateDpr(1, w, h);
    await ev('window.__f3IdleShift = 0; delete window.__f3IdleKind; location.hash = "#/"; true'); await sleep(300);
    await ev(`(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true, flicker: ${flicker}, typewriter: false }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s));
      localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' }));
      const p = JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}'); delete p.writing; delete p.flourishOff; delete p.distractionFree; delete p.screenTears; const at = new Date().toISOString();
      if (${tears}) p.screenTears = { at, on: true }; if (${df}) p.distractionFree = { at, on: true }; localStorage.setItem('wrizo-reorg-prefs', JSON.stringify(p));
      localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-ambiance-dial', ${J(String(dial))}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(mode)}); history.replaceState(null, '', '/#/page/${ID}'); return true; })()`);
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
    await app.reload();
    await soft("!!document.querySelector('.mode-page')");
    await soft("!document.querySelector('.wz-splash')");
    await sleep(1800);
    // her caret in the third paragraph
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); if (!ed) return false; ed.focus({ preventScroll: true }); const row = ed.children[2] || ed; const r = document.createRange(); r.selectNodeContents(row); r.collapse(true); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
    await sleep(500);
    await app.mouseMove(4, 300);
    await sleep(200);
  };
  const watch = async (shift, ms, kind = null) => { await ev(WATCH); await ev(`${kind ? `window.__f3IdleKind = '${kind}'; ` : 'delete window.__f3IdleKind; '}window.__f3IdleShift = ${shift}; true`); await sleep(ms); const log = await ev('window.__g3 || []'); await ev('window.__f3IdleShift = 0; delete window.__f3IdleKind; true'); return log; };
  const holdShot = async (kind, name) => { if (!SHOTS) return; await ev(`window.__f3IdleKind = '${kind}'; window.__f3IdleShift = 40; true`); await soft("document.querySelectorAll('.flux3-idle-word').length > 0", 8000); await shot(name); await ev('window.__f3IdleShift = 0; delete window.__f3IdleKind; true'); };

  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);

  await open();
  const first = await watch(40, 26000);
  const all = first.flatMap((b) => b.items);
  ok(`ANY from the first stage chrome words come, not only her page (${first.length} beats)`, first.length >= 5 && all.some((i) => !i.at.startsWith('row:')) && all.some((i) => i.at.startsWith('row:')), J(first.slice(0, 6).map((b) => [b.kind, b.items.length])));
  ok('LET every covered word is letters and numbers only, its own length, some of its own letters standing', all.length > 8 && all.every(reads), J(all.slice(0, 8).map((i) => [i.word, i.shown])));
  const kinds = first.map((b) => b.kind);
  ok('KIND left alone, no two beats in a row are the same kind, and more than one kind comes', kinds.length >= 5 && kinds.every((k) => ['words', 'region', 'paragraph', 'both'].includes(k)) && kinds.every((k, i) => !i || k !== kinds[i - 1]) && new Set(kinds).size >= 2, J(kinds));
  ok('CAP no beat covers more than about a quarter of the window', first.length >= 5 && first.every((b) => !b.items.length || inCap(b)), J(first.map((b) => b.items.length)));

  const regs = await watch(40, 11000, 'region');
  ok('REG a region beat covers the words of one region only', regs.length >= 2 && regs.every((b) => { const g = groups(b); return b.kind === 'region' && b.items.length >= 2 && g.regions.length === 1 && g.rows.length === 0 && g.other === 0; }), J(regs.map((b) => [b.kind, groups(b), b.items.length])));
  await holdShot('region', 'glitch-region-1366');
  const pars = await watch(40, 11000, 'paragraph');
  const offCaret = (b) => !b.caret || b.items.every((i) => i.box[3] <= b.caret[0] - 1 || i.box[1] >= b.caret[1] + 1);
  ok('PAR a paragraph beat covers one of her paragraphs, never the caret\'s line', pars.length >= 3 && pars.every((b) => { const g = groups(b); return b.kind === 'paragraph' && b.items.length >= 6 && g.rows.length === 1 && g.regions.length === 0 && !!b.caret && offCaret(b) && inCap(b); }), J(pars.map((b) => [groups(b), b.items.length, !!b.caret])));
  await holdShot('paragraph', 'glitch-paragraph-1366');
  const both = await watch(40, 11000, 'both');
  ok('BOTH a paragraph and a region together, inside the quarter', both.length >= 2 && both.every((b) => { const g = groups(b); return b.kind === 'both' && g.rows.length === 1 && g.regions.length === 1 && offCaret(b) && inCap(b); }), J(both.map((b) => [groups(b), b.items.length])));
  await holdShot('both', 'glitch-both-1366');
  await holdShot('words', 'glitch-words-1366');

  await open({ w: 1920, h: 1080 });
  const big = (await watch(40, 9000, 'paragraph')).flatMap((b) => b.items);
  ok('SIZE a covered word of hers is painted at the size her words are painted (by the scale of the page), at 1920', big.length >= 6 && big.every((i) => i.want !== null && i.scale > 1.1 && Math.abs(i.size - i.want) <= 0.6), J(big.slice(0, 4).map((i) => ({ size: i.size, want: i.want, scale: i.scale }))));
  await open();
  const ceiling = await watch(1000, 7000);
  ok(`OFF screen tears are off: no band even at the ceiling (${ceiling.length} beats)`, ceiling.length >= 3 && ceiling.every((b) => !b.band), J(ceiling.map((b) => [b.kind, b.band])));
  await open({ tears: true });
  const torn = await watch(1000, 7000);
  ok('TEAR her switch on: the bands come, as v2 drew them (every beat at the ceiling)', torn.length >= 3 && torn.every((b) => b.band), J(torn.map((b) => [b.kind, b.band])));
  const stopped = {};
  for (const [name, opts] of [['df', { df: true }], ['flicker', { flicker: false }], ['reduced', { reduced: true }], ['dial0', { dial: 0 }]]) { await open({ tears: true, ...opts }); stopped[name] = (await watch(1000, 4500)).length; }
  ok('TEAR Distraction Free, Flicker off, reduced motion and Ambiance 0 still stop everything', Object.values(stopped).every((n) => n === 0), J(stopped));
  await open({ mode: 'journal' });
  const wire = await watch(1000, 4500);
  ok('WIRE nothing in Wire In', wire.length === 0, J({ beats: wire.length }));

  // PARKED 2026-12-02 (POLISH, the Pages pop-out move: Page defaults and the Session are SETTINGS' now and "+ New Board" is the Boards pop-out's own door, Nick's yes Nov 30; Fable's Dec 2 12:56 pm entry). The line as it stood, verbatim; live successor below:
  // const session = async () => { await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); true"); await sleep(500);
  const session = async () => { await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); true"); await sleep(500); await ev("document.querySelector('[data-reorg-group=\"session\"] [data-session-fold]')?.click(); true"); await sleep(500); };
  const ROWS = "(() => { const g = document.querySelector('[data-reorg-group=\"session\"]'); if (!g) return null; const rows = [...g.querySelectorAll('[data-session-row]')].map((e) => e.getAttribute('data-session-row')); const row = g.querySelector('[data-session-row=\"tears\"]'); const hint = g.querySelector('[data-session-hint=\"tears\"]'); const saved = (JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').screenTears) || null; return { rows, label: row ? row.querySelector('.wz-reorg-default-label').textContent : null, hint: hint ? hint.textContent : null, pressed: row ? [...row.querySelectorAll('button')].map((b) => b.getAttribute('aria-pressed')) : null, disabled: row ? [...row.querySelectorAll('button')].map((b) => b.disabled) : null, line: row ? getComputedStyle(row).borderBottomWidth : null, saved: saved && saved.on, on: row?.querySelector('[role=switch]')?.getAttribute('aria-checked') ?? null }; })()";
  await open();
  await session();
  const r0 = await ev(ROWS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await ev("document.querySelector('[data-session-row=\"tears\"] [data-toggle=\"on\"]')?.click(); true"); await sleep(500);
  await appSwitch(app, '[data-session-row="tears"] [role="switch"]', true); await sleep(500);
  await shot('session-1366');
  const r1 = await ev(ROWS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  await ev("document.querySelector('[data-session-row=\"tears\"] [data-toggle=\"off\"]')?.click(); true"); await sleep(500);
  await appSwitch(app, '[data-session-row="tears"] [role="switch"]', false); await sleep(500);
  const r2 = await ev(ROWS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  ok('ROW Docs > Session has Screen tears directly under Flicker with its line, off until pressed, with no rule between the row and its line; On saves screenTears on, Off saves it off', !!r0 && r0.rows.indexOf('tears') === r0.rows.indexOf('flicker') + 1 && r0.label === 'Screen tears' && r0.hint === 'Bands that tear across the screen while you are still.' && J(r0.pressed) === J(['true', 'false']) && r0.line === '0px' && r0.saved === null && r1.saved === true && J(r1.pressed) === J(['false', 'true']) && r2.saved === false, J({ r0, r1: r1 && r1.saved, r2: r2 && r2.saved }));
  // SUCCESSOR (Fable, Jan 2, L139C: a setting's name is in Title Case, as every other is). The old line, verbatim:
  //> ok('ROW [successor] Docs > Session has Screen tears directly under Flicker with its line, off until pressed, with no rule between the row and its line; On saves screenTears on, Off saves it off', !!r0 && r0.rows.indexOf('tears') === r0.rows.indexOf('flicker') + 1 && r0.label === 'Screen tears' && r0.hint === 'Bands that tear across the screen while you are still.' && r0.on === 'false' && r0.line === '0px' && r0.saved === null && r1.saved === true && r1.on === 'true' && r2.on === 'false' && r2.saved === false, J({ r0, r1: r1 && r1.saved, r2: r2 && r2.saved }));
  ok('ROW [successor] Docs > Session has Screen tears directly under Flicker with its line, off until pressed, with no rule between the row and its line; On saves screenTears on, Off saves it off', !!r0 && r0.rows.indexOf('tears') === r0.rows.indexOf('flicker') + 1 && r0.label === 'Screen Tears' && r0.hint === 'Bands that tear across the screen while you are still.' && r0.on === 'false' && r0.line === '0px' && r0.saved === null && r1.saved === true && r1.on === 'true' && r2.on === 'false' && r2.saved === false, J({ r0, r1: r1 && r1.saved, r2: r2 && r2.saved }));
  await open({ df: true });
  await session();
  const g = await ev(ROWS);
  // SUPERSEDED (Fable, Dec 4, 8:32 pm: every On - Off pair is the app's switch; Nick's rule, icons before words). As it stood, verbatim:
//  ok('ROW greyed under Distraction Free, like its neighbours', !!g && J(g.disabled) === J([true, true]), J(g));
  ok('ROW [successor] greyed under Distraction Free, like its neighbours', !!g && J(g.disabled) === J([true]), J(g));
  for (const theme of ['machina', 'plateau']) {
    await open({ theme });
    await session();
    const o = await ev(ROWS);
    ok(`ROW ${theme} has no Screen tears row (Flux only)`, !!o && o.rows.length > 0 && !o.rows.includes('tears'), J(o && o.rows));
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nGLITCH-V3 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nGLITCH-V3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nGLITCH-V3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
