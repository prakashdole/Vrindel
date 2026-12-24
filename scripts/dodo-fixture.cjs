// Isolated Dodo fixture. No credentials or HTTP calls leave the test process.
const assert = require('node:assert/strict');
assert.equal(process.env.AUTH_DATABASE_PATH, ':memory:');
assert(process.send, 'Only run this fixture in the isolated account test');
const original = global.fetch;
const sessions = new Map();
let wrongPrice = false;
process.on('message', message => { wrongPrice = !!message.wrongPrice; });

global.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname !== 'test.dodopayments.com') return original(input, init);
  const request = new Request(input, init);
  const body = request.method === 'POST' ? await request.json() : {};
  if (url.pathname === '/checkouts' && request.method === 'POST') {
    const product = body.product_cart?.[0]?.product_id;
    assert.equal(body.product_cart?.[0]?.quantity, 1);
    assert(!body.subscription_data?.trial_period_days);
    const id = 'cks_' + product;
    const session = {
      session_id: id,
      checkout_url: 'https://test.checkout.dodopayments.com/session/' + id,
      product, metadata: body.metadata, customer: body.customer,
    };
    sessions.set(id, session);
    process.send({ session });
    return Response.json(session);
  }
  const product = url.pathname.match(/^\/products\/pdt_(core|pro)$/);
  if (product && request.method === 'GET') return Response.json({ price: {
    type: 'recurring_price', currency: 'USD', price: wrongPrice ? 1200 : product[1] === 'pro' ? 3000 : 1000,
    payment_frequency_count: 1, payment_frequency_interval: 'Month', trial_period_days: 0, discount: 0,
  } });
  const portal = url.pathname.match(/^\/customers\/([\w-]+)\/customer-portal\/session$/);
  if (portal && request.method === 'POST') {
    process.send({ portal: { customer: portal[1], returnUrl: url.searchParams.get('return_url') } });
    return Response.json({ link: 'https://test.customer.dodopayments.com/session/' + portal[1] });
  }
  return Response.json({ message: 'Unhandled fixture path' }, { status: 404 });
};
