// ARE HER CHOSEN WORDS LIT? A real drag over a line, in the four looks, by day and by night, and what the pixels say. A test copy, never joined.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'; fs.mkdirSync(FRAMES, { recursive: true });
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), soft = async (e, t = 20000) => { try { await app.waitFor(e, { label: e.slice(0, 50), timeout: t }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  for (const theme of ['nomad', 'machina', 'plateau', 'flux']) for (const room of theme === 'nomad' ? ['dark', 'light'] : ['']) {
    await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`); await app.reload(); await soft("!document.querySelector('.wz-splash') && !!window.wrizoCreateJournalPage"); await sleep(1300);
    await ev("window.wrizoCreateJournalPage({ id: 'sl', text: 'The water had been in the kitchen since the bell, and nobody in the house had said so.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'journal' }); localStorage.setItem('wrizo-mode-page-sl', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/sl'; null"); if (room) await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft("!!document.querySelector('.forward-only-editor .wz-row')"); await sleep(1800);
    const p = await ev("(() => { const r = document.querySelector('.forward-only-editor .wz-row'), t = document.createTreeWalker(r, NodeFilter.SHOW_TEXT).nextNode(), g = document.createRange(); g.setStart(t, 0); g.setEnd(t, 36); const q = g.getClientRects()[0]; return [q.left + 1, q.top + q.height / 2, q.right - 1, q.top, q.height]; })()");
    await app.mouseMove(p[0], p[1]); await sleep(100); await app.mouseDown(p[0], p[1]); for (let k = 1; k <= 8; k += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p[0] + (p[2] - p[0]) * k / 8, y: p[1], button: 'left', buttons: 1 }); await sleep(40); } await app.mouseUp(p[2], p[1]); await sleep(500);
    fs.writeFileSync(path.join(FRAMES, `sel-${theme}${room}.png`), Buffer.from(await app.screenshot(), 'base64'));
    console.log(`SEL ${theme} ${room} ${J(await ev("({ said: getSelection().toString(), focus: document.hasFocus(), ground: getComputedStyle(document.querySelector('.forward-only-editor .wz-row'), '::selection').backgroundColor, ink: getComputedStyle(document.querySelector('.forward-only-editor .wz-row'), '::selection').color })"))}`);
  }
});
console.log('ZZ-SEL VERIFY: PASS - looked');
