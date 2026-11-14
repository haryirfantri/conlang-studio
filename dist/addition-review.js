/* Exact-form review, with nonmatching additions and every decision planned atomically. */
(function(root){
'use strict';
const Sem=typeof module!=='undefined'?require('./semantics.js'):root.Semantics,Links=typeof module!=='undefined'?require('./morpheme-links.js'):root.MorphemeLinks,Bulk=typeof module!=='undefined'?require('./bulk-actions.js'):root.MorphemeBulk,Legacy=typeof module!=='undefined'?require('./lexicon-transfer.js'):root.LexiconTransfer;
const Assignment=typeof module!=='undefined'?require('./assignment-frequencies.js'):root.AssignmentFrequencies;
const copy=x=>JSON.parse(JSON.stringify(x)),spelling=x=>String(x??'').normalize('NFC').trim(),sound=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
function same(a,b){return !!sound(a.phonetic||a.ipa)&&spelling(a.text??a.word)===spelling(b.text??b.word)&&sound(a.phonetic??a.ipa)===sound(b.phonetic??b.ipa)}
const generatedTypes=['root','prefix','suffix','particle','other'];
const boundType=type=>type==='prefix'||type==='suffix';
function review(language){return language.additionReview||{version:1,pending:[],resolved:[]}}
function drafts(language){return review(language).drafts||[];}
function validateDrafts(language){
 const rows=drafts(language),ids=new Set(),keys=new Set();
 if(!Array.isArray(rows)||rows.length>2000)throw Error('The meaning draft queue is full or invalid.');
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!row.id||typeof row.sourceId!=='string'||!row.sourceId||ids.has(row.id)||keys.has(row.sourceId)||!['bank','dictionary'].includes(row.destination)
   ||typeof row.text!=='string'||!row.text.trim()||typeof row.phonetic!=='string'||!row.phonetic.trim()
   ||typeof row.notes!=='string'||(row.type!==undefined&&!generatedTypes.includes(row.type))
   ||(row.canStandAlone!==undefined&&typeof row.canStandAlone!=='boolean')||(boundType(row.type)&&(row.destination!=='bank'||row.canStandAlone)))throw Error('Invalid meaning draft.');
  if(row.classificationShape!==undefined)Assignment.validateShape(row.classificationShape);if(row.pos!==undefined&&!Sem.validPos(row.pos))throw Error('Invalid draft word class.');
  ids.add(row.id);keys.add(row.sourceId);
 }
}
function sources(record){return [...new Set([record.sourceResultId,...(record.sourceResultIds||[])].filter(Boolean))]}
function claim(record,id){if(!id)return;record.sourceResultId??=id;record.sourceResultIds=[...new Set([...sources(record),id])];}
function claimPair(bank,word,id){for(const source of new Set([...(bank?sources(bank):[]),...(word?sources(word):[]),id].filter(Boolean))){if(bank)claim(bank,source);if(word)claim(word,source);}}
function candidates(language,item){const p=item.proposed,used=new Set,rows=[];for(const bank of language.studio?.bank||[]){if(bank.id===item.sourceBankId||!same(p,bank))continue;const word=language.words.find(w=>w.id===bank.dictionaryEntryId&&w.morphemeId===bank.id&&same(p,w));if(word)used.add(word.id);rows.push({key:'bank:'+bank.id,bank,word});}for(const word of language.words)if(!used.has(word.id)&&same(p,word))rows.push({key:'word:'+word.id,word});return rows;}
function validateProposal(p,known){if(!p||typeof p.text!=='string'||!p.text||typeof p.phonetic!=='string'||typeof p.meaning!=='string'||!p.meaning||typeof p.notes!=='string'||(p.recordWhole!==undefined&&typeof p.recordWhole!=='boolean')||!Sem.validPos(p.pos)||!['root','prefix','suffix','particle','other'].includes(p.type))throw Error('Invalid incoming entry in match review.');Sem.validateRecord(p,known);if(p.classificationShape!==undefined)Assignment.validateShape(p.classificationShape);}
function validateLanguage(language){if(language.additionReview!==undefined&&(!language.additionReview||typeof language.additionReview!=='object'))throw Error('Invalid match review data.');const data=review(language);validateDrafts(language);if(data.version!==1||!Array.isArray(data.pending)||!Array.isArray(data.resolved)||data.pending.length>1000||data.resolved.length>10000)throw Error('Invalid or full match review list.');const ids=new Set,known=new Set(Sem.catalog(language).map(c=>c.id));for(const item of [...data.pending,...data.resolved]){if(!item||typeof item.id!=='string'||!item.id||ids.has(item.id)||typeof item.key!=='string'||!item.key||!['bank','dictionary','word'].includes(item.destination)||!['generated','manual','bank-transfer'].includes(item.origin)||!Number.isFinite(Date.parse(item.created)))throw Error('Invalid match review item.');ids.add(item.id);validateProposal(item.proposed,known);if(item.sourceBankId!==undefined&&typeof item.sourceBankId!=='string')throw Error('Invalid source bank reference.');if(item.sourceId!==undefined&&typeof item.sourceId!=='string')throw Error('Invalid result reference.');if(item.action!==undefined&&!['skip','sense','separate'].includes(item.action))throw Error('Invalid match decision.');}for(const item of data.resolved)if(!['skip','sense','separate'].includes(item.action)||!Number.isFinite(Date.parse(item.resolvedAt)))throw Error('Invalid saved match decision.');const keys=new Set;for(const item of data.pending){if(item.action!==undefined||keys.has(item.key))throw Error('Duplicate pending match.');keys.add(item.key);}for(const r of [...language.words,...(language.studio?.bank||[])])if(r.sourceResultIds!==undefined&&(!Array.isArray(r.sourceResultIds)||r.sourceResultIds.some(id=>typeof id!=='string'||!id)||new Set(r.sourceResultIds).size!==r.sourceResultIds.length))throw Error('Invalid addition provenance.');return language;}
function setup(language){const next=copy(language);next.studio??={version:1,bank:[],kept:[],batches:[],snapshots:[],boundaryRules:[]};next.additionReview=copy(review(language));return {languageId:language.id,base:JSON.stringify(language),language:next,bankAdded:0,lexiconAdded:0,linked:0,skipped:0,queued:0,sensesAdded:0,drafted:0,conflicts:[]};}
function alreadyResolved(language,key,destination){return review(language).resolved.some(item=>item.key===key&&(item.destination===destination||item.destination==='dictionary'&&destination==='bank')&&(item.action==='skip'||(destination==='bank'?language.studio?.bank.some(m=>m.id===item.bankId):language.words.some(w=>w.id===item.wordId))));}
function queue(out,item,uid){const data=out.language.additionReview,existing=data.pending.find(x=>x.key===item.key);if(existing){if(item.destination==='dictionary'&&existing.destination==='bank')existing.destination='dictionary';out.skipped++;return;}data.pending.push({...copy(item),id:uid(),created:new Date().toISOString()});out.queued++;}
function adopt(out,plan){out.language.studio.bank=plan.bank;out.language.words=plan.words;}
function wordFrom(p,id){const {text,phonetic,type,canStandAlone,alsoSaveToDictionary,lexiconPos,dictionaryEntryId,recordWhole,...rest}=copy(p);return {...rest,id,word:text,ipa:phonetic,pos:p.pos};}
function bankFrom(p,id){const {word,ipa,pos,morphemeId,dictionaryEntryId,composition,recordWhole,...rest}=copy(p);return {...rest,id,text:p.text,phonetic:p.phonetic,type:p.type,canStandAlone:p.canStandAlone??false,lexiconPos:p.pos};}
function create(out,item,uid){const language=out.language,p=item.proposed;if(item.sourceBankId){const source=language.studio.bank.find(m=>m.id===item.sourceBankId);if(!source)throw Error('The source bank entry was removed. Skip this review item or add a fresh form.');const before=language.words.length,plan=Links.planBankSave(language,source,{alsoSaveToDictionary:true,pos:source.lexiconPos||p.pos,uid});adopt(out,plan);out.lexiconAdded+=out.language.words.length-before;out.linked++;const word=out.language.words.find(w=>w.id===plan.entry.dictionaryEntryId);claimPair(plan.entry,word,item.sourceId);return {bank:plan.entry,word};}
 if(item.destination==='word'){const word=wordFrom(p,p.id||uid());claim(word,item.sourceId);language.words.push(word);out.lexiconAdded++;return {word};}
 const bank=bankFrom(p,p.id||uid());claim(bank,item.sourceId);const before=language.words.length,plan=Links.planBankSave(language,bank,{alsoSaveToDictionary:item.destination==='dictionary',pos:p.pos,recordWhole:p.recordWhole===true,uid});adopt(out,plan);out.bankAdded++;out.lexiconAdded+=out.language.words.length-before;const word=out.language.words.find(w=>w.id===plan.entry.dictionaryEntryId);if(word){claimPair(out.language.studio.bank.find(m=>m.id===bank.id),word,item.sourceId);out.linked++;}return {bank:out.language.studio.bank.find(m=>m.id===bank.id),word};}
