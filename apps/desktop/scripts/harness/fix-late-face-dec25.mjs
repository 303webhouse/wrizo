// A FACE THAT ARRIVES LATE (FIX; Fable, Dec 25, 9:51: "on a cold start in Flux the page break is measured before the face has arrived, and falls eleven letters off until the Page is opened again").
// The breaks are measured; then a much wider face arrives under the very name the Page is set in. She sees her lines wrap anew, so the breaks must be measured again: they move.
//   L1  premise: the Page has its breaks
//   L2  premise: the late face really is the face the breaks are laid in (ten thin letters draw much wider)
//   L3  the breaks are measured again: the first falls earlier, without the Page being opened again
//   L4  a face her Page does not wear arrives: nothing is walked again (the typeface list loads many at once)
// Revise, 1366 x 768, Machina and Flux. Run: node scripts/harness/fix-late-face-dec25.mjs   (the Actions harness, or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };
const TEXT = Array.from({ length: 16 }, (_, i) => Array.from({ length: 4 }, (_, j) => `Line ${i * 4 + j + 1} of the ledger tells of boat ${i * 7 + j * 3 + 11}, which came in under tide ${i * 5 + j + 2} with its hold full of salt and rope.`).join(' ')).join('\n\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' } };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'flux']) {
      const T = `[${theme}]`;
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
      await ev(`(() => { const W = window; W.wrizoTheme.set(${JSON.stringify(theme)});
        W.wrizoCreateJournalPage({ id: 'lf-a', text: ${JSON.stringify(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true, pageSettings: ${JSON.stringify(SETUP)} });
        localStorage.setItem('wrizo-mode-page-lf-a', 'drafting'); W.wrizoFlushNow(); return null; })()`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/lf-a'); null");
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
      await app.waitFor("!!window.wrizoPageBreaks && window.wrizoPageBreaks().breaks.length > 0", { label: 'the breaks', timeout: 20000 }).catch(() => {});
      await sleep(2000);
      // the breaks are the FILE's: they are laid in a hidden copy that wears the file's own face, not the screen's - so the late face is given that name
      const read = () => ev("(() => { const s = window.wrizoPageBreaks ? window.wrizoPageBreaks() : { breaks: [] }; const host = [...document.querySelectorAll('.wz-letter-measure, .wz-letter-measure *')].filter((e) => e.style.fontFamily).pop();   /* the innermost: the copy's own host */ const family = host ? getComputedStyle(host).fontFamily : null; let wide = null; if (family) { const p = document.createElement('span'); p.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:pre;font-size:100px'; p.style.fontFamily = family; p.textContent = 'iiiiiiiiii'; document.body.appendChild(p); wide = Math.round(p.getBoundingClientRect().width); p.remove(); } return { breaks: s.breaks, family, wide, copy: host ? Math.round(host.scrollHeight) : null }; })()");
      const before = await read();
      ok(`L1 ${T} the Page has its breaks`, before.breaks.length > 0, before);
      // a wide face, late, under the name the Page is set in (a face of the app's set wins over the machine's own of that name)
      const late = await ev(`(async () => { const name = ${JSON.stringify(before.family)}.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).find(Boolean);
        // one of the app's own monospace files, fetched as any face is: the browser then says a face has loaded, as on a cold start (a face read off the machine says nothing)
        let src = null; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const r of rules) { if (!src && r instanceof CSSFontFaceRule && /mono|courier/i.test(r.style.getPropertyValue('font-family'))) { const m = /url\\((["']?)([^"')]+)\\1\\)/.exec(r.style.getPropertyValue('src')); if (m && /-latin-400-normal/.test(m[2])) src = new URL(m[2], sh.href || location.href).href; } } }
        if (!src) return { name, error: 'no monospace face among the app files' };
        window.__src = src;
        window.__faces = 0; document.fonts.addEventListener('loadingdone', () => { window.__faces += 1; });
        const f = new FontFace(name, 'url("' + src + '?late")', { weight: '100 900' });   // (every weight: the copy may be laid at any)
        document.fonts.add(f); try { await f.load(); } catch (e) { return { name, src, error: String(e) }; } await new Promise((r) => setTimeout(r, 300)); return { name, status: f.status, said: window.__faces, src: src.split('/').pop() }; })()`);
      await sleep(3500);
      const after = await read();
      ok(`L2 ${T} the late face is the file's own face now: ten thin letters draw wider`, late.status === 'loaded' && after.wide > before.wide * 1.5 && after.copy > before.copy * 1.05, { late, before: before.wide, after: after.wide, copy: [before.copy, after.copy], family: before.family });
      // L4: a face under another name changes nothing and walks nothing
      const stamp = () => ev("(() => { const m = document.querySelector('.wz-letter-measure'); if (!m) return null; m.dataset.seen = m.dataset.seen || String(Math.random()); return m.dataset.seen; })()");
      const was = await stamp();
      await ev("(async () => { const g = new FontFace('Wz Not Her Face', 'url(\"' + window.__src + '?other\")'); document.fonts.add(g); try { await g.load(); } catch { /* asserted by the copy */ } return null; })()");
      await sleep(1500);
      const still = await stamp();
      ok(`L4 ${T} a face her Page does not wear arrives: the copy is not laid again`, !!was && was === still, { was, still });
      ok(`L3 ${T} the breaks are measured again: the first falls earlier, the Page not opened again`, after.breaks.length >= before.breaks.length && after.breaks[0] < before.breaks[0] - 20, { before: before.breaks, after: after.breaks });
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 8;
console.log(!fails && count === EXPECTED ? `\nFIX-LATE-FACE VERIFY: PASS (${count} checks)` : `\nFIX-LATE-FACE VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
