// Run with a local server on port 3000 and Playwright on NODE_PATH.
// Set BROWSER=webkit for a second engine, or SITE to verify a production build.
const { strict: assert } = require('node:assert');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const site = process.env.SITE || 'http://127.0.0.1:3000/';

async function check(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  const jump = selector => page.locator(selector).evaluate(element =>
    element.scrollIntoView({ behavior: 'instant' }));
  const frame = (id, number) => page.waitForSelector('#' + id + '[data-frame="' + number + '"]', { state: 'attached', timeout: 6000 });
  try {
    await page.goto(site);
    const scroll = distance => page.evaluate(y =>
      window.scrollTo({ top: y * innerHeight, behavior: 'instant' }), distance);
    const cue = page.locator('.cue');
    await frame('ribbon', 1);
    assert.equal(await page.locator('video').count(), 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal((await cue.innerText()).trim(), await page.evaluate(() =>
      matchMedia('(pointer: coarse)').matches ? 'Swipe up' : 'Scroll to begin'));
    const box = await cue.boundingBox();
    assert(Math.abs(box.x + box.width / 2 - width / 2) < 1);
    assert(Math.abs(box.y + box.height / 2 - height / 2) < 1);
    assert.equal(await page.locator('.artwork').evaluate(el => getComputedStyle(el).opacity), '0');
    assert(await page.locator('#home').evaluate(el => el.offsetTop <= innerHeight * 1.25),
      'The intro should take about one viewport of scroll');
    assert.equal(await page.locator('.skip, .sound, audio').count(), 0);
    assert(!await page.locator('.nav .brand').isVisible());
    assert(!await page.locator('h1').isVisible());
    if (width === 3840) await page.waitForFunction(() => document.querySelector('#ribbon').width === 3840, undefined, {timeout: 4000});

    await scroll(.055);
    await page.waitForFunction(() => {
      const alpha = Number(document.querySelector('.artwork').style.opacity);
      return alpha > 0 && alpha < 1;
    });
    await scroll(.12);
    await page.waitForFunction(() => document.querySelector('.artwork').style.maskImage === 'none');
    assert.equal(await page.locator('#ribbon').getAttribute('data-frame'), '1');
    await scroll(.32);
    await page.waitForFunction(() => {
      const index = Number(document.querySelector('#ribbon').dataset.frame);
      return index > 30 && index < 266;
    });
    // Sample the overlap between assembly and reveal.
    await scroll(.552);
    await page.waitForFunction(() => {
      const index = Number(document.querySelector('#ribbon').dataset.frame);
      return index >= 273 && index <= 274;
    }, undefined, {timeout: 4500});
    await scroll(.72);
    await page.waitForFunction(() => Number(document.querySelector('#ribbon').dataset.frame) > 281);
    await jump('#intro');
    await frame('ribbon', 1);
    await page.waitForFunction(() => document.querySelector('.artwork').style.opacity === '0');
    if (width < 600) await cue.tap();
    else await cue.click();
    await frame('ribbon', 546);
    await page.waitForSelector('.open h1');
    assert.equal(await page.locator('.skip, .sound, audio').count(), 0);
    if (width === 3840) await page.waitForFunction(() => document.querySelector('#ribbon').width === 3840, undefined, {timeout: 4000});
    await jump('#overview');
    await frame('robot', 124);
    await page.waitForFunction(() => {
      const sketch = document.querySelector('.sketch');
      return sketch.naturalWidth && getComputedStyle(sketch).opacity === '1';
    });
    await page.waitForFunction(() => document.querySelectorAll('.process [data-slot=voice-words-word][data-said]').length === 0);
    await jump('#preview');
    await frame('robot', 124);
    if (width >= 1280) {
      const portrait = await page.locator('.figure').boundingBox();
      const example = await page.locator('.conversation').boundingBox();
      assert(portrait.x >= example.x + example.width, 'The example must clear the portrait');
      assert(Math.abs((portrait.y + portrait.height/2) - (example.y + example.height/2)) < height * .16,
        'The example and the portrait should sit alongside one another');
    }
    const original = page.locator('.conversation .exchange').first();
    const context = await original.innerText();
    assert.match(context, /50 beta spots/);
    const choices = page.getByRole('radio');
    assert.equal(await choices.count(), 4);
    for (const name of ['Argan', 'GPT Soul 6.1', 'Opus', 'Fable 5.1']) {
      const choice = page.getByRole('radio', { name });
      await choice.click();
      assert.equal(await choice.getAttribute('aria-checked'), 'true');
      assert.equal(await original.innerText(), context);
      assert.equal(await page.locator('.follow-up strong').innerText(), name);
      assert.match(await page.locator('.follow-up .answer p').innerText(), /\b50\b/);
    }
    await jump('#models');
    await page.waitForFunction(() => document.querySelectorAll('.process [data-slot=voice-words-word][data-said]').length === 6);
    await frame('robot', 124);
    await page.evaluate(() => scrollBy({top: innerHeight * .55, behavior: 'instant'}));
    await page.waitForFunction(() => {
      const index = Number(document.querySelector('#robot').dataset.frame);
      return index > 1 && index < 124;
    });
    const first = page.locator('.catalog [data-slot=accordion-trigger]').first();
    await first.click();
    assert(await page.locator('.catalog p').first().isVisible());
    const highlights = await page.locator('.catalog [data-slot=accordion-item]').evaluateAll(rows =>
      rows.filter(row => getComputedStyle(row, '::before').content !== 'none').map(row => row.hasAttribute('data-open')));
    assert.deepEqual(highlights, [true], 'Only the manually opened model should be lit');
    const title = await page.locator('.model-panel h2').boundingBox();
    const nav = await page.locator('.nav').boundingBox();
    assert(title.y >= nav.y + nav.height, 'The model heading must clear the navigation');
    if (width < 600) {
      const robot = await page.locator('.figure').boundingBox();
      assert(title.y >= robot.y + robot.height, 'The portrait must not cover the heading');
    }
    await first.click();
    await jump('#modes');
    await frame('robot', 1);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.optic')).opacity === '1');
    assert.equal(await page.locator('#modes button').count(), 0);
    await page.locator('#modes a[href="#plans"]').click();
    await page.waitForFunction(() => {
      const top = document.querySelector('#plans').getBoundingClientRect().top;
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      return location.hash === '#plans' && (Math.abs(top) < 2 || atEnd);
    });
    const prices = page.locator('.tier-head strong:visible');
    assert.deepEqual(await prices.allInnerTexts(), ['$10', '$30']);
    assert(await prices.evaluateAll(nodes => nodes.every(node => node.getBoundingClientRect().bottom <= innerHeight)));
    assert(await page.locator('.limits').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight + 1));
    assert.equal(await page.locator('.comparison tbody tr').count(), 4);
    assert.equal(await page.locator('.tiers article').count(), 2);
    await jump('#faq');
    const questions = page.locator('#faq [data-slot=accordion-trigger]');
    assert(await questions.count() >= 6);
    await questions.first().click();
    assert.equal(await questions.first().getAttribute('aria-expanded'), 'true');
    await page.locator('#faq [data-slot=accordion-content]').first().waitFor({ state: 'visible' });
    await questions.first().click();
    assert.equal(await questions.first().getAttribute('aria-expanded'), 'false');
    await jump('#models');
    await frame('robot', 124);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.optic')).opacity === '0');
    await jump('#intro');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('main:not(.motion) h1');
    assert(!await cue.isVisible());
    assert(!await page.locator('.replay').isVisible());
    assert.equal(await page.locator('#ribbon').getAttribute('data-frame'), null);
    await jump('#home');
    assert(await page.locator('h1').evaluate(el => el.getBoundingClientRect().bottom < innerHeight));
    assert.deepEqual(errors, []);
    console.log(engine.name(), width, height, 'passed');
  } finally {
    await page.close();
  }
}

