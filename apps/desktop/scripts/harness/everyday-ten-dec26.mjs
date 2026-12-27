// THREE OF THE EVERYDAY TEN, LIVE (PRESETS-B; Fable, Dec 26, 7:54 am: brief-ask-for-it-dec26.md, slice B, "The checks"): made from Ctrl + K, typed in, sent to Word, in Arbor and in Nomad.
//   T1  Eulogy: Ctrl + K gives it first; it opens on Who They Were with its question; the Word file has her words and none of its Sections' names (they are hers)
//   T2  Song: opens on Verse 1 and asks nothing; the Word file has her words and the names Verse 1 and Chorus (a lyric sheet prints them)
//   T3  Resume: opens on Name and Contact with its question; the Word file has her words and "Experience", not "Name and Contact"
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail: detail === undefined ? '' : JSON.stringify(detail) });
// the Word file is a stored zip: its text, a paragraph to a row
const words = (buf) => {
  let at = 0;
  while (buf && at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) {
    const size = buf.readUInt32LE(at + 18), nl = buf.readUInt16LE(at + 26), el = buf.readUInt16LE(at + 28), name = buf.subarray(at + 30, at + 30 + nl).toString('utf8');
    if (name === 'word/document.xml') {
      return buf.subarray(at + 30 + nl + el, at + 30 + nl + el + size).toString('utf8').split('</w:p>').map((p) => [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('')).map((s) => s.replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim()).filter(Boolean);
    }
    at += 30 + nl + el + size;
  }
  return [];
};

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = async (js, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(js)) return true; await sleep(150); } return false; };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); };
  /** Ctrl + K, the word, and the press on its preset's row. */
  const ask = async (word, id) => {
    await key('k', 'KeyK', 75, 2);
    await until("document.querySelector('[data-find-q]')?.value === ''", 5000);
    await app.cdp('Input.insertText', { text: word }); await sleep(700);
    const first = await ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.getAttribute('data-find-row')).find((r) => /^(preset-|paper-)/.test(r)) ?? null");
    await ev(`document.querySelector('[data-find-row="preset-preset-${id}"]')?.click(); null`);
    await sleep(2500);
    return first;
  };
  /** The open Section: its name, its question, and every Section of its Page. */
  const here = () => ev("(() => { window.wrizoFlushNow(); const id = /#\\/page\\/([^?/]+)/.exec(location.hash)?.[1]; const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !e.deletedAt); const e = all.find((x) => x.id === id); return { id: id ?? null, name: e?.pageSettings?.name ?? null, asks: document.querySelector('[data-section-ask]')?.textContent ?? null, parts: e?.projectId ? all.filter((x) => x.projectId === e.projectId).map((x) => [x.id, x.pageSettings?.name ?? null]) : [], text: e?.text ?? null }; })()");
  // her hand in the words, the caret at their end (as section-asks-live does)
  const type = async (s) => { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const sel = getSelection(); sel.selectAllChildren(e); sel.collapseToEnd(); return null; })()"); await app.typeKeys(s); await sleep(900); };
  const click = async (sel, wait = 900) => { const there = await ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
  // the Export window by its key, Word, and the file as the app hands it over (the anchor's click is held, the blob read)
  const toWord = async () => {
    await app.keyCombo('e', { shift: true });
    if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"docx\"]')", 10000))) return [];
    await ev("(() => { window.__b = []; if (window.__spy) return null; window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__b.push(b); return real(b); }; return null; })()");
    await click('[data-export-window] [data-export-way="docx"] .wz-export-pick', 1200);
    await click('[data-export-window] [data-export-go]', 500);
    let file = null;
    if (await until('window.__b.length > 0', 15000)) file = Buffer.from(await ev("(async () => { const u = new Uint8Array(await window.__b.pop().arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()"), 'base64');
    await key('Escape', 'Escape', 27); await until("!document.querySelector('[data-export-window]')", 5000); await sleep(500);
    return words(file);
  };
  const toShelf = async () => { await ev("location.hash = '#/shelf-board'; null"); await until("!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')"); await sleep(700); };

  await app.emulateDpr(1, 1600, 1000);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", { label: 'the seams', timeout: 30000 });
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'et-1', text: 'The water had been in the kitchen.', origin: 'journal', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/et-1'; null"); await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });

  const eulogy = {}, song = {}, resume = {};
  for (const theme of ['plateau', 'nomad']) {
    await ev(`window.wrizoTheme.set('${theme}'); null`); await sleep(1200);

    await toShelf();
    eulogy[theme] = { first: await ask('eulogy', 'eulogy'), at: await here() };
    await type('He mended every fence on our street.');
    eulogy[theme].file = await toWord();
    await sleep(1500);   // (the store takes her words a moment after the last key; the Export window has read them already)
    eulogy[theme].typed = (await here()).text;

    await toShelf();
    song[theme] = { first: await ask('song', 'song'), at: await here() };
    await type('The tide came up the stair.');
    const chorus = song[theme].at.parts.find((p) => p[1] === 'Chorus')?.[0];
    await ev(`(() => { window.wrizoPatchEntry(${JSON.stringify(chorus)}, { text: 'Come down, come down.' }); window.wrizoFlushNow(); return null; })()`);
    song[theme].file = await toWord();

    await toShelf();
    resume[theme] = { first: await ask('resume', 'resume'), at: await here() };
    await type('Ada Student, 12 Quay Street.');
    const work = resume[theme].at.parts.find((p) => p[1] === 'Experience')?.[0];
    await ev(`(() => { window.wrizoPatchEntry(${JSON.stringify(work)}, { text: 'Two kitchens and a new menu.' }); window.wrizoFlushNow(); return null; })()`);
    resume[theme].file = await toWord();
  }
  const each = (made, fn) => Object.values(made).length === 2 && Object.values(made).every(fn);
  const has = (file, s) => file.some((p) => p === s || p.includes(s)), is = (file, s) => file.some((p) => p === s);
  ok('T1 [Arbor, Nomad] Eulogy: Ctrl + K gives it first, it opens on Who They Were with its question, and the Word file has her words and none of its Sections\' names', each(eulogy, (m) => m.first === 'preset-preset-eulogy' && m.at.name === 'Who They Were' && /^Who were they/.test(m.at.asks ?? '') && m.typed === 'He mended every fence on our street.' && has(m.file, 'He mended every fence') && !['Who They Were', 'A Story', 'What They Leave', 'Goodbye'].some((n) => is(m.file, n))), eulogy);
  ok('T2 [Arbor, Nomad] Song: it opens on Verse 1 and asks nothing, and the Word file has her words under Verse 1 and Chorus', each(song, (m) => m.first === 'preset-preset-song' && m.at.name === 'Verse 1' && m.at.asks === null && has(m.file, 'The tide came up') && has(m.file, 'Come down') && is(m.file, 'Verse 1') && is(m.file, 'Chorus')), song);
  ok('T3 [Arbor, Nomad] Resume: it opens on Name and Contact with its question, and the Word file has her words and "Experience", not "Name and Contact"', each(resume, (m) => m.first === 'preset-preset-resume' && m.at.name === 'Name and Contact' && /^What is your name/.test(m.at.asks ?? '') && has(m.file, 'Ada Student') && has(m.file, 'Two kitchens') && is(m.file, 'Experience') && !is(m.file, 'Name and Contact')), resume);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1800)}]`}`);
const passed = checks.filter((c) => c.pass).length;
const all = checks.length === 3 && passed === checks.length;
console.log(all ? `EVERYDAY-TEN-DEC26 LIVE VERIFY: PASS (${checks.length} checks)` : `EVERYDAY-TEN-DEC26 LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(all ? 0 : 1);
