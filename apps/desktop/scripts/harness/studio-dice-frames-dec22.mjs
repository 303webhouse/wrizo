// FRAMES, not a check of behaviour (TUTOR-B; Fable, Dec 22: "frames at 2560 and 1366 to me before you name it"; 7:05 am: "light in all four themes, night in Nomad only"). The real app; the sample world is STUDIO's made up one.
// It lives on tutor/46-dice-frames only, which never merges, so no pair pays for it.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const fs = await import('node:fs');
const path = await import('node:path');
const os = await import('node:os');
const { withHarness } = await import('../runtime-verify.mjs');

const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'studio-dice-frames');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];
const taken = [];
const SAMPLES = 'Varn Orrin Kettle Maren Hallow';
const SIZES = [[2560, 1250], [1366, 768]];
const LOOKS = [['machina', 'light'], ['plateau', 'light'], ['flux', 'light'], ['nomad', 'light'], ['nomad', 'dark']];

for (const [theme, room] of LOOKS) {
  for (const [w, h] of SIZES) {
    const tag = `${theme === 'plateau' ? 'arbor' : theme}-${room === 'light' ? 'day' : 'night'}__${w}`;
    try {
      await withHarness(async (app) => {
        const ev = (js) => app.evalJs(js);
        const until = (cond, label) => app.waitFor(cond, { label, timeout: 20000 }).then(() => true, () => false);
        const press = async (sel, wait = 450) => {
          const at = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 14)) } : null; })()`);
          if (!at) { problems.push(`${tag}: ${sel} not there`); return false; }
          await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(wait);
          return true;
        };
        const shot = async (name) => { const f = `dice-${name}__${tag}.png`; fs.writeFileSync(path.join(OUT, f), Buffer.from(await app.screenshot(), 'base64')); taken.push(f); };
        const card = (id) => `.board-box[data-box-id="${id}"]`;
        await app.emulateDpr(1, w, h);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: room, fade: 'on' }))}); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
        await app.reload();
        await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
        await ev(`(() => { const at = '2026-04-01T00:00:00.000Z'; const def = { id: 'k1', name: 'Place', fields: [{ id: 'f-size', name: 'Size', type: 'text' }, { id: 'f-age', name: 'Age', type: 'text' }, { id: 'f-terrain', name: 'Terrain', type: 'text' }] };
          window.wrizoCreateJournalPage({ id: 'df-b', text: 'People', pageType: 'board', origin: 'loose', source: 'page', createdAt: at, boxes: [
            { id: 'kind-k1', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, cardKindDef: def },
            { id: 'df-maren', kind: 'text', text: 'Maren Oake\\nHarbourmaster. Counts every hull twice.', x: 0.02, y: 0.02, w: 0.22, h: 0.1, z: 1 },
            { id: 'df-ilse', kind: 'text', text: 'Brother Ilse\\nKeeps the Glass Abbey\\'s ledger.', x: 0.27, y: 0.02, w: 0.22, h: 0.1, z: 2 },
            { id: 'df-dob', kind: 'text', text: 'Dob\\nFerryman at Orrin\\'s Ford.', x: 0.52, y: 0.02, w: 0.22, h: 0.1, z: 3 },
            { id: 'df-port', kind: 'text', text: 'Low Hallow', x: 0.77, y: 0.02, w: 0.2, h: 0.1, z: 4, cardKind: 'k1', fields: { 'f-age': 'very old' } },
          ] }); window.wrizoFlushNow(); return null; })()`);
        await ev("location.hash = '#/page/df-b'");
        await until(`!!document.querySelector(${J(card('df-maren'))}) && !document.querySelector('.wz-splash')`, 'the Board');
        await ev(`document.documentElement.setAttribute('data-room', ${J(room)}); null`);
        await sleep(3000);
        const look = await ev("({ theme: document.documentElement.getAttribute('data-theme'), page: document.documentElement.getAttribute('data-page'), arbor: document.documentElement.getAttribute('data-arbor2-room'), machina: document.documentElement.getAttribute('data-machina2-room'), nomad: document.documentElement.getAttribute('data-nomad-room') })");
        console.log(`LOOK ${tag} ${J(look)}`);
        if (look.theme !== theme) problems.push(`${tag}: wears ${look.theme}`);
        await shot('1-mark');
        await press('[data-dice-mark]', 1800);
        await press('[data-dice-samples]', 200);
        await app.cdp('Input.insertText', { text: SAMPLES }); await sleep(250);
        await press('[data-dice-go]', 700);
        await shot('2-names');
        await press(card('df-maren'));
        await press('[data-dice-name]:nth-of-type(1)', 1200);
        await shot('3-name-card');
        await press('[data-dice-undo]', 800);
        await press('[data-dice-tool="roll"]');
        await press(card('df-port'), 700);
        await press('[data-dice-go]');
        await press('[data-dice-lock="size"]');
        await press('[data-dice-go]');
        await shot('4-roll-place');
        if (await ev("!!document.querySelector('button[data-dice-word=\"size\"]')")) {
          await press('button[data-dice-word="size"]', 1200);
          await shot('5-word-into-field');
        }
        await press('[data-dice-set="person"]'); await press('[data-dice-go]');
        await shot('6-roll-person');
        await press('[data-dice-tool="room"]'); await press('[data-dice-go]');
        await shot('7-room');
      }, { room: room === 'light' ? 'day' : 'night', label: 'studio-dice-frames' });
    } catch (e) { problems.push(`${tag}: ${String(e?.message || e).slice(0, 200)}`); }
  }
}
console.log(`FRAMES ${taken.length} in ${OUT}`);
for (const p of problems) console.log('PROBLEM ' + p);
console.log(problems.length === 0 ? `\nSTUDIO-DICE-FRAMES VERIFY: PASS (${taken.length} frames)` : `\nSTUDIO-DICE-FRAMES VERIFY: FAIL - ${problems.length} problems`);
process.exit(problems.length === 0 ? 0 : 1);
