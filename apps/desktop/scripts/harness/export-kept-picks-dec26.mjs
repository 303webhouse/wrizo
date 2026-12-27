// THE EXPORT WINDOW'S PICKS STAY WITH THE PAGE (Fable, Dec 26; Nick, 2:41 am: "Yeah, keep the pages export settings saved"; reorg/exportMemory.ts). What she sets under Whole Document, and the author she types, stand there again the next time, and the next file comes out the same way.
//   KP1  a loose Page: picks, shut, a new document: the same rows, the line says they are kept, and the Page's own record holds these keys and no other
//   KP2  the Word file made before and the one made after are the same, byte for byte (its words and its look)
//   KP3  "As My Pages Have It" takes the picks off for good; the author stays
//   KP4  a document of two Sections: picked in one, they stand in the other, and are kept on the document, not on a Section
//   KP5  a loose Page with picks grows a second Section (Ctrl + Enter): the picks stand still
//   KP6  a Section left out goes out again the next time: what goes out is never remembered, nor is As a Submission
//   KP7  another Page and This Project's window have nothing picked, and This Project's line says it is for this file
// Red without it: KP1, KP2 (the second file), KP4, KP5. Run: node scripts/harness/export-kept-picks-dec26.mjs (from apps/desktop; Actions or the box). The rules without a browser: export-win-s0-unit.mjs E6 to E8.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 7;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); };
const TEXT = 'The harbor book is kept by hand.\n\nIt has two columns, and nobody has ever asked why.', AT = '2026-04-01T00:00:00.000Z';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const key = async (k, code, n) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n }); };
    const press = async (sel, wait = 350) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the Page', 30000); await sleep(1000); };
    const open = async (way = 'docx') => { await app.keyCombo('e', { shift: true }); const o = await until("!!document.querySelector('[data-export-window] [data-export-format]')", 'the window', 10000); await press(`[data-export-way="${way}"] .wz-export-pick`, 600); return o; };
    const shut = async () => { await key('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 'shut', 5000); await sleep(300); };
    const save = async () => { await ev('window.wrizoFlushNow()'); await sleep(300); };
    /** What the rows say is picked. */
    const rows = () => ev(`(() => { const on = (row) => document.querySelector('[data-export-window] [data-format-row="' + row + '"] [aria-checked="true"]')?.getAttribute('data-format-pick') ?? null, w = document.querySelector('[data-export-window]'); if (!w) return null;
      // SUPERSEDED (EXPORT, Dec 27: the Title row, Fable, 4:05 - a loose Page's name is its title, so Section Names stands aside there; a Page with no name holds a field to name it). As it stood:
      //> return { size: w.querySelector('[data-format-row="size"] input')?.value ?? null, paras: on('paras'), names: on('names'), paper: w.querySelector('[data-format-row="paper"] button')?.innerText.replace(/[^\\dA-Za-z.×]/g, '') ?? null, note: w.querySelector('[data-format-note]')?.textContent ?? '', back: w.querySelector('[data-format-back]')?.disabled ?? null,
      return { size: w.querySelector('[data-format-row="size"] input')?.value ?? null, paras: on('paras'), names: on('names'), title: on('title'), paper: w.querySelector('[data-format-row="paper"] button')?.innerText.replace(/[^\\dA-Za-z.×]/g, '') ?? null, note: w.querySelector('[data-format-note]')?.textContent ?? '', back: w.querySelector('[data-format-back]')?.disabled ?? null,
        left: [...w.querySelectorAll('[data-export-section] input, .wz-export-secs input[type=checkbox]')].filter((x) => !x.checked).length }; })()`);
    const author = () => ev("document.querySelector('[data-export-author]')?.value ?? null");
    // (the clock a .docx carries on each of its parts is taken off before the two are compared)
    const file = async () => {
      await ev(`(() => { window.__b = []; if (window.__spy) return null; window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__b.push(b); return real(b); }; return null; })()`);
      await press('[data-export-window] [data-export-go]', 300); if (!(await until('window.__b.length > 0', 'the file'))) return null;
      return ev("(async () => { const a = await window.__b.pop().arrayBuffer(), v = new DataView(a); for (let i = 0; i + 30 < a.byteLength; i += 1) { const k = v.getUint32(i, true); if (k === 0x04034b50) v.setUint32(i + 10, 0); else if (k === 0x02014b50) v.setUint32(i + 12, 0); } return a.byteLength + ' ' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', a))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 24); })()");
    };
    // SUPERSEDED (EXPORT, Dec 27: the Title row, Fable, 4:05 - a loose Page's name is its title, so Section Names stands aside there; a Page with no name holds a field to name it). As it stood:
    //> const pick = async () => { await press('[data-format-row="size"] [data-format-size="up"], [data-format-row="size"] button:last-of-type'); await press('[data-format-pick="indent"]'); await press('[data-format-row="names"] [data-format-pick="center"]'); await press('[data-format-row="paper"] button'); await ev("[...document.querySelectorAll('[data-export-window] [role=option]')].find((x) => /5\\.5/.test(x.innerText))?.click(); null"); await sleep(400); };
    const pick = async () => { await press('[data-format-row="size"] [data-format-size="up"], [data-format-row="size"] button:last-of-type'); await press('[data-format-pick="indent"]'); (await press('[data-format-row="names"] [data-format-pick="center"]')) || (await press('[data-format-row="title"] [data-format-pick="title-center"]')); await press('[data-format-row="paper"] button'); await ev("[...document.querySelectorAll('[data-export-window] [role=option]')].find((x) => /5\\.5/.test(x.innerText))?.click(); null"); await sleep(400); };
    const kept = (id) => ev(`(() => { const all = window.wrizoAllEntries?.() ?? [], e = all.find((x) => x.id === ${J(id)}) ?? window.wrizoTestEntry?.(${J(id)}); return e?.pageSettings?.export ?? null; })()`);

    await app.emulateDpr(1, 2560, 1250); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null"); await ready();
    await ev(`(() => { const W = window, T = ${J(TEXT)}; for (const id of ['lo', 'ot', 'gr']) W.wrizoCreateJournalPage({ id, text: T, createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'manuscript' });
      for (const id of ['lo', 'ot', 'gr', 'b1', 'b2']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); return W.wrizoFlushNow(); })()`);
    await ev("(() => { for (const id of ['lo', 'ot', 'gr']) window.wrizoPatchEntry(id, { pageSettings: { name: 'The Harbor Book' } }); return window.wrizoFlushNow(); })()");   // (named, Dec 27: a loose Page's name is its title)
    const book = await ev(`(() => { const W = window; const p = W.wrizoCreateBinder ? W.wrizoCreateBinder('The Ninth Boat') : null; if (!p) return null; W.wrizoCreateJournalPage({ id: 'b1', text: ${J(TEXT)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, orderIndex: 0, pageType: 'manuscript' }); W.wrizoCreateJournalPage({ id: 'b2', text: ${J(TEXT)}, createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: p.id, orderIndex: 1, pageType: 'manuscript' }); W.wrizoFlushNow(); return p.id; })()`);
    console.log('  the document of two Sections:', book);
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'); ['Nights', 'Mornings'].forEach((name, i) => { const b = W.wrizoCreateBinder(name, 'essay', d.id, 'academic'), id = 'pr' + i; W.wrizoCreateJournalPage({ id, text: ${J(TEXT)}, source: 'page', origin: 'project', createdAt: ${J(AT)} }); W.wrizoPatchEntry(id, { projectId: b.id, pageType: 'manuscript', orderIndex: 0 }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }); return W.wrizoFlushNow(); })()`);

    await ready(); await go('lo'); await open(); const plain = await rows(); await pick(); await press('[data-export-way="epub"] .wz-export-pick', 600);
    await ev("(() => { const e = document.querySelector('[data-export-author]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, 'Maren Oake'); e.dispatchEvent(new Event('input', { bubbles: true })); return null; })()"); await press('[data-export-way="docx"] .wz-export-pick', 500);
    const was = await rows(), one = await file(); await shut(); await save(); await ready(); await go('lo'); await open(); await sleep(500);
    const now = await rows(), rec = await kept('lo'); await press('[data-export-way="epub"] .wz-export-pick', 600); const who = await author(); await press('[data-export-way="docx"] .wz-export-pick', 500);
    // SUPERSEDED (EXPORT, Dec 27: the Title row, Fable, 4:05 - a loose Page's name is its title, so Section Names stands aside there; a Page with no name holds a field to name it). As it stood:
    //> ok('KP1 her picks and the author stand there again after a new document, and the line says they are kept', was.paras === 'indent' && was.names === 'center' && /5\.5/.test(was.paper) && was.size !== plain.size && J({ ...now, back: 0 }) === J({ ...was, back: 0 }) && who === 'Maren Oake' && /^Kept for this Page/.test(now.note)
    //> && (!rec || J(Object.keys(rec).sort()) === J(['author', 'last', 'picks'].filter((k) => k in rec)) && J(Object.keys(rec.picks).sort()) === J(['names', 'paras', 'points', 'setup'])), { plain, was, now, who, rec });
    ok('KP1 her picks and the author stand there again after a new document, and the line says they are kept', was.paras === 'indent' && was.title === 'title-center' && was.names === null && /5\.5/.test(was.paper) && was.size !== plain.size && J({ ...now, back: 0 }) === J({ ...was, back: 0 }) && who === 'Maren Oake' && /^Kept for this Page/.test(now.note)
      && (!rec || J(Object.keys(rec).sort()) === J(['author', 'last', 'picks'].filter((k) => k in rec)) && J(Object.keys(rec.picks).sort()) === J(['paras', 'points', 'setup', 'titleAt'])), { plain, was, now, who, rec });
    const two = await file(); ok('KP2 the file made before and the file made after are the same, byte for byte', !!one && one === two, { one, two });
    await press('[data-format-back]', 700); const undone = await rows(); await shut(); await save(); await ready(); await go('lo'); await open(); const later = await rows(); await press('[data-export-way="epub"] .wz-export-pick', 600); const still = await author(); await shut();
    ok('KP3 "As My Pages Have It" takes the picks off for good; the author stays', J({ ...undone, back: 0 }) === J({ ...plain, back: 0 }) && J({ ...later, back: 0 }) === J({ ...plain, back: 0 }) && still === 'Maren Oake' && !(await kept('lo'))?.picks, { plain, undone, later, still });

    if (book) { await go('b2'); await open(); await pick(); await shut(); await go('b1'); await open(); } const other = book ? await rows() : null, onSection = book ? [await kept('b1'), await kept('b2')] : []; if (book) await shut();
    ok('KP4 picked in one Section, they stand in the other, and are kept on the document', !!other && other.paras === 'indent' && /5\.5/.test(other.paper) && onSection.every((x) => !x?.picks), { other, onSection });

    await go('gr'); await open(); await pick(); await shut(); await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()"); await sleep(200);
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: 2 });
    await sleep(1500); const at = await ev('location.hash'); await open(); const grown = await rows(); await shut();
    ok('KP5 a loose Page that grows a second Section keeps them', !/page\/gr$/.test(at) && grown?.paras === 'indent' && /5\.5/.test(grown?.paper ?? ''), { at, grown });

    let l0 = null, l1 = null;
    if (book) { await go('b1'); await open(); await ev("(() => { const x = [...document.querySelectorAll('[data-export-window] [data-export-row] input[type=checkbox]')].filter((e) => e.checked); x[x.length - 1]?.click(); return null; })()"); await sleep(400); const n = () => ev("[...document.querySelectorAll('[data-export-window] [data-export-row] input[type=checkbox]')].filter((e) => !e.checked).length"); l0 = await n(); await press('[data-export-submission] [role=switch], [data-switch="submission"]', 400); await shut(); await save(); await ready(); await go('b1'); await open(); l1 = await n(); }
    const sub = await ev("document.querySelector('[data-export-submission] [role=switch], [data-switch=\"submission\"]')?.getAttribute('aria-checked') ?? 'none'"); await shut();
    ok('KP6 a Section left out goes out again the next time, and As a Submission is off', l0 === 1 && l1 === 0 && sub !== 'true', { l0, l1, sub });

    await go('ot'); await open(); const ot = await rows(); await shut();
    await go('pr0'); await open(); await pick(); await press('[data-export-scope-pick="project"]', 1500); const proj = await rows(); await shut();
    ok('KP7 another Page and This Project have nothing picked; This Project says it is for this file', J({ ...ot, back: 0 }) === J({ ...plain, back: 0 }) && !!proj && proj.paras !== 'indent' && proj.names !== 'center' && /^For this file/.test(proj.note), { ot, plain, proj });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 400)); }
const pass = !fails && count === EXPECTED;
console.log(`\nEXPORT-KEPT-PICKS-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
