// Run after npm run build with Playwright on NODE_PATH. Only the isolated, in-memory server receives test accounts.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const port = 3201;
const origin = 'http://127.0.0.1:' + port;
const random = () => randomBytes(24).toString('hex');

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
  await button(controls, 'Log in').click();
  await dialog.getByLabel('Work email').fill(email);
  await field.fill(random());
  await button(dialog, 'Log in').click();
  await dialog.getByRole('alert').getByText(/Check your email and password/).waitFor();
  await field.fill(password);
  await button(dialog, 'Log in').click();
  await button(controls, 'Account').waitFor();
  console.log(engine.name(), 'signup, validation, persisted session, logout, failed and successful login passed');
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
  const server = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)], {
    env: {
      ...process.env, NODE_ENV: 'production', BETTER_AUTH_URL: origin, BETTER_AUTH_SECRET: random(),
      AUTH_DATABASE_PATH: ':memory:', GOOGLE_CLIENT_ID: random(), GOOGLE_CLIENT_SECRET: random(),
      GITHUB_CLIENT_ID: random(), GITHUB_CLIENT_SECRET: random(),
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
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