function pairForSource(language,id){const paired=language.studio.bank.find(m=>sources(m).includes(id)&&language.words.some(w=>w.id===m.dictionaryEntryId&&w.morphemeId===m.id));if(paired)return {bank:paired,word:language.words.find(w=>w.id===paired.dictionaryEntryId)};const bank=language.studio.bank.find(m=>sources(m).includes(id)),word=language.words.find(w=>sources(w).includes(id))||language.words.find(w=>bank&&w.id===bank.dictionaryEntryId);return {bank:bank||language.studio.bank.find(m=>m.id===word?.morphemeId),word};}
function prepareGenerated(out,result,destination,{rng,seed,type,pool,canStandAlone,exclude,wordClass,proposal,unresolvedClassification}){
 if(unresolvedClassification)throw Error('No uncovered concepts have a compatible combination for this selection.');
 const lexical=proposal?Sem.proposalFields(proposal):Sem.suggestion(out.language,{...Sem.additionOptions({type,pool,wordClass}),rng,record:result,exclude});
 return {key:'generated:'+result.id,sourceId:result.id,origin:'generated',destination,proposed:{text:result.text||result.phonetic,phonetic:result.phonetic,
  ...lexical,type,canStandAlone,classificationShape:Assignment.shape(result),notes:'Concept-based suggestion; refine it for your language.'+(seed?' Generation seed: '+seed+'.':'')}};
}
// Random is a proposal strategy; persisted records always use a concrete type.
function randomType(language,{rng=Math.random,pool='active',exclude=[],result,conceptId}={}){
 return Sem.select(language,{type:'random',pool,exclude,record:result,rng,conceptId}).suggestedType;
}
function ingestGenerated(language,results,{destination='dictionary',uid,rng=Math.random,seed='',allowDrafts=false,type='root',pool='active',canStandAlone=false,wordClass='suggested',proposal,unresolvedClassification=false,_out}={}){if(!['bank','dictionary'].includes(destination)||typeof uid!=='function'||!Array.isArray(results)||results.some(r=>!r||typeof r.id!=='string'||!r.id||typeof r.text!=='string'||typeof r.phonetic!=='string'||!r.phonetic))throw Error('Invalid generated additions.');
 if(type==='random'||type==='generated'){
  if(!['active','grammar'].includes(pool))throw Error('Invalid concept pool.');
  const out=_out||setup(language);out.pairings??=[];
  for(const result of results){
   const existing=pairForSource(out.language,result.id),waiting=review(out.language).pending.find(item=>item.sourceId===result.id),draft=drafts(out.language).find(item=>item.sourceId===result.id);
   if(type==='generated'&&!generatedTypes.includes(result.formationType))throw Error('This form has no recorded generation type.');
   let tuple;
   if(type==='random'&&!existing.bank&&!existing.word&&!waiting&&!draft){try{tuple=Sem.select(out.language,{...Sem.additionOptions({type:'random',wordClass,pool}),record:result,rng});}catch(error){if(!/No uncovered concepts/.test(error.message))throw error;}}
   const chosen=existing.bank?.type||waiting?.proposed.type||draft?.type||(existing.word?'root':type==='generated'?result.formationType:tuple?.suggestedType||'root');
   ingestGenerated(out.language,[result],{destination,uid,rng,seed,allowDrafts,type:chosen,pool,canStandAlone:chosen==='particle',wordClass,proposal:tuple,unresolvedClassification:type==='random'&&!tuple&&!existing.bank&&!existing.word&&!waiting&&!draft,_out:out});
  }
  validateLanguage(out.language);return out;
 }
 if(!generatedTypes.includes(type)||!['active','grammar'].includes(pool)||typeof canStandAlone!=='boolean'||boundType(type)&&canStandAlone)
  throw Error('Invalid morpheme type or concept pool.');
 if(boundType(type))destination='bank';
 const explicitWordClass=typeof wordClass==='string'&&wordClass.startsWith('class:')?wordClass.slice(6):wordClass;
 if(!['suggested','random'].includes(wordClass)&&!Sem.validPos(explicitWordClass))throw Error('Choose a word class or a random assignment.');
 const out=_out||setup(language),exclude=[];
 out.pairings??=[];
for(const result of results){const key='generated:'+result.id,data=out.language.additionReview,waiting=data.pending.find(x=>x.key===key);if(waiting){
  if(destination==='dictionary'&&waiting.destination==='bank'&&waiting.proposed.type===type){
   waiting.destination='dictionary';
   out.pairings.push({type,form:waiting.proposed.text,ipa:waiting.proposed.phonetic,gloss:waiting.proposed.meaning,status:'Update Match review destination'});
  }else out.skipped++;
  continue;
 }const draft=drafts(out.language).find(item=>item.sourceId===result.id);
 if(draft){
  if(destination==='dictionary'&&draft.destination==='bank'&&(draft.type||'root')===type){
   draft.destination='dictionary';
   out.pairings.push({type,form:draft.text,ipa:draft.phonetic,status:'Update meaning draft destination'});
  }else out.skipped++;
  continue;
 }
 if(alreadyResolved(out.language,key,destination)){out.skipped++;continue;}const source=pairForSource(out.language,result.id);if(destination==='bank'&&source.bank||destination==='dictionary'&&source.bank&&source.word&&source.bank.dictionaryEntryId===source.word.id&&source.word.morphemeId===source.bank.id){out.skipped++;continue;}
 if(source.bank&&destination==='dictionary'&&(boundType(source.bank.type)||source.bank.type!==type)){out.skipped++;continue;}
 if(source.bank&&destination==='dictionary'){const p={...copy(source.bank),pos:source.bank.lexiconPos||'other'},item={key,sourceId:result.id,origin:'bank-transfer',sourceBankId:source.bank.id,destination,proposed:p};const match=candidates(out.language,item).some(c=>c.word);
 if(match)queue(out,item,uid);else create(out,item,uid);
 out.pairings.push({type,form:p.text,ipa:p.phonetic,gloss:p.meaning,status:match?'Match review':'Link existing morpheme'});
 continue;}
 if(source.word&&!source.bank&&type!=='root'){out.skipped++;continue;}
 if(source.word&&!source.bank){const p={...copy(source.word),text:source.word.word,phonetic:source.word.ipa,type:'root',canStandAlone:false};const bank=bankFrom(p,uid());bank.dictionaryEntryId=source.word.id;out.language.studio.bank.push(bank);const plan=Links.planBankSave(out.language,bank,{alsoSaveToDictionary:true,pos:source.word.pos,uid});adopt(out,plan);claim(plan.entry,result.id);out.bankAdded++;out.linked++;out.pairings.push({type,form:p.text,ipa:p.phonetic,gloss:p.meaning,status:'Link existing word'});continue;}
 const matches=candidates(out.language,{proposed:{text:result.text||result.phonetic,phonetic:result.phonetic}});const classification=Sem.additionOptions({type,wordClass,pool}),pos=classification.classMode==='fixed'?classification.pos:undefined;let item;try{item=prepareGenerated(out,result,destination,{rng,seed,type,pool,canStandAlone,exclude,wordClass,proposal,unresolvedClassification});
 if(boundType(type)||pool==='grammar')exclude.push(item.proposed.senses[0].conceptId);}catch(error){if(!/No uncovered concepts/.test(error.message))throw error;
 if(!matches.length){
  if(!allowDrafts)throw error;
  (data.drafts??=[]).push({id:uid(),sourceId:result.id,destination,text:result.text||result.phonetic,phonetic:result.phonetic,...(!unresolvedClassification?{type,canStandAlone}:{}),classificationShape:Assignment.shape(result),...(pos?{pos}:{}),notes:seed?'Generation seed: '+seed+'.':''});
  out.drafted++;out.pairings.push({type:unresolvedClassification?'Unresolved':type,pos,form:result.text||result.phonetic,ipa:result.phonetic,status:'Meaning draft'});
  continue;
 }
 const existing=matches[0].word||matches[0].bank;item={key,sourceId:result.id,origin:'generated',destination,proposed:{text:result.text||result.phonetic,phonetic:result.phonetic,type,canStandAlone,classificationShape:Assignment.shape(result),pos:pos||existing.pos||existing.lexiconPos||'other',meaning:existing.meaning,notes:existing.notes||'',senses:Sem.senses(existing),meaningSource:'match-needs-meaning'}};}if(matches.length)queue(out,item,uid);else create(out,item,uid);
 out.pairings.push({type,pos:item.proposed.pos,form:item.proposed.text,ipa:item.proposed.phonetic,gloss:item.proposed.meaning,contribution:item.proposed.semanticProposal?.contribution,status:matches.length?'Match review':destination==='bank'?'Morpheme bank':'Bank + Lexicon'});
 }
 if(!_out)validateLanguage(out.language);return out;}
