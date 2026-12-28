// These functions run inside web pages. Chrome copies each one across as text, so each must stand entirely alone.

export type Seen = {
  secretBox: boolean;
  /** This frame's own evidence that nobody can see it. */
  outOfSight: boolean;
  /** How many frames inside this one could be seen. */
  framesShowing: number;
  /** The site this page belongs to. A tab at about:blank belongs to the page that opened it. */
  origin: string;
  /** Nothing is on it, as in a new blank tab. */
  empty: boolean;
  ready: boolean; ageMs: number; hidden: boolean; painted: boolean;
};

export async function inspectFrame(): Promise<Seen> {
  const margin = 200;
  const roots: (Document | ShadowRoot)[] = [document];
  let secretBox = false;
  let framesShowing = 0;
  const near = (element: Element): boolean => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.right > 0 && box.bottom > -margin && box.left < innerWidth && box.top < innerHeight + margin;
  };
  // Too small to read a letter in. A box for a card number can be under 40 pixels tall, so height alone must not decide.
  const tiny = (width: number, height: number): boolean => Math.max(width, height) < 24 || Math.min(width, height) < 8;
  // "Show password" turns the box into an ordinary one, so what the page calls it counts as well as the type.
  const askedFor = (input: HTMLInputElement): string => {
    const by = (input.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => (id ? document.getElementById(id)?.textContent ?? '' : ''));
    return [input.name, input.id, input.autocomplete, input.placeholder, input.getAttribute('aria-label') ?? '', ...by, ...[...input.labels ?? []].map((l) => l.textContent ?? '')]
      .join(' | ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[^a-z0-9|]+/g, ' ');
  };
  const secretNames = /passw|\bpass ?(code|phrase)|\b(pwd|cvv2?|cvc2?|csc|otp)\b|\bsecurity code\b|\bone time (code|password|pin)\b|\bpin (code|number)\b|\b(card|cc) ?(number|num|no|csc|cvc)\b|\bsort ?code\b|\baccount (number|num|no)\b/;
  for (const root of roots) {
    for (const element of root.querySelectorAll('*')) {
      if (element instanceof HTMLInputElement) {
        const letters = !/^(button|submit|reset|image|checkbox|radio|range|color|file|hidden)$/.test(element.type);
        const secret = element.type === 'password' || (letters && (/^pass$/i.test(element.name) || /^pass$/i.test(element.id) || secretNames.test(askedFor(element))))
          || !['', 'none'].includes(getComputedStyle(element).getPropertyValue('-webkit-text-security'));
        if (secret && element.type !== 'hidden' && near(element) && element.checkVisibility({ visibilityProperty: true })) secretBox = true;
      } else if (/^(IFRAME|FRAME|OBJECT|EMBED|FENCEDFRAME)$/.test(element.tagName)) {
        const box = element.getBoundingClientRect();
        if (!tiny(box.width, box.height) && near(element) && element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) framesShowing += 1;
      }
      const shadow = element instanceof HTMLElement ? chrome.dom.openOrClosedShadowRoot(element) : null;
      if (shadow) roots.push(shadow);
    }
  }
  const within = <T>(ms: number, start: (done: (value: T) => void) => void): Promise<T | null> =>
    new Promise((resolve) => { setTimeout(() => { resolve(null); }, ms); start(resolve); });
  const top = window === window.top;
  // Works across sites: the browser measures against the top page's window. No answer means we do not know, which counts as seen.
  const crossing = top ? true : await within<boolean>(400, (done) => {
    const watcher = new IntersectionObserver(([entry]) => { watcher.disconnect(); done(entry?.isIntersecting ?? true); });
    watcher.observe(document.documentElement);
  });
  // Just after a move Chrome can still be showing the old page. Two drawn frames prove the new one has been drawn.
  const painted = !top || document.visibilityState === 'hidden'
    || await within<boolean>(1000, (done) => { requestAnimationFrame(() => { requestAnimationFrame(() => { done(true); }); }); }) === true;
  return {
    secretBox, framesShowing, painted,
    outOfSight: !top && (tiny(innerWidth, innerHeight) || crossing === false),
    origin, empty: !document.body || (document.body.childElementCount === 0 && (document.body.textContent ?? '').trim() === ''),
    ready: document.readyState !== 'loading', ageMs: performance.now(), hidden: document.visibilityState === 'hidden',
  };
}

export const isHidden = (): boolean => document.visibilityState === 'hidden';

/** A video being watched: not a looping decoration, and either on screen or popped out. Silent ones count. */
export function videoPlaying(): boolean {
  if (document.pictureInPictureElement instanceof HTMLVideoElement && !document.pictureInPictureElement.paused) return true;
  if (document.visibilityState === 'hidden') return false;
  return [...document.querySelectorAll('video')].some((video) => {
    const box = video.getBoundingClientRect();
    return !video.paused && !video.ended && !video.loop && video.readyState > 2 && box.width >= 200 && box.height >= 110
      && box.bottom > 0 && box.top < innerHeight;
  });
}
