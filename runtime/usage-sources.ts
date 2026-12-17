import { tmpdir } from 'node:os';
import { z } from 'zod';
import { codexClient, type Profile } from './adapters.js';
import { classifyFailure } from './errors.js';
import { authStatus, type AuthProvider } from './auth-status.js';
import { freshness, usageObservation, type UsageObservation } from './usage.js';
import type { Store } from './storage.js';

/** Outcome of reading provider usage. Every state is distinct and none of them blocks task recovery (P09.1). */
export type UsageRead = {
  provider: string;
  state: 'measured' | 'unsupported' | 'auth' | 'network' | 'failed';
  observations: UsageObservation[];
  plan: string | null;
  limitReached: boolean;
  detail: string;
};

const missing = (provider: string, observedAt: string): UsageObservation => ({ source: 'missing', metric: 'account_quota_percent', unit: 'percent', scope: 'account', value: null,
  window: { kind: 'none', seconds: null, resetsAt: null }, observedAt, origin: `${provider}:no-documented-source` });

/** Parse `account/rateLimits/read` of the Codex app-server. The account identifier in the response is never copied. */
export function parseCodexRateLimits(result: any, observedAt = new Date().toISOString()): Pick<UsageRead, 'observations' | 'plan' | 'limitReached'> {
  const observations: UsageObservation[] = [];
  const buckets: Record<string, any> = result?.rateLimitsByLimitId ?? (result?.rateLimits ? { [result.rateLimits.limitId ?? 'codex']: result.rateLimits } : {});
  for (const [id, bucket] of Object.entries(buckets)) {
    for (const slot of ['primary', 'secondary'] as const) {
      const window = bucket?.[slot];
      if (!window || !Number.isFinite(window.usedPercent) || window.usedPercent < 0) continue;
      const candidate = {
        source: 'measured' as const, metric: 'account_quota_percent' as const, unit: 'percent' as const, scope: 'account' as const,
        value: window.usedPercent,
        window: { kind: 'fixed' as const, seconds: Number.isInteger(window.windowDurationMins) && window.windowDurationMins > 0 ? window.windowDurationMins * 60 : null,
          resetsAt: Number.isInteger(window.resetsAt) && window.resetsAt > 0 && window.resetsAt <= 253402300799 ? new Date(window.resetsAt * 1000).toISOString() : null },
        observedAt, origin: `codex:${String(id).slice(0, 40)}:${slot}`,
      };
      const parsed = usageObservation.safeParse(candidate);
      if (parsed.success) observations.push(parsed.data);
    }
  }
  const first = Object.values(buckets)[0] as any;
  return { observations, plan: typeof first?.planType === 'string' ? first.planType : null,
    limitReached: Boolean(first?.rateLimitReachedType) || first?.spendControlReached === true };
}

export type CodexReader = (executable?: string | null) => Promise<any>;
const readCodex = async (executable?: string | null) => {
  const client = await codexClient(tmpdir(), executable);
  try { return await client.request('account/rateLimits/read', {}, 10_000); } finally { await client.stop(); }
};

export async function readUsage(provider: string, deps: { codex?: CodexReader; auth?: typeof authStatus; now?: Date; executable?: string | null } = {}): Promise<UsageRead> {
  const now = deps.now ?? new Date(); const observedAt = now.toISOString();
  if (provider !== 'codex') {
    return { provider, state: 'unsupported', observations: [missing(provider, observedAt)], plan: null, limitReached: false,
      detail: 'Nessuna fonte di quota documentata: la quota resta non disponibile e la batteria usa il budget personale' };
  }
  const login = await (deps.auth ?? authStatus)('codex' as AuthProvider, deps.executable);
  if (login.state !== 'ok') return { provider, state: 'auth', observations: [missing(provider, observedAt)], plan: null, limitReached: false, detail: `Accesso ${login.state}: nessuna quota letta` };
  try {
    const parsed = parseCodexRateLimits(await (deps.codex ?? readCodex)(deps.executable), deps.now?.toISOString());
    if (!parsed.observations.length) return { provider, state: 'unsupported', observations: [missing(provider, observedAt)], plan: parsed.plan, limitReached: parsed.limitReached, detail: 'Il provider non ha riportato finestre di quota' };
    return { provider, state: 'measured', ...parsed, detail: 'Quota account letta dal provider' };
  } catch (error) {
    const failure = classifyFailure(error instanceof Error ? error.message : String(error));
    const network = ['network', 'network_denied', 'server_unavailable'].includes(failure.cause);
    return { provider, state: network ? 'network' : failure.cause === 'auth' ? 'auth' : 'failed', observations: [missing(provider, observedAt)], plan: null, limitReached: false, detail: failure.action };
  }
}

