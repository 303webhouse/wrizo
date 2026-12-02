// TRUST T2 - "DOWNLOAD EVERYTHING", THE FILES, BROWSERLESS AND DATABASE-FREE. The real store/zipStore.ts and store/accountExportFiles.ts are transpiled and run on hand-made data. The zip is read back by a
// reader written here, apart from the writer (its own CRC table, its own header walk), so the writer cannot mark its own work.
//   Z1  two files (one with a name and words in more than one script) come back with the same names, bytes and CRCs, in order; the archive's counts and offsets agree
//   Z2  an empty list is still a valid archive (one 22-byte end record)
//   Z3  names that collide get " (2)", " (3)"; names with folder marks, "..", colons or control characters are made safe; an empty name gets a stand-in
//   F1  the download holds README.txt, Everything.md, account-data.json (and nothing else), in that order; Everything.md is the words as given
//   F2  account-data.json carries each table's rows as given, EXCEPT any pass_hash (stripped again here even if the server sent it); the README names every table and counts its rows
//   F3  nothing signed-out breaks: with no server data the download is README.txt + Everything.md and says why account-data.json is absent
//   F4  neither the README nor the file names carry the writer's email or name
// Mutants (each asserted to have LANDED): MZ1 a CRC off by one -> the reader flags it; MZ2 a file's bytes cut short -> the reader flags it; MF1 pass_hash left in -> F2's rule flags it.
// Run: node scripts/harness/account-export-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
const read = (rel) => lf(fs.readFileSync(new URL(`../../src/store/${rel}`, import.meta.url), 'utf8'));
function load(src, requires = {}) {
  const out = ts.transpileModule(src, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in requires) return requires[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const enc = (s) => new TextEncoder().encode(s);
const dec = (b) => new TextDecoder().decode(b);

// ---- the independent reader -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function readZip(zip) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const problems = []; const entries = [];
  const eocd = zip.length - 22;
  if (eocd < 0 || v.getUint32(eocd, true) !== 0x06054b50) return { problems: ['no end record'], entries };
  const count = v.getUint16(eocd + 10, true); const cdSize = v.getUint32(eocd + 12, true); const cdOff = v.getUint32(eocd + 16, true);
  if (cdOff + cdSize !== eocd) problems.push('central directory does not end at the end record');
  let p = cdOff;
  for (let i = 0; i < count; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) { problems.push('bad central header ' + i); break; }
    const flags = v.getUint16(p + 8, true); const method = v.getUint16(p + 10, true); const crc = v.getUint32(p + 16, true);
    const csize = v.getUint32(p + 20, true); const usize = v.getUint32(p + 24, true);
    const nlen = v.getUint16(p + 28, true); const xlen = v.getUint16(p + 30, true); const clen = v.getUint16(p + 32, true); const lho = v.getUint32(p + 42, true);
    const name = dec(zip.subarray(p + 46, p + 46 + nlen));
    if (v.getUint32(lho, true) !== 0x04034b50) { problems.push('bad local header for ' + name); p += 46 + nlen + xlen + clen; continue; }
    const lnlen = v.getUint16(lho + 26, true); const lxlen = v.getUint16(lho + 28, true);
    const data = zip.subarray(lho + 30 + lnlen + lxlen, lho + 30 + lnlen + lxlen + csize);
    if (method !== 0) problems.push('not stored: ' + name);
    if (!(flags & 0x0800)) problems.push('name not marked UTF-8: ' + name);
    if (csize !== usize) problems.push('sizes differ: ' + name);
    if (data.length !== usize) problems.push('data short: ' + name);
    if (crc32(data) !== crc) problems.push('crc mismatch: ' + name);
    if (v.getUint32(lho + 14, true) !== crc) problems.push('crc mismatch (local header differs from the directory): ' + name);
    if (v.getUint32(lho + 18, true) !== usize || v.getUint32(lho + 22, true) !== usize) problems.push('size mismatch (local header): ' + name);
    entries.push({ name, data: Uint8Array.from(data) });
    p += 46 + nlen + xlen + clen;
  }
  return { problems, entries };
}

// ---- the real modules -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
let Z = null; let X = null; let loadError = '';
try { Z = load(read('zipStore.ts')); X = load(read('accountExportFiles.ts')); } catch (e) { loadError = String(e.message).slice(0, 200); }
const have = (fn) => { try { return fn(); } catch (e) { return { threw: String(e.message).slice(0, 160) }; } };

