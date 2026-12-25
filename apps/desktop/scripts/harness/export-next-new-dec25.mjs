// HER NEXT NEW IS A NEW PAGE (EXPORT, found on Fable's walk, Dec 25: a new writer's first Page, then New → Paper with no reload, left the first Page on screen
// and took the paper's words into it). A Page born where it was begun corrects its address without telling the router, so the next New arrived at the same
// route and nothing was mounted afresh.
//   NN1  her first words are a row, and the address names it
//   NN2  New → Paper, no reload: an empty Page on screen
//   NN3  what she types there is a second row, and the first is as she left it
//   NN4  New → Blank after that one: a third Page, the two before unchanged
//   NN5  New → Script: an empty screenplay, not the prose she was on
//   NN6  New → Script after a written script: an empty one, the written one unchanged
//   NN7  and after a reload every row holds what it held
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

const FIRST = 'The first Page is about the sea, and it is written fast enough that not one key of it may be lost. ';
const PAPER = 'The paper is about the hill. ';
const THIRD = 'A third thing, about the road. ';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const press = async (sel, wait = 900) => { let p = null; for (let i = 0; i < 25 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
    // a new Page begins in Free Write, where the X (its name: Leave Free Write) is her way to the rail
    const leaveFree = async () => {
      await app.mouseMove(683, 700); await sleep(300); await app.mouseMove(730, 690); await sleep(900);
      const p = await ev("(() => { const b = [...document.querySelectorAll('button[aria-label]')].find((x) => /^Leave /.test(x.getAttribute('aria-label')) && x.getClientRects().length); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await sleep(60); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(2000);
      return true;
    };
    const openNew = async () => {
      await leaveFree();
      if (!(await at('[data-new="window"]'))) await press('[data-reorg-rail] [data-category="reorg-docs"]');
      return (await press('[data-new="window"]')) && !!(await at('[data-new-window]'));
    };
    const rows = () => ev("(() => { window.wrizoFlushNow?.(); let all = []; try { all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); } catch {} return all.filter((e) => !e.deletedAt && e.pageType !== 'board').map((e) => ({ id: e.id, type: e.pageType ?? null, text: e.text || '', script: (e.script?.scenes ?? []).flatMap((s) => [s.heading, ...s.body].filter(Boolean)).map((x) => x.text).join(' | ') })); })()");
    const waitRow = async (has) => { for (let i = 0; i < 40; i += 1) { const all = await rows(); if (all.some(has)) return all; await sleep(150); } return rows(); };
    const shown = () => ev("(() => { const e = [...document.querySelectorAll('.forward-only-editor')].find((x) => x.getClientRects().length); const s = [...document.querySelectorAll('.script-el')].filter((x) => x.getClientRects().length); return { hash: location.hash, prose: e ? (e.innerText || '').replace(/\\u200b/g, '').trim() : null, script: s.map((x) => (x.innerText || '').trim()).join(' | ') || (s.length ? '' : null) }; })()");

    for (const look of ['machina', 'plateau']) {
      const tag = `[${look} 1366]`;
      try {
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/journal');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null`);
        await app.reload();
        await sleep(1500);
        await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); null`);
        await app.goto('/page/new');
        await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'an unborn Page' });
        await sleep(600);
        await press('.forward-only-editor', 300);
        await app.typeKeys(FIRST);
        let all = await waitRow((r) => r.text === FIRST);
        const first = all.find((r) => r.text === FIRST);
        const s1 = await shown();
        ok(`${tag} NN1 her first words are a row, and the address names it`, !!first && s1.hash === `#/page/${first?.id}`, { s1, rows: all });

        const opened = await openNew();
        const pressed = opened && await press('[data-new-tile="paper"]', 2000);
        const s2 = await shown();
        ok(`${tag} NN2 New → Paper with no reload: an empty Page on screen`, pressed && s2.prose === '', { opened, pressed, s2 });
        await press('.forward-only-editor', 300);
        await app.typeKeys(PAPER);
        all = await waitRow((r) => r.text.includes('about the hill'));
        ok(`${tag} NN3 what she types there is a second row, and the first is as she left it`, all.length === 2 && all.find((r) => r.id === first?.id)?.text === FIRST && all.some((r) => r.id !== first?.id && r.text === PAPER), all);

        const opened3 = await openNew();
        const pressed3 = opened3 && await press('[data-new-tile="blank"]', 2000);
        const s3 = await shown();
        await press('.forward-only-editor', 300);
        await app.typeKeys(THIRD);
        all = await waitRow((r) => r.text.includes('about the road'));
        ok(`${tag} NN4 New → Blank after that one: a third Page, the two before unchanged`, pressed3 && s3.prose === '' && all.length === 3 && all.some((r) => r.text === THIRD) && all.some((r) => r.text === FIRST) && all.some((r) => r.text === PAPER), { s3, rows: all });

        const opened4 = await openNew();
        const pressed4 = opened4 && await press('[data-new-tile="script"]', 2500);
        const s4 = await shown();
        ok(`${tag} NN5 New → Script: an empty screenplay, not the prose she was on`, pressed4 && s4.script !== null && s4.script === '' && s4.prose === null, { s4 });
        await press('.script-el', 300);
        await app.typeKeys('int. kitchen - day');
        await app.key('Enter');
        await app.typeKeys('The kettle ticks.');
        all = await waitRow((r) => r.script.includes('kettle'));
        const written = all.find((r) => r.script.includes('kettle'));
        const opened5 = await openNew();
        const pressed5 = opened5 && await press('[data-new-tile="script"]', 2500);
        const s5 = await shown();
        const after = await rows();
        ok(`${tag} NN6 New → Script after a written script: an empty one, the written one unchanged`, !!written && pressed5 && s5.script === '' && after.find((r) => r.id === written?.id)?.script === written?.script, { s5, written, after });

        await app.reload();
        await sleep(1500);
        const kept = await rows();
        ok(`${tag} NN7 after a reload every row holds what it held`, kept.length === after.length && after.every((r) => kept.some((k) => k.id === r.id && k.text === r.text && k.script === r.script)), { after, kept });
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  }, { label: 'export-next-new-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-NEXT-NEW-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
