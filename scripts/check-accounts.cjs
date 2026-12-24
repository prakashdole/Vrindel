// Run after npm run build with Playwright on NODE_PATH. Only the isolated, in-memory server receives test accounts.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createHmac, randomBytes } = require('node:crypto');
const { once } = require('node:events');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const port = 3201;
const origin = 'http://127.0.0.1:' + port;
const random = () => randomBytes(24).toString('hex');
const webhookSecret = 'whsec_' + Buffer.from(random()).toString('base64');
const calls = [];
let server;

function sign(payload) {
  const id = 'evt_' + random();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const key = Buffer.from(webhookSecret.slice(6), 'base64');
  const signature = createHmac('sha256', key).update(`${id}.${timestamp}.${payload}`).digest('base64');
  return { id, timestamp, signature: 'v1,' + signature, payload };
}

// Every state a subscription can reach, driven by signed events and read back through the real routes.
async function checkSubscription(page, userId) {
  const later = new Date(Date.now() + 9 * 864e5).toISOString();
  const past = new Date(Date.now() - 864e5).toISOString();
  let clock = Date.parse('2026-02-01T00:00:00Z');
  const event = async (type, data = {}, at = clock += 60_000) => {
    const body = JSON.stringify({ type, timestamp: new Date(at).toISOString(), data: {
      metadata: { userId, plan: 'pro' }, status: 'active', subscription_id: 'sub_pro', product_id: 'pdt_pro',
      customer: { customer_id: 'cus_one' }, next_billing_date: later, ...data,
    } });
    const signed = sign(body);
    const response = await fetch(origin + '/api/billing/dodo/webhook', { method: 'POST', body, headers: {
      'webhook-id': signed.id, 'webhook-timestamp': signed.timestamp, 'webhook-signature': signed.signature,
    } });
    assert.equal(response.status, 200, type);
  };
  const expectPlan = async (plan, status, note) => {
    const { entitlement } = await (await page.request.get(origin + '/api/billing/status')).json();
    assert.deepEqual([entitlement?.plan, entitlement?.status], [plan, status], note);
    return entitlement;
  };
  const checkout = async plan => (await page.request.post(origin + '/api/billing/checkout', { data: { plan } })).status();

  await event('subscription.renewed');
  assert.equal((await expectPlan('pro', 'active', 'renewed')).renewsAt, later);
  await event('subscription.expired', { status: 'expired' }, clock - 3_600_000);
  await expectPlan('pro', 'active', 'an older event cannot undo a newer one');
  await event('subscription.updated', { product_id: 'pdt_unknown', status: 'expired' });
  await event('payment.succeeded', { product_id: 'pdt_core' });
  await expectPlan('pro', 'active', 'unknown products and payment events change nothing');
  await event('subscription.expired', { status: 'expired', metadata: { userId: 'someone-else' } });
  await expectPlan('pro', 'active', 'another account cannot touch this subscription');

  const before = calls.length;
  assert.equal(await checkout('core'), 409, 'a second subscription is refused');
  assert.equal(calls.length, before, 'no checkout reached the provider');
  await event('subscription.plan_changed', { product_id: 'pdt_core' });
  await expectPlan('core', 'active', 'the product decides the plan, not old metadata');
  await event('subscription.plan_changed');

  await event('subscription.updated', { cancel_at_next_billing_date: true });
  assert.equal((await expectPlan('pro', 'ending', 'scheduled cancellation keeps access')).cancelAt, later);
  await page.goto(origin + '/chat/settings');
  await page.getByRole('button', { name: 'Plan & billing' }).click();
  await page.getByText('Access until').waitFor();
  await page.route('https://test.customer.dodopayments.com/**', route => route.fulfill({ body: 'Portal' }));
  await page.getByRole('button', { name: 'Manage billing' }).click();
  await page.waitForURL('https://test.customer.dodopayments.com/session/cus_one');
  assert.deepEqual(calls.at(-1).portal, { customer: 'cus_one', returnUrl: origin + '/chat/settings' });

  await event('subscription.updated', { cancel_at_next_billing_date: true, next_billing_date: past });
  await expectPlan('pro', 'expired', 'access stops on the end date without a further event');
  await event('subscription.past_due', { status: 'past_due', past_due_ends_at: later });
  await expectPlan('pro', 'ending', 'a failed renewal keeps access until its deadline');
  await event('subscription.on_hold', { status: 'on_hold' });
  await expectPlan('pro', 'failed', 'on hold');
  await event('subscription.cancelled', { status: 'cancelled' });
  await expectPlan('pro', 'canceled', 'cancelled');
  await page.waitForTimeout(4100); // The double-click guard from the first checkout lasts four seconds.
  server.send({ wrongPrice: true });
  await page.waitForTimeout(100);
  assert.equal(await checkout('core'), 502, 'a product priced differently from the page cannot be bought');
  server.send({ wrongPrice: false });
  await page.waitForTimeout(100);
  assert.equal(await checkout('core'), 200, 'buying again is allowed once access has ended');
  await event('subscription.active', { subscription_id: 'sub_two', product_id: 'pdt_core', customer: { customer_id: 'cus_two' } });
  await expectPlan('core', 'active', 'a new subscription replaces an ended one');
  await event('subscription.expired', { status: 'expired' });
  await expectPlan('core', 'active', 'late news about the old subscription changes nothing');
  await event('subscription.plan_changed', { subscription_id: 'sub_two', customer: { customer_id: 'cus_two' } });
  await expectPlan('pro', 'active', 'upgrade');
  console.log(engine.name(), 'subscription lifecycle passed: renewal, stale events, wrong account, unknown product, plan change, cancellation, expiry, past due, repurchase and portal');
}

