// A CHECK THAT READS BOTH ROOMS (Fable, Dec 4, 12:42 pm: "Day must not go untested. In the same tip, name the checks that read both rooms from now on, and make them do it").
// runtime-verify pins Arbor's and Machina's room to night. A file that calls `await bothRooms(import.meta.url)` before its first run is run WHOLE, twice, each time in its
// own process: WS_ROOM=night, then WS_ROOM=day. Its checks, counts and verdict lines are its own, unchanged, once per room.
// THE ROOM IS READ BACK: each run of withHarness prints "ROOM VERIFY: PASS|FAIL" from the rooms its Arbor and Machina pages really wore, and a pass that never printed one
// fails here (a run that opened neither theme has read no room). A WS_ROOM given from outside names the one room to run.
// The browser's profile is named for the FIRST process (WS_ROOM_OWNER), so run-suite's timeout sweep and its foreign-browser guard still know it as the file's own.
// For a file that chooses no room itself: a URL pin (arbor2room=) or a data-room pick outranks the harness, and the read-back says so.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOMS = ['night', 'day'];

const runOne = (file, room) => new Promise((resolve) => {
  const child = spawn(process.execPath, [file, ...process.argv.slice(2)], { env: { ...process.env, WS_ROOM: room, WS_ROOM_CHECK: '1', WS_ROOM_OWNER: String(process.pid) }, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  child.stdout.on('data', (d) => { said += d; process.stdout.write(d); });
  child.stderr.on('data', (d) => process.stderr.write(d));
  child.on('close', (code) => resolve({ room, code, said }));
});

/** Returns only inside a run that has its room; the first process runs the file once per room and exits with the result. */
export async function bothRooms(metaUrl) {
  if (process.env.WS_ROOM) { process.env.WS_ROOM_CHECK = '1'; return; }
  const file = fileURLToPath(metaUrl);
  const bad = [];
  for (const room of ROOMS) {
    console.log(`\n--- room: ${room} ---`);
    const r = await runOne(file, room);
    if (r.code !== 0) bad.push(`${room}: exit ${r.code}`);
    if (!/^ROOM VERIFY: PASS/m.test(r.said)) bad.push(`${room}: no page's room was read back as ${room}`);
    if (/^ROOM VERIFY: FAIL/m.test(r.said)) bad.push(`${room}: a page wore the other room`);
  }
  console.log(bad.length ? `\nBOTH-ROOMS VERIFY: FAIL - ${bad.join('; ')}` : '\nBOTH-ROOMS VERIFY: PASS (night and day, each read back)');
  process.exit(bad.length ? 1 : 0);
}
