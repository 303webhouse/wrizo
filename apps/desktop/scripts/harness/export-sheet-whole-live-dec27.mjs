// EXPORT: THE SHEET SHOWS WHAT GOES OUT (Fable, Dec 27, 4:54 am: "The sheet for Word, Web Page, Markdown and Plain Text shows only her first Section, and then an empty half page, though three are
// ticked. She will think the rest is missing. Take Sections until the sheet is full (some 3,500 characters are enough, so a novel costs nothing), and only as many as are ticked.")
//   SH1-SH4  Word, Web Page, Markdown, Plain Text: the sheet holds all three ticked Sections, in order
//   SH5      only as many as are ticked: the second unticked, the sheet holds the first and the third (Word and Markdown)
//   SH6      a Contents first among them shows its list with every name, and the Sections follow it
//   SH7      a long book: the sheet is filled from the beginning and stops: its tenth Section is not laid in it (all four ways)
//   SH0      every sheet was reached
// Run: node scripts/harness/export-sheet-whole-live-dec27.mjs (from apps/desktop, after pnpm build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : '  :: ' + J(detail).slice(0, 900)}`); };
const WAYS = ['docx', 'html', 'md', 'txt'];
const THREE = ['Alpha stands on the quay.', 'Beta counts the sacks again.', 'Gamma waits for the tide.'];
const NAMES = ['One', 'Two', 'Three'];
const long = (k) => `Mark${k}x stands first. ` + 'The road had carried salt for three hundred years before anyone drew it. '.repeat(28);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const unreached = [];
    const press = async (sel, wait = 800) => { const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('Sheets'); let n = 0;
      const doc = (title, menu) => { const p = W.wrizoCreateBinder(title, 'book', d.id); if (menu) W.wrizoPatchProject(p.id, { docSettings: { menuType: menu } }); return p.id; };
      const mk = (pid, id, name, text) => { n += 1; W.wrizoCreateJournalPage({ id, text, createdAt: '2026-12-27T00:' + String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0') + '.000Z', origin: 'project', source: 'page', projectId: pid, orderIndex: n, pageType: 'manuscript' }); W.wrizoPatchEntry(id, { pageSettings: { name } }); };
      const a = doc('The Report'); ${NAMES.map((name, k) => `mk(a, 'a${k}', ${J(name)}, ${J(THREE[k])});`).join(' ')}
      const c = doc('Salt Poems', 'poem'); mk(c, 'c0', 'Table of Contents', ''); mk(c, 'c1', 'Poem 1', 'At low water the road comes up'); mk(c, 'c2', 'Poem 2', 'It keeps the hour and the hand');
      const l = doc('The Long One'); ${Array.from({ length: 10 }, (_, k) => `mk(l, 'l${k}', 'Part ${k + 1}', ${J(long(k + 1))});`).join(' ')}
      return W.wrizoFlushNow(); })()`);
    const W = '[data-export-window]';
    const open = async (page) => {
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'a new document', timeout: 30000 });
      await ev(`localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); location.hash = '#/page/${page}'; null`);
      if (!(await until(`location.hash.includes('/page/${page}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, page, 45000))) unreached.push(`page ${page}`);
      await sleep(1500);
      await app.keyCombo('e', { shift: true }); await sleep(900);
      if (!(await until(`!!document.querySelector('${W} [data-export-way="docx"]')`, 'the window', 15000))) unreached.push(`window ${page}`);
    };
    // the sheet's own words, its spaces made one
    const sheet = async (way) => {
      await press(`${W} [data-export-way="${way}"] .wz-export-pick`, 900);
      if (!(await until(`!!document.querySelector('${W} [data-export-sheet="${way}"]')`, `the ${way} sheet`, 15000))) { unreached.push(`sheet ${way}`); return ''; }
      await sleep(900);
      return ev(`document.querySelector('${W} [data-export-sheet="${way}"]').textContent.replace(/\\s+/g, ' ')`);
    };
    const inOrder = (text, list) => { let at = -1; return list.every((s) => { const i = text.indexOf(s, at + 1); if (i < 0) return false; at = i; return true; }); };

    await open('a0');
    for (const [k, way] of WAYS.entries()) {
      const t = await sheet(way);
      ok(`SH${k + 1} [${way}] the sheet holds all three ticked Sections, in order`, inOrder(t, THREE), t.slice(0, 400));
    }
    // the second unticked, by her own box
    const unticked = await ev(`(() => { const box = document.querySelector('${W} [data-export-part="a1"] input'); if (!box) return false; box.click(); return true; })()`);
    await sleep(900);
    const five = { docx: await sheet('docx'), md: await sheet('md') };
    ok('SH5 only as many as are ticked: the second unticked, the first and third stand in the sheet (Word and Markdown)', unticked && Object.values(five).every((t) => inOrder(t, [THREE[0], THREE[2]]) && !t.includes(THREE[1])), { unticked, docx: five.docx.slice(0, 300), md: five.md.slice(0, 300) });
    await ev(`document.querySelector('${W} [data-export-part="a1"] input')?.click(); null`);
    await sleep(600);

    await open('c1');
    const six = {};
    for (const way of ['docx', 'html', 'md', 'txt']) six[way] = await sheet(way);
    const listed = (t) => inOrder(t, ['At low water the road comes up', 'It keeps the hour and the hand', 'At low water the road comes up', 'It keeps the hour and the hand']);
    ok('SH6 a Contents first shows its list with both names, and the poems follow it (all four ways)', Object.values(six).every(listed), Object.fromEntries(Object.entries(six).map(([k, v]) => [k, v.slice(0, 260)])));

    await open('l0');
    const seven = {};
    for (const way of WAYS) seven[way] = await sheet(way);
    ok('SH7 a long book: the sheet is filled from the beginning and stops before its tenth Section (all four ways)', Object.values(seven).every((t) => t.includes('Mark1x') && t.includes('Mark3x') && !t.includes('Mark10x')), Object.fromEntries(Object.entries(seven).map(([k, v]) => [k, { n: v.length, marks: Array.from({ length: 10 }, (_, i) => (v.includes(`Mark${i + 1}x`) ? i + 1 : 0)).filter(Boolean) }])));
    ok('SH0 every sheet was reached', unreached.length === 0, unreached);
  });
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`EXPORT-SHEET-WHOLE-LIVE-DEC27 VERIFY: ${fails || count !== 8 ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails || count !== 8 ? 1 : 0;
