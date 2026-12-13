// Start the production server first. Playwright can be supplied via NODE_PATH.
// Set BROWSER=webkit to check another engine, or SITE to test a different port.
const { strict: assert } = require('node:assert');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const site = process.env.SITE || 'http://127.0.0.1:3000/';

async function visit(browser, width, height) {
  const mobile = width <= 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push([response.status(), response.url()]);
  });
  const jump = (selector, offset = 0) => page.evaluate(([sel, offset]) => {
    const y = scrollY + document.querySelector(sel).getBoundingClientRect().top;
    scrollTo({ top: y + offset * innerHeight, behavior: 'instant' });
  }, [selector, offset]);
  const at = hash => page.waitForFunction(hash => location.hash === hash &&
    Math.abs(document.querySelector(hash).getBoundingClientRect().top) < 2, hash);
  const frame = (id, n) => page.waitForSelector('#' + id + '[data-frame="' + n + '"]', { state: 'attached' });
  const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
  const finish = async () => {
    assert.deepEqual(errors, []);
    await page.close();
  };
  return { page, jump, frame, at, activate, finish };
}

async function check(browser, width, height) {
  const { page, jump, frame, activate, at, finish } = await visit(browser, width, height);
  console.log(engine.name(), width, height, 'story');
  await page.goto(site);
  await frame('ribbon', 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  assert.match(await page.title(), /VRINDEL/);
  assert(!await page.locator('.welcome').isVisible());
  assert.equal(await page.locator('.sound').getAttribute('aria-pressed'), 'false');
  assert.match(await page.locator('.opening').innerText(), /Every idea starts somewhere/);
  if (width === 3840) await page.waitForFunction(() => document.querySelector('#ribbon').width === 3840);
  await jump('#intro', 1.4);
  await page.waitForFunction(() => {
    const index = Number(document.querySelector('#ribbon').dataset.frame);
    return index > 30 && index < 266;
  });
  await page.evaluate(() => {
    const travel = document.querySelector('#home').offsetTop - innerHeight * .26;
    scrollTo({top: (travel + .52 * innerHeight) / 2, behavior: 'instant'});
  });
  await page.waitForFunction(() => {
    const n = Number(document.querySelector('#ribbon').dataset.frame);
    return n >= 273 && n <= 274;
  });
  await jump('#intro', 2.9);
  await page.waitForFunction(() => Number(document.querySelector('#ribbon').dataset.frame) > 281);
  await jump('#intro');
  await frame('ribbon', 1);
  await activate('.skip');
  await frame('ribbon', 546);
  await page.waitForSelector('.open h1');
  assert(await page.locator('h1').evaluate(el => el.getBoundingClientRect().bottom < innerHeight));
  assert.equal(await page.locator('#resources a').count(), 3);
  assert.deepEqual(await page.locator('#resources a').evaluateAll(links => links.map(a => a.pathname)), ['/guides','/about','/help']);
  if (width === 3840) await page.waitForFunction(() => document.querySelector('#ribbon').width === 3840);
  const compact = width > height && height <= 600;
  if (!compact) await page.locator('.composer input[value="Open"]').check();
  await jump('#overview', -.35);
  await page.waitForFunction(() => Number(document.querySelector('.wire').style.opacity) > .8);
  await jump('#overview');
  await frame('robot', 124);
  await page.waitForFunction(() => {
    const sketch = document.querySelector('.sketch');
    return sketch.naturalWidth && getComputedStyle(sketch).opacity === '1';
  });
  await jump('#preview');
  await frame('robot', 102);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.sketch')).opacity === '0');
  const original = page.locator('.reply');
  const context = await original.innerText();
  assert.match(context, compact ? /Frontier/ : /Open/);
  assert.match(context, /40/);
  const outputs = new Set();
  for (const name of ['Fast','Open','Frontier']) {
    await page.locator('.continue input[value="' + name + '"]').check();
    assert.equal(await original.innerText(), context);
    outputs.add(await page.locator('.invitation p').innerText());
  }
  assert.equal(outputs.size, 3);
  const ticket = await page.locator('.ticket').boundingBox();
  assert(ticket.x >= 0 && ticket.x + ticket.width <= width, 'Ticket must stay inside the viewport');
  await jump('#models');
  await frame('robot', 102);
  await page.waitForSelector('.model-panel input[value="Frontier"]:checked', {state:'attached'});
  await jump('#models', .91);
  await page.waitForFunction(() => {
    const n = Number(document.querySelector('#robot').dataset.frame);
    return n > 1 && n < 102;
  });
  await page.waitForSelector('.model-panel input[value="Fast"]:checked', {state:'attached'});
  const heading = page.locator('.model-panel h2');
  const title = await heading.boundingBox();
  const nav = await page.locator('.nav').boundingBox();
  assert(title.y >= nav.y + nav.height, 'Family name should clear the fixed navigation');
  await page.locator('.model-panel input[value="Open"]').check();
  assert.equal(await heading.innerText(), 'Open weights');
  assert.match(await page.locator('.sample').innerText(), /seatsLeft/);
  await jump('#modes');
  await frame('robot', 1);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.optic')).opacity === '1');
  await activate('#modes .text-link');
  await at('#plans');
  assert.deepEqual(await page.locator('.tier-head strong').allInnerTexts(), ['$10', '$30']);
  assert.equal(await page.locator('.tiers article dl').count(), 2);
  for (const card of await page.locator('.tiers article').all()) assert.equal(await card.locator('dt').count(), 5);
  await jump('#models');
  await frame('robot', 102);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.optic')).opacity === '0');
  await jump('#intro');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('main:not(.motion) h1');
  assert(!await page.locator('.cue').isVisible());
  assert(!await page.locator('.replay').isVisible());
  assert.equal(await page.locator('#ribbon').getAttribute('data-frame'), null);
  await jump('#modes');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.still')).filter.includes('hue-rotate'));
  assert(!await page.locator('.optic').isVisible(), 'The rotated eye cannot overlay a static frontal portrait');
  await jump('#cinema');
  await activate('.cinema .silver');
  await page.waitForSelector('dialog[open]');
  assert(await page.locator('video').evaluate(video => video.paused));
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog', {state:'hidden'});
  await finish();
}

async function navigation(browser, width, height) {
  const {page, activate, at, frame, finish} = await visit(browser, width, height);
  console.log(engine.name(), width, 'navigation and screening');
  await page.goto(site + '#intro');
  await frame('ribbon', 1);
  await activate('.cue');
  await page.waitForFunction(() => Number(document.querySelector('#ribbon').dataset.frame) > 5);
  if (width < 600) await activate('.skip');
  await frame('ribbon', 546);
  await page.waitForFunction(() => Math.abs(document.querySelector('#home').getBoundingClientRect().top) < 2);
  await activate('.sound');
  await page.waitForSelector('.sound[aria-pressed="true"]');
  await activate('.sound');
  await page.waitForSelector('.sound[aria-pressed="false"]');
  await activate('.send');
  await at('#preview');
  await page.locator('.continue input[value="Fast"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('.invitation').innerText.includes('Listen for the rain'));
  await activate('.ticket');
  await at('#cinema');
  const title = await page.locator('.cinema h2').boundingBox();
  const nav = await page.locator('.nav').boundingBox();
  assert(title.y >= nav.y + nav.height);
  await activate('.cinema .silver');
  await page.waitForFunction(() => document.querySelector('video').currentTime > .15);
  await page.waitForFunction(() => document.querySelector('picture img').naturalWidth > 0);
  const source = await page.locator('picture img').evaluate(img => img.currentSrc);
  assert.match(source, width < height ? /portrait-/ : /interior-/);
  await activate('.playback button');
  await page.waitForFunction(() => document.querySelector('video').paused);
  await activate('.playback button');
  await page.waitForFunction(() => !document.querySelector('video').paused);
  await page.locator('video').evaluate(movie => { movie.currentTime = movie.duration - .35; });
  await page.waitForSelector('.credit');
  await activate('.playback button');
  await page.waitForFunction(() => document.querySelector('video').currentTime < 3);
  await activate('.close');
  await page.waitForFunction(() => document.querySelector('video').paused);
  await activate('.replay');
  await at('#intro');
  await frame('ribbon', 1);
  await page.goto(site);
  await page.waitForSelector('.open h1');
  assert(await page.locator('h1').evaluate(el => el.getBoundingClientRect().top > 0));
  if (width < 600) {
    await activate('.menu');
    await page.keyboard.press('Escape');
    assert(!await page.locator('#resources').isVisible());
    await activate('.menu');
  }
  await activate('nav a[href="/guides"]');
  await page.waitForSelector('.guides');
  await activate('.nav a[href="/studio"]');
  await page.waitForSelector('.studio');
  await page.getByRole('slider', {name:'Seats'}).press('End');
  await page.getByRole('slider', {name:'Ticket price'}).press('Home');
  assert.match(await page.locator('.ticket').innerText(), /100 seats/);
  await page.getByRole('button', {name:'Estimate sales'}).click();
  for (const name of ['Frontier','Fast','Open']) {
    await page.locator('.demo input[value="' + name + '"]').check();
    assert.match(await page.locator('.response').innerText(), /\$400/);
  }
  await page.getByRole('button', {name:'Plan for clear skies'}).click();
  assert.match(await page.locator('.response').innerText(), /refund/);
  await activate('.studio .text-link');
  await at('#cinema');
  await page.reload();
  await at('#cinema');
  await finish();
}

async function resources(browser) {
  const {page, finish} = await visit(browser, 390, 844);
  await page.goto(site + 'help');
  const links = await page.locator('footer a').evaluateAll(nodes => [...new Set(nodes.map(node => node.pathname))]);
  assert.equal(links.length, 11);
  await page.locator('.questions summary').first().click();
  assert(await page.locator('.questions details[open] p').isVisible());
  for (const path of links) {
    if (path === '/') continue;
    const result = await page.goto(new URL(path, site).href);
    assert.equal(result.status(), 200);
    assert.match(await page.title(), /VRINDEL/);
    assert.equal(await page.locator('h1').count(), 1);
    assert(!/ABCDE|Astra 6|Fable 5/.test(await page.locator('body').innerText()));
    if (['/terms','/privacy','/billing','/cookies','/transparency','/acceptable-use'].includes(path)) {
      assert.match(await page.locator('.status').innerText(), /Draft/);
      assert.equal(await page.locator('.policy-body [aria-current]').getAttribute('href'), path);
    }
  }
  await finish();
}

(async () => {
  const browser = await engine.launch();
  try {
    for (const [width, height] of [[1440,900], [390,844], [375,667], [932,430], [1280,720], [3840,2160]]) {
      await check(browser, width, height);
    }
    await navigation(browser, 1280, 720);
    await navigation(browser, 390, 844);
    await resources(browser);
    console.log(engine.name(), 'all checks passed');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
