import {historicalCatalogFiles} from './historical-catalog.mjs';
import {buildPositiveV2Playtest} from '../../scripts/lib/b2-positive-v2.mjs';
import {buildPositivePlaytest} from '../../scripts/lib/b2-positive.mjs';
// Historical evidence binds the program used at construction. A later optional
// clue-production policy or presentation metadata may change source hashes
// without changing definitions, proofs, traces or public bytes. Verify BOTH hashes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {sha256} from '../../scripts/lib/content-hash.mjs';
import {ROOT} from '../../scripts/lib/b2-playtest.mjs';

export function assertHistoricalEvidence(storedBytes,currentBytes){
 const stored=JSON.parse(storedBytes),current=JSON.parse(currentBytes);
 // Explicitly allow the optional A2b presentation contract alongside the
 // existing clue-production policy. Verify both historical and live hashes;
 // mathematical evidence and public-file bytes must still match in full.
 for(const ref of ['scripts/lib/puzzle-clues.mjs','src/puzzles/schema.mjs','src/puzzles/public.mjs','src/puzzles/validate.mjs']){
  const old=stored.inputs.find(i=>i.path===ref),now=current.inputs.find(i=>i.path===ref);
  assert.ok(old&&now);
  assert.equal(old.sha256,sha256(execFileSync('git',['show',stored.baseCommit+':'+ref],{cwd:ROOT})));
  assert.equal(now.sha256,sha256(fs.readFileSync(path.join(ROOT,ref))));
  now.sha256=old.sha256;
 }
 // The release moves only the technical demo manifest; all historical B2 bytes stay pinned.
 for(const ref of ['scripts/lib/b2-positive.mjs','scripts/lib/b2-positive-v2.mjs']){
  const old=stored.inputs.find(i=>i.path===ref),now=current.inputs.find(i=>i.path===ref);if(!old)continue;
  const liveSource=fs.readFileSync(path.join(ROOT,ref),'utf8');
  assert.equal(sha256(liveSource.replace("read('puzzles/demo-manifest.json')","read('puzzles/manifest.json')")),old.sha256);
  assert.equal(now.sha256,sha256(liveSource));now.sha256=old.sha256;
 }
 const live=current.format==='b2-positive-v2-evidence-1'?buildPositiveV2Playtest():buildPositivePlaytest();
 assert.deepEqual(current.publicFiles,[...live].map(([name,bytes])=>({name,sha256:sha256(bytes)})));
 current.publicFiles=[...historicalCatalogFiles(live,stored.baseCommit)].map(([name,bytes])=>({name,sha256:sha256(bytes)}));
 assert.equal(JSON.stringify(current,null,2)+'\n',storedBytes);
}
