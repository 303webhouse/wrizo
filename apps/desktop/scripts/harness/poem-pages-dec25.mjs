// EVERY POEM OF A COLLECTION BEGINS A PAGE (NOMAD, Dec 25; Fable, 4:36 pm: "In a Poetry Collection every poem begins a page: in the count at the foot, in Publish, in the PDF and the Word file, and its Contents says that page"). As she does it:
// New, Poem, Poetry Collection; two poems written; no reload. The rules themselves, without a browser: verse-unit-dec24.mjs V6 and V7.
//   (successor, Dec 26: 9 pages were 6 and the names her own first lines: "Poem 1" to "Poem 5" stay out of print, so the three with no words are on no page)
//   E1  the foot of Poem 2 says page 3 of 3: Contents, Poem 1, then hers (the empty Sections and the Title Page of a Doc with no name take no page; Fable, Dec 26, 12:17 pm)
//   E2  Publish's Contents gives each Section after it the next page, 3 to 9
//   E3  Export says 9 Pages, the PDF has 9, and the Word file begins eight of its nine Sections on a new page
//   E4  Poem 2 moved before Poem 1: the Contents and the foot follow
//   E5  a single Poem she has split into two Sections runs on: one page (Fable, 5:31 pm: "Its Sections are its parts, I, II, III, and a poem's parts run on")
// Control: a Page of the kind Story with Sections of its own still says one page, so the rule is the poem's alone.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import fs9 from 'node:fs';
import path9 from 'node:path';
const F9 = path9.join(process.env.RUNNER_TEMP, 'suite', 'frames'); fs9.mkdirSync(F9, { recursive: true });
const LOOKS = '(() => { const b = (e) => { const r = e?.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null; }, n = (e) => e ? e.tagName + \'.\' + String(e.className?.baseVal ?? e.className).slice(0, 60) : null, g = document.querySelector(\'[data-nomad-one-sign]\'), gb = b(g), hit = gb ? document.elementFromPoint((gb[0] + gb[2]) / 2, (gb[1] + gb[3]) / 2) : null, news = [...document.querySelectorAll(\'.wz-sliver-panel button\')].filter((e) => /New Section/.test((e.getAttribute(\'aria-label\') || \'\') + \' \' + (e.title || \'\') + \' \' + e.textContent)).map((e) => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [b(e), n(h), e.disabled]; }); return { hash: location.hash, sign: gb, hit: n(hit), ring: document.querySelectorAll(\'[data-sign-of]\').length, lit: [...document.querySelectorAll(\'[data-sign-of][data-on]\')].map((e) => e.dataset.signOf).join(), left: document.querySelector(\'.wz-sliver-panel\')?.dataset.open, right: document.querySelector(\'.wz-tutor-panel\')?.dataset.open, tab: document.querySelector(\'[id^="wz-sliver-tab-"][aria-selected="true"]\')?.id, panes: [...document.querySelectorAll(\'.wz-drawer-slide\')].map(b), news, rows: document.querySelectorAll(\'[data-reorg-parts] [data-part-row]\').length, writing: document.documentElement.getAttribute(\'data-wz-writing\'), pop: n(document.querySelector(\'.wz-cascade-panel[data-visible="true"], .wz-one\')), win: [innerWidth, innerHeight] }; })()';
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
// a part of a zip, read from its own header
const partOf = (buf, name) => { for (let at = buf.indexOf('PK\u0003\u0004', 0, 'latin1'); at >= 0; at = buf.indexOf('PK\u0003\u0004', at + 4, 'latin1')) { const n = buf.readUInt16LE(at + 26), x = buf.readUInt16LE(at + 28); if (buf.toString('utf8', at + 30, at + 30 + n) !== name) continue; const size = buf.readUInt32LE(at + 18), data = buf.subarray(at + 30 + n + x, at + 30 + n + x + size); return (buf.readUInt16LE(at + 8) === 8 ? zlib.inflateRawSync(data) : data).toString('utf8'); } return ''; };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 2560, 1250);   // a menu does not lie over the rail at this width
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','nomad'); Storage.prototype.setItem = () => {}; null"); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev("window.wrizoCreateJournalPage({ id: 'one', text: 'It was the first night.', createdAt: '2026-12-25T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-one', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/one'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.wz-reorg-rail')", { label: 'her desk', timeout: 25000 }).catch(() => {}); await sleep(2500);
    const wake = async () => { for (const [x, y] of [[1330, 30], [1280, 14], [1230, 8]]) { await app.mouseMove(x, y); await sleep(60); } await sleep(700); };
    const press = async (q, wait = 900) => { await wake(); const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2), h = r.width > 3 ? document.elementFromPoint(x, y) : null; if (h && e.contains(h)) return { x, y }; } return null; })()`); if (!p) return false; await app.mouseMove(p.x - 20, p.y + 8); await sleep(50); await app.mouseMove(p.x, p.y); await sleep(90); await app.mouseDown(p.x, p.y); await sleep(90); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const section = async (name) => { await menuAt(app, 'left', 'parts'); return press(`[...document.querySelectorAll('[data-reorg-parts] [data-part-row] .reorg-parts-name')].filter((e) => e.textContent.trim() === ${J(name)})`, 1600); };
    const write = async (lines) => { await ev("document.querySelector('.forward-only-editor')?.focus(); null"); for (const l of lines) await app.typeKeys(l + '\n'); await sleep(1500); };
    const foot = () => ev("(() => { const e = document.querySelector('.wz-pagecount'); return e && [+e.dataset.pageN, +e.dataset.pageM]; })()");
    // the Contents' rows wear their page as data-p; the sheet draws it (23-page-breaks.css)
    const contents = () => ev("[...document.querySelectorAll('.reorg-pub-scroll .wz-toc-row')].map((e) => [e.textContent.trim(), +(e.getAttribute('data-p') ?? 0)])");
    const steps = [await press('[data-category="reorg-docs"]'), await press('.wz-one-new', 1200), await press('[data-new-more="poem"]', 700), await press('[data-new-list="poem"] [data-new-preset="poetry-collection"]', 2200)];
    steps.push(await section('Poem 1')); await write(['At low water the road comes up', 'white as a held breath.']); const f1 = await foot();
    steps.push(await section('Poem 2')); await write(['It keeps the hour and the hand', 'that would not let it swing.']); const f2 = await foot();
    // SUPERSEDED (Fable, Dec 26, 12:17 pm: the foot counts what goes out, so a Section with nothing in it has no page but the one she is in). The old line verbatim:
    //> ok('E1 the foot says Poem 1 on page 3 and Poem 2 on page 4, of 9', steps.every(Boolean) && J(f1) === '[3,9]' && J(f2) === '[4,9]', { steps, f1, f2 });
    // SUPERSEDED (NOMAD's successor of Dec 26, by the same 12:17 pm ruling: in the join the empty Sections and the unnamed Title Page stay home). The old line verbatim:
    //> ok('E1 the foot says Poem 1 on page 3 of 5, and Poem 2, when it is written, on page 4 of 6 (those with no words and no title of hers go nowhere)', steps.every(Boolean) && J(f1) === '[3,5]' && J(f2) === '[4,6]', { steps, f1, f2 });
    ok('E1 the foot says Poem 1 on page 2 of 2, then Poem 2 on page 3 of 3', steps.every(Boolean) && J(f1) === '[2,2]' && J(f2) === '[3,3]', { steps, f1, f2 });
    // SUPERSEDED (Fable, Dec 26, 10:28 am: Sections with nothing in them stay home until she ticks them; E2 to E4 read the whole Doc, so every Section is ticked first). The old line verbatim:
    //> const pub = await press('.desk-mode-tab[data-mode-key="publish"]', 3500), c1 = await contents();
    const pub = await press('.desk-mode-tab[data-mode-key="publish"]', 3500) && await press('[data-pub-all]', 2000), c1 = await contents();
    //> const WANT = ['Poem 1', 'Poem 2', 'Poem 3', 'Poem 4', 'Poem 5', 'Notes', 'Acknowledgments'].map((n, k) => [n, k + 3]);
    // (successor, Dec 26: "Poem 1" is no title and stays out; Fable, 11:52 am)
    const WANT = ['At low water the road comes up', 'It keeps the hour and the hand', 'Notes', 'Acknowledgments'].map((n, k) => [n, k + 3]);
    ok("E2 Publish's Contents gives the first poem page 3 and each after it the next, to 6", pub && J(c1) === J(WANT), c1);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'poems-')); await app.enableDownloads(dir);
    const out = await press('.reorg-top-export', 2000), said = await ev("(document.querySelector('[role=dialog]')?.innerText || '').match(/(\\d+) PAGES?/i)?.[1] ?? null");
    const word = await press("[...document.querySelectorAll('.wz-export button')].filter((e) => /^Export Word Now$/.test(e.getAttribute('aria-label') || e.innerText.trim()))", 4500), pdf = await press("[...document.querySelectorAll('.wz-export button')].filter((e) => /^Export PDF Now$/.test(e.getAttribute('aria-label') || e.innerText.trim()))", 6500);
    const files = fs.readdirSync(dir), w = files.find((n) => /\.docx$/.test(n)), p = files.find((n) => /\.pdf$/.test(n));
    const breaks = w ? (partOf(fs.readFileSync(path.join(dir, w)), 'word/document.xml').match(/<w:pageBreakBefore\/>/g) || []).length : null, leaves = p ? +(fs.readFileSync(path.join(dir, p)).toString('latin1').match(/\/Type ?\/Pages\b[^>]*\/Count (\d+)|\/Count (\d+)[^>]*\/Type ?\/Pages\b/)?.slice(1).find(Boolean) ?? 0) : null;
    ok('E3 Export says 6 Pages, the PDF has 6, and Word begins five Sections on a new page', out && word && pdf && +said === 6 && breaks === 5 && leaves === 6, { out, word, pdf, said, breaks, leaves, files });
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(800);
    await menuAt(app, 'left', 'parts'); const g = await ev("(() => { const rs = [...document.querySelectorAll('[data-pubparts-row]')], q = (t) => rs.find((r) => r.innerText.includes(t)); if (!q('Poem 2')) return null; const a = q('Poem 2').querySelector('[data-row-grip]').getBoundingClientRect(), b = q('Poem 1').getBoundingClientRect(); return { x: a.left + a.width / 2, y: a.top + a.height / 2, to: b.top + 3 }; })()");
    if (g) { await app.mouseMove(g.x + 20, g.y); await sleep(150); await app.mouseMove(g.x, g.y); await sleep(150); await app.mouseDown(g.x, g.y); for (let k = 1; k <= 12; k += 1) { await app.mouseMove(g.x + 1, g.y + (g.to - g.y) * k / 12); await sleep(35); } await app.mouseUp(g.x + 1, g.to); await sleep(3000); }
    const moved = (await contents() ?? []).slice(0, 2);
    await press('.desk-mode-tab[data-mode-key="draft"]', 2500); const f3 = await foot();
    // SUPERSEDED (Fable, Dec 26, 12:17 pm: the foot counts what goes out. Publish has every Section ticked here, so its Contents is as it was). The old line verbatim:
    //> ok('E4 Poem 2 moved first: the Contents says 3 for it and 4 for Poem 1, and its own foot says 3 of 9', !!g && J(moved) === J([['Poem 2', 3], ['Poem 1', 4]]) && J(f3) === '[3,9]', { g, moved, f3 });
    // SUPERSEDED (NOMAD's successor of Dec 26, by the same 12:17 pm ruling: in the join the empty Sections and the unnamed Title Page stay home). The old line verbatim:
    //> ok('E4 Poem 2 moved first: the Contents says 3 for it and 4 for Poem 1, and its own foot says 3 of 9', !!g && J(moved) === J([['It keeps the hour and the hand', 3], ['At low water the road comes up', 4]]) && J(f3) === '[3,6]', { g, moved, f3 });
    ok('E4 Poem 2 moved first: the Contents says 3 for it and 4 for Poem 1, and its own foot, which counts what goes out, says 2 of 3', !!g && J(moved) === J([['It keeps the hour and the hand', 3], ['At low water the road comes up', 4]]) && J(f3) === '[2,3]', { g, moved, f3 });
    // E5: one poem in two parts
    const five = [await press('[data-category="reorg-docs"]'), await press('.wz-one-new', 1200), await press('[data-new-more="poem"]', 700), await press('[data-new-list="poem"] [data-new-preset="poem"]', 2200)]; await write(['At low water the road comes up', 'white as a held breath.']); console.log('LOOK before ' + J(await ev(LOOKS))); console.log('LOOK menuAt ' + await menuAt(app, 'left', 'parts') + ' ' + J(await ev(LOOKS))); fs9.writeFileSync(F9 + '/poem-e5.png', Buffer.from(await app.screenshot(), 'base64'));
    five.push(await press("[...document.querySelectorAll('.wz-sliver-panel button')].filter((e) => /New Section/.test((e.getAttribute('aria-label') || '') + ' ' + (e.title || '') + ' ' + e.textContent))", 1800)); await write(['It keeps the hour and the hand', 'that would not let it swing.']); await menuAt(app, 'left', 'parts'); const two = await ev("document.querySelectorAll('[data-reorg-parts] [data-part-row]').length"), f5 = await foot();
    ok('E5 a single Poem in two Sections runs on: page 1 of 1', five.every(Boolean) && two === 2 && J(f5) === '[1,1]', { five, two, f5 });
    // the control: a story in Sections
    const s = [await press('[data-category="reorg-docs"]'), await press('.wz-one-new', 1200), await press('[data-new-more="story"]', 700), await ev("(() => { const e = [...document.querySelectorAll('[data-new-list=\"story\"] [data-new-preset]')].map((x) => x.dataset.newPreset); return e; })()")];
    const kind = (s[3] || []).find((x) => x === 'short-story') ?? (s[3] || [])[0]; s.push(await press(`[data-new-list="story"] [data-new-preset="${kind}"]`, 2200)); await write(['The water had been in the kitchen.']); const names = await (async () => { console.log('LOOK story before ' + J(await ev(LOOKS))); console.log('LOOK story ' + await menuAt(app, 'left', 'parts') + ' ' + J(await ev(LOOKS))); fs9.writeFileSync(F9 + '/poem-story.png', Buffer.from(await app.screenshot(), 'base64')); return ev("document.querySelectorAll('[data-reorg-parts] [data-part-row]').length"); })(), f4 = await foot();
    ok('control: a story of several Sections still says one page', s[4] && names > 1 && J(f4) === '[1,1]', { s, kind, names, f4 });
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`POEM-PAGES-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
