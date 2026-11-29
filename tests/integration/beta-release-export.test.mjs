import test from 'node:test';import assert from 'node:assert/strict';import {downloadFeedback} from '../../src/beta/export.mjs';
test('current release export excludes historical/demo/B2 records, including before catalog loading; originals remain intact',async()=>{
 const originals=['regular','b2:S01','community:S04-C-v1','community:S04-C-v1'].map((catalog,i)=>({identity:{catalog,sourcePublicationId:i===3?'pub-final':'pub-old'}}));
 const saved={document:globalThis.document,create:URL.createObjectURL,revoke:URL.revokeObjectURL,timer:globalThis.setTimeout};let blob;
 try{globalThis.document={createElement:()=>({click(){},remove(){}}),body:{append(){}}};URL.createObjectURL=value=>{blob=value;return 'blob:test';};URL.revokeObjectURL=()=>{};globalThis.setTimeout=f=>f();
 const store={exportData:()=>({exportedAt:'2026-11-28T12:00:00Z',puzzles:structuredClone(originals)})};
 downloadFeedback(store,{scope:'community:S04-C-v1',releaseId:'pub-final'});assert.deepEqual(JSON.parse(await blob.text()).puzzles,[originals[3]]);
 downloadFeedback(store,{scope:'community:S04-C-v1'});assert.deepEqual(JSON.parse(await blob.text()).puzzles,[]);
 assert.equal(originals.length,4);assert.equal(originals[0].identity.catalog,'regular');
 }finally{globalThis.document=saved.document;URL.createObjectURL=saved.create;URL.revokeObjectURL=saved.revoke;globalThis.setTimeout=saved.timer;}
});
