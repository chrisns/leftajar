// A rem inside our boxes would be the site's: 10 pixels on YouTube. So none may reach the page.
import { expect, test, vi } from 'vitest';
import { el, hardened } from '../../src/enforce/page/box.ts';

test('our sizes do not follow the site: every rem of ours is said as 16 pixels', () => {
  vi.stubGlobal('document', { createElement: () => ({ style: {} }) });
  expect(hardened('margin:1.2rem 0 0;font-size:.9rem')).toBe('all:initial!important;margin:19.2px 0 0!important;font-size:14.4px!important');
  expect(el('div', '', 'padding:.5rem 1rem;min-height:1.5em').style.cssText).toBe('padding:8px 16px;min-height:1.5em');
  vi.unstubAllGlobals();
});
