// THE LISTS' BOX, LIVE (INK, Dec 23; Fable's 10:34 pm: two buttons, bullets and numbers, open one box under the row: Bullets (six), Numbers and Letters (six), Levels (three), Start At, Carry On From Above; picture menus-r2-10).
// A hosted browser (GitHub's machines), or the box with a grant. The Draft's own drawer, a real caret in a real line:
//   X1  the two buttons open ONE box (bullets: six; numbers and letters: six; levels: three; Start At; Carry On From Above), and a second press, Escape and a press outside close it
//   X2  PAGE IS PRIMARY: the page's left, top and width are the same with the box open and closed, and the editor is the same element (never unmounted)
//   X3  a bullet picked from the box is the stored marker on the caret line (a dash is "-_ "), and the chip lights
//   X4  a numbers kind picked is the stored marker (lower roman is "#i. "), Start At one up writes "=2" in it and the number shows 2, Carry On From Above is the "+" and its switch reads on, off again takes it away
//   X5  off a list line Start At and Carry On are disabled and write nothing
// Run: node apps/desktop/scripts/harness/lists-box-live-dec23.mjs  (from apps/desktop, with dist-web built).
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const EDITOR = '.forward-only-editor';
const ED = `([...document.querySelectorAll('${EDITOR}')].find((e) => !e.closest('.wz-letter-measure')))`;
const marks = (s) => (s ?? '').replace(/[ ​]/g, (c) => (c === ' ' ? ' ' : ''));

