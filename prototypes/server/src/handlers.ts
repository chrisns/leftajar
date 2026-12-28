import { randomUUID } from 'node:crypto';
import {
  ApiError, isConfidential, localNow, planFor, withLastingRule, type Command, type Decision, type Handlers, type Overview, type Policy,
} from '@prototype/contract';
import { dayView, saveActivity } from './activity.ts';
import { audit, daySeconds, iso, type Core } from './core.ts';
import { idFor, isKnown, queueCommand } from './commands.ts';
import { all, get, run, transaction } from './db.ts';
import { createCode, deviceIds, deviceViews, enrolDevice, GuessLimit, leisureUsed } from './devices.ts';
import { childTopic, parentsTopic } from './hub.ts';
import { changePolicy, childIds, currentPolicy, withGrants } from './policies.ts';
import { loadPicture, savePicture } from './screenshots.ts';
import { createSync } from './sync.ts';

const maxOpenRequests = 20;
/** A child who is away for a few days should still hear the answer. */
const dayMs = 86_400_000;
const decisionLifeMs = 7 * dayMs;

export function createHandlers(core: Core, tidyUp: () => Promise<void>): Handlers {
  const { db, hub } = core;
  const guesses = new GuessLimit(core);
  const wakeAll = (childId: string): void => { hub.wake(childTopic(childId)); hub.wake(parentsTopic); };

  return {
    // ---------- Laptop ----------

    async enrol(input) {
      guesses.check();
      const enrolled = transaction(db, () => enrolDevice(core, input));
      if (!enrolled) {
        guesses.fail();
        throw new ApiError('unauthorised', 'That code is wrong, used or too old');
      }
      const policy = currentPolicy(core, enrolled.childId);
      core.notify({ kind: 'laptop-enrolled', childName: policy.childName, deviceName: input.deviceName });
      hub.wake(parentsTopic);
      return { deviceId: enrolled.deviceId, token: enrolled.token, policy };
    },

    sync: createSync(core),

    async reportActivity(input, { caller }) {
      saveActivity(core, caller, input);
      hub.wake(parentsTopic);
      return {};
    },

    async uploadScreenshot(input, { caller }) {
      await savePicture(core, caller, input);
      hub.wake(parentsTopic);
      return {};
    },

    async askParent(input, { caller }) {
      const { childId, deviceId } = caller;
      const policy = currentPolicy(core, childId);
      if (input.kind === 'site' && isConfidential(policy, input.url)) return {};
      const isNew = transaction(db, () => {
        const known = get<{ device_id: string }>(db, 'SELECT device_id FROM requests WHERE id = ?', input.id);
        if (known && known.device_id !== deviceId) throw new ApiError('conflict', 'That id is taken');
        if (known) return false;
        const open = get<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM requests WHERE child_id = ? AND decision_json IS NULL', childId)!.n;
        if (open >= maxOpenRequests) throw new ApiError('too-many', 'Wait for an answer to the requests already made');
        // A question may wait offline for days, and a clock may be wrong. A date that is neither is replaced by today's.
        const age = core.now() - Date.parse(input.createdAt);
        const createdAt = age > policy.retentionDays * dayMs || age < -dayMs ? iso(core.now()) : input.createdAt;
        run(db, 'INSERT INTO requests (id, device_id, child_id, received_at, json) VALUES (?, ?, ?, ?, ?)',
          input.id, deviceId, childId, core.now(), JSON.stringify({ ...input, createdAt }));
        return true;
      });
      if (isNew) {
        core.notify({ kind: 'request', childName: policy.childName, wants: input.kind });
        hub.wake(parentsTopic);
      }
      return {};
    },

    myDay: async ({ localDate }, { caller }) => dayView(core, caller.childId, localDate),

    // ---------- Parent ----------

    async overview() {
      return {
        serverTime: iso(core.now()),
        children: childIds(core).map((childId) => childOverview(core, currentPolicy(core, childId))),
        openRequests: all<{ child_id: string; device_id: string; json: string }>(db,
          'SELECT child_id, device_id, json FROM requests WHERE decision_json IS NULL ORDER BY received_at, id')
          .map((row) => ({ childId: row.child_id, deviceId: row.device_id, request: JSON.parse(row.json) as Overview['openRequests'][number]['request'] })),
      };
    },

    async createEnrolmentCode({ childId }, { caller }) {
      return transaction(db, () => {
        currentPolicy(core, childId);
        audit(core, caller.name, 'enrolment-code-created', childId, null);
        return createCode(core, childId);
      });
    },

    getPolicy: async ({ childId }) => currentPolicy(core, childId),

    async savePolicy({ childId, baseVersion, draft }, { caller }) {
      const saved = transaction(db, () => {
        const { version } = currentPolicy(core, childId);
        if (version !== baseVersion) throw new ApiError('conflict', `The policy is now version ${version}. Load it and try again`);
        const policy = changePolicy(core, childId, caller.name, () => draft);
        audit(core, caller.name, 'policy-saved', childId, `version ${policy.version}`);
        return policy;
      });
      wakeAll(childId);
      await tidyUp(); // Retention may be shorter now, or a site newly confidential.
      return saved;
    },

    day: async ({ childId, localDate }) => dayView(core, childId, localDate),

    async screenshot({ screenshotId }, { caller }) {
      const { childId, upload } = await loadPicture(core, screenshotId);
      audit(core, caller.name, 'picture-viewed', childId, screenshotId);
      return upload;
    },

    async sendCommand({ childId, deviceId, expiresAt, body, onceId }, { caller }) {
      const commandIds = transaction(db, () => {
        const policy = currentPolicy(core, childId);
        const owned = deviceIds(core, childId);
        if (deviceId !== null && !owned.includes(deviceId)) throw new ApiError('not-found', 'That child has no such laptop');
        const targets = deviceId === null ? owned : [deviceId];
        // A grant still counts with no laptop, because it lives in the policy.
        if (targets.length === 0 && body.type !== 'grant') throw new ApiError('not-found', 'That child has no laptop yet');
        // All were queued together, so one that is here means they all were. A laptop added since has nothing to be told.
        const before = onceId === undefined ? [] : targets.map((id) => idFor(onceId, id)).filter((id) => isKnown(core, id));
        if (before.length > 0) return before;
        if (Date.parse(expiresAt) <= core.now()) throw new ApiError('bad-request', 'That command would already have expired');
        if (body.type === 'capture-now' && policy.screenshots.mode === 'off') throw new ApiError('conflict', 'Pictures are off for this child');
        if (body.type === 'close-tab' && isConfidential(policy, body.url)) throw new ApiError('bad-request', 'That page cannot be closed from here');
        if (body.type === 'grant') {
          changePolicy(core, childId, caller.name, (p) => ({ ...p, grants: withGrants(core, p, [body.grant]) }));
        }
        audit(core, caller.name, 'command-sent', childId, body.type);
        return targets.map((id) => queueCommand(core, id, body, Date.parse(expiresAt), onceId === undefined ? undefined : idFor(onceId, id)));
      });
      wakeAll(childId);
      return { commandIds };
    },

    async decide(input, { caller }) {
      type Row = { child_id: string; device_id: string; decision_input_json: string | null; decision_json: string | null };
      const { childId, decision } = transaction(db, () => {
        const row = get<Row>(db, 'SELECT * FROM requests WHERE id = ?', input.requestId);
        if (!row) throw new ApiError('not-found', 'No such request');
        if (row.decision_json !== null) {
          // The same answer again is a retry; a different one means the other parent got there first.
          if (row.decision_input_json !== JSON.stringify(input)) throw new ApiError('conflict', 'That request has already been answered');
          return { childId: row.child_id, decision: JSON.parse(row.decision_json) as Decision };
        }
        const { addRule } = input;
        if (input.outcome === 'approved') {
          changePolicy(core, row.child_id, caller.name, (p) => {
            const ruled = addRule === null ? p : withLastingRule(p, addRule, iso(core.now()), randomUUID);
            return { ...ruled, grants: withGrants(core, ruled, input.grants) };
          });
        }
        const made: Decision = { ...input, decidedAt: iso(core.now()), decidedBy: caller.name };
        run(db, 'UPDATE requests SET decision_input_json = ?, decision_json = ? WHERE id = ?', JSON.stringify(input), JSON.stringify(made), input.requestId);
        const body: Command['body'] = { type: 'decision', decision: made };
        queueCommand(core, row.device_id, body, core.now() + decisionLifeMs);
        audit(core, caller.name, 'request-decided', row.child_id, input.outcome);
        return { childId: row.child_id, decision: made };
      });
      wakeAll(childId);
      return decision;
    },
  };
}

function childOverview(core: Core, policy: Policy): Overview['children'][number] {
  const day = localNow(iso(core.now()), policy.timeZone);
  const granted = policy.grants.reduce((sum, g) => sum + (g.kind === 'time' && g.localDate === day.localDate ? g.minutes : 0), 0);
  return {
    childId: policy.childId, name: policy.childName, policyVersion: policy.version,
    leisureToday: leisureUsed(core, policy.childId, day.localDate, null),
    leisureAllowanceSeconds: daySeconds((planFor(policy, day).leisureMinutes + granted) * 60),
    devices: deviceViews(core, policy.childId),
  };
}
