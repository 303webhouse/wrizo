// PROBE, never to be merged: the intake's 100-word screen by night and by day, at 0, 60 and 100 words (frames.yml, screens_file).
process.env.WS_REORG = '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = 'the morning light came in low across the table and she began to write about the river that ran behind her first house and the long summer when nothing at all seemed to happen until the water rose'.split(' ');
const open = async (app, tone, words) => {
  const room = tone === 'light' ? 'day' : 'night';
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${room}#/intake'); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 25000 });
  await app.waitFor("!!document.querySelector('.wz-intake .forward-only-editor')", { label: 'intake', timeout: 20000 });
  await sleep(1500);
  if (words) {
    const text = Array.from({ length: words }, (_, i) => WORDS[i % WORDS.length]).join(' ') + ' ';
    await app.typeKeys(text);
    await sleep(2500);
  }
};
export default {
  'intake-000': (app, { tone }) => open(app, tone, 0),
  'intake-060': (app, { tone }) => open(app, tone, 60),
  'intake-100': (app, { tone }) => open(app, tone, 100),
  'intake-notice': (app, c) => notice(app, c),
};
export const who = async (app, { tone }) => {
  await open(app, tone, 0);
  const info = await app.evalJs(`(() => { const out = []; for (const [x, y] of [[40, 300], [40, 120], [40, 700]]) { const e = document.elementFromPoint(x, y); let n = e, chain = []; for (let i = 0; n && i < 5; i += 1, n = n.parentElement) chain.push(n.tagName.toLowerCase() + '.' + String(n.className).split(' ').slice(0, 2).join('.')); out.push(chain.join(' < ')); } return out.join(' | '); })()`);
  throw new Error(info);
};
export const notice = async (app, { tone }) => {
  await open(app, tone, 99);
  await app.typeKeys('river.');
  await sleep(4200);
};
