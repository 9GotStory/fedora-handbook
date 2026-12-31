const { test: base, expect } = require('playwright/test')

const test = base.extend({
  hit: async ({ hasTouch }, use) => {
    await use(locator => hasTouch ? locator.tap() : locator.click())
  },
  page: async ({ page }, use) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
    })
    await page.goto('/?source=e2e#workflow-topic-6')
    await expect(page).toHaveURL('/fedora-handbook.html?source=e2e#workflow-topic-6')
    await expect(page.locator('#workflow-topic-6 .topic-toggle')).toBeInViewport()
    await use(page)
    expect(errors).toEqual([])
  }
})

test('navigate chapters, links and history', async ({ page, hit, hasTouch }) => {
  // Temporary negative control to verify that a failed E2E blocks Pages.
  if (test.info().project.name === 'chrome-desktop') {
    const entry = await page.request.get('/')
    expect(await entry.text()).not.toContain('temporary-pages-gate-probe')
  }
  const menu = page.locator('#menu')
  const sidebar = page.locator('.sidebar')
  const top = () => expect(page.locator('#top h1')).toBeInViewport()
  await hit(page.locator('.brand'))
  await top()
  await page.goBack()
  await expect(page).toHaveURL(/#workflow-topic-6$/)
  await page.goForward()
  await top()
  if (hasTouch) {
    await hit(menu)
    await page.touchscreen.tap(350, 400)
    await expect(sidebar).toBeHidden()
    await hit(menu)
    await page.keyboard.press('Escape')
    await expect(sidebar).toBeHidden()
  }
  const nav = page.locator('[data-nav]')
  await expect(nav).toHaveCount(13)
  for (const link of await nav.all()) {
    if (hasTouch) await hit(menu)
    const hash = await link.getAttribute('href')
    await hit(link)
    await expect(page.locator(hash + ' h2')).toBeInViewport()
    await expect(link).toHaveAttribute('aria-current', 'location')
    if (hasTouch) await expect(sidebar).toBeHidden()
  }
  const links = page.locator('main a[href^="#"]')
  await expect(links).toHaveCount(16)
  for (const link of await links.all()) {
    const hash = await link.getAttribute('href')
    await hit(link)
    await expect.poll(() => new URL(page.url()).hash).toBe(hash)
    if (hash === '#top') await top()
    else await expect(page.locator(hash)).toBeInViewport()
  }
})

test('search topics, commands and collapsed topics', async ({ page, hit }) => {
  const search = page.locator('#open-search')
  const input = page.locator('#query')
  const results = page.locator('.result')
  await hit(page.locator('#workflow-topic-6 .topic-toggle'))
  await hit(search)
  await expect(input).toBeFocused()
  await input.fill('zzz-no-result-0987')
  await expect(results).toHaveCount(0)
  await input.fill('ตรวจสอบเครื่อง')
  await expect(results.first()).toBeVisible()
  await input.fill('PoDmAn')
  const target = await results.first().getAttribute('href')
  await hit(results.first())
  await expect(page.locator(target)).toBeInViewport()
  await hit(search)
  await input.fill('  CaNoNiCaL   Starter Templates  ')
  await hit(page.locator('.result[href="#workflow-topic-6"]'))
  await expect(page.locator('#workflow-topic-6 .topic-content')).toBeVisible()
  await page.keyboard.press('Control+k')
  await input.fill('dnf   rpm')
  const hash = await results.first().getAttribute('href')
  await input.press('Enter')
  await expect(input).toBeHidden()
  await expect(page.locator(hash)).toBeInViewport()
  for (const close of ['Escape', 'button', 'outside']) {
    await hit(search)
    if (close === 'Escape') await input.press('Escape')
    if (close === 'button') await hit(page.locator('#close-search'))
    if (close === 'outside') await page.mouse.click(2, 2)
    await expect(input).toBeHidden()
  }
})

test('toggle topics and print collapsed content', async ({ page, hit }) => {
  const buttons = page.locator('.topic-toggle')
  await expect(buttons).toHaveCount(59)
  for (const button of await buttons.all()) {
    const body = page.locator('#' + await button.getAttribute('aria-controls'))
    for (const expanded of [false, true]) {
      await hit(button)
      await expect(button).toHaveAttribute('aria-expanded', String(expanded))
      await expect(body).toBeVisible({ visible: expanded })
    }
  }
  await hit(buttons.first())
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('pre:visible')).toHaveCount(133)
  await expect(page.locator('header')).toBeHidden()
})

test('copy all commands without executing them', async ({ page, browserName, hit }) => {
  const commands = page.locator('.command')
  await expect(commands).toHaveCount(133)
  for (const command of await commands.all()) {
    const button = command.locator('.copy')
    const expected = await command.locator('pre code').textContent()
    await hit(button)
    await expect(button).toHaveText('คัดลอกแล้ว')
    if (browserName === 'firefox') {
      // Firefox uses a real paste because clipboard-read permission is unavailable.
      await page.evaluate(() => {
        const field = document.createElement('textarea')
        field.id = 'paste-test'
        field.style.position = 'fixed'
        document.body.append(field)
        field.focus({ preventScroll: true })
      })
      await page.keyboard.press('Control+v')
      const field = page.locator('#paste-test')
      await expect.poll(() => field.evaluate((el, text) => el.value === text, expected)).toBe(true)
      await field.evaluate(el => el.remove())
    } else {
      const matches = await page.evaluate(async text =>
        (await navigator.clipboard.readText()).replace(/\r\n/g, '\n') === text, expected)
      expect(matches).toBe(true)
    }
  }
})

test('persist theme and check responsive layout', async ({ page, hasTouch }) => {
  const theme = page.locator('#theme')
  const root = page.locator('html')
  await theme.selectOption('dark')
  await page.reload()
  await expect(theme).toHaveValue('dark')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await theme.selectOption('light')
  await expect(root).toHaveAttribute('data-theme', 'light')
  await theme.selectOption('system')
  for (const colorScheme of ['dark', 'light']) {
    await page.emulateMedia({ colorScheme })
    await expect(root).toHaveAttribute('data-theme', colorScheme)
  }
  const widths = hasTouch ? [320, 360, 390, 412, 768, 844] : [851, 1024, 1280, 1440]
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 850 })
    await expect(theme).toBeInViewport({ ratio: 1 })
    expect(await root.evaluate(el => el.scrollWidth), 'width ' + width).toBeLessThanOrEqual(width)
    const scrollable = await page.locator('pre, .table-wrap').evaluateAll(elements =>
      elements.every(el => {
        if (el.scrollWidth <= el.clientWidth) return true
        el.scrollLeft = 20
        return el.scrollLeft > 0
      }))
    expect(scrollable).toBe(true)
  }
})
