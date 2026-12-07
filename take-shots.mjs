/* Take the entry's screenshots: real renders of the game's own code in headless Chrome.
 * Reads shots.json, opens each ?shot= staged frame, and saves a JPEG to screenshots/.
 * Run with the game served first: node serve.ts --port 8901 (in another shell). */
import { chromium } from '/home/hatch/workspace/makefun/pwtest/node_modules/playwright-core/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const base = 'http://localhost:8901';
const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));

const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
for (const shot of shots) {
  await page.goto(`${base}/${shot.query}`, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const path = new URL(`./screenshots/${shot.name}`, import.meta.url).pathname;
  await page.screenshot({ path, type: 'jpeg', quality: 82 });
  const size = readFileSync(path).length;
  console.log(`${shot.name}: ${size} bytes${size > 262144 ? ' — OVER 256KiB!' : ''}`);
}
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
console.log('shots done');