async function checkBilling(page) {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto(origin + '/#plans');
  await button('Choose Core').click();
  await page.getByRole('dialog').getByText('Review Core').waitFor();
  assert((await page.getByRole('dialog').innerText()).includes('$10 USD per month'));
  await page.keyboard.press('Escape');
  await page.locator('.plan-option').filter({ hasText: 'Pro' }).click();
  await button('Choose Pro').click();
  await page.getByRole('dialog').getByText('Review Pro').waitFor();
  await button('Continue with Pro').click();
  await page.waitForURL('https://test.checkout.dodopayments.com/**');
  assert.equal(calls.at(-1).session.product, 'pdt_pro');
  assert.equal(calls.at(-1).session.metadata.plan, 'pro');
  await page.goto(origin + '/?billing=canceled#plans');
  await page.getByText('Checkout canceled.').waitFor();
  await page.goto(origin + '/?billing=complete#plans');
  await page.getByText('Waiting for payment confirmation').waitFor();
  const payload = JSON.stringify({
    type: 'subscription.active',
    timestamp: '2026-01-01T00:00:00Z',
    data: { metadata: { userId: calls.at(-1).session.metadata.userId, plan: 'pro' }, status: 'active', subscription_id: 'sub_pro', product_id: 'pdt_pro', customer: { customer_id: 'cus_one' } },
  });
  const bad = sign(payload);
  assert.equal((await fetch(origin + '/api/billing/dodo/webhook', {
    method: 'POST', body: payload + ' ', headers: {
      'webhook-id': bad.id, 'webhook-timestamp': bad.timestamp, 'webhook-signature': bad.signature,
    },
  })).status, 400);
  const good = sign(payload);
  const headers = { 'webhook-id': good.id, 'webhook-timestamp': good.timestamp, 'webhook-signature': good.signature };
  assert.equal((await fetch(origin + '/api/billing/dodo/webhook', { method: 'POST', body: payload, headers })).status, 200);
  assert.equal((await fetch(origin + '/api/billing/dodo/webhook', { method: 'POST', body: payload, headers })).status, 200);
  await page.goto(origin + '/#plans');
  await page.getByText(/Current plan/).waitFor();
  const api = await page.request.post(origin + '/api/billing/checkout', { data: { plan: 'api' } });
  assert.equal(api.status(), 400);
  await checkSubscription(page, calls.at(-1).session.metadata.userId);
  console.log(engine.name(), 'Dodo fixture passed for review, canceled and unpaid returns, signed updates, duplicates and API rejection');
}

