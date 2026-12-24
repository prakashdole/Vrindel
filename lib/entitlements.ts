import 'server-only';
import { isPlanId, type PlanId } from './plans';
import { store } from './store';

export type Entitlement = {
  plan: PlanId;
  status: 'active' | 'ending' | 'pending' | 'expired' | 'failed' | 'canceled';
  provider: 'dodo' | 'stripe' | 'test';
  renewsAt?: string | null;
  cancelAt?: string | null;
};

export function testEntitlement(): Entitlement | null {
  const plan = process.env.VRINDEL_TEST_PLAN;
  if (process.env.AUTH_DATABASE_PATH === ':memory:' && isPlanId(plan)) {
    return { plan, status: 'active', provider: 'test' };
  }
  return null;
}

export function readEntitlement(userId: string): Entitlement | null {
  const test = testEntitlement();
  if (test) return test;
  const row = store().prepare('SELECT plan, status, provider, renews_at, cancel_at FROM subscriptions WHERE user_id = ?').get(userId) as
    { plan: string; status: string; provider: string; renews_at: string | null; cancel_at: string | null } | undefined;
  if (!row || !isPlanId(row.plan)) return null;
  let status = row.status as Entitlement['status'];
  // Access stops on its end date even if the provider's last event never arrives. An unknown end date grants nothing.
  if (status === 'ending' && !(Date.parse(row.cancel_at ?? '') > Date.now())) status = 'expired';
  if (status === 'expired' || status === 'failed' || status === 'canceled' || status === 'pending') {
    return { plan: row.plan, status, provider: row.provider as Entitlement['provider'], renewsAt: row.renews_at, cancelAt: row.cancel_at };
  }
  return { plan: row.plan, status: status === 'ending' ? 'ending' : 'active', provider: row.provider as Entitlement['provider'], renewsAt: row.renews_at, cancelAt: row.cancel_at };
}

export function canChat(userId: string) {
  const entitlement = readEntitlement(userId);
  return !!entitlement && (entitlement.status === 'active' || entitlement.status === 'ending');
}

export function canUseModel(userId: string, model: { ownerGroup?: string }) {
  const entitlement = readEntitlement(userId);
  if (!entitlement || (entitlement.status !== 'active' && entitlement.status !== 'ending')) {
    return { ok: false as const, message: 'Choose a plan before sending a message.' };
  }
  if (entitlement.plan === 'core' && (model.ownerGroup === 'frontier' || model.ownerGroup === 'uncensored')) {
    return { ok: false as const, message: 'This model group has generous limited access on Core. No remaining allowance is available from an allowance service yet. Choose an unlimited model or Pro.' };
  }
  return { ok: true as const, plan: entitlement.plan };
}

export function saveEntitlement(userId: string, next: Entitlement & { customerId?: string | null; subscriptionId?: string | null; at?: string }) {
  store().prepare(`
    INSERT INTO subscriptions (user_id, plan, status, provider, customer_id, subscription_id, renews_at, cancel_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      plan = excluded.plan, status = excluded.status, provider = excluded.provider,
      customer_id = excluded.customer_id, subscription_id = excluded.subscription_id,
      renews_at = excluded.renews_at, cancel_at = excluded.cancel_at, updated_at = excluded.updated_at
  `).run(userId, next.plan, next.status, next.provider, next.customerId ?? null, next.subscriptionId ?? null,
    next.renewsAt ?? null, next.cancelAt ?? null, next.at ?? new Date().toISOString());
}
