// Renders the ELM wallpapers at 5120x1440.  Usage: node generate.js [outDir] [name ...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out = path.join(__dirname, 'output'), ...only] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const logo = c => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, `../Logos/ELM-logo-${c}-1500.png`), 'base64');
  const browser = await chromium.launch(), page = await browser.newPage();
  page.on('pageerror', e => console.error(e));
  await page.addScriptTag({ path: path.join(__dirname, 'art.js') });
  for (const n of only.length ? only : await page.evaluate(() => window.NAMES)) {
    const r = await page.evaluate(([n, l]) => window.make(n, l), [n, { black: logo('black'), white: logo('white') }]);
    ['', '-logo'].forEach((s, i) => fs.writeFileSync(path.join(out, `elm-${n}${s}-5120x1440.png`), Buffer.from(r[i], 'base64')));
    console.log('rendered', n);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
