// Existing synthetic UI regressions only. These DTOs are intentionally absent from the release ZIP.
import {test} from '@playwright/test';import {readFileSync} from 'node:fs';
test.beforeEach(async({page})=>{
 await page.route('**/assets/catalog/library.json',route=>route.fulfill({json:JSON.parse(readFileSync(new URL('../../assets/catalog/library.json',import.meta.url)))}));
 for(const name of ['demo-manifest','model-demo','drei-peilungen'])await page.route('**/puzzles/'+name+'.json',route=>route.fulfill({json:JSON.parse(readFileSync(new URL('../../puzzles/'+name+'.json',import.meta.url)))}));
});
