import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildCommunityBeta,main,SOURCE,OUTPUT} from '../../scripts/community-beta.mjs';
import {createIdentifiedLoader} from '../../src/beta/context.mjs';
import {sha256,canonicalJson} from '../../scripts/lib/content-hash.mjs';

const read=ref=>JSON.parse(fs.readFileSync(ref,'utf8'));
test('all 15 original cases load through the application, keep identities and have the original unique solution',async()=>{
 const files=buildCommunityBeta(),source=read(SOURCE+'/cases.json');
 const manifestUrl=new URL('../../'+OUTPUT+'/manifest.json',import.meta.url);
 const loader=createIdentifiedLoader({manifestUrl,fetcher:async url=>({ok:true,json:async()=>read(new URL(url))})});
 const manifest=await loader.manifest();
 assert.equal(manifest.puzzles.length,15);assert.equal(new Set(source.cases.map(r=>r.fingerprints.mapStructure)).size,15);
 for(const row of source.cases){
  const puzzle=await loader.load(row.id),dto=JSON.parse(files.get(row.id+'.json'));
  assert.deepEqual(dto.puzzle.logic,row.definition.logic);
  assert.deepEqual(dto.puzzle.presentation.assetPlacements,read(SOURCE+'/editorial.json').cases.find(e=>e.id===row.id).presentation.assetPlacements);
  assert.deepEqual(puzzle.solution,row.definition.solution);assert.equal(puzzle.analysis.status,'unique');
  assert.equal(puzzle.identity.variantId,'var-'+row.fingerprints.variant.split(':')[1]);
  assert.ok(!Object.hasOwn(dto.puzzle,'solution'));assert.ok(!Object.hasOwn(dto,'candidateId'));
 }
 const inventory=JSON.parse(files.get('inventory.json'));
 for(const entry of inventory.files){assert.equal(entry.sha256,sha256(files.get(entry.path)));assert.equal(entry.bytes,Buffer.byteLength(files.get(entry.path)));}
 assert.equal(inventory.releaseReady,true);assert.match(main(),/15 existing/);
 assert.doesNotThrow(()=>buildCommunityBeta({release:true}));
});
test('human source contains twelve matched first plays, not repeat phases or invented scores',()=>{
 const observations=read(SOURCE+'/first-plays.json');
 const cases=read(SOURCE+'/cases.json').cases;
 assert.equal(observations.distinctTesters,1);assert.equal(observations.observations.length,12);
 assert.equal(new Set(observations.observations.map(r=>r.id)).size,12);
 for(const row of observations.observations){
  assert.equal(row.feedback.fairness,'yes');assert.equal(row.firstPhase.status,'solved');
  assert.equal(row.sourceIdentity.variantId,'var-'+cases.find(c=>c.id===row.id).fingerprints.variant.split(':')[1]);
  assert.equal(row.feedback.fun,undefined);assert.equal(row.feedback.solvingStyle,undefined);
 }
 for(const id of ['C-05','C-14'])assert.equal(observations.observations.find(r=>r.id===id).sourceFeedback,'phases[0].feedbackAtEnd');
});
test('release binds all presentation fields, revision, dataVersion and genuine human/model disposition',()=>{
 const editorial=read(SOURCE+'/editorial.json'),files=buildCommunityBeta({release:true});
 const proof=read(SOURCE+'/release-evidence.json').release;
 assert.equal(proof.entries.filter(e=>e.modelQualified).length,14);
 assert.deepEqual(proof.entries.filter(e=>e.humanBetaAccepted).map(e=>e.id),['C-02']);
 assert.equal(proof.entries.find(e=>e.id==='C-02').originalOtherConcerns,'uncertain');
 for(const id of ['C-06','C-14'])assert.equal(proof.entries.find(e=>e.id===id).reference.revision,2);
 assert.equal(proof.entries.find(e=>e.id==='C-14').reference.revisionHash,'db1faa62d2d7c95e45d0d0c3839a6867f59cdc7264441fa04608f56a2a3a2ba5');
 assert.equal(proof.entries.find(e=>e.id==='C-06').reference.revisionHash,'ed07b747ce1e245a4706ba1d895fe7931d58d216e5313a51b3d08a22b0512be0');
 assert.equal(JSON.parse(files.get('C-14.json')).puzzle.presentation.title,'Niemand muss furchtlos sein');
 for(const change of [e=>e.presentation.title+=' changed',e=>e.dataVersion=1,
  e=>e.presentation.intro.push('extra'),e=>e.presentation.objectNames[Object.keys(e.presentation.objectNames)[0]]+=' changed',
  e=>e.presentation.clueTexts[Object.keys(e.presentation.clueTexts)[0]]+=' changed',e=>e.semanticReview={reviewer:'invented',introAndNamesChecked:true}]){
  const copy=structuredClone(editorial);change(copy.cases[0]);assert.throws(()=>buildCommunityBeta({release:true,editorial:copy}));
 }
});

