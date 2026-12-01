import {test,expect} from '@playwright/test';
test('packaged RC2 modules retain coordinates, wave input and shared route backtracking under a subpath',async({page,isMobile})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);
 await expect(page.locator('#clueTrack [data-coordinate]')).toHaveAttribute('data-coordinate','D1');
 await page.locator('#nextClue').click();await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(4);
 const heading=page.locator('[data-column-heading="1"][data-margin-side="bottom"]');
 if(isMobile)await heading.tap();else await heading.click();
 await expect(page.locator('[data-column-wave="1"][data-column-active]')).toHaveCount(2);
 await page.locator('#routeTool').click();await page.locator('.cell[data-id="C1"]').focus();await page.keyboard.press('Enter');
 await expect(page.locator('.cell[data-id="D1"]')).toHaveAttribute('data-action','route-back');
 await page.locator('.cell[data-id="D1"]').focus();await page.keyboard.press('Enter');await expect(page.locator('#routeBack')).toBeDisabled();
 await page.locator('#undo').click();await expect(page.locator('#routeBack')).toBeEnabled();
 await page.locator('#showClueCoordinates').evaluate(n=>n.click());await page.reload();await expect(page.locator('#map .cell')).toHaveCount(25);
 await expect(page.locator('#showClueCoordinates')).not.toBeChecked();await expect(page.locator('#clueTrack [data-coordinate]')).toHaveCount(0);
 expect(errors).toEqual([]);
});
