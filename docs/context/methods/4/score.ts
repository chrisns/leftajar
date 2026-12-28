// node score.ts [--live] [--list] [--even]   Odd sets only unless --even is given.
// --even is for whoever marks this method. Do not tune after using it.
import { readFileSync } from 'node:fs';
import { judge, judgeLive, type Session } from './match.ts';

const has = (f: string) => process.argv.includes(f);
const root = new URL('../../', import.meta.url);
const load = (p: string): any => { const j = JSON.parse(readFileSync(new URL(p, root), 'utf8')); return Array.isArray(j) ? j : Object.values(j).find((v) => Array.isArray(v) && (v as any[])[0]?.id); };

type Tally = Record<string, [number, number]>;                       // truth label -> [called school, minutes]
const groups: Record<string, Tally> = { 'task typed by parent': {}, 'no task typed': {} };
const stretch: Record<string, number> = { right: 0, cannotTell: 0, wrongFree: 0, unclearCalledSchool: 0, unclearLeftAlone: 0, total: 0 };
const list: string[] = [];
const badSessions = new Set<string>();
for (let set = has('--even') ? 2 : 1; set <= 40; set += 2) {
  const truth = new Map<string, any>(load('truth/' + set + '.json').map((t: any) => [t.id, t]));
  for (const s of load('sessions/' + set + '.json') as Session[]) {
    const said = new Map<string, string>();
    for (const a of (has('--live') ? judgeLive : judge)(s)) for (const m of s.minutes) if (m.time >= a.from && m.time <= a.to) said.set(m.time, a.answer === 'school' ? a.reason : '');
    const g = groups[s.known_assignments?.length ? 'task typed by parent' : 'no task typed'];
    const t = truth.get(s.id);
    if (!t) throw new Error('no truth for ' + s.id);
    for (const st of t.stretches ?? t.truth) {
      const label = st.label ?? st.truth;
      if (!label) throw new Error('no label in ' + s.id);
      const inside = s.minutes.filter((m) => m.time >= st.from && m.time <= st.to);
      const yes = inside.filter((m) => said.get(m.time));
      g[label] ??= [0, 0]; g[label][0] += yes.length; g[label][1] += inside.length;
      const school = yes.length * 2 > inside.length;
      const okSchool = label === 'school' || (st.also_acceptable ?? []).includes('school');
      stretch.total++;
      if (label === 'truly unclear' && !okSchool) stretch[school ? 'unclearCalledSchool' : 'unclearLeftAlone']++;
      else if (!school) stretch.cannotTell++;
      else if (okSchool) stretch.right++;
      else { stretch.wrongFree++; badSessions.add(s.id); }
      if (has('--list') && yes.length && !okSchool) list.push(s.id + ' ' + st.from + '-' + st.to + ' [' + label + '] ' + yes.length + '/' + inside.length + ' ' + yes[0].time + ' ' + yes[0].title + ' > ' + said.get(yes[0].time));
      if (has('--list') && label === 'school' && s.known_assignments?.length && yes.length < inside.length) list.push('  missed ' + s.id + ' ' + st.from + '-' + st.to + ' ' + yes.length + '/' + inside.length + ' ' + inside.filter((m) => !said.get(m.time)).slice(0, 4).map((m) => m.time + ' ' + m.title).join(' ; '));
    }
  }
}
for (const [name, g] of Object.entries(groups)) {
  console.log(name);
  for (const [label, [yes, all]] of Object.entries(g)) console.log('  ' + label.padEnd(18) + String(yes).padStart(5) + ' of ' + String(all).padStart(5) + ' minutes called school');
}
console.log(stretch, 'sessions with a wrong "school":', [...badSessions].join(' ') || 'none');
if (list.length) console.log(list.join('\n'));
