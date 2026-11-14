/* Syntax operations share the existing workspace transaction; all plans work on copies. */
'use strict';
const C=require('./contract.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const editable=['categories','relations','clausePatterns','phrasePatterns','constructions','exampleAnalyses','predicateFrames'];
const kinds={categories:'category',relations:'relation',clausePatterns:'clausePattern',phrasePatterns:'phrasePattern',constructions:'construction',predicateFrames:'frame',exampleAnalyses:'analysis'};
function entries(language){const out=[];if(!language.syntax)return out;for(const collection of C.collections)for(const record of language.syntax[collection]){
 const add=(path,kind,value,wordOwner)=>{if(value!==undefined&&value!==null)out.push({collection,record,recordId:record.id,recordLabel:record.label,path,kind,value,wordOwner})};
 const many=(rows,path,kind)=>{for(const [i,v] of (rows||[]).entries())add(path+'/'+i,kind,v)};
 const features=(rows,path)=>{for(const [i,f] of (rows||[]).entries())add(path+'/'+i+'/paradigmId','paradigm',f.paradigmId)};
 many(record.exampleIds,'/exampleIds','example');
 if(['clausePatterns','phrasePatterns'].includes(collection)){for(const [i,s] of record.slots.entries()){add('/slots/'+i+'/categoryId','category',s.categoryId);add('/slots/'+i+'/relationId','relation',s.relationId);features(s.featureRequirements,'/slots/'+i+'/featureRequirements')}for(const [i,c] of record.constraints.entries()){add('/constraints/'+i+'/beforeSlotId','slot',c.beforeSlotId);add('/constraints/'+i+'/afterSlotId','slot',c.afterSlotId)}many(record.headSlotIds,'/headSlotIds','slot')}
 if(collection==='constructions'){many(record.clausePatternIds,'/clausePatternIds','clausePattern');many(record.phrasePatternIds,'/phrasePatternIds','phrasePattern');features(record.featureRequirements,'/featureRequirements')}
 if(collection==='predicateFrames'){add('/wordId','word',record.wordId);add('/senseId','sense',record.senseId,record.wordId);for(const [i,p] of record.participants.entries()){add('/participants/'+i+'/relationId','relation',p.relationId);features(p.featureRequirements,'/participants/'+i+'/featureRequirements')}}
 if(collection==='exampleAnalyses'){add('/grammarExampleId','example',record.grammarExampleId);add('/clausePatternId','clausePattern',record.clausePatternId);many(record.constructionIds,'/constructionIds','construction');for(const [i,t] of record.tokens.entries()){add('/tokens/'+i+'/wordId','word',t.wordId);add('/tokens/'+i+'/senseId','sense',t.senseId,t.wordId);add('/tokens/'+i+'/morphemeId','morpheme',t.morphemeId)}for(const [i,c] of record.constituents.entries()){add('/constituents/'+i+'/categoryId','category',c.categoryId);add('/constituents/'+i+'/relationId','relation',c.relationId);many(c.tokenIds,'/constituents/'+i+'/tokenIds','token');many(c.childIds,'/constituents/'+i+'/childIds','constituent')}}
}return out;}
function setPath(record,path,value){const parts=path.slice(1).split('/');let node=record;for(const key of parts.slice(0,-1))node=node[key];node[parts.at(-1)]=value;}
function validate(language){try{return C.validate(language)}catch(error){const labels=C.collections.flatMap(k=>(Array.isArray(language.syntax?.[k])?language.syntax[k]:[]).map((r,i)=>['syntax/'+k+'/'+i,r?.label]));const issues=error.issues||[];error.message='Syntax needs review before saving: '+issues.slice(0,6).map(e=>{const label=labels.find(([p])=>e.path===p||e.path.startsWith(p+'/'))?.[1];return (label?'“'+label+'” · ':'')+e.message}).join(' ')+' Open Syntax to review the affected records; existing data has not been overwritten.';throw error}}
function validateWorkspace(workspace){for(const l of workspace.languages)validate(l);}
function saveRecord(language,collection,record){
 if(!editable.includes(collection))throw Error('This Syntax record type is not editable in this preview.');if(!record||typeof record!=='object')throw Error('Provide a Syntax record.');validate(language);const next=copy(language);next.syntax??=C.empty();
 const rows=next.syntax[collection],i=rows.findIndex(r=>r.id===record.id);if(i<0&&rows.length>=C.limits.recordsPerCollection)throw Error('This collection has reached its 500-record limit.');
 if(i<0)rows.push(record);else rows[i]=record;validate(next);if(collection==='exampleAnalyses'&&(record.status==='active'||record.checkStatus==='manually-illustrated')){const source=(next.grammarExamples||[]).find(e=>e.id===record.grammarExampleId);if(!source||record.sourceDigest!==C.sourceDigest(source))throw Error('Review the current shared example and acknowledge its source before choosing Active or Manually illustrated.');}return copy(next);
}
function removalImpact(language,collection,id){validate(language);if(!editable.includes(collection))throw Error('Unsupported Syntax removal.');if(!language.syntax?.[collection].some(r=>r.id===id))throw Error('The Syntax record no longer exists.');return entries(language).filter(r=>r.kind===kinds[collection]&&r.value===id&&!(r.collection===collection&&r.recordId===id)).map(({record,...rest})=>rest)}
function removeRecord(language,collection,id,{markUnresolved=false}={}){
 const impacts=removalImpact(language,collection,id);if(impacts.length&&!markUnresolved)throw Error('Other Syntax records reference this item. Review the dependency preview before removing it.');
 const next=copy(language),label=next.syntax[collection].find(r=>r.id===id).label;next.syntax[collection]=next.syntax[collection].filter(r=>r.id!==id);
 for(const impact of impacts){const r=next.syntax[impact.collection].find(r=>r.id===impact.recordId);if(r.status!=='archived')r.status='needs-review';r.unresolvedReferences=(r.unresolvedReferences||[]).filter(m=>m.path!==impact.path);r.unresolvedReferences.push({path:impact.path,targetType:impact.kind,targetId:id,reason:'The referenced '+impact.kind+' “'+label+'” was explicitly removed.'})}
 validate(next);return {language:next,impacts};
}
// External edits preserve annotations, with an explicit decision for newly missing links.
function targetExists(language,ref){
 if(ref.kind==='word')return language.words.some(w=>w.id===ref.value);
 if(ref.kind==='sense')return (language.words.find(w=>w.id===ref.wordOwner)?.senses||[]).some(s=>s.id===ref.value);
 if(ref.kind==='example')return (language.grammarExamples||[]).some(e=>e.id===ref.value);
 if(ref.kind==='morpheme')return (language.studio?.bank||[]).some(m=>m.id===ref.value);
 if(ref.kind==='paradigm')return (language.development?.paradigms||[]).some(p=>p.id===ref.value);
 return true;
}
function externalLossImpact(before,after){validate(before);return entries(after).filter(ref=>!targetExists(after,ref)&&targetExists(before,ref)).map(({record,...ref})=>ref)}
function flagChangedExamples(before,after){
 const next=copy(after);for(const a of next.syntax?.exampleAnalyses||[]){
  const old=(before.grammarExamples||[]).find(e=>e.id===a.grammarExampleId),now=(next.grammarExamples||[]).find(e=>e.id===a.grammarExampleId);
  if(old&&(!now||C.sourceDigest(old)!==C.sourceDigest(now))){a.checkStatus='needs-review';if(a.status!=='archived')a.status='needs-review'}
 }return next;
}
function retainExternalLoss(before,after,{markUnresolved=false}={}){
 const impacts=externalLossImpact(before,after);if(impacts.length&&!markUnresolved)throw Error('Review the affected Syntax references before continuing.');
 const next=flagChangedExamples(before,after);
 for(const impact of impacts){const r=next.syntax[impact.collection].find(r=>r.id===impact.recordId);if(r.status!=='archived')r.status='needs-review';if(impact.collection==='exampleAnalyses')r.checkStatus='needs-review';r.unresolvedReferences=(r.unresolvedReferences||[]).filter(m=>m.path!==impact.path);r.unresolvedReferences.push({path:impact.path,targetType:impact.kind,targetId:impact.value,reason:'The linked '+impact.kind+' was explicitly removed from this language; the annotation is retained for review.'})}
 validate(next);return {language:next,impacts};
}
function prepareImport(language,wordIds,uid){
 if(!language.syntax)return null;validate(language);const maps={word:wordIds,example:new Map(),sense:new Map(),morpheme:new Map(),paradigm:new Map()};
 for(const e of language.grammarExamples||[])maps.example.set(e.id,uid());
 for(const w of language.words)maps.sense.set(w.id,new Map((w.senses||[]).map(s=>[s.id,uid()])));
 for(const m of language.studio?.bank||[])maps.morpheme.set(m.id,m.id);
 for(const p of language.development?.paradigms||[])maps.paradigm.set(p.id,p.id);
 for(const collection of C.collections)maps[kinds[collection]]=new Map(language.syntax[collection].map(r=>[r.id,uid()]));
 for(const kind of ['slot','constraint','token','constituent','participant'])maps[kind]=new Map();
 for(const collection of ['clausePatterns','phrasePatterns'])for(const r of language.syntax[collection]){for(const s of r.slots)maps.slot.set(s.id,uid());for(const c of r.constraints)maps.constraint.set(c.id,uid())}
 for(const a of language.syntax.exampleAnalyses){for(const t of a.tokens)maps.token.set(t.id,uid());for(const c of a.constituents)maps.constituent.set(c.id,uid())}
 for(const f of language.syntax.predicateFrames)for(const p of f.participants)maps.participant.set(p.id,uid());
 const refreshed=[];for(const a of language.syntax.exampleAnalyses){const ex=(language.grammarExamples||[]).find(e=>e.id===a.grammarExampleId);if(ex&&a.sourceDigest!==undefined){if(a.sourceDigest===C.sourceDigest(ex))refreshed.push(maps.analysis.get(a.id));else a.checkStatus='needs-review'}}
 const refs=entries(language);for(const ref of refs){const map=ref.kind==='sense'?maps.sense.get(ref.wordOwner):maps[ref.kind];if(map?.has(ref.value))setPath(ref.record,ref.path,map.get(ref.value));const marker=ref.record.unresolvedReferences?.find(m=>m.path===ref.path);if(marker&&marker.targetType===ref.kind&&map?.has(marker.targetId))marker.targetId=map.get(marker.targetId)}
 for(const w of language.words){const sm=maps.sense.get(w.id);for(const s of w.senses||[])s.id=sm.get(s.id)}
 for(const m of language.studio?.bank||[]){const sm=maps.sense.get(m.dictionaryEntryId);for(const s of m.senses||[])if(sm?.has(s.id))s.id=sm.get(s.id)}
 for(const e of language.grammarExamples||[])e.id=maps.example.get(e.id);
 for(const collection of C.collections)for(const r of language.syntax[collection]){r.id=maps[kinds[collection]].get(r.id);for(const [field,kind] of [['slots','slot'],['constraints','constraint'],['tokens','token'],['constituents','constituent'],['participants','participant']])for(const child of r[field]||[])child.id=maps[kind].get(child.id)}
 return {refreshed};
}
function finishImport(language,plan){if(!plan)return;for(const a of language.syntax.exampleAnalyses)if(plan.refreshed.includes(a.id)){const ex=language.grammarExamples.find(e=>e.id===a.grammarExampleId);if(ex)a.sourceDigest=C.sourceDigest(ex)}validate(language)}
module.exports={...C,...require('./feature-links.cjs'),...require('./checks.cjs'),validate,validateWorkspace,editable,entries,saveRecord,removalImpact,removeRecord,prepareImport,finishImport,externalLossImpact,retainExternalLoss,flagChangedExamples};