async function checkNavigation(browser, width, height) {
  const mobile = width < 600;
  const page = await browser.newPage({ viewport: {width,height}, hasTouch: mobile, isMobile: mobile });
  const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
  const at = hash => page.waitForFunction(hash => location.hash === hash &&
    Math.abs(document.querySelector(hash).getBoundingClientRect().top) < 2, hash, { timeout: 6000 });
  try {
    await page.goto(site);
    await page.waitForSelector('#ribbon[data-frame]');
    if (mobile) {
      // Mobile WebKit has no wheel input. Exercise two half-screen scrolls.
      for (let i = 0; i < 2; i++) {
        await page.evaluate(() => scrollBy({ top: innerHeight / 2, behavior: 'instant' }));
      }
    } else {
      await page.mouse.wheel(0, height);
    }
    await page.waitForSelector('.open h1', { timeout: 2500 });
    assert(await page.locator('h1').evaluate(el => el.getBoundingClientRect().top > 0));
    await activate('.welcome a[href="#preview"]');
    await at('#preview');
    await page.getByRole('radio', {name:'Fable 5.1'}).focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('.follow-up strong').innerText(), 'Argan');
    if (mobile) {
      await activate('.menu button');
      await page.keyboard.press('Escape');
      assert(!await page.locator('nav').isVisible());
      await activate('.menu button');
    }
    await activate('nav [href="#models"]');
    await at('#models');
    if (mobile) assert(!await page.locator('nav').isVisible());
    await page.reload();
    await at('#models');
    await activate('footer .links [href="#home"]');
    await at('#home');
    await page.goto(site + '#intro');
    await at('#intro');
    await page.waitForSelector('.cue:not([inert])');
    await page.goto(site);
    await page.waitForSelector('.open h1', { timeout: 6000 });
    assert(await page.locator('h1').evaluate(el => el.getBoundingClientRect().top > 0));
    console.log(engine.name(), width, 'navigation passed');
  } finally {
    await page.close();
  }
}

