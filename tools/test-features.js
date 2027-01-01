/** Clicks through search, filters, sorting and buttons. Needs Playwright. */
const { spawn } = require('child_process');
const fs = require('fs');
const { chromium } = require('playwright');
const BASE = 'http://localhost:5055';
const posts = JSON.parse(fs.readFileSync('data/blogs.json', 'utf8'));
const entries = JSON.parse(fs.readFileSync('data/projects.json', 'utf8'));
const failures = [];
const check = (name, passed) => { if (!passed) failures.push(name); };

(async () => {
  const server = spawn('node', ['tools/serve.js'], { stdio: 'ignore', env: { ...process.env, PORT: '5055' } });
  await new Promise((r) => setTimeout(r, 1000));
  const browser = await chromium.launch();
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(10000);
      page.on('pageerror', (e) => failures.push(`${width}px script error: ${e.message}`));
      await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
      const open = async (path) => {
        await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(2500);
      };
      const shown = (selector) => page.locator(`${selector}:visible`).count();
      const label = (name) => `${width}px ${name}`;
      const cards = '#blogList > .paper';

      await open('/blogs');
      await page.fill('#blogSearchInput', posts[0].title);
      check(label('article search'), (await shown(cards)) >= 1 && (await page.locator('mark.search-hit').count()) > 0);
      await page.click('.blog-search-clear');
      check(label('clear search'), (await shown(cards)) === Math.min(posts.length, await page.locator(cards).count()));
      await page.fill('#blogSearchInput', 'no-such-article');
      check(label('empty state'), (await shown(cards)) === 0 && (await shown('.blog-no-results img')) === 1);
      await page.click('.empty-clear');
      const tag = posts[0].tags[0];
      await page.locator('#tagFilters .tag-filter-btn', { hasText: tag }).first().evaluate((b) => b.click());
      check(label('tag filter'), (await shown(cards)) === posts.filter((p) => p.tags.includes(tag)).length);
      await page.click('.blog-filter-count button');
      await page.click('.blog-sort');
      const oldest = [...posts].sort((a, b) => a.date.localeCompare(b.date))[0];
      check(label('sort order'), (await page.locator(`${cards} .paper-name`).first().innerText()) === oldest.title);

      await open('/projects');
      const datasets = entries.filter((e) => e.type === 'Dataset').length;
      await page.locator('.pg-tag', { hasText: 'Datasets' }).click();
      check(label('project filter'), (await shown('.pg-card')) === Math.min(datasets, 9));
      await page.click('.pg-clear');
      check(label('clear project filter'), (await shown('.pg-card')) === Math.min(entries.length, 9));
      await page.click('.pg-more');
      check(label('show all'), (await shown('.pg-card')) === entries.length);

      await open('/publications');
      await page.locator('.paper-cite-btn').first().evaluate((b) => b.click());
      check(label('cite dialog'), await page.isVisible('#bibtex-modal'));
      await page.close();
    }
  } catch (e) {
    failures.push(e.message.split('\n')[0]);
  }
  await browser.close();
  server.kill();
  console.log(failures.join('\n') || 'All feature tests passed');
  process.exitCode = failures.length ? 1 : 0;
})();
