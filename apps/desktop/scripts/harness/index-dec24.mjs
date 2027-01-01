// BUILD INDEX ON HER PAGE (SCRIPT; Fable, Dec 24: links-web-index-brief-dec24.md, section D). Machina at 2560.
//   N1  Special Sections lists Index last; it makes a Section named Index, last, with the two offers and no editor
//   N2  Names From My Cards: the Cards whose names stand in her words, A to Z, each with its count; a Card that is never said is not listed
//   N3  Add a Word: every whole word of it, in any capitals, and no word that only starts with it
//   N4  one entry opened: each mention with its Section, its line and the page of the PDF its sentence stands on
//   N5  a dropped mention stays dropped, is kept with the Project, and is still dropped after a reload; Undo brings it back
//   N6  Open goes to the mention with its word selected
//   N7  Rename, Put Under, See Also, Join and Take Out; the Section reads with a letter over each run, what is under indented, "See also"
//   N8  what is kept holds no sentence of hers, no count and no page
//   N9  Edit It Yourself on the empty Section gives her a Page to write on; left with nothing written, it is the Index again
//   N10 (Fable's four) a row's five acts are bare icons, each with its tip; a press that changes nothing writes nothing
//   N11 in Publish the Index stands in two columns, with the pages
//   N12 the PDF carries the Index with its pages; the Markdown file carries the entries with none
//   N13 a write elsewhere leaves the pages as they are until nothing has been written for two seconds
//   N14 Edit It Yourself with entries hands her the Index as her own words
//   N0  every page and control was reached
//   MEASURE: what working the Index out costs at about 50,000 words
// Run: node scripts/harness/index-dec24.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const card = (id, i, kind, text) => ({ id, kind: 'text', x: 40, y: 40 + i * 120, w: 240, h: 100, z: i + 1, cardKind: kind, text });
const CARDS = [card('maren', 0, 'person', 'Maren\nHarbourmaster of Varn.'), card('gdansk', 1, 'place', 'Gdańsk\nThe port.'), card('nobody', 2, 'person', 'Ottoline\nNever said.')];
const FILL = Array.from({ length: 44 }, (_, i) => `The tide came up the quay a little further, and the carts waited in a line for the gate to open again (${i + 1}).`).join('\n\n');
const CH1 = `Maren salted the cod on the quay. The brine was strong enough to float an egg.\n\n${FILL}\n\nThe cooper said that brine is only salt and water.`;
const CH2 = 'At Gdańsk the herring went into brine before noon.\n\nMaren counted them, and MAREN was painted on every lid. The brinery was shut.';
// each mention of "brine", by the words only its own sentence holds
const BRINE = ['float an egg', 'only salt and water', 'herring went into'];

