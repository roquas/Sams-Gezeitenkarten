import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const read=ref=>JSON.parse(readFileSync(new URL('../../'+ref,import.meta.url)));
const manifest=read('puzzles/manifest.json');
const rows=manifest.puzzles.map(e=>({...e,dto:read('puzzles/'+e.path)}));
const records=page=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('gezeitenkarten-beta-v1:record:')).map(k=>JSON.parse(localStorage.getItem(k))));
async function download(page){const wait=page.waitForEvent('download');await page.getByRole('button',{name:'Betatest-Feedback exportieren'}).click();return JSON.parse(readFileSync(await (await wait).path(),'utf8'));}
test('actual release root offers exactly fifteen, ordered series, current revisions and working illustrated rules',async({page})=>{
 await page.goto('./');await expect(page.locator('.beta-card')).toHaveCount(15);
 await expect(page.locator('.beta-card h3')).toHaveText(manifest.puzzles.map(e=>e.title));
 await expect(page.locator('#landing')).not.toContainText('Die Probefahrt');await expect(page.locator('#landing')).not.toContainText('Die drei Peilungen');
 await expect(page.locator('#landing')).not.toContainText('noch nicht für den Community-Test freigegeben');
 expect(manifest.puzzles.slice(-5).map(e=>e.id)).toEqual(['C-08','C-10','C-04','C-13','C-09']);
 expect(rows.find(e=>e.id==='C-14').title).toBe('Niemand muss furchtlos sein');
 await page.getByRole('link',{name:'Spielregeln lesen',exact:true}).click();
 await expect(page.locator('#landingRulesTitle')).toBeInViewport();
 for(const img of await page.locator('#landingRules article img').all()){await img.scrollIntoViewIfNeeded();expect(await img.evaluate(async e=>{await e.decode();return e.naturalWidth>0;})).toBe(true);}
});
test('all fifteen real ZIP puzzles compile with exact names, clues, start, blocked and multicell art; images decode',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const bad=[];page.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
 for(const row of rows){
  await page.goto('./?puzzle='+row.id);await expect(page.locator('h1')).toHaveText(row.title);await expect(page.locator('#map .cell')).toHaveCount(25);
  const result=await page.evaluate(async id=>{const {createIdentifiedLoader}=await import('./src/beta/context.js');return createIdentifiedLoader({manifestUrl:new URL('./puzzles/manifest.json',location.href)}).load(id);},row.id);
  expect(result.objectNames).toEqual(row.dto.puzzle.presentation.objectNames);expect(result.intro).toEqual(row.dto.puzzle.presentation.intro);
  expect(result.clues.map(c=>c.text)).toEqual(Object.values(row.dto.puzzle.presentation.clueTexts));
  expect(result.identity).toEqual(row.dto.identity);expect(result.dataVersion).toBe(3);expect(result.analysis.status).toBe('unique');
  await expect(page.locator('#map [data-start-cell]')).toHaveAttribute('data-start-cell',row.dto.puzzle.logic.start);
  const blocked=new Set(row.dto.puzzle.logic.map.objects.filter(o=>!o.passable).flatMap(o=>o.cells));await expect(page.locator('#map .blocked-cell')).toHaveCount(blocked.size);
  for(const object of row.dto.puzzle.logic.map.objects)await expect(page.locator('#map .cell[data-object-id="'+object.id+'"]')).toHaveCount(object.cells.length);
  const images=await page.locator('#map image').evaluateAll(async nodes=>Promise.all(nodes.map(async n=>{const i=new Image();i.src=n.getAttribute('href')??n.getAttribute('xlink:href');await i.decode();return i.naturalWidth>0;})));expect(images.length).toBeGreaterThan(2);expect(images.every(Boolean)).toBe(true);
  await page.locator('#showPlaces').evaluate(n=>n.click());for(const name of Object.values(row.dto.puzzle.presentation.objectNames))await expect(page.locator('#map .place-references')).toContainText(name);
  if(['C-14','C-08','C-02','C-15'].includes(row.id)){await page.screenshot({path:info.outputPath(row.id+'-actual-release.png'),fullPage:true});await page.locator('#map').screenshot({path:info.outputPath(row.id+'-map.png')});}
 }
 expect(errors).toEqual([]);expect(bad).toEqual([]);
});
test('real release feedback retains phases, pause/resume, verified vs self-reported solve and JSON fields across entry paths',async({page})=>{
 await page.goto('./?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);
 const start=(await records(page))[0];expect(start.identity).toMatchObject({catalog:'community:S04-C-v1',dataVersion:3,sourcePublicationId:rows[0].dto.identity.sourcePublicationId});
 await page.locator('#map .cell:not(.blocked-cell)').first().focus();await page.keyboard.press('Enter');
 await page.locator('#betaTime button').click();await expect(page.locator('#betaTime')).toContainText('Zeit pausiert');
 await page.reload();await expect(page.locator('#betaTime')).toContainText('Zeit pausiert');await page.locator('#betaTime button').click();
 const solution=await page.evaluate(async()=>{const {puzzleContext}=await import('./src/beta/context.js');return (await puzzleContext('').loader.load('C-06')).solution;});
 await page.locator('#routeTool').click();for(const id of solution.slice(1)){await page.locator('#map .cell[data-id="'+id+'"]').focus();await page.keyboard.press('Enter');}
 await page.locator('#verify').click();await expect(page.getByRole('dialog')).toContainText('Richtig gelöst');await page.getByRole('button',{name:'Überspringen / Schließen'}).click();
 await page.locator('#backToSelection').click();await expect(page.locator('.beta-card').first()).toContainText('Gelöst');
 await page.locator('#puzzleExperience').selectOption('occasional');await page.locator('#generalFeedback').fill('Persönlicher ZIP-Test');
 const details=page.locator('#feedbackRecords details').first();await details.locator('summary').click();
 for(const [name,value] of Object.entries({difficulty:'hard',fairness:'partly',fun:'4',solvingStyle:'mixed'}))await details.locator('[name='+name+']').selectOption(value);
 await details.locator('[name=comment]').fill('Erste Rückmeldung');
 const data=await download(page);expect(data.application.catalog).toBe('community:S04-C-v1');expect(data.puzzles).toHaveLength(1);expect(data.generalFeedback).toMatchObject({comment:'Persönlicher ZIP-Test',experience:'occasional'});expect(data.puzzles[0].solvedAt).toBeTruthy();expect(data.puzzles[0].phases[0].routeChecks).toBe(1);expect(data.puzzles[0].feedback).toMatchObject({difficulty:'hard',fairness:'partly',fun:4,solvingStyle:'mixed',comment:'Erste Rückmeldung'});
 await page.goto('./?catalog=s04-c-community-v1&puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);expect((await records(page)).length).toBe(1);expect((await records(page))[0].identity).toEqual(start.identity);
 await page.goto('/gk/alternate-release/?puzzle=C-06');await expect(page.locator('#map .cell')).toHaveCount(25);expect((await records(page)).length).toBe(1);expect((await records(page))[0].identity).toEqual(start.identity);
 await page.locator('#backToSelection').click();await expect(page.locator('.beta-card')).toHaveCount(15);
 const second=page.locator('#feedbackRecords details').nth(1);await second.locator('summary').click();await second.locator('[name=status]').selectOption('solved');
 const exported=await download(page);const manual=exported.puzzles.find(p=>p.identity.puzzleId===rows[1].id);expect(manual.solvedAt).toBeNull();expect(manual.phases).toEqual([]);expect(manual.feedback.status).toBe('solved');
});
