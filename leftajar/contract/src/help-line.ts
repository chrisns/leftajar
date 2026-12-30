/**
 * Whom a child's pages say they can talk to. The parents choose it for the home: 'childline', 'none', or words of their own, shown as written.
 * It changes what our pages say and nothing else: help sites open, and are not pictured, whatever it is.
 */
export const childline = 'childline';
export const noHelpLine = 'none';
export const childlineSite = 'https://www.childline.org.uk/';

/** In plain words, for a page with no room for a button. null shows nothing: 'none', and a laptop that has not heard from home yet. */
export function helpWords(line: string | null): string | null {
  if (line === null || line === noHelpLine) return null;
  return line === childline ? 'Childline is always open: 0800 1111 or childline.org.uk' : line;
}