/** A PDF's words page by page, read by its own character maps. */
function pdfPages(buf) {
  const s = buf.toString('latin1');
  const objs = {};
  for (const m of s.matchAll(/(?:^|\n)(\d+) 0 obj\b([\s\S]*?)\bendobj/g)) objs[m[1]] = m[2];
  const maps = {};
  for (const m of s.matchAll(/\/(F\d+) (\d+) 0 R/g)) {
    const to = /\/ToUnicode (\d+) 0 R/.exec(objs[m[2]] || '');
    if (!to) continue;
    const map = {}, text = (hex) => String.fromCharCode(...(hex.match(/.{4}/g) || []).map((h) => parseInt(h, 16)));
    const cmap = objs[to[1]] || '';
    for (const block of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const c of block[1].matchAll(/<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]+)>/g)) map[c[1].toUpperCase()] = text(c[2]);
    for (const block of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const c of block[1].matchAll(/<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>\s*<([0-9A-Fa-f]{4})>/g)) {
        for (let g = parseInt(c[1], 16), u = parseInt(c[3], 16); g <= parseInt(c[2], 16); g += 1, u += 1) map[g.toString(16).toUpperCase().padStart(4, '0')] = String.fromCharCode(u);
      }
    }
    maps[m[1]] = map;
  }
  const kids = /\/Type \/Pages[^>]*?\/Kids \[([^\]]*)\]/.exec(s) || /\/Kids \[([^\]]*)\]/.exec(s);
  return [...(kids?.[1] ?? '').matchAll(/(\d+) 0 R/g)].map((k) => {
    const body = objs[/\/Contents (\d+) 0 R/.exec(objs[k[1]] || '')?.[1]] || '';
    return [...body.matchAll(/BT \/(F\d+) [\d.]+ Tf [\d.-]+ [\d.-]+ Td <([0-9A-Fa-f]*)> Tj ET/g)].map((m) => (m[2].match(/.{4}/g) || []).map((g) => maps[m[1]]?.[g.toUpperCase()] ?? '�').join('')).join(' ').replace(/\s+/g, ' ');
  });
}

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 700) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); if (!hit) unreached.push(sel); return hit; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  const goto = async (id) => {
    await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
    if (!(await until(`location.hash.includes(${J('/page/' + id)}) && !!document.querySelector('.wz-sliver') && !document.querySelector('.wz-splash')`, 'the page', 60000))) unreached.push(`page ${id}`);
    await sleep(1200);
  };
  /** The setter's own words for a select: its value set as her choice would set it. */
  const choose = async (sel, label) => { const hit = await ev(`(() => { const s = document.querySelector(${J(sel)}); if (!s) return false; const o = [...s.options].find((x) => x.textContent === ${J(label)}); if (!o) return false; const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, o.value); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`); await sleep(500); if (!hit) unreached.push(`${sel} ${label}`); };
  const typeIn = async (sel, words) => { const hit = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ${J(words)}); e.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`); await sleep(300); if (!hit) unreached.push(sel); };
  const rows = () => ev("[...document.querySelectorAll('[data-index-window] [data-index-entry]')].map((li) => [li.querySelector('.wz-index-term')?.textContent ?? '', li.querySelector('[data-index-n]')?.textContent ?? '', li.getAttribute('data-depth')])");
  const rowOf = (term) => ev(`(() => { const li = [...document.querySelectorAll('[data-index-window] [data-index-entry]')].find((x) => x.querySelector('.wz-index-term')?.textContent === ${J(term)}); return li ? li.getAttribute('data-index-entry') : null; })()`);
  const actOn = async (term, act) => { const id = await rowOf(term); await click(`[data-index-window] [data-index-entry="${id}"] [data-index-act="${act}"]`, 500); return id; };
  const mentions = () => ev("[...document.querySelectorAll('[data-index-window] [data-index-mention]')].map((li) => ({ page: li.querySelector('[data-index-page]').textContent, section: li.querySelector('[data-index-section]').textContent, line: li.querySelector('p').textContent, dropped: li.hasAttribute('data-dropped') }))");
  const kept = () => ev("(() => { const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Bread and Brine'); return p?.docSettings?.index ?? null; })()");

  // the files she is handed are caught, not saved (again after every reload)
  const catchFiles = () => ev(`window.__dl = []; window.__blobs = []; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.download); };
    if (!window.__keep) { window.__keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = window.__keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; } null`);

  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await fresh();
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Bread and Brine'); const pid = p.id ?? p;
    const mk = (row, i) => W.wrizoCreateJournalPage({ createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, ...row });
    mk({ id: 'ch-1', text: ${J(CH1)}, orderIndex: 0, pageType: 'manuscript' }, 0);
    mk({ id: 'ch-2', text: ${J(CH2)}, orderIndex: 1, pageType: 'manuscript' }, 1);
    mk({ id: 'ppl', pageType: 'board', text: 'World', boxes: ${J(CARDS)} }, 2);
    W.wrizoPatchEntry('ch-1', { orderIndex: 0, pageSettings: { name: 'The Quay' } }); W.wrizoPatchEntry('ch-2', { orderIndex: 1, pageSettings: { name: 'The Lids' } }); W.wrizoFlushNow(); return true; })()`);
  await ev("window.wrizoTheme.set('machina'); null");
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");

  // N1
  await goto('ch-1');
  if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press('.wz-sliver-grip');
  await click('#wz-sliver-tab-parts', 600);
  // SUPERSEDED (PRESETS-B, Dec 25: the + and its mark stand in the menu's head, outside [data-reorg-parts] (Fable, Dec 25, 3:47 am)). As it stood:
  //> await click('.wz-sliver [data-reorg-parts] [data-doc-menu-item="special"]', 500);
  await click('.wz-sliver [data-doc-menu-item="special"]', 500);
  const list = await ev("[...document.querySelectorAll('[data-doc-menu] [data-special-pick]')].map((b) => b.textContent.trim())");
  await click('[data-doc-menu] [data-special-pick="index"]', 1500);
  // like every Special Part, picking it leaves her on her Page: the new Section is opened from the Sections list
  const lastRow = await ev("(() => { const r = [...document.querySelectorAll('.wz-sliver [data-reorg-parts] [data-part-row]')].pop(); return r ? r.getAttribute('data-part-row') : ''; })()");
  await click(`.wz-sliver [data-reorg-parts] [data-part-row="${lastRow}"]`, 1500);
  await until("!!document.querySelector('[data-index-sheet]')", 'the Index Section', 10000);
  const made = await ev("({ offers: [...document.querySelectorAll('[data-index-offer]')].map((b) => b.textContent), editor: !!document.querySelector('.wz-ink-sheet .forward-only-editor'), names: [...document.querySelectorAll('.wz-sliver [data-reorg-parts] [data-part-row] .reorg-parts-name')].map((x) => x.textContent.trim()), hash: location.hash })");
  await frame('index-empty-machina-2560');
  ok('N1 Special Sections lists Index last and makes a Section named Index, last, with the two offers and no editor',
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
    //> list[list.length - 1] === 'Index' && J(made.offers) === J(['Names From My Cards', 'Add a Word']) && made.editor === false && made.names.length === 3 && /Index/.test(made.names[2]), { list, made });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> list[list.length - 1] === 'Index' && J(made.offers) === J(['Names From My Notes', 'Add a Word']) && made.editor === false && made.names.length === 3 && /Index/.test(made.names[2]), { list, made });
    list[list.length - 1] === 'Index' && J(made.offers) === J(['Names From My Notes', 'Add Word']) && made.editor === false && made.names.length === 3 && /Index/.test(made.names[2]), { list, made });
  const indexId = made.hash.split('/page/')[1];

  // N9
  await click('[data-index-own]', 700);
  const own = await ev("({ editor: !!document.querySelector('.wz-ink-sheet .forward-only-editor'), sheet: !!document.querySelector('[data-index-sheet]') })");
  await goto('ch-1'); await goto(indexId);
  const again = await ev("[...document.querySelectorAll('[data-index-offer]')].length");
  ok('N9 Edit It Yourself on the empty Section gives her a Page to write on; left with nothing written, it is the Index again', own.editor && !own.sheet && again === 2, { own, again });

  // N2
  await press('[data-index-offer="cards"]', 1200);
  const two = await rows();
  ok('N2 Names From My Cards lists the Cards whose names stand in her words, A to Z, each with its count', J(two) === J([['Gdańsk', '1 Mention', '0'], ['Maren', '3 Mentions', '0']]), two);

  // N3
  await click('[data-index-add-word]', 400);
  await typeIn('[data-index-word]', 'brine');
  await click('[data-index-add]', 900);
  const three = await rows();
  ok('N3 Add a Word finds every whole word of it and no word that only starts with it', J(three[0]) === J(['brine', '3 Mentions', '0']) && three.length === 3, three);
  await frame('index-window-machina-2560');

  // the PDF of the same Doc, to say what page each sentence stands on
  await click('[data-index-close]', 600);
  await catchFiles();
  await app.keyCombo('e', { shift: true }); await sleep(1200);
  await press('[data-export-quick="pdf"]', 500);
  await until("window.__blobs.some((b) => b.type.startsWith('application/pdf'))", 'the PDF', 30000);
  const b64 = await ev("(async () => { const b = window.__blobs.filter((x) => x.type.startsWith('application/pdf')).pop(); if (!b) return ''; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); })()");
  await click('[data-export-close]', 600);
  const pages = b64 ? pdfPages(Buffer.from(b64, 'base64')) : [];
  const onPage = BRINE.map((words) => String(pages.findIndex((p) => p.includes(words)) + 1));

  // N4
  await click('[data-index-edit]', 1000);
  await click(`[data-index-window] [data-index-entry="${await rowOf('brine')}"] [data-index-open]`, 900);
  const four = await mentions();
  await frame('index-entry-machina-2560');
  ok('N4 each mention has its Section, its line and the page of the PDF its sentence stands on',
    four.length === 3 && J(four.map((m) => m.section)) === J(['The Quay', 'The Quay', 'The Lids']) && J(four.map((m) => m.page)) === J(onPage) && onPage[0] === '1' && Number(onPage[1]) > 1 && BRINE.every((w, i) => four[i].line.includes(w)), { four, onPage, of: pages.length });

  // N5
  await click('[data-index-window] [data-index-mention]:nth-of-type(2) [data-index-drop]', 800);
  const dropped = await mentions();
  const savedDrop = await kept();
  await click('[data-index-close]', 500); await fresh(); await ev("window.machina2Clock?.('23:00'); null"); await goto(indexId);
  await click('[data-index-edit]', 1000);
  const afterReload = (await rows())[0];
  await click(`[data-index-window] [data-index-entry="${await rowOf('brine')}"] [data-index-open]`, 900);
  await frame('index-dropped-machina-2560');
  await click('[data-index-window] [data-index-back]', 800);
  const back = await mentions();
  const drops = Object.values(savedDrop?.entries ?? {}).flatMap((e) => Object.values(e.dropped ?? {}));
  ok('N5 a dropped mention is shown dropped, kept with the Project, still dropped after a reload; Undo brings it back',
    J(dropped.map((m) => m.dropped)) === J([false, true, false]) && drops.length === 1 && afterReload?.[1] === '2 Mentions' && back.every((m) => !m.dropped), { dropped: dropped.map((m) => m.dropped), drops: drops.length, afterReload, back: back.map((m) => m.dropped) });

  // N6
  await click('[data-index-window] [data-index-mention]:nth-of-type(3) [data-index-go]', 1800);
  const gone = await ev("({ hash: location.hash, sel: String(window.getSelection()), window: !!document.querySelector('[data-index-window]') })");
  ok('N6 Open goes to the mention with its word selected', gone.hash.includes('/page/ch-2') && gone.sel === 'brine' && !gone.window, gone);

  // N7
  await goto(indexId);
  await click('[data-index-edit]', 1000);
  await actOn('Maren', 'rename');
  await typeIn('[data-index-rename]', 'Oake, Maren');
  await ev("document.querySelector('[data-index-rename]')?.blur(); null"); await sleep(800);
  await actOn('Gdańsk', 'under'); await choose('[data-index-pick="under"] select', 'brine');
  await actOn('brine', 'see'); await choose('[data-index-pick="see"] select', 'Oake, Maren');
  await click('[data-index-add-word]', 400); await typeIn('[data-index-word]', 'herring'); await click('[data-index-add]', 700);
  await actOn('herring', 'out');
  const without = (await rows()).map((r) => r[0]);
  await click('[data-index-undo]', 700);
  const withAgain = (await rows()).map((r) => r[0]);
  await actOn('herring', 'join'); await choose('[data-index-pick="join"] select', 'brine');
  const seven = await rows();
  await frame('index-worked-machina-2560');
  await click('[data-index-close]', 900);
  const reads = await ev("[...document.querySelectorAll('[data-index-sheet] [data-index-run]')].map((r) => [r.getAttribute('data-index-run'), [...r.querySelectorAll('.wz-index-printed')].map((l) => [l.textContent, l.getAttribute('data-depth')])])");
  await frame('index-section-machina-2560');
  ok('N7 Rename, Put Under, See Also, Join and Take Out; the Section reads with a letter over each run, what is under indented, See also',
    !without.includes('herring') && withAgain.includes('herring') && J(seven.map((r) => [r[0], r[2]])) === J([['brine', '0'], ['Gdańsk', '1'], ['Oake, Maren', '0']]) && seven[0][1] === '4 Mentions' && seven[2][1] === '3 Mentions'
      && J(reads.map((r) => r[0])) === J(['B', 'O']) && /^brine, [\d, –]+\. See also Oake, Maren$/.test(reads[0]?.[1]?.[0]?.[0] ?? '') && /^Gdańsk, \d+$/.test(reads[0]?.[1]?.[1]?.[0] ?? '') && reads[0]?.[1]?.[1]?.[1] === '1', { without, withAgain, seven, reads });

  // N8
  // N10
  await click('[data-index-edit]', 900);
  const acts = await ev("[...document.querySelectorAll('[data-index-window] [data-index-act]')].map((b) => ({ words: b.textContent.trim(), tip: b.title, said: b.getAttribute('aria-label'), edge: parseFloat(getComputedStyle(b).borderTopWidth) }))");
  const stamp = () => ev("(JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Bread and Brine') || {}).updatedAt || ''");
  await ev('window.wrizoFlushNow?.(); null'); await sleep(500);
  const was = await stamp();
  await actOn('brine', 'rename'); await ev("document.querySelector('[data-index-rename]')?.blur(); null"); await sleep(900);
  await ev('window.wrizoFlushNow?.(); null'); await sleep(500);
  const now = await stamp();
  await click('[data-index-close]', 700);
  ok('N10 a row\'s five acts are bare icons, each with its tip; a press that changes nothing writes nothing', acts.length === 15 && acts.every((a) => a.words === '' && a.tip && a.tip === a.said && a.edge === 0) && !!was && was === now, { acts: acts.slice(0, 5), was, now });

  // N11
  await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 1200);
  await until("!!document.querySelector('[data-reorg-pub] [data-index-published]')", 'the Index in Publish', 12000);
  const pub = await ev("(() => { const el = document.querySelector('[data-index-published]'); if (!el) return null; el.scrollIntoView({ block: 'start' }); return { columns: getComputedStyle(el).columnCount, lines: [...el.querySelectorAll('.wz-index-printed')].map((l) => l.textContent) }; })()");
  await sleep(600);
  await frame('index-publish-machina-2560');
  ok('N11 in Publish the Index stands in two columns, with the pages', pub?.columns === '2' && pub.lines.some((l) => /^brine, \d/.test(l)), pub);
  await click('[data-pub-back]', 900);

  // N12
  await app.keyCombo('e', { shift: true }); await sleep(1200);
  await catchFiles();
  await press('[data-export-quick="pdf"]', 500);
  await until("window.__blobs?.some((b) => b.type.startsWith('application/pdf'))", 'the second PDF', 30000);
  const b2 = await ev("(async () => { const b = (window.__blobs || []).filter((x) => x.type.startsWith('application/pdf')).pop(); if (!b) return ''; const a = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); })()");
  await click('[data-export-close]', 600);
  const last = (b2 ? pdfPages(Buffer.from(b2, 'base64')) : []).pop() ?? '';
  const md = await ev("window.wrizoPublish?.file('ch-1', 'md', null)?.content ?? ''");
  const tail = md.slice(md.indexOf('**B**'));
  ok('N12 the PDF carries the Index with its pages; the Markdown file carries the entries with none', /Index/.test(last) && /brine, \d/.test(last) && /Oake, Maren, \d/.test(last) && md.indexOf('**B**') >= 0 && /brine\. \*See also\* Oake, Maren/.test(tail) && !/\d/.test(tail), { last: last.slice(0, 300), tail: tail.slice(0, 300) });

  // N13
  const brineLine = () => ev("[...document.querySelectorAll('[data-index-sheet] .wz-index-printed')].map((l) => l.textContent).find((l) => l.startsWith('brine')) ?? ''");
  const before = await brineLine();
  await ev(`(() => { window.wrizoPatchEntry('ch-2', { text: ${J(`${FILL}\n\n${CH2}`)} }); window.wrizoFlushNow(); return true; })()`);
  await sleep(600);
  const soon = await brineLine();
  await sleep(3500);
  const later = await brineLine();
  ok('N13 a write elsewhere leaves the pages as they are until nothing has been written for two seconds', /^brine, \d/.test(before) && soon === before && later !== before && /^brine, \d/.test(later), { before, soon, later });

  const saved = J(await kept());
  ok('N8 what is kept holds no sentence of hers, no count and no page', saved.length > 50 && !/quay|cooper|salted|painted|before noon/i.test(saved) && !/"(count|page|pages|sentence|line|context)"/.test(saved), saved.slice(0, 700));
  // N14
  await click('[data-index-own]', 900);
  const taken = await ev("({ editor: document.querySelector('.wz-ink-sheet .forward-only-editor')?.textContent ?? '', sheet: !!document.querySelector('[data-index-sheet]') })");
  ok('N14 Edit It Yourself with entries hands her the Index as her own words', !taken.sheet && /brine, \d/.test(taken.editor) && /Oake, Maren, \d/.test(taken.editor), { sheet: taken.sheet, editor: taken.editor.slice(0, 200) });

  // MEASURE: about 50,000 words in ten Sections, forty entries, some 2,500 mentions
  const WORDS = ['alder', 'birch', 'cedar', 'dogwood', 'elder', 'fir', 'gorse', 'hazel', 'ivy', 'juniper', 'larch', 'maple', 'nettle', 'oak', 'pine', 'quince', 'rowan', 'sloe', 'thorn', 'willow', 'yew', 'ash', 'beech', 'broom', 'clover', 'dock', 'fennel', 'garlic', 'heather', 'iris', 'kelp', 'lichen', 'mint', 'moss', 'poppy', 'reed', 'sage', 'sorrel', 'thyme', 'vetch'];
  const chapter = (c) => Array.from({ length: 250 }, (_, i) => `The tide came up the quay a little further past the ${WORDS[(c * 250 + i) % WORDS.length]}, and the carts waited in a line for the gate to open again.`).join('\n\n');
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Long'); const pid = p.id ?? p;
    ${J(Array.from({ length: 10 }, (_, c) => chapter(c)))}.forEach((text, i) => { W.wrizoCreateJournalPage({ id: 'long-' + i, createdAt: '2026-05-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: pid, text, orderIndex: i, pageType: 'manuscript' }); });
    W.wrizoCreateJournalPage({ id: 'long-index', createdAt: '2026-05-01T00:00:59.000Z', origin: 'project', source: 'page', projectId: pid, text: '', orderIndex: 10, pageType: 'manuscript' });
    W.wrizoPatchEntry('long-index', { orderIndex: 10, pageSettings: { name: 'Index' } }); W.wrizoFlushNow(); return true; })()`);
  await ev(`(() => { const p = JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((x) => x.title === 'Long'); if (!p) return false;
    window.wrizoApplyRemoteProject({ ...p, updatedAt: new Date(Date.now() + 2000).toISOString(), docSettings: { ...(p.docSettings || {}), index: { v: 1, entries: Object.fromEntries(${J(WORDS)}.map((w, i) => ['e' + i, { term: w, at: new Date().toISOString() }])) } } }); return true; })()`);
  await fresh(); await ev("window.machina2Clock?.('23:00'); null");
  await goto('long-index'); await sleep(1500);
  const cost = await ev("({ ms: document.querySelector('[data-index-sheet]')?.getAttribute('data-index-ms') ?? '', lines: document.querySelectorAll('[data-index-sheet] .wz-index-printed').length, first: document.querySelector('[data-index-sheet] .wz-index-printed')?.textContent.slice(0, 80) ?? '' })");
  await frame('index-long-machina-2560');
  console.log(`MEASURE the Index worked out at about 50,000 words, 40 entries: ${cost.ms} ms (${cost.lines} lines; ${cost.first})`);
  // N15 (NOMAD's walk, Dec 24): Nomad keeps its menus at their laptop numbers at every width; this window's words follow the screen
  const sizes = () => ev("(() => { const w = document.querySelector('[data-index-window]'); if (!w) return null; return ['.wz-index-term', '[data-index-n]', '.wz-index-foot'].map((s) => parseFloat(getComputedStyle(w.querySelector(s) || w).fontSize)); })()");
  await ev("window.wrizoTheme.set('nomad'); null");
  await fresh(); await goto('long-index'); await sleep(1200);
  await click('[data-index-edit]', 1000);
  const wide = await sizes();
  await frame('index-window-nomad-2560');
  await app.emulateDpr(1, 1366, 768); await sleep(900);
  const narrow = await sizes();
  await frame('index-window-nomad-1366');
  const theme = await ev("document.documentElement.getAttribute('data-theme')");
  ok('N15 in Nomad the window\'s words follow the screen: 15.5 and 13 at 2560, 12 and 11 on a laptop', theme === 'nomad' && J(wide) === J([15.5, 13, 13]) && J(narrow) === J([12, 11, 11]), { theme, wide, narrow });
  ok('N0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nINDEX-DEC24 VERIFY: PASS (${checks.length} checks)` : `\nINDEX-DEC24 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
