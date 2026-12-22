// Browser checks for fedora-handbook.html (Chromium via Playwright + axe-core).
// Run: cd .github/scripts && npm ci && npx playwright install chromium && node browser-check.mjs
// Set CHROMIUM_PATH to use an already installed Chromium instead of Playwright's download.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const url = pathToFileURL(path.join(root, 'fedora-handbook.html')).href;
const indexUrl = pathToFileURL(path.join(root, 'index.html')).href;

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  // ---- desktop: console, network, copy payloads, search, deep link, axe ----
  let context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  let page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (!request.url().startsWith('file:')) requests.push(request.url()); });
  await page.goto(url);
  check(errors.length === 0, `console errors: ${errors.join(' | ')}`);
  check(requests.length === 0, `page made external requests: ${requests.join(' ')}`);

  for (const theme of ['light', 'dark']) {
    await page.selectOption('#theme', theme);
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() => globalThis.axe.run(document, { resultTypes: ['violations'] }));
    for (const violation of result.violations) {
      check(false, `axe (${theme}) ${violation.id} [${violation.impact}] x${violation.nodes.length}: ${violation.nodes[0].target.join(' ')}`);
    }
  }
  await page.selectOption('#theme', 'system');

  // Copy runs after axe: a clicked button briefly shows a different label.
  const copyButtons = page.locator('.copy');
  const total = await copyButtons.count();
  check(total > 0, 'no copy buttons found');
  let mismatched = 0;
  for (let i = 0; i < total; i++) {
    const button = copyButtons.nth(i);
    await button.click();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    const code = await button.evaluate(b => b.closest('.command').querySelector('code').textContent);
    if (clipboard !== code) mismatched++;
  }
  check(mismatched === 0, `${mismatched} of ${total} copy buttons did not copy the exact command text`);

  await page.keyboard.press('Control+k');
  await page.fill('#query', 'podman');
  check(await page.locator('.result').count() > 0, 'search for "podman" returned nothing');
  await page.fill('#query', 'คัดลอก');
  check(await page.locator('.result').count() < 15, 'search index seems to include the copy button label again');
  await page.keyboard.press('Escape');

  const deepLink = await context.newPage();
  await deepLink.goto(indexUrl + '#workflow-topic-6');
  await deepLink.waitForURL(/fedora-handbook\.html#workflow-topic-6$/);
  await deepLink.waitForTimeout(500);
  const top = await deepLink.evaluate(() => document.getElementById('workflow-topic-6')?.getBoundingClientRect().top);
  check(typeof top === 'number' && top >= 0 && top < 300, `deep link through index.html did not reach the topic (top=${top})`);
  await deepLink.close();

  await context.close();

  // ---- responsive: no horizontal overflow; closed mobile menu takes no focus ----
  for (const width of [1440, 1024, 850, 768, 390, 320]) {
    context = await browser.newContext({ viewport: { width, height: 800 } });
    page = await context.newPage();
    await page.goto(url);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    check(scrollWidth <= clientWidth, `horizontal overflow at ${width}px (${scrollWidth} > ${clientWidth})`);
    if (width <= 850) {
      const visibility = await page.evaluate(() => getComputedStyle(document.querySelector('.sidebar')).visibility);
      check(visibility === 'hidden', `closed sidebar is still focusable at ${width}px`);
    }
    await context.close();
  }

  // ---- without JavaScript: system theme applies, dead controls are hidden ----
  context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  page = await context.newPage();
  await page.goto(url);
  check(await page.locator('#theme').isHidden(), 'theme control is visible without JavaScript');
  await context.close();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(`FAILED ${failures.length} check(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('OK: browser checks passed');