/** Observations older than the freshness window are downgraded to stale before they are shown or stored. */
export function withFreshness(read: UsageRead, now = new Date()): UsageRead {
  return { ...read, observations: read.observations.map(observation => {
    if (observation.source === 'measured' && observation.window.resetsAt && Date.parse(observation.window.resetsAt) <= now.getTime()) {
      return { ...observation, source: 'stale' };
    }
    return freshness(observation, now);
  }) };
}

/** Use quota readings emitted by real Claude Code turns in this archive. Never start a turn to refresh them. */
export function parseClaudeRateLimits(info: unknown, observedAt: string): UsageRead {
  const data = z.object({ status: z.string().optional(), rateLimitType: z.string().optional(),
    utilization: z.unknown().optional(), resetsAt: z.unknown().optional(), unifiedWindows: z.record(z.string(), z.unknown()).optional() }).safeParse(info);
  const limits = data.data;
  const observations: UsageObservation[] = [];
  for (const [name, seconds] of [['five_hour', 18_000], ['seven_day', 604_800]] as const) {
    const value = z.object({ utilization: z.number().min(0).max(1), resetsAt: z.number().int().positive().max(253402300799) })
      .safeParse(limits?.unifiedWindows?.[name] ?? (limits?.rateLimitType === name ? limits : null));
    if (!value.success) continue;
    observations.push({ source: 'measured', metric: 'account_quota_percent', unit: 'percent', scope: 'account',
      value: value.data.utilization * 100, window: { kind: 'rolling', seconds, resetsAt: new Date(value.data.resetsAt * 1000).toISOString() },
      observedAt, origin: `claude:${name}` });
  }
  return { provider: 'claude', state: observations.length ? 'measured' : 'unsupported', observations,
    plan: null, limitReached: limits?.status === 'rejected', detail: observations.length
      ? 'Ultima lettura da un turno Lagoto' : 'Nessuna quota rilevata nei turni Lagoto' };
}

type UsageProfile = Pick<Profile, 'id' | 'provider' | 'name' | 'executable'>;
const REFRESH_MS = 5 * 60 * 1000;

/** Read the current display immediately. Network I/O stays outside the serial RPC queue. */
export class UsageOverview {
  private readonly codex = new Map<string | null, { read: UsageRead | null; pending: boolean; checkedAt: number }>();
  constructor(private readonly store: Store, private readonly reader = readUsage) {}

  read(force: boolean, now = new Date()) {
    const profiles = this.store.db.prepare('SELECT id, provider, name, executable FROM profiles WHERE enabled=1 ORDER BY provider,name,id').all() as UsageProfile[];
    const groups = new Map<string, UsageProfile[]>();
    for (const profile of profiles) {
      const key = JSON.stringify([profile.provider, profile.executable]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(profile);
    }
    return [...groups.values()].map(profiles => {
      const { id, provider, executable } = profiles[0]!;
      let reading: UsageRead | null = null, refreshing = false;
      if (provider === 'codex') {
        const entry = this.codex.get(executable) ?? { read: null, pending: false, checkedAt: 0 };
        if (!entry.pending && (force || !entry.checkedAt || now.getTime() - entry.checkedAt >= REFRESH_MS)) {
          entry.pending = true;
          this.codex.set(executable, entry);
          void this.reader(provider, { executable }).then(read => { entry.read = read; }, () => {
            entry.read = { provider, state: 'failed', observations: [], plan: null, limitReached: false, detail: 'Lettura della quota non riuscita' };
          }).finally(() => {
            entry.pending = false;
            entry.checkedAt = Date.now();
            this.store.publish('usage_changed');
          });
        }
        reading = entry.read;
        refreshing = entry.pending;
      } else if (provider === 'claude') {
        const latest = this.store.db.prepare(`SELECT events.created_at, events.payload -> '$.payload.rate_limit_info' AS info
          FROM events JOIN runs ON runs.id=events.run_id
          WHERE events.kind='raw' AND json_extract(events.payload,'$.payload.type')='rate_limit_event'
            AND runs.profile_id IN (SELECT value FROM json_each(?))
          ORDER BY events.seq DESC LIMIT 1`).get(JSON.stringify(profiles.map(profile => profile.id))) as { created_at: string; info: string | null } | undefined;
        reading = parseClaudeRateLimits(latest?.info ? JSON.parse(latest.info) : null, latest?.created_at ?? now.toISOString());
      }
      return { id, provider, profiles: profiles.map(profile => profile.name), refreshing,
        reading: reading ? withFreshness(reading, now) : null };
    });
  }
}