// A file stays with its message, so the next model can still read it, unless someone leaves it out.
async function checkFiles(page) {
  const button = name => page.getByRole('button', { name, exact: true });
  const message = page.getByLabel('Message', { exact: true });
  const say = async text => {
    await message.fill(text);
    await button('Send').click();
    await page.locator('.turn-model').last().getByText(text).waitFor();
    await button('Send').waitFor();
    return page.locator('.turn-model').last().innerText();
  };
  await page.locator('.toolbar input[type=file]').setInputFiles([
    { name: 'quotes.csv', mimeType: 'text/csv', buffer: Buffer.from('venue,cost\nTerrace,18000\n') },
    { name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('x') },
  ]);
  await page.getByRole('status').getByText(/photo\.png can’t be read/).waitFor();
  await button('Remove photo.png').click();
  assert.match(await say('Read the quotes.'), /Files: quotes\.csv/);
  assert.match(await say('And the follow-up?'), /Files: quotes\.csv/);
  await page.getByRole('button', { name: 'Review what’s shared' }).click();
  await page.getByRole('checkbox', { name: /quotes\.csv/ }).uncheck();
  await button('Close').click();
  assert.doesNotMatch(await say('Now without it.'), /Files:/);
  // Editing makes a new version. The excluded file must stay excluded in it.
  await page.locator('.turn-user').last().getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Edit message').fill('Edited, still without it.');
  await button('Save & resend').click();
  await page.locator('.turn-model').last().getByText('Edited, still without it.').waitFor();
  await button('Send').waitFor();
  assert.doesNotMatch(await say('Once more.'), /Files:/);
  // Stop keeps the partial answer and Retry finishes the same turn.
  const turns = await page.locator('.turn').count();
  await message.fill('one two three four five six seven eight nine ten '.repeat(4));
  await message.press('Enter');
  await message.press('Enter');
  await button('Stop').click();
  await page.locator('.turn-model').last().getByText('Stopped', { exact: true }).waitFor();
  assert.equal(await page.locator('.turn').count(), turns + 2, 'A double Enter must send once');
  await button('Retry').click();
  await page.locator('.turn-model').last().getByText('Stopped', { exact: true }).waitFor({ state: 'detached' });
  await button('Send').waitFor();
  assert.equal(await page.locator('.turn').count(), turns + 2);
  console.log(engine.name(), 'file continuity, exclusion, edited version, stop, retry and double send passed');
}

