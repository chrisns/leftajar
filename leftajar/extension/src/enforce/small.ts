/** null if it fails or takes too long: a page showing alert() never answers, and must not hold up the rest. */
export function within<T>(job: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<null>((done) => { timer = setTimeout(() => { done(null); }, ms); });
  return Promise.race([job.catch(() => null), late]).finally(() => { clearTimeout(timer); });
}
/** For our own notes. An address must never be noted. */
export const plain = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/[a-z-]+:\/\/\S+/gi, '(address)').slice(0, 200);
