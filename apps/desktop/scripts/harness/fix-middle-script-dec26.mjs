// A SCREENPLAY AT THE MIDDLE SIZES (FIX; Fable, Dec 26, 11:20 pm: "a screenplay at the middle sizes takes the Page's own size too", and it gives way as the Page does:
// a menu or a list lies over the desk and the sheet's empty margin; where that is not enough the sheet slides; smaller only where even that is too little).
//   S1  at rest the script's sheet is as wide as a prose Page in the same window
//   S2  with the Front menu, the Back menu and a list of the rail open, the sheet keeps that width
//   S3  and no menu and no icon covers a letter of hers
//   S4  shut again, the sheet stands where it stood
//   S6  with something beside it the sheet keeps its narrower size (the other half is a half), and takes the Page's again when the half goes
//   S5  at 1601 and wider and at 900 and narrower not one pixel changes (recorded on the start, L128's head 0aa80e0c1)
// 1366 x 768, 1280 x 590, and a tablet on its side, 1180 x 820 under a finger; machina, plateau (Arbor), flux, nomad. MIDDLE_LOOKS narrows it for a quick run.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };
const LOOKS = (process.env.MIDDLE_LOOKS || 'machina,plateau,flux,nomad').split(',');
const SIZES = [[1366, 768, false], [1280, 590, false], [1180, 820, true]];
const SPEECH = 'I told you it would be like this, and you said you would come anyway, so here we are, the two of us, and nothing to say.';
const ACTION = 'She crosses the room and stops at the window, one hand on the frame, watching the street below go quiet as the light leaves it.';
const SCRIPT = { v: 1, scenes: Array.from({ length: 6 }, (_, u) => ({ id: `s${u}`, heading: { id: `s${u}h`, t: 'scene', text: `INT. MILL ROOM ${u + 1} - NIGHT` }, body: [
  { id: `s${u}a`, t: 'action', text: ACTION }, { id: `s${u}c`, t: 'character', text: 'MARGARET' }, { id: `s${u}d`, t: 'dialogue', text: SPEECH }, { id: `s${u}b`, t: 'action', text: ACTION }] })) };

