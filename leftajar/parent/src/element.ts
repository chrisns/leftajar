import type { Hass } from './hass.ts';
import { startPage, type Given, type Page } from './page.ts';
import panel from './panel.css';
import shared from './style.css';

/** The parents' page, as Home Assistant puts it in place: see page.py in home-assistant/. It is made anew each time it comes back on screen. */
class LeftajarPage extends HTMLElement {
  #given: Given | null = null;
  #page: Page | null = null;
  #seen = '';
  readonly #root = this.attachShadow({ mode: 'open' });

  // Home Assistant sets these before the page is on the screen, and `hass` again each time anything in the whole house changes.
  set hass(hass: Hass) { this.#take({ hass }); }
  set narrow(narrow: boolean) { this.#take({ narrow }); }
  set route(route: { path: string } | undefined) { this.#take({ path: route?.path ?? '' }); }

  #take(some: Partial<Given>): void {
    this.#given = { narrow: false, path: '', ...this.#given, ...some } as Given;
    const { hass, narrow, path } = this.#given;
    if (!hass) return;
    const seen = JSON.stringify([narrow, path, hass.themes?.darkMode, hass.dockedSidebar, hass.kioskMode, hass.user?.is_admin, hass.config.time_zone]);
    if (seen === this.#seen) return;
    this.#seen = seen;
    this.toggleAttribute('narrow', narrow);
    this.style.colorScheme = hass.themes?.darkMode ? 'dark' : 'light';
    if (this.#page) this.#page.given(); else this.#start();
  }
  #start(): void {
    if (!this.isConnected || !this.#seen || this.#page) return;
    const style = document.createElement('style');
    style.textContent = shared + panel;
    this.#root.replaceChildren(style);
    this.#page = startPage(this.#root, () => this.#given!);
  }
  connectedCallback(): void { this.lang = 'en-GB'; this.#start(); }
  disconnectedCallback(): void { this.#page?.stop(); this.#page = null; }
}
// Home Assistant can ask for this file again after an update, and a name is taken for good.
if (!customElements.get('leftajar-page')) customElements.define('leftajar-page', LeftajarPage);
