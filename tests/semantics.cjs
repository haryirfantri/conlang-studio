(async()=>{
const assert=require('node:assert/strict'),S=require('../dist/semantics.js'),T=require('../dist/lexicon-transfer.js'),B=require('../dist/bulk-actions.js'),Links=require('../dist/morpheme-links.js'),W=require('../dist/workspace-core.js'),Studio=require('../dist/studio-core.js'),M=require('../dist/morphology.js'),fs=require('node:fs'),vm=require('node:vm');
const base=()=>({id:'language',name:'Test',words:[],studio:Studio.empty()});let serial=0;const uid=()=>`id-${++serial}`,water=S.catalog(base()).find(c=>c.id==='D07-034'),sea=S.catalog(base()).find(c=>c.id==='D07-038'),person=S.catalog(base()).find(c=>c.id==='D01-014');
assert.equal(S.catalog(base()).filter(c=>c.source==='catalogLexical'&&c.core).length,95);assert.equal(new Set(S.linkableCatalog(base()).map(c=>c.id)).size,S.linkableCatalog(base()).length);assert(S.linkableCatalog(base()).every(c=>c.definition||c.function));
let language=base();language.vocabulary={...S.settings(language),priorities:{[water.id]:1}};assert.equal(S.select(language,{rng:()=>0}).conceptId,water.id);language.vocabulary.priorities[water.id]=0;assert.notEqual(S.select(language,{rng:()=>.99}).conceptId,water.id);S.validateLanguage(language);
const sense=c=>({id:'sense-'+c.id,conceptId:c.id,gloss:c.gloss,definition:c.definition,function:c.function,examples:[]});let entry=S.withSenses({id:'word',word:'nala',ipa:'n a l a',pos:'fluid noun',notes:'Original'},[sense(water),{...sense(sea),examples:[{text:'Nala mi.',translation:'That is seawater.',gloss:'sea DEM'}]}]);language.words=[entry];let coverage=S.coverage(language);assert.equal(coverage.find(c=>c.id===water.id).lexicon.length,1);assert.equal(coverage.find(c=>c.id===sea.id).lexicon.length,1);assert(S.searchText(entry).includes('That is seawater.'));S.validateLanguage(language);
const legacy={id:'legacy',word:'pa',ipa:'p a',meaning:'person',pos:'noun',notes:''};language.words.push(legacy);const original=JSON.stringify(legacy);coverage=S.coverage(language);assert.equal(coverage.find(c=>c.id===person.id).possible.length,1);assert.equal(coverage.find(c=>c.id===person.id).lexicon.length,0);assert.equal(JSON.stringify(legacy),original);for(let i=0;i<20;i++)assert.notEqual(S.select(language,{rng:()=>i/20}).conceptId,person.id);
const custom={id:'custom-treaty',label:'ceremonial kinship',gloss:'oath kin',definition:'A being accepted as kin through an oath.',function:'',pos:'relational noun',tier:1,source:'custom'};language.vocabulary.custom=[custom];language.vocabulary.priorities[custom.id]=1;assert.equal(S.select(language,{rng:()=>0}).conceptId,custom.id);S.validateLanguage(language);assert.equal(S.select(language,{type:'suffix',rng:()=>0}).source,'catalogGrammar');assert(S.select(language,{type:'suffix',rng:()=>0}).function);
// A whole generated batch reserves concepts and shares rich senses across both linked lists.
language=base();const forms=Array.from({length:90},(_,i)=>({id:'result-'+i,text:'pa'+i,phonetic:'pa'+i}));const batch=T.fromGenerated(language,forms,{uid,rng:()=>0});assert.equal(batch.bankAdded,90);assert.equal(batch.lexiconAdded,90);assert.equal(new Set(batch.words.map(w=>w.senses[0].conceptId)).size,90);assert(batch.words.every(w=>w.senses[0].conceptId.startsWith('D')));for(const m of batch.bank){const w=batch.words.find(w=>w.morphemeId===m.id);assert.deepEqual(w.senses,m.senses);assert.equal(w.meaning,m.meaning);assert(S.linkableCatalog(base()).some(c=>c.id===w.senses[0].conceptId&&(!c.pos||c.pos===w.pos)));}language.words=batch.words;language.studio.bank=batch.bank;S.validateLanguage(language);assert.equal(T.fromGenerated(language,forms,{uid}).skipped,90);
// Both directions retain all senses/examples, with a custom language-specific class.
let m={...language.studio.bank[0],meaning:water.gloss,senses:[sense(water),sense(sea)]};let linked=Links.planBankSave(language,m,{uid,alsoSaveToDictionary:true,pos:'fluid noun'});language.words=linked.words;language.studio.bank=linked.bank;let w=language.words.find(w=>w.id===linked.entry.dictionaryEntryId);w=S.withSenses({...w,notes:'Revised'},[{...sense(water),definition:'Drinking water only.',examples:[{text:'Nala.',translation:'Water.',gloss:''}]},sense(sea)]);const synced=Links.syncFromWord(language,w).find(x=>x.id===m.id);assert.deepEqual(synced.senses,w.senses);assert.equal(synced.lexiconPos,'fluid noun');assert.equal(synced.type,m.type);const before=JSON.stringify(language);const conflict=structuredClone(language);conflict.words.find(w=>w.id===linked.entry.dictionaryEntryId).senses[0].definition='Conflicting definition';delete conflict.studio.bank.find(x=>x.id===m.id).dictionaryEntryId;delete conflict.words.find(x=>x.id===w.id).morphemeId;const conflictPlan=T.fromBank(conflict,[m.id],{uid});assert.equal(conflictPlan.conflicts.length,1);assert.equal(JSON.stringify(language),before);
// Bank-only bulk suggestions also reserve concepts, and failed plans never append partial results.
const bankLanguage=base();let added=B.add(forms.slice(0,12),bankLanguage.studio.bank,'bank',{uid,rng:()=>0,language:bankLanguage});assert.equal(added.added,12);assert.equal(new Set(bankLanguage.studio.bank.map(m=>m.senses[0].conceptId)).size,12);const beforeBank=JSON.stringify(bankLanguage);assert.throws(()=>B.add(forms,bankLanguage.studio.bank,'bank',{uid,language:bankLanguage,rng(){throw Error('RNG unavailable')}}),/RNG/);assert.equal(JSON.stringify(bankLanguage),beforeBank);
const full=base();full.words=S.linkableCatalog(base()).filter(c=>!S.designOnly(c)).map(c=>S.withSenses({id:uid(),word:'x',ipa:'x',pos:c.pos||'other',notes:''},[sense(c)]));assert.throws(()=>S.select(full,{type:'root'}),/No uncovered concepts/);full.vocabulary={...S.settings(full),allowCovered:true};assert(S.select(full,{type:'root'}));full.vocabulary.mode='random';assert(S.linkableCatalog(full).some(c=>c.id===S.select(full,{rng:()=>.999}).conceptId));
// Validation and exports: no lossy migration, invalid references rejected, examples round-trip.
assert.equal(S.senses(legacy)[0].definition,'');assert.equal(JSON.stringify(legacy),original);const packed=W.pack({version:2,languages:[language]});assert.deepEqual(W.unpack(JSON.stringify(packed)).languages[0],language);assert(S.csvRows({words:[entry]},'dictionary').some(r=>String(r).includes('That is seawater.')));const bad=base();bad.words=[S.withSenses({...entry},[{...sense(water),conceptId:'missing'}])];assert.throws(()=>S.validateLanguage(bad),/unknown/);assert.throws(()=>S.validateSenses([{...sense(water),examples:[{text:'X',translation:'',gloss:''}]}]),/Examples/);assert.throws(()=>S.validateLanguage({...base(),vocabulary:{...S.settings(base()),custom:[{...custom,id:water.id}]}}),/custom concept/);
// Exercise the real atomic form commit adapter on quota failure and success.
const ctx=vm.createContext({Composition:require('../dist/composition.js'),state:{languages:[base()]},storageBlocked:false,lang:()=>ctx.state.languages[0],clone:structuredClone,Semantics:S,StudioData:Studio,WorkspaceCore:W,key:'workspace',localStorage:{getItem:()=>null,setItem(){throw Error('Quota')}},updateVocabularyStatus(){},scheduleCheckpoint(){}});ctx.commitWorkspace=async next=>{W.write(ctx.localStorage,'workspace',next);ctx.state=next;};vm.runInContext(fs.readFileSync(__dirname+'/../dist/semantics-ui.js','utf8').split('\n').find(line=>line.startsWith('async function commitLexicalChange')),ctx);ctx.change={words:[entry]};await assert.rejects(()=>vm.runInContext('commitLexicalChange(change)',ctx),/Quota/);assert.equal(ctx.state.languages[0].words.length,0);ctx.localStorage={getItem:()=>null,setItem(){}}; // WorkspaceCore verifies readback, so retain exact serialized bytes.
let bytes;ctx.localStorage={getItem:()=>bytes,setItem(k,v){bytes=v}};await vm.runInContext('commitLexicalChange(change)',ctx);assert.equal(ctx.state.languages[0].words[0].senses.length,2);
console.log('Passed: concept priorities, full canonical coverage, custom concepts/POS, multiple senses/examples, unique bulk suggestions, reciprocal rich-field sync, conflict preservation, validation/export and atomic quota failure.');

// Canonical defaults and independent optional Core pools.
const starter={...base(),vocabulary:S.starterSettings()};
assert.equal(S.catalog(starter).filter(c=>c.active).length,106);
assert.equal(S.linkableCatalog(starter).length,1158);
assert.equal(S.catalog(starter).filter(S.designOnly).length,33);
assert.deepEqual(S.starterSettings().sources,['lexicalCore','grammarCore']);
starter.vocabulary.sources=['lexicalCore'];
assert.equal(S.catalog(starter).filter(c=>c.active).length,95);
assert.throws(()=>S.select(starter,{type:'suffix'}),/No uncovered concepts/);
starter.vocabulary.sources=['grammarCore'];
assert.equal(S.catalog(starter).filter(c=>c.active).length,11);
assert.equal(S.select(starter,{type:'suffix'}).source,'catalogGrammar');
starter.vocabulary.sources=[];
assert.equal(S.catalog(starter).filter(c=>c.active).length,0);
starter.vocabulary.catalogSelections=[water.id];
assert.equal(S.catalog(starter).filter(c=>c.active).length,1);
starter.vocabulary.custom.push({...custom,domain:'People & society',scope:'Used after a formal oath.'});
starter.vocabulary.relations=[{from:custom.id,to:person.id,kind:'broader'},{from:water.id,to:sea.id,kind:'related'}];
S.validateLanguage(starter);
assert.throws(()=>S.validateLanguage({...starter,vocabulary:{...starter.vocabulary,relations:[
 ...starter.vocabulary.relations,{from:person.id,to:custom.id,kind:'broader'}
]}}),/cycle/);
assert.throws(()=>S.validateLanguage({...starter,vocabulary:{...starter.vocabulary,relations:[
 ...starter.vocabulary.relations,{from:sea.id,to:water.id,kind:'related'}
]}}),/already exists/);
assert.deepEqual(W.unpack(JSON.stringify(W.pack({version:2,languages:[starter]}))).languages[0].vocabulary,starter.vocabulary);

// Directly linking a sense keeps its language-specific wording and updates reciprocal records only.
const unlinked={...sense(water),conceptId:'',gloss:'drinking water',definition:'Fresh water for drinking.',examples:[{text:'Pa.',translation:'Water.',gloss:''}]};
starter.words=[S.withSenses({id:'word-water',word:'pa',ipa:'pa',pos:'fluid noun',notes:'Keep this',morphemeId:'bank-water'},[unlinked,sense(sea)])];
starter.studio.bank=[S.withSenses({id:'bank-water',text:'pa',phonetic:'pa',type:'root',notes:'Bank note',dictionaryEntryId:'word-water'},[unlinked,sense(sea)])];
const linkedSenses=S.planSenseLink(starter,{kind:'lexicon',recordId:'word-water',senseId:unlinked.id,conceptId:water.id});
assert.deepEqual(linkedSenses.words[0].senses,[{...unlinked,conceptId:water.id},sense(sea)]);
assert.deepEqual(linkedSenses.bank[0].senses,linkedSenses.words[0].senses);
assert.equal(linkedSenses.bank[0].notes,'Bank note');
assert.equal(starter.words[0].senses[0].conceptId,'');
const updated={...starter,words:linkedSenses.words,studio:{...starter.studio,bank:linkedSenses.bank}};
const waterCoverage=S.coverage(updated).find(c=>c.id===water.id);
assert.equal(waterCoverage.lexicon.length,1);
assert.equal(waterCoverage.bank.length,1);
assert.throws(()=>S.planSenseLink(updated,{kind:'bank',recordId:'bank-water',senseId:unlinked.id,conceptId:sea.id}),/existing link/);
console.log('Passed: canonical starter, independent Core pools, optional lists, relationship validation and round-trip, and lossless sense linking.');

})().catch(error=>{console.error(error);process.exitCode=1});
