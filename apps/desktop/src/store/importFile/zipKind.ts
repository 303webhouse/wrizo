// Which door a single .zip goes to (EXPORT): a zipped web page or an e-book is a draft; anything else is read as a Scrivener Project, which says what is wrong with it.
// Only the zip's list of parts is read, so a large project backup is not held in memory to be asked.
import { openZipBlob } from './zipRead';

export async function holdsDraft(file: Blob): Promise<boolean> {
  const names = [...(await openZipBlob(file, { parts: 50000, total: 0 })).parts.keys()];
  if (names.some((n) => /\.scrivx$/i.test(n))) return false;
  return names.some((n) => n === 'META-INF/container.xml' || (/\.(x?html?)$/i.test(n) && !n.startsWith('__MACOSX/')));
}