const LOOK = `(() => {
  const sheet = document.querySelector('.desk-frame-stage .script-sheet'); if (!sheet) return null;
  const r = sheet.getBoundingClientRect();
  const letters = [];
  for (const el of sheet.querySelectorAll('.script-el')) { const g = document.createRange(); g.selectNodeContents(el); for (const b of g.getClientRects()) if (b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight) letters.push(b); }
  const seen = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return null; const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 && q.bottom > 0 && q.top < innerHeight && q.right > 0 && q.left < innerWidth ? q : null; };
  const over = [];
  for (const sel of ['.wz-sliver-panel[data-open="true"]', '.wz-tutor-panel[data-open="true"]', '.wz-cascade-panel:not([data-visible="false"])', '.wz-cascade-survey', '.wz-sliver-grip', '.wz-tutor-grip', '.wz-pgedge button', '.wz-mode-notice']) {
    for (const e of document.querySelectorAll(sel)) {
      const q = seen(e); if (!q) continue;
      const hit = letters.filter((l) => l.left < q.right - 1 && l.right > q.left + 1 && l.top < q.bottom - 1 && l.bottom > q.top + 1);
      if (hit.length) over.push(sel.slice(0, 22) + ' ' + Math.round(q.left) + '-' + Math.round(q.right) + ' over ' + hit.length + ' (words ' + Math.round(Math.min(...hit.map((l) => l.left))) + '-' + Math.round(Math.max(...hit.map((l) => l.right))) + ')');
    }
  }
  return { sheet: [Math.round(r.left), Math.round(r.top), Math.round(r.width)], type: Math.round(parseFloat(getComputedStyle(sheet).fontSize) * 100) / 100, over, letters: letters.length,
    open: !!document.querySelector('.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"], .wz-cascade-panel:not([data-visible="false"])') };
})()`;
const SHUT = "(() => { for (const s of ['.wz-sliver-grip[aria-expanded=\"true\"]', '.wz-tutor-grip[aria-expanded=\"true\"]']) document.querySelector(s)?.click(); document.querySelector('[data-reorg-rail] [data-category][aria-pressed=\"true\"]')?.click(); })(); true";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    const begin = async (theme, w, h, finger) => {
      await app.cdp('Emulation.setTouchEmulationEnabled', finger ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
      if (finger) await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); else await app.emulateDpr(1, w, h);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); true`);
      await app.reload();
      await app.waitFor('!!window.wrizoCreateJournalPage', { timeout: 30000, label: 'up' });
      await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'past the splash' });
      await ev(`(() => { const W = window;
        W.wrizoCreateJournalPage({ id: 'ms-prose', text: 'The ferry is late again, and nobody on the quay will say why.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
        W.wrizoCreateJournalPage({ id: 'ms-script', text: '', createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'loose', pageType: 'script', script: ${J(SCRIPT)} });
        W.wrizoCreateJournalPage({ id: 'ms-board', text: 'People', pageType: 'board', createdAt: '2026-04-01T00:00:02.000Z', source: 'page', origin: 'loose', boxes: [] });
        W.wrizoFlushNow(); return true; })()`);
      await ev("localStorage.setItem('wrizo-mode-page-ms-prose', 'drafting'); location.hash = '#/page/ms-prose'; true");
      await app.waitFor("!!document.querySelector('.desk-frame-stage .mode-page .forward-only-editor')", { timeout: 30000, label: 'her Page' });
      await sleep(1500);
      const prose = await ev("Math.round(document.querySelector('.desk-frame-stage .mode-page').getBoundingClientRect().width)");
      await ev("location.hash = '#/page/ms-script'; true");
      await app.waitFor("!!document.querySelector('.desk-frame-stage .script-sheet .script-el')", { timeout: 30000, label: 'her script' });
      await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'past the splash' });
      await sleep(1800);
      await ev(SHUT); await sleep(900);
      return prose;
    };
    for (const theme of LOOKS) for (const [w, h, finger] of SIZES) {
      const at = `[${theme} ${w}${finger ? ' finger' : ''}]`;
      const prose = await begin(theme, w, h, finger);
      const rest = await ev(LOOK), open = {};
      await shot(`script-${theme}-${w}-rest`);
      ok(`${at} S1 at rest the script's sheet is as wide as a prose Page (${prose})`, !!rest && rest.letters > 5 && Math.abs(rest.sheet[2] - prose) <= 1, { prose, rest });
      for (const tab of ['text', 'feedback']) {
        const there = await ev(`!!window.wrizoOpenMenuAt(${J(tab)})`); if (!there) continue;
        await sleep(1100); const s = await ev(LOOK); if (s?.open) open[tab] = s;
        await shot(`script-${theme}-${w}-${tab}`);
        await ev(SHUT); await sleep(1100);
      }
      const listed = await ev("(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]'); if (!b) return false; b.click(); return true; })()");
      if (listed) { await sleep(1100); const s = await ev(LOOK); if (s?.open) open.pages = s; await shot(`script-${theme}-${w}-pages`); await ev(SHUT); await sleep(1100); }
      const many = Object.keys(open).length;
      const narrower = Object.fromEntries(Object.entries(open).filter(([, s]) => !rest || Math.abs(s.sheet[2] - rest.sheet[2]) > 1).map(([n, s]) => [n, s.sheet]));
      ok(`${at} S2 with each menu and list open the sheet keeps its width (${many} opened)`, many === 3 && Object.keys(narrower).length === 0, { rest: rest?.sheet, narrower, many });
      // SUCCESSOR (FIX; Nick, Dec 30: in Nomad a menu may lie over her words; nothing else may, and no other look's menu). The old line, verbatim:
      //> const covered = Object.fromEntries(Object.entries({ rest, ...open }).filter(([, s]) => s && s.over.length).map(([n, s]) => [n, s.over]));
      const mayCover = /nomad/i.test(at) ? (x) => !/^\.wz-(sliver|tutor)-panel/.test(x) : () => true;
      const covered = Object.fromEntries(Object.entries({ rest, ...open }).filter(([, s]) => s && s.over.filter(mayCover).length).map(([n, s]) => [n, s.over.filter(mayCover)]));
      // SUCCESSOR (FIX; Nick, Dec 30: in Nomad a menu may lie over her words; nothing else may, and no other look's menu). The old line, verbatim:
      //> ok(`${at} S3 no menu and no icon covers a letter`, Object.keys(covered).length === 0, covered);
      ok(`${at} S3 no menu and no icon covers a letter (Nomad's menus may)`, Object.keys(covered).length === 0, covered);
      const back = await ev(LOOK);
      ok(`${at} S4 shut again, the sheet stands where it stood`, !!back && !!rest && J(back.sheet) === J(rest.sheet), { rest: rest?.sheet, back: back?.sheet });
    }
    // S6: with something standing beside her script the two share the window as they do live (Fable, Dec 26, 11:39 pm): the sheet keeps its narrower size, and takes the Page's again when the half goes
    for (const theme of LOOKS) {
      await begin(theme, 1366, 768, false);
      const alone = (await ev(LOOK)).sheet;
      // (the split's door arrives with its own file: wait for it; Fable, Dec 27, 1:15 am)
      // the split's door stands only where the address asks for the redesign (reorg/split/splitStore.ts)
      await ev("history.replaceState(null, '', '/?reorg=1#/page/ms-script'); null"); await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.desk-frame-stage .script-sheet .script-el')", { timeout: 30000, label: 'her script again' }); await sleep(1800);
      await app.waitFor("typeof window.wrizoSplit?.close === 'function'", { timeout: 20000, label: 'the split door' });
      const opened = await ev("(() => { if (!window.wrizoSplit) return false; window.wrizoSplit.open('ms-script', { entryId: 'ms-board' }); return true; })()"); await sleep(1800);
      const beside = await ev("(() => { const s = document.querySelector('.desk-frame-stage .script-sheet')?.getBoundingClientRect(), h = document.querySelector('[data-split-board], [data-split-asset], .wz-split-asset')?.getBoundingClientRect(); return { sheet: s ? Math.round(s.width) : 0, half: h ? Math.round(h.width) : 0, split: document.querySelector('.desk-frame-stage')?.getAttribute('data-split') }; })()");
      await shot(`script-${theme}-1366-beside`);
      await ev("window.wrizoSplit.close(); true"); await sleep(1800);
      const after = (await ev(LOOK)).sheet;
      ok(`[${theme} 1366] S6 beside something the script keeps the narrower size and the other half is a half, and alone again it is the Page's`, opened && beside.split === 'true' && beside.sheet >= 780 && beside.sheet <= 800 && beside.half >= 380 && Math.abs(after[2] - alone[2]) <= 1, { alone, beside, after });
    }

    // S5: what stands outside the middle sizes is what it was
    // (recorded on the start, 955f96094, on a runner)
    const KEPT = { 1920: { rest: [461, 108, 999], menu: [461, 108, 999] }, 1601: { rest: [329, 108, 943], menu: [329, 108, 943] }, 900: { rest: [140, 108, 620], menu: [356, 108, 616] } };
    for (const [w, h] of [[1920, 970], [1601, 900], [900, 700]]) {
      await begin('machina', w, h, false); const rest = await ev(LOOK); await ev("window.wrizoOpenMenuAt('text'); true"); await sleep(1100); const menu = await ev(LOOK);
      const got = { rest: rest.sheet, menu: menu.sheet };
      console.log(`  KEPT ${w}: ${J(got)}`);
      ok(`[${w}] S5 not one pixel changes`, J(got) === J((KEPT || {})[w]), { got, was: (KEPT || {})[w] });
    }
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-MIDDLE-SCRIPT-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
