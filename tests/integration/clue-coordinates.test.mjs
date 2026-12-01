import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {clueCoordinateMarkup,loadClueCoordinateSetting,saveClueCoordinateSetting} from '../../src/ui/clue-coordinates.mjs';
const read=id=>JSON.parse(readFileSync(new URL(`../../puzzles/community-s04-c-v1/${id}.json`,import.meta.url))).puzzle;
const view=p=>({...p.logic,...p.presentation,clues:p.logic.clues});
const coords=s=>[...s.matchAll(/data-coordinate="([^"]+)"/g)].map(m=>m[1]);
test('real multihex repetition, Telegram case and original text stay intact',()=>{
 const p=read('C-06'),text=p.presentation.clueTexts.H2,before=JSON.stringify(p);
 assert.deepEqual(coords(clueCoordinateMarkup(view(p),'H2',text)),['B1','B2','B1','B2']);
 assert.equal(clueCoordinateMarkup(view(p),'H2',text),clueCoordinateMarkup(view(p),'H2',text));
 assert.equal(clueCoordinateMarkup(view(p),'H2',text,false),text);assert.equal(JSON.stringify(p),before);
 const telegram=read('C-11'),html=clueCoordinateMarkup(view(telegram),'H1',telegram.presentation.clueTexts.H1);
 assert.match(html,/WACKELKAHN \(/);assert.deepEqual(coords(html),['E5']);
 const single=read('C-06');assert.deepEqual(coords(clueCoordinateMarkup(view(single),'H1',single.presentation.clueTexts.H1)),['D1']);
});
test('multiple escaped names, Unicode boundaries, stable coordinates and HTML escaping',()=>{
 const p={clues:[],cluePlaceRefs:{H:['a','b']},objectNames:{a:'Ähre+',b:'Insel (Ost)'},map:{objects:[{id:'a',cells:['D3','B2','B1']},{id:'b',cells:['A5']}]}};
 const html=clueCoordinateMarkup(p,'H','ÄHRE+ / Insel (Ost). xÄhre+ Ähre+ß Ähre+\u0301 <Ähre+>');
 assert.deepEqual(coords(html),['B1','B2','D3','A5','B1','B2','D3']);assert.match(html,/&lt;Ähre\+/);assert.match(html,/&gt;/);
 // A coordinate-like name must not cause cascading replacement in generated badges.
 p.objectNames.b='B1';assert.deepEqual(coords(clueCoordinateMarkup(p,'H','Ähre+ B1')),['B1','B2','D3','A5']);
});
test('browser preference defaults on and tolerates unavailable storage',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(loadClueCoordinateSetting(storage),true);saveClueCoordinateSetting(storage,false);assert.equal(loadClueCoordinateSetting(storage),false);
 const denied={getItem(){throw Error()},setItem(){throw Error()}};assert.equal(loadClueCoordinateSetting(denied),true);assert.doesNotThrow(()=>saveClueCoordinateSetting(denied,false));
});
