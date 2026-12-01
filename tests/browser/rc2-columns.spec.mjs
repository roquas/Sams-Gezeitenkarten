import {test,expect} from '@playwright/test';
const head=(p,q,side='top')=>p.locator(`[data-column-heading="${q}"][data-margin-side="${side}"]`);
const wave=(p,q)=>p.locator(`[data-column-wave="${q}"][data-column-active]`);
for(const frame of ['final','quiet'])test(`head, foot, keyboard and all-places share existing waves without editing the map (${frame})`,async({page},info)=>{
 await page.goto('/?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);
 const before=await page.evaluate(()=>localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('gezeitenkarten-C-06-schema'))));
  await page.locator('#frameStyle').evaluate((n,v)=>{n.value=v;n.dispatchEvent(new Event('change'));},frame);
  await head(page,0).click();await expect(wave(page,0)).toHaveCount(2);
  await head(page,0,'bottom').click();await expect(wave(page,0)).toHaveCount(2);
  await head(page,1).focus();await page.keyboard.press('Enter');await expect(wave(page,1)).toHaveCount(2);
  await head(page,2).focus();await page.keyboard.press('Space');await expect(wave(page,2)).toHaveCount(2);
  // Ordinary render keeps the actual native animation objects attached.
  const identity=await page.evaluate(()=>{window.waveAnimation=document.querySelector('[data-column-wave="0"]').getAnimations()[0];return !!window.waveAnimation;});expect(identity).toBe(true);
  await page.locator('#toggleRouteNumbers').click();expect(await page.evaluate(()=>document.querySelector('[data-column-wave="0"]').getAnimations()[0]===window.waveAnimation)).toBe(true);
  await page.locator('#showPlaces').click();await expect(page.locator('[data-column-active]')).toHaveCount(10);
  expect(await page.evaluate(()=>{const svg=document.querySelector('#map'),wave=svg.querySelector('.coordinate-guides'),labels=svg.querySelector('.place-references');return !!(wave.compareDocumentPosition(labels)&Node.DOCUMENT_POSITION_FOLLOWING);})).toBe(true);
  expect(await page.locator('[data-column-wave]').first().evaluate(n=>getComputedStyle(n).pointerEvents)).toBe('none');
  expect(await page.locator('[data-column-heading]').evaluateAll(nodes=>nodes.every(n=>{const r=n.querySelector('rect');return Number(r.getAttribute('y'))+Number(r.getAttribute('height'))<=20||Number(r.getAttribute('y'))>=364;}))).toBe(true);
  await page.screenshot({path:info.outputPath(`waves-${frame}.png`),fullPage:true});
 // Only the explicitly toggled display flag may have changed.
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('gezeitenkarten-C-06-schema')))));
 expect(after.route).toEqual(JSON.parse(before).route);expect(after.marks).toEqual(JSON.parse(before).marks);
 await page.locator('#puzzleSelect').evaluate(n=>{n.value='C-11';n.dispatchEvent(new Event('change'));});await expect(page.locator('#map .cell')).toHaveCount(25);await expect(page.locator('[data-column-active]')).toHaveCount(0);
});
test('native wave lifetime, retrigger and reduced motion return to original opacity',async({page})=>{
 await page.goto('/?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);
 await head(page,0).click();await expect(wave(page,0)).toHaveCount(2);
 await page.evaluate(()=>{window.firstWave=document.querySelector('[data-column-wave="0"]').getAnimations()[0];});
 await head(page,0,'bottom').click();expect(await page.evaluate(()=>document.querySelector('[data-column-wave="0"]').getAnimations()[0]!==window.firstWave&&window.firstWave.playState==='idle')).toBe(true);
 await expect(wave(page,0)).toHaveCount(0,{timeout:7000});
 expect(await page.locator('[data-column-wave="0"]').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).opacity))).toEqual(['0.19','0.34']);
 await page.emulateMedia({reducedMotion:'reduce'});await head(page,1).click();await expect(wave(page,1)).toHaveCount(2);
 expect(await page.locator('[data-column-wave="1"]').first().evaluate(n=>Number(getComputedStyle(n).opacity))).toBeGreaterThan(.8);
 await expect(wave(page,1)).toHaveCount(0,{timeout:6000});
});
test('touch taps on both margins highlight without setting notes',async({page,isMobile})=>{
 test.skip(!isMobile,'Touch projects');await page.goto('/?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);
 await head(page,3).tap();await expect(wave(page,3)).toHaveCount(2);await head(page,4,'bottom').tap();await expect(wave(page,4)).toHaveCount(2);
 expect(await page.locator('#map .cell text').count()).toBe(0);
});
