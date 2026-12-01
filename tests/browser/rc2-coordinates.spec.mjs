import {test,expect} from '@playwright/test';
const open=async(page,id='C-06')=>{await page.goto('/?puzzle='+id);await expect(page.locator('#map .cell')).toHaveCount(25);};
const setting=page=>page.locator('#showClueCoordinates');
test('coordinates cover book, overview, turning leaf, Telegram and persistent preference',async({page})=>{
 await open(page);await expect(page.locator('#clueTrack [data-coordinate]')).toHaveAttribute('data-coordinate','D1');
 await page.locator('#nextClue').click();await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(4);
 const overview=page.locator('#allClues [data-clue=H2]');await expect(overview.locator('[data-coordinate]')).toHaveCount(4);
 await page.clock.install();await page.clock.pauseAt(new Date(Date.now()+100));await page.locator('#nextClue').click();
 await expect(page.locator('.turning-leaf [data-coordinate]')).toHaveCount(4);await page.clock.resume();
 await setting(page).evaluate(n=>n.click());await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(0);
 await page.reload();await expect(setting(page)).not.toBeChecked();await expect(page.locator('#allClues [data-coordinate]')).toHaveCount(0);
 page.once('dialog',d=>d.accept());await page.locator('#reset').evaluate(n=>n.click());await expect(setting(page)).not.toBeChecked();
 await page.locator('#undo').evaluate(n=>n.click());await expect(setting(page)).not.toBeChecked();
 await open(page,'C-11');await expect(setting(page)).not.toBeChecked();await setting(page).evaluate(n=>n.click());
 await expect(page.locator('#clueTrack p')).toContainText('WACKELKAHN (');await expect(page.locator('#clueTrack [data-coordinate]')).toHaveAttribute('data-coordinate','E5');
 await expect(page.locator('#puzzleStory [data-coordinate]')).toHaveCount(0);
});
test('long multihex coordinate lists fit narrow and desktop book pages',async({page},info)=>{
 await page.route('**/puzzles/community-s04-c-v1/C-06.json',async route=>{
  const response=await route.fetch(),dto=await response.json();
  dto.puzzle.presentation.clueTexts.H1='Zaunkante, Zaunkante und Zaunkante. '+dto.puzzle.presentation.clueTexts.H2;
  dto.puzzle.presentation.cluePlaceRefs={H1:['geo-03']};await route.fulfill({json:dto});
 });
 await open(page);
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:1000});if(width<=880)await page.locator('#chartTab').click();await expect(page.locator('#clueTrack p')).toBeVisible();await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(10);
  expect(await page.locator('#clueTrack p').evaluate(n=>n.scrollWidth<=n.clientWidth+1)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('.bordbook').screenshot({path:info.outputPath(`coordinates-${width}.png`)});
  if(width<=880){await page.locator('#logbookTab').click();await expect(page.locator('#allClues')).toBeVisible();expect(await page.locator('#allClues [data-clue=H1] p').evaluate(n=>n.scrollWidth<=n.clientWidth+1)).toBe(true);}
 }
});
test('disabled local storage still renders default coordinates',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError')}}));
 await open(page);await expect(setting(page)).toBeChecked();await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(1);
 await setting(page).evaluate(n=>n.click());await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(0);
});
