// CHAPTER NAMES IN THE WINDOW (EXPORT, L123; Fable, Dec 26: "two more: Size... and Capitals; and, only where each Section begins a new page, A Third Down... under one line, 'More', shut, which says
// what is picked in it when something is"). The rules of the files, without a browser: export-chapter-names-unit-dec26.mjs.
//   N1  premise: the PDF way: More shut under the rows, saying nothing; no names' rows; the names pictured as typed
//   N2  More opens: Section Names with Size as the file has it, Capitals off, A Third Down (chapters begin pages), and Scene Breaks
//   N3  Size: + grows the pictured names and More says it; a size past 36 or under her words' is not taken
//   N4  Capitals: the pictured names in capitals; More says both
//   N5  A Third Down: a chapter's name a third down its page; More says all three, and the pages said at the head are the file's
//   N6  the Word file: capitals, the size and the room above, her letters kept
//   N7  the Web Page: no Third Down there; its sheet and file carry the size and capitals
//   N8  the E-Book: the same
//   N9  Names: None: the names' rows leave with them; put back, they stand with what she picked
//   N10 closed, to the Desk and back, no reload: More shut, saying what she picked, its rows as she left them; "As My Pages Have It" says nothing, Size as the file has it
//   N11 a Page with no name and no break: no More line
//   N12 This Project: Page Names with the same three, and Capitals goes into its file
// Run: node scripts/harness/export-chapter-names-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const P = (c, i) => `Chapter ${c}, day ${i}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`;
const TEXT = (c) => [P(c, 1), P(c, 2), ...(c === 1 ? ['* * *'] : []), P(c, 3), P(c, 4)].join('\n\n');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
      if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const enter = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); };
    const typeSize = async (n) => { await ev("(() => { const e = document.querySelector('#wz-export-name-size'); e?.focus(); e?.select(); return !!e; })()"); await app.cdp('Input.insertText', { text: String(n) }); await enter(); await sleep(1200); };

    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('The Long Watch', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      ${J([1, 2, 3].map((c) => [`c${c}`, `Chapter ${c}`, TEXT(c)]))}.forEach(([id, name, text], i) => { W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-26T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, orderIndex: i, pageType: 'manuscript' }); const e = W.wrizoPatchEntry(id, {}); W.wrizoPatchEntry(id, { pageSettings: { ...(e.pageSettings || {}), name } }); });
      W.wrizoCreateJournalPage({ id: 'nb', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:09.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = (id) => until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    const visit = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await there(id); await sleep(1500); };
    await visit('c1');

    const W = '[data-export-window]';
    // (More stays open as the way changes: it is pressed only when shut, or the press would shut it)
    const moreOpen = async () => { if (await ev(`document.querySelector('${W} [data-format-more]')?.getAttribute('aria-expanded') === 'false'`)) await press(`${W} [data-format-more]`, 900); };
    const open = async (way = 'pdf') => {
      if (!(await ev(`!!document.querySelector('${W}')`))) { await app.keyCombo('e', { shift: true }); await sleep(900); }
      await until(`!!document.querySelector('${W} [data-export-way="${way}"]')`, 'the window', 10000);
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 800);
      return until(`!!document.querySelector('${W} [data-format-paper], ${W} [data-format-more]') && !!document.querySelector('${W} [data-export-sheet="${way}"]')`, 'its rows and sheet', 20000);
    };
    const close = async () => { for (const t of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type: t, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await until(`!document.querySelector('${W}')`, 'closed', 5000); };
    const rows = () => ev(`(() => { const w = document.querySelector('${W}'), door = w?.querySelector('[data-format-more]'), sw = (n) => w?.querySelector('[data-format-row="' + n + '"] [role="switch"]')?.getAttribute('aria-checked') ?? null;
      return { door: door ? { open: door.getAttribute('aria-expanded'), said: door.querySelector('[data-format-more-said]')?.textContent ?? '' } : null, head: w?.querySelector('[data-format-row="names-head"]')?.textContent ?? '',
        size: w?.querySelector('#wz-export-name-size')?.value ?? null, caps: sw('caps'), third: sw('third'), breaks: !!w?.querySelector('[data-format-row="breaks"]'),
        sum: w?.querySelector('.wz-export-sum')?.textContent ?? '', foot: !!w?.querySelector('[data-format-back]') }; })()`);
    // the names as the picture sets them on the page in view: what each reads, how tall, and how far down the sheet
    const pictured = () => ev(`(() => { const s = document.querySelector('${W} svg[data-export-sheet="pdf"]'); if (!s) return null; const [, , , H] = s.getAttribute('viewBox').split(' ').map(Number);
      return [...s.querySelectorAll('text')].filter((t) => /^chapter \\d$/i.test(t.textContent.trim())).map((t) => ({ t: t.textContent.trim(), size: Number(t.getAttribute('font-size')), down: +(Number(t.getAttribute('y')) / H).toFixed(3) })); })()`);
    const turn = async (which) => { await press(`${W} [data-export-pager] button:${which}-of-type`, 900); };
    // (a change lays the PDF again and the picture starts at page 1, as it always has: so the second page is turned to afresh before it is read)
    const page2 = async () => { await turn('first'); await turn('first'); await turn('last'); };
    const sw = async (name) => { await press(`${W} [data-format-row="${name}"] [role="switch"]`, 1500); };
    const made = async (type, probe) => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.size > 1000 && b.type.includes(${J(type)}))`, 'the file', 30000))) return null;
      return ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 1000).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return (${probe})(s); })()`);
    };
    const NAMES = `(s) => (s.match(/<w:p>(?:(?!<\\/w:p>)[^])*<\\/w:p>/g) ?? []).filter((p) => /<w:pStyle w:val="Heading\\d"/.test(p) && />Chapter \\d</.test(p)).map((p) => [p.includes('<w:caps/>'), /<w:sz w:val="(\\d+)"/.exec(p)?.[1] ?? null, /w:before="(\\d+)"/.exec(p)?.[1] ?? null])`;

    const opened = await open(); await sleep(1500);
    const a = await rows(), a2 = await pictured();
    ok('N1 premise: the PDF way: More shut, saying nothing; no names\' rows; the name pictured as typed', opened && !!a.door && a.door.open === 'false' && a.door.said === '' && a.size === null && !!a2 && a2.length >= 1 && a2[0].t === 'Chapter 1', { a, a2 });
    await turn('last');
    const before = await pictured();

    await moreOpen();
    const b = await rows();
    const faced = await ev(`(() => { const f = (el) => el ? getComputedStyle(el).fontFamily : ''; return [f(document.querySelector('${W} [data-format-paper]')), f(document.querySelector('${W} [data-format-more]'))]; })()`);
    ok('N2 More opens: Section Names, Size as the file has it, Capitals off, A Third Down, and Scene Breaks', b.door?.open === 'true' && b.head === 'Section Names' && b.size === '14' && b.caps === 'false' && b.third === 'false' && b.breaks && faced[0] === faced[1], { b, faced });

    await press(`${W} [data-format-name-size="up"]`, 700); await press(`${W} [data-format-name-size="up"]`, 1500);
    const c = await rows(), c2 = await pictured();
    await typeSize(40); const c3 = await rows();
    await typeSize(8); const c4 = await rows();
    await typeSize(30); const c5 = await rows(), c6 = await pictured();
    ok('N3 Size: + grows the pictured name and More says it; past 36 or under her words\' is not taken', c.size === '16' && c.door?.said === '16' && c2?.[0]?.size === 16 && c3.size === '16' && c4.size === '16' && c5.size === '30' && c5.door?.said === '30' && c6?.[0]?.size === 30, { c, c2, c3, c4, c5, c6 });

    await sw('caps'); await page2();
    const d = await rows(), d2 = await pictured();
    ok('N4 Capitals: the pictured name in capitals; More says both', d.caps === 'true' && d.door?.said === '30, Capitals' && d2?.[0]?.t === 'CHAPTER 2', { d, d2 });

    await sw('third');
    await frame('names-third-2560');   // page 1: the document's title heads it, and the two sink together
    await page2();
    const e = await rows(), e2 = await pictured();
    const pages = (s) => Number(/(\d+) pages?/i.exec(s)?.[1] ?? 0);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('N5 A Third Down: the chapter\'s name a third down its page; More says all three; the pages at the head stand', e.third === 'true' && e.door?.said === '30, Capitals, A Third Down' && e2?.[0]?.t === 'CHAPTER 2' && Math.abs(e2[0].down - 1 / 3) < 0.01 && pages(e.sum) >= pages(b.sum) && pages(e.sum) > 0 && e.foot, { e, e2, before, sums: [b.sum, e.sum] });
    ok('N5 A Third Down: the chapter\'s name a third down its page; More says all three; the pages at the head stand', e.third === 'true' && e.door?.said === '30, Capitals, One-Third Down' && e2?.[0]?.t === 'CHAPTER 2' && Math.abs(e2[0].down - 1 / 3) < 0.01 && pages(e.sum) >= pages(b.sum) && pages(e.sum) > 0 && e.foot, { e, e2, before, sums: [b.sum, e.sum] });

    await open('docx'); await sleep(1200);
    await moreOpen();
    const HEADED = `(s) => ({ names: (${NAMES})(s), head: /w:before="(\\d+)"/.exec(s.match(/<w:p>(?:(?!<\\/w:p>)[^])*<\\/w:p>/)?.[0] ?? '')?.[1] ?? null })`;
    const wordFile = await made('wordprocessingml', HEADED);
    // the first page is headed by the document's title, so the room stands above that, and each later name has its own
    // SUPERSEDED (EXPORT, Dec 27: the head-room rule - a name has its own room over it, none only at the head of a page - so under the title the first name has its room), the old line verbatim:
    //   ok('N6 the Word file: capitals and 30 points on each name, the room above each page\'s head; her letters kept', wordFile?.names?.length === 3 && wordFile.names.every(([caps, sz]) => caps && sz === '60') && Number(wordFile.head) > 3000 && wordFile.names[0][2] === null && wordFile.names.slice(1).every(([, , room]) => Number(room) > 3000), wordFile);
    ok('N6 the Word file: capitals and 30 points on each name, 45 points over the first name under the title, the room above each later page\'s head; her letters kept', wordFile?.names?.length === 3 && wordFile.names.every(([caps, sz]) => caps && sz === '60') && Number(wordFile.head) > 3000 && wordFile.names[0][2] === '900' && wordFile.names.slice(1).every(([, , room]) => Number(room) > 3000), wordFile);

    await open('html'); await sleep(1200);
    await moreOpen();
    const f = await rows();
    const heads = await ev(`[...document.querySelectorAll('${W} [data-export-sheet="html"] :is(h1,h2,h3)')].filter((h) => /chapter/i.test(h.textContent)).map((h) => [h.textContent, getComputedStyle(h).textTransform, h.style.fontSize])`);
    await frame('names-web-2560');
    const webFile = await made('html', `(s) => s.match(/<h[1-6][^>]*>Chapter \\d<\\/h[1-6]>/g)`);
    ok('N7 the Web Page: no Third Down there; its sheet and file carry the size and capitals', f.third === null && f.size === '30' && f.caps === 'true' && heads.length >= 1 && heads.every((h) => h[1] === 'uppercase' && h[2] !== '') && Array.isArray(webFile) && webFile.length === 3 && webFile.every((h) => /font-size:30pt/.test(h) && /text-transform:uppercase/.test(h)), { f, heads, webFile });

    await open('epub'); await sleep(1200);
    await moreOpen();
    const g = await rows();
    const book = await made('epub+zip', `(s) => (s.match(/<h[1-6][^>]*text-transform:uppercase[^>]*>Chapter \\d</g) ?? []).length`);
    ok('N8 the E-Book: no Third Down there either; its chapters carry them', g.third === null && book === 3, { g, book });

    await open(); await sleep(900);
    await moreOpen();
    await press(`${W} [data-format-row="names"] [data-format-pick="none"]`, 1500);
    const h = await rows();
    await press(`${W} [data-format-row="names"] [data-format-pick="left"]`, 1500);
    const h2 = await rows();
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('N9 Names: None: the names\' rows leave with them; put back, they stand with what she picked', h.size === null && h.caps === null && h.third === null && h.breaks && h.door?.said === '' && h2.size === '30' && h2.door?.said === '30, Capitals, A Third Down', { h, h2 });
    ok('N9 Names: None: the names\' rows leave with them; put back, they stand with what she picked', h.size === null && h.caps === null && h.third === null && h.breaks && h.door?.said === '' && h2.size === '30' && h2.door?.said === '30, Capitals, One-Third Down', { h, h2 });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit('c1');
    await open(); await sleep(1500);
    const i = await rows();
    await moreOpen();
    const i2 = await rows();
    await press(`${W} [data-format-back]`, 1800);
    await moreOpen();
    const i3 = await rows();
    // SUPERSEDED (EXPORT, Dec 26; Nick, 2:41 am: "keep the pages export settings saved"; kept with the document from L123), the old line verbatim:
    //   ok('N10 closed, to the Desk and back, no reload: More shut and saying nothing, Size as the file has it', i.door?.open === 'false' && i.door?.said === '' && i2.size === '14' && i2.caps === 'false' && i2.third === 'false' && !i.foot, { i, i2 });
    ok('N10 closed, to the Desk and back, no reload: More shut, saying what she picked, its rows as she left them; "As My Pages Have It" says nothing, Size as the file has it',
      // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
      //> i.door?.open === 'false' && i.door?.said === '30, Capitals, A Third Down' && i2.size === '30' && i2.caps === 'true' && i2.third === 'true' && i.foot && i3.door?.said === '' && i3.size === '14' && i3.caps === 'false' && i3.third === 'false' && !i3.foot, { i, i2, i3 });
      i.door?.open === 'false' && i.door?.said === '30, Capitals, One-Third Down' && i2.size === '30' && i2.caps === 'true' && i2.third === 'true' && i.foot && i3.door?.said === '' && i3.size === '14' && i3.caps === 'false' && i3.third === 'false' && !i3.foot, { i, i2, i3 });

    await close();
    await visit('nb');
    await open(); await sleep(1200);
    const j = await rows();
    // SUPERSEDED (EXPORT, Dec 27; Fable, 4:05, the Title row: a file with a title has its own rows under More), the old line verbatim:
    //   ok('N11 a Page with no name and no break: no More line', j.door === null && j.size === null && (await ev(`!!document.querySelector('${W} [data-format-paper]')`)), j);
    await moreOpen();
    const j2 = await rows(), under = await ev(`[...document.querySelectorAll('${W} [data-format-more-rows] [data-format-row]')].map((r) => r.getAttribute('data-format-row'))`);
    ok('N11 a Page with no name and no break: More holds the title\'s rows and none of the Section Names\'', j.door?.said === '' && j2.size === null && j2.caps === null && j2.third === null && !j2.breaks && under.includes('title-size') && !under.includes('names-head') && (await ev(`!!document.querySelector('${W} [data-format-paper]')`)), { j, j2, under });

    await close();
    await visit('c1');
    await open(); await sleep(900);
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 900);
    await until(`!!document.querySelector('${W} [data-format-more]')`, 'its More line', 15000);
    await moreOpen();
    await sw('caps');
    const k = await rows();
    await frame('names-project-2560');
    const projectFile = await made('wordprocessingml', NAMES);
    ok('N12 This Project: Page Names with the same three, and Capitals goes into its file', k.head === 'Page Names' && k.size !== null && k.caps === 'true' && Array.isArray(projectFile) && projectFile.length === 3 && projectFile.every(([caps]) => caps), { k, projectFile });

    // ---- the four looks, at both sizes: More open with her picks, over the PDF way
    await close();
    for (const room of ['machina', 'arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau': 'arbor' set nothing)
      await open(); await sleep(900);
      await moreOpen();
      await sw('caps'); await sw('third'); await turn('last');
      await ev(`document.querySelector('${W} [data-format-row="breaks"]')?.scrollIntoView({ block: 'nearest' }); null`); await sleep(400);
      await frame(`names-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200);
      await ev(`document.querySelector('${W} [data-format-row="breaks"]')?.scrollIntoView({ block: 'nearest' }); null`); await sleep(400);
      await frame(`names-look-${room}-1366`);
      await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-CHAPTER-NAMES-LIVE-DEC26 VERIFY: ${fails || count !== 12 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 12 ? 1 : 0;
