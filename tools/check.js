/** Fails if a page throws, misses a local file or scrolls sideways. Needs Playwright. */
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const PAGES = ['/', '/publications', '/projects', '/career', '/blogs', '/blog-post?post=baybbert-from-scratch', '/missing'];
const BASE = 'http://localhost:5000';

(async () => {
  const server = spawn('node', ['tools/serve.js'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1000));
  const browser = await chromium.launch();
  const problems = [];
  for (const width of [390, 1280]) {
    for (const path of PAGES) {
      const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: width < 500 });
      const where = `${width}px ${path}`;
      await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      page.on('response', (r) => {
        if (r.status() >= 400 && !r.url().endsWith('/missing')) problems.push(`${where}: ${r.status()} ${r.url()}`);
      });
      await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(2500);
      const actual = await page.evaluate(() => window.innerWidth);
      if (actual > width) problems.push(`${where}: page is ${actual}px wide`);
      // scripts report failed loads as text on the page rather than throwing
      const failed = await page.evaluate(() => document.body.innerText.match(/Could not load[^.]*/)?.[0]);
      if (failed) problems.push(`${where}: ${failed}`);
      await page.close();
    }
  }
  await browser.close();
  server.kill();
  console.log(problems.join('\n') || 'All pages passed');
  process.exitCode = problems.length ? 1 : 0;
})();
