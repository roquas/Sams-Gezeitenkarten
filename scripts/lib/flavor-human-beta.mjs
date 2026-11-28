// One explicit editorial beta policy. Never changes model qualification or batch.decide.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {TextDecoder} from 'node:util';
import {parseQualityResponse} from './flavor-quality-json.mjs';
import {sha256} from './content-hash.mjs';
import {hash,structure,object,text,digest} from './flavor-quality-contract.mjs';
import {revisionRefSchema} from './flavor-production.mjs';
import {directory,readTree,unseal,seal,publishTree,withStoreLock,localId} from './immutable-file-store.mjs';

export const HUMAN_BETA_METHOD='f02b-c02-human-beta-acceptance-1';
export const HUMAN_BETA_HASH=hash({method:HUMAN_BETA_METHOD,files:['flavor-human-beta.mjs','../flavor-human-beta.mjs','flavor-quality-json.mjs','immutable-file-store.mjs'].map(n=>sha256(fs.readFileSync(new URL(n,import.meta.url))))});
export const HUMAN_BETA_CONCERN='uberfahrt-island-landing-1';
const json=v=>JSON.stringify(v,null,2)+'\n',parse=b=>parseQualityResponse(b),same=(a,b)=>assert.deepEqual(a,b),names=d=>fs.readdirSync(d).filter(n=>!n.startsWith('.')).sort();
const receiptSchema=object({version:{const:1},connectionMethod:{const:'f02b-inference-store-connection-1'},methodHash:digest,inputHash:digest,responseHash:digest,kind:{const:'external-manual'},model:{type:'null'},producedAt:{type:'null'}});
const scopeSchema=object({documentType:{const:'approved-implementation-scope'},date:{type:'string',pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'},actor:text,userApproval:{const:'Ja, passt so'},approvedProposal:text,approvedProposalSha256:digest,boundEditorialDecision:text,boundEditorialDecisionSha256:digest,revisionRef:revisionRefSchema,
 supplementBinding:object({jobId:text,inputHash:digest,methodHash:digest,responseSha256:digest,claimId:{const:'c021'},receipt:receiptSchema}),scope:text,currentModelQualified:{const:14},notAnImplementedAcceptanceReceipt:{const:true}});

export function openHumanBetaStore({directory:root,production,quality,inferenceDirectory,connection,runtime,batchDirectory}){
 directory(root);
 const target=path.join(root,'c02-uberfahrt');
 function snapshot(dir){return unseal(readTree(dir));}
 function productionTrace(reference,seen=new Set()){
  assert.ok(!seen.has(reference.revisionHash),'production ancestry cycle');seen.add(reference.revisionHash);
  const record=production.findRecord(reference);assert.equal(production.isTechnicalRevision(reference),false,'technical production');
  const matches=names(path.join(production.directory,'imports')).map(n=>({id:n,files:snapshot(path.join(production.directory,'imports',n))})).filter(x=>parse(x.files.get('records.json')).some(r=>r.revisionHash===reference.revisionHash));
  assert.equal(matches.length,1,'unique production receipt required');const {id,files}=matches[0],receipt=parse(files.get('receipt.json'));assert.equal(sha256(files.get('response.json')),receipt.responseSha256);
  if(receipt.provenance){
   if(receipt.provenance.kind==='human-editorial'){assert.equal(receipt.provenance.authorship,'assistant-proposed, owner-approved');assert.ok(parse(files.get('authorization.json')).exactChanges);}
   else assert.equal(receipt.provenance.operator?.kind,'external-manual','explicit production provenance required');
  }else{
   assert.equal(receipt.operator?.origin,'operator-supplied');const op=receipt.operator.value;
   // Exact historical pre-kind manual declaration. A model name is never evidence of manual origin.
   assert.ok(op.kind==='external-manual'||(!Object.hasOwn(op,'kind')&&op.model===null&&op.producedAt===null),'unknown/technical production provenance');
  }
  return [{id,receiptSha256:sha256(files.get('receipt.json')),responseSha256:receipt.responseSha256},...(record.predecessor?productionTrace(record.predecessor,seen):[]),...(receipt.replacementOf?productionTrace(receipt.replacementOf,seen):[])];
 }
 function acceptedTrace(saved,itemId){
  const accepted=quality.evidence(saved.job.jobId).results.find(r=>r.result.itemId===itemId);assert.ok(accepted,'complete accepted item required');assert.equal(accepted.operator.kind,'external-manual','technical/unknown quality provenance');
  const traces=[];
  for(const id of names(path.join(quality.directory,'imports'))){const files=snapshot(path.join(quality.directory,'imports',id)),receipt=parse(files.get('receipt.json'));if(receipt.jobId!==saved.job.jobId)continue;
   const raw=files.get('response.json'),response=parse(raw);assert.equal(sha256(raw),receipt.responseSha256);same(receipt.bindings,saved.sidecar.items);const item=response.items.find(i=>i.itemId===itemId);if(!item)continue;
   assert.equal(receipt.operator.kind,'external-manual','technical quality import cannot be renamed');same(item,accepted.result);traces.push({id,receiptSha256:sha256(files.get('receipt.json')),responseSha256:sha256(raw)});
  }
  assert.ok(traces.some(t=>t.responseSha256===accepted.responseSha256),'accepted raw item history missing');return {accepted,traces};
 }
 function validate(approvalBytes,proposalBytes,decisionBytes){return quality.readSession(()=>{
  const approval=parse(approvalBytes),editorial=parse(decisionBytes);structure(approval,scopeSchema);assert.equal(new Date(approval.date+'T00:00:00.000Z').toISOString().slice(0,10),approval.date,'valid decision date required');new TextDecoder('utf-8',{fatal:true}).decode(proposalBytes);
  assert.equal(sha256(proposalBytes),approval.approvedProposalSha256);assert.equal(sha256(decisionBytes),approval.boundEditorialDecisionSha256);
  assert.equal(editorial.documentType,'bound-human-editorial-record');assert.equal(editorial.qualificationReceipt,false);assert.equal(editorial.origin.kind,'human-editorial');assert.equal(editorial.origin.actor,approval.actor);assert.equal(editorial.decision.actor,approval.actor);assert.ok(editorial.decision.decision?.trim());
  const ref=approval.revisionRef;assert.equal(ref.caseId,'C-02');assert.equal(ref.flavorVariantId,'independent-1');assert.equal(ref.revision,1);same(production.latestRevision(ref.caseId,ref.flavorVariantId),ref);
  const sb=approval.supplementBinding;localId(sb.jobId);const jobFiles=snapshot(path.join(inferenceDirectory,'jobs',sb.jobId)),job=parse(jobFiles.get('job.json'));assert.equal(job.jobId,sb.jobId);
  same(job,runtime.createSupplement(job.input,job.claimIds,job.provenance));same(job.claimIds,['c021']);assert.equal(job.methodHash,runtime.methodHash);assert.equal(job.provenance.legacyCommit,runtime.legacyCommit);assert.equal(job.inputHash,sb.inputHash);assert.equal(job.methodHash,sb.methodHash);
  assert.ok(connection.pendingReferences().some(r=>hash(r)===hash(ref)),'current unsuperseded undiscarded complete chain required');
  const imports=snapshot(path.join(inferenceDirectory,'imports',sb.jobId)),receipt=parse(imports.get('receipt.json')),raw=imports.get('response.bin'),response=parse(raw);structure(receipt,receiptSchema);
  same(receipt,sb.receipt);assert.equal(sha256(raw),sb.responseSha256);assert.equal(receipt.responseHash,sha256(raw));assert.equal(receipt.inputHash,job.inputHash);assert.equal(receipt.methodHash,runtime.methodHash);
  const reviewer=quality.loadJob(job.provenance.legacyJobId),b=reviewer.sidecar.items.find(i=>i.itemId===job.provenance.legacyItemId);assert.ok(b);same(b.revisionRef,ref);assert.equal(sha256(reviewer.files.get('job.json')),job.provenance.legacyJobHash);
  const planBytes=snapshot(path.join(batchDirectory,'plan')).get('plan.json'),plan=parse(planBytes);same(plan.context,reviewer.sidecar.context);assert.ok(plan.references.some(r=>hash(r)===hash(ref)));assert.equal(plan.qualityMethod,reviewer.job.methodHash);
  const modelResult=connection.inspect(reviewer.job.jobId,{context:plan.context}).items.find(i=>i.itemId===b.itemId);assert.ok(modelResult?.applicable&&modelResult.reader&&modelResult.comparison&&modelResult.review);assert.equal(modelResult.qualified,false);assert.notEqual(modelResult.evidenceKind,'technical-test');same(modelResult.reasons,['additional-mathematics:c021']);
  const reader=quality.loadJob(b.readerJobId),rb=reader.sidecar.items.find(i=>i.itemId===b.readerItemId);assert.ok(rb);same(rb.revisionRef,ref);same(reader.sidecar.context,reviewer.sidecar.context);
  const readerTrace=acceptedTrace(reader,b.readerItemId),reviewerTrace=acceptedTrace(reviewer,b.itemId);assert.equal(job.provenance.legacyResponseHash,reviewerTrace.accepted.responseSha256);assert.ok(reviewerTrace.traces.some(t=>t.responseSha256===job.provenance.legacyResponseHash));assert.equal(reviewerTrace.accepted.result.findings.length,0);
  const item=reviewer.job.items.find(i=>i.itemId===b.itemId);same(job.input,{public:item.input.public,originals:item.input.originals,reader:item.input.reader});same(item.input.reader,readerTrace.accepted.result);
  assert.ok(item.input.comparison.clues.every(c=>c.result==='equivalent'&&c.completeInterpretation&&c.unresolved.length===0),'all hints must be equivalent');
  const compareId='compare-'+hash({jobId:reader.job.jobId,itemId:b.readerItemId,readerHash:hash(readerTrace.accepted.result),binding:rb,methodHash:reader.job.methodHash}),comparison=snapshot(path.join(quality.directory,'comparisons',compareId));same(parse(comparison.get('comparison.json')),item.input.comparison);same(parse(comparison.get('binding.json')),{version:1,jobId:reader.job.jobId,itemId:b.readerItemId,sourceBinding:rb.sourceBinding,readerHash:hash(readerTrace.accepted.result),comparisonHash:hash(item.input.comparison),methodHash:reader.job.methodHash});
  const supplemental=runtime.evaluateSupplement(job,response,modelResult,{kind:'external-manual'});same(supplemental.reasons,['other-review-open:c021']);assert.equal(supplemental.supportedUnderSupplement,false);const claim=response.claims[0];assert.equal(claim.otherConcerns,'uncertain');assert.equal(claim.attribution,'reader-inference');assert.ok(claim.units.every(u=>u.classification==='public-premise-only'));assert.ok(Object.values(claim.boundaries).every(v=>v==='clear'));const proof=supplemental.proofs.c021;assert.ok(proof.entailed&&proof.complete&&proof.premiseRoutes>0&&proof.counterexamples===0&&!proof.savedTargetUsed&&!proof.unlistedHintsUsed);
  same(editorial.verifiedBinding,{jobId:job.jobId,inputHash:job.inputHash,methodHash:job.methodHash,responseSha256:sha256(raw),claimId:'c021',receipt});same(editorial.originalSupplementClaim,claim);
  const record=production.findRecord(ref),binding={revisionRef:ref,sourceHash:b.sourceHash,sourceBinding:b.sourceBinding,presentationHash:b.presentationHash,requestHash:hash(record.request),context:reviewer.sidecar.context,contextHash:b.contextHash,batchPlanSha256:sha256(planBytes),legacyRuntimeCommit:runtime.legacyCommit,modelRuntimeCommit:runtime.commit,legacyMethodHash:reviewer.job.methodHash,
   reader:{jobId:reader.job.jobId,itemId:b.readerItemId,jobSha256:sha256(reader.files.get('job.json')),imports:readerTrace.traces},reviewer:{jobId:reviewer.job.jobId,itemId:b.itemId,jobSha256:sha256(reviewer.files.get('job.json')),imports:reviewerTrace.traces},comparison:{id:compareId,sha256:sha256(comparison.get('comparison.json')),bindingSha256:sha256(comparison.get('binding.json'))},production:productionTrace(ref),supplement:{jobId:job.jobId,inputHash:job.inputHash,methodHash:job.methodHash,jobSha256:sha256(jobFiles.get('job.json')),receiptSha256:sha256(imports.get('receipt.json')),responseSha256:sha256(raw),claimId:'c021',field:'otherConcerns',value:'uncertain',concern:HUMAN_BETA_CONCERN,claimHash:hash(claim)},authorization:{approvalSha256:sha256(approvalBytes),proposalSha256:sha256(proposalBytes),editorialDecisionSha256:sha256(decisionBytes)}};
  return {approval,binding,modelResult,supplemental,reason:editorial.decision.decision};
 });}
 function body(v){return {version:1,method:HUMAN_BETA_METHOD,methodHash:HUMAN_BETA_HASH,concern:HUMAN_BETA_CONCERN,binding:v.binding,actor:v.approval.actor,reason:v.reason,userApproval:v.approval.userApproval,decisionDate:v.approval.date,decisionTime:null,provenance:'human-editorial-beta-acceptance'};}
 function load(){const files=snapshot(target);return {files,receipt:parse(files.get('receipt.json'))};}
 function verified(){const {files,receipt}=load(),v=validate(files.get('approval.json'),files.get('proposal.txt'),files.get('editorial-decision.json'));const {capturedAt,...saved}=receipt;same(saved,body(v));assert.ok(typeof capturedAt==='string'&&Number.isFinite(Date.parse(capturedAt))&&new Date(capturedAt).toISOString()===capturedAt,'actual capture time required');return {...v,receipt};}
 function register({approvalBytes,proposalBytes,decisionBytes}){return withStoreLock(root,()=>{const v=validate(approvalBytes,proposalBytes,decisionBytes);if(fs.existsSync(target)){const old=verified();same(old.receipt.binding,v.binding);return {created:false,receipt:old.receipt};}const receipt={...body(v),capturedAt:new Date().toISOString()};publishTree(target,seal(new Map([['approval.json',approvalBytes],['proposal.txt',proposalBytes],['editorial-decision.json',decisionBytes],['receipt.json',json(receipt)]])));return {created:true,receipt};});}
 function inspect(){if(!fs.existsSync(target))return {method:HUMAN_BETA_METHOD,methodHash:HUMAN_BETA_HASH,modelQualified:false,humanBetaAccepted:false,betaEligible:false,reasons:['explicit-human-acceptance-missing']};try{const v=verified();return {method:HUMAN_BETA_METHOD,methodHash:HUMAN_BETA_HASH,modelQualified:false,humanBetaAccepted:true,betaEligible:true,receipt:v.receipt,modelResult:v.modelResult,supplementResult:v.supplemental,reasons:['explicit-bound-human-beta-acceptance']};}catch(error){return {method:HUMAN_BETA_METHOD,methodHash:HUMAN_BETA_HASH,modelQualified:false,humanBetaAccepted:false,betaEligible:false,reasons:['human-beta-binding-invalid'],diagnostic:error.message};}}
 return Object.freeze({register,inspect});
}

export function evaluateHumanBetaBatch(modelBatch,store){
 const acceptance=store?.inspect(),positions=modelBatch.details.positions.map(p=>{const modelQualified=p.state==='qualified',humanBetaAccepted=!modelQualified&&p.state==='waiting-inference'&&acceptance?.humanBetaAccepted===true&&hash(p.reference)===hash(acceptance.receipt.binding.revisionRef)&&hash(modelBatch.details.plan.context)===hash(acceptance.receipt.binding.context)&&modelBatch.qualificationView?.methodHash===acceptance.receipt.binding.supplement.methodHash;return {...p,modelQualified,humanBetaAccepted,betaEligible:modelQualified||humanBetaAccepted,betaReasons:modelQualified?[]:humanBetaAccepted?['explicit-bound-human-beta-acceptance']:[p.state,...(p.reference.caseId==='C-02'?(acceptance?.reasons??[]):[])],...(humanBetaAccepted?{humanAcceptance:acceptance.receipt}:{} )};});
 const modelQualified=positions.filter(p=>p.modelQualified).length,humanBetaAccepted=positions.filter(p=>p.humanBetaAccepted).length,betaEligible=positions.filter(p=>p.betaEligible).length;
 return {method:HUMAN_BETA_METHOD,methodHash:HUMAN_BETA_HASH,status:betaEligible===positions.length&&modelBatch.work.length===0?'beta-ready':'beta-blocked',modelQualified,humanBetaAccepted,betaEligible,total:positions.length,positions,normalRoleWork:modelBatch.work,modelBatch,acceptance:acceptance??null,limits:'Beta eligibility only. Model qualified values and historical uncertainty unchanged. No selection, publication or empirical reliability approval.'};
}
