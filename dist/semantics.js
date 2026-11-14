/* Concepts and senses are independent of spelling, gloss language and phonological seeds. */
(function(root){
'use strict';
const workbook=typeof module!=='undefined'?require('./shared-concept-catalog.js'):root.WorkbookConcepts;
const Profiles=typeof module!=='undefined'?require('./concept-suggestion-profiles.js'):root.ConceptSuggestionProfiles;
const Assignment=typeof module!=='undefined'?require('./assignment-frequencies.js'):root.AssignmentFrequencies;
const workbookSources=['lexicalCore','grammarCore'];
const designOnly=c=>c.source==='catalogReference';
const grammarConcept=c=>c.source==='catalogGrammar';
const selectableBuiltIns=workbook.filter(c=>!designOnly(c));
const selectableIds=new Set(selectableBuiltIns.map(c=>c.id));
const workbookIds=new Set(selectableIds);
const copy=x=>JSON.parse(JSON.stringify(x));
const normal=x=>String(x??'').normalize('NFC').toLocaleLowerCase().trim();
const standardPos=['noun','verb','adjective','adverb','pronoun','particle','preposition','conjunction','interjection','other'];
const validPos=pos=>typeof pos==='string'&&!!pos.trim()&&pos.length<=80;
const sourceLabels={custom:'Custom',catalogLexical:'Catalog · lexical',catalogGrammar:'Catalog · grammar',catalogReference:'Catalog · design reference'};
const domains=[...new Set(['Reference & quantity','People & society','Animals','Plants','Body','Actions & states','Nature & time','Qualities','Places & objects','Grammar','General',...workbook.map(c=>c.domain)])];
function conceptDomain(concept){return concept.domain||'General';}
function settings(language){return language.vocabulary||{version:1,mode:'priority',allowCovered:false,priorities:{},custom:[]}}
function starterSettings(){return {...settings({}),sources:workbookSources.slice()};}
function catalogStarterSettings(){return starterSettings();}
function activeSources(language){return settings(language).sources||workbookSources.slice();}
function catalogActive(c,sources,selected){
 if(designOnly(c))return false;
 if(c.source==='custom')return true;
 return selected.has(c.id)||c.core&&sources.includes(grammarConcept(c)?'grammarCore':'lexicalCore');
}
function catalog(language){
 const cfg=settings(language),sources=activeSources(language),selected=new Set(cfg.catalogSelections||[]);
 return [...workbook,...cfg.custom.map(c=>({...c,source:'custom'}))].map(c=>({
  ...c,domain:conceptDomain(c),active:catalogActive(c,sources,selected),priority:cfg.priorities[c.id]??2
 }));
}
function linkableCatalog(language,retainId=''){
 const rows=catalog(language);
 return rows.filter(c=>!designOnly(c));
}
function validateRelations(relations,ids){
 if(!Array.isArray(relations)||relations.length>5000)throw Error('Invalid concept relationships.');
 const seen=new Set(),parents=new Map();
 for(const relation of relations){
  if(!relation)throw Error('Invalid concept relationship.');
  const {from,to,kind}=relation;
  if(!ids.has(from)||!ids.has(to)||from===to||!['broader','related'].includes(kind))throw Error('Choose two distinct concepts and a relationship.');
  const key=JSON.stringify([kind,...(kind==='related'?[from,to].sort():[from,to])]);
  if(seen.has(key))throw Error('That relationship already exists.');
  seen.add(key);
  if(kind==='broader'){
   if(!parents.has(from))parents.set(from,[]);
   parents.get(from).push(to);
  }
 }
 const visited=new Set(),visiting=new Set();
 function visit(id){
  if(visiting.has(id))throw Error('Broader concepts cannot form a cycle.');
  if(visited.has(id))return;
  visiting.add(id);
  for(const parent of parents.get(id)||[])visit(parent);
  visiting.delete(id);
  visited.add(id);
 }
 for(const id of parents.keys())visit(id);
}
function senses(record){return record.senses?copy(record.senses):[{id:'sense-1',conceptId:'',gloss:record.meaning||'',definition:'',function:'',examples:[]}]}
function validateSenses(items){if(!Array.isArray(items)||!items.length||items.length>50)throw Error('Use between 1 and 50 senses per entry.');const ids=new Set;for(const s of items){if(!s||typeof s.id!=='string'||!s.id||ids.has(s.id))throw Error('Sense identifiers must be unique within an entry.');ids.add(s.id);for(const [key,max] of Object.entries({conceptId:200,gloss:400,definition:6000,function:6000})){if(typeof s[key]!=='string'||s[key].length>max)throw Error('Invalid sense '+key+'.');}if(!s.gloss.trim())throw Error('Give each sense a short gloss or equivalent.');if(!Array.isArray(s.examples)||s.examples.length>50||s.examples.some(e=>!e||['text','translation','gloss'].some(k=>typeof e[k]!=='string'||e[k].length>6000)||!e.text.trim()||!e.translation.trim()))throw Error('Examples need both a language sentence and a translation.');}return items;}
function fields(record){return {...(record.senses?{senses:copy(record.senses)}:{}),...(record.semanticProposal?{semanticProposal:copy(record.semanticProposal)}:{})}}
function withSenses(record,items){validateSenses(items);return {...record,meaning:items[0].gloss,senses:copy(items)}}
function validateRecord(record,known){if(record.semanticProposal!==undefined)validateTrace(record.semanticProposal);if(record.senses){validateSenses(record.senses);if(record.meaning!==record.senses[0].gloss)throw Error('The primary gloss and entry meaning differ.');if(known&&record.senses.some(s=>s.conceptId&&!known.has(s.conceptId)))throw Error('An entry references an unknown vocabulary concept.');}}
function validateLanguage(language){const cfg=settings(language);if(cfg.version!==1||!['priority','random'].includes(cfg.mode)||typeof cfg.allowCovered!=='boolean'||!cfg.priorities||typeof cfg.priorities!=='object'||Array.isArray(cfg.priorities)||!Array.isArray(cfg.custom)||cfg.custom.length>1000)throw Error('Invalid vocabulary priorities.');const ids=new Set(selectableIds);for(const c of cfg.custom){if(!c||typeof c.id!=='string'||!c.id.startsWith('custom-')||ids.has(c.id)||typeof c.label!=='string'||!c.label.trim()||c.label.length>200||!validPos(c.pos)||![1,2,3].includes(c.tier)||['gloss','definition','function'].some(k=>typeof c[k]!=='string'||c[k].length>(k==='gloss'?400:6000))||!c.gloss.trim())throw Error('Invalid custom concept.');if((c.domain!==undefined&&!domains.includes(c.domain))||(c.scope!==undefined&&(typeof c.scope!=='string'||c.scope.length>6000)))throw Error('Invalid concept domain or scope notes.');ids.add(c.id);}
 validateProfiles(cfg,ids);
 if(cfg.sources!==undefined&&(!Array.isArray(cfg.sources)||new Set(cfg.sources).size!==cfg.sources.length||cfg.sources.some(source=>!workbookSources.includes(source))))throw Error('Invalid active concept lists.');
 if(cfg.catalogSelections!==undefined&&(!Array.isArray(cfg.catalogSelections)||new Set(cfg.catalogSelections).size!==cfg.catalogSelections.length||cfg.catalogSelections.some(id=>!workbookIds.has(id))))throw Error('Invalid selected catalog concepts.');
 if(cfg.relations!==undefined)validateRelations(cfg.relations,ids);
 for(const [id,priority] of Object.entries(cfg.priorities))if(!ids.has(id)||![0,1,2,3].includes(priority))throw Error('Invalid concept priority.');for(const record of [...(language.words||[]),...(language.studio?.bank||[])])validateRecord(record,ids);return language;}
function records(language){return [...(language.words||[]).map(record=>({record,kind:'lexicon'})),...(language.studio?.bank||[]).map(record=>({record,kind:'bank'}))]}
function coverage(language){
 const rows=catalog(language).map(concept=>({...concept,lexicon:[],bank:[],possible:[]}));
 const byId=new Map(rows.map(c=>[c.id,c])),byGloss=new Map();
 for(const c of rows){
  if(designOnly(c))continue;
  const gloss=normal(c.gloss);
  if(!byGloss.has(gloss))byGloss.set(gloss,[]);
  byGloss.get(gloss).push(c);
 }
 for(const {record,kind} of records(language)){
  const linked=new Set(),possible=new Set();
  for(const sense of record.senses||senses(record)){
   if(sense.conceptId&&byId.has(sense.conceptId))linked.add(byId.get(sense.conceptId));
   else if(!sense.conceptId&&sense.gloss)for(const c of byGloss.get(normal(sense.gloss))||[])possible.add(c);
  }
  for(const c of linked)c[kind].push(record);
  for(const c of possible)c.possible.push({id:record.id,kind,label:record.word||record.text});
 }
 return rows;
}
// Labels are literal, case-sensitive categories. Strategies live in classMode.
const classKey=value=>String(value??'').normalize('NFC').trim();
function combinationId(conceptId,row){
 let hash=2166136261;const key=JSON.stringify([conceptId,row.type,classKey(row.pos),row.contribution]);
 for(let i=0;i<key.length;i++)hash=Math.imul(hash^key.charCodeAt(i),16777619);
 return 'combination-'+(hash>>>0).toString(16);
}
function suggestionProfile(language,concept){
 const overrides=settings(language).suggestionProfiles,overridden=overrides&&Object.hasOwn(overrides,concept.id);
 const combinations=overridden?overrides[concept.id]:Profiles[concept.id]||(concept.source==='custom'&&concept.pos&&normal(concept.pos)!=='other'?[{type:'root',pos:concept.pos,contribution:'Custom concept starter.'}]:[]);
 return {reviewed:!!(overridden||Profiles[concept.id]||concept.source==='custom'&&combinations.length),overridden:!!overridden,
  combinations:combinations.map(row=>({...copy(row),id:row.id||combinationId(concept.id,row)}))};
}
function validateProfiles(cfg,ids){
 if(cfg.suggestionProfiles===undefined)return;
 const map=cfg.suggestionProfiles;
 if(!map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).length>2000)throw Error('Invalid concept suggestion combinations.');
 for(const [id,rows] of Object.entries(map)){
  if(!ids.has(id)||!Array.isArray(rows)||rows.length>50)throw Error('Invalid concept suggestion combinations.');
  const seen=new Set(),identifiers=new Set();
  for(const row of rows){
   if(!row||!['root','prefix','suffix','particle','other'].includes(row.type)||!validPos(row.pos)||typeof row.contribution!=='string'||row.contribution.length>6000
    ||row.id!==undefined&&(typeof row.id!=='string'||!row.id||row.id.length>200))throw Error('Each combination needs a morpheme type, word class (or not applicable), and contribution.');
   if(!['prefix','suffix','other'].includes(row.type)&&normal(row.pos)==='not applicable')throw Error('An independent word needs a word class.');
   const key=JSON.stringify([row.type,classKey(row.pos),row.contribution.trim()]),identifier=row.id||combinationId(id,row);
   if(seen.has(key))throw Error('Duplicate suggestion combination. Change its contribution to describe a distinct realization.');
   if(identifiers.has(identifier))throw Error('Suggestion combination identifiers must be unique within a concept.');
   seen.add(key);identifiers.add(identifier);
  }
 }
}
// Only this adapter decodes the pairing dialog's strategy/explicit-label wire values.
function additionOptions({type='root',wordClass='suggested',pool='active',...rest}={}){
 const literal=typeof wordClass==='string'&&wordClass.startsWith('class:');
 return {...rest,type,pool,classMode:literal?'fixed':['random','suggested'].includes(wordClass)?wordClass:'fixed',
  ...(literal?{pos:wordClass.slice(6)}:!['random','suggested'].includes(wordClass)?{pos:wordClass}:{})};
}
function request(options={}){
 const type=options.type||'root';
 // Compatibility for pre-43 callers; current editors always provide classMode.
 const classMode=options.classMode||(options.exactPos?'fixed':options.pos==='random'?'random':!options.pos||options.pos==='suggested'?'suggested':'fixed');
 if(!['root','prefix','suffix','particle','other','random'].includes(type)||!['fixed','random','suggested'].includes(classMode)
  ||classMode==='fixed'&&!validPos(options.pos)||!['active','grammar'].includes(options.pool||'active'))throw Error('Choose a concrete type/class or an explicit randomization strategy.');
 return {...options,type,classMode,pool:options.pool||'active'};
}
function compatibleCombinations(language,options={}){
 const {pos,type,pool,exclude=[],conceptId,classMode}=request(options),cfg=settings(language);
 const reserved=new Set([...exclude,...(language.additionReview?.pending||[]).flatMap(item=>(item.proposed?.senses||[]).map(s=>s.conceptId).filter(Boolean))]);
 return coverage(language).filter(c=>c.active&&c.priority!==0&&!reserved.has(c.id)&&(!conceptId||c.id===conceptId)
  &&(cfg.allowCovered||!c.lexicon.length&&!c.bank.length&&!c.possible.length)&&(pool!=='grammar'||grammarConcept(c)))
  .flatMap(concept=>{const profile=suggestionProfile(language,concept);return profile.combinations.filter(row=>(type==='random'||row.type===type)
   &&(classMode!=='fixed'||classKey(row.pos)===classKey(pos))
   &&(row.type!=='other'&&normal(row.pos)!=='other'||profile.overridden)).map(row=>({...row,concept}));});
}
function feasibleCombinations(language,options={}){
 const cfg=request(options),rows=compatibleCombinations(language,cfg);
 const types=[...new Set(rows.map(r=>r.type))],classes=[...new Set(rows.map(r=>r.pos))];
 const typeScores=new Map(Assignment.scores(language,'types',cfg.record,types).map(r=>[r.label,r.weight]));
 const classScores=new Map(Assignment.scores(language,'classes',cfg.record,classes).map(r=>[r.label,r.weight]));
 return rows.map(row=>({...row,typeWeight:cfg.type==='random'?typeScores.get(row.type):1,
  classWeight:cfg.classMode==='random'&&normal(row.pos)!=='not applicable'?classScores.get(row.pos):1})).filter(row=>row.typeWeight>0&&row.classWeight>0);
}
function eligibleConcepts(language,options={}){return [...new Map(feasibleCombinations(language,options).map(row=>[row.concept.id,row.concept])).values()];}
function eligibility(language,records,options={}){
 const rows=records.map(record=>feasibleCombinations(language,{...options,record}));
 return {conceptCount:new Set(rows.flatMap(items=>items.map(row=>row.concept.id))).size,formsWithProposal:rows.filter(items=>items.length).length,total:records.length};
}
function chooseWeighted(rows,weight,rng){
 const total=rows.reduce((sum,row)=>sum+weight(row),0);let draw=Math.min(1-Number.EPSILON,Math.max(0,rng()))*total;
 for(const row of rows){draw-=weight(row);if(draw<0)return row;}return rows.at(-1);
}
function priorityRows(language,rows){
 if(settings(language).mode!=='priority')return rows;
 const tier=Math.min(...rows.map(row=>row.concept.tier));rows=rows.filter(row=>row.concept.tier===tier);
 const priority=Math.min(...rows.map(row=>row.concept.priority));return rows.filter(row=>row.concept.priority===priority);
}
function select(language,options={}){
 const cfg=request(options),rng=cfg.rng||Math.random;let eligible=feasibleCombinations(language,cfg);
 if(!eligible.length){const compatible=compatibleCombinations(language,cfg);throw Error(compatible.length
  ?'No uncovered concepts have a compatible combination with a positive assignment weight for this form. Review Semantics or assignment frequencies.'
  :'No uncovered concepts have a reviewed compatible combination for this selection. Configure suggestion combinations in Semantics or leave the form as a meaning draft.');}
 // Each feasible category is counted once, irrespective of concept or alternative counts.
 if(cfg.type==='random'){
  const types=[...new Map(eligible.map(row=>[row.type,row])).values()];
  const type=chooseWeighted(types,row=>row.typeWeight,rng).type;eligible=eligible.filter(row=>row.type===type);
 }
 if(cfg.classMode==='random'){
  const classes=[...new Map(eligible.map(row=>[classKey(row.pos),row])).values()];
  const pos=chooseWeighted(classes,row=>row.classWeight,rng).pos;eligible=eligible.filter(row=>classKey(row.pos)===classKey(pos));
 }
 eligible=priorityRows(language,eligible);
 const concepts=[...new Map(eligible.map(row=>[row.concept.id,row.concept])).values()];
 const c=chooseWeighted(concepts,()=>1,rng),alternatives=eligible.filter(row=>row.concept.id===c.id);
 const chosen=chooseWeighted(alternatives,()=>1,rng);
 return {id:'sense-1',conceptId:c.id,gloss:c.gloss,definition:c.definition,function:c.function,examples:[],
  suggestedType:chosen.type,suggestedPos:chosen.pos,combinationId:chosen.id,contribution:chosen.contribution,source:c.source};
}
function proposalTrace(proposal){return {version:1,conceptId:proposal.conceptId,combinationId:proposal.combinationId,type:proposal.suggestedType,pos:proposal.suggestedPos,contribution:proposal.contribution};}
function validateTrace(trace){if(!trace||trace.version!==1||typeof trace.conceptId!=='string'||trace.conceptId.length>200||typeof trace.combinationId!=='string'||!trace.combinationId||trace.combinationId.length>200||!['root','prefix','suffix','particle','other'].includes(trace.type)||!validPos(trace.pos)||typeof trace.contribution!=='string'||trace.contribution.length>6000)throw Error('Invalid suggestion provenance.');return trace;}
function proposalFields(proposal){return {meaning:proposal.gloss,pos:proposal.suggestedPos,type:proposal.suggestedType,meaningSource:'concept-suggestion',semanticProposal:proposalTrace(proposal),senses:[{id:proposal.id,conceptId:proposal.conceptId,gloss:proposal.gloss,definition:proposal.definition,function:proposal.function,examples:[]}]};}
function assertProposal(proposal,{type,pos,conceptId}){if(proposal.suggestedType!==type||classKey(proposal.suggestedPos)!==classKey(pos)||proposal.conceptId!==conceptId)throw Error('The suggestion classification changed. Generate a compatible proposal again or edit the fields manually.');}
function suggestion(language,options){return proposalFields(select(language,options));}
function planSenseLink(language,{kind,recordId,senseId,conceptId}){
 if(!['lexicon','bank'].includes(kind)||!catalog(language).some(c=>c.id===conceptId&&!designOnly(c)))throw Error('Unknown sense or concept.');
 const words=copy(language.words||[]),bank=copy(language.studio?.bank||[]);
 const record=(kind==='lexicon'?words:bank).find(entry=>entry.id===recordId);
 if(!record)throw Error('This entry no longer exists.');
 const items=senses(record),sense=items.find(item=>item.id===senseId);
 if(!sense||sense.conceptId)throw Error('Choose a sense without a concept. To change an existing link, edit the sense.');
 const paired=kind==='lexicon'
  ?bank.find(m=>m.id===record.morphemeId&&m.dictionaryEntryId===record.id)
  :words.find(w=>w.id===record.dictionaryEntryId&&w.morphemeId===record.id);
 if(paired){
  const pairedItems=senses(paired);
  const equivalent=pairedItems.filter(item=>item.gloss===sense.gloss&&item.definition===sense.definition
   &&item.function===sense.function&&JSON.stringify(item.examples)===JSON.stringify(sense.examples)
   &&(!item.conceptId||item.conceptId===conceptId));
  const match=pairedItems.find(item=>item.id===senseId)||(equivalent.length===1?equivalent[0]:null);
  if(!match||match.gloss!==sense.gloss||match.conceptId&&match.conceptId!==conceptId){
   throw Error('The linked word and morpheme have different senses. Open the sense editor to reconcile them.');
  }
  match.conceptId=conceptId;
  Object.assign(paired,withSenses(paired,pairedItems));
 }
 sense.conceptId=conceptId;
 Object.assign(record,withSenses(record,items));
 return {words,bank};
}
function searchText(record){return [record.meaning,...senses(record).flatMap(s=>[s.gloss,s.definition,s.function,s.conceptId,...s.examples.flatMap(e=>[e.text,e.translation,e.gloss])])].join(' ')}
function csvRows(language,kind){const concepts=new Map(catalog(language).map(c=>[c.id,c.label]));return [['entry_id','written','phonetic','part_of_speech_or_type','sense','concept_id','concept','gloss','definition','grammatical_function','examples_json','notes'],...(kind==='bank'?language.studio?.bank||[]:language.words||[]).flatMap(r=>senses(r).map((s,i)=>[r.id,r.word||r.text,r.ipa||r.phonetic,r.pos||r.type,i+1,s.conceptId,concepts.get(s.conceptId)||'',s.gloss,s.definition,s.function,JSON.stringify(s.examples),r.notes||'']))]}
const api={standardPos,validPos,sourceLabels,domains,settings,starterSettings,catalogStarterSettings,activeSources,catalog,linkableCatalog,designOnly,grammarConcept,senses,fields,withSenses,validateSenses,validateRecord,validateLanguage,coverage,classKey,combinationId,suggestionProfile,validateProfiles,additionOptions,request,compatibleCombinations,feasibleCombinations,eligibleConcepts,eligibility,select,proposalTrace,proposalFields,validateTrace,assertProposal,suggestion,planSenseLink,searchText,csvRows};if(typeof module!=='undefined')module.exports=api;else root.Semantics=api;
})(typeof window!=='undefined'?window:this);
