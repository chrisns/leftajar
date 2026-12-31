import { html, type Html } from './html.ts';

/** The part of Home Assistant's address that is this page's. */
export const base = '/leftajar';
export type Tab = 'now' | 'pictures' | 'limits' | 'laptops';
export type Place = { tab: Tab; /** On Pictures: only this child. */ childId: string | null };

// Material Design Icons, as everything else in Home Assistant uses.
const icons: Record<Tab | 'menu' | 'settings', string> = {
  menu: 'M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z',
  settings: 'M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z',
  now: 'M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.9L16.2,16.2Z',
  pictures: 'M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z',
  limits: 'M6,2H18V8H18V8L14,12L18,16V16H18V22H6V16H6V16L10,12L6,8V8H6V2M16,16.5L12,12.5L8,16.5V20H16V16.5M12,11.5L16,7.5V4H8V7.5L12,11.5Z',
  laptops: 'M4,6H20V16H4M20,18A2,2 0 0,0 22,16V6C22,4.89 21.1,4 20,4H4C2.89,4 2,4.89 2,6V16A2,2 0 0,0 4,18H0V20H24V18H20Z',
};
const words: Record<Tab, string> = { now: 'Now', pictures: 'Pictures', limits: 'Limits', laptops: 'Laptops' };
const icon = (name: keyof typeof icons): Html => html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${icons[name]}"/></svg>`;

/** An id is put in an address only as it is, so it is only ever letters that need no care there. */
export function placeAt(path: string): Place {
  const [, tab = '', child = ''] = path.split('/');
  const known = tab in words ? tab as Tab : 'now';
  return { tab: known, childId: known === 'pictures' && /^[\w-]{1,64}$/.test(child) ? child : null };
}
export const pathTo = (tab: Tab, childId: string | null = null): string => `${base}/${tab}${childId === null ? '' : '/' + childId}`;

const drawTabs = (now: Tab): Html => html`<nav class="tabs" data-key="tabs" aria-label="Leftajar">${(Object.keys(words) as Tab[]).map((tab) =>
  html`<a href="${pathTo(tab)}" data-go ${tab === now && html`aria-current="page"`}>${icon(tab)}<span>${words[tab]}</span></a>`)}</nav>`;

export type Frame = { narrow: boolean; /** Home Assistant's own list is out of sight. */ menu: boolean; settings: boolean; tab: Tab | null };
/** Laid out as Home Assistant lays out its own pages with tabs: along the top, or along the foot of a phone. */
export const frame = ({ narrow, menu, settings, tab }: Frame, inside: Html): Html => html`
  <header class="bar">${menu && html`<button class="round" data-key="menu" data-do="menu" aria-label="Show or hide the list of pages">${icon('menu')}</button>`}<h1>Leftajar</h1>
    ${!narrow && tab !== null && drawTabs(tab)}
    ${settings && html`<a class="round" data-key="settings" href="/config/integrations/integration/leftajar" data-go aria-label="Parents, children and other settings">${icon('settings')}</a>`}</header>
  <main tabindex="-1" data-key="main">${inside}</main>${narrow && tab !== null && drawTabs(tab)}`;
