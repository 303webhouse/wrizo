// THE FIRST-OPEN CHOOSER (flourish-v3 brief §4, Nick, Nov 28): on the very first open - the splash, sign-up, then THE CHOOSER, then the 100-word gate in the theme she picked, then the desk.
// Real app, real defaults, fresh storage (no theme chosen yet), the Write door. Signed out (her first Write) and signed in with an empty account (as just after sign-up).
//   C1  the chooser stands: "Pick where you'll write.", the two sentences, two tiles that are buttons named "Start in Arbor" and "Start in Machina", the first one focused; below, Flux "At 1,000 words", Nomad and Fugue "Not yet available"; never "Volant" or "fugue state"
//   C2  it holds her: no theme is saved while it stands, Tab stays inside, Escape does not close it, typed keys reach no page
//   C3  Enter on a tile picks: the theme is saved as hers, the chooser goes, and the 100-word gate stands in that theme · C4 Space does the same for the other
//   C5  100 words open the desk: no second chooser or ceremony, the first run is complete, the chrome is back
//   C6  shown once: after a reload and another Write there is none; with a theme already chosen the first run goes straight to the gate
//   C7  Arbor and Machina are open from the start in the theme picker, whatever theme she is in
//   C8  it fits 1366 x 768, 1536 x 706 and 1920 x 1080, light and dark (her system's setting: no theme is on yet)
//   C9  a tile animates on hover or focus, and stays still under reduced motion
// Run: node scripts/harness/theme-chooser.mjs (from apps/desktop; Actions or the box). CHOOSER_SHOTS=<dir> writes frames; CHOOSER_PRINT=1 prints them as base64 JPEG.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const SHOTS = process.env.CHOOSER_SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 800) : ''}`); };
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => `w${i + 1}`).join(' ');

const STATE = `(() => {
  const d = document.querySelector('[data-theme-chooser]');
  const seen = (e) => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 1 && r.height > 1; };
  const name = (b) => b.getAttribute('aria-label') || b.textContent.replace(/\\s+/g, ' ').trim();
  return { open: seen(d), role: d ? d.getAttribute('role') : null, text: d ? d.textContent.replace(/\\s+/g, ' ').trim() : '',
    tiles: d ? [...d.querySelectorAll('button')].map((b) => ({ name: name(b), off: b.disabled })) : [],
    focus: d && d.contains(document.activeElement) ? name(document.activeElement) : null, box: !!d && document.activeElement === d, ringed: !!d && !!d.querySelector('button:focus-visible'),
    theme: document.documentElement.getAttribute('data-theme'), stored: localStorage.getItem('wrizo-theme'), done: localStorage.getItem('wrizo-first-run-complete'),
    banner: document.querySelector('.hb1-gate-instruction')?.textContent || null, veil: document.querySelectorAll(".hb1-veil[data-veiled='true']").length,
    ceremony: !!document.querySelector('.hb1-ceremony'), page: (document.querySelector('.forward-only-editor')?.textContent || ''), hash: location.hash };
})()`;

