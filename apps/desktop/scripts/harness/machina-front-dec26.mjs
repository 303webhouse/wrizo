// MACHINA'S FRONT DOOR, AND THE SIGN-IN PANEL'S DRESS (Fable, Dec 26; components/MachinaFront.tsx, Splash.tsx, styles/19-beginnings.css, 09-board-card.css, nomad-splash.css). A new writer's first hour: Machina's splash faded into the first
// arrival screen of all, warm brown, with "For humans writing", which Nick retired on Nov 2; every other look has a front door of its own. And in the sign-in panel a field's ring was cut off above and at both sides, and Nomad's panel wore Arbor's brown.
//   MF1  when the run ends its finished frame stays where it stood, on the splash's ground, with Nick's tagline and two doors, New and Continue, under it; nothing of the old screen is drawn, and his retired words are nowhere in the source
//   MF2  by night and by day, at three window sizes: the doors stand side by side, together as wide as the tagline, 38 px tall or more, their words 13 px or more and 4.5 to 1, their outline 3 to 1, inside the window and under the picture's own words
//   MF3  a click where a door will stand, or any key, goes from the run straight to it and presses nothing; Enter in the run writes
//   MF4  Tab reaches New, then Continue, each with a ring; Continue opens the sign-in panel with the finished frame behind it and no doors; Esc brings the doors back; Enter with nothing in hand writes
//   MF5  over a Page the splash leaves as it always has: a key goes to the Page, and no front door is drawn
//   MF6  in Machina, Arbor and Nomad the ring of the field she is in is whole: it stands inside the field's own edge
//   MF7  in Nomad the sign-in panel is a sheet of Nomad's, by night and by day, its words 4.5 to 1 and no grey fog over the land
// Red without it: MF1 to MF4, MF6 (its three), MF7. Run: node scripts/harness/machina-front-dec26.mjs (from apps/desktop; Actions or the box).
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_ANON: '1', WS_INTAKE: '0' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 7;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1500)}`}`); };
const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String(e?.stack || e).slice(0, 400)); } };
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : /\.(tsx?|css)$/.test(d.name) ? [path.join(dir, d.name)] : []));

