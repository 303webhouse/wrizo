// CHAPTER OPENINGS IN THE WINDOW (EXPORT, L124; Fable, Dec 26: "Chapter Openings: Plain · Drop Cap · Small Capitals... both under More, both only for the file, both absent till she picks").
// The rules of the files, without a browser: export-chapter-openings-unit-dec26.mjs.
//   O1  premise: the PDF way: More shut, saying nothing; no openings row; no large letter pictured
//   O2  More opens: Chapter Openings, with Plain lit, then Drop Cap and Small Capitals
//   O3  Drop Cap: the first chapter's letter large, its three lines set in beside it and the fourth at the margin; More says "Drop Cap"
//   O4  chapter two opens on a quotation mark: mark and letter go down together
//   O5  the Word file: a framed letter for each chapter, her paragraph going on from the next letter
//   O6  the Web Page: its sheet drops the letter by style, its file carries the class and the rule
//   O7  the E-Book: every chapter so, with the rule in its file
//   O8  Small Capitals: the PDF's first words in small capitals, and the Word file's; More says so
//   O9  Plain again: More says nothing and the picture is as it was
//   O10 Names: None: the row leaves and the file opens plain; put back, it stands as picked
//   O11 closed, to the Desk and back, no reload: Drop Cap is kept with the document; "As My Pages Have It" gives Plain
//   O12 This Project: the same row, and Drop Cap goes into its Word file
//   O13 a first paragraph of two lines (Fable, Dec 26, 5:05 am): the PDF picture drops its letter two lines deep, both set in; the Web Page the same by style
// Run: node scripts/harness/export-chapter-openings-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
// (long enough that each first paragraph runs well past the three lines its letter stands beside)
const LONG = (c) => (c === 2 ? '“A light,” she said on day 2, and pointed past the breakwater to where the old lamp had burned every night for forty years and was burning still, though nobody had climbed its stairs since the winter the keeper went away. The others looked where she pointed and said nothing, because there was nothing to say that would not be argued with, and the water went on slapping at the stones below them as it always had.'
  : `The ferry was late again on day ${c}, and nobody on the quay would say why the tide had turned so early that week. The boats sat low in the harbour while the gulls walked the wet stones and waited for word from the water. Nobody had seen the keeper since the storm, and the lamp on the point had not been lit in all that time, though the oil was there and the glass was clean and the stairs were as sound as ever.`);
