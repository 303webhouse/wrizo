// TELEVISION SAYS ITS ACTS (FIX; Fable, Dec 27, 5:30 am, item 4: the act's own name in capitals, centered and underlined at its head, END OF ACT ONE at its foot; the same for Cold
// Open, Teaser and Tag). A TV half hour: Cold Open, Act One, Act Two, Tag; she typed ACT TWO herself at Act Two's head.
//   A1  her Page: each act's name at the head of its sheet and END OF ... at its foot, centered and underlined, her lines between
//   A2  a name she typed herself is not said twice
//   A3  her Page's count, the Export window's and the PDF's sheets agree, and the preview underlines the act's lines
//   A4  the Fountain file says them centered and underlined, the Final Draft file as New Act and End of Act
//   A5  a film says no acts
// Red on 608af58d0. Run: node scripts/harness/fix-tv-acts-dec27.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };

const LINE = 'She waits by the window and counts the boats as they come in, one after another.';
const script = (id, mark, scenes, typed) => ({ v: 1, scenes: [...(typed ? [{ id: `${id}-t`, heading: { id: `${id}-t`, t: 'action', text: typed }, body: [] }] : []), ...Array.from({ length: scenes }, (_, s) => ({ id: `${id}-s${s}`, heading: { id: `${id}-s${s}`, t: 'scene', text: `INT. ${mark} ${s + 1} - DAY` }, body: [0, 1, 2].map((a) => ({ id: `${id}-s${s}a${a}`, t: 'action', text: LINE })) }))] });   // (what she types before her first scene is a line of its own, first of all: it stood after the scene's heading here, which is another place. Fable, Dec 30)
// she typed ACT TWO herself: a heading of its own before her first scene
const SHOW = [['v1', 'Cold Open', 'ECHO', 1], ['v2', 'Act One', 'FOXTROT', 2], ['v3', 'Act Two', 'GOLF', 6, 'ACT TWO'], ['v4', 'Tag', 'HOTEL', 1]];
const FILM = [['m1', 'Act One', 'ALPHA', 1], ['m2', 'Act Two A', 'BRAVO', 1], ['m3', 'Act Two B', 'CHARLIE', 1], ['m4', 'Act Three', 'DELTA', 1]];

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, t = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout: t }); return true; } catch { return false; } };
    const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    await app.emulateDpr(1, 1366, 900); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9'); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null, '', '/?reorg=1#/'); true");
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 30000);
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Salt Road');
      for (const [name, rows] of ${J([['The Ferry', SHOW], ['The Channel', FILM]])}) {
        const p = W.wrizoCreateProject(name, 'creative'); W.wrizoSetProjectDrawer(p.id, d.id);
        rows.forEach(([id, part, mark], i) => W.wrizoCreateJournalPage({ id, text: mark, pageType: 'script', createdAt: '2026-04-01T00:00:0' + i + '.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
      }
      const script = ${script.toString().replace(/LINE/g, J(LINE))};
      for (const [id, part, mark, scenes, typed] of ${J([...SHOW, ...FILM])}) W.wrizoPatchEntry(id, { script: script(id, mark, scenes, typed), pageSettings: { name: part, level: 0 } });
      W.wrizoFlushNow(); return true; })()`);
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; true`); await soft(`!!document.querySelector('.script-sheet [data-doc-index]') && !!document.querySelector('[data-script-foot]')`, 20000); await sleep(1500); };
    const page = () => ev(`(() => { const nums = (document.querySelector('[data-script-foot]')?.textContent.match(/\\d+/g) ?? []).map(Number);
      const sheets = [...document.querySelectorAll('.script-sheet')];
      const lines = sheets.map((s) => [...s.children].filter((c) => !c.classList.contains('script-page-number') && c.textContent.trim()).map((c) => c.textContent.trim()));
      const act = [...document.querySelectorAll('.script-sheet [data-furniture="act"]')].map((e) => { const cs = getComputedStyle(e), r = e.getBoundingClientRect(), s = e.closest('.script-sheet'), sr = s.getBoundingClientRect(), pad = getComputedStyle(s);
        const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect(); const left = sr.left + parseFloat(pad.paddingLeft), right = sr.right - parseFloat(pad.paddingRight);
        return { text: e.textContent, under: cs.textDecorationLine.includes('underline'), off: Math.round(Math.abs((t.left + t.right) / 2 - (left + right) / 2)) }; });
      return { total: nums[nums.length - 1] ?? null, first: lines[0]?.[0] ?? null, last: lines.length ? lines[lines.length - 1][lines[lines.length - 1].length - 1] : null, act, said: lines.flat().filter((l) => /^(END OF )?(COLD OPEN|ACT ONE|ACT TWO|TAG)$/.test(l)) }; })()`);

    await open('v2'); const one = await page(); await shot('tv-act-one');
    await open('v1'); const cold = await page();
    await open('v4'); const tag = await page();
    const says = (p, name) => p.first === name && p.last === `END OF ${name}` && p.act.length === 2 && p.act.every((a) => a.under && a.off <= 3);
    ok('A1 each act says its name at its head and END OF at its foot, centered and underlined', says(one, 'ACT ONE') && says(cold, 'COLD OPEN') && says(tag, 'TAG'), { one, cold, tag });
    await open('v3'); const two = await page(); await shot('tv-act-two-typed');
    ok('A2 the name she typed herself is not said twice', two.said.filter((l) => l === 'ACT TWO').length === 1 && two.said.includes('END OF ACT TWO'), two);

    // A3: the count, the window, the PDF
    await ev("window.__blobs = []; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (x) => { window.__blobs.push(x); return make(x); }; true");
    await app.keyCombo('e', { shift: true }); await sleep(900);
    await soft("!!document.querySelector('[data-export-window] [data-export-sheet=\"pdf\"] text')", 30000); await sleep(700);
    const w = await ev(`(() => { const d = document.querySelector('[data-export-window]'), s = d?.querySelector('[data-export-sheet="pdf"]'); return { says: d?.textContent ?? '', rules: s ? s.querySelectorAll('line').length : -1, sheet: s ? [...s.querySelectorAll('text')].map((t) => t.textContent).join(' | ') : '' }; })()`);
    await shot('tv-export-window');
    await ev("window.__blobs.length = 0; document.querySelector('[data-export-quick=\"pdf-script\"]')?.click(); true");
    await soft("window.__blobs.some((x) => x.type.startsWith('application/pdf'))", 40000);
    const sheets = await ev("(async () => { const x = window.__blobs.filter((q) => q.type.startsWith('application/pdf')).pop(); if (!x) return -1; return (new TextDecoder('latin1').decode(await x.arrayBuffer()).match(/\\/Type \\/Page\\b(?!s)/g) ?? []).length; })()");
    const counted = Number((w.says.match(/(\d+) pages/i) ?? [])[1]);
    ok('A3 her Page, the Export window and the PDF count the same sheets, and the preview underlines the act\'s lines', two.total > 4 && counted === two.total && sheets === two.total && w.sheet.includes('COLD OPEN') && w.sheet.includes('END OF COLD OPEN') && w.rules >= 2, { total: two.total, counted, sheets, rules: w.rules, sheet: w.sheet.slice(0, 300) });

    // A4: the two text files
    const file = async (way) => { await ev(`window.__blobs.length = 0; document.querySelector('[data-export-way="${way}"] .wz-export-pick')?.click(); true`); await sleep(900); await ev(`document.querySelector('[data-export-quick="${way}"]')?.click(); true`); await soft('window.__blobs.length > 0', 20000); return ev('(async () => (window.__blobs.length ? await window.__blobs[window.__blobs.length - 1].text() : ""))()'); };
    const fountain = await file('fountain'), fdx = await file('fdx');
    ok('A4 the Fountain file says them centered and underlined, the Final Draft file as New Act and End of Act', fountain.includes('> _COLD OPEN_ <') && fountain.includes('> _END OF ACT ONE_ <') && /Type="New Act"[^>]*>\s*<Text[^>]*>ACT ONE</.test(fdx) && /Type="End of Act"[^>]*>\s*<Text[^>]*>END OF TAG</.test(fdx) && (fdx.match(/>ACT TWO</g) ?? []).length === 1, { fountain: fountain.slice(0, 300), fdx: fdx.slice(0, 500) });
    await app.keyCombo('Escape'); await sleep(700);

    await open('m1'); const film = await page();
    ok('A5 a film says no acts', film.act.length === 0 && film.said.length === 0, film);
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-TV-ACTS-DEC27 VERIFY: ${fails || checks.length < 5 ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails || checks.length < 5 ? 1 : 0);
