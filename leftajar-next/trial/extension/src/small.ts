/** Rejects if the job takes too long. Chrome sets no limit of its own on most of what we ask. */
export function within<T>(job: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => { reject(new Error('Took too long')); }, ms); });
  return Promise.race([job, late]).finally(() => { clearTimeout(timer); });
}
export const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
export const newId = (): string => crypto.randomUUID();
/** No cookies: a parent may be signed in to the parent page in this same browser. */
export const ourFetch = (request: Request): Promise<Response> => fetch(request, { credentials: 'omit', cache: 'no-store' });

/** For our own notes. Chrome puts addresses in some errors, and an address must never be noted. */
export const words = (error: unknown): string =>
  (error instanceof Error ? error.message : String(error)).replace(/[a-z-]+:\/\/\S+/gi, '(address)').slice(0, 200);
