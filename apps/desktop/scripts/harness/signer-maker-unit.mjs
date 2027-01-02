// TRUST: THE PAGE THAT MAKES THE SIGN-IN'S KEYS ON NICK'S OWN COMPUTER (the ten-line plan of Dec 30, line 8; Fable: "his secrets page and sheet").
// The page's own script is run here against a stand-in of its few elements, and what it makes is read by the server's own readers. No browser, no network.
//   P0  the page is there (apps/server/scripts/make-signer-keys.html)
//   P1  it can reach nothing and keeps nothing
//   P2  the server takes what it makes: the signing settings and the client line, and the secret it shows is the one the server will accept
//   P3  Wrizo's address on it is the one the contract names, and Read is told the same
//   P4  the addresses are built from the one he types, as Read builds them; the test site and the real one are two clients
//   P5  no two presses give the same key or secret
//   P6  "add another Read" makes a client only, and never a new key or id secret
//   P7  an address that is not https with nothing after the host makes nothing
//   M1  (mutant) a page that hashes the wrong thing turns P2 red
import { createHash, webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, SERVER, SERVER_SRC } from '../../../server/scripts/tutor-eval/load-server.mjs';

const EXPECTED = 9;
let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const out = process.stdout.write.bind(process.stdout);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; out(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 500)}`}\n`); };
const done = () => { const good = fails === 0 && count === EXPECTED; out(`\nSIGNER-MAKER VERIFY: ${good ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED})`}\n`); process.exit(good ? 0 : 1); };
console.error = () => {};   // the server's readers say which setting is unusable; the checks say it here

const PAGE = path.join(SERVER, 'scripts', 'make-signer-keys.html');
if (!fs.existsSync(PAGE)) { ok('P0 the page is there (apps/server/scripts/make-signer-keys.html)', false, 'no such file yet'); done(); }
ok('P0 the page is there (apps/server/scripts/make-signer-keys.html)', true);
const html = fs.readFileSync(PAGE, 'utf8').split('\r\n').join('\n');
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));

/** the page's script on a stand-in of the elements its HTML names; an id it asks for that the HTML lacks throws */
function open(source = script) {
  const ids = new Set([...html.matchAll(/\sid="([a-z-]+)"/g)].map((m) => m[1]));
  const els = new Map();
  const get = (id) => {
    if (!ids.has(id)) throw new Error(`no element #${id}`);
    if (!els.has(id)) els.set(id, { value: '', textContent: '', hidden: new RegExp(`id="${id}"[^>]*\\shidden`).test(html), checked: false, on: {}, addEventListener(ev, fn) { this.on[ev] = fn; } });
    return els.get(id);
  };
  new Function('document', 'crypto', source)({ getElementById: get }, webcrypto);
  const press = async (button, address, real = false) => { get('address').value = address; get('real').checked = real; await get(button).on.click(); };
  const text = (id) => get(id).textContent;
  return { get, press, text };
}
const read = (p) => ({ made: !p.get('made').hidden, first: !p.get('first').hidden, bad: !p.get('bad').hidden, issuer: p.text('issuer'), key: p.text('key'), idSecret: p.text('idsecret'), name: p.text('clientname'), line: p.text('client'), rIssuer: p.text('rissuer'), rId: p.text('rid'), rSecret: p.text('rsecret'), rBase: p.text('rbase') });
const sha = (v) => createHash('sha256').update(v).digest('base64url');

const s = loadServer({ files: ['signer.ts', 'signerSignIn.ts', 'asyncHandler.ts'] });
fs.writeFileSync(path.join(s.tmp, 'env.js'), "exports.env = { nodeEnv: 'test' };\n");
try {
  const signer = s.load('signer.ts'), signIn = s.load('signerSignIn.ts');
  const takes = (m) => {
    const made = signer.readSigner({ issuer: m.issuer + '\n', key: m.key + '\n', idSecret: m.idSecret + '\n' });
    const c = signIn.readClient(m.line + '\n');
    return !!made && !!c && c.secretHash === sha(m.rSecret) && c.id === m.rId && made.idSecret.length === 32 && /^[A-Za-z0-9_-]{43}$/.test(m.rSecret);
  };

  { // P1
    const csp = /<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">/.test(html);
    const reach = [/\ssrc\s*=/i, /\shref\s*=/i, /url\(/i, /@import/i, /\bfetch\b/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /import\s*\(/, /localStorage|sessionStorage|indexedDB|document\.cookie/, /<form/i].filter((re) => re.test(html)).map(String);
    ok('P1 it can reach nothing and keeps nothing', csp && reach.length === 0, { csp, reach });
  }
  const p = open();
  await p.press('make', ' https://Read.check.invalid/ ');
  const one = read(p);
  { // P2
    ok('P2 the server takes what it makes, and the secret it shows is the one the server will accept', one.made && one.first && !one.bad && takes(one), { made: one.made, first: one.first, takes: takes(one) });
  }
  { // P3
    const contract = fs.readFileSync(path.join(SERVER, '..', '..', 'docs', 'contracts', 'identity-draft1-tech.md'), 'utf8');
    const named = /\| Issuer \(production\) \| `([^`]+)` \|/.exec(contract)?.[1];
    ok('P3 Wrizo\'s address on it is the one the contract names, and Read is told the same', !!named && one.issuer === named && one.rIssuer === named, { named, page: one.issuer });
  }
  { // P4
    const c = JSON.parse(one.line);
    await p.press('make', 'https://read.check.invalid', true);
    const real = read(p);
    ok('P4 the addresses are built from the one he types, and the test site and the real one are two clients',
      one.rBase === 'https://read.check.invalid' && J(c.returnTo) === J(['https://read.check.invalid/api/v1/auth/callback']) && c.eventsTo === 'https://read.check.invalid/api/v1/events/account-deleted' && c.api === 'https://read.check.invalid'
      && c.id === 'wrizo-read-staging' && one.name === 'SIGNER_CLIENT_1' && JSON.parse(real.line).id === 'wrizo-read' && real.name === 'SIGNER_CLIENT_2' && takes(real), { c, one: one.name, real: real.name });
    ok('P5 no two presses give the same key or secret', real.key !== one.key && real.idSecret !== one.idSecret && real.rSecret !== one.rSecret, { key: real.key === one.key, id: real.idSecret === one.idSecret, client: real.rSecret === one.rSecret });
  }
  { // P6
    await p.press('add', 'https://read.check.invalid', true);
    const more = read(p);
    ok('P6 "add another Read" makes a client only, and never a new key or id secret', more.made && !more.first && !more.key && !more.idSecret && !more.issuer && !!signIn.readClient(more.line) && sha(more.rSecret) === JSON.parse(more.line).secretHash, { made: more.made, first: more.first, key: !!more.key, id: !!more.idSecret });
  }
  { // P7
    const answers = [];
    for (const bad of ['', 'read.check.invalid', 'http://read.check.invalid', 'https://read.check.invalid/api', 'https://read.check.invalid?x=1', 'https://a b.invalid']) {
      const q = open();
      await q.press('make', bad);
      const r = read(q);
      answers.push(!r.made && r.bad && !r.line && !r.key);
    }
    ok('P7 an address that is not https with nothing after the host makes nothing', answers.every(Boolean), answers);
  }
  { // M1
    const source = script.replace("encode(secret)", "encode(secret + ' ')");
    const m = open(source);
    await m.press('make', 'https://read.check.invalid');
    ok('M1 (mutant) the hash of something else: the server would refuse Read\'s secret, so P2 turns red', source !== script && !takes(read(m)));
  }
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e).slice(0, 500));
} finally {
  s.cleanup();
}
done();
