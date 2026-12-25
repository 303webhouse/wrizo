// THE WORDS IN SETTINGS AND THEMES ARE THE PANEL'S OWN SIZE (Fable, Dec 4, 4:03 am, on FIX's Machina sweep: "Settings and Themes (words about 19 px beside 13: 'Cast', 'Page-turn sound',
// the download sentence, the No AI sentence, 'Page', 'Room'): yours too. Measure them in all three themes; give each the panel's own text size; pictures before and after.")
// Each pop-out is opened from the rail with a real pointer, and every word drawn in it is measured, the theme cards' own lettering aside.
//   W1  no word is drawn larger than the panel's rows (14 px at most)
//   W2  the named words are there to be measured: 'Page-turn sound' and the No AI sentence in Settings, 'Page' in Themes
// ARBOR'S ROOM IS CHOSEN, NOT LEFT TO THE CLOCK (Dec 4): its day room offers no 'Page' row (Nick, Nov 18) and the runner's clock is Denver's, so W2 failed from 07:00 to 19:00.
// Arbor is now measured in both rooms, each read back: night names 'Page' and 'Room', day names 'Room'.
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/popout-word-size-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']];
const MOST = 14;

const WORDS = `(() => { const pop = [...document.querySelectorAll('.desk-frame-cascade-anchor .wz-cascade-panel:not([data-visible="false"])')].find((e) => e.getClientRects().length);
  if (!pop) return null;
  const out = new Map(); const walk = document.createTreeWalker(pop, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const words = n.textContent.trim().replace(/\\s+/g, ' '); const el = n.parentElement;
    if (!/[A-Za-z]{2}/.test(words) || !el || el.closest('.wz-theme-card, option')) continue;
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || s.visibility === 'hidden') continue;
    const cls = String(el.getAttribute('class') || el.parentElement.getAttribute('class') || '').trim().split(' ').join('.');
    out.set(words.slice(0, 40), [Math.round(parseFloat(s.fontSize) * 10) / 10, el.tagName.toLowerCase() + '.' + cls.slice(0, 60)]);
  }
  return [...out].map(([w, [px, who]]) => ({ w, px, who })); })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'popout-frames') : path.join(os.tmpdir(), 'popout-frames');
  fs.mkdirSync(shots, { recursive: true });
  const shot = async (name) => { try { const r = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${shots}/${name}.png`, Buffer.from(r.data, 'base64')); } catch (e) { console.log('  no picture', name, String(e).slice(0, 120)); } };
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y); return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)), over: hit ? String(hit.className).slice(0, 60) : null }; })()`;
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look); if (at && at.seen) break; await sleep(300); }
    if (!at || !at.seen) { console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(900);
    return true;
  };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev("(() => { window.wrizoCreateJournalPage({ id: 'pw-1', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return true; })()");

  for (const [theme, name] of THEMES) {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-pw-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/pw-1'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.desk-frame-strip') && !document.querySelector('.wz-splash')", { label: name, timeout: 25000 }).catch(() => {});
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1500);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== theme) { ok(`${name}: the page wears the theme it was set to`, false, J(worn)); continue; }
    // SUPERSEDED (Dec 4: Arbor was measured in whichever room the hour gave). Verbatim:
    // for (const [cat, pop, named] of [['settings', 'Settings', ['Page-turn sound', 'When this is on']], ['theme', 'Themes', ['Page']]]) {
    //   const opened = await press(`document.querySelector('.desk-frame-strip [data-category="${cat}"]')`, `${name} ${pop}`);
    //   const words = await ev(WORDS);
    //   await shot(`${theme}-${cat}`);
    //   console.log(`WORDS ${name} ${pop} ${J(words)}`);
    //   ok(`W2 [${name} ${pop}]: opened by a real pointer, with the named words there`, opened && !!words && named.every((n) => words.some((x) => x.w === n || (n.length > 6 && x.w.startsWith(n)))), J({ opened, named, found: (words || []).map((x) => x.w) }));
    //   const large = (words || []).filter((x) => x.px > MOST);
    //   ok(`W1 [${name} ${pop}]: no word is drawn larger than ${MOST} px`, !!words && words.length > 0 && large.length === 0, J(large));
    //   await press(`document.querySelector('.desk-frame-strip [data-category="${cat}"]')`, `${name} ${pop}, to shut`);
    // }
    const rooms = theme === 'plateau' ? [['dark', 'night'], ['light', 'day']] : [[null, null]];
    for (const [attr, room] of rooms) {
      const where = room ? `${name}, ${room} room` : name;
      if (attr) {
        await ev(`document.documentElement.setAttribute('data-room', '${attr}'); true`);
        await sleep(1200);
        const stood = await ev("document.documentElement.getAttribute('data-arbor2-room')");
        if (stood !== room) { ok(`${where}: the room stands as chosen`, false, J(stood)); continue; }
      }
      // SUPERSEDED (VISUAL-B, Dec 23; Fable's walk, row 10: a Settings row's words are in Title Case). The line as it stood, verbatim:
      //> for (const [cat, pop, named] of [['settings', 'Settings', ['Page-turn sound', 'When this is on']], ['theme', 'Themes', room === 'day' ? ['Room'] : room ? ['Page', 'Room'] : ['Page']]]) {
      for (const [cat, pop, named] of [['settings', 'Settings', ['Page-Turn Sound', 'When this is on']], ['theme', 'Themes', room === 'day' ? ['Room'] : room ? ['Page', 'Room'] : ['Page']]]) {
        const opened = await press(`document.querySelector('.desk-frame-strip [data-category="${cat}"]')`, `${where} ${pop}`);
        const words = await ev(WORDS);
        await shot(`${theme}${room ? `-${room}` : ''}-${cat}`);
        console.log(`WORDS ${where} ${pop} ${J(words)}`);
        ok(`W2 [${where} ${pop}]: opened by a real pointer, with the named words there`, opened && !!words && named.every((n) => words.some((x) => x.w === n || (n.length > 6 && x.w.startsWith(n)))), J({ opened, named, found: (words || []).map((x) => x.w) }));
        // SUCCESSOR (POLISH, Dec 25; Fable's menus-heads patch: a panel wears the menus' own head, its word 22 px). The two lines as they stood, verbatim:
        //> const large = (words || []).filter((x) => x.px > MOST);
        //> ok(`W1 [${where} ${pop}]: no word is drawn larger than ${MOST} px`, !!words && words.length > 0 && large.length === 0, J(large));
        const large = (words || []).filter((x) => x.px > MOST && x.who !== 'span.wz-cascade-panel-title');
        const head = (words || []).filter((x) => x.who === 'span.wz-cascade-panel-title');
        ok(`W1 [${where} ${pop}]: below the head, no word is drawn larger than ${MOST} px; the head is the menus' own, 22`, !!words && words.length > 0 && large.length === 0 && head.every((x) => x.px === 22), J({ large, head }));
        await press(`document.querySelector('.desk-frame-strip [data-category="${cat}"]')`, `${where} ${pop}, to shut`);
      }
    }
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nPOPOUT-WORD-SIZE-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nPOPOUT-WORD-SIZE-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nPOPOUT-WORD-SIZE-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
