// WHAT A PRESS COSTS, COUNTED (FIX; Fable, Dec 26: "red first is a count, never a time"). A small book (8 Sections) in a Project with three Boards of Cards:
//   W1  the next Section copies only what it shows: the record copies a press makes do not grow with her Boards (counted as the walks over copied keys)
//   W2  and her top bar is fitted only when its crumbs changed: the fit's writes during the press
//   W3  the Export window and Publish read a line with no mark in it at once: the sets and replacements made while the book is built
//   W4  a Section change writes no value on <html> (one write there restyles the whole window); W5 the same in Arbor (but for the room's shade, which is measured from the page)
//   (that nothing she reads changes is fix-press-marks-unit.mjs: the readers with their short roads and without them, on thousands of lines)
process.env.WS_REORG = '1';
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${String(detail).slice(0, 600)}`); };

// every change of a value on <html>: the style as it stood at each write, and as it stands at the end
const ROOT_ON = "(() => { window.__olds = []; window.__ro = new MutationObserver((l) => { for (const m of l) window.__olds.push(m.oldValue); }); window.__ro.observe(document.documentElement, { attributes: true, attributeOldValue: true, attributeFilter: ['style'] }); return true; })()";
const ROOT_OFF = "(() => { for (const m of window.__ro.takeRecords()) window.__olds.push(m.oldValue); window.__ro.disconnect(); const read = (t) => Object.fromEntries((t || '').split(';').map((p) => p.split(':')).filter((p) => p.length > 1).map(([k, ...v]) => [k.trim(), v.join(':').trim()])); const seq = [...window.__olds, document.documentElement.getAttribute('style')].map(read); const flips = []; for (let i = 0; i + 1 < seq.length; i += 1) for (const k of new Set([...Object.keys(seq[i]), ...Object.keys(seq[i + 1])])) if (seq[i][k] !== seq[i + 1][k]) flips.push(k + ' ' + (seq[i][k] ?? '-') + ' > ' + (seq[i + 1][k] ?? '-')); return flips; })()";

// counted in the page: the globals the app calls, wrapped before it loads
const COUNT = `(() => { const n = window.__n = { keys: 0, sets: 0, replaces: 0, on: false };
  const keys = Object.keys; Object.keys = (o) => { if (n.on) n.keys += 1; return keys(o); };
  const S = window.Set; window.Set = class extends S { constructor(x) { super(x); if (n.on) n.sets += 1; } };
  const rep = String.prototype.replace; String.prototype.replace = function (a, b) { if (n.on) n.replaces += 1; return rep.call(this, a, b); };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: COUNT });
  await app.emulateDpr(1, 1920, 970);
  await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateDrawer', { timeout: 30000, label: 'up' });
  await sleep(600);
  const line = 'The harbor lamp burned over the water while she counted the chairs and wrote the number down.';
  const MARKED = 'A **bold** word, an *italic* one & a < sign, \\\\*not italic\\\\*, and a [sized]{.font-12} run.';
  await ev(`(() => {
    const drawer = window.wrizoCreateDrawer('The Book');
    const book = window.wrizoCreateProject('Salt', 'creative'); window.wrizoSetProjectDrawer(book.id, drawer.id);
    for (let c = 1; c <= 8; c += 1) { const id = 's' + c; window.wrizoCreateJournalPage({ id, origin: 'project', createdAt: '2026-10-01T00:00:0' + c + '.000Z', text: '# Section ' + c + '\\n\\n' + Array.from({ length: 60 }, () => ${J(line)}).join('\\n') + (c === 1 ? '\\n\\n' + ${J(MARKED)} : '') }); window.wrizoPatchEntry(id, { projectId: book.id, pageSettings: { name: 'Section ' + c } }); }
    const walls = window.wrizoCreateProject('Walls', 'creative'); window.wrizoSetProjectDrawer(walls.id, drawer.id);
    for (let b = 1; b <= 3; b += 1) { const id = 'w' + b; window.wrizoCreateJournalPage({ id, origin: 'project', text: 'Wall ' + b }); window.wrizoPatchEntry(id, { projectId: walls.id, pageType: 'board', boxes: Array.from({ length: 60 }, (_, i) => ({ id: id + '-' + i, kind: 'text', x: 0.01, y: 0.01, w: 0.1, h: 0.1, z: i, text: 'Card ' + i, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-01T00:00:00.000Z' })) }); }
    window.wrizoFlushNow(); return true; })()`);
  await ev("localStorage.setItem('wrizo-mode-page-s1', 'drafting'); location.hash = '#/page/s1'; true");
  const stand = (js) => app.waitFor(js, { timeout: 30000, label: js.slice(0, 60) });
  const words = "(document.querySelector('.desk-frame-stage .forward-only-editor')?.textContent || '')";
  await stand(`${words}.startsWith('# Section 1')`);
  await sleep(1500);

  // W1, W2, W4: the next Section
  await ev(ROOT_ON);
  await ev(`(() => { const n = window.__n; n.keys = 0; window.__fits = 0; const nav = document.querySelector('[data-fit]'); window.__mo = new MutationObserver((l) => { window.__fits += l.length; }); window.__mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-fit'] }); n.on = true; document.querySelector('[data-part-foot] [data-part-go="s2"]').click(); return !!nav; })()`);
  await stand(`${words}.startsWith('# Section 2')`);
  await sleep(1200);
  const next = await ev("(() => { window.__n.on = false; window.__mo.disconnect(); return { keys: window.__n.keys, fits: window.__fits, nav: !!document.querySelector('[data-fit]') }; })()");
  const flips = await ev(ROOT_OFF);
  ok('W4: a Section change writes nothing on the window\'s root (a value there restyles every element she has)', flips.length === 0, J(flips));
  ok('W1: the next Section copies only what it shows (walks over copied keys stay under 6,000 with 180 Cards on her Boards)', next.keys < 6000, J(next));
  // W2: her keys change no crumb: the bar is not fitted for them
  await ev("(() => { window.__fits = 0; window.__mo = new MutationObserver((l) => { window.__fits += l.length; }); window.__mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-fit'] }); document.querySelector('.desk-frame-stage .forward-only-editor').focus(); return true; })()");
  await app.typeKeys(' and then she went on');
  await sleep(2600);
  const typed = await ev('(() => { window.__mo.disconnect(); return window.__fits; })()');
  ok('W2: her keys change no crumb, and the top bar is not fitted for them (writes of its fit while she types)', next.nav && typed === 0, J({ typed, atThePress: next.fits }));

  // W3: the Export window builds the book
  await sleep(600);
  await ev("(() => { const n = window.__n; n.sets = 0; n.replaces = 0; n.on = true; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'E', code: 'KeyE', ctrlKey: true, shiftKey: true, bubbles: true })); return true; })()");
  await stand("!!document.querySelector('[data-export-window] button')");
  await sleep(900);
  const out = await ev("(() => { window.__n.on = false; return { sets: window.__n.sets, replaces: window.__n.replaces }; })()");
  ok('W3: the Export window reads a line with no mark at once (sets and replacements made while 480 lines are built)', out.sets < 1000 && out.replaces < 30000, J(out));
  await ev("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true"); await sleep(400);

  // W5: the same in Arbor, which has the same two writers of its own
  await ev("window.wrizoTheme.set('plateau'); true"); await sleep(1800);
  await stand(`!!document.querySelector('[data-part-foot] [data-part-go="s3"]')`);
  await ev(ROOT_ON);
  await ev("document.querySelector('[data-part-foot] [data-part-go=\"s3\"]').click(); true");
  await stand(`${words}.startsWith('# Section 3')`);
  await sleep(1400);
  const arbor = await ev(ROOT_OFF);
  // (her room's shade, --arbor2-vignette-mask, is still redrawn as the page is swapped: it is measured from the page, and is not mended here)
  ok('W5: nor in Arbor, but for her room\'s shade', arbor.filter((f) => !f.startsWith('--arbor2-vignette-mask ')).length === 0, J(arbor.map((f) => f.slice(0, 60))));

}, {}); } catch (e) { ok('the run finished', false, e && e.stack); }

const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-PRESS-WORK VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
