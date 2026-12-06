/* Full playtest: click through the whole puzzle chain and confirm the ending is reachable. */
import { chromium } from '/home/hatch/workspace/makefun/pwtest/node_modules/playwright-core/index.mjs';

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const base = 'http://localhost:8901';

const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
const state = () => page.evaluate(() => {
  const s = window.__gameState;
  return {
    screen: s.screen,
    inventory: [...s.inventory],
    selected: s.selected,
    drawerOpen: s.drawerOpen,
    keyTaken: s.keyTaken,
    clockWound: s.clockWound,
    noteRead: s.noteRead,
    oilTaken: s.oilTaken,
    lanternOiled: s.lanternOiled,
    lanternLit: s.lanternLit,
    chestOpen: s.chestOpen,
    chestPanel: s.chestPanel,
    chestDials: [...s.chestDials],
    message: s.message,
    dialogue: s.dialogue ? s.dialogue[s.dialogueIndex] : null,
  };
});
const click = async (x, y) => { await page.mouse.click(x, y); await page.waitForTimeout(250); };
const log = (step) => state().then((s) => console.log(step, JSON.stringify(s)));

await page.goto(`${base}/`, { waitUntil: 'load' });
await page.waitForTimeout(800);
await log('loaded');
await click(640, 430); /* Click to begin */
await log('after start');
await click(520, 500); /* Talk to Tobin */
await log('after tobin');
await click(640, 520); /* advance dialogue */
await click(640, 520);
await click(640, 520);
await log('after dialogue closed');
await click(640, 160); /* Clock before having the key: should refuse */
await log('clock without key');
await click(195, 515); /* Open the drawer */
await log('drawer open');
await click(195, 440); /* Take the key */
await log('key taken');
await click(640, 160); /* Wind the clock */
await log('clock wound');
await click(644, 160); /* Read the note */
await log('note read');
await click(1003, 405); /* Take the oil */
await log('oil taken');
await click(1055, 118); /* Lantern without oil selected: should ask for oil */
await log('lantern dry');
await click(404, 680); /* Select the oil can in the inventory */
await log('oil selected');
await click(1055, 118); /* Oil the lantern */
await log('lantern oiled');
await click(224, 680); /* Select the matches */
await click(1055, 118); /* Light the lantern */
await log('lantern lit');
await click(985, 580); /* Open the chest panel */
await log('chest panel');
for (let i = 0; i < 1; i += 1) await click(500, 320); /* dial 1 -> 1 */
for (let i = 0; i < 1; i += 1) await click(610, 320); /* dial 2 -> 1 */
for (let i = 0; i < 1; i += 1) await click(720, 320); /* dial 3 -> 1 */
await click(640, 426); /* Try the lock with 111: should shake and refuse */
await log('wrong code');
for (let i = 0; i < 3; i += 1) await click(500, 320); /* dial 1 -> 4 */
for (let i = 0; i < 6; i += 1) await click(610, 320); /* dial 2 -> 7 */
for (let i = 0; i < 1; i += 1) await click(720, 320); /* dial 3 -> 2 */
await click(640, 426); /* Try the lock with 472 */
await log('chest opened');
await page.screenshot({ path: '/tmp/pc-playtest/end-live.png', type: 'png' });
await click(640, 438); /* Play again */
await log('after restart');
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
console.log('playtest done');
