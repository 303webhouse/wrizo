// PORTRAITS ON HER PAGE, AND A CARD IN THE TRASH (TRUST; Fable, Dec 24; picture 04): the press, a picture beside a name and an empty place beside one without; a kept Silhouette shows nothing; a trashed
// Card's let-in line stays and What Shows says so. Run (from apps/desktop): node scripts/harness/characters-portraits-dec24-live.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 5;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const card = (id, i, cardKind, text, extra = {}) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, ...(cardKind ? { cardKind } : {}), text, ...extra });
const ENTRIES = `[...document.querySelectorAll('[data-built-list] [data-cast-entry]')].map((e) => { const img = e.querySelector('[data-cast-picture] img'), pic = e.querySelector('[data-cast-picture]'), words = e.querySelector('[data-cast-words]'); return { card: e.dataset.castEntry, img: !!img && img.naturalWidth > 0, place: !!pic, left: !!pic && !!words && pic.getBoundingClientRect().right <= words.getBoundingClientRect().left + 1, text: words ? words.textContent.trim() : '' }; })`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel) => { await js(`document.querySelector(${J(sel)})?.click(); null`); await sleep(1100); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme && !!window.wrizoFiles", { label: 'the seams', timeout: 30000 });
    // no file server answers here: her picture stays on the device, as it does when she has no connection
    await js("const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u && u.url ? u.url : u).includes('/api/file') ? Promise.reject(new TypeError('offline')) : real(u, o)); null");
    const added = await js("(async () => { const k = document.createElement('canvas'); k.width = 300; k.height = 400; const g = k.getContext('2d'); g.fillStyle = '#C5CBD3'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#3A424B'; g.beginPath(); g.arc(150, 130, 70, 0, 7); g.fill(); g.fillRect(80, 220, 140, 180); const blob = await new Promise((r) => k.toBlob(r, 'image/png')); return window.wrizoFiles.addFile(new File([blob], 'maren.png', { type: 'image/png' })); })()");
    const ref = added && added.ok ? added.ref : 'file:none';
    const cards = [card('maren', 0, 'person', 'Maren\nHarbourmaster of Varn.', { fields: { portrait: { e: 'ppl', b: 'pic' } } }), card('jory', 1, 'person', 'Jory'), card('tam', 2, 'person', 'Tam', { fields: { portrait: { e: '', v: 1 } } }), card('pic', 3, undefined, 'A photograph', { file: ref })];
    await js(`(() => { const W = window; const d = W.wrizoCreateDrawer('Salt Road'); const p = W.wrizoCreateBinder('Draft One', 'book', d.id ?? d);
      const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id ?? p, ...row });
      mk({ id: 'cast', text: '', orderIndex: 0, pageType: 'manuscript' }, 0); mk({ id: 'ch-1', text: 'Maren waited for Jory and Tam.', orderIndex: 1, pageType: 'manuscript' }, 1);
      mk({ id: 'ppl', pageType: 'board', text: 'People', boxes: ${J(cards)} }, 2);
      W.wrizoPatchEntry('cast', { orderIndex: 0, pageSettings: { name: 'Characters', builds: { kind: 'characters', board: { id: 'ppl', at: '2026-04-01T00:00:00.000Z' } } } });
      W.wrizoPatchEntry('ch-1', { orderIndex: 1 }); W.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-cast', 'drafting'); location.hash = '#/page/cast'; null");
    await sleep(400);
    await app.waitFor("!!document.querySelector('[data-built-list]')", { label: 'the Characters page', timeout: 25000 }).catch(() => {}); await sleep(1300);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await press('.wz-sliver-grip'); }
    await press('#wz-sliver-tab-parts');
    await press('.wz-sliver [data-shows-press="portrait"]'); await sleep(800);
    const got = await js(ENTRIES);
    ok('W1 Portraits: her own picture beside her name, an empty place beside one without, nothing of a kept Silhouette', J(got.map((e) => [e.card, e.img, e.place])) === J([['maren', true, true], ['jory', false, true], ['tam', false, true]]), got);
    ok('W2 the picture stands left of the words', got.length === 3 && got[0].left && got[1].left, got);
    await press('.wz-sliver [data-shows-press="line"]');
    await js(`window.wrizoPatchEntry('ppl', { boxes: ${J(cards.map((c) => (c.id === 'maren' ? { ...c, deletedAt: '2026-12-24T03:00:00.000Z' } : c)))} }); window.wrizoFlushNow(); null`); await sleep(1500);
    // with nobody left who has a picture the page is words again, so the line is read from the page, not from a picture's row
    const after = await js("(() => { const b = document.querySelector('[data-built-list]'); return b ? [[...b.querySelectorAll('.wz-row')].map((r) => r.textContent.trim()), b.querySelectorAll('img').length] : null; })()");
    ok('W3 her Card in the Trash: the line stays on the page, with no picture', !!after && after[0].includes('Harbourmaster of Varn.') && after[0][0] === 'Maren' && after[1] === 0, after);
    const said = await js("(document.querySelector('.wz-sliver [data-shows-card=\"maren\"] [data-shows-trashed]') || {}).textContent || null");
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('W4 and What Shows says so', said === 'This Card is in the Trash', said);
    ok('W4 and What Shows says so', said === 'This Note is in the Trash', said);
    const kept = await js("(window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'cast'))");
    ok('W5 nothing was written into the Section', !!kept && kept.text === '', kept && kept.text);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCHARACTERS-PORTRAITS-LIVE VERIFY: PASS (${checks.length} checks)` : `\nCHARACTERS-PORTRAITS-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
