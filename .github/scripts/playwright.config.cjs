const { defineConfig } = require('playwright/test')

const baseURL = 'http://127.0.0.1:18737'
const projects = []
for (const browser of ['chrome', 'msedge', 'firefox', 'webkit']) {
  const chromium = browser === 'chrome' || browser === 'msedge'
  for (const mobile of [false, true]) {
    projects.push({
      name: browser + (mobile ? '-mobile' : '-desktop'),
      use: {
        browserName: chromium ? 'chromium' : browser,
        channel: chromium ? browser : undefined,
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        hasTouch: mobile,
        isMobile: mobile && browser !== 'firefox',
        permissions: chromium ? ['clipboard-read', 'clipboard-write']
          : browser === 'webkit' ? ['clipboard-read'] : []
      }
    })
  }
}

module.exports = defineConfig({
  projects,
  testMatch: 'handbook.spec.cjs',
  workers: 1, // One clipboard per machine.
  timeout: 120_000,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL, reducedMotion: 'reduce', screenshot: 'only-on-failure' },
  webServer: {
    command: 'python -m http.server 18737 --bind 127.0.0.1 --directory ../..',
    url: baseURL,
    stderr: 'ignore'
  }
})
