// THE KIT, IN ONE COMMAND (INK; Fable, Dec 26, 10:44 pm: "have your one-command copy and its row check ready, so it is ten minutes and not an hour"). Copies a kit folder's files into src/people/ byte for byte,
// says which changed, which are new and which the kit no longer has, then runs the frozen names' check (no name may leave) and, when it is green, freezes the new names.
//   node scripts/faces-kit.mjs <kit folder>            from apps/desktop (inside your own turn on the PC: it bundles the kit)
//   node scripts/faces-kit.mjs <kit folder> --look     says what would change and copies nothing
// The folder: cast.js, pieces.js, figure.js, wear.js and more/*.js. The types (cast.d.ts, figure.d.ts) are ours and stay.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OURS = path.join(ROOT, 'src', 'people');
const from = process.argv[2], look = process.argv.includes('--look');
if (!from || !fs.existsSync(path.join(from, 'cast.js'))) { console.error('usage: node scripts/faces-kit.mjs <kit folder with cast.js> [--look]'); process.exit(2); }
const js = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')) : []);
const theirs = [...js(from), ...js(path.join(from, 'more')).map((f) => `more/${f}`)].sort();
const ours = [...js(OURS), ...js(path.join(OURS, 'more')).map((f) => `more/${f}`)].sort();
const plain = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');   // (a checkout here may hold CRLF: the lines are what is compared)
const fresh = theirs.filter((f) => !ours.includes(f)), gone = ours.filter((f) => !theirs.includes(f)), changed = theirs.filter((f) => ours.includes(f) && plain(path.join(from, f)) !== plain(path.join(OURS, f)));
console.log(`kit: ${theirs.length} files. changed ${changed.length} [${changed.join(' ')}]; new ${fresh.length} [${fresh.join(' ')}]; no longer in the kit ${gone.length} [${gone.join(' ')}]`);
if (look) process.exit(0);
for (const f of [...changed, ...fresh]) { fs.mkdirSync(path.dirname(path.join(OURS, f)), { recursive: true }); fs.copyFileSync(path.join(from, f), path.join(OURS, f)); }
if (gone.length) console.log('(a file the kit no longer has is left here: look whether more/index.js still asks for it, and remove it by hand)');
const frozen = (args) => spawnSync(process.execPath, [path.join('scripts', 'harness', 'faces-frozen-dec26.mjs'), ...args], { cwd: ROOT, encoding: 'utf8' });
const check = frozen([]);
process.stdout.write(check.stdout + check.stderr);
if (check.status !== 0) { console.log('THE ROW CHECK IS RED: nothing was frozen. The copied files stand; `git checkout -- src/people` takes them back.'); process.exit(1); }
const add = frozen(['--freeze']);
process.stdout.write(add.stdout + add.stderr);
process.exit(add.status ?? 1);
