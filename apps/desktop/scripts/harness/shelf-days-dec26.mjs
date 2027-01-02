// A SHELF OF DAYS (Fable, Dec 26; a journal keeper's walk). Forty loose Pages, one a morning, no names. Each Card on the Shelf was headed "Board pin", its first line cut in the middle of a word and the rest of it gone; its right-click held one line; and Find
// showed three mornings with a heron in them as three rows alike.
//   SD1  a Card on the Shelf is headed by the day its Page was begun, then its first sentence, then the words that follow; no word is cut in two, and no line is drawn by half
//   SD2  on a Board in a Project a Page says it is a Page, and goes by the name she gave it (page-names-dec26)
//   SD3  a Page's right-click on the Shelf holds what its row in the rail's Shelf holds, line for line; what is in no Project is added to one and is not also moved
//   SD11 Pin to a Board… names her Boards, each with its Project, the newest first and none that holds it already; one press pins it and says so. With no Board to pin to, the line is not there
//   SD4  Add to a Project… names her Projects and a new one; then how it goes in: its own Page, or a Section of a Page that is there (the arrows walk them); as a Section it is that Page's last, every word of it, and it has left the Shelf
//   SD5  Copy To… a new Project by the name she types: her Page stays on the Shelf, and the copy is in the new Project
//   SD6  Find says "Shelf" and the day where a Page has no name; more than three, and See All opens Search on Everything with the word in it, each Page under its day
//   SD7  a loose Board is added to a Project too, by the same window; a Page's own Board has no such line
//   SD8  in Nomad the Shelf's one handle has his glyph alone
//   SD9  several at once (asked for by the window's own seam: the Board's several is VISUAL-B's): the window counts them, and together they are one new Page by the name she types, a Section each in the order they were begun; the Shelf has none of them
//   SD10 the rows: the newest day first and no gap where some were filed; a Card she has dragged off them stays exactly where she put it, a new Page's Card comes first, and no Card lies on another
// Red without it: all eleven. Run: node scripts/harness/shelf-days-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 11;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1500)}`}`); };
const LEAD = ['Slept badly. The gauge read low again and I did not believe it.', 'Rain on the roof all night. I like it better than quiet.', 'Mother called. We talked about the garden and not about the house.', 'No. I will not write about the boat today, and that is the end of it.', 'A heron on the slip this morning, standing like a man who has lost a coin.', 'I want to write the scene on the stairs and I keep writing about breakfast and about the weather and about anything else that comes near me'];
const REST = ' I walked down to the slip before work and wrote the number on my hand. It was gone by lunch, and there is a kind of tired that is only the end of a thing.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const key = async (k, code, n, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers }); };
    const press = async (sel, wait = 400) => { const had = await ev(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`); await sleep(wait); return had; };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const board = async (hash, sel = '.board-box') => { await ev(`location.hash = ${J(hash)}; null`); await until(`!!document.querySelector(${J(sel)}) && !document.querySelector('.wz-splash')`, hash, 30000); await sleep(900); };
    const card = (id) => ev(`(() => { const c = document.querySelector('.board-box [data-pin-entry="${id}"]') ?? [...document.querySelectorAll('.board-box')].find((b) => b.dataset.entryId === '${id}'); return c?.closest('.board-box')?.dataset.boxId ?? null; })()`);
    // a real right-click on the Card that begins with these words; the lines of the list it opens
    const menuOn = async (words) => { const at = await ev(`(() => { const b = [...document.querySelectorAll('.board-box')].find((e) => e.innerText.includes(${J(words)})); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + 60, r.top + 40]; })()`); if (!at) return null;
      await sleep(250); const at2 = await ev(`(() => { const b = [...document.querySelectorAll('.board-box')].find((e) => e.innerText.includes(${J(words)})), r = b.getBoundingClientRect(); return [r.left + 60, r.top + 40]; })()`);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at2[0], y: at2[1], button: type === 'mouseMoved' ? 'none' : 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
      await sleep(450); return ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"], .wz-ctx button')].map((e) => e.innerText.trim()).filter(Boolean)"); };
    const pick = (word) => ev(`(() => { const e = [...document.querySelectorAll('.wz-ctx [role="menuitem"], .wz-ctx button')].find((x) => x.innerText.trim() === ${J(word)}); e?.click(); return !!e; })()`).then(async (r) => { await sleep(450); return r; });
    const into = async (name) => { await ev(`[...document.querySelectorAll('[data-page-act-pick]')].find((e) => e.textContent === ${J(name)})?.click()`); await sleep(450); };
    const shut = async () => { await key('Escape', 'Escape', 27); await sleep(300); };
    const box = () => ev("(() => { const d = document.querySelector('[data-page-act-dialog]'); return d ? { title: d.querySelector('[data-page-act-title]').textContent, picks: [...d.querySelectorAll('[data-page-act-pick]')].map((e) => e.textContent), ways: [...d.querySelectorAll('[data-page-act-how]')].map((e) => [e.textContent, e.getAttribute('aria-checked')]), focus: document.activeElement?.textContent ?? '' } : null; })()");

    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', 'machina'); null"); await ready();
    const days = await ev(`(() => { const W = window, LEAD = ${J(LEAD)}, REST = ${J(REST)}, now = new Date(), out = {};
      const said = (d) => { const n = Math.round((new Date(now.toDateString()) - new Date(d.toDateString())) / 86400000); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
      for (let n = 30; n > 0; n -= 1) { const d = new Date(now); d.setDate(d.getDate() - n); d.setHours(7, 5, 0, 0); const id = 'd' + n; W.wrizoCreateJournalPage({ id, text: LEAD[n % LEAD.length] + REST, createdAt: d.toISOString(), source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-' + id, 'journal'); out[id] = said(d); }
      const dr = W.wrizoCreateDrawer('The Salt Road'), book = W.wrizoCreateProject('The Ninth Boat', 'creative'); W.wrizoSetProjectDrawer(book.id, dr.id);
      ['Low Water', 'The Second Count'].forEach((name, i) => { W.wrizoCreateJournalPage({ id: 'b' + i, text: 'The water had been in the kitchen before it was in the street.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'manuscript', orderIndex: i }); W.wrizoPatchEntry('b' + i, { pageSettings: { name } }); });
      W.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: book.id, pageType: 'board', boxes: [{ id: 'p1', kind: 'page-pin', entryId: 'b0', x: 0.05, y: 0.05, w: 0.22, h: 0.1, z: 1, updatedAt: '2026-04-01T00:00:00.000Z' }] });
      W.wrizoCreateJournalPage({ id: 'lb', text: 'Loose Threads', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 't1', kind: 'text', text: 'A thread', x: 0.05, y: 0.05, w: 0.2, h: 0.1, z: 1, updatedAt: '2026-04-01T00:00:00.000Z' }] });
      W.wrizoFlushNow(); return out; })()`); await sleep(2500); await ready();

    await board('#/shelf-board');
    const faces = await ev(`[...document.querySelectorAll('.board-box')].filter((b) => b.querySelector('.board-pin:not(.board-boardcard)')).slice(0, 12).map((b) => { const q = (s) => b.querySelector(s), ex = q('.board-pin-excerpt'), foot = b.getBoundingClientRect().bottom; let half = 0;
      if (ex && getComputedStyle(ex.firstElementChild ?? ex).visibility !== 'hidden') { const r = document.createRange(); r.selectNodeContents(ex); const er = ex.getBoundingClientRect(); half = [...r.getClientRects()].filter((c) => c.left < er.right - 1 && c.top < er.bottom - 1 && c.bottom > er.bottom + 1).length; }   // (a Card with no room for one line under its heading shows none)
      return { badge: q('.board-pin-badge')?.textContent ?? '', title: q('.board-pin-title')?.textContent ?? '', words: ex?.textContent ?? '', half, foot: ex ? Math.round(foot - ex.getBoundingClientRect().bottom) : 99 }; })`);
    const WHOLE = LEAD.map((l) => l + REST), heads = new Set(Object.values(days).map((d) => d[0].toUpperCase() + d.slice(1)));
    const fair = (f) => { const all = WHOLE.find((w) => w.startsWith(f.title.replace(/\u2026$/, ''))); if (!all) return false; const t = f.title.replace(/\u2026$/, ''), rest = all.slice(t.length).trimStart(), w = f.words.replace(/\u2026$/, ''); return rest.startsWith(w) && [[all, t.length, f.title], [rest, w.length, f.words]].every(([from, at, shown]) => !shown.endsWith('\u2026') || /[\s,.;:]/.test(from[at] ?? ' ')); };
    ok('SD1 each day on the Shelf: the day, its first sentence, then what follows; no word in two, no line by half', faces.length === 12 && faces.every((f) => heads.has(f.badge) && fair(f) && !f.half && f.foot >= 0) && faces.some((f) => f.title === 'Mother called.') && faces.some((f) => f.title.startsWith('No. I will not write')) && faces.some((f) => f.title.endsWith('\u2026')), faces);

    const list1 = await menuOn('Mother called.'); await shut();   // (d26, the newest of them)
    await board('#/page/bd'); const inProject = await ev("(() => { const b = document.querySelector('.board-box .board-pin'); return [b?.querySelector('.board-pin-badge')?.textContent, b?.querySelector('.board-pin-title')?.textContent]; })()");
    // SUCCESSOR (FIX, Jan 1: Fable, Dec 31, the first Section of a Page stands on a Board by the Page's own name). The old line:
    //> ok('SD2 on a Board in a Project a Page says it is one', J(inProject) === J(['Page', 'Low Water']), { inProject });
    ok('SD2 on a Board in a Project a Page says it is one', J(inProject) === J(['Page', 'The Ninth Boat']), { inProject });

    await board('#/shelf-board'); await press('[data-category="reorg-unfiled"]', 1200);
    const row = await press('[data-row-more="d26"]', 100); await sleep(500);
    const list2 = row ? await ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"], .wz-ctx button')].map((e) => e.innerText.trim()).filter(Boolean)") : null; await shut(); await shut();
    // SUPERSEDED (Fable, Dec 31: a row can be renamed where it stands, in its own line; a Card on the Shelf has no such line). As it stood, verbatim:
    //> ok('SD3 the Card\'s list is its row\'s, line for line; added, and not also moved', !!list2 && J(list1) === J(list2) && ['Open', 'Add to a Project…', 'Copy To…', 'Pin', 'Pin to a Board…', 'Export', 'Trash'].every((w) => list2.includes(w)) && !list2.includes('Move…'), { list1, list2 });
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('SD3 the Card\'s list is its row\'s, line for line; added, and not also moved', !!list2 && J(list1) === J(list2.filter((w) => w !== 'Rename')) && ['Open', 'Add to a Project…', 'Copy To…', 'Pin', 'Pin to a Board…', 'Export', 'Trash'].every((w) => list2.includes(w)) && !list2.includes('Move…'), { list1, list2 });
    ok('SD3 the Card\'s list is its row\'s, line for line; added, and not also moved', !!list2 && J(list1) === J(list2.filter((w) => w !== 'Rename')) && ['Open', 'Add to Project…', 'Copy To…', 'Pin', 'Pin to Board…', 'Export', 'Trash'].every((w) => list2.includes(w)) && !list2.includes('Move…'), { list1, list2 });

    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await board('#/shelf-board'); const m4 = await menuOn('Rain on the roof'); await pick('Add to a Project…'); const ask = await box(); await into('The Salt Road'); const how = await box(); await key('ArrowDown', 'ArrowDown', 40); await sleep(250); const walked = await box();
    await board('#/shelf-board'); const m4 = await menuOn('Rain on the roof'); await pick('Add to Project…'); const ask = await box(); await into('The Salt Road'); const how = await box(); await key('ArrowDown', 'ArrowDown', 40); await sleep(250); const walked = await box();
    await press('[data-page-act-go]', 900); const parts = await ev("window.wrizoPublish.read('b0').parts.map((p) => [p.name, p.md])"), left = await ev("[...document.querySelectorAll('.board-box')].filter((e) => e.innerText.includes('Rain on the roof')).length");
    // SUCCESSOR (FIX, Jan 1: L138 took "a" out of names). The old line:
    //> ok('SD4 added to a Project as a Section of a Page that is there: the last of it, whole, and off the Shelf', !!m4 && ask?.title === 'Add “Rain on the roof all night. I like it better than quiet…” to…' && ask.picks.includes('The Salt Road') && ask.picks.at(-1) === '+ New Project' && J(how?.ways) === J([['As Its Own Page', 'true'], ['As a Section of The Ninth Boat', 'false']]) && how.focus === 'As Its Own Page' && J(walked?.ways) === J([['As Its Own Page', 'false'], ['As a Section of The Ninth Boat', 'true']]) && walked.focus === 'As a Section of The Ninth Boat' && parts.length === 3 && parts[0][0] === 'Low Water' && parts[2][1] === LEAD[1] + REST && left === 4, { ask, how, walked, parts, left });
    ok('SD4 added to a Project as a Section of a Page that is there: the last of it, whole, and off the Shelf', !!m4 && ask?.title === 'Add “Rain on the roof all night. I like it better than quiet…” to…' && ask.picks.includes('The Salt Road') && ask.picks.at(-1) === '+ New Project' && J(how?.ways) === J([['As Its Own Page', 'true'], ['As Section of The Ninth Boat', 'false']]) && how.focus === 'As Its Own Page' && J(walked?.ways) === J([['As Its Own Page', 'false'], ['As Section of The Ninth Boat', 'true']]) && walked.focus === 'As Section of The Ninth Boat' && parts.length === 3 && parts[0][0] === 'Low Water' && parts[2][1] === LEAD[1] + REST && left === 4, { ask, how, walked, parts, left });

    await menuOn('Slept badly.'); await pick('Copy To…'); await press('[data-page-act-pick="new"]', 500); await app.typeKeys('The Tide Log'); await sleep(200); await key('Enter', 'Enter', 13); await sleep(1200);
    const still = await ev("[...document.querySelectorAll('.board-box')].filter((e) => e.innerText.includes('Slept badly.')).length");
    await app.keyCombo('k'); await sleep(400); await app.typeKeys('tide log'); await sleep(800); const project = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.innerText.replace(/\\n+/g, ' / '))"); await shut();
    ok('SD5 copied to a new Project by the name she typed; hers stays where it was', still === 5 && project.some((r) => /^The Tide Log/.test(r)), { still, project });

    await app.keyCombo('k'); await sleep(400); await app.typeKeys('heron'); await sleep(900); const rows = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => [e.dataset.findRow, e.querySelector('.wz-find-label')?.textContent, e.querySelector('.wz-find-where')?.textContent])");
    await press('[data-find-row="see-all"]', 1500); const search = await ev("(() => { const s = document.querySelector('.reorg-search'); return s ? { q: s.querySelector('input')?.value, reach: s.querySelector('[data-search-reach][aria-pressed=\"true\"]')?.dataset.searchReach, heads: [...s.querySelectorAll('[data-search-group]')].map((e) => e.textContent) } : null; })()");
    const dayRows = rows.filter((r) => /^d\d/.test(r[0])), herons = Object.entries(days).filter(([id]) => Number(id.slice(1)) % LEAD.length === 4).map(([, d]) => d);
    ok('SD6 Find says the Shelf and the day, and See All has the rest in Search', dayRows.length === 3 && dayRows.every((r) => herons.some((d) => r[2] === `Shelf, ${d}`)) && new Set(dayRows.map((r) => r[2])).size === 3 && rows.some((r) => r[0] === 'see-all' && r[1] === 'See All for “heron”') && search?.q === 'heron' && search.reach === 'all' && herons.every((d) => search.heads.some((h) => h.startsWith(`Page · ${d}, A heron`))), { rows, search, herons });
    await shut();

    await board('#/shelf-board'); await press('[data-category="reorg-unfiled"]', 1200);
    const opened = await press('[data-row-more="lb"]', 100); await sleep(500);
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const lines7 = await ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"], .wz-ctx button')].map((e) => e.innerText.trim()).filter(Boolean)"); await pick('Add to a Project…'); await into('The Salt Road'); const ways7 = await box(); await press('[data-page-act-go]', 900);
    const lines7 = await ev("[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"], .wz-ctx button')].map((e) => e.innerText.trim()).filter(Boolean)"); await pick('Add to Project…'); await into('The Salt Road'); const ways7 = await box(); await press('[data-page-act-go]', 900);
    const where7 = await ev("!document.querySelector('[data-row-more=\"lb\"]')");   // the rail's Shelf stands open, and it is off it
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('SD7 a loose Board goes into a Project by the same window, and is nobody\'s Section', opened && lines7.includes('Add to a Project…') && !lines7.includes('Move…') && !lines7.includes('Copy To…') && ways7?.ways.length === 0 && where7 === true, { opened, lines7, ways7, where7 });
    ok('SD7 a loose Board goes into a Project by the same window, and is nobody\'s Section', opened && lines7.includes('Add to Project…') && !lines7.includes('Move…') && !lines7.includes('Copy To…') && ways7?.ways.length === 0 && where7 === true, { opened, lines7, ways7, where7 });
    await shut(); await shut();

    await board('#/shelf-board'); const cold = Object.keys(days).filter((id) => Number(id.slice(1)) % LEAD.length === 3);   // "No. I will not write…", five mornings
    await ev(`window.wrizoPageAct({ verb: 'add', entryId: ${J(cold[0])}, name: '', also: ${J([...cold.slice(1), 'd4'].reverse())} }); null`); await sleep(400); const ask9 = await box(); await into('The Salt Road'); const ways9 = await box(); await key('ArrowDown', 'ArrowDown', 40); await sleep(250);
    await ev("document.querySelector('[data-page-act-page-name]')?.focus(); null"); await app.typeKeys('December'); await sleep(150); await key('Enter', 'Enter', 13); await sleep(1000);
    const nine = await ev(`(() => { const d = window.wrizoPublish.read(${J(cold[0])}); return d ? d.parts.map((p) => p.id) : null; })()`), gone9 = await ev("[...document.querySelectorAll('.board-box')].filter((e) => e.innerText.includes('No. I will not write')).length"), want9 = [...cold, 'd4'].sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)));
    await app.keyCombo('k'); await sleep(400); await app.typeKeys('december'); await sleep(800); const named9 = await ev("[...document.querySelectorAll('[data-find-row]')].map((e) => e.innerText.replace(/\\n+/g, ' / '))"); await shut();
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> ok('SD9 several together are one new Page, a Section each, in the order they were begun', ask9?.title === `Add ${cold.length + 1} Pages to…` && ways9?.title === `Add ${cold.length + 1} Pages to The Salt Road?` && J(ways9.ways.map((x) => x[0])) === J(['Each as Its Own Page', 'Together as One New Page, a Section Each', 'As Sections of The Ninth Boat']) && J(nine) === J(want9) && gone9 === 0 && named9.some((r) => /^December/.test(r)), { ask9, ways9, nine, want9, gone9, named9 });
    ok('SD9 several together are one new Page, a Section each, in the order they were begun', ask9?.title === `Add ${cold.length + 1} Pages to…` && ways9?.title === `Add ${cold.length + 1} Pages to The Salt Road?` && J(ways9.ways.map((x) => x[0])) === J(['Each as Its Own Page', 'Together as One New Page, One Section Each', 'As Sections of The Ninth Boat']) && J(nine) === J(want9) && gone9 === 0 && named9.some((r) => /^December/.test(r)), { ask9, ways9, nine, want9, gone9, named9 });

    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await board('#/shelf-board'); await menuOn('A heron on the slip'); await pick('Pin to a Board…'); const ask11 = await box(); await ev("[...document.querySelectorAll('[data-page-act-pick]')].find((e) => /^Ideas/.test(e.textContent))?.click(); null"); await sleep(500);
    await board('#/shelf-board'); await menuOn('A heron on the slip'); await pick('Pin to Board…'); const ask11 = await box(); await ev("[...document.querySelectorAll('[data-page-act-pick]')].find((e) => /^Ideas/.test(e.textContent))?.click(); null"); await sleep(500);
    const said11 = await ev("document.querySelector('.action-toast')?.textContent ?? ''"), open11 = await box(); await board('#/page/bd'); const on11 = await ev("[...document.querySelectorAll('.board-box .board-pin-title')].map((e) => e.textContent)");
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> await board('#/shelf-board'); await menuOn('Loose Threads'); const own11 = await pick('Pin to a Board…') ? await box() : null; await shut();
    await board('#/shelf-board'); await menuOn('Loose Threads'); const own11 = await pick('Pin to Board…') ? await box() : null; await shut();
    ok('SD11 Pin to a Board… names her Boards with their Projects, pins at one press and says so; a Board is not offered to itself', J(ask11?.picks) === J(['Loose ThreadsThe Salt Road', 'IdeasThe Salt Road']) && said11 === 'Pinned to Ideas' && open11 === null && on11.some((x) => x.startsWith('A heron')) && (own11 === null || !own11.picks.some((x) => x.startsWith('Loose Threads'))), { ask11, said11, open11, on11, own11 });

    // the rows
    const lie = () => ev(`(() => { const cv = document.querySelector('.board-canvas').getBoundingClientRect(), all = [...document.querySelectorAll('.board-box')].map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.boxId, words: b.innerText.replace(/\\n+/g, ' ').slice(0, 24), day: b.querySelector('.board-pin-badge')?.textContent ?? '', x: Math.round(r.left - cv.left), y: Math.round(r.top - cv.top), w: Math.round(r.width), h: Math.round(r.height) }; });
      return { all: all.sort((a, b) => a.y - b.y || a.x - b.x), over: all.flatMap((a, i) => all.slice(i + 1).filter((b) => a.x < b.x + b.w - 2 && b.x < a.x + a.w - 2 && a.y < b.y + b.h - 2 && b.y < a.y + a.h - 2).map((b) => a.words + ' | ' + b.words)) }; })()`);
    await board('#/page/b0'); await board('#/shelf-board'); const r0 = await lie(), of = (d) => Object.entries(days).filter(([, v]) => v.toLowerCase() === d.toLowerCase()).map(([id]) => Number(id.slice(1)))[0] ?? 999, order0 = r0.all.map((c) => of(c.day)), gaps0 = r0.all.every((c, i) => c.x === r0.all[i % 4].x && Math.abs(c.y - r0.all[0].y - Math.floor(i / 4) * (r0.all.at(-1).y - r0.all[0].y) / Math.floor((r0.all.length - 1) / 4)) <= 2);
    const drag = r0.all[4], spot = await ev(`(() => { const b = document.querySelector('.board-box[data-box-id="${drag.id}"]').getBoundingClientRect(), cv = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: b.left + 40, y: b.top + 30, to: cv.right - 190 }; })()`);
    await app.mouseMove(spot.x, spot.y); await app.mouseDown(spot.x, spot.y); for (let k = 1; k <= 8; k += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: spot.x + ((spot.to - spot.x) * k) / 8, y: spot.y + 3 * k, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(40); } await app.mouseUp(spot.to, spot.y + 24); await sleep(3200);
    const r1 = await lie(), put = r1.all.find((c) => c.id === drag.id);
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'new1', text: 'A new page, begun just now.', createdAt: new Date().toISOString(), source: 'page', origin: 'loose', pageType: 'manuscript' }); window.wrizoFlushNow(); return null; })()"); await sleep(1500);
    const r2 = await lie(), put2 = r2.all.find((c) => c.id === drag.id), rest2 = r2.all.filter((c) => c.id !== drag.id);
    ok('SD10 the newest first and no gap; hers stays where she put it; the new one comes first; none lies on another', order0.length > 12 && order0.every((n, i) => !i || n >= order0[i - 1]) && gaps0 && r0.over.length === 0 && !!put && put.x > drag.x + 100 && r1.all.length === r0.all.length && J([put2?.x, put2?.y]) === J([put.x, put.y]) && rest2[0].words.includes('A new page') && r2.over.length === 0 && r2.all.length === r0.all.length + 1, { order0, gaps0, over0: r0.over, drag, put, put2, first: rest2.slice(0, 3), over2: r2.over });

    await ev("window.wrizoTheme.set('nomad'); null"); await sleep(1500); await board('#/shelf-board');
    const marks = await ev("[...document.querySelectorAll('[data-edge=\"board\"] .wz-tutor-grip, [data-edge=\"board\"] .wz-sliver-grip')].filter((e) => e.getBoundingClientRect().width > 0).map((g) => ({ open: g.getAttribute('aria-expanded'), glyph: getComputedStyle(g, '::before').content !== 'none', svg: [...g.querySelectorAll('svg')].filter((s) => s.getBoundingClientRect().width > 0).length }))");
    ok('SD8 in Nomad the Shelf\'s handle has his glyph alone', marks.length > 0 && marks.every((m) => m.open === 'false' && m.glyph && m.svg === 0), marks);
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 700)); }
const pass = !fails && count === EXPECTED;
console.log(`\nSHELF-DAYS-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
