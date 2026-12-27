// THE QUESTION IN AN EMPTY SECTION, AND THE WORKING NAMES THAT STAY OUT OF A FILE (Fable, Dec 26; reorg/sectionAsks.ts, sectionAskHere.ts). A business writer's walk: a Cover Letter from its Preset opened blank, with nothing that said
// what goes there, and its Word file printed "Why This Role" over her first paragraph.
//   SA1  a Cover Letter made by Find: each empty Section shows its own question; nothing of it is in the store, the count, or what Ctrl + A copies
//   SA2  in four looks the question stands where her first letter falls (its left edge and its line), readable (4.5 to 1), under her caret and never in its way; one long line wraps inside the Page
//   SA3  gone at her first letter, back when the Section is empty again; a screen reader hears it as the Page's description
//   SA4  none in Free Write or Publish, on a Page of her own, on a renamed Section, on a poem or on a Title Page
//   SA5  the switch in Settings takes them all away and keeps that over a reload; nothing is stored before it is turned off, nor after it is turned on again
//   SA6  the Word file of the letter has her three paragraphs and none of the three names; Section Names says None; Left puts them in, and "As My Pages Have It" takes them out
//   SA7  the PDF, the web page, Markdown and plain text: none of the names either; the picture's pages and the file's are the same number
//   SA8  a Report prints its names as it always did; a letter with one Section she named prints that one
//   SA9  Publish says "This is how it will look": a name no file prints stands small and quiet over her words, a printed one is its heading
// Red without it: SA1 to SA3, SA5 to SA7, SA8 (the letter), SA9. Run: node scripts/harness/section-asks-live-dec26.mjs (from apps/desktop; Actions or the box). The rule without a browser: section-asks-unit-dec26.mjs.
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 9;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1400)}`}`); };
const AT = '2026-04-01T00:00:00.000Z';
// SUPERSEDED (PRESETS-B, Dec 27: the receiver's first lines, the Headline, curly names; Fable, Dec 27, 3:45 and 4:05). As it stood:
//> const Q = { 'Why This Role': 'What about this job, at this place, do you actually want?', 'Why Me': 'What have you done that shows you can do this?', 'The Ask': 'What do you want to happen next?' };
const Q = { Addresses: 'Your address, the date, and who it goes to, at what address?', 'Why This Role': 'What about this job, at this place, do you actually want?', 'Why Me': 'What have you done that shows you can do this?', 'The Ask': 'What do you want to happen next?' };
const SAID = ['I have run the harbor office at Varn for six years.', 'Last winter I rebuilt the tide gauge twice.', 'May I come and see you in January?'];
const SAID4 = ['14 Quay Street, March 3. To the harbor board.', ...SAID];   // (PRESETS-B, Dec 27: a letter opens with its addresses)
function unzip(buf) {
  let e = buf.length - 22; while (e > 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = (method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data)).toString('utf8'); p += 46 + nl + xl + cl;
  }
  return out;
}

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const key = async (k, code, n, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers }); };
    const press = async (sel, wait = 350) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.wz-ink-sheet') && !document.querySelector('.wz-splash')`, 'the Page', 30000); await sleep(900); };
    const asked = () => ev("document.querySelector('[data-section-ask]')?.textContent ?? null");
    const inHand = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
    const open = async (way = 'docx') => { await app.keyCombo('e', { shift: true }); const o = await until("!!document.querySelector('[data-export-window] [data-export-format]')", 'the window', 10000); await press(`[data-export-way="${way}"] .wz-export-pick`, 900); return o; };
    const shut = async () => { await key('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 'shut', 5000); await sleep(300); };
    const file = async (way) => {
      await ev(`(() => { window.__b = []; if (window.__spy) return null; window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__b.push(b); return real(b); }; return null; })()`);
      if (way) await press(`[data-export-way="${way}"] .wz-export-pick`, 1200);
      await press('[data-export-window] [data-export-go]', 400); if (!(await until('window.__b.length > 0', 'the file'))) return null;
      const b64 = await ev("(async () => { const u = new Uint8Array(await window.__b.pop().arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
      return Buffer.from(b64, 'base64');
    };
    const word = async () => { const f = await file(); if (!f) return null; const xml = unzip(f)['word/document.xml'] ?? ''; return (xml.match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []).map((p) => (p.match(/<w:t[^>]*>[^<]*<\/w:t>/g) ?? []).map((t) => t.replace(/<[^>]+>/g, '')).join('')).filter(Boolean); };
    const names = () => ev("document.querySelector('[data-export-window] [data-format-row=\"names\"] [aria-checked=\"true\"]')?.getAttribute('data-format-pick') ?? null");

    await app.emulateDpr(1, 2560, 1250); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null"); await ready();
    await ev(`(() => { const W = window, page = (id, extra) => W.wrizoCreateJournalPage({ id, text: '', createdAt: ${J(AT)}, source: 'page', origin: 'project', pageType: 'manuscript', ...extra });
      const made = (title, prefix, names, texts = []) => { const p = W.wrizoCreateBinder(title); names.forEach((name, i) => { const id = prefix + i; page(id, { projectId: p.id, orderIndex: i, text: texts[i] ?? '' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); return p.id; };
      made('A Feature', 'fe', ['Headline', 'Opening Scene', 'Nut Graf', 'Body', 'Kicker']);
      made('A Report', 're', ['Executive Summary', 'Introduction', 'Findings', 'Recommendations', 'Appendix'], ['The gauge is old.', 'You asked for this in March.', 'It fails in frost.', 'Buy a new one.', '']);
      made('Her Letter', 'le', ['Why This Role', 'What I Did in Varn', 'The Ask'], ${J(SAID)});
      made('Her Book', 'bo', ['Low Water', 'The Bell']);
      made('A Paper', 'pa', ['Title Page', 'Abstract', 'Introduction', 'Methods', 'Results', 'Discussion', 'Conclusion', 'References', 'Appendix']);
      page('po', { origin: 'loose' }); W.wrizoPatchEntry('po', { pageSettings: { name: 'Poem', menuType: 'poem' } }); page('lo', { origin: 'loose' });
      for (const id of ['po', 'lo']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); return W.wrizoFlushNow(); })()`);
    await ready();

    // the road she takes
    await go('lo'); const loose = await asked();
    await app.keyCombo('k'); await sleep(400); await app.typeKeys('cover letter'); await sleep(700);
    // SUPERSEDED (PRESETS-B, Dec 27: the receiver's first lines, the Headline, curly names; Fable, Dec 27, 3:45 and 4:05). As it stood:
    //> await ev("[...document.querySelectorAll('[data-find-row]')].find((e) => /^preset/.test(e.dataset.findRow) && /^Cover Letter/i.test(e.innerText.trim()))?.click()"); await until("/Section 1 of 3/.test(document.body.innerText)", 'the letter'); await sleep(1500);
    await ev("[...document.querySelectorAll('[data-find-row]')].find((e) => /^preset/.test(e.dataset.findRow) && /^Cover Letter/i.test(e.innerText.trim()))?.click()"); await until("/Section 1 of 4/.test(document.body.innerText)", 'the letter'); await sleep(1500);
    const first = await ev("location.hash.split('/').pop()"), ids = await ev(`(() => { const doc = window.wrizoPublish.read(${J(first)}); return doc ? doc.parts.map((p) => [p.id, p.name, p.md]) : null; })()`);
    const seen = {}; for (const [id, name] of ids ?? []) { await go(id); seen[name] = await asked(); }
    if (ids) await go(ids[0][0]); await inHand(); await key('a', 'KeyA', 65, 2); await sleep(200);
    const copied = await ev("(() => { let got = null; const on = (e) => { e.preventDefault(); }; document.addEventListener('copy', on, true); const dt = new DataTransfer(), ce = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true }); document.querySelector('.forward-only-editor').dispatchEvent(ce); document.removeEventListener('copy', on, true); got = dt.getData('text/plain') + '|' + String(getSelection()); return got; })()");
    const counted = await ev(`${J((ids ?? []).map(([id]) => id))}.reduce((n, id) => n + (window.wrizoParts.partById(id)?.words ?? 99), 0)`);
    ok('SA1 each empty Section of a Cover Letter asks its own question, and none of it is hers', J(seen) === J(Q) && (ids ?? []).every(([, , t]) => t === '') && !/What about/.test(copied) && counted === 0, { seen, ids, copied, counted });

    // where it stands
    const places = {};
    for (const th of ['machina', 'plateau', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(th)})`); await sleep(1200); await go('fe1'); await inHand(); await sleep(500);
      const q = await ev(`(() => { const e = document.querySelector('[data-section-ask]'); if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); const a = r.getClientRects()[0], s = getComputedStyle(e), sheet = document.querySelector('.wz-ink-sheet').getBoundingClientRect(), mid = document.elementFromPoint(a.left + 8, a.top + a.height / 2);
        const rgb = (c) => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
        let g = e.parentElement, ground = null; while (g && !ground) { const b = rgb(getComputedStyle(g).backgroundColor); if (b[3] > 250) ground = b; g = g.parentElement; } const lum = ([r1, g1, b1]) => [r1, g1, b1].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
        const L = [lum(rgb(s.color)), lum(ground ?? [255, 255, 255])].sort((x, y) => y - x); return { left: a.left, mid: a.top + a.height / 2, right: Math.max(...[...r.getClientRects()].map((c) => c.right)), edge: sheet.right, takes: mid?.closest('[data-section-ask]') ? 'the question' : 'her Page', ratio: +((L[0] + 0.05) / (L[1] + 0.05)).toFixed(2), size: s.fontSize }; })()`);
      await app.typeKeys('W'); await sleep(350);
      const w = await ev("(() => { const e = document.querySelector('.forward-only-editor'), n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t = null; while (n.nextNode()) if (/W/.test(n.currentNode.data)) { t = n.currentNode; break; } if (!t) return null; const r = document.createRange(); r.setStart(t, t.data.indexOf('W')); r.setEnd(t, t.data.indexOf('W') + 1); const a = r.getBoundingClientRect(); return { left: a.left, mid: a.top + a.height / 2, size: getComputedStyle(t.parentElement).fontSize, gone: !document.querySelector('[data-section-ask]') }; })()");
      await key('Backspace', 'Backspace', 8); await sleep(500);
      places[th] = { q, w, back: await asked() };
    }
    const good = Object.values(places).every(({ q, w, back }) => q && w && Math.abs(q.left - w.left) < 2 && Math.abs(q.mid - w.mid) < 3 && q.size === w.size && q.right <= q.edge + 1 && q.takes === 'her Page' && (q.ratio >= 4.5 || q.ratio < 1.2) && w.gone && /Where do we begin/.test(back ?? ''));
    ok('SA2 in four looks it stands where her first letter falls, readable, and never in her way', good, places);

    await ev("window.wrizoTheme.set('machina')"); await sleep(900); await go('fe2');
    const heard = await ev("(() => { const e = document.querySelector('.forward-only-editor'), ids = (e.getAttribute('aria-describedby') ?? '').split(' '); return ids.map((i) => document.getElementById(i)?.textContent ?? '').join(' | '); })()");
    await inHand(); await app.typeKeys('Because'); await sleep(300); const during = await asked(); for (let i = 0; i < 7; i += 1) await key('Backspace', 'Backspace', 8); await sleep(600);
    ok('SA3 gone at her first letter, back when it is empty; a screen reader hears it', /^What is this story really about, and why now\?/.test(heard) && during === null && /why now/.test((await asked()) ?? ''), { heard, during, after: await asked() });

    const none = { loose };
    await press('[data-mode-key="freewrite"]', 1500); none.free = await asked(); await press('[data-mode-key="draft"]', 1500); none.draftAgain = await asked(); await press('[data-mode-key="publish"]', 1800); none.publish = await asked(); await press('[data-mode-key="draft"]', 1500);
    for (const [k, id] of [['own', 'bo0'], ['renamed', 'le1'], ['poem', 'po'], ['titlePage', 'pa0'], ['sources', 'pa7'], ['appendix', 'pa8']]) { await go(id); none[k] = await asked(); }
    await go('pa1'); const abstract = await asked();
    ok('SA4 none in Free Write or Publish, on her own Page, a renamed Section, a poem, a Title Page or her sources', /why now/.test(none.draftAgain ?? '') && Object.entries(none).every(([k, v]) => k === 'draftAgain' || v === null) && /^What was the problem\?/.test(abstract ?? ''), { none, abstract });

    await go('fe0'); const held = await ev("localStorage.getItem('wrizo-section-questions')"); const on = await asked();
    await press('[data-category="settings"]', 1200); const there = await press('[data-section-questions]', 500);
    await key('Escape', 'Escape', 27); await sleep(400); const off = await asked(); await ready(); await go('fe0'); const still = await asked(), kept = await ev("localStorage.getItem('wrizo-section-questions')");
    await press('[data-category="settings"]', 1200); await press('[data-section-questions]', 500); await key('Escape', 'Escape', 27); await sleep(400);
    ok('SA5 one switch takes them all away and stays so; nothing is stored while they are on', held === null && !!on && there && off === null && still === null && kept === 'off' && !!(await asked()) && (await ev("localStorage.getItem('wrizo-section-questions')")) === null, { held, on, there, off, still, kept });

    // the letter goes out
    // SUPERSEDED (PRESETS-B, Dec 27: the receiver's first lines, the Headline, curly names; Fable, Dec 27, 3:45 and 4:05). As it stood:
    //> for (const [i, [id]] of (ids ?? []).entries()) { await go(id); await inHand(); await app.typeKeys(SAID[i]); await sleep(400); }
    for (const [i, [id]] of (ids ?? []).entries()) { await go(id); await inHand(); await app.typeKeys(SAID4[i]); await sleep(400); }
    await sleep(2800); await open(); const n0 = await names(), w0 = await word(); await press('[data-format-row="names"] [data-format-pick="left"]', 600); const n1 = await names(), w1 = await word(); await press('[data-format-back]', 900); const n2 = await names(), w2 = await word();
    const own = Object.keys(Q), has = (list, t) => (list ?? []).some((x) => x === t);
    ok('SA6 the Word file has her three paragraphs and none of the three names, until she picks Left', n0 === 'none' && SAID.every((t) => has(w0, t)) && !own.some((t) => has(w0, t)) && n1 === 'left' && own.every((t) => has(w1, t)) && n2 === 'none' && !own.some((t) => has(w2, t)), { n0, w0, n1, w1, n2, w2 });

    const others = {}; for (const way of ['md', 'txt', 'html']) { const f = await file(way); others[way] = f ? f.toString('utf8').replace(/<style[\s\S]*?<\/style>/, '') : null; }
    await press('[data-export-way="pdf"] .wz-export-pick', 3500);
    const pdf = await ev("(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"]'); return { t: s ? [...s.querySelectorAll('text')].map((x) => x.textContent).join(' ') : null, said: document.querySelector('[data-export-window]').innerText.match(/(\\d+) pages?/i)?.[1] ?? null }; })()"); await shut();
    const clean = (t) => !!t && SAID.every((x) => t.includes(x)) && !own.some((x) => t.includes(x));
    ok('SA7 the PDF, the web page, Markdown and plain text have none of the names either', clean(others.md) && clean(others.txt) && clean(others.html) && !!pdf.t && !own.some((x) => pdf.t.includes(x)) && pdf.t.replace(/\s+/g, '').includes('harboroffice') && pdf.said === '1', { md: others.md?.slice(0, 200), txt: others.txt?.slice(0, 200), html: others.html?.slice(-300), pdf });

    await go('re0'); await open(); const rn = await names(), rw = await word(); await shut();
    await go('le0'); await open(); const ln = await names(), lw = await word(); await shut();
    ok('SA8 a Report prints its names; a letter with a Section she named prints that one', rn === 'left' && ['Executive Summary', 'Introduction', 'Findings', 'Recommendations'].every((t) => has(rw, t)) && ln === 'left' && has(lw, 'What I Did in Varn') && !has(lw, 'Why This Role') && !has(lw, 'The Ask'), { rn, rw, ln, lw });

    const pub = async (id) => {
      await go(id); await press('[data-mode-key="publish"]', 1800);
      const r = await ev("[...document.querySelectorAll('.reorg-pub-part')].map((s) => { const h = s.querySelector('.reorg-pub-head'), w = s.querySelector('.reorg-pub-words, .reorg-pub-empty'); return [(h?.textContent ?? '').replace(/^\\d+\\. /, ''), h ? parseFloat(getComputedStyle(h).fontSize) : 0, h ? Number(getComputedStyle(h).fontWeight) : 0, w ? parseFloat(getComputedStyle(w).fontSize) : 0]; })");
      await press('[data-mode-key="draft"]', 1200); return r;
    };
    const pl = await pub('le0'), pr = await pub('re0'), quiet = ([, h, weight, w]) => h > 0 && h < w && weight <= 400, head = ([, h, weight, w]) => h >= w && weight >= 600;
    ok('SA9 in Publish a name no file prints is small and quiet, a printed one is a heading', pl.length === 3 && pl.every((r) => (r[0] === 'What I Did in Varn' ? head(r) : quiet(r))) && pr.length > 2 && pr.filter((r) => ['Executive Summary', 'Findings'].includes(r[0])).length === 2 && pr.filter((r) => ['Executive Summary', 'Findings'].includes(r[0])).every(head), { pl, pr });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 500)); }
const pass = !fails && count === EXPECTED;
console.log(`\nSECTION-ASKS-LIVE-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
