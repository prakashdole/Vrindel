// Preloaded only in the check-accounts child. The real Stripe SDK serializes the
// requests and verifies signatures. No credentials or HTTP calls leave the test.
const assert = require('node:assert/strict');
assert.equal(process.env.AUTH_DATABASE_PATH, ':memory:');
assert(process.send, 'Only run this fixture in the isolated account test');
const original = global.fetch;
const customer = 'cus_fixture';
const sessions = new Map();
const subscriptions = new Map();
const price = id => ({
  id, object: 'price', active: true, livemode: false, currency: 'usd', billing_scheme: 'per_unit',
  unit_amount: id === 'price_core' ? 1000 : 3000,
  recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed', trial_period_days: null },
});

global.fetch = async (input, init) => {
  const url = new URL(input.url || input);
  if (url.hostname !== 'api.stripe.com') return original(input, init);
  const request = new Request(input, init);
  const form = new URLSearchParams(await request.text());
  const path = url.pathname;
  if (path === '/v1/customers/search' || path === '/v1/customers' && request.method === 'GET' ||
      path === '/v1/subscriptions') {
    return Response.json({ object: 'list', data: [], has_more: false });
  }
  if (path === '/v1/customers') return Response.json({ object: 'customer', id: customer });
  if (path.startsWith('/v1/prices/')) return Response.json(price(path.split('/').at(-1)));
  if (path === '/v1/checkout/sessions' && request.method === 'POST') {
    const id = form.get('line_items[0][price]');
    const user = form.get('client_reference_id');
    const metadata = { userId: user, referenceId: user, subscriptionId: form.get('metadata[subscriptionId]') };
    const paid = id === 'price_pro';
    const session = {
      object: 'checkout.session', id: 'cs_test_' + id, mode: form.get('mode'),
      customer: form.get('customer'), client_reference_id: user, metadata,
      payment_status: paid ? 'paid' : 'unpaid', subscription: 'sub_' + id,
      url: 'https://checkout.stripe.com/c/pay/' + id,
      success_url: form.get('success_url'), cancel_url: form.get('cancel_url'),
    };
    const now = Math.floor(Date.now() / 1000);
    const subscription = {
      id: session.subscription, customer, metadata, object: 'subscription',
      status: paid ? 'active' : 'incomplete', cancel_at_period_end: false,
      items: { data: [{
        price: price(id), quantity: 1, current_period_start: now, current_period_end: now + 2592000,
      }] },
    };
    sessions.set(session.id, session);
    subscriptions.set(subscription.id, subscription);
    process.send({
      session, subscription, form: Object.fromEntries(form),
      idempotencyKey: request.headers.get('idempotency-key'),
    });
    return Response.json(session);
  }
  if (path.startsWith('/v1/checkout/sessions/')) return Response.json(sessions.get(path.split('/').at(-1)));
  if (path.startsWith('/v1/subscriptions/')) return Response.json(subscriptions.get(path.split('/').at(-1)));
  if (path === '/v1/billing_portal/sessions') {
    assert.equal(form.get('customer'), customer);
    assert.equal(form.get('return_url'), process.env.BETTER_AUTH_URL + '/#plans');
    return Response.json({ id: 'bps_fixture', url: 'https://billing.stripe.com/p/session/test' });
  }
  throw new Error('Unexpected Stripe request ' + request.method + ' ' + path);
};
