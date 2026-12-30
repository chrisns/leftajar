/**
 * Films kept inside Leftajar, in the extension's own part of the disk. Files, Gallery and every other app cannot see them there, so nothing
 * else can play them at bedtime. A film left in Files opens in Gallery and in the preview of Files, which nobody can count or shut.
 */
const folder = (): Promise<FileSystemDirectoryHandle> => navigator.storage.getDirectory().then((top) => top.getDirectoryHandle('films', { create: true }));
/** Left free for the pictures waiting to go home, and for ChromeOS, which clears things away by itself when a disk is nearly full. */
const spare = 3e9;

/** One that was cut short while it was copied is not a film. */
const partly = '.partly';
export async function keptFilms(): Promise<File[]> {
  const found: File[] = [];
  for await (const handle of (await folder()).values()) if (handle.kind === 'file' && !handle.name.endsWith(partly)) found.push(await handle.getFile());
  return found.sort((a, b) => a.name.localeCompare(b.name));
}
export async function clearHalfCopied(): Promise<void> {
  const films = await folder();
  for await (const name of films.keys()) if (name.endsWith(partly)) await films.removeEntry(name).catch(() => undefined); // another tab is still copying it
}
export const roomFor = ({ quota = 0, usage = 0 }: StorageEstimate, size: number): boolean => quota - usage - size > spare;

export async function keepFilm(film: File, told: (part: number) => void): Promise<'kept' | 'no room'> {
  if (!roomFor(await navigator.storage.estimate(), film.size)) return 'no room';
  const films = await folder();
  const half = await films.getFileHandle(film.name + partly, { create: true });
  let done = 0;
  const count = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({ transform(part, out) { done += part.byteLength; told(done / film.size); out.enqueue(part); } });
  try {
    await film.stream().pipeThrough(count).pipeTo(await half.createWritable());
    await (half as FileSystemFileHandle & { move: (name: string) => Promise<void> }).move(film.name);
  } catch (error) {
    await films.removeEntry(film.name + partly).catch(() => undefined);
    throw error;
  }
  return 'kept';
}
export const dropFilm = async (name: string): Promise<void> => (await folder()).removeEntry(name);
