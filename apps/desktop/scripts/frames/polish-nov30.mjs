// POLISH, NICK'S NOV 30 REVIEW, AS FRAMES (nov30-review-plan.md sections 2, 3 and 1.1): the page at rest, the Front menu, the Back menu, a rail pop-out, Workshop,
// a Journal page and a Board, on the redesign as it ships (?reorg=1). Names ending -706 take the 1536 x 706 window.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<branch> -f screens=pn-rest,pn-front,pn-back,pn-pop -f themes=plateau,flux,machina -f screens_file=apps/desktop/scripts/frames/polish-nov30.mjs
// A frame is a LOOK, never a verdict: it writes no assertion. Seeded through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`;
const PARA = 'The harbour was quiet when she arrived. Nobody met her at the quay, and the ferry that had brought her turned round without waiting. She stood with the one bag and read the names painted on the boats until the cold moved her up the hill toward the only lit window.';

async function seed(app) {
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Harbour Book'); W.wrizoSetProjectDrawer(p.id, d.id);
    const page = (id, text, n) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-0' + (n + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: n });
    page('pn-1', ${q(Array(14).fill(PARA).join('\n\n'))}, 0);
    page('pn-2', ${q(PARA)}, 1);
    W.wrizoCreateJournalPage({ id: 'pn-j', text: ${q(PARA)}, createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'journal' });
    W.wrizoCreateJournalPage({ id: 'pn-b', text: 'Harbour board', createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.28, h: 0.1, z: 1, text: 'Arrival', seq: 0 }] });
    W.wrizoFlushNow();
    return null;
  })()`);
  await sleep(400);
}
async function open(app, ctx, id, h) {
  if (h) await app.emulateDpr(1, 1536, h);
  await seed(app);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.desk-frame-strip') && !document.querySelector('.wz-splash')", { label: 'the surface', timeout: 20000 }); } catch { /* the frame shows what is there */ }
  await sleep(1500);
}
const front = async (app) => { await app.evalJs(click('.wz-sliver[data-open="false"] .wz-sliver-grip')); await sleep(900); };
const SCREENS = {
  rest: async (app) => {},
  front,
  back: async (app) => { await app.evalJs(click('.desk-frame-host .wz-tutor-grip')); await sleep(900); },
  pop: async (app) => { await app.evalJs(click('.wz-reorg-rail [data-category="reorg-docs"]')); await sleep(900); },
  workshop: async (app) => { await app.evalJs(click('.reorg-top [data-mode-key="workshop"]')); await sleep(1100); },
};

const out = {};
for (const [name, act] of Object.entries(SCREENS)) {
  out[`pn-${name}`] = async (app, ctx) => { await open(app, ctx, 'pn-1'); await act(app); };
  out[`pn-${name}-706`] = async (app, ctx) => { await open(app, ctx, 'pn-1', 706); await act(app); };
}
out['pn-journal'] = async (app, ctx) => { await open(app, ctx, 'pn-j'); };
out['pn-board'] = async (app, ctx) => { await open(app, ctx, 'pn-b'); };
export default out;
