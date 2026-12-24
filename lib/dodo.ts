import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { dodoConfig } from './auth-config';
import { isPlanId, tiers, type PlanId } from './plans';
import { store } from './store';
import { saveEntitlement, type Entitlement } from './entitlements';

export function dodoReady() {
  return !!dodoConfig;
}

async function dodoFetch(path: string, body?: unknown) {
  if (!dodoConfig) throw new Error('Dodo Payments is not configured.');
  const response = await fetch(dodoConfig.host + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + dodoConfig.key, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error('Dodo Payments rejected the request.');
  return data as Record<string, unknown>;
}

// The amount in Dodo must be the amount shown on the page, or checkout stays closed.
async function matchesPlan(product: string, plan: PlanId) {
  const { price } = await dodoFetch('/products/' + encodeURIComponent(product)) as { price?: Record<string, unknown> };
  return price?.type === 'recurring_price' && price.currency === 'USD' && price.price === tiers.find(tier => tier.id === plan)!.price * 100
    && price.payment_frequency_count === 1 && price.payment_frequency_interval === 'Month'
    && !price.trial_period_days && !price.discount && !price.discount_bps;
}

export async function createCheckout(input: {
  userId: string; email: string; name: string; plan: PlanId; origin: string;
}) {
  if (!dodoConfig) throw new Error('Dodo Payments is not configured.');
  if (!isPlanId(input.plan)) throw new Error('Choose Core or Pro.');
  const product = dodoConfig.products[input.plan];
  if (!await matchesPlan(product, input.plan)) throw new Error('The Dodo product does not match the plan.');
  const session = await dodoFetch('/checkouts', {
    product_cart: [{ product_id: product, quantity: 1 }],
    customer: { email: input.email, name: input.name },
    return_url: input.origin + '/?billing=complete#plans',
    cancel_url: input.origin + '/?billing=canceled#plans',
    metadata: { userId: input.userId, plan: input.plan },
  });
  const url = typeof session.checkout_url === 'string' ? session.checkout_url : '';
  const allowed = ['https://test.checkout.dodopayments.com', 'https://checkout.dodopayments.com'];
  if (!url || !allowed.includes(new URL(url).origin)) throw new Error('Dodo checkout did not return a usable URL.');
  return { url, sessionId: session.session_id };
}

export function verifyWebhook(raw: string, headers: Headers) {
  if (!dodoConfig) return false;
  const id = headers.get('webhook-id');
  const timestamp = headers.get('webhook-timestamp');
  const signature = headers.get('webhook-signature');
  if (!id || !timestamp || !signature) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const secret = dodoConfig.webhook.startsWith('whsec_') ? dodoConfig.webhook.slice(6) : dodoConfig.webhook;
  const key = Buffer.from(secret, 'base64');
  const expected = createHmac('sha256', key).update(`${id}.${timestamp}.${raw}`).digest();
  return signature.split(' ').some(part => {
    const value = part.startsWith('v1,') ? part.slice(3) : '';
    const received = Buffer.from(value, 'base64');
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

export function seenEvent(id: string) {
  return !!store().prepare('SELECT id FROM webhook_events WHERE id = ?').get(id);
}

export function rememberEvent(id: string) {
  try {
    store().prepare('INSERT INTO webhook_events (id, received_at) VALUES (?, ?)').run(id, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

/** The product is the only proof of what was bought. An unknown product grants nothing. */
function productPlan(product: unknown): PlanId | null {
  if (!dodoConfig || typeof product !== 'string') return null;
  if (product === dodoConfig.products.core) return 'core';
  if (product === dodoConfig.products.pro) return 'pro';
  return null;
}

const text = (value: unknown) => typeof value === 'string' && value ? value : null;

// Dodo keeps a subscription active until a scheduled cancellation takes effect, then reports it as cancelled.
function access(data: Record<string, unknown>): Pick<Entitlement, 'status' | 'renewsAt' | 'cancelAt'> | null {
  const next = text(data.next_billing_date);
  switch (data.status) {
    case 'active': return data.cancel_at_next_billing_date ? { status: 'ending', cancelAt: next } : { status: 'active', renewsAt: next };
    // A failed renewal keeps access until the provider's deadline.
    case 'past_due': return { status: 'ending', cancelAt: text(data.past_due_ends_at) ?? next };
    case 'on_hold': case 'failed': return { status: 'failed' };
    case 'cancelled': return { status: 'canceled' };
    case 'paused': case 'expired': return { status: 'expired' };
    case 'pending': return { status: 'pending' };
    default: return null;
  }
}

type Row = { user_id: string; status: string; provider: string; customer_id: string | null; subscription_id: string | null; updated_at: string };

/** Every subscription event carries the whole subscription, so each one is a full sync. Payment events grant nothing. */
export function applyDodoEvent(event: { type?: string; data?: Record<string, unknown>; timestamp?: string }) {
  if (!event.type?.startsWith('subscription.')) return;
  const data = event.data ?? {};
  const userId = text((data.metadata as Record<string, unknown> | undefined)?.userId);
  const subscriptionId = text(data.subscription_id);
  const plan = productPlan(data.product_id);
  const next = access(data);
  const at = Date.parse(event.timestamp ?? '');
  if (!userId || !subscriptionId || !plan || !next || Number.isNaN(at)) return;

  const rows = store().prepare('SELECT user_id, status, provider, customer_id, subscription_id, updated_at FROM subscriptions WHERE user_id = ? OR subscription_id = ?')
    .all(userId, subscriptionId) as Row[];
  if (rows.some(row => row.subscription_id === subscriptionId && row.user_id !== userId)) return;
  const current = rows.find(row => row.user_id === userId);
  if (current?.subscription_id === subscriptionId) {
    // Events can arrive late or out of order. Compare when they happened, not when they were saved.
    if (at < Date.parse(current.updated_at)) return;
  } else if (current) {
    // Another subscription may replace this one only by starting. Leftover news about an old one changes nothing.
    const live = current.status === 'active' || current.status === 'ending';
    if (next.status !== 'active' || (live && event.type !== 'subscription.active')) return;
  }
  saveEntitlement(userId, {
    ...next, plan, provider: 'dodo', subscriptionId,
    customerId: text((data.customer as Record<string, unknown> | undefined)?.customer_id), at: new Date(at).toISOString(),
  });
}

export async function createPortal(userId: string, origin: string) {
  const row = store().prepare("SELECT customer_id FROM subscriptions WHERE user_id = ? AND provider = 'dodo'").get(userId) as { customer_id: string | null } | undefined;
  if (!row?.customer_id) return null;
  const query = new URLSearchParams({ return_url: origin + '/chat/settings' });
  const session = await dodoFetch(`/customers/${encodeURIComponent(row.customer_id)}/customer-portal/session?${query}`, {});
  const url = new URL(String(session.link));
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.dodopayments.com')) throw new Error('Dodo returned an unexpected portal address.');
  return url.href;
}
