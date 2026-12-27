const {chromium} = require('playwright');

module.exports = async function openGame(width, height) {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--disable-background-networking']
  });
  const page = await browser.newPage({viewport: {width, height}, deviceScaleFactor: 1});
  await page.route(/^https?:/, route => route.abort());
  return {browser, page};
};