function completeDraft(language,id,details,{uid}){
 const out=setup(language),data=out.language.additionReview;
 const draft=drafts(out.language).find(item=>item.id===id);
 if(!draft)throw Error('This draft was already handled.');
 const type=details.type||draft.type;
 if(!generatedTypes.includes(type))throw Error('Choose a morpheme type for this unassigned draft before saving.');
 const proposed={text:draft.text,phonetic:draft.phonetic,type,canStandAlone:boundType(type)?false:draft.canStandAlone??type==='particle',
  ...(draft.classificationShape?{classificationShape:copy(draft.classificationShape)}:{}),pos:details.pos,meaning:details.meaning,notes:details.notes, ...Sem.fields(details)};
 validateProposal(proposed,new Set(Sem.catalog(language).map(c=>c.id)));
 const item={key:'generated:'+draft.sourceId,sourceId:draft.sourceId,origin:'generated',destination:boundType(type)?'bank':draft.destination,proposed};
 if(candidates(out.language,item).length)queue(out,item,uid);else create(out,item,uid);
 data.drafts=data.drafts.filter(row=>row.id!==id);
 validateLanguage(out.language);
 return out;
}
function discardDraft(language,id){
 const out=setup(language),data=out.language.additionReview;
 if(!drafts(language).some(row=>row.id===id))throw Error('This draft was already handled.');
 data.drafts=data.drafts.filter(row=>row.id!==id);
 return out;
}
function paradigmKey(entry){
 const {definition,...trace}=entry.morphology||{};
 const {id,...structure}=definition||{};
 return JSON.stringify([entry.word,entry.ipa,entry.meaning,entry.features,structure,trace]);
}
function ingestParadigm(language,entries,{uid}){
 const out=setup(language);
 for(const entry of entries){
  const p={...copy(entry),text:entry.word,phonetic:entry.ipa,type:'root'};
  const signature=paradigmKey(entry);
  const key='paradigm:'+signature;
  if(out.language.words.some(w=>w.morphology&&paradigmKey(w)===signature)
   ||review(out.language).pending.some(item=>item.key===key)||alreadyResolved(out.language,key,'word')){
   out.skipped++;continue;
  }
  const item={key,origin:'manual',destination:'word',proposed:p};
  if(candidates(out.language,item).length)queue(out,item,uid);else create(out,item,uid);
 }
 validateLanguage(out.language);
 return out;
}
function ingestManual(language,entry,{destination,uid,pos,recordWhole=false}={}){if(typeof uid!=='function'||!['bank','dictionary','word'].includes(destination))throw Error('Invalid entry addition.');const out=setup(language),p={...copy(entry),text:entry.text??entry.word,phonetic:entry.phonetic??entry.ipa??'',type:entry.type||'root',pos:pos||entry.pos||entry.lexiconPos||'other',notes:entry.notes||'',...(recordWhole?{recordWhole:true}:{})};validateProposal(p,new Set(Sem.catalog(language).map(c=>c.id)));const item={key:'manual:'+(entry.id||uid()),origin:'manual',destination,proposed:p,...(entry.sourceResultId?{sourceId:entry.sourceResultId}:{})};if(review(out.language).pending.some(x=>x.key===item.key)||alreadyResolved(out.language,item.key,destination)){out.skipped++;return out;}if(candidates(out.language,item).length)queue(out,item,uid);else create(out,item,uid);validateLanguage(out.language);return out;}
function ingestBank(language,ids,{uid,rng=Math.random}={}){const out=setup(language),wanted=new Set(ids);for(const bank of [...out.language.studio.bank].filter(m=>wanted.has(m.id))){const linked=out.language.words.find(w=>w.id===bank.dictionaryEntryId&&w.morphemeId===bank.id);if(linked){out.skipped++;continue;}const key='bank-transfer:'+bank.id;if(out.language.additionReview.pending.some(x=>x.key===key)||alreadyResolved(out.language,key,'dictionary')){out.skipped++;continue;}const p={...copy(bank),pos:bank.lexiconPos||Sem.catalog(language).find(c=>c.id===bank.senses?.[0]?.conceptId)?.pos||(bank.type==='particle'?'particle':'other')},item={key,origin:'bank-transfer',sourceBankId:bank.id,destination:'dictionary',proposed:p};if(candidates(out.language,item).some(c=>c.word)){queue(out,item,uid);continue;}const legacy=Legacy.fromBank(out.language,[bank.id],{uid,rng});out.language.studio.bank=legacy.bank;out.language.words=legacy.words;out.lexiconAdded+=legacy.lexiconAdded;out.linked+=legacy.linked;out.skipped+=legacy.skipped;out.conflicts.push(...legacy.conflicts);}validateLanguage(out.language);return out;}
function semanticKey(s){return JSON.stringify([s.conceptId,s.gloss,s.definition,s.function,s.examples]);}
function append(record,incoming,makeId){const existing=Sem.senses(record),known=new Set(existing.map(semanticKey));let added=0;for(const s of incoming){if(known.has(semanticKey(s)))continue;existing.push({...copy(s),id:makeId(s)});known.add(semanticKey(s));added++;}Sem.validateSenses(existing);record.senses=existing;return added;}
function assertLinks(language,bank,word){if(bank?.dictionaryEntryId&&bank.dictionaryEntryId!==word?.id||word?.morphemeId&&word.morphemeId!==bank?.id)throw Error('This entry has a different or damaged link. Review the existing record first.');}
function resolve(language,id,action,{candidateKey,uid}={}){if(!['skip','sense','separate'].includes(action)||typeof uid!=='function')throw Error('Choose a valid match decision.');if(action==='skip')return moveSkipped(language,[id],'skip');const out=setup(language),item=out.language.additionReview.pending.find(x=>x.id===id);if(!item)throw Error('This match was already resolved. Refresh the list.');let bank,word;if(action==='separate')({bank,word}=create(out,item,uid));if(action==='sense'){const candidate=candidates(out.language,item).find(c=>c.key===candidateKey);if(!candidate)throw Error('The chosen entry changed or was removed. Choose an exact match again.');({bank,word}=candidate);assertLinks(out.language,bank,word);const incoming=Sem.senses(item.proposed),senseIds=new Map();
 const makeId=sense=>{
  const key=semanticKey(sense);
  if(!senseIds.has(key))senseIds.set(key,uid());
  return senseIds.get(key);
 };
 out.sensesAdded=Math.max(bank?append(bank,incoming,makeId):0,word?append(word,incoming,makeId):0);
 if(item.origin!=='bank-transfer'){if(!bank&&item.destination!=='word'){bank=bankFrom({...word,text:word.word,phonetic:word.ipa,type:item.proposed.type,pos:word.pos},uid());bank.dictionaryEntryId=word.id;bank.alsoSaveToDictionary=true;word.morphemeId=bank.id;out.language.studio.bank.push(bank);out.bankAdded++;out.linked++;}if(!word&&item.destination!=='bank'){const plan=Links.planBankSave(out.language,bank,{alsoSaveToDictionary:true,pos:bank.lexiconPos||item.proposed.pos,uid});adopt(out,plan);bank=out.language.studio.bank.find(m=>m.id===bank.id);word=out.language.words.find(w=>w.id===bank.dictionaryEntryId);out.lexiconAdded++;out.linked++;}claimPair(bank,word,item.sourceId);}
 if(word&&bank&&item.proposed.recordWhole===true){
  const data=word.composition??={analyses:[],forms:[],history:[],review:false};
  if(!data.analyses.some(a=>a.components.length===1&&a.components[0]===bank.id&&!a.altered)){
   data.analyses.push({components:[bank.id],altered:false,note:''});
  }
  data.review=false;
 }
 if(word&&item.proposed.composition){
  const incoming=item.proposed.composition;
  if(!word.composition)word.composition=copy(incoming);
  else{
   const data=word.composition;
   for(const analysis of incoming.analyses){
    if(!data.analyses.some(a=>JSON.stringify(a)===JSON.stringify(analysis)))data.analyses.push(copy(analysis));
   }
   for(const form of incoming.forms)if(!data.forms.some(f=>JSON.stringify({...f,id:''})===JSON.stringify({...form,id:''})))data.forms.push({...copy(form),id:uid()});
   data.history.push(...copy(incoming.history));
   data.review=data.review||incoming.review;
  }
 }}
 out.language.additionReview.pending=out.language.additionReview.pending.filter(x=>x.id!==id);out.language.additionReview.resolved.push({...copy(item),action,resolvedAt:new Date().toISOString(),...(bank?{bankId:bank.id}:{}),...(word?{wordId:word.id}:{})});validateLanguage(out.language);return out;}