const FRONT = `(() => {
  const rgb = (v) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lum = (v) => { const [r, g, b] = rgb(v).map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const on = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const seen = (s) => [...document.querySelectorAll(s)].some((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && Number(c.opacity) > 0 && r.width > 0; });
  const q = (s) => document.querySelector(s), ground = getComputedStyle(q('.wz-arrival') ?? document.body).backgroundColor, f = q('.machina-front'), tag = q('.machina-front-tagline');
  return { splash: !!q('.wz-splash'), hash: location.hash, front: !!f, ground, art: box(q('.machina-front svg.wz-splash-machina')), labels: Math.max(0, ...[...document.querySelectorAll('.machina-front svg text')].map((e) => e.getBoundingClientRect().bottom)),
    old: ['.wz-hero', '.wz-arrival .wz-mark', '.wz-arrival > .wz-ambient', '.wz-arrival-bootbar'].filter(seen), tag: tag ? { say: tag.textContent, ...box(tag), on: on(getComputedStyle(tag).color, ground) } : null,
    doors: [...document.querySelectorAll('.machina-front button')].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { say: e.textContent, ...box(e), px: parseFloat(s.fontSize), word: on(s.color, ground), edge: on(s.borderTopColor, ground), live: !e.disabled, top: top === e, held: document.activeElement === e, ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }; }),
    panel: q('.wz-popout')?.dataset.popout ?? null, behind: !!q('.machina-behind svg.wz-splash-machina.still'), vw: innerWidth, vh: innerHeight };
})()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, timeout = 20000) => app.waitFor(cond, { label: cond.slice(0, 60), timeout }).then(() => true, () => false);
    const loaded = async (also = 'true') => { for (let i = 0; i < 200; i += 1) { try { if (await ev(`document.readyState === 'complete' && (${also})`)) return; } catch { /* between documents */ } await sleep(100); } throw new Error('the page never finished loading'); };
    const key = async (k, code, n) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, ...(type === 'rawKeyDown' && k.length === 1 ? { text: k } : {}) }); };
    const mouse = async (x, y) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    // a device of hers that wears the look, its room picked, as the next load finds it
    const load = async ({ theme = 'machina', room = 'dark', size = [1366, 768], hash = '#/' } = {}) => {
      await app.emulateDpr(1, ...size); await app.goto('/'); await loaded();
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-splash-hold', '40'); history.replaceState(null, '', '/#/'); window.__left = true`);
      await app.reload(); await loaded('!window.__left'); await until("!document.querySelector('.wz-splash')");
      await until(`(document.documentElement.setAttribute('data-room', '${room}'), (JSON.parse(localStorage.getItem('wrizo-reorg-prefs') || '{}').room || {}).value === '${room}')`); await sleep(900);
      await ev(`localStorage.removeItem('wrizo-splash-hold'); history.replaceState(null, '', '/${hash}'); window.__left = true`); await app.reload(); await loaded('!window.__left');
    };
    const rest = async () => { await until("!document.querySelector('.wz-splash') && !!document.querySelector('.machina-front button:not([disabled])')", 15000); await sleep(300); };

    await part('MF1', async () => {
      await load(); await until("!!document.querySelector('.wz-splash svg.wz-splash-machina')", 6000);
      const run = await ev("(() => { const e = document.querySelector('.wz-splash svg.wz-splash-machina'), v = document.querySelector('.wz-splash-veil'); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height, ground: getComputedStyle(v).backgroundColor }; })()");
      await rest(); const f = await ev(FRONT), src = files(path.resolve('src')).filter((p) => /For humans writing/.test(fs.readFileSync(p, 'utf8'))).map((p) => path.basename(p));
      ok('MF1 the finished frame stays where the run stood, with his tagline and two doors under it, and nothing of the old screen', !!run && f.front && !!f.art && ['l', 't', 'w', 'h'].every((k) => Math.abs(run[k] - f.art[k]) < 0.6) && run.ground === f.ground && f.old.length === 0 && f.tag?.say === 'For humans who write.' && J(f.doors.map((d) => d.say)) === J(['New', 'Continue']) && f.doors.every((d) => d.live && d.top) && src.length === 0, { run, f, src });
    });

    await part('MF2', async () => {
      const got = [];
      for (const [room, ...size] of [['dark', 1366, 768], ['light', 1366, 768], ['dark', 2560, 1250], ['light', 760, 640]]) { await load({ room, size }); await rest(); const f = await ev(FRONT); got.push({ room, size, tag: f.tag, doors: f.doors, labels: f.labels, vh: f.vh, vw: f.vw, ground: f.ground }); }
      const good = got.every(({ tag, doors: [a, b], labels, vh, vw }) => tag && a && b && tag.on >= 4.5 && Math.abs(a.t - b.t) < 0.5 && a.h >= 38 && Math.abs(a.h - b.h) < 0.5 && Math.abs(a.w - b.w) < 1 && b.l > a.r && Math.abs(a.l - tag.l) < 1.5 && Math.abs(b.r - tag.r) < 1.5 && a.px >= 13 && a.word >= 4.5 && a.edge >= 3 && b.word >= 4.5 && tag.b <= a.t && tag.l > 0 && b.r < vw && b.b < vh - 8) && got.every((g) => g.labels <= g.doors[0].t);
      ok('MF2 by night and by day, at three sizes, two doors side by side as wide as the tagline, readable and tall enough', good && got[0].ground !== got[1].ground, got);
    });

    await part('MF3', async () => {
      await load(); await rest(); const at = (await ev(FRONT)).doors[0], x = at.l + at.w / 2, y = at.t + at.h / 2, runs = {};
      await load(); await until("!!document.querySelector('.wz-splash')", 6000); await sleep(500); await mouse(x, y); await sleep(900); runs.click = await ev(FRONT);
      await load(); await until("!!document.querySelector('.wz-splash')", 6000); await sleep(500); await key('x', 'KeyX', 88); await sleep(900); runs.key = await ev(FRONT);
      await load(); await until("!!document.querySelector('.wz-splash')", 6000); await sleep(500); await key('Enter', 'Enter', 13); await until("location.hash.includes('/page/')", 8000); runs.enter = await ev('location.hash');
      ok('MF3 a click or any key in the run goes straight to the doors and presses none; Enter in the run writes', [runs.click, runs.key].every((f) => !f.splash && f.front && f.doors.length === 2 && !f.hash.includes('/page/') && f.panel === null) && runs.enter.includes('/page/'), { click: runs.click?.hash, front: runs.click?.front, key: runs.key?.front, enter: runs.enter });
    });

    await part('MF4', async () => {
      await load(); await rest(); const tabs = [];
      for (let i = 0; i < 6 && tabs.length < 2; i += 1) { await key('Tab', 'Tab', 9); await sleep(120); const d = (await ev(FRONT)).doors.find((e) => e.held); if (d) tabs.push([d.say, d.ring]); }
      await key('Enter', 'Enter', 13); await sleep(200); await ev("document.activeElement?.classList?.contains('wz-arrival-open') ? (document.activeElement.click(), null) : null"); await until("!!document.querySelector('.wz-popout')", 6000); await sleep(500); const open = await ev(FRONT);
      await key('Escape', 'Escape', 27); await sleep(500); const back = await ev(FRONT); await ev('document.activeElement?.blur()'); await key('Enter', 'Enter', 13); await until("location.hash.includes('/page/')", 8000); const wrote = await ev('location.hash');
      ok('MF4 Tab reaches New and Continue; Continue opens the sign-in panel over the finished frame; Esc brings the doors back; Enter writes', J(tabs) === J([['New', true], ['Continue', true]]) && open.panel === 'signin' && open.behind && !open.front && back.front && back.panel === null && wrote.includes('/page/'), { tabs, open: [open.panel, open.behind, open.front], back: [back.front, back.panel], wrote });
    });

    await part('MF5', async () => {
      await load({ hash: '#/page/new' }); await until("!!document.querySelector('.wz-splash')", 6000); await sleep(400); const had = await ev("!!document.querySelector('.wz-splash')"); await app.typeKeys('q'); await sleep(300);
      const mid = await ev("[!!document.querySelector('.wz-splash'), !!document.querySelector('.machina-front'), location.hash]"); await until("!document.querySelector('.wz-splash')", 12000); await sleep(500);
      const end = await ev("[(document.querySelector('.forward-only-editor')?.textContent ?? '').trim(), !!document.querySelector('.machina-front')]");
      ok('MF5 over a Page the splash leaves as it always has, and her key is on the Page', had && mid[0] && !mid[1] && /page/.test(mid[2]) && end[0].startsWith('q') && !end[1], { had, mid, end });
    });

    const panel = async (theme, room) => {
      await load({ theme, room }); await until("!document.querySelector('.wz-splash')", 15000); await sleep(1200);
      await ev("(() => { const e = [...document.querySelectorAll('.wz-arrival-open, [data-door=\"signin\"], .arbor2-door, [data-nomad-door] button, .wz-arrival button')].filter((x) => x.getBoundingClientRect().width > 2).find((x) => /continue|resume|sign in/i.test((x.textContent || '') + ' ' + (x.getAttribute('aria-label') || '') + ' ' + (x.closest('[data-nomad-door]')?.textContent ?? ''))); e?.click(); return null; })()");
      await until("!!document.querySelector('.wz-popout input.wz-field')", 8000); await sleep(500); await key('Tab', 'Tab', 9); await sleep(200);
      return ev(`(() => { const lum = (v) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; c.fillRect(0, 0, 1, 1); const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const on = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
        const pop = document.querySelector('.wz-popout'), f = document.activeElement, s = getComputedStyle(f), bg = getComputedStyle(pop).backgroundColor, root = getComputedStyle(document.documentElement), probe = document.createElement('i'); probe.style.cssText = 'color:var(--nomad-sheet, red)'; document.body.append(probe); const sheet = getComputedStyle(probe).color; probe.remove();
        const words = ['.wz-bighead', '.wz-link', '.wz-btn'].map((q) => on(getComputedStyle(pop.querySelector(q)).color, bg));
        return { field: f.matches('input.wz-field'), style: s.outlineStyle, off: parseFloat(s.outlineOffset), wide: parseFloat(s.outlineWidth), ring: on(s.outlineColor, bg), bg, sheet, words, dim: getComputedStyle(document.querySelector('.wz-arrival'), '::after').backgroundColor, room: document.documentElement.getAttribute('data-nomad-room') }; })()`);
    };
    await part('MF6', async () => {
      const got = {}; for (const [k, theme, room] of [['machina', 'machina', 'light'], ['arbor', 'plateau', 'dark'], ['nomad', 'nomad', 'light']]) got[k] = await panel(theme, room);
      ok('MF6 in three looks the ring of the field she is in stands inside the field, whole', Object.values(got).every((g) => g.field && g.style === 'solid' && g.wide >= 1 && g.off <= -g.wide && g.ring >= 3), got);
    });
    await part('MF7', async () => {
      const day = await panel('nomad', 'light'), night = await panel('nomad', 'dark');
      const light = (v) => /rgba?\((\d+)/.test(v) && Number(/rgba?\((\d+)/.exec(v)[1]) > 200, srgb = (v) => /color\(srgb ([\d.]+)/.exec(v), pale = (v) => (srgb(v) ? Number(srgb(v)[1]) > 0.78 : light(v));
      ok("MF7 in Nomad the sign-in panel is Nomad's own sheet, by day and by night, and no grey fog lies over the day's land", [day, night].every((g) => g.bg === g.sheet && g.words.every((w) => w >= 4.5)) && day.bg !== night.bg && pale(day.dim) && !pale(night.dim), { day, night });
    });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 500)); }
const pass = !fails && count === EXPECTED;
console.log(`\nMACHINA-FRONT-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
