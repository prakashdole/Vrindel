// Run after npm run build with Playwright on NODE_PATH. Only the isolated, in-memory server receives test accounts.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const port = 3201;
const origin = 'http://127.0.0.1:' + port;
const random = () => randomBytes(24).toString('hex');

const Stripe = require('stripe');
const webhookSecret = 'whsec_' + random();
const calls = [];

async function checkBilling(page) {
  const button = name => page.getByRole('button', { name, exact: true });
  const endpoint = origin + '/api/auth/subscription/';
  const webhook = origin + '/api/auth/stripe/webhook';
  const list = async () => (await page.request.get(endpoint + 'list')).json();
  const subscribe = async (plan, amount) => {
    await button('Choose ' + plan).click();
    await page.getByRole('dialog').getByText('Review ' + plan).waitFor();
    assert((await page.getByRole('dialog').innerText()).includes('$' + amount + ' USD per month'));
    await button('Continue to Stripe').click();
    await page.waitForURL('https://checkout.stripe.com/**');
    const { form, session, subscription, idempotencyKey } = calls.at(-1);
    assert.equal(session.mode, 'subscription');
    assert.equal(form['line_items[0][price]'], 'price_' + plan.toLowerCase());
    assert.equal(form['line_items[0][quantity]'], '1');
    assert.equal(form['adaptive_pricing[enabled]'], 'false');
    assert.equal(form['allowed_payment_method_types[0]'], 'card');
    assert(!Object.keys(form).some(key => key.includes('trial')));
    assert.equal(session.client_reference_id, form['metadata[userId]']);
    assert(session.metadata.subscriptionId && session.client_reference_id && idempotencyKey);
    assert.equal(session.cancel_url, origin + '/?billing=canceled#plans');
    assert.equal(new URL(session.success_url).origin, origin);
    return { session, subscription };
  };
  const sign = (type, object) => {
    const payload = JSON.stringify({ type, object: 'event', id: 'evt_' + random(), livemode: false, data: { object } });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: webhookSecret });
    return { payload, signature };
  };
  const deliver = async ({ payload, signature }) => (await fetch(webhook, {
    method: 'POST', body: payload, headers: { 'content-type': 'application/json', 'stripe-signature': signature },
  })).status;

  await page.route('https://*.stripe.com/**', route => route.fulfill({ body: 'Hosted payment test' }));
  assert.equal((await fetch(endpoint + 'list')).status, 401);
  assert.deepEqual(await list(), []);
  const request = { plan: 'core', successUrl: '/?billing=complete#plans', cancelUrl: '/?billing=canceled#plans', returnUrl: '/#plans' };
  for (const invalid of [{ seats: 2 }, { annual: true }, { plan: 'free' }, { referenceId: 'other' }, { successUrl: 'https://example.com/' }]) {
    const result = await page.request.post(endpoint + 'upgrade', { data: { ...request, ...invalid }, headers: { origin } });
    assert.equal(result.status(), 400);
  }
  assert.equal(calls.length, 0);
  await page.goto(origin + '/#plans');
  const core = await subscribe('Core', 10);
  await page.goto(core.session.cancel_url);
  await page.getByText('Checkout canceled.').waitFor();
  await page.goto(core.session.success_url.replace('{CHECKOUT_SESSION_ID}', core.session.id));
  await page.getByText(/Waiting for Stripe/).waitFor();
  assert.deepEqual(await list(), []);
  await page.goto(origin + '/#plans');
  const { session, subscription } = await subscribe('Pro', 30);
  const payment = sign('checkout.session.completed', session);
  assert.equal(await deliver({ ...payment, payload: payment.payload + ' ' }), 400);
  assert.deepEqual(await list(), []);
  await page.goto(session.success_url.replace('{CHECKOUT_SESSION_ID}', session.id));
  await button('Manage billing').waitFor();
  assert.equal(await deliver(payment), 200);
  assert.equal(await deliver(payment), 200);
  assert.deepEqual((await list()).map(s => s.plan), ['pro']);
  await button('Manage billing').click();
  await page.waitForURL('https://billing.stripe.com/**');
  assert.equal(await deliver(sign('customer.subscription.updated', { ...subscription, cancel_at_period_end: true })), 200);
  await page.goto(origin + '/#plans');
  await page.getByText(/Ends this billing period/).waitFor();
  assert.equal(await deliver(sign('customer.subscription.deleted', { ...subscription, status: 'canceled' })), 200);
  await page.reload();
  await button('Choose Core').waitFor();
  assert.deepEqual(await list(), []);
  console.log(engine.name(), 'Stripe fixture passed for both prices, canceled and unpaid returns, paid return, signed updates, duplicates, portal and cancellation');
}

