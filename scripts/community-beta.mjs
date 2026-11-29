// Repackage existing S04-C cases only. No generator, search or clue changes.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {canonicalJson, sha256} from './lib/content-hash.mjs';
import {logicalFingerprints} from './lib/publication-archive.mjs';
import {technicalClueText} from './lib/clue-text.mjs';
import {projectPublicPuzzle} from '../src/puzzles/public.mjs';
import {compilePuzzle} from '../src/puzzles/validate.mjs';
import {validateManifest} from '../src/puzzles/loader.mjs';
import {readReleaseEvidence,verifyReleasedPresentation,publicCommunityAssets,SERIES_ORDER} from './lib/community-release.mjs';
import {readContentPackage} from './lib/content-package.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const SOURCE='content/community-beta/s04-c-v1';
export const OUTPUT='puzzles/community-s04-c-v1';
const json=value=>JSON.stringify(value,null,2)+'\n';
const read=ref=>JSON.parse(fs.readFileSync(path.join(ROOT,ref),'utf8'));

export function buildCommunityBeta({release=false,editorial=read(SOURCE+'/editorial.json')}={}){
 const sourceBytes=fs.readFileSync(path.join(ROOT,SOURCE,'cases.json'));
 const migration=read(SOURCE+'/migration.json'),source=JSON.parse(sourceBytes);
 assert.equal(sha256(sourceBytes),migration.casesSha256,'Original S04-C handoff changed');
 const selection=read(SOURCE+'/selection.json');
 const ids=Array.from({length:15},(_,i)=>'C-'+String(i+1).padStart(2,'0'));
 assert.deepEqual(source.cases.map(c=>c.id),ids);
 assert.deepEqual(editorial.cases.map(c=>c.id).sort(),ids);
 assert.deepEqual([...selection.order].sort(),ids);
 assert.deepEqual(selection.entries.map(c=>c.id).sort(),ids);
 assert.deepEqual(selection.order.filter(id=>SERIES_ORDER.includes(id)),SERIES_ORDER,'Series order differs from its approved context');
 const sourceLibrary=read('assets/catalog/library.json'),library=publicCommunityAssets(sourceLibrary,source.cases.map(row=>({background:editorial.background,assetPlacements:editorial.cases.find(e=>e.id===row.id).presentation?.assetPlacements??row.assetPlacements}))),files=new Map(),entries=[];
 const sourceById=new Map(source.cases.map(c=>[c.id,c]));
 const editorialById=new Map(editorial.cases.map(c=>[c.id,c]));
 const releaseEvidence=release||editorial.cases.some(c=>c.status==='approved')?readReleaseEvidence():null;
 if(releaseEvidence)assert.equal(sha256(canonicalJson(library)),releaseEvidence.assetCatalogSha256,'Stale public asset projection');
 for(const id of selection.order){
  const row=sourceById.get(id),edit=editorialById.get(id),{logic}=row.definition;
  assert.deepEqual(logicalFingerprints(row.definition),row.fingerprints,'Logical identity changed: '+id);
  assert.ok(['pending','draft','approved'].includes(edit.status),'Editorial status: '+id);
  assert.ok(Number.isSafeInteger(edit.dataVersion)&&edit.dataVersion>=row.definition.dataVersion);
  if(edit.presentation){
   assert.ok(edit.dataVersion>row.definition.dataVersion,'Flavor needs a new dataVersion: '+id);
   for(const key of ['title','intro','objectNames','clueTexts'])assert.ok(edit.presentation[key],'Missing '+key+': '+id);
   assert.deepEqual(Object.keys(edit.presentation.clueTexts).sort(),logic.clues.map(c=>c.id).sort());
   assert.deepEqual(Object.keys(edit.presentation.objectNames).sort(),logic.map.objects.map(o=>o.id).sort());
  }
  if(release||edit.status==='approved'){
   assert.equal(edit.status,'approved','Flavor not approved: '+id);
   assert.ok(edit.presentation,'Missing flavor: '+id);
  }
  const presentation=edit.presentation??{
   title:id,
   intro:['Redaktionelle Vorschau – Podcasttexte und Bedeutungsprüfung stehen noch aus.',
    'Hexabstand zu einem Ort: kleinster geometrischer Abstand zu einer seiner Zellen; Land verlängert ihn nicht.'],
   objectNames:Object.fromEntries(logic.map.objects.map(o=>[o.id,'Ort '+o.id])),
   clueTexts:Object.fromEntries(logic.clues.map(c=>[c.id,technicalClueText(c,logic.map)]))
  };
  // Background and assignments stay attached to their original map objects.
  const internal={...row.definition,id,dataVersion:edit.dataVersion,presentation:{...presentation,
   hints:[],background:editorial.background,assetPlacements:edit.presentation?.assetPlacements??row.assetPlacements}};
  if(release||edit.status==='approved')verifyReleasedPresentation(releaseEvidence,row,edit,internal.presentation);
  const identity=Object.fromEntries(['mapStructure','instance','variant'].map((key,i)=>[
   ['mapStructureId','instanceId','variantId'][i],['map','inst','var'][i]+'-'+row.fingerprints[key].split(':')[1]]));
  if(releaseEvidence)identity.sourcePublicationId=releaseEvidence.id;
  const dto=projectPublicPuzzle(internal,{identity,assetLibrary:library});
  const compiled=compilePuzzle(dto.puzzle,{assetLibrary:library});
  assert.deepEqual(compiled.solution,row.definition.solution,'Target route changed: '+id);
  files.set(id+'.json',json(dto));
  entries.push({id,title:presentation.title,path:id+'.json',kind:'test'});
 }
 files.set('manifest.json',json(validateManifest({schemaVersion:2,defaultId:selection.order[0],
  assetCatalog:'../../assets/catalog/community-beta.json',resourceBase:'../../',puzzles:entries})));
 files.set('inventory.json',json({schemaVersion:1,scope:'community:S04-C-v1',
  releaseReady:editorial.cases.every(c=>c.status==='approved'),
  files:[...files].map(([name,bytes])=>({path:name,bytes:Buffer.byteLength(bytes),sha256:sha256(bytes)}))}));
 files.publicAssets=json(library);return files;
}

