import {test,expect} from '@playwright/test';
test('delayed catalog preserves the exact open feedback version and saved values',async({page})=>{
 await page.goto('/?catalog=regular&puzzle=model-demo');await expect(page.locator('#map .cell')).toHaveCount(25);
 await page.evaluate(async()=>{
  const {createBetaStore}=await import('/src/beta/storage.mjs');const store=createBetaStore({storage:localStorage});const record=store.records()[0];
  store.feedback(record.identity,{comment:'Version eins'},record.title);
  store.feedback({...record.identity,dataVersion:2},{comment:'Version zwei'},record.title);
 });
 let release;const gate=new Promise(resolve=>release=resolve);
 await page.route('**/puzzles/model-demo.json',async route=>{await gate;await route.fallback();});
 await page.goto('/?catalog=regular');const rows=page.locator('#feedbackRecords details');await expect(rows).toHaveCount(2);
 const versions=rows.filter({has:page.getByText('Die Probefahrt',{exact:true})});
 const first=versions.filter({has:page.locator('p.muted').filter({hasText:'Datenversion 1'})}),second=versions.filter({has:page.locator('p.muted').filter({hasText:'Datenversion 2'})});
 try{
  await first.locator('summary').click();await expect(first).toHaveAttribute('open','');await expect(second).not.toHaveAttribute('open','');
  const identity=await first.getAttribute('data-record-id');await first.evaluate(n=>window.beforeCatalogFeedback=n);release();
  await expect(page.locator('#puzzleCards .beta-card a.btn').first()).toBeVisible();
  // Wait for the final replacement, rather than a pre-completion assertion.
  await expect.poll(()=>page.evaluate(()=>window.beforeCatalogFeedback.isConnected)).toBe(false);
  await expect(first).toHaveAttribute('data-record-id',identity);await expect(first).toHaveAttribute('open','');
  await expect(first.locator('[name=comment]')).toHaveValue('Version eins');await expect(second).not.toHaveAttribute('open','');
  await second.locator('summary').click();await expect(second.locator('[name=comment]')).toHaveValue('Version zwei');
 }finally{release();}
});
