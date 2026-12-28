import type { SiteMatch } from '@prototype/contract';
import type { App } from './app.ts';
import { h, openSheet } from './dom.ts';
import { editPolicy, removeHomeworkSite } from './edits.ts';
import { categoryWords, policyOf } from './home.ts';
import { homeworkSiteSheet } from './sheets.ts';
import { sameSite, siteName } from './site.ts';
import { categoryOf } from './state.ts';

export function sitesPage(app: App): HTMLElement[] {
  const list = h('ul', { class: 'sites' });
  const fill = (): void => {
    const policies = [...app.state.policies.values()];
    const matches: SiteMatch[] = [];
    for (const rule of policies.flatMap((p) => p.rules)) {
      if (rule.category === 'homework' && !matches.some((m) => sameSite(m, rule.match))) matches.push(rule.match);
    }
    matches.sort((a, b) => siteName(a).localeCompare(siteName(b)));
    list.replaceChildren(...matches.map((match) => {
      const who = policies.filter((p) => p.rules.some((r) => r.category === 'homework' && sameSite(r.match, match)));
      return h('li', {}, h('p', {}, siteName(match), h('small', {}, who.map((p) => p.childName).join(' and '))),
        h('button', { class: 'link', 'aria-label': 'Remove ' + siteName(match), onclick: () => remove(match, who.map((p) => p.childId)) }, 'Remove'));
    }));
  };
  const remove = (match: SiteMatch, childIds: string[]): void => {
    const after = childIds.map((id) => {
      const policy = policyOf(app, id);
      const category = categoryOf({ ...policy, ...removeHomeworkSite(policy, match) }, 'https://' + siteName(match), app.now());
      return `${policy.childName}: ${categoryWords[category].toLowerCase()}`;
    });
    openSheet({
      title: 'Remove ' + siteName(match), danger: true,
      body: [h('p', {}, 'It will stop counting as homework. It becomes:'), h('ul', {}, after.map((line) => h('li', {}, line)))],
      action: () => 'Remove',
      run: async () => {
        for (const id of childIds) await editPolicy(app.call, id, (latest) => removeHomeworkSite(latest, match));
        app.say(siteName(match) + ' is no longer homework.');
        await app.refresh();
        fill();
      },
    });
  };
  fill();
  return [
    h('nav', {}, h('a', { href: '#' }, '← Back to today')),
    h('header', { class: 'top' }, h('h1', { tabindex: -1 }, 'Homework sites'), h('p', {}, 'Open in homework hours, and never use play time.')),
    h('p', { class: 'actions' }, h('button', { class: 'primary', onclick: () => homeworkSiteSheet(app, fill) }, 'Add a homework site')), list,
  ];
}