export function rootCommunityFiles(files){
 const manifest=JSON.parse(files.get('manifest.json'));
 manifest.assetCatalog='../assets/catalog/community-beta.json';manifest.resourceBase='../';manifest.puzzles.forEach(e=>e.path='community-s04-c-v1/'+e.path);
 const manifestBytes=json(validateManifest(manifest)),inventory=JSON.parse(files.get('inventory.json'));
 inventory.files=[{path:'manifest.json',bytes:Buffer.byteLength(manifestBytes),sha256:sha256(manifestBytes)},...inventory.files.filter(f=>f.path!=='manifest.json').map(f=>({...f,path:'community-s04-c-v1/'+f.path}))];
 return new Map([['manifest.json',manifestBytes],['inventory.json',json(inventory)]]);
}

export function verifyCommunityRuntime(directory){
 const files=buildCommunityBeta({release:true}),rootFiles=rootCommunityFiles(files);
 const expected=new Map([...rootFiles].map(([name,bytes])=>['puzzles/'+name,bytes]));
 for(const [name,bytes] of files)if(name!=='manifest.json'&&name!=='inventory.json')expected.set(OUTPUT+'/'+name,bytes);
 expected.set('assets/catalog/community-beta.json',files.publicAssets);
 for(const [name,bytes] of expected)assert.equal(fs.readFileSync(path.join(directory,name),'utf8'),bytes,'Stale/missing bound runtime: '+name);
 return '15 bound release puzzles and dynamic inventory verified.';
}
export function verifyPackagedRelease(directory){
 const release=readReleaseEvidence(),base=path.resolve(directory),{manifest,readPuzzle}=readContentPackage(base);
 const inventoryPath=path.join(base,'puzzles/inventory.json');
 const inventory=fs.existsSync(inventoryPath)?JSON.parse(fs.readFileSync(inventoryPath,'utf8')):null;
 // Each existing binding independently requires the same strict release check.
 // Puzzle IDs and titles are never authorization.
 const community=base===path.resolve(ROOT)||
  (typeof inventory?.scope==='string'&&inventory.scope.startsWith('community:'))||
  (manifest.assetCatalog&&path.resolve(base,'puzzles',manifest.assetCatalog)===path.join(base,'assets/catalog/community-beta.json'))||
  manifest.puzzles.some(entry=>path.resolve(base,'puzzles',entry.path).startsWith(path.join(base,OUTPUT)+path.sep)||
   readPuzzle(entry).identity?.sourcePublicationId===release.id);
 return community?verifyCommunityRuntime(base):'No Community release claimed; technical package validators remain mandatory.';
}
export function main(args=process.argv.slice(2)){
 if(args[0]==='--runtime-check'){assert.equal(args.length,2);return verifyCommunityRuntime(args[1]);}
 if(args[0]==='--package-check'){assert.equal(args.length,2);return verifyPackagedRelease(args[1]);}
 assert.ok(args.length<=1&&args.every(a=>['--write','--release-check'].includes(a)),
  'Usage: node scripts/community-beta.mjs [--write|--release-check|--runtime-check DIRECTORY|--package-check DIRECTORY]');
 const files=buildCommunityBeta({release:args.includes('--release-check')});
 const rootFiles=rootCommunityFiles(files);
 const out=path.join(ROOT,OUTPUT);
 if(args.includes('--write')){
  fs.mkdirSync(out,{recursive:true});
  for(const [name,bytes] of files)fs.writeFileSync(path.join(out,name),bytes);
  for(const [name,bytes] of rootFiles)fs.writeFileSync(path.join(ROOT,'puzzles',name),bytes);
  fs.writeFileSync(path.join(ROOT,'assets/catalog/community-beta.json'),files.publicAssets);
 }
 assert.deepEqual(fs.readdirSync(out).sort(),[...files.keys()].sort(),'Unexpected catalog files');
 for(const [name,bytes] of files)assert.equal(fs.readFileSync(path.join(out,name),'utf8'),bytes,'Stale export: '+name);
 for(const [name,bytes] of rootFiles)assert.equal(fs.readFileSync(path.join(ROOT,'puzzles',name),'utf8'),bytes,'Stale default catalog: '+name);
 assert.equal(fs.readFileSync(path.join(ROOT,'assets/catalog/community-beta.json'),'utf8'),files.publicAssets,'Stale public asset catalog');
 return 'S04-C: 15 existing cases validated; '+(args.includes('--release-check')?'flavor approvals checked.':'check editorial.json before a community release.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(main());}catch(error){console.error(error.message);process.exitCode=1;}
}