async function run(anon) {
  process.env.WS_ANON = anon ? '1' : '0';
  const who = anon ? 'signed out' : 'signed in, empty account';
  process.env.WS_INTAKE = '0';   // FIX, Dec 16: the first-time intake is on for everyone. This file reads the theme chooser on a signed-out first Write: its device holds the way back, ?intake=0. The first-time doors are read by intake-on-dec16.mjs.
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const S = () => ev(STATE);
    const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, code, vk, text, mods = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods, ...(text ? { text, unmodifiedText: text } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mods }); await sleep(120); };
    const media = (features) => app.cdp('Emulation.setEmulatedMedia', { features });
    const shot = async (name) => {
      if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      if (process.env.CHOOSER_PRINT === '1') console.log(`SHOT ${name} ${(await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 50 })).data}`);
    };
    // the front door's Write: Arbor's and Machina's say Write; Flux's own front says Compose (a real press, as flux-live-successors.mjs)
    // PARKED (was, Dec 6: the door reads Start Writing / Resume Writing since L57, polish/door-words; the old word "Write" no longer starts the door's text): const WRITE_BTN = "[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
    //> const WRITE_BTN = "[...document.querySelectorAll('button')].find((b) => /^(start writing|write)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    const WRITE_BTN = "[...document.querySelectorAll('button')].find((b) => /^(new$|write$)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
    const FLUX_DOOR = "document.querySelector('[data-flux-door=compose]:not([data-wait])')";
    const door = async () => {
      await soft(`!!(${FLUX_DOOR}) || !!(${WRITE_BTN})`, 25000);
      const flux = await ev(`(() => { const e = ${FLUX_DOOR}; if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
      if (flux) { await app.mouseMove(flux.x, flux.y); await app.mouseDown(flux.x, flux.y); await sleep(50); await app.mouseUp(flux.x, flux.y); }
      else await ev(`(() => { const e = ${WRITE_BTN}; if (!e) return false; e.click(); return true; })()`);
      await soft("/^#\\/page\\//.test(location.hash) && !!document.querySelector('.forward-only-editor')", 12000);
      await sleep(1200);
    };
    const fresh = async ({ w = 1366, h = 768, theme = null, scheme = 'dark', reduced = false } = {}) => {
      await app.emulateDpr(1, w, h);
      await media([{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); ${theme ? `localStorage.setItem('wrizo-theme','${theme}');` : ''} true`);
      await app.reload();
      await soft("!document.querySelector('.wz-splash')", 20000);
      await sleep(600);
      await door();
    };

    await fresh();
    const a = await S();
    await shot(`chooser-dark-1366-${anon ? 'out' : 'in'}`);
    const names = a.tiles.filter((t) => !t.off).map((t) => t.name);
    // PARKED, NOT DELETED (FIX, Dec 1; the PANEL's note, Fable 11:30 am: themes change no names now, and nothing is called a desk). The old line, verbatim, then the successor.
    //>  ok(`C1 [${who}] the first Write shows the chooser with its words, two tiles named for their themes, the first focused, and the three shut ones`,
    //>    a.open && a.role === 'dialog' && a.text.includes("Pick where you'll write.") && a.text.includes('Each theme changes everything around your words') && a.text.includes('Switch whenever you like; your writing comes with you.')
    //>    && a.text.includes('Wrizo rewards writing.') && a.text.includes('Your first 100 words open your desk.') && a.text.includes('More themes open as you keep going.')
    //>    && J(names) === J(['Start in Arbor', 'Start in Machina']) && a.focus === 'Start in Arbor' && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›')
    //>    && a.text.includes('At 1,000 words') && /Fugue/.test(a.text) && (a.text.match(/Not yet available/g) || []).length === 2 && !/Volant/i.test(a.text) && !/fugue state/i.test(a.text), J(a));
    // PARKED, NOT DELETED (FIX, Dec 2; Nick's D11: the greyed Nomad and Fugue tiles are not drawn). The old lines, verbatim, then the successor.
    //>  ok(`C1 [successor] [${who}] the first Write shows the chooser with its words, two tiles named for their themes, the first focused, and the three shut ones`,
    //>    a.open && a.role === 'dialog' && a.text.includes("Pick where you'll write.") && a.text.includes('Each theme changes everything around your words: the room, the menus, the way your progress shows. Switch whenever you like; your writing comes with you.') && !/names of things/i.test(a.text)
    //>    && a.text.includes('Wrizo rewards writing.') && a.text.includes('Your first 100 words open the menus.') && !/your desk/i.test(a.text) && a.text.includes('More themes open as you keep going.')
    //>    && J(names) === J(['Start in Arbor', 'Start in Machina']) && a.focus === 'Start in Arbor' && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›')
    //>    && a.text.includes('At 1,000 words') && /Fugue/.test(a.text) && (a.text.match(/Not yet available/g) || []).length === 2 && !/Volant/i.test(a.text) && !/fugue state/i.test(a.text), J(a));
    // PARKED, NOT DELETED (FIX, Dec 5; Nick: Flux opens at 1,500 words). The old lines, verbatim, then the successor.
    //>  ok(`C1 [D11 successor] [${who}] the first Write shows the chooser with its words, two tiles named for their themes, the first focused, and Flux the one shut tile`,
    //>    a.open && a.role === 'dialog' && a.text.includes("Pick where you'll write.") && a.text.includes('Each theme changes everything around your words: the room, the menus, the way your progress shows. Switch whenever you like; your writing comes with you.') && !/names of things/i.test(a.text)
    //>    && a.text.includes('Wrizo rewards writing.') && a.text.includes('Your first 100 words open the menus.') && !/your desk/i.test(a.text) && a.text.includes('More themes open as you keep going.')
    //>    && J(names) === J(['Start in Arbor', 'Start in Machina']) && a.focus === 'Start in Arbor' && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›')
    //>    && a.text.includes('At 1,000 words') && !/Fugue/.test(a.text) && !/Not yet available/.test(a.text) && !/Nomad/.test(a.text) && !/Volant/i.test(a.text) && !/fugue state/i.test(a.text), J(a));
    // PARKED, NOT DELETED (NOMAD, Dec 16; Nick 6:18 pm and Fable 6:20 pm: Nomad is open for everyone, so its tile is the third). The old lines, verbatim, then the successor.
    //>  ok(`C1 [1,500 successor] [${who}] the first Write shows the chooser with its words, two tiles named for their themes, the first focused, and Flux the one shut tile`,
    //>  a.open && a.role === 'dialog' && a.text.includes("Pick where you'll write.") && a.text.includes('Each theme changes everything around your words: the room, the menus, the way your progress shows. Switch whenever you like; your writing comes with you.') && !/names of things/i.test(a.text)
    //>  && a.text.includes('Wrizo rewards writing.') && a.text.includes('Your first 100 words open the menus.') && !/your desk/i.test(a.text) && a.text.includes('More themes open as you keep going.')
    //>  && J(names) === J(['Start in Arbor', 'Start in Machina']) && a.focus === 'Start in Arbor' && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›')
    //>  && a.text.includes('At 1,500 words') && !a.text.includes('At 1,000 words') && !/Fugue/.test(a.text) && !/Not yet available/.test(a.text) && !/Nomad/.test(a.text) && !/Volant/i.test(a.text) && !/fugue state/i.test(a.text), J(a));
    ok(`C1 [Nomad open successor] [${who}] the first Write shows the chooser with its words, three tiles named for their themes (Nomad too), the first focused, and Flux the one shut tile`,
      a.open && a.role === 'dialog' && a.text.includes("Pick where you’ll write.") && a.text.includes('Each theme changes everything around your words: the room, the menus, the way your progress shows. Switch whenever you like; your writing comes with you.') && !/names of things/i.test(a.text)
      // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
      //> a.open && a.role === 'dialog' && a.text.includes("Pick where you'll write.") && a.text.includes('Each theme changes everything around your words: the room, the menus, the way your progress shows. Switch whenever you like; your writing comes with you.') && !/names of things/i.test(a.text)
      && a.text.includes('Wrizo rewards writing.') && a.text.includes('Your first 100 words open the menus.') && !/your desk/i.test(a.text) && a.text.includes('More themes open as you keep going.')
      //> (FIX; Fable, Dec 27, 2:43 am: the chooser opens with the keyboard on the dialog itself, no tile ringed: a writer still typing pressed Space and Arbor was chosen for her. As it stood:) && J(names) === J(['Start in Arbor', 'Start in Machina', 'Start in Nomad']) && a.focus === 'Start in Arbor' && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›') && a.text.includes('Start in Nomad ›')
      && J(names) === J(['Start in Arbor', 'Start in Machina', 'Start in Nomad']) && a.box && !a.ringed && a.text.includes('Start in Arbor ›') && a.text.includes('Start in Machina ›') && a.text.includes('Start in Nomad ›')
      && a.text.includes('At 1,500 words') && !a.text.includes('At 1,000 words') && !/Fugue/.test(a.text) && !/Not yet available/.test(a.text) && !/Volant/i.test(a.text) && !/fugue state/i.test(a.text), J(a));

    // she was still typing when it came: nothing is chosen for her until she has gone to a tile
    await key('a', 'KeyA', 65, 'a'); await key(' ', 'Space', 32, ' '); await key('Enter', 'Enter', 13, '\r'); await sleep(400);
    const sp = await S();
    ok(`C10 [${who}] a letter, a Space or Enter before she has gone to a tile chooses nothing`, sp.open && sp.stored === null && sp.box && sp.page === '', J(sp));
    await key('Tab', 'Tab', 9); await key('Tab', 'Tab', 9); await key('Tab', 'Tab', 9);
    const t = await S();
    await key('Escape', 'Escape', 27);
    await key('q', 'KeyQ', 81, 'q'); await key('Tab', 'Tab', 9, undefined, 8);
    const e = await S();
    ok(`C2 [${who}] while it stands no theme is saved, Tab stays inside, Escape does not close it and a typed key reaches no page`,
      t.open && !!t.focus && e.open && !!e.focus && e.stored === null && e.page === '' && !e.ceremony, J({ t: t.focus, e: e.focus, stored: e.stored, page: e.page }));

    // C3: Enter on Machina
    await ev("document.querySelector('[data-theme-chooser] [data-pick-theme=\"machina\"]')?.focus(); true"); await sleep(100);
    await key('Enter', 'Enter', 13, '\r');
    await sleep(1200);
    const m = await S();
    await shot(`gate-machina-${anon ? 'out' : 'in'}`);
    ok(`C3 [${who}] Enter on Machina saves it as hers, closes the chooser and stands the 100-word gate in Machina`,
      !m.open && m.stored === 'machina' && m.theme === 'machina' && /100 words/.test(m.banner || '') && m.veil > 0 && m.done !== '1' && m.page === '', J(m));

    // C5: 100 words open the desk
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); return true; })()");
    await app.typeKeys(words(99) + ' ');
    await sleep(400);
    const at99 = await S();
    await app.typeKeys('last');
    await sleep(1200);
    const at100 = await S();
    ok(`C5 [${who}] at 99 words the gate holds; the 100th opens the desk with no ceremony, completes the first run and keeps her words`,
      /100 words/.test(at99.banner || '') && at99.veil > 0 && !at100.banner && at100.veil === 0 && !at100.ceremony && !at100.open && at100.done === '1' && at100.theme === 'machina' && /w99 last$/.test(at100.page.trim()), J({ at99: { banner: at99.banner, veil: at99.veil }, at100: { ...at100, page: at100.page.slice(-30) } }));

    // C6: once
    await app.goto('/'); await app.reload(); await soft("!document.querySelector('.wz-splash')", 20000); await sleep(600);
    await door();
    const again = await S();
    ok(`C6 [${who}] a later Write shows no chooser and no gate`, !again.open && !again.banner && again.veil === 0, J({ open: again.open, banner: again.banner }));
    await fresh({ theme: 'flux' });
    const had = await S();
    // PARKED, NOT DELETED (FIX, Dec 1; Fable 12:32 pm: the bar says "open the menus", not "unlock your desk"). The old line, verbatim, then the successor.
    //>  ok(`C6b [${who}] with a theme already chosen, the first run goes straight to the gate`, !had.open && /100 words/.test(had.banner || '') && had.theme === 'flux', J({ open: had.open, banner: had.banner, theme: had.theme }));
    ok(`C6b [successor] [${who}] with a theme already chosen, the first run goes straight to the gate`, !had.open && had.banner === 'Write 100 words to open the menus' && had.theme === 'flux', J({ open: had.open, banner: had.banner, theme: had.theme }));

    if (anon) {
      // C4: Space on Arbor
      await fresh();
      await ev("document.querySelector('[data-theme-chooser] [data-pick-theme=\"plateau\"]')?.focus(); true"); await sleep(100);
      await key(' ', 'Space', 32, ' ');
      await sleep(1200);
      const ar = await S();
      ok('C4 Space on Arbor saves it as hers and stands the gate in Arbor', !ar.open && ar.stored === 'plateau' && ar.theme === 'plateau' && /100 words/.test(ar.banner || '') && ar.page === '', J(ar));

      for (const [w, h] of [[1366, 768], [1536, 706], [1920, 1080]]) {
        for (const scheme of ['dark', 'light']) {
          await fresh({ w, h, scheme });
          const g = await ev(`(() => { const d = document.querySelector('[data-theme-chooser]'); if (!d) return null; const parts = [...d.querySelectorAll('h1, p, button, [data-locked-tile]')].map((e) => e.getBoundingClientRect());
            const lum = (c) => { const v = (c.match(/[\\d.]+/g) || []).slice(0, 3).map(Number).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
            const ground = getComputedStyle(d).backgroundColor, g = lum(ground);
            const contrast = [...d.querySelectorAll('h1, p, [data-start-label], [data-locked-note]')].map((e) => { const a = lum(getComputedStyle(e).color); return Math.round(100 * (Math.max(a, g) + 0.05) / (Math.min(a, g) + 0.05)) / 100; });
            const gr = d.querySelector('.wz-theme-card-arbor .wz-theme-plate-grow').getBoundingClientRect(), band = d.querySelector('.wz-theme-card-arbor [data-start-label]').getBoundingClientRect();
            const art = { wide: Math.round(100 * gr.width / gr.height) / 100, clear: gr.bottom <= band.top + 1 };
            const locked = [...d.querySelectorAll('[data-locked-tile] .wz-theme-wm, [data-locked-tile] .wz-chooser-fugue')].map((e) => { const s = getComputedStyle(e), a = lum(s.color); return { o: Number(s.opacity), f: s.filter, c: Math.round(100 * (Math.max(a, g) + 0.05) / (Math.min(a, g) + 0.05)) / 100 }; });
            return { art, locked, inside: parts.every((r) => r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5), n: parts.length, scroll: d.scrollHeight - d.clientHeight, ground, light: g > 0.5, contrast }; })()`);
          await shot(`chooser-${scheme}-${w}x${h}`);
          // PARKED, NOT DELETED (FIX, Dec 2; Nick's D11: the greyed Nomad and Fugue tiles are not drawn). The old lines, verbatim, then the successor.
          //>  ok(`C8 [${w}x${h} ${scheme}] everything stands inside the window, in her system's setting, its words at 4.5:1 or more`, !!g && g.inside && g.n >= 8 && g.scroll <= 1 && g.light === (scheme === 'light') && g.contrast.length >= 5 && g.contrast.every((c) => c >= 4.5), J(g));
          //>  ok(`C8b [${w}x${h} ${scheme}] Arbor's roots are not stretched wide and stop above its label; the three shut tiles' names read at 4.5:1`, !!g && g.art.wide <= 1.05 && g.art.clear && g.locked.length === 3 && g.locked.every((n) => n.o === 1 && n.f === 'none' && n.c >= 4.5), J({ art: g && g.art, locked: g && g.locked }));
          ok(`C8 [D11 successor] [${w}x${h} ${scheme}] everything stands inside the window, in her system's setting, its words at 4.5:1 or more`, !!g && g.inside && g.n >= 6 && g.scroll <= 1 && g.light === (scheme === 'light') && g.contrast.length >= 5 && g.contrast.every((c) => c >= 4.5), J(g));
          ok(`C8b [D11 successor] [${w}x${h} ${scheme}] Arbor's roots are not stretched wide and stop above its label; the one shut tile's name reads at 4.5:1`, !!g && g.art.wide <= 1.05 && g.art.clear && g.locked.length === 1 && g.locked.every((n) => n.o === 1 && n.f === 'none' && n.c >= 4.5), J({ art: g && g.art, locked: g && g.locked }));
          const mid = await ev("(() => { const d = document.querySelector('[data-theme-chooser]'); const row = d.querySelector('.wz-chooser-locked'), tiles = [...d.querySelectorAll('[data-locked-tile]')]; if (!row || !tiles.length) return null; const a = row.parentElement.getBoundingClientRect(), f = tiles[0].getBoundingClientRect(), l = tiles[tiles.length - 1].getBoundingClientRect(); return { n: tiles.length, off: Math.round(Math.abs((f.left + l.right) / 2 - (a.left + a.right) / 2) * 10) / 10, w: Math.round(f.width) }; })()");
          ok(`C8c [${w}x${h} ${scheme}] the one shut tile stands in the middle of its row, 148 wide`, !!mid && mid.n === 1 && mid.off <= 2 && mid.w === 148, J(mid));
        }
      }

      const anim = async (reduced) => {
        await fresh({ reduced });
        const read = () => ev("(() => { const t = document.querySelector('[data-theme-chooser] [data-pick-theme=\"machina\"]'); const n = t && t.querySelector('.wz-theme-plate-notch'); return n ? Math.round(n.getBoundingClientRect().left - t.getBoundingClientRect().left) : null; })()");
        const before = await read();
        await ev("document.querySelector('[data-theme-chooser] [data-pick-theme=\"machina\"]').focus({ focusVisible: true }); true");
        await key('Tab', 'Tab', 9, undefined, 8); await key('Tab', 'Tab', 9);
        await sleep(1500);
        return { before, after: await read() };
      };
      const moving = await anim(false), still = await anim(true);
      ok('C9 Machina\'s tile runs when focused, and stands still (already run) under reduced motion', moving.before !== null && moving.after > moving.before + 20 && still.before !== null && Math.abs(still.after - still.before) <= 1, J({ moving, still }));

      // C7: the picker
      for (const theme of ['flux', 'plateau']) {
        await media([]);
        await app.emulateDpr(1, 1366, 768);
        await app.goto('/');
        await ev(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-mode-page-tc-p','drafting'); true`);
        await app.reload();
        await soft("typeof window.wrizoCreateJournalPage === 'function'");
        await ev(`window.wrizoCreateJournalPage(${J({ id: 'tc-p', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/tc-p'); true`);
        await app.reload();
        await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')");
        await sleep(900);
        await ev("document.querySelector('[data-category=\"theme\"]')?.click(); true"); await sleep(1200);
        const p = await ev("({ arbor: document.querySelector('.wz-theme-picker .wz-theme-card-arbor')?.disabled, machina: document.querySelector('.wz-theme-picker .wz-theme-card-machina')?.disabled })");
        ok(`C7 [in ${theme}] Arbor and Machina are open in the theme picker`, p.arbor === false && p.machina === false, J(p));
      }
    }
  });
}

try { await run(true); await run(false); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nTHEME-CHOOSER PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nTHEME-CHOOSER VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nTHEME-CHOOSER VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
