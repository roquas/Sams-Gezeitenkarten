import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const cell=(p,id)=>p.locator(`#map .cell[data-id="${id}"]`);
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gezeitenkarten-model-demo-schema2-data1')));
const activate=async(p,id,mobile)=>mobile?cell(p,id).tap():cell(p,id).click();
const open=async p=>{await p.goto('/?catalog=regular&puzzle=model-demo');await expect(cell(p,'A5')).toBeVisible();};
async function route(page,isMobile,ids){
 await open(page);await page.locator('[data-tool=route]').first().click();
 for(const id of ids)await activate(page,id,isMobile);
}
test('full route permits only its predecessor and reverses exactly one segment',async({page,isMobile})=>{
 await open(page);await page.locator('[data-tool=route]').first().click();
 await expect(cell(page,'A4')).toHaveAttribute('data-action','route-extend');await expect(cell(page,'A5')).toHaveAttribute('data-action','none');
 await activate(page,'B5',isMobile);await activate(page,'C5',isMobile);await activate(page,'D5',isMobile);
 await expect(cell(page,'C5')).toHaveAttribute('data-action','route-back');await expect(cell(page,'E5')).toHaveAttribute('data-action','none');
 await activate(page,'A5',isMobile);expect((await saved(page)).route).toEqual(['A5','B5','C5','D5']);
 await activate(page,'C5',isMobile);expect((await saved(page)).route).toEqual(['A5','B5','C5']);
});
test('predecessor reversal shares undo and the existing back button',async({page,isMobile})=>{
 await route(page,isMobile,['B5','C5','D5']);
 await activate(page,'C5',isMobile);expect((await saved(page)).route).toEqual(['A5','B5','C5']);
 await page.locator('#undo').click();expect((await saved(page)).route).toEqual(['A5','B5','C5','D5']);
 await page.locator('#routeBack').click();expect((await saved(page)).route).toEqual(['A5','B5','C5']);
});
test('reload preserves predecessor actions and radar origin selection has priority',async({page,isMobile})=>{
 await route(page,isMobile,['B5','C5']);
 await page.reload();await expect(cell(page,'B5')).toHaveAttribute('data-action','route-back');
 await page.locator('#toggleDistances').click();await expect(cell(page,'B5')).toHaveAttribute('data-action','origin');await activate(page,'B5',isMobile);
 expect((await saved(page)).route).toEqual(['A5','B5','C5']);await expect(cell(page,'B5')).toHaveAttribute('data-action','route-back');
 await activate(page,'B5',isMobile);expect((await saved(page)).route).toEqual(['A5','B5']);await activate(page,'A5',isMobile);expect((await saved(page)).route).toEqual(['A5']);
 await expect(page.locator('#routeBack')).toBeDisabled();
});
test('hover changes beneath a stationary pointer through state renders',async({page,isMobile},info)=>{
 test.skip(isMobile,'Mouse hover projects');await open(page);
 const stroke=id=>cell(page,id).locator('polygon').evaluate(n=>getComputedStyle(n).stroke);
 await cell(page,'B2').hover();expect(await stroke('B2')).toBe('rgb(119, 116, 107)');
 await page.locator('#toggleDistances').evaluate(n=>n.click());await expect.poll(()=>stroke('B2')).toBe('rgb(249, 241, 216)');
 await page.locator('#toggleDistances').evaluate(n=>n.click());await expect.poll(()=>stroke('B2')).toBe('rgb(119, 116, 107)');
 await page.locator('[data-tool=route]').first().evaluate(n=>n.click());await cell(page,'B5').click();await cell(page,'A5').hover();
 await expect.poll(()=>stroke('A5')).toBe('rgb(189, 57, 52)');
 await page.locator('#undo').evaluate(n=>n.click());await expect.poll(()=>stroke('A5')).toBe('rgb(119, 116, 107)');
 for(const tool of ['maybe','yes','no','erase','clearAll']){
  await page.locator(`[data-tool="${tool}"]`).first().evaluate(n=>n.click());await expect(cell(page,'A5')).toHaveAttribute('data-action',tool==='clearAll'?'clear-all':'mark');
 }
 await page.screenshot({path:info.outputPath('hover-tools.png'),fullPage:true});
});
test('reverse action is tap-only: dragging from or over predecessor never removes it',async({page,isMobile})=>{
 await open(page);await page.locator('[data-tool=route]').first().click();await activate(page,'B5',isMobile);await activate(page,'C5',isMobile);
 const b=await cell(page,'B5').boundingBox(),c=await cell(page,'C5').boundingBox();
 if(!isMobile){await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(c.x+c.width/2,c.y+c.height/2,{steps:5});await page.mouse.up();}
 else{
  await cell(page,'B5').dispatchEvent('pointerdown',{pointerId:90,pointerType:'touch',isPrimary:true,button:0,clientX:b.x+b.width/2,clientY:b.y+b.height/2});
  await page.locator('#map').dispatchEvent('pointermove',{pointerId:90,pointerType:'touch',isPrimary:true,clientX:b.x+b.width/2+25,clientY:b.y+b.height/2+45});
  await page.locator('#map').dispatchEvent('pointerup',{pointerId:90,pointerType:'touch',isPrimary:true,clientX:b.x+b.width/2+25,clientY:b.y+b.height/2+45});
 }
 expect((await saved(page)).route).toEqual(['A5','B5','C5']);
});
test('reversing a solved route preserves successful beta evidence',async({page,isMobile})=>{
 await open(page);await page.locator('[data-tool=route]').first().click();
 const dto=JSON.parse(readFileSync(new URL('../../puzzles/model-demo.json',import.meta.url)));
 // The model fixture solution is independently derived by the existing engine in beta tests.
 const {solvePuzzle}=await import('../../src/engine/solver.mjs');const route=solvePuzzle(dto.puzzle.logic).solutions[0];
 for(const id of route.slice(1))await activate(page,id,isMobile);
 await page.locator('#verify').click();await page.getByRole('button',{name:'Überspringen / Schließen'}).click();
 const records=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('gezeitenkarten-beta-v1:record:')).map(k=>JSON.parse(localStorage.getItem(k))));
 const before=(await records())[0];await activate(page,route.at(-2),isMobile);const after=(await records())[0];
 expect(after.solvedAt).toBe(before.solvedAt);expect(after.phases).toEqual(before.phases);expect((await saved(page)).route).toEqual(route.slice(0,-1));await expect(page.locator('#verify')).toBeDisabled();
});
