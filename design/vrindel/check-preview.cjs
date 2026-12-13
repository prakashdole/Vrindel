// With Playwright available to Node, run `node design/vrindel/check-preview.cjs`.
// Set BROWSER=webkit to repeat with WebKit. The preview opens directly from disk.
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];

async function check(browser, width, height) {
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: phone, hasTouch: phone,
    reducedMotion: phone ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push(r.url()));
  await page.goto(pathToFileURL(join(__dirname, 'preview.html')).href);
  await page.evaluate(() => document.fonts.ready);
  const answer = page.locator('#answer');
  const activate = locator => phone ? locator.tap() : locator.click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
  const fits = await answer.evaluate(el => {
    const line = document.createRange();
    line.selectNodeContents(el);
    return line.getBoundingClientRect().bottom <= innerHeight;
  });
  assert(fits, 'The default reply must fit on the first screen');
  await activate(page.getByRole('button', { name: 'Add four seats' }));
  await activate(page.getByRole('button', { name: 'Raise ticket price by two dollars' }));
  await page.locator('#task').selectOption({ label: 'Estimate ticket sales.' });
  assert.match(await answer.textContent(), /44 seats × \$14 = \$616/);
  const plan = await page.locator('#plan').textContent();
  assert.match(plan, /44 seats at \$14/);
  assert.equal(await page.locator('.stub span').textContent(), '$14');
  const replies = new Set();
  for (const model of ['Open weights', 'Frontier', 'Fast']) {
    await activate(page.locator('.models label').filter({ hasText: model }));
    const reply = await answer.textContent();
    assert.match(reply, /\$616/);
    assert.equal(await page.locator('#plan').textContent(), plan);
    replies.add(reply);
  }
  assert.equal(replies.size, 3);
  for (const shot of ['wordmark', 'headline']) {
    for (const [index, pose] of ['Open', 'Turn', 'Set'].entries()) {
      await activate(page.locator('.review'));
      await activate(page.getByRole('button', { name: shot + ' ' + pose }));
      const source = await page.locator('#art').evaluate(async image => {
        await image.decode();
        return image.currentSrc;
      });
      const file = '0' + (index + 1) + '-' + pose.toLowerCase() + '.png';
      assert.equal(source, pathToFileURL(join(__dirname, shot, file)).href);
      assert.match(await answer.textContent(), /\$616/);
    }
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine.name(), width, height, 'passed');
}

(async () => {
  const browser = await engine.launch();
  try {
    for (const [width, height] of [[390, 844], [768, 1024], [1280, 720], [1440, 900]]) {
      await check(browser, width, height);
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
