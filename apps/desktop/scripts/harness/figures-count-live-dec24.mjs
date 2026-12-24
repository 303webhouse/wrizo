// FIGURES-COUNT-LIVE-DEC24. One word count, read off the screen (Fable, Dec 24): the same Page with a table and a chart gives the same number at the page's foot and in the Export window - her words, with the cells and captions, and
// none of the marks.
//   F1  the page says it   F2  the Export window says the same
// Run: node scripts/harness/figures-count-live-dec24.mjs   (from apps/desktop, built)
process.env.WS_REORG = '1'; process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}  ${J(detail)}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const press = async (sel, wait = 900) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document', 45000); };
    // every "N words" drawn inside `root` (a goal's "N / 250 words" gives N)
    const said = (root) => ev(`(() => { const top = document.querySelector(${J(root)}); if (!top) return null; const out = []; const walk = document.createTreeWalker(top, NodeFilter.SHOW_ELEMENT); for (let e = top; e; e = walk.nextNode()) { if (!e.getBoundingClientRect().width || getComputedStyle(e).visibility === 'hidden') continue; const own = [...e.childNodes].some((n) => n.nodeType === 3 && /words?\\b/i.test(n.textContent)); if (!own) continue; const m = /(\\d[\\d,]*)\\s*(?:\\/\\s*\\d[\\d,]*\\s*)?words?\\b/i.exec(e.textContent); if (m) out.push({ n: Number(m[1].replace(/,/g, '')), in: String(e.className).slice(0, 40), text: e.textContent.trim().slice(0, 60) }); } return out; })()`);

    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(400);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await fresh();
    // 5 + (2 + 6) + (2 + 4) + 2 = 21 words of hers
    const PAGE = ['Opening words about the harbour.', '```figure:table Cargo landed\n| Port | Tons |\n| --- | --- |\n| Hull | 12 |\n| Leith | 140 |\n```', '```figure:chart bars Boats counted\nMay | 12\nJune | 40\n```', 'Closing words.'].join('\n\n');
    const pid = `fc-${Date.now().toString(36)}`;
    await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Salt Road'); W.wrizoCreateJournalPage({ id: ${J(pid)}, text: ${J(PAGE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
      localStorage.setItem('wrizo-mode-page-' + ${J(pid)}, 'drafting'); W.wrizoFlushNow(); return null; })()`);
    await ev(`location.hash = '#/page/${pid}'; null`);
    await until("!!document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1500);
    await app.mouseMove(600, 300); await sleep(600);
    // Machina's foot is its Run: "21 / 250", the number alone
    const run = await ev("(() => { const e = document.querySelector('.machina-run-count'); const m = e && /^(\\d+)\\s*\\/\\s*\\d+$/.exec(e.textContent.trim()); return m ? [{ n: Number(m[1]), in: 'machina-run-count', text: e.textContent.trim() }] : []; })()");
    const onPage = [...(await said('body') || []), ...run];
    ok('F1 the page says 21 words: her cells and captions, none of the marks', !!onPage && onPage.length > 0 && onPage.every((w) => w.n === 21), onPage);

    await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 1500);
    await press('[data-pub-window]', 1500);
    await until("!!document.querySelector('[data-export-window]')", 'the Export window');
    await sleep(900);
    const inExport = await said('[data-export-window]');
    ok('F2 the Export window says the same 21', !!inExport && inExport.length > 0 && inExport.every((w) => w.n === 21), inExport);
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); checks.push(false); }
const failed = checks.filter((c) => !c).length;
console.log(failed || !checks.length ? `\nFIGURES-COUNT-LIVE: FAIL - ${failed}/${checks.length}` : `\nFIGURES-COUNT-LIVE: PASS (${checks.length} checks)`);
process.exit(failed || !checks.length ? 1 : 0);
