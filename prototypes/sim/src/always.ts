import { ActivityReport, helpSites, SyncRequest } from '@prototype/contract';
import type { Stage } from './stage.ts';

/** True of every scenario, judged on what crossed the wire. Run after the last lid is closed. */
export function checkAlways(stage: Stage): void {
  const { wire, machines, world } = stage;
  const fromLaptops = wire.sent.filter((s) => machines.some((m) => m.laptop.label === s.from));
  const leak = fromLaptops.find((s) => helpSites.some((site) => s.body.toLowerCase().includes(site.domain)));
  stage.check('no help site was ever sent to the server', !leak, leak ? `${leak.route}: ${leak.body}` : '');

  for (const { laptop, link } of machines) {
    const mine = fromLaptops.filter((s) => s.from === laptop.label);
    const totals = new Map<string, number>();
    let fell = '';
    for (const { body } of mine.filter((s) => s.route === 'sync')) {
      const { localDate, seconds } = SyncRequest.parse(JSON.parse(body)).leisureHere;
      if (seconds < (totals.get(localDate) ?? 0)) fell ||= `${localDate}: ${totals.get(localDate)} then ${seconds}`;
      totals.set(localDate, seconds);
    }
    stage.check(`${laptop.label}: the day's leisure total never falls`, !fell, fell);

    const reports = mine.filter((s) => s.route === 'reportActivity').map((s) => ActivityReport.parse(JSON.parse(s.body)));
    const spans = [...new Map(reports.flatMap((r) => r.spans).map((s) => [s.id, s])).values()];
    const seconds = spans.reduce((sum, s) => sum + s.activeSeconds, 0);
    stage.check(`${laptop.label}: no second counted twice`, seconds <= laptop.openMs / 1000, `${seconds} s logged, lid open ${laptop.openMs / 1000} s`);
    if (link !== 'up' || !wire.serverUp) continue;
    // From the laptop's own totals: a sync only carries today's, so a day that ended offline is never sent as a total.
    const wrong = [...laptop.leisure].flatMap(([localDate, ms]) => {
      const logged = spans.reduce((sum, s) => sum + (s.category === 'leisure' && s.localDate === localDate ? s.activeSeconds : 0), 0);
      return Math.abs(logged - ms / 1000) > 2 ? [`${localDate}: charged ${ms / 1000} s, leisure in the log ${logged} s`] : [];
    });
    stage.check(`${laptop.label}: only leisure is charged`, wrong.length === 0, wrong.join('; '));
  }
  for (const [kind, detail] of world.faults) stage.check(`engine: ${kind}`, false, detail);
}
