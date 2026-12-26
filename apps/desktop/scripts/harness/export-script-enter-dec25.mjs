// ENTER TAKES WHAT IS OFFERED AND GOES ON (EXPORT, found on Fable's walk, Dec 25: she typed "ma" on a name line, Enter took MARA and stayed there, so the
// speech she typed next joined the name and "MARAIs that hers?" went out in her files. Fable, the same day: Enter goes on as it does on a finished line,
// wherever the line is finished by it; after INT. or a place it stays, since more of that line is to come; Tab takes it and stays, everywhere.)
//   E1  a name: she is on the speech, and what she types there is speech, on the screen and in what is stored
//   E2  Tab takes the name and stays
//   E3  an extension, E4 a time of day, E5 a transition: taken, and on to the next line
//   E6  INT./EXT. and E7 a place: taken, and she stays on the heading
//   E8  her own whole name (SAM) leads the list where a longer one (SAMANTHA) begins the same way, so Enter gives her speech to SAM
//   E9  the arrow down and Enter give it to SAMANTHA, and go on
// the looks as they are released are set before the harness is read
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

// every case has a page of its own: the same nine lines, and one empty line of the kind it is about
const PAGES = { name: 'character', tab: 'character', ext: 'character', tod: 'scene', tran: 'transition', open: 'scene', place: 'scene', own: 'character', longer: 'character' };
const LAST = 9;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2 }; })()`);
    const press = async (sel, wait = 500) => { let p = null; for (let i = 0; i < 25 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(120); p = (await at(sel)) || p; await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    const state = () => ev(`(() => {
      const a = document.querySelector('.script-el-active'); if (!a) return null;
      const i = Number(a.getAttribute('data-doc-index')); const p = document.querySelector('.script-el[data-doc-index="' + (i - 1) + '"]');
      return { at: i, type: a.getAttribute('data-type'), text: a.textContent, before: p ? { type: p.getAttribute('data-type'), text: p.textContent } : null,
        list: [...document.querySelectorAll('.script-autocomplete-opt')].map((o) => o.textContent) };
    })()`);
    const stored = (id) => ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)});
      return e && e.script ? e.script.scenes.flatMap((s) => [s.heading, ...s.body]).map((l) => [l.t, l.text]) : null; })()`);

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/journal');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window; const el = (id, t, text) => ({ id, t, text });
      let n = 0;
      for (const [key, kind] of Object.entries(${J(PAGES)})) {
        const id = 'en-' + key, p = id + '-';
        const els = [el(p + 'h', 'scene', 'INT. KITCHEN - DAY'), el(p + 'a', 'action', 'Morning.'), el(p + 'c', 'character', 'MARA'), el(p + 'd', 'dialogue', 'Is that hers?'),
          el(p + 's', 'character', 'SAM'), el(p + 'sd', 'dialogue', 'No.'), el(p + 't', 'character', 'SAMANTHA'), el(p + 'td', 'dialogue', 'Yes.'), el(p + 'b', 'action', 'They wait.'), el(p + 'x', kind, '')];
        W.wrizoCreateJournalPage({ id, text: els.map((e) => e.text).filter(Boolean).join('\\n\\n'), source: 'page', origin: 'loose', pageType: 'script', createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z' });
        W.wrizoPatchEntry(id, { script: { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] } });
      }
      W.wrizoFlushNow(); return null; })()`);

    // open the case's page, stand on its empty line, type, and say what she sees before the key
    const ready = async (key, typed) => {
      const id = 'en-' + key;
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
      await app.reload();
      await app.waitFor(`!!document.querySelector('.script-el[data-doc-index="${LAST}"]') && !document.querySelector('.wz-splash')`, { label: id, timeout: 30000 });
      await sleep(900);
      await press(`.script-el[data-doc-index="${LAST}"]`);
      await app.typeKeys(typed);
      await sleep(350);
      return state();
    };
    const press1 = async (k) => { await app.key(k); await sleep(500); return state(); };
    const one = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name} ran to its end`, false, String(e).slice(0, 300)); } };

    await one('E1', async () => {
      const b = await ready('name', 'ma');
      ok('E1 control: on a name line "ma" offers MARA', !!b && b.at === LAST && b.type === 'character' && J(b.list) === J(['MARA']), b);
      const a = await press1('Enter');
      ok('E1 Enter takes MARA and she is on the speech, under the name', !!a && a.type === 'dialogue' && a.text === '' && !!a.before && a.before.type === 'character' && a.before.text === 'MARA', a);
      await app.typeKeys('Whose is it?'); await sleep(350);
      const s = await state();
      ok('E1 what she types next is speech, not part of the name', !!s && s.type === 'dialogue' && s.text === 'Whose is it?' && !!s.before && s.before.text === 'MARA', s);
      await sleep(2600);   // past the script's autosave
      const kept = await stored('en-name');
      ok('E1 it is stored so: MARA, then her words as speech', !!kept && J(kept.slice(LAST)) === J([['character', 'MARA'], ['dialogue', 'Whose is it?']]), kept && kept.slice(LAST - 1));
    });

    await one('E2', async () => {
      const b = await ready('tab', 'ma');
      const a = await press1('Tab');
      ok('E2 Tab takes MARA and stays on the name line', !!b && J(b.list) === J(['MARA']) && !!a && a.at === LAST && a.type === 'character' && a.text === 'MARA' && a.list.length === 0, { b, a });
    });

    await one('E3', async () => {
      const b = await ready('ext', 'mara(v');
      const a = await press1('Enter');
      ok('E3 an extension: V.O. is taken and she is on the speech', !!b && J(b.list) === J(['V.O.']) && !!a && a.type === 'dialogue' && a.text === '' && !!a.before && /^MARA ?\(V\.O\.\)$/.test(a.before.text), { b, a });
    });

    await one('E4', async () => {
      const b = await ready('tod', 'int. kitchen - d');
      const a = await press1('Enter');
      ok('E4 a time of day: DAY is taken, the heading is finished and she is on the action under it', !!b && J(b.list) === J(['DAY']) && !!a && a.type === 'action' && a.text === '' && !!a.before && a.before.type === 'scene' && a.before.text === 'INT. KITCHEN - DAY', { b, a });
    });

    await one('E5', async () => {
      const b = await ready('tran', 'cut');
      const a = await press1('Enter');
      ok('E5 a transition: CUT TO: is taken and she is on the next heading', !!b && J(b.list) === J(['CUT TO:']) && !!a && a.type === 'scene' && a.text === '' && !!a.before && a.before.type === 'transition' && a.before.text === 'CUT TO:', { b, a });
    });

    await one('E6', async () => {
      const b = await ready('open', 'ex');
      const a = await press1('Enter');
      ok('E6 EXT. is taken and she stays on the heading, for the place', !!b && J(b.list) === J(['EXT.']) && !!a && a.at === LAST && a.type === 'scene' && a.text.trim() === 'EXT.', { b, a });
    });

    await one('E7', async () => {
      const b = await ready('place', 'int. kit');
      const a = await press1('Enter');
      ok('E7 a place is taken and she stays on the heading, the times of day offered', !!b && J(b.list) === J(['KITCHEN']) && !!a && a.at === LAST && a.type === 'scene' && a.text === 'int. KITCHEN - ' && a.list.includes('DAY'), { b, a });
    });

    await one('E8', async () => {
      const b = await ready('own', 'sam');
      ok('E8 where SAM and SAMANTHA both speak, "sam" offers SAM first', !!b && J(b.list) === J(['SAM', 'SAMANTHA']), b);
      const a = await press1('Enter');
      ok('E8 Enter gives the speech to SAM, not to the longer name', !!a && a.type === 'dialogue' && !!a.before && a.before.type === 'character' && /^SAM( \(|$)/.test(a.before.text), a);
    });

    await one('E9', async () => {
      await ready('longer', 'sam');
      await press1('ArrowDown');
      const a = await press1('Enter');
      ok('E9 the arrow down and Enter give it to SAMANTHA, and she is on the speech', !!a && a.type === 'dialogue' && !!a.before && /^SAMANTHA( \(|$)/.test(a.before.text), a);
    });
  }, { label: 'export-script-enter-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-SCRIPT-ENTER-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