import {validateReleaseEvidence,readReleaseEvidence} from '../../scripts/lib/community-release.mjs';
test('unsigned, stale, incomplete and relabelled human evidence cannot authorize a release',()=>{
 const envelope=read(SOURCE+'/release-evidence.json'),key=fs.readFileSync(SOURCE+'/release-authority.pub');
 assert.equal(readReleaseEvidence().id,envelope.release.id);
 for(const mutate of [e=>e.release.entries.pop(),e=>e.release.entries.find(e=>e.id==='C-02').modelQualified=true,e=>e.signature='AA==',e=>e.release.entries[0].evidenceSha256='0'.repeat(64)]){
  const copy=structuredClone(envelope);mutate(copy);assert.throws(()=>validateReleaseEvidence(copy,key));
 }
});

import os from 'node:os';import path from 'node:path';
import {generateKeyPairSync,sign} from 'node:crypto';
import {rootCommunityFiles,verifyCommunityRuntime} from '../../scripts/community-beta.mjs';
test('even correctly signed technical, incomplete or mislabelled attestations fail the release contract',()=>{
 const original=read(SOURCE+'/release-evidence.json'),keys=generateKeyPairSync('ed25519');
 for(const mutate of [e=>{e.release.entries[0].modelQualified=false;},e=>{e.release.entries[0].betaEligible=false;},e=>{e.release.entries.pop();},e=>{e.release.entries.find(e=>e.id==='C-02').originalOtherConcerns=null;},e=>{e.release.verification.method='technical';}]){
  const e=structuredClone(original);mutate(e);e.signature=sign(null,Buffer.from(canonicalJson(e.release)),keys.privateKey).toString('base64');assert.throws(()=>validateReleaseEvidence(e,keys.publicKey));
 }
});
test('isolated runtime copies require every final bound case and exact dynamic inventory/catalog bytes',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'beta-runtime-'));
 try{const files=buildCommunityBeta({release:true});const expected=new Map([...rootCommunityFiles(files)].map(([n,b])=>['puzzles/'+n,b]));
 for(const [n,b]of files)if(n!=='manifest.json'&&n!=='inventory.json')expected.set(OUTPUT+'/'+n,b);
 expected.set('assets/catalog/community-beta.json',files.publicAssets);
 for(const [n,b]of expected){fs.mkdirSync(path.dirname(path.join(root,n)),{recursive:true});fs.writeFileSync(path.join(root,n),b);}
 assert.match(verifyCommunityRuntime(root),/15 bound/);
 for(const n of ['puzzles/inventory.json',OUTPUT+'/C-14.json','assets/catalog/community-beta.json','puzzles/manifest.json']){
  const file=path.join(root,n),original=fs.readFileSync(file);fs.unlinkSync(file);assert.throws(()=>verifyCommunityRuntime(root));fs.writeFileSync(file,original);
  const value=JSON.parse(original);value.changed=true;fs.writeFileSync(file,JSON.stringify(value));assert.throws(()=>verifyCommunityRuntime(root));fs.writeFileSync(file,original);
 }
 assert.match(verifyCommunityRuntime(root),/15 bound/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