const freshDraftPage = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.emulateDpr(1, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor framed' });
  await sleep(250);
  await app.click('Draft');
  await sleep(400);
  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click()");
  await sleep(300);
  await app.evalJs(`${ED}.focus()`);
};
const shown = (app) => app.evalJs(`${ED}.textContent`);
const rect = (app) => app.evalJs(`(() => { const e = ${ED}; const b = e.getBoundingClientRect(); return { left: Math.round(b.left * 10) / 10, top: Math.round(b.top * 10) / 10, width: Math.round(b.width * 10) / 10 }; })()`);
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); b.click(); return true; })()`);
const q = (app, js) => app.evalJs(js);

for (const [w, h] of [[2560, 1300], [1366, 768]]) {
  const tag = `${w}`;
  await withHarness(async (app) => {
    await freshDraftPage(app, w, h);
    await app.typeKeys('alpha');
    await sleep(250);
    await app.evalJs(`window.__ed = ${ED}; null`);
    const before = await rect(app);

    // X1
    const there = await q(app, "!!document.querySelector('[data-lists-toggle=\"bullets\"]') && !!document.querySelector('[data-lists-toggle=\"numbers\"]')");
    ok(`${tag} X1: the Text tab has the two buttons (bullets, numbers), each with its toggle`, there, there);
    await press(app, '[data-lists-toggle="bullets"]');
    await sleep(250);
    const box = await q(app, `(() => { const b = document.querySelector('[data-lists-box]'); if (!b) return null; return { bullets: b.querySelectorAll('[data-list-pick^="bullet"]').length, numbers: b.querySelectorAll('.wz-lists-grid:not(.wz-lists-grid--levels) [data-list-pick^="number"]').length, levels: b.querySelectorAll('[data-list-level]').length, start: !!b.querySelector('[data-lists-start]'), carry: !!b.querySelector('[role="switch"]'), boxes: document.querySelectorAll('[data-lists-box]').length }; })()`);
    ok(`${tag} X1: ONE box opens: six bullets, six numbers and letters, three level sets, Start At and the Carry On switch`, box && box.bullets === 6 && box.numbers === 6 && box.levels === 3 && box.start && box.carry && box.boxes === 1, J(box));
    const openRect = await rect(app);
    ok(`${tag} X2: the page's left, top and width are the same with the box open (PAGE IS PRIMARY)`, J(openRect) === J(before), J({ before, openRect }));
    await press(app, '[data-lists-toggle="numbers"]');
    await sleep(200);
    ok(`${tag} X1: the other button opens the same one box (still one, never two)`, (await q(app, "document.querySelectorAll('[data-lists-box]').length")) === 1);
    await press(app, '[data-lists-toggle="numbers"]');
    await sleep(200);
    ok(`${tag} X1: a second press of the same button closes it`, (await q(app, "document.querySelectorAll('[data-lists-box]').length")) === 0);
    await press(app, '[data-lists-toggle="bullets"]');
    await sleep(200);
    await app.key('Escape');
    await sleep(200);
    ok(`${tag} X1: Escape closes it`, (await q(app, "document.querySelectorAll('[data-lists-box]').length")) === 0);

    // X5: off a list line
    await press(app, '[data-lists-toggle="numbers"]');
    await sleep(200);
    const off = await q(app, `(() => ({ start: document.querySelector('[data-list-pick="list-start-up"]')?.disabled, down: document.querySelector('[data-list-pick="list-start-down"]')?.disabled, carry: document.querySelector('[data-list-pick="list-carry"]')?.disabled, value: document.querySelector('[data-list-start]')?.textContent }))()`);
    ok(`${tag} X5: on a plain line Start At and Carry On are disabled (the start reads 1)`, off.start === true && off.down === true && off.carry === true && off.value === '1', J(off));
    await press(app, '[data-list-pick="list-start-up"]');
    await sleep(150);
    ok(`${tag} X5: and a press writes nothing into her words`, marks(await shown(app)) === 'alpha', marks(await shown(app)));

    // X3: a bullet from the box
    await press(app, '[data-list-pick="bullet-dash"]');
    await sleep(300);
    const t3 = marks(await shown(app));
    ok(`${tag} X3: the dash bullet picked from the box is the stored marker on the caret line ("-_ alpha")`, t3 === '-_ alpha', J(t3));
    const lit3 = await q(app, "document.querySelector('[data-list-pick=\"bullet-dash\"]')?.getAttribute('data-on')");
    ok(`${tag} X3: its chip lights`, lit3 === 'true', J(lit3));

    // X4: numbers
    await press(app, '[data-list-pick="number-lower-roman"]');
    await sleep(300);
    const t4 = marks(await shown(app));
    ok(`${tag} X4: a numbers kind picked is the stored marker: lower roman gives "#i. alpha" (the bullet is replaced, never stacked)`, t4 === '#i. alpha', J(t4));
    await press(app, '[data-list-pick="list-start-up"]');
    await sleep(300);
    const t5 = marks(await shown(app));
    const v5 = await q(app, "document.querySelector('[data-list-start]')?.textContent");
    ok(`${tag} X4: Start At one up writes the start into the marker ("#i.=2") and the box shows 2`, t5 === '#i.=2 alpha' && v5 === '2', J({ t5, v5 }));
    await press(app, '[data-list-pick="list-start-down"]');
    await sleep(300);
    ok(`${tag} X4: and one down takes it away again (1 is no start)`, marks(await shown(app)) === '#i. alpha', J(marks(await shown(app))));
    await press(app, '[data-list-pick="list-carry"]');
    await sleep(300);
    const sw = await q(app, "document.querySelector('[data-list-pick=\"list-carry\"]')?.getAttribute('aria-checked')");
    ok(`${tag} X4: Carry On From Above writes the carry ("#i.+") and the switch reads on`, marks(await shown(app)) === '#i.+ alpha' && sw === 'true', J({ t: marks(await shown(app)), sw }));
    await press(app, '[data-list-pick="list-carry"]');
    await sleep(300);
    ok(`${tag} X4: pressed again it is off and the marker is as before`, marks(await shown(app)) === '#i. alpha' && (await q(app, "document.querySelector('[data-list-pick=\"list-carry\"]')?.getAttribute('aria-checked')")) === 'false', J(marks(await shown(app))));

    // X2 again, after all of it
    const after = await rect(app);
    const same = await q(app, `window.__ed === ${ED} && document.body.contains(window.__ed)`);
    ok(`${tag} X2: after every press the page's left, top and width are as before, and the editor is the same element (never unmounted)`, J(after) === J(before) && same === true, J({ before, after, same }));
  });
}

const pass = checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ::  ' + c.detail}`);
console.log(pass ? `\nLISTS-BOX-LIVE-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nLISTS-BOX-LIVE-DEC23 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
