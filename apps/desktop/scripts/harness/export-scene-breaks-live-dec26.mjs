// SCENE BREAKS IN THE WINDOW (EXPORT, L123; Fable, Dec 26: "A row that stands only where her document has one... Scene Breaks... under one line, 'More', shut, which says what is picked in
// it when something is"). The rules of the files, without a browser: export-scene-breaks-unit-dec26.mjs.
//   S1  premise: the PDF way: More shut under the rows, saying nothing; no Scene Breaks row; her marks pictured centred
//   S2  More opens: Scene Breaks with As Written (picked), * * *, #, Space, in the window's own face
//   S3  # picked: every mark in the picture reads # at the centre, More says #, and the file's line stands
//   S4  Space picked: no mark in the picture mid-page, More says Space; * * * picked, the Word file writes it centred
//   S5  the Web Page: its sheet and its file carry the pick, centred and never set in; Indented, the first after a break stands flush on the sheet
//   S6  the E-Book: the file carries the room
//   S7  closed, to the Desk and back, no reload: More shut, saying Space, Space picked; "As My Pages Have It" gives As Written
//   S8  a document with no break: no More line
//   S9  This Project: the same line and row, and a pick goes into its file
// Run: node scripts/harness/export-scene-breaks-live-dec26.mjs (from apps/desktop, after pnpm build:web; or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const P = (i) => `Day ${i}. The ferry was late again, and nobody on the quay would say why the tide had turned so early that week.`;
const TEXT = [P(1), P(2), '* * *', P(3), P(4), '#', P(5), P(6), '~', ...Array.from({ length: 30 }, (_, k) => P(7 + k))].join('\n\n');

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
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Nights', 'essay', d.id, 'academic'), q = W.wrizoCreateBinder('Mornings', 'essay', d.id, 'academic');
      W.wrizoCreateJournalPage({ id: 'sb', text: ${J(TEXT)}, createdAt: '2026-12-26T00:00:00.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript' });
      W.wrizoCreateJournalPage({ id: 'nb', text: 'The harbor keeps its own hours.', createdAt: '2026-12-26T00:00:01.000Z', origin: 'project', source: 'page', projectId: q.id, pageType: 'manuscript' });
      return W.wrizoFlushNow(); })()`);
    await ev("window.wrizoTheme.set('machina'); window.machina2Clock?.('23:00'); null");
    await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
    const there = (id) => until(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the page', 60000);
    const visit = async (id) => { await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`); await there(id); await sleep(1500); };
    await visit('sb');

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
    const row = () => ev(`(() => { const w = document.querySelector('${W}'), door = w?.querySelector('[data-format-more]'), r = w?.querySelector('[data-format-row="breaks"]');
      return { door: door ? { open: door.getAttribute('aria-expanded'), said: door.querySelector('[data-format-more-said]')?.textContent ?? '', word: door.querySelector('span')?.textContent ?? '' } : null,
        chips: r ? [...r.querySelectorAll('[role="radio"]')].map((b) => [b.textContent, b.getAttribute('aria-checked')]) : null, label: r?.querySelector('.wz-page-setup-label')?.textContent ?? '',
        foot: !!w?.querySelector('[data-format-back]') }; })()`);
    // her marks as the picture sets them: what each reads and how far its middle is from the sheet's
    const pictured = () => ev(`(() => { const svg = document.querySelector('${W} [data-export-sheet="pdf"]'); if (!svg) return null; const s = svg.tagName === 'svg' ? svg : svg.querySelector('svg'); if (!s) return null; const half = Number(s.getAttribute('viewBox').split(' ')[2]) / 2;
      return [...s.querySelectorAll('text')].filter((t) => ['* * *', '#', '~'].includes(t.textContent.trim())).map((t) => [t.textContent.trim(), +(Number(t.getAttribute('x')) + t.getComputedTextLength() / 2 - half).toFixed(1)]); })()`);
    const pickBreak = async (as) => { await press(`${W} [data-format-row="breaks"] [data-format-pick="${as}"]`, 1200); };
    const made = async (type, probe) => {
      await ev(`(() => { window.__blobs = []; if (window.__spied) return null; window.__spied = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = real(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; return null; })()`);
      await press(`${W} [data-export-go]`, 400);
      if (!(await until(`window.__blobs.some((b) => b.size > 1000 && b.type.includes(${J(type)}))`, 'the file', 30000))) return null;
      // (the zip's parts are written uncompressed: they read as they stand)
      return ev(`(async () => { const a = new Uint8Array(await window.__blobs.filter((x) => x.size > 1000).pop().arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return (${probe})(s); })()`);
    };

    const opened = await open(); await sleep(1500);
    const a = await row(), a2 = await pictured();
    ok('S1 premise: the PDF way: More shut, saying nothing, no row; her marks pictured at the centre', opened && !!a.door && a.door.open === 'false' && a.door.word === 'More' && a.door.said === '' && a.chips === null && !!a2 && a2.length === 3 && a2.map((m) => m[0]).join('|') === '* * *|#|~' && a2.every((m) => Math.abs(m[1]) < 1.5), { a, a2 });

    await moreOpen();
    const b = await row();
    const faced = await ev(`(() => { const f = (el) => el ? getComputedStyle(el).fontFamily : ''; return [f(document.querySelector('${W} [data-format-more]')), f(document.querySelector('${W} [data-format-row="breaks"] [role="radio"]')), f(document.querySelector('${W} [data-format-paper]'))]; })()`);
    ok('S2 More opens: Scene Breaks with As Written picked, * * *, #, Space, in the window\'s face', b.door?.open === 'true' && b.label === 'Scene Breaks' && J(b.chips) === J([['As Written', 'true'], ['* * *', 'false'], ['#', 'false'], ['Space', 'false']]) && faced[0] === faced[2] && faced[1] !== '', { b, faced });

    await pickBreak('hash');
    const c = await row(), c2 = await pictured();
    await frame('scene-pdf-2560');
    ok('S3 # picked: every mark in the picture reads # at the centre, More says #, and the file\'s line stands', c.door?.said === '#' && !!c2 && c2.length === 3 && c2.every((m) => m[0] === '#' && Math.abs(m[1]) < 1.5) && c.foot, { c, c2 });

    await pickBreak('space');
    const d = await row(), d2 = await pictured();
    await frame('scene-space-2560');
    await open('docx'); await sleep(900);
    await moreOpen(); await pickBreak('stars');
    const wordFile = await made('wordprocessingml', "(s) => (s.match(/<w:p>(?:(?!<\\/w:p>)[^])*<\\/w:p>/g) ?? []).filter((p) => p.includes('>* * *<')).map((p) => p.includes('<w:jc w:val=\"center\"/>'))");
    ok('S4 Space: no mark in the picture, More says Space; * * *: the Word file writes each centred', d.door?.said === 'Space' && !!d2 && d2.length === 0 && J(wordFile) === J([true, true, true]), { d, d2, wordFile });

    await open('html'); await sleep(900);
    await moreOpen(); await pickBreak('hash');
    await press(`${W} [data-format-row="paras"] [data-format-pick="indent"]`, 1200);
    const sheet = await ev(`(() => { const s = document.querySelector('${W} [data-export-sheet="html"]'); if (!s) return null; const ps = [...s.querySelectorAll('p')];
      return ps.map((p, i) => ({ b: p.classList.contains('wz-break'), text: p.textContent.slice(0, 8), align: getComputedStyle(p).textAlign, in: parseFloat(getComputedStyle(p).textIndent) })).slice(0, 9); })()`);
    await frame('scene-web-2560');
    const webFile = await made('html', "(s) => s.match(/<(?:p|hr) class=\"wz-break\"[^>]*>(?:[^<]*<\\/p>)?/g)");
    const breaksOnSheet = (sheet ?? []).filter((p) => p.b), after = (sheet ?? []).filter((p, i) => i && sheet[i - 1].b), inner = (sheet ?? []).filter((p, i) => i && !p.b && !sheet[i - 1].b);
    ok('S5 the Web Page: its sheet and file carry #, centred and unindented; Indented, the first after a break flush', breaksOnSheet.length >= 2 && breaksOnSheet.every((p) => p.text === '#' && p.align === 'center' && p.in === 0) && after.length >= 2 && after.every((p) => p.in === 0) && inner.length > 0 && inner.every((p) => p.in > 0)
      && J(webFile) === J(Array(3).fill('<p class="wz-break" style="text-align:center;text-indent:0">#</p>')), { sheet, webFile });

    await open('epub'); await sleep(900);
    await moreOpen(); await pickBreak('space');
    const book = await made('epub+zip', "(s) => s.match(/<hr class=\"wz-break\"/g)?.length ?? 0");
    ok('S6 the E-Book: the file carries the room', book === 3, { book });

    await close();
    await ev("location.hash = '#/'; null"); await sleep(2000);
    await visit('sb');
    await open(); await sleep(1500);
    const e = await row();
    await moreOpen();
    const e2 = await row();
    await press(`${W} [data-format-back]`, 1800);
    await moreOpen();
    const e3 = await row();
    // SUPERSEDED (EXPORT, Dec 26; Nick, 2:41 am: "keep the pages export settings saved"; kept with the document from L123), the old line verbatim:
    //   ok('S7 closed, to the Desk and back, no reload: More shut and saying nothing, As Written picked', e.door?.open === 'false' && e.door?.said === '' && e2.chips?.[0]?.[1] === 'true' && !e.foot, { e, e2 });
    ok('S7 closed, to the Desk and back, no reload: More shut, saying Space, Space picked; "As My Pages Have It" gives As Written',
      e.door?.open === 'false' && e.door?.said === 'Space' && J(e2.chips?.map((c) => c[1])) === J(['false', 'false', 'false', 'true']) && e.foot && e3.door?.said === '' && J(e3.chips?.map((c) => c[1])) === J(['true', 'false', 'false', 'false']) && !e3.foot, { e, e2, e3 });

    await close();
    await visit('nb');
    await open(); await sleep(1200);
    const f = await row();
    // SUPERSEDED (EXPORT, Dec 27: the Title row stands under More for every document, Fable's 4:05), the old line verbatim:
    //   ok('S8 a document with no break: no More line', f.door === null && f.chips === null && (await ev(`!!document.querySelector('${W} [data-format-paper]')`)), f);
    await moreOpen();
    const f2 = await row();
    ok('S8 a document with no break: its More line holds no Scene Breaks', !!f.door && f.chips === null && f2.chips === null && (await ev(`!!document.querySelector('${W} [data-format-paper]')`)), { f, f2 });

    await close();
    await visit('sb');
    await open(); await sleep(900);
    await press(`${W} [data-export-scope-pick="project"]`, 1500);
    await until(`!!document.querySelector('${W} [data-export-way="pdf"]')`, 'its ways', 15000);
    await press(`${W} [data-export-way="docx"] .wz-export-pick`, 900);
    await until(`!!document.querySelector('${W} [data-format-more]')`, 'its More line', 15000);
    await moreOpen(); await pickBreak('hash');
    const g = await row();
    await frame('scene-project-2560');
    const projectFile = await made('wordprocessingml', "(s) => (s.match(/>#</g) ?? []).length");
    ok('S9 This Project: the same line and row, and # goes into its file', g.door?.said === '#' && g.chips?.length === 4 && projectFile === 3, { g, projectFile });

    // ---- the four looks, at both sizes: More open with # picked, over the PDF way
    await close();
    for (const room of ['machina', 'arbor', 'flux', 'nomad']) {
      await ev(`window.wrizoTheme.set(${J(room === 'arbor' ? 'plateau' : room)}); window.machina2Clock?.('23:00'); null`); await sleep(1500);   // (Arbor's theme is 'plateau': 'arbor' set nothing)
      await open(); await sleep(900);
      await moreOpen(); await pickBreak('hash');
      await frame(`scene-look-${room}-2560`);
      await app.emulateDpr(1, 1366, 768); await sleep(1200);
      await ev(`document.querySelector('${W} [data-format-row="breaks"]')?.scrollIntoView({ block: 'nearest' }); null`); await sleep(400);
      await frame(`scene-look-${room}-1366`);
      await app.emulateDpr(1, 2560, 1250); await sleep(700);
      await close();
    }
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-SCENE-BREAKS-LIVE-DEC26 VERIFY: ${fails || count !== 9 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 9 ? 1 : 0;
