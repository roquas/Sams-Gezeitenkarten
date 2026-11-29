// Technical regressions get explicit repository fixtures, absent from the beta ZIP.
// Register for each suite; a cached side-effect import would skip later files.
import {test} from '@playwright/test';import {readFileSync} from 'node:fs';
const read=ref=>JSON.parse(readFileSync(new URL('../../'+ref,import.meta.url)));
export function registerDemoFixtures(){test.beforeEach(async({page})=>{
 const library=read('assets/catalog/library.json');
 await page.route('**/assets/catalog/library.json',route=>route.fulfill({json:library}));
 for(const name of ['demo-manifest','model-demo','drei-peilungen'])await page.route('**/puzzles/'+name+'.json',route=>route.fulfill({json:read('puzzles/'+name+'.json')}));
 const ids=new Set(['model-demo','drei-peilungen'].flatMap(name=>read('puzzles/'+name+'.json').puzzle.presentation.assetPlacements.map(p=>p.assetId)));
 for(const asset of library.assets.filter(a=>ids.has(a.id)))await page.route('**/'+asset.image.path,route=>route.fulfill({path:new URL('../../'+asset.image.path,import.meta.url).pathname}));
});}