async function checkAccount(page) {
  const email = random() + '@company.example';
  const password = random();
  const controls = page.locator('.nav .tools');
  const dialog = page.getByRole('dialog');
  const button = (where, name) => where.getByRole('button', { name, exact: true });
  const logout = async () => {
    await button(controls, 'Account').click();
    await dialog.getByText(email).waitFor();
    await button(dialog, 'Log out').click();
    await button(controls, 'Log in').waitFor();
  };
  await page.goto(origin + '/#home');
  await button(controls, 'Log in').click();
  await button(dialog, 'Sign up').click();
  await dialog.getByLabel('Work email').fill(email);
  const field = dialog.getByLabel('Password', { exact: true });
  await field.fill('short');
  await button(dialog, 'Create account').click();
  assert.equal(await field.evaluate(el => el.validity.tooShort), true);
  await button(dialog, 'Show password').click();
  assert.equal(await field.getAttribute('type'), 'text');
  await button(dialog, 'Hide password').click();
  await field.fill(password);
  await button(dialog, 'Create account').click();
  await button(controls, 'Account').waitFor();
  await page.reload();
  await logout();
  await page.goto(origin + '/#plans');
  await button(page, 'Choose Core').click();
  await dialog.getByText(/Continue to review Core/).waitFor();
  await button(dialog, 'Log in').click();
  await dialog.getByLabel('Work email').fill(email);
  await field.fill(random());
  await button(dialog, 'Log in').click();
  await dialog.getByRole('alert').getByText(/Check your email and password/).waitFor();
  await field.fill(password);
  await button(dialog, 'Log in').click();
  await dialog.getByRole('heading', { name: 'Review Core' }).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await button(controls, 'Account').waitFor();
  assert.equal(calls.length, 0);
  console.log(engine.name(), 'signup, validation, persisted session, logout, failed and successful login passed');
  await checkBilling(page);
  await logout();

  for (const [provider, host] of [['google', 'accounts.google.com'], ['github', 'github.com']]) {
    // Inspect provider redirects locally, without opening either external page.
    const response = await page.request.post(origin + '/api/auth/sign-in/social', {
      headers: { origin }, data: { provider, callbackURL: '/#home', disableRedirect: true },
    });
    assert.equal(response.status(), 200);
    const redirect = new URL((await response.json()).url);
    assert.equal(redirect.protocol, 'https:');
    assert.equal(redirect.hostname, host);
    assert.equal(redirect.searchParams.get('redirect_uri'), origin + '/api/auth/callback/' + provider);
    assert(redirect.searchParams.has('state'));
  }
  console.log(engine.name(), 'Google and GitHub authorization URLs passed');
}

(async () => {
  const server = spawn(process.execPath, ['--require', require.resolve('./stripe-fixture.cjs'), require.resolve('next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)], {
    env: {
      ...process.env, NODE_ENV: 'production', BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: random(),
      AUTH_DATABASE_PATH: ':memory:', GOOGLE_CLIENT_ID: random(), GOOGLE_CLIENT_SECRET: random(),
      GITHUB_CLIENT_ID: random(), GITHUB_CLIENT_SECRET: random(),
      STRIPE_SECRET_KEY: 'sk_test_' + random(), STRIPE_WEBHOOK_SECRET: webhookSecret,
      STRIPE_CORE_PRICE_ID: 'price_core', STRIPE_PRO_PRICE_ID: 'price_pro',
    },
    stdio: ['ignore', 'pipe', 'inherit', 'ipc'],
  });
  server.on('message', message => { if (message.session) calls.push(message); });
  let browser;
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Test server startup timed out')), 10000);
      server.stdout.on('data', chunk => {
        if (chunk.toString().includes('Ready in')) {
          clearTimeout(timeout);
          resolve();
        }
      });
      server.once('exit', () => { clearTimeout(timeout); reject(new Error('Test server stopped')); });
    });
    browser = await engine.launch();
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await checkAccount(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    if (server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
