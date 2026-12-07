/* Full playtest: click through the whole game — workshop chain, bell tower, gears,
 * Wren's song, three fireflies, the true ending — and confirm no dead ends. */
import { chromium } from '/home/hatch/workspace/makefun/pwtest/node_modules/playwright-core/index.mjs';

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const base = 'http://localhost:8901';

const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const requests = [];
page.on('request', (r) => requests.push(r.url()));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`CONSOLE: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`PAGEERROR: ${e.message}`));
const state = () => page.evaluate(() => {
  const s = window.__gameState;
  return {
    screen: s.screen,
    scene: s.scene,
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
    towerUnlocked: s.towerUnlocked,
    gearsTaken: { ...s.gearsTaken },
    gearsPlaced: [...s.gearsPlaced],
    clockRunning: s.clockRunning,
    melodyHeard: s.melodyHeard,
    melodyProgress: [...s.melodyProgress],
    melodySolved: s.melodySolved,
    firefliesCaught: { ...s.firefliesCaught },
    starMapLit: s.starMapLit,
    bellRung: s.bellRung,
    endingType: s.endingType,
    clicks: s.clicks,
    hintsUsed: s.hintsUsed,
    stuck: s.stuck,
    message: s.message,
    dialogue: s.dialogue ? s.dialogue[s.dialogueIndex] : null,
    dialogueLines: s.dialogue ? s.dialogue.length : 0,
  };
});
const click = async (x, y) => { await page.mouse.click(x, y); await page.waitForTimeout(250); };
const log = (step) => state().then((s) => console.log(step, JSON.stringify(s)));
const check = (label, cond) => console.log(cond ? `PASS ${label}` : `FAIL ${label}`);

await page.goto(`${base}/`, { waitUntil: 'load' });
await page.waitForTimeout(800);
await log('loaded');

/* --- Title and workshop chain --- */
await click(640, 430); /* Click to begin */
await log('after start');
await click(640, 160); /* Clock before having the key: should refuse, stuck 1 */
await log('clock without key');
await click(195, 515); /* Open the drawer */
await log('drawer open');
await click(195, 440); /* Take the key */
await log('key taken');
await click(1055, 118); /* Lantern dry, no oil selected: should refuse, stuck 2 */
await log('lantern dry');
await click(520, 500); /* Talk to Tobin: stuck>=2, so a hint line is appended */
const afterHint = await state();
check('tobin hint appended', afterHint.hintsUsed === 1 && afterHint.dialogueLines === 3);
await log('tobin hint');
await click(640, 520); /* advance dialogue */
await click(640, 520);
await click(640, 520);
await click(640, 520); /* close (4 lines now) */
await log('after dialogue closed');
await click(640, 160); /* Wind the clock */
await log('clock wound');
await click(644, 160); /* Read the note */
await log('note read');
await click(1003, 405); /* Take the oil */
await log('oil taken');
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
await click(640, 426); /* Try the lock with 472: chest opens, stairway appears, no ending yet */
const afterChest = await state();
check('chest opens to tower, not end screen', afterChest.chestOpen && afterChest.screen === 'play' && afterChest.towerUnlocked);
await log('chest opened');

/* --- Climb to the bell tower --- */
await click(1185, 555); /* The glowing stairway */
const inTower = await state();
check('in tower scene', inTower.scene === 'tower');
await log('in tower');
await click(560, 500); /* Talk to Tobin in the tower: first-arrival lines + firefly hint */
const towerTalk = await state();
check('tower arrival dialogue', towerTalk.dialogueLines >= 4 && towerTalk.dialogue.includes('bell tower'));
await log('tower tobin');
await click(640, 520);
await click(640, 520);
await click(640, 520);
await click(640, 520);
await click(640, 520); /* close (5 lines: 3 arrival + hint + firefly) */
await log('after tower dialogue');

/* --- The three gears --- */
await click(280, 365); /* Gear train with nothing selected: should ask for a gear */
await log('gear train no selection');
await click(460, 582); /* Take the big gear from the floor */
await log('big gear taken');
await click(350, 97); /* Peek in the nest: Wren reveals the medium gear */
await log('nest revealed');
await click(350, 84); /* Take the medium gear */
await log('medium gear taken');
await click(1080, 110); /* Look at the bell: the small gear glints behind it */
await log('bell revealed');
await click(1018, 150); /* Take the small gear */
await log('small gear taken');
await click(524, 680); /* Select the big gear */
await click(280, 365); /* Fit it in the train */
await log('big gear placed');
await click(524, 680); /* Select the medium gear (inventory shifted) */
await click(280, 365); /* Fit it */
await log('medium gear placed');
await click(524, 680); /* Select the small gear */
await click(280, 365); /* Fit it: the great clock wakes */
const clockOn = await state();
check('great clock running', clockOn.clockRunning && clockOn.gearsPlaced.every(Boolean));
await log('clock running');

/* --- Wren's song on the music box --- */
await click(640, 62); /* Ask Wren to sing */
await page.waitForTimeout(2200);
await log('wren sang');
await click(1050, 460); /* Open the music box */
await log('music panel open');
await click(640, 228); /* Hear Wren sing again */
await page.waitForTimeout(2200);
await click(450, 345); /* Wrong first note (expects E): tune resets */
const wrongNote = await state();
check('wrong note resets melody', wrongNote.melodyProgress.length === 0);
await log('wrong note');
await click(640, 228); /* Hear Wren sing once more */
await page.waitForTimeout(2200);
await click(560, 345); /* E */
await click(780, 345); /* A */
await click(450, 345); /* C */
await click(670, 345); /* G: the rope drops */
const melodyDone = await state();
check('melody solved', melodyDone.melodySolved && !melodyDone.musicPanel);
await log('melody solved');

/* --- Three fireflies, then the bell --- */
await click(95, 305); /* Firefly by the curtain */
await log('firefly 1');
await click(705, 70); /* Firefly in the rafters */
await log('firefly 2');
await click(975, 185); /* Firefly by the bell */
const threeFlies = await state();
check('star map lit', threeFlies.starMapLit && threeFlies.firefliesCaught.a && threeFlies.firefliesCaught.b && threeFlies.firefliesCaught.c);
await log('firefly 3');
await click(1080, 110); /* Ring the bell: the true ending */
const ended = await state();
check('true ending', ended.screen === 'end' && ended.endingType === 'true' && ended.bellRung);
await log('true ending');
await page.screenshot({ path: '/tmp/pc-playtest/end-live.png', type: 'png' });

/* --- Restart and keyboard shortcuts --- */
await click(640, 438); /* Play again */
const restarted = await state();
check('restart works', restarted.screen === 'play' && restarted.scene === 'workshop' && !restarted.chestOpen);
await log('after restart');
await page.keyboard.press('m');
await page.waitForTimeout(200);
await page.keyboard.press('r');
await page.waitForTimeout(300);
const afterKeys = await state();
check('R restarts', afterKeys.screen === 'play' && !afterKeys.chestOpen && afterKeys.clicks === 0);
await log('after keys');

const external = requests.filter((u) => !u.startsWith('http://localhost:8901') && !u.startsWith('data:'));
console.log('EXTERNAL REQUESTS:', external.length ? external.join('\n') : 'none');
console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
await browser.close();
console.log('playtest done');