if (!Z || !X) {
  ok('Z1 a zip reads back with the same names, bytes and CRCs', false, 'modules missing: ' + loadError);
  ok('Z2 an empty list is a valid archive', false, 'modules missing');
  ok('Z3 names are made unique and safe', false, 'modules missing');
  ok('F1 the download holds README.txt, Everything.md, account-data.json', false, 'modules missing');
  ok('F2 account-data.json drops pass_hash and the README counts every table', false, 'modules missing');
  ok('F3 signed out: README + Everything.md, with the reason', false, 'modules missing');
  ok('F4 no email or name in the README or the file names', false, 'modules missing');
  ok('MZ1 (mutant) a CRC off by one is flagged (LANDED)', false, 'modules missing');
  ok('MZ2 (mutant) bytes cut short are flagged (LANDED)', false, 'modules missing');
  ok('MF1 (mutant) pass_hash left in is flagged (LANDED)', false, 'modules missing');
} else {
  const A = { name: 'Everything.md', data: enc('The rope was already there — 井戸 — and the well took the bucket back colder still. \u{1F680}\n') };
  const B = { name: 'Chapter 1: “Wells”/draft..md', data: enc('Second file.') };
  const zip = Z.zipStore([A, B]);
  const back = readZip(zip);
  ok('Z1 a zip reads back with the same names, bytes and CRCs', back.problems.length === 0 && back.entries.length === 2 && back.entries[0].name === 'Everything.md' && dec(back.entries[0].data) === dec(A.data) && dec(back.entries[1].data) === 'Second file.' && back.entries[1].name === B.name, J({ problems: back.problems, names: back.entries.map((e) => e.name) }));
  const empty = Z.zipStore([]);
  ok('Z2 an empty list is a valid archive', empty.length === 22 && readZip(empty).problems.length === 0 && readZip(empty).entries.length === 0, `len ${empty.length}`);
  const names = Z.uniqueNames(['Page.md', 'Page.md', 'Page.md', 'Other.md']);
  const bad = Z.safeFileName('a/b\\c:d\u0007e..');
  ok('Z3 names are made unique and safe', J(names) === J(['Page.md', 'Page (2).md', 'Page (3).md', 'Other.md']) && !/[\\/:\u0000-\u001f]/.test(bad) && !bad.includes('..') && Z.safeFileName('') !== '' && Z.safeFileName('   ') !== '', J({ names, bad }));

  const EVERYTHING = '# A page\n\nHer words.\n';
  const SERVER = { format: 'wrizo-account-export', version: 1, exportedAt: '2026-12-01T20:00:00.000Z', tables: {
    users: [{ id: 'u1', email: 'someone-private@example.invalid', name: 'Private Person', pass_hash: '$2b$12$notarealhashnotarealhashnotarealhash' }],
    projects: [{ id: 'p1', name: 'A novel' }, { id: 'p2', name: 'Another' }],
    journal_entries: [{ id: 'e1', text: 'Words' }], box_pictures: [{ drawer_id: 'p1', picture: { base64: 'AAAA' } }],
  } };
  const files = have(() => X.buildExportFiles({ everythingMd: EVERYTHING, server: SERVER }));
  const fnames = Array.isArray(files) ? files.map((f) => f.name) : [];
  ok('F1 the download holds README.txt, Everything.md, account-data.json', J(fnames) === J(['README.txt', 'Everything.md', 'account-data.json']) && dec(files[1].data) === EVERYTHING, J(fnames));
  const dataFile = Array.isArray(files) ? dec(files[2].data) : '';
  const readme = Array.isArray(files) ? dec(files[0].data) : '';
  const parsed = (() => { try { return JSON.parse(dataFile); } catch { return null; } })();
  const noHash = !dataFile.includes('pass_hash') && !dataFile.includes('$2b$');
  const readmeCounts = ['users', 'projects', 'journal_entries', 'box_pictures'].every((t) => new RegExp(`${t}[^\\n]*\\b${t === 'projects' ? 2 : 1}\\b`).test(readme));
  ok('F2 account-data.json drops pass_hash and the README counts every table', !!parsed && parsed.tables.projects.length === 2 && parsed.tables.users[0].id === 'u1' && noHash && readmeCounts, J({ noHash, readmeCounts, hasParsed: !!parsed }));
  const out = have(() => X.buildExportFiles({ everythingMd: EVERYTHING, server: null }));
  const oreadme = Array.isArray(out) ? dec(out[0].data) : '';
  ok('F3 signed out: README + Everything.md, with the reason', Array.isArray(out) && J(out.map((f) => f.name)) === J(['README.txt', 'Everything.md']) && /not signed in|signed out/i.test(oreadme), J(Array.isArray(out) ? out.map((f) => f.name) : out));
  ok('F4 no email or name in the README or the file names', !/someone-private|Private Person|example\.invalid/.test(readme + oreadme + fnames.join(' ')), '');

  // mutants
  const mz1 = Uint8Array.from(zip); const crcAt = 14; mz1[crcAt] ^= 1;   // first local header's CRC, off by one
  ok('MZ1 (mutant) a CRC off by one is flagged (LANDED)', readZip(mz1).problems.some((p) => /crc mismatch/.test(p)), J(readZip(mz1).problems));
  const mz2 = Uint8Array.from(zip); mz2[30 + 'Everything.md'.length + 3] ^= 0xff;   // a byte of the first file's words changed
  ok('MZ2 (mutant) bytes cut short or changed are flagged (LANDED)', readZip(mz2).problems.some((p) => /crc mismatch|data short/.test(p)), J(readZip(mz2).problems));
  // MF1: the real source with its never-list emptied (asserted to have changed) must leak the hash into account-data.json, and F2's rule must see it
  const realSrc = read('accountExportFiles.ts');
  const mutSrc = realSrc.replace("const NEVER = ['pass_hash'];", 'const NEVER: string[] = [];');
  const mutFiles = mutSrc !== realSrc ? load(mutSrc).buildExportFiles({ everythingMd: EVERYTHING, server: SERVER }) : null;
  const mutData = mutFiles ? dec(mutFiles[2].data) : '';
  ok('MF1 (mutant) with the never-list emptied (LANDED), pass_hash reaches account-data.json and the rule flags it', mutSrc !== realSrc && (mutData.includes('pass_hash') || mutData.includes('$2b$')), `changed ${mutSrc !== realSrc}`);
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 400)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nACCOUNT-EXPORT VERIFY: PASS (${checks.length} checks)` : `\nACCOUNT-EXPORT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
