// WHICH SCRIPT READER (EXPORT; Fable's next-wave-5-brief-dec24.md): by the file's ending; a .txt only when it is plainly a screenplay. Loaded with the Open a File window, never before.
import type { ParseXml } from '../docx';
import { decodeText } from '../text';
import { MAX_FILE } from '../zipRead';
import { Refusal } from '../types';
import { readFadeIn, readHighland } from './fadein';
import { readFdx } from './fdx';
import { looksLikeScript, readFountain } from './fountain';
import type { ScriptFormat, ScriptRead } from './types';

export const SCRIPT_ENDINGS: Record<string, ScriptFormat> = { fdx: 'fdx', fountain: 'fountain', spmd: 'fountain', highland: 'highland', fadein: 'fadein' };
const endingOf = (name: string): string => /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1].toLowerCase() ?? '';

/** null: not a script, so a draft. */
export function scriptFormat(name: string, bytes: Uint8Array): ScriptFormat | null {
  const end = endingOf(name);
  if (SCRIPT_ENDINGS[end]) return SCRIPT_ENDINGS[end];
  if (end !== 'txt' && end !== 'text' && end !== '') return null;
  if (/<FinalDraft[\s>]/.test(new TextDecoder('latin1').decode(bytes.subarray(0, 512)))) return 'fdx';
  return bytes.length <= MAX_FILE && looksLikeScript(decodeText(bytes)) ? 'fountain' : null;
}

export async function readScript(format: ScriptFormat, bytes: Uint8Array, opts: { parse?: ParseXml } = {}): Promise<ScriptRead> {
  if (bytes.length > MAX_FILE) throw new Refusal('importTooBig');
  if (format === 'fdx') return readFdx(bytes, opts.parse);
  if (format === 'fadein') return readFadeIn(bytes, opts.parse);
  if (format === 'highland') return readHighland(bytes);
  return readFountain(decodeText(bytes));
}