async function checkTools(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // Exercise copy without changing the user's system clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async text => { window.copied = text; } },
    });
  });
  const button = name => page.getByRole('button', { name, exact: true });
  try {
    await page.goto(site + '#preview');
    await page.waitForSelector('main:not(.motion)');
    await button('Copy chat').click();
    assert.match(await page.evaluate(() => window.copied), /Astra 6:[\s\S]*Fable 5.1:/);
    await button('Copy latest reply').click();
    assert.equal(await page.evaluate(() => window.copied), await page.locator('.follow-up .answer p').innerText());
    await button('Compare models').click();
    const dialog = page.getByRole('dialog');
    assert.equal(await dialog.locator('dt').count(), 5);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    const prompts = page.locator('#prompts');
    const input = prompts.getByRole('textbox');
    const build = button('Build prompt');
    const selectTask = async name => {
      await page.getByRole('tab', { name }).click();
      await page.waitForFunction(() => document.querySelectorAll('[role=tabpanel]:not([hidden])').length === 1);
    };
    for (const [task, starter] of [['Plan', 'A weekend trip'], ['Write', 'A cover letter'], ['Code', 'A CSV parser'], ['Learn', 'Black holes']]) {
      await selectTask(task);
      assert(await build.isDisabled());
      await button(starter).click();
      assert.equal(await input.inputValue(), starter);
      assert(await build.isEnabled());
      await input.press('Shift+Enter');
      await input.pressSequentially('Extra detail');
      assert.equal(await input.inputValue(), starter + '\nExtra detail');
      if (task === 'Learn') await build.click();
      else await input.press('Enter');
      await button('Copy prompt').click();
      assert((await page.evaluate(() => window.copied)).includes(starter + '\nExtra detail'));
    }
    await selectTask('Plan');
    assert.match(await input.inputValue(), /A weekend trip/);
    await button('New prompt').click();
    assert.equal(await input.inputValue(), '');
    await page.evaluate(() => { delete navigator.clipboard; Object.defineProperty(navigator, 'clipboard', { value: undefined }); });
    await button('A study schedule').click();
    await build.click();
    await button('Copy prompt').click();
    assert.match(await dialog.getByRole('textbox').inputValue(), /A study schedule/);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    for (const [label, title] of [['About Vrindel', 'About Vrindel'], ['Terms of use', 'Terms of use'], ['Privacy & data', 'Privacy & data']]) {
      await button(label).click();
      await dialog.getByRole('heading', { name: title }).waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
    }
    assert(await page.locator('main a[href^="#"]').evaluateAll(links => links.every(link => document.querySelector(link.hash))));
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'model comparison, prompt library, copy, clipboard fallback and footer passed');
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await engine.launch();
  try {
    await checkTools(browser);
    for (const [width, height] of [[1440, 900], [390, 844], [375, 667], [1280, 720], [3840, 2160]]) {
      await check(browser, width, height);
    }
    await checkNavigation(browser, 1280, 720);
    await checkNavigation(browser, 390, 844);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
