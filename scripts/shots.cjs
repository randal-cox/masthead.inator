// Takes the pictures in site/shots/ from the running site (npm start), and draft.inator's from its own. Needs Playwright.
const { chromium } = require('playwright'), path = require('node:path');
const B = process.env.SITE_URL || 'http://localhost:4340/', out = path.join(__dirname, '../site/shots/');
const SITES = { draft: process.env.DRAFT_URL || 'https://randal-cox.github.io/draft.inator/', cite: 'https://randal-cox.github.io/cite.inator/', kettle: B + 'example/index.html', masthead: B };
(async () => {
  const b = await chromium.launch(), page = async (w, h) => (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: 'light' })).newPage();
  for (const [name, url] of Object.entries(SITES)) {
    const m = await page(900, 700);
    await m.goto(url); await m.locator('.mast').screenshot({ path: `${out}mast-${name}.png` });
  }
  const top = await page(1280, 640);
  await top.goto('file://' + path.join(__dirname, 'banner.html')); await top.screenshot({ path: out + 'banner.jpg', type: 'jpeg', quality: 88 });
  const t = await page(1280, 800);
  await t.goto(B + 'try/'); await t.waitForTimeout(1000);
  await t.locator('.narrow > .bar').evaluate(e => scrollTo(0, e.offsetTop - 20));
  await t.screenshot({ path: out + 'try.jpg', type: 'jpeg', quality: 82, scale: 'css' });
  for (const [name, url] of Object.entries(SITES)) {   // last: masthead's own front page shows the pictures above
    const p = await page(1280, 800);
    await p.goto(url, { waitUntil: 'networkidle' }); await p.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 82, scale: 'css' });
  }
  await b.close();
})();