function moveSkipped(language,ids,action){
 if(!['skip','reopen'].includes(action)||!Array.isArray(ids)||!ids.length)throw Error('Choose matches to update.');
 const wanted=new Set(ids),out=setup(language),data=out.language.additionReview;
 const pending=data.pending,resolved=data.resolved;
 if(action==='skip'){
  const selected=pending.filter(item=>wanted.has(item.id));
  if(selected.length!==wanted.size)throw Error('A selected match is no longer pending. Review the selection again.');
  const resolvedAt=new Date().toISOString();
  data.pending=pending.filter(item=>!wanted.has(item.id));
  data.resolved=resolved.concat(selected.map(item=>({...item,action:'skip',resolvedAt})));
 }else{
  const selected=resolved.filter(item=>item.action==='skip'&&wanted.has(item.id));
  if(selected.length!==wanted.size)throw Error('A selected skipped match is no longer available.');
  const keys=new Set(pending.map(item=>item.key));
  for(const {action,resolvedAt,bankId,wordId,...item} of selected){
   if(keys.has(item.key))throw Error('A selected form is already awaiting review.');
   pending.push(item);
   keys.add(item.key);
  }
  data.resolved=resolved.filter(item=>!wanted.has(item.id));
 }
 validateLanguage(out.language);
 return out;
}
function reopen(language,id){return moveSkipped(language,[id],'reopen');}
function editProposal(language,id,patch){const out=setup(language),item=out.language.additionReview.pending.find(x=>x.id===id);if(!item)throw Error('This match was already resolved.');if(item.origin==='bank-transfer')throw Error('Edit a bank source in the morpheme bank.');const senses=Sem.senses(item.proposed);senses[0]={...senses[0],gloss:patch.meaning,conceptId:patch.conceptId??senses[0].conceptId,definition:patch.definition,function:patch.function};item.proposed={...Sem.withSenses(item.proposed,senses),pos:patch.pos,notes:patch.notes};if(Object.hasOwn(patch,'semanticProposal')){if(patch.semanticProposal)item.proposed.semanticProposal=copy(patch.semanticProposal);else delete item.proposed.semanticProposal;}validateLanguage(out.language);return out;}
function remapImported(language,idMap){if(!language.additionReview)return;for(const item of language.additionReview.resolved||[])if(item.wordId)item.wordId=idMap.get(item.wordId)||item.wordId;}
const api={randomType,same,review,drafts,completeDraft,discardDraft,ingestParadigm,candidates,sources,validateLanguage,ingestGenerated,ingestManual,ingestBank,resolve,reopen,moveSkipped,editProposal,remapImported};if(typeof module!=='undefined')module.exports=api;else root.AdditionReview=api;
})(typeof window!=='undefined'?window:this);
