// PROBE (frames only; never on a train): prints JPEG frames as base64 (test text only). Ends as a failure ON PURPOSE so the pair keeps its output.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const SIZES = [[1366, 768], [1536, 706], [1920, 1080]];
const TEXT = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1} keeps going along the river, under the window of the quiet room, while the lamp stays warm.`).join(String.fromCharCode(10));

async function run(anon) {
  process.env.WS_ANON = anon ? '1' : '0';
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const shot = async (name) => console.log(`SHOT ${name} ${(await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 55 })).data}`);
    const base = "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4');";
    await app.goto('/');
    if (anon) {
      for (const [w, h] of SIZES) {
        for (const scheme of ['dark', 'light']) {
          await app.emulateDpr(1, w, h);
          await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });
          await app.goto('/');
          await ev(`${base} true`); await app.reload();
          await soft("!document.querySelector('.wz-splash')", 20000); await sleep(800);
          await soft("[...document.querySelectorAll('button')].some((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)", 20000);
          await ev("[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled).click(); true");
          await soft("!!document.querySelector('[data-theme-chooser]')", 12000); await sleep(1800);
          await shot(`chooser-${scheme}-${w}x${h}`);
        }
      }
      await app.cdp('Emulation.setEmulatedMedia', { features: [] });
      return;
    }
    const page = async ({ theme, mode, w, h, id, text }) => {
      await app.emulateDpr(1, w, h);
      await ev('window.__f3IdleShift = 0; delete window.__f3IdleKind; location.hash = "#/"; true'); await sleep(300);
      await ev(`${base} localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: true, typewriter: ${mode === 'journal'} })); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); true`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`window.wrizoCreateJournalPage(${J({ id, text, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); true`);
      await app.reload();
      await soft("!!document.querySelector('.forward-only-editor')", 20000);
      await soft("!document.querySelector('.wz-splash')");
      await sleep(3000);
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const row = ed.children[2] || ed; const r = document.createRange(); r.selectNodeContents(row); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
      await sleep(600);
    };
    for (const [w, h] of SIZES) {
      await page({ theme: 'machina', mode: 'journal', w, h, id: `fr-m-${w}`, text: TEXT });
      await app.typeKeys(' end'); await sleep(2000);
      await shot(`machina-sprint-${w}x${h}`);
      await page({ theme: 'flux', mode: 'drafting', w, h, id: `fr-f-${w}`, text: TEXT });
      await app.mouseMove(4, 300); await sleep(300);
      for (const kind of ['words', 'region', 'paragraph', 'both']) {
        await ev(`window.__f3IdleKind = '${kind}'; window.__f3IdleShift = 40; true`);
        await soft(`document.querySelector('[data-flux3-idle]')?.dataset.beat === '${kind}' && document.querySelectorAll('.flux3-idle-word').length > 0`, 9000);
        // freeze the beat in a copy so the frame is taken whole
        await ev("(() => { const L = document.querySelector('[data-flux3-idle]'); const c = L.cloneNode(true); c.id = 'zz-copy'; document.body.appendChild(c); window.__f3IdleShift = 0; delete window.__f3IdleKind; return true; })()");
        await sleep(150);
        await shot(`glitch-${kind}-${w}x${h}`);
        await ev("document.getElementById('zz-copy')?.remove(); true");
        await app.mouseMove(8, 320); await sleep(300);
      }
      await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); true"); await sleep(600);
      await ev("document.querySelector('[data-reorg-group=\"session\"] [data-session-fold]')?.click(); true"); await sleep(600);
      await ev("document.querySelector('[data-session-row=\"tears\"]')?.scrollIntoView({ block: 'center' }); true"); await sleep(600);
      await shot(`session-${w}x${h}`);
    }
  });
}

try { await run(true); await run(false); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); }
console.log('\nPROBE VERIFY: FAIL - on purpose, to keep the frames');
process.exit(1);
