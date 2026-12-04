// THE HARNESS CHOOSES THE ROOM, NOT THE CLOCK (Fable, Dec 4, 12:42 pm: "runtime-verify pins the room to night for Arbor and for Machina unless a file asks for day. A file that asks reads the room back").
// Arbor's and Machina's rooms follow the writer's clock, and the hosted runs keep Denver's, so until now a check read whichever room the hour gave. Read here, in both themes:
//   H1  a file that asks for nothing is given night
//   H2  a file that asks for day or for night is given it, at any hour (before the pin one of the two failed whatever the hour: this is the red)
//   H3  the pin is the clock's, not a pick: <html data-room> stays unset, so her Room row still reads "by the clock"
//   H4  it holds after a reload, and when the theme is chosen after boot (the room module loads late)
//   H5  a file that moves the theme's clock itself still moves it, and the reload gives the pin back
//   H6  the read-back (app.roomsWorn) names the rooms the pages wore
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/harness-room-pin-dec4.mjs
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
delete process.env.WS_ROOM;
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const J = (v) => JSON.stringify(v);

const READ = `(() => { const r = document.documentElement; const theme = r.getAttribute('data-theme');
  const m = r.getAttribute('data-machina2-room');
  return { theme, room: theme === 'plateau' ? r.getAttribute('data-arbor2-room') : theme === 'machina' && m ? (m === 'light' ? 'day' : 'night') : null, pick: r.getAttribute('data-room'),
    clock: theme === 'plateau' ? 'arbor2Clock' : 'machina2Clock' }; })()`;
const NAMES = { plateau: 'Arbor', machina: 'Machina' };

for (const asked of [undefined, 'day', 'night']) {
  const want = asked || 'night';
  const how = asked ? `asking for ${asked}` : 'asking for nothing';
  try {
    await withHarness(async (app) => {
      const ev = (js) => app.evalJs(js);
      const settled = async (theme) => {
        await app.waitFor(`document.documentElement.getAttribute('data-theme') === '${theme}' && !!window.${theme === 'plateau' ? 'arbor2Clock' : 'machina2Clock'}`, { label: `${theme} and its room`, timeout: 20000 }).catch(() => {});
        await sleep(1500);   // Machina looks at the clock once a second
        return ev(READ);
      };
      await app.goto('/');
      // the theme arrives AFTER boot: start in Flux, then choose (H4's late-loaded room module)
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','flux'); true");
      await app.reload();
      await app.waitFor("!!window.wrizoTheme && document.documentElement.getAttribute('data-theme') === 'flux'", { label: 'Flux', timeout: 20000 });
      for (const theme of ['plateau', 'machina']) {
        const name = NAMES[theme];
        await ev(`window.wrizoTheme.set('${theme}'); true`);
        const late = await settled(theme);
        ok(`H${asked ? 2 : 1}/H4 [${name}, ${how}]: chosen after boot, the page wears the theme and the ${want} room`, late.theme === theme && late.room === want, J(late));
        await app.reload();
        const again = await settled(theme);
        ok(`H${asked ? 2 : 1}/H4 [${name}, ${how}]: after a reload, still the ${want} room`, again.theme === theme && again.room === want, J(again));
        ok(`H3 [${name}, ${how}]: nothing was picked for her (data-room unset)`, again.pick === null, J(again.pick));
        const other = want === 'day' ? '23:00' : '12:00';
        await ev(`window.${again.clock}('${other}'); true`);
        await sleep(1500);
        const moved = await ev(READ);
        ok(`H5 [${name}, ${how}]: the file's own clock still moves the room`, moved.room === (want === 'day' ? 'night' : 'day'), J(moved));
        await app.reload();
        const back = await settled(theme);
        ok(`H5 [${name}, ${how}]: and a reload gives the room asked for back`, back.room === want, J(back));
      }
      const worn = typeof app.roomsWorn === 'function' ? await app.roomsWorn() : null;
      ok(`H6 [${how}]: the read-back names the rooms the pages wore, both themes`, !!worn && ['plateau', 'machina'].every((t) => worn.includes(`${t}:${want}`)), J(worn));
    }, asked ? { room: asked } : {});
  } catch (e) { ok(`[${how}] the run finished`, false, String((e && e.message) || e)); }
}

const bad = checks.filter((c) => !c.pass).length;
console.log(bad || !checks.length ? `\nHARNESS-ROOM-PIN-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nHARNESS-ROOM-PIN-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
