import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chartAction} from '../../src/state/chart-action.mjs';
const puzzle={steps:3},blocked=new Set(['A1']);
const state={route:['A5'],tool:'route'};
test('route start, partial and full routes classify only adjacent extensions and exact predecessor',()=>{
 assert.equal(chartAction(state,puzzle,blocked,'A4'),'route-extend');assert.equal(chartAction(state,puzzle,blocked,'C1'),'none');assert.equal(chartAction(state,puzzle,blocked,'A5'),'none');
 const full={...state,route:['A5','B5','C5','D5']};assert.equal(chartAction(full,puzzle,blocked,'C5'),'route-back');assert.equal(chartAction(full,puzzle,blocked,'E5'),'none');assert.equal(chartAction(full,puzzle,blocked,'B5'),'none');
 assert.equal(chartAction({...state,route:['A5','B5']},puzzle,blocked,'A5'),'route-back');
});
test('origin selection has priority; visible radar does not change editing legality',()=>{
 for(const tool of ['route','maybe','no','yes','erase','clearAll']){
  const s={...state,tool};assert.equal(chartAction(s,puzzle,blocked,'A1'),'none');
  assert.equal(chartAction({...s,distanceMode:true,distanceOrigin:'A5'},puzzle,blocked,'A1'),'none');
  assert.equal(chartAction({...s,distanceMode:true,distanceSelecting:true},puzzle,blocked,'A1'),'origin');
  if(tool!=='route')assert.notEqual(chartAction(s,puzzle,blocked,'E1'),'none');
 }
});