// (two lines at the file's measure, with or without a letter beside them)
const TWO = 'The lamp was out when we came down to the quay, and no one there would say who had last been up the stair to trim it, or why the door stood open.';
const TEXT = (c) => [LONG(c), `Then day ${c} went on as the others had, slowly and without much to say for itself.`].join('\n\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('The Long Watch', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      ${J([1, 2, 3].map((c) => [`c${c}`, `Chapter ${c}`, TEXT(c)]))}.forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...(e.pageSettings || {}), name } }); });
      W.wrizoCreateJournalPage({ id: 'nb', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:09.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      { const e = W.wrizoCreateDrawer('Elsewhere'), s = W.wrizoCreateBinder('Short Nights', 'essay', e.id, 'academic'); W.wrizoCreateJournalPage({ id: 'sn', text: ${J(TWO)}, createdAt: '2026-12-26T00:00:08.000Z', origin: 'project', source: 'page', projectId: s.id, orderIndex: 0, pageType: 'manuscript' }); W.wrizoPatchEntry('sn', { pageSettings: { name: 'The Lamp' } }); }
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = (id) => until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    const visit = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await there(id); await sleep(1500); };
    await visit('c1');

    const W = '[data-export-window]';
    const moreOpen = async () => { if (await ev(`document.querySelector('${W} [data-format-more]')?.getAttribute('aria-expanded') === 'false'`)) await press(`${W} [data-format-more]`, 900); };
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-paper], ${W} [data-format-more]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its rows and sheet', 20000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const rows = () => ev(`(() => { const w = document.querySelector('${W}'), door = w?.querySelector('[data-format-more]'), row = w?.querySelector('[data-format-row="openings"]');
      return { open: door?.getAttribute('aria-expanded') ?? null, said: door?.querySelector('[data-format-more-said]')?.textContent ?? '', label: row?.querySelector('.wz-page-setup-label')?.textContent ?? null,
        chips: row ? [...row.querySelectorAll('[role="radio"]')].map((b) => [b.textContent, b.getAttribute('aria-checked')]) : null }; })()`);
    const pick = async (as, wait = 1800) => press(`${W} [data-format-row="openings"] [data-format-pick="${as}"]`, wait);
    // the pictured page: its large letter, the left edge of each line of words under the chapter's name, and what the first line sets smaller than its own words
    const sheet = () => ev(`(() => { const s = document.querySelector('${W} svg[data-export-sheet="pdf"]'); if (!s) return []; return [...s.querySelectorAll('text')].map((t) => ({ t: t.textContent, size: Number(t.getAttribute('font-size')), x: Number(t.getAttribute('x')), y: Number(t.getAttribute('y')) })); })()`);
    const opening = async () => {
      const all = await sheet(), head = all.find((r) => /^chapter \d$/i.test(r.t.trim())), cap = all.find((r) => r.size > 20) ?? null;
      const under = head ? all.filter((r) => r.size <= 20 && r.t.trim() && r.y > head.y) : [];
      const ys = [...new Set(under.map((r) => Math.round(r.y)))].sort((a, b) => a - b), row = (y) => under.filter((r) => Math.round(r.y) === y);
      const first = ys.length ? row(ys[0]) : [], body = Math.max(0, ...first.map((r) => r.size));
      return { head: head?.t ?? '', cap, lines: ys.slice(0, 6).map((y) => +Math.min(...row(y).map((r) => r.x)).toFixed(1)), small: first.filter((r) => r.size < body - 0.5).map((r) => r.t).join('') };
    };
    // a change lays the PDF again (at the first page or the page she was on): go back to the first, then forward
    const toPage = async (n) => { for (let i = 0; i < 6; i += 1) await press(`${W} [data-export-pager] button:first-of-type`, 250); for (let i = 1; i < n; i += 1) await press(`${W} [data-export-pager] button:last-of-type`, 700); };
    const made = async (type, probe) => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.size > 500 && b.type.includes(${J(type)}))`, 'the file', 30000))) return null;
      // (the file's bytes read as UTF-8, so her quotation marks are themselves)
      return ev(`(async () => { const s = new TextDecoder().decode(await window.__blobs.filter((x) => x.size > 500).pop().arrayBuffer()); return (${probe})(s); })()`);
    };
    // the Word file's framed letters, each with the start of the paragraph that goes on from it; and its runs in small capitals
    const FRAMED = `(s) => { const ps = s.match(/<w:p>(?:(?!<\\/w:p>)[^])*<\\/w:p>/g) ?? [], said = (p) => p.replace(/<[^>]+>/g, ''); return { caps: ps.flatMap((p, i) => (p.includes('w:dropCap="drop"') ? [[said(p), said(ps[i + 1] ?? '').slice(0, 10)]] : [])), small: (s.match(/<w:r>(?:(?!<\\/w:r>)[^])*<\\/w:r>/g) ?? []).filter((r) => r.includes('<w:smallCaps/>')).map(said) }; }`;
    const DROPPED = `(s) => ({ drops: (s.match(/<p class="wz-drop"/g) ?? []).length, rule: s.includes('p.wz-drop::first-letter{') })`;

    const opened = await open(); await sleep(1500);
    const a = await rows(), a2 = await opening();
    ok('O1 premise: the PDF way: More shut, saying nothing; no openings row; no large letter', opened && a.open === 'false' && a.said === '' && a.chips === null && a2.head !== '' && a2.cap === null, { a, a2 });

    await moreOpen();
    const b = await rows();
    ok('O2 More opens: Chapter Openings with Plain lit, then Drop Cap and Small Capitals', b.label === 'Chapter Openings' && J(b.chips) === J([['Plain', 'true'], ['Drop Cap', 'false'], ['Small Capitals', 'false']]), b);

    await pick('drop'); await toPage(1);
    const c = await rows(), c2 = await opening();
    await frame('openings-drop-2560');
    ok('O3 Drop Cap: the letter large, three lines beside it and the fourth at the margin; More says so', c.said === 'Drop Cap' && c2.cap?.t === 'T' && c2.lines.length >= 4 && c2.lines.slice(0, 3).every((x) => x === c2.lines[0] && x > c2.cap.x + 10) && Math.abs(c2.lines[3] - c2.cap.x) < 1, { c, c2 });

    await toPage(2);
    const d = await opening();
    ok('O4 chapter two: its quotation mark goes down with its letter', d.cap?.t === '“A' && d.lines.length >= 4 && d.lines[0] > d.cap.x + 10, d);

    await open('docx'); await sleep(1500);
    await frame('openings-word-2560');
    await moreOpen();
    const word = await made('wordprocessingml', FRAMED);
    ok('O5 the Word file: a framed letter for each chapter, her paragraph going on from the next letter', J(word?.caps) === J([['T', 'he ferry w'], ['“A', ' light,” s'], ['T', 'he ferry w']]) && word.small.length === 0, word);

    await open('html'); await sleep(1500);
    const web = await ev(`(() => { const p = document.querySelector('${W} [data-export-sheet="html"] p.wz-drop'); if (!p) return null; const cs = getComputedStyle(p, '::first-letter'); return { letters: String(cs.initialLetter || cs.webkitInitialLetter || ''), float: cs.float, indent: getComputedStyle(p).textIndent }; })()`);
    await frame('openings-web-2560');
    const webFile = await made('html', DROPPED);
    ok('O6 the Web Page: its sheet drops the letter, its file carries the class and the rule', !!web && (web.letters.startsWith('3') || web.float === 'left') && webFile?.drops === 3 && webFile.rule, { web, webFile });

    await open('epub'); await sleep(1500);
    const book = await made('epub+zip', DROPPED);
    ok('O7 the E-Book: every chapter so, with the rule in its file', book?.drops === 3 && book.rule, book);

    await open(); await sleep(1200);
    await moreOpen();
    await pick('small'); await toPage(1);
    const e = await rows(), e2 = await opening();
    await frame('openings-small-2560');
    await open('docx'); await sleep(1500);
    await moreOpen();
    const smallWord = await made('wordprocessingml', FRAMED);
    ok('O8 Small Capitals: the first words in small capitals, in the PDF and the Word file; More says so', e.said === 'Small Capitals' && e2.cap === null && e2.small.startsWith('HEFERRY') && J(smallWord?.small) === J(['The ferry was late again on', '“A light', 'The ferry was late again on']) && smallWord.caps.length === 0, { e, e2, smallWord });

    await open(); await sleep(1200);
    await moreOpen();
    await pick('plain'); await toPage(1);
    const f = await rows(), f2 = await opening();
    ok('O9 Plain again: More says nothing and the picture is as it was', f.said === '' && f2.cap === null && f2.small === '' && J(f2.lines) === J(a2.lines), { f, f2, a2 });

    await pick('drop');
    await open('docx'); await sleep(1200);
    await moreOpen();
    await press(`${W} [data-format-row="names"] [data-format-pick="none"]`, 1500);
    const g = await rows();
    const bare = await made('wordprocessingml', FRAMED);
    await press(`${W} [data-format-row="names"] [data-format-pick="left"]`, 1500);
    const g2 = await rows();
    ok('O10 Names: None: the row leaves and the file opens plain; put back, it stands as picked', g.chips === null && g.said === '' && J(bare?.caps) === '[]' && g2.said === 'Drop Cap', { g, bare, g2 });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit('c1');
    await open(); await sleep(1500);
    await moreOpen();
    const h = await rows(), h2 = await opening();
    // SUPERSEDED (EXPORT, Dec 26; Nick, 2:41 am: "keep the pages export settings saved", and Fable: opening joins the kept picks), the old line verbatim:
    //   ok('O11 closed, to the Desk and back, no reload: Plain', J(h.chips?.map((x) => x[1])) === J(['true', 'false', 'false']) && h.said === '' && h2.cap === null, { h, h2 });
    await press(`${W} [data-format-back]`, 1800);
    await moreOpen();
    const h3 = await rows(), h4 = await opening();
    ok('O11 closed, to the Desk and back, no reload: Drop Cap is kept with the document; "As My Pages Have It" gives Plain', J(h.chips?.map((x) => x[1])) === J(['false', 'true', 'false']) && h.said === 'Drop Cap' && h2.cap !== null && J(h3.chips?.map((x) => x[1])) === J(['true', 'false', 'false']) && h3.said === '' && h4.cap === null, { h, h2, h3, h4 });

    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="docx"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 900);
    await until(`!!document.querySelector('${W} [data-format-more]')`, 'its More line', 15000);
    await moreOpen();
    await pick('drop');
    const i = await rows();
    await frame('openings-project-2560');
    const projectFile = await made('wordprocessingml', FRAMED);
    ok('O12 This Project: the same row, and Drop Cap goes into its Word file', i.label === 'Chapter Openings' && J(projectFile?.caps.map((x) => x[0])) === J(['T', '“A', 'T']), { i, projectFile });

    await close();
    await visit('sn');
    await open(); await sleep(1500);
    await moreOpen();
    await pick('drop'); await toPage(1);
    const all = await sheet(), two = all.find((r) => r.size > 20) ?? null;
    const beside = two ? [...new Set(all.filter((r) => r.size <= 20 && r.t.trim() && r.x > two.x + 8 && r.y > two.y - 40).map((r) => Math.round(r.y)))].sort((a, b) => a - b) : [];
    await frame('openings-two-lines-pdf-2560');
    await open('html'); await sleep(1500);
    const short = await ev(`(() => { const p = document.querySelector('${W} [data-export-sheet="html"] p.wz-drop'); if (!p) return null; const cs = getComputedStyle(p, '::first-letter'); return { deep: p.getAttribute('data-deep'), letters: String(cs.initialLetter || cs.webkitInitialLetter || ''), float: cs.float }; })()`);
    await frame('openings-two-lines-web-2560');
    ok('O13 a first paragraph of two lines: the PDF picture drops its letter two lines deep, both set in; the Web Page the same by style', two?.t === 'T' && beside.length === 2 && Math.abs(beside[1] - two.y) < 1.5 && short?.deep === '2' && (short.letters.startsWith('2') || short.float === 'left'), { two, beside, short });

    // ---- the four looks, at both sizes: More open with Drop Cap, over the PDF way
    await close();
    await visit('c1');
    for (const room of ['machina', 'arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau': 'arbor' set nothing)
      await open(); await sleep(900);
      await moreOpen();
      await pick('drop');
      await ev(`document.querySelector('${W} [data-format-row="openings"]')?.scrollIntoView({ block: 'nearest' }); null`); await sleep(400);
      await frame(`openings-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200);
      await ev(`document.querySelector('${W} [data-format-row="openings"]')?.scrollIntoView({ block: 'nearest' }); null`); await sleep(400);
      await frame(`openings-look-${room}-1366`);
      await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-CHAPTER-OPENINGS-LIVE-DEC26 VERIFY: ${fails || count !== 13 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 13 ? 1 : 0;
