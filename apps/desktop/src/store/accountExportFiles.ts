// TRUST T2: WHAT "DOWNLOAD EVERYTHING" PUTS IN THE FILE. Pure: the pages' words (store/pageExport.ts's Everything document) and the server's copy of her account in, a list of files out.
//   README.txt         what is here, in plain words, with a count for each kind of thing
//   Everything.md      every page in one file, as the Publish dialog's Everything always made it
//   account-data.json  a complete copy of what Wrizo keeps for her account, for other programs to read (only when she is signed in)
// The password's hash never goes in: the server leaves it out and this strips it again, however deep it sits. The README carries no email and no name.
import type { ZipFile } from './zipStore';

export interface ServerExport {
  format?: string;
  version?: number;
  exportedAt?: string;
  tables: Record<string, Record<string, unknown>[]>;
}

const NEVER = ['pass_hash'];

const WHAT: Record<string, string> = {
  users: 'your account and its settings',
  projects: 'your Projects',
  story_plans: 'your story plans',
  sessions_log: 'your writing sessions',
  drafts: 'your drafts',
  drawers: 'your boxes',
  journal_entries: 'your pages and boards',
  box_pictures: 'the pictures on your boxes',
  tutor_notes: 'notes the Tutor kept, with your yes',
  stored_files: 'the pictures and files you added',
};

function stripNever(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripNever);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (NEVER.includes(k)) continue;
      out[k] = stripNever(v);
    }
    return out;
  }
  return value;
}

const rows = (n: number): string => `${n} ${n === 1 ? 'row' : 'rows'}`;

/** A Page with Track Changes on: its words as they stood when she turned it on or last accepted (store/track.ts). */
export interface TrackedCopy { name: string; day: string; words: string }

/** A copy she saved herself (Save a Copy): its Page, its name or none, the moment, and its Sections in order. */
export interface DownloadCopy { page: string; name: string; at: string; parts: string[] }

const whenSaved = (at: string): string => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
// under each Page's name, oldest first
function savedCopiesMd(copies: DownloadCopy[]): string {
  const pages = [...new Set(copies.map((c) => c.page))];
  const out = ['# Saved Copies', '', 'The copies you saved with Save a Copy. Everything.md holds your Pages as they are now.'];
  for (const page of pages) {
    out.push('', `## ${page}`);
    for (const c of copies.filter((x) => x.page === page).sort((a, b) => a.at.localeCompare(b.at))) {
      out.push('', `### ${c.name || whenSaved(c.at)}`, '', `Saved ${whenSaved(c.at)}`, '', c.parts.join('\n\n---\n\n'));
    }
  }
  return `${out.join('\n')}\n`;
}

export function buildExportFiles({ everythingMd, server, tracked = [], copies = [], at = new Date() }: { everythingMd: string; server: ServerExport | null; tracked?: TrackedCopy[]; copies?: DownloadCopy[]; at?: Date }): ZipFile[] {
  const enc = new TextEncoder();
  const lines: string[] = [
    'Your Wrizo download',
    `Made ${at.toISOString().slice(0, 10)}.`,
    '',
    'Everything.md',
    '  Every page you have written, in one file. Any text editor opens it.',
  ];
  if (server) {
    lines.push('', 'account-data.json', '  A complete copy of what Wrizo keeps for your account, in a form other programs can read.', '  Your password is not in it, and was never kept in a form that could be read back.');
    if ((server.tables.stored_files ?? []).length > 0) lines.push('', 'files/', '  The pictures and files you added, under their own names. If there are many, the rest are in the archives numbered after this one.');
    lines.push('', 'What is in account-data.json:');
    for (const [table, list] of Object.entries(server.tables)) {
      const what = WHAT[table];
      lines.push(`  ${table}${what ? ` (${what})` : ''}: ${rows(list.length)}`);
    }
  } else {
    lines.push('', 'You were not signed in when this was made, so this holds only what is on this device.', 'Sign in and download again to get a complete copy, including your account and settings.');
  }
  if (tracked.length) lines.push('', 'Track Changes copies.md', '  For each Page with Track Changes on: its words as they stood when you turned it on, or last accepted.');
  if (copies.length) lines.push('', 'Saved Copies.md', '  The copies you saved with Save a Copy, under each Page’s name.');
  lines.push('');
  const files: ZipFile[] = [
    { name: 'README.txt', data: enc.encode(lines.join('\n')) },
    { name: 'Everything.md', data: enc.encode(everythingMd) },
  ];
  // labelled, and in this download alone (Nick's yes, Dec 24): no other way out carries the kept copy
  if (tracked.length) files.push({ name: 'Track Changes copies.md', data: enc.encode(['# Track Changes copies', '', 'The words as they stood when you turned Track Changes on, or last accepted. Everything.md holds your Pages as they are now.', ...tracked.flatMap((c) => ['', `## ${c.name} (since ${c.day})`, '', c.words])].join('\n') + '\n') });
  if (copies.length) files.push({ name: 'Saved Copies.md', data: enc.encode(savedCopiesMd(copies)) });
  if (server) {
    const copy = { format: server.format ?? 'wrizo-account-export', version: server.version ?? 1, exportedAt: server.exportedAt ?? at.toISOString(), tables: stripNever(server.tables) };
    files.push({ name: 'account-data.json', data: enc.encode(JSON.stringify(copy, null, 2)) });
  }
  return files;
}
