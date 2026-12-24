// TRUST: THE SOURCE CARD, TIDIED (Fable, Dec 23, 7:22 am): its labels don't break inside a word, "Published In" sits on one line, and when its boxes are filled its words are the title and nothing else
// (a pasted line, where nothing is guessed, stays as it is). Her downloaded files still carry every detail. Run (from apps/desktop): node scripts/harness/cite-card-tidy-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 3;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const BIB = '@article{cole2021, author={Cole, Ben and Vale, Mira}, title={Two clocks, one harbour}, journal={Harbour Studies}, publisher={Quay Press}, volume={14}, number={2}, pages={88--107}, year={2021}, doi={10.1000/hs.14}}';
const LIST = 'Marsh, Ada. A line of my own, kept as I typed it.';
const CARDS_OF = "(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return all.filter((e) => e.pageType === 'board').flatMap((b) => (b.boxes || []).filter((x) => !x.deletedAt && x.kind === 'text').map((x) => ({ board: b.id, id: x.id, text: x.text, filled: !!x.fields }))); })()";
// every label: is any of its words broken over two lines, and how many lines does it take
const LABELS = `[...document.querySelectorAll('.board-popup [data-card-field] dt')].map((dt) => { const t = [...dt.childNodes].find((n) => n.nodeType === 3); if (!t) return null; const r = document.createRange(), tops = new Set(); let broken = false; for (const m of t.data.matchAll(/\\S+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const q = [...r.getClientRects()]; if (new Set(q.map((x) => Math.round(x.top))).size > 1) broken = true; q.forEach((x) => tops.add(Math.round(x.top))); } return [t.data.trim(), broken, tops.size]; }).filter(Boolean)`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel, wait = 600) => { const at = await js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); if (at) { await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); } await sleep(wait); return !!at; };
    const open = async (id, waitFor) => { await js(`history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await app.waitFor(waitFor, { label: id, timeout: 25000 }).catch(() => {}); await sleep(1100); };
    const add = async (id, text) => { await open(id, "!!document.querySelector('.forward-only-editor')"); await press('[data-title-templates] [data-template-pick="import"]', 700); if (await js("!!document.querySelector('[data-refs-paste]')")) await app.setText(text, '[data-refs-paste]'); await sleep(200); await press('[data-refs-read]', 700); await press('[data-refs-add]', 2500); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
    await js(`(() => { for (const id of ['tc-bib', 'tc-list']) { window.wrizoCreateJournalPage({ id, text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoParts.setPartTemplate(id, 'bibliography'); window.wrizoParts.renamePart(id, 'References'); window.wrizoDocSettings.set(id, { styleGuide: 'apa' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } window.wrizoFlushNow(); return null; })()`);
    await add('tc-bib', BIB); await add('tc-list', LIST);
    const cards = await js(CARDS_OF), filled = cards.find((c) => c.filled), typed = cards.find((c) => !c.filled);
    ok('T1 a Source Card with filled boxes says its title and nothing else; a pasted line stays as it is', !!filled && filled.text === 'Two clocks, one harbour' && !!typed && typed.text === LIST, cards);
    const bad = [];
    for (const [w, h] of [[2560, 1250], [1366, 768]]) for (const theme of ['plateau', 'machina', 'flux', 'nomad']) {
      await app.emulateDpr(1, w, h);
      await js(`localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await open(filled ? filled.board : 'none', "!!document.querySelector('.board-canvas [data-box-id]')");
      const at = await js(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${filled ? filled.id : ''}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
      if (at) { await app.doubleClick(at.x, at.y); await sleep(1100); }
      const labels = await js(LABELS), pub = labels.find((l) => l[0] === 'Published In'), authors = labels.find((l) => l[0] === 'Authors (Last, First)');
      if (!(labels.length === 12 && labels.every((l) => !l[1]) && pub && pub[2] === 1 && authors && authors[2] <= 2)) bad.push({ theme, w, broken: labels.filter((l) => l[1]).map((l) => l[0]), pub, authors, n: labels.length });
    }
    ok('T2 no label breaks inside a word, "Published In" is one line and Authors at most two, four themes at 2560 and 1366', bad.length === 0, bad);
    await app.emulateDpr(1, 1366, 768);
    await js("localStorage.removeItem('wrizo-theme'); null");
    await js("history.replaceState(null, '', '/#/page/tc-bib'); null"); await app.reload(); await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')", { label: 'the rail', timeout: 25000 }).catch(() => {}); await sleep(1200);
    await js("(() => { window.__zips = []; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (o) => { if (o && o.type === 'application/zip') window.__zips.push(o); return make(o); }; const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) return undefined; return click.call(this); }; const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u).includes('/api/account/export') ? Promise.resolve(new Response(JSON.stringify({ tables: {} }), { status: 200, headers: { 'Content-Type': 'application/json' } })) : real(u, o)); return null; })()");
    await press('[data-reorg-rail] [data-category="settings"]', 900); await press('button[data-download-everything]', 2500);
    const md = await js("(async () => { const blob = (window.__zips || []).slice(-1)[0]; if (!blob) return null; const b = new Uint8Array(await blob.arrayBuffer()); const v = new DataView(b.buffer); const dec = new TextDecoder(); for (let i = 0; i + 30 <= b.length && v.getUint32(i, true) === 0x04034b50;) { const size = v.getUint32(i + 18, true), n = v.getUint16(i + 26, true), x = v.getUint16(i + 28, true); const name = dec.decode(b.subarray(i + 30, i + 30 + n)); const start = i + 30 + n + x; if (name === 'Everything.md') return dec.decode(b.subarray(start, start + size)); i = start + size; } return null; })()");
    ok('T3 Download Everything still carries every detail of the source', typeof md === 'string' && ['Cole, Ben; Vale, Mira', '2021', 'Harbour Studies', 'Quay Press', '14.2', 'https://doi.org/10.1000/hs.14'].every((x) => md.includes(x)), md && md.slice(Math.max(0, md.indexOf('Two clocks') - 40), md.indexOf('Two clocks') + 220));
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-CARD-TIDY-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nCITE-CARD-TIDY-DEC23 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
