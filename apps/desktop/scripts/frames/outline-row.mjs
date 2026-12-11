// TRUST: one Outline row before and after the mend (Fable, Dec 10, 5:22 pm). On a check branch only; never on a train.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<check branch> -f themes=plateau -f tones=light -f widths=1366 -f screens=outline-row -f screens_file=apps/desktop/scripts/frames/outline-row.mjs
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B = String.fromCharCode(92);
const NL = String.fromCharCode(10);
const card = (id, text, y) => ({ id, kind: 'text', text, x: 0.05, y, w: 0.22, h: 0.12, z: 1 });
const CARDS = [
  card('f-a', `${B}[ ${B}] third thing${NL}ring the printer ${B}# 2`, 0.05),
  card('f-b', `**Chapter two**, the ford${NL}she crosses at dusk`, 0.3),
  card('f-c', `${B}#river and the mill`, 0.55),
];

export default {
  'outline-row': async (app) => {
    await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'f-board', text: 'Outline board', pageType: 'board', projectId: null, origin: 'loose', boxes: CARDS })}); window.wrizoFlushNow(); null`);
    await sleep(500);
    await app.evalJs("history.replaceState(null, '', '/?arbor2room=day#/page/f-board'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 });
    await sleep(900);
    await app.evalJs("document.querySelector('[data-board-mode-tab=\"outline\"]')?.click(); null");
    await app.waitFor("!!document.querySelector('[data-board-projection=outline] [data-outline-input=\"f-a\"]')", { label: 'the Outline', timeout: 10000 });
    await sleep(900);
    console.log(`OUTLINE-ROW-FRAME ${await app.evalJs("JSON.stringify([...document.querySelectorAll('[data-outline-row]')].map((r) => [r.querySelector('input')?.value, r.querySelector('.board-outline-body')?.textContent ?? null]))")}`);
  },
};
