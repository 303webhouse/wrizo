// A PRESET'S HEADLINE IS A HEADLINE (Fable, Dec 26; components/ForwardOnlyEditor.tsx asHeadline, reorg/sectionAskHere.ts headlineHere). A blogger's walk: a Blog Post's first Section is called Headline, and what she wrote there went to her web page as one more line of plain text.
//   HL1  a Blog Post by Find: its Headline asks its question in a headline's size; her first letter is Heading 1, the caret stays after it, and the words she goes on to type follow; the line under it is plain
//   HL2  one Ctrl + Z after the first letter gives the letter back plain, and it stays plain as she goes on; emptied and begun again, it is a headline again, and the question had come back between
//   HL3  no other Section of hers does it: Introduction, a Headline she named on a Page of her own, Free Write
//   HL4  a Press Release's Headline does it too, and so do words that come in at once (dictated, or put in by a tool)
//   HL5  the files: Word has it as Heading 1, the web page as <h1>, Markdown as "# "; its name, Headline, is in none of them, and the Page is called by its words
//   HL6  what the app sets by itself out of what she has just typed (a dash out of two hyphens, a list out of "1. ", a headline), undone: her caret stands after her own words and the next ones follow them. It stood where the change had been: Ctrl + Z for the hyphens, and her next word went into the middle of the last
// Red without it: HL1, HL2, HL4, HL5, HL6. Run: node scripts/harness/headline-dec26.mjs (from apps/desktop; Actions or the box).
import zlib from 'node:zlib';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1400)}`}`); };
const AT = '2026-04-01T00:00:00.000Z', SAID = 'I kept a tide log for a year';
function unzip(buf) {
  let e = buf.length - 22; while (e > 0 && buf.readUInt32LE(e) !== 0x06054b50) e -= 1;
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i += 1) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), at = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl), start = at + 30 + buf.readUInt16LE(at + 26) + buf.readUInt16LE(at + 28), data = buf.subarray(start, start + size);
    out[name] = (method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data)).toString('utf8'); p += 46 + nl + xl + cl;
  }
  return out;
}

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const key = async (k, code, n, modifiers = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers }); };
    const press = async (sel, wait = 350) => { await ev(`document.querySelector(${J(sel)})?.click()`); await sleep(wait); };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.wz-ink-sheet') && !document.querySelector('.wz-splash')`, 'the Page', 30000); await sleep(900); };
    const inHand = () => ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()");
    // the lines as she sees them: [is it Heading 1, its size over the Page's own, its words]; and where her caret is, in letters she can see from the start
    const lines = () => ev(`(() => { const ed = document.querySelector('.forward-only-editor'), base = parseFloat(getComputedStyle(ed).fontSize), s = getSelection(), rows = [...ed.querySelectorAll('.wz-row')].map((r) => { const h = r.querySelector('.md-h1'), clean = [...r.querySelectorAll('.md-mark')].reduce((t, m) => t.replace(m.textContent, ''), r.textContent); return [!!h, h ? Math.round(parseFloat(getComputedStyle(h).fontSize) / base * 10) / 10 : 1, clean]; });
      let at = null; if (s.rangeCount && ed.contains(s.anchorNode)) { const g = document.createRange(); g.setStart(ed, 0); g.setEnd(s.anchorNode, s.anchorOffset); const box = document.createElement('div'); box.append(g.cloneContents()); box.querySelectorAll('.md-mark').forEach((m) => m.remove()); at = box.textContent.length; }
      return { rows, at }; })()`);
    const asked = () => ev("(() => { const e = document.querySelector('[data-section-ask]'); return e ? [e.textContent, !!e.querySelector('.md-h1')] : null; })()");
    const find = async (words) => { await go('lo'); await app.keyCombo('k'); await sleep(400); await app.typeKeys(words); await sleep(700); await ev(`[...document.querySelectorAll('[data-find-row]')].find((e) => /^preset/.test(e.dataset.findRow) && e.innerText.trim().toLowerCase().startsWith(${J(words)}))?.click()`); await until("/Section 1 of \\d/.test(document.body.innerText)", words); await sleep(1500); return ev("location.hash.split('/').pop()"); };
    const file = async (way) => {
      await ev(`(() => { window.__b = []; if (window.__spy) return null; window.__spy = 1; HTMLAnchorElement.prototype.click = function () {}; const real = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { if (b instanceof Blob) window.__b.push(b); return real(b); }; return null; })()`);
      await press(`[data-export-way="${way}"] .wz-export-pick`, 1200); await press('[data-export-window] [data-export-go]', 400); if (!(await until('window.__b.length > 0', 'the file'))) return null;
      const b64 = await ev("(async () => { const u = new Uint8Array(await window.__b.pop().arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); })()");
      return Buffer.from(b64, 'base64');
    };

    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); null"); await ready();
    await ev(`(() => { const W = window; for (const id of ['lo', 'own', 'fw']) { W.wrizoCreateJournalPage({ id, text: '', createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-' + id, id === 'fw' ? 'journal' : 'drafting'); } W.wrizoPatchEntry('own', { pageSettings: { name: 'Headline' } }); return W.wrizoFlushNow(); })()`); await ready();

    const post = await find('blog post'), ask = await asked(); await inHand();
    await app.typeKeys('I'); await sleep(250); const one = await lines(); await app.typeKeys(SAID.slice(1)); await sleep(250); const all = await lines();
    await key('Enter', 'Enter', 13); await app.typeKeys('A line under it'); await sleep(300); const two = await lines(); await sleep(2700);
    const kept = await ev(`window.wrizoPublish.read(${J(post)}).parts[0].md`);
    ok('HL1 her first letter in a Blog Post\'s Headline is a headline, and the words go on from it', J(ask) === J(['What would make you stop and read this?', true]) && J(one) === J({ rows: [[true, 1.6, 'I']], at: 1 }) && J(all) === J({ rows: [[true, 1.6, SAID]], at: SAID.length }) && two.rows.length === 2 && two.rows[0][0] && !two.rows[1][0] && two.rows[1][2] === 'A line under it' && kept.startsWith(`# ${SAID}\n`), { ask, one, all, two, kept });

    const again = await find('blog post'); await inHand(); await app.typeKeys('W'); await sleep(250); await key('z', 'KeyZ', 90, 2); await sleep(250); const plain = await lines(); await app.typeKeys('hy I'); await sleep(250); const on = await lines();
    await key('a', 'KeyA', 65, 2); await key('Delete', 'Delete', 46); await sleep(400); const bare = await asked(); await app.typeKeys('Why'); await sleep(250); const back = await lines();
    ok('HL2 one Undo gives the letter back plain and it stays plain; emptied, it asks again, and what she begins is a headline again', again !== post && J(plain.rows) === J([[false, 1, 'W']]) && J(on.rows) === J([[false, 1, 'Why I']]) && bare?.[0] === ask?.[0] && back.rows[0][0] && back.rows[0][2] === 'Why', { plain, on, bare, back });

    const ids = await ev(`window.wrizoPublish.read(${J(post)}).parts.map((p) => [p.id, p.name])`), none = {};
    for (const [k, id] of [['Introduction', ids[1][0]], ['own', 'own'], ['fw', 'fw']]) { await go(id); await inHand(); await app.typeKeys('In January'); await sleep(400); none[k] = (await lines()).rows; }
    ok('HL3 no other Section does it, nor a Headline on a Page of her own, nor Free Write', ids[1][1] === 'Introduction' && none.Introduction[0]?.[2] === 'In January' && Object.values(none).every((r) => r.every(([h]) => !h)), { ids, none });

    // SUPERSEDED (PRESETS-B, Dec 27: the receiver's first lines, the Headline, curly names; Fable, Dec 27, 3:45 and 4:05). As it stood:
    //> await find('press release'); await inHand(); await app.typeKeys('The gauge'); await sleep(300); const press1 = await lines();
    await find('press release'); const prHead = await ev("window.wrizoPublish.read(location.hash.split('/').pop().split('?')[0])?.parts.find((p) => p.name === 'Headline')?.id ?? null"); if (prHead) await go(prHead); await inHand(); await app.typeKeys('The gauge'); await sleep(300); const press1 = await lines();   // (it opens on For Immediate Release now)
    await find('feature'); await inHand();
    await ev(`document.execCommand('insertText', false, ${J(SAID)}); null`); await sleep(400); const put = await lines();
    ok("HL4 a Press Release's Headline too, and words that come in at once", press1.rows[0][0] && press1.rows[0][2] === 'The gauge' && put.rows[0][0] && put.rows[0][2] === SAID && put.at === SAID.length, { press1, put });

    await ev("(() => { window.wrizoCreateJournalPage({ id: 'da', text: '', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-da', 'drafting'); return window.wrizoFlushNow(); })()"); await go('da'); await inHand();
    // SUCCESSOR (FIX, Jan 1: Nick, Jan 1: the long dash comes at the first letter after two hyphens, and one Undo right then gives the hyphens back; typed on, Undo takes the later letters first). The old line:
    //> await app.typeKeys('Hello--world '); await sleep(250); const dash = (await lines()).rows[0]?.[2]; await key('z', 'KeyZ', 90, 2); await sleep(250); await app.typeKeys('again'); await sleep(250); const hyphens = await lines();
    await app.typeKeys('Hello--w'); await sleep(250); const dash = (await lines()).rows[0]?.[2]; await key('z', 'KeyZ', 90, 2); await sleep(250); await app.typeKeys('orld again'); await sleep(250); const hyphens = await lines();
    await key('Enter', 'Enter', 13); await app.typeKeys('1. '); await sleep(250); const list = await ev("!!document.querySelector('.forward-only-editor').innerHTML.match(/md-(list|num|ol)|wz-num|data-num/)"); await key('z', 'KeyZ', 90, 2); await sleep(250); await app.typeKeys('May'); await sleep(250); const typed = await lines();
    // SUCCESSOR (FIX, Jan 1: Nick, Jan 1: the long dash comes at the first letter after two hyphens, and one Undo right then gives the hyphens back; typed on, Undo takes the later letters first). The old line:
    //> ok('HL6 a dash and a list, undone: she goes on after her own words', dash === 'Hello\u2014world ' && J(hyphens) === J({ rows: [[false, 1, 'Hello--world again']], at: 18 }) && typed.rows[1]?.[2] === '1. May', { dash, hyphens, list, typed });
    ok('HL6 a dash and a list, undone: she goes on after her own words', dash === 'Hello\u2014w' && J(hyphens) === J({ rows: [[false, 1, 'Hello--world again']], at: 18 }) && typed.rows[1]?.[2] === '1. May', { dash, hyphens, list, typed });

    await go(ids[1][0]); await sleep(300); await app.keyCombo('e', { shift: true }); await until("!!document.querySelector('[data-export-window] [data-export-format]')", 'the window', 10000); await sleep(600);
    const docx = unzip(await file('docx'))['word/document.xml'] ?? '', html = (await file('html'))?.toString('utf8') ?? '', md = (await file('md'))?.toString('utf8') ?? '', called = await ev("document.querySelector('[data-export-window]').innerText");
    const p1 = (docx.match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []).find((p) => p.includes(SAID)) ?? '';
    ok('HL5 Word has it as Heading 1, the web page as a first heading, Markdown with its mark, and none prints the name Headline', /w:pStyle w:val="Heading1"/.test(p1) && new RegExp(`<h1[^>]*>[^<]*${SAID}`).test(html) && md.includes(`# ${SAID}`) && ![docx, html, md].some((t) => />Headline<|^#* ?Headline$/m.test(t)) && called.toLowerCase().includes(SAID.toLowerCase()), { p1: p1.slice(0, 300), html: html.slice(html.indexOf('<body'), html.indexOf('<body') + 300), md: md.slice(0, 160), called: called.slice(0, 160) });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 500)); }
const pass = !fails && count === EXPECTED;
console.log(`\nHEADLINE-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