async function checkChat(page) {
  const button = name => page.getByRole('button', { name, exact: true });
  await page.goto(origin + '/chat');
  await page.getByRole('heading', { name: 'What are we figuring out today?' }).waitFor();
  await page.getByLabel('Message', { exact: true }).fill('A terrace costs ₹18,000. A café costs ₹4,000 plus ₹500 per guest. Which costs less for 30 people?');
  await button('Send').click();
  await page.getByText(/terrace saves ₹1,000/).waitFor();
  assert.equal(await page.getByLabel('Message', { exact: true }).inputValue(), '');
  await page.locator('.chat-model').first().waitFor();
  const firstModel = await page.locator('.chat-model').first().innerText();
  await button('Choose a model').click().catch(async () => page.locator('.chat-model-button').click());
  await page.getByRole('option', { name: /Fixture B/ }).click();
  await page.getByRole('status').getByText(/Continuing with Fixture B/).waitFor();
  await page.getByLabel('Message', { exact: true }).fill('What if six people cancel?');
  await button('Send').click();
  await page.getByText(/café costs ₹16,000/).waitFor();
  assert.equal(await page.getByLabel('Message', { exact: true }).inputValue(), '');
  const labels = await page.locator('.chat-model').allInnerTexts();
  assert.equal(labels.length, 2);
  assert.match(labels[0], new RegExp(firstModel.split(' · ')[0]));
  assert.match(labels[1], /Fixture B/);
  await page.getByText('Fixture B picks up from here').waitFor();
  await checkFiles(page);
  await page.getByRole('button', { name: 'Review what’s shared' }).click();
  await page.getByText('Only the new question').click();
  await page.keyboard.press('Escape');
  await page.getByLabel('Message', { exact: true }).fill('Summarize the cheaper option in one sentence.');
  await button('Compare').click();
  await page.getByRole('button', { name: 'Start compare' }).click();
  const pane = page.getByRole('complementary', { name: 'Compare answers' });
  // Only the new question was allowed, so neither model may see the thread.
  await pane.getByText(/Fixture A received 1 permitted turn\./).waitFor();
  const compareTab = pane.getByRole('button', { name: 'Fixture B', exact: true });
  if (await compareTab.count()) await compareTab.click();
  await pane.getByText(/Fixture B received 1 permitted turn\./).waitFor();
  await page.getByRole('button', { name: 'Use this answer' }).first().click();
  await page.getByRole('complementary', { name: 'Compare answers' }).waitFor({ state: 'detached' });
  await page.locator('.turn-user').last().getByText('Summarize the cheaper option in one sentence.').waitFor();
  await page.keyboard.press('Meta+k');
  await page.getByPlaceholder('Search chats').fill('no-such-thread');
  await page.getByText('No matching chats').waitFor();
  await button('Use this as a new question').click();
  await page.getByLabel('Message', { exact: true }).waitFor();
  await page.waitForFunction(() => document.querySelector('[aria-label="Message"]')?.value === 'no-such-thread');
  assert.equal(await page.getByLabel('Message', { exact: true }).inputValue(), 'no-such-thread');
  console.log(engine.name(), 'paid chat handoff, attribution, context review and search passed');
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
    await button(controls, 'Sign in').waitFor();
  };
  await page.goto(origin + '/#home');
  await button(controls, 'Sign in').click();
  await button(dialog, 'Sign up').click();
  await dialog.getByLabel('Email').fill(email);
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
  await button(dialog, 'Sign in').click();
  await dialog.getByLabel('Email').fill(email);
  const login = dialog.getByLabel('Password', { exact: true });
  await login.fill(random());
  await button(dialog, 'Sign in').click();
  await dialog.getByRole('alert').getByText(/Check your email and password/).waitFor();
  await login.fill(password);
  await button(dialog, 'Sign in').click();
  await dialog.getByRole('heading', { name: 'Review Core' }).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await button(controls, 'Account').waitFor();
  console.log(engine.name(), 'signup, validation, persisted session, logout, failed and successful login passed');
  await page.goto(origin + '/chat');
  await page.getByText(/Choose a plan/).waitFor();
  await page.getByLabel('Message', { exact: true }).fill('Keep this draft');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.getByRole('status').getByText(/draft is kept/i).waitFor();
  assert.equal(await page.getByLabel('Message', { exact: true }).inputValue(), 'Keep this draft');
  await checkBilling(page);
  await checkChat(page);
  await page.goto(origin + '/#home');
  await logout();

  for (const [provider, host] of [['google', 'accounts.google.com'], ['github', 'github.com']]) {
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
  server = spawn(process.execPath, ['--require', require.resolve('./dodo-fixture.cjs'), require.resolve('next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)], {
    env: {
      ...process.env, NODE_ENV: 'production', BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: random(),
      AUTH_DATABASE_PATH: ':memory:', APP_DATABASE_PATH: ':memory:',
      GOOGLE_CLIENT_ID: random(), GOOGLE_CLIENT_SECRET: random(),
      GITHUB_CLIENT_ID: random(), GITHUB_CLIENT_SECRET: random(),
      DODO_PAYMENTS_API_KEY: 'dodo_test_' + random(), DODO_PAYMENTS_WEBHOOK_KEY: webhookSecret,
      DODO_CORE_PRODUCT_ID: 'pdt_core', DODO_PRO_PRODUCT_ID: 'pdt_pro', DODO_PAYMENTS_ENVIRONMENT: 'test_mode',
      VRINDEL_FIXTURE_PROVIDER: '1', GEMINI_API_KEY: '',
    },
    stdio: ['ignore', 'pipe', 'inherit', 'ipc'],
  });
  server.on('message', message => { if (message.session || message.portal) calls.push(message); });
  let browser;
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Test server startup timed out')), 20000);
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
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://test.checkout.dodopayments.com/**', route => route.fulfill({ body: 'Hosted payment test' }));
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
