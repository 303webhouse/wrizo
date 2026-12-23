// CITE, STEP 2, IN THE APP (TRUST; Fable, Dec 22, 8:34 pm): Import keeps a source's parts on its Card, in the Source kind's boxes; a pasted plain list becomes Source Cards with empty boxes (nothing is
// guessed); the Section's words and the Card's words are what they were. Run (from apps/desktop): node scripts/harness/cite-source-card-dec23.mjs   (a box turn, or GitHub Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + q(detail).slice(0, 500))); };
const BIB = '@book{vale2020, author={Vale, Mira}, title={Dock rules}, publisher={Quay Press}, year={2020}}\n@article{cole2019, author={Ben Cole}, title={Tides}, journal={Harbour Studies}, volume={12}, number={3}, pages={41--58}, year={2019}}';
const LIST = 'Vale, Mira. Dock rules, my own words.\nCole, Ben (2019) tides';
const ENTRY = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === ${q(id)}); if (!e) return null;
  const b = ((e.pageLinks || []).filter((l) => !l.deletedAt).map((l) => all.find((x) => x.id === l.bEntryId)).filter(Boolean)).find((x) => x.pageType === 'board'); const boxes = (b && b.boxes) || [];
  const def = boxes.map((x) => x.cardKindDef).find((d) => d && d.id === 'source');
  return { text: e.text, board: b ? b.id : null, def: def ? { name: def.name, fields: def.fields.map((f) => f.name) } : null, cards: boxes.filter((x) => !x.deletedAt && x.kind === 'text').map((x) => ({ id: x.id, text: x.text, kind: x.cardKind || null, fields: x.fields || null })) }; })()`;
const unreachable = [];
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const click = async (sel, wait = 500) => {
      const at = await js(`(() => { const el = document.querySelector(${q(sel)}); if (!el) return null; if (el.closest('.wz-refs')) el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === el || el.contains(hit)) ? { x, y } : null; })()`);
      if (!at) { unreachable.push(sel); await sleep(wait); return false; }
      await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
    };
    const open = async (id, waitFor) => { await js(`history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await app.waitFor(waitFor, { label: id, timeout: 25000 }).catch(() => {}); await sleep(1200); };
    const addList = async (id, text) => { await open(id, "!!document.querySelector('.forward-only-editor')"); await click('[data-title-templates] [data-template-pick="import"]', 700); if (await js("!!document.querySelector('[data-refs-paste]')")) await app.setText(text, '[data-refs-paste]'); await sleep(200); await click('[data-refs-read]', 700); await click('[data-refs-add]', 3000); return js(ENTRY(id)); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!window.wrizoDocSettings && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js("window.wrizoTheme.set('machina'); null");
    await js(`(() => { for (const id of ['sc-bib', 'sc-list']) { window.wrizoCreateJournalPage({ id, text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoParts.setPartTemplate(id, 'bibliography'); window.wrizoParts.renamePart(id, 'References'); window.wrizoDocSettings.set(id, { styleGuide: 'apa' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } window.wrizoFlushNow(); return null; })()`);
    const e = await addList('sc-bib', BIB);
    const book = e && e.cards.find((c) => c.text.startsWith('Dock rules')), art = e && e.cards.find((c) => c.text.startsWith('Tides'));
    ok('S1 an imported file makes Source Cards, each detail in its box, and the Board knows the kind and its twelve boxes', !!e && e.cards.length === 2 && !!book && book.kind === 'source' && q(book.fields) === q({ 'src-type': 'Book', 'src-authors': 'Vale, Mira', 'src-year': '2020', 'src-title': 'Dock rules', 'src-publisher': 'Quay Press' }) && !!art && art.fields['src-volume'] === '12(3)' && art.fields['src-pages'] === '41–58' && !!e.def && e.def.name === 'Source' && e.def.fields.length === 12, e);
    // PARKED (Fable, Dec 23, 7:22 am: a filled Source Card's words are its title and nothing else). The old line, verbatim:
    // ok('S2 the Section and the Card read as they did before', !!e && e.text === 'Cole, B. (2019). Tides. *Harbour Studies*, *12*(3), 41–58.\nVale, M. (2020). *Dock rules*. Quay Press.' && !!book && book.text.split('\n')[1] === 'Vale, Mira' , e && [e.text, book && book.text]);
    ok('S2 the Section reads as before; a filled Source Card says its title and nothing else', !!e && e.text === 'Cole, B. (2019). Tides. *Harbour Studies*, *12*(3), 41–58.\nVale, M. (2020). *Dock rules*. Quay Press.' && !!book && book.text === 'Dock rules' , e && [e.text, book && book.text]);
    const l = await addList('sc-list', LIST);
    ok('S3 a pasted plain list becomes Source Cards with empty boxes: her lines as typed, nothing guessed', !!l && l.cards.length === 2 && l.cards.every((c) => c.kind === 'source' && c.fields === null) && q(l.cards.map((c) => c.text).sort()) === q(LIST.split('\n').sort()), l);
    await open(e && e.board, "!!document.querySelector('[data-box-id]')");
    const at = await js(`(() => { const el = document.querySelector('.board-canvas [data-box-id="${book ? book.id : ''}"]'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (at) { await app.doubleClick(at.x, at.y); await sleep(1200); }
    const face = await js("(() => [...document.querySelectorAll('.board-popup [data-card-field]')].map((r) => [(r.querySelector('dt') || {}).textContent || '', (r.querySelector('dd input, dd textarea') || {}).value || '']))()");
    ok('S4 opened, the Card shows its twelve named boxes with what the file gave', face.length === 12 && face.some(([n, v]) => n === 'Title' && v === 'Dock rules') && face.some(([n, v]) => n === 'Publisher' && v === 'Quay Press') && face.every(([n]) => n.trim().length > 0), face);
    await open('sc-bib', "!!document.querySelector('.forward-only-editor')");
    const again = await js(ENTRY('sc-bib'));
    ok('S5 a reload keeps the boxes', !!again && !!book && !!book.fields && q((again.cards.find((c) => c.id === book.id) || {}).fields) === q(book.fields), again && again.cards);
    ok('S6 every control pressed was seen and reached by a real pointer', unreachable.length === 0, unreachable);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-SOURCE-CARD-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nCITE-SOURCE-CARD-DEC23 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
