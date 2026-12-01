import {test,expect} from '@playwright/test';
const cell=(p,id)=>p.locator(`#map .cell[data-id="${id}"]`);
const highlighted=p=>p.locator('.cell.radar-hover').evaluateAll(ns=>ns.map(n=>n.dataset.id).sort());
test('radar selection alone groups passable and blocked footprints, surviving renders and clearing on transitions',async({page,isMobile})=>{
 test.skip(isMobile,'Mouse hover projects');await page.goto('/?catalog=regular&puzzle=model-demo');await expect(cell(page,'A5')).toBeVisible();
 await cell(page,'B2').hover();expect(await highlighted(page)).toEqual([]);
 await page.locator('#toggleDistances').evaluate(n=>n.click());expect(await highlighted(page)).toEqual(['B2','C2']);
 await cell(page,'C2').hover();expect(await highlighted(page)).toEqual(['B2','C2']);
 await cell(page,'D1').hover();expect(await highlighted(page)).toEqual([]);await cell(page,'C2').hover();expect(await highlighted(page)).toEqual(['B2','C2']);
 await page.locator('#toggleRouteNumbers').evaluate(n=>n.click());expect(await highlighted(page)).toEqual(['B2','C2']);
 await cell(page,'A5').hover();expect(await highlighted(page)).toEqual(['A5','B5']);
 await cell(page,'A1').hover();expect(await highlighted(page)).toEqual([]);
 await cell(page,'B2').hover();await page.mouse.move(0,0);expect(await highlighted(page)).toEqual([]);
 await cell(page,'B2').hover();await cell(page,'B2').click();expect(await highlighted(page)).toEqual([]);
 await cell(page,'C2').hover();expect(await highlighted(page)).toEqual([]);
 await page.locator('#toggleDistances').evaluate(n=>n.click());await page.locator('#toggleDistances').evaluate(n=>n.click());expect(await highlighted(page)).toEqual(['B2','C2']);
 await page.locator('#puzzleSelect').evaluate(n=>{n.value='drei-peilungen';n.dispatchEvent(new Event('change'));});
 await expect(page.locator('#puzzleStatus')).toContainText('Geladen:');expect(await highlighted(page)).toEqual([]);
});
