// TRUST: the Outline shows her words, not what typing stores (Fable, Dec 10, 2:40 pm: for every writer, every theme, no switch). The fault is older than notes. Red first.
//   in Arbor (day, read back), Flux and Machina, with the notes switch OFF:
//   S  a row shows no stored backslash and no formatting mark, in the title or the text beside it
//   L  looking at a row and leaving writes nothing
//   E  a changed title keeps her bold, and a sign she types stays a sign
//   C  clearing a bold title leaves no lone mark
Object.assign(process.env, { WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const B = String.fromCharCode(92);
const NL = String.fromCharCode(10);
const SIGNS = `${B}#gate ${B}[ ${B}] third thing${NL}and a ${B}# in the rest`;
const card = (id, text, y) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.22, h: 0.12, z: 1 });
const CARDS = [card('o-a', SIGNS, 0.05), card('o-b', '**bold** word', 0.3), card('o-c', `**all bold**${NL}text under it`, 0.55)];
const IDS = CARDS.map((c) => c.id);

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const stored = async () => {
      await sleep(2400);   // a Board saves its Cards on a delay (as notes-walk-mends waits it out)
      return ev(`window.wrizoFlushNow(); (() => { const b = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'o-board') || {}).boxes || []; return ${J(IDS)}.map((id) => b.find((x) => x.id === id)?.text ?? null); })()`);
    };
    const rows = () => ev(`(() => Object.fromEntries(${J(IDS)}.map((id) => { const r = document.querySelector('[data-outline-row="' + id + '"]'); return [id, { title: r?.querySelector('input')?.value ?? null, body: r?.querySelector('.board-outline-body')?.textContent ?? null }]; })))()`);
    const rename = async (id, value) => { await ev(`(() => { const i = document.querySelector('[data-outline-input="${id}"]'); i.focus(); i.value = ${J(value)}; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); })()`); await sleep(500); };

    for (const [theme, T] of [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']]) {
      await app.emulateDpr(1, 1400, 900);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','5'); null`);
      await ev("history.replaceState(null, '', '/?notes=0#/'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", { label: `${T}: the seams`, timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage(${J({ id: 'o-board', text: 'Outline board', pageType: 'board', projectId: null, origin: 'loose', boxes: CARDS })}); window.wrizoFlushNow(); null`);
      if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'light'); null");
      await ev("location.hash = '#/page/o-board'; null");
      await app.waitFor("!!document.querySelector('.board-canvas')", { label: `${T}: the Board`, timeout: 10000 });
      await sleep(900);
      await ev("document.querySelector('[data-board-mode-tab=\"outline\"]')?.click(); null");
      await app.waitFor("!!document.querySelector('[data-board-projection=outline] [data-outline-input=\"o-a\"]')", { label: `${T}: the Outline`, timeout: 10000 });
      await sleep(600);
      const worn = await ev("({ theme: localStorage.getItem('wrizo-theme'), room: document.documentElement.getAttribute('data-room'), notes: localStorage.getItem('wrizo-notes') })");
      // PARKED (Dec 16: Nick's standing rule, the notes switch is on by default), the old line verbatim:
      //   ok(`[${T}] the theme is worn${theme === 'plateau' ? ' by day' : ''} and the notes switch is off`, worn.theme === theme && worn.notes === null && (theme !== 'plateau' || worn.room === 'light'), worn);
      // SUCCESSOR (off is asked for now):
      ok(`[${T}] the theme is worn${theme === 'plateau' ? ' by day' : ''} and the notes switch is off`, worn.theme === theme && worn.notes === '0' && (theme !== 'plateau' || worn.room === 'light'), worn);

      const s = await rows();
      ok(`[${T}] S the Outline shows no stored backslash and no mark, in the title or the text`,
        s['o-a'].title === '#gate [ ] third thing' && s['o-a'].body === 'and a # in the rest' && s['o-b'].title === 'bold word' && s['o-c'].title === 'all bold', s);
      const before = await stored();
      await ev(`(() => { for (const id of ${J(IDS)}) { const i = document.querySelector('[data-outline-input="' + id + '"]'); i.focus(); i.blur(); } })()`);
      const after = await stored();
      ok(`[${T}] L looking at a row and leaving writes nothing`, J(before) === J(CARDS.map((c) => c.text)) && J(after) === J(before), { before, after });
      await rename('o-b', 'bold words *here*');
      await rename('o-a', '#gate [ ] third thing, then');
      const e = await stored();
      ok(`[${T}] E a changed title keeps her bold, and a sign she types stays a sign`,
        e[1] === `**bold** words ${B}*here${B}*` && e[0] === `${B}#gate ${B}[ ${B}] third thing, then${NL}and a ${B}# in the rest`, e);
      await rename('o-c', '');
      const c = await stored();
      ok(`[${T}] C clearing a bold title leaves no lone mark, and the text under it stays`, c[2] === `${NL}text under it`, c);
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
console.log(`\nOUTLINE-SHOWN-WORDS VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
