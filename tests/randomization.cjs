const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('../dist/addition-review.js'),S=require('../dist/semantics.js');
let serial=0;const uid=()=>`random-${++serial}`;
const base=()=>({id:'random-language',words:[],vocabulary:S.starterSettings()});
const forms=Array.from({length:40},(_,i)=>({id:`source-${i}`,text:`ka${i}`,phonetic:`ka${i}`}));
let seed=123456;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
const language=base(),original=structuredClone(language);
const plan=A.ingestGenerated(language,forms,{type:'random',destination:'dictionary',uid,rng,allowDrafts:true});
assert.deepEqual(language,original,'random preview cannot mutate committed language');
assert.equal(plan.pairings.length,40);assert.equal(plan.bankAdded,40);assert.equal(plan.drafted,0);
assert.deepEqual(new Set(plan.pairings.map(r=>r.type)),new Set(['root','prefix','suffix','particle']));
for(const m of plan.language.studio.bank){
 assert.notEqual(m.type,'random');
 const concept=S.catalog(plan.language).find(c=>c.id===m.senses[0].conceptId);
 if(m.type==='prefix'||m.type==='suffix'){
  assert.equal(concept.source,'catalogGrammar');assert.equal(m.canStandAlone,false);assert(!m.dictionaryEntryId);
 }else if(m.type==='root')assert.equal(concept.source,'catalogLexical');
}
assert.equal(new Set(plan.language.studio.bank.map(m=>m.senses[0].conceptId)).size,40);
const snapshot=JSON.stringify(plan);
plan.pairings.filter(row=>row.status==='Morpheme bank');
assert.equal(JSON.stringify(plan),snapshot,'view filtering leaves exact saved proposal intact');
const retry=A.ingestGenerated(plan.language,forms,{type:'random',destination:'dictionary',uid,rng,allowDrafts:true});
assert.equal(retry.bankAdded,0);assert.equal(retry.lexiconAdded,0);assert.equal(retry.skipped,40);
const lexical=base();lexical.vocabulary.sources=['lexicalCore'];lexical.vocabulary.priorities['D03-002']=0; // Exclude the reviewed independent negative-particle realization for this root-only fixture.
assert(A.ingestGenerated(lexical,forms.slice(0,8),{type:'random',uid,rng,allowDrafts:true}).pairings.every(r=>r.type==='root'));
const empty=base();empty.vocabulary.sources=[];
const drafts=A.ingestGenerated(empty,forms.slice(0,8),{type:'random',uid,rng,allowDrafts:true});
assert.equal(drafts.drafted,8);assert(drafts.language.additionReview.drafts.every(r=>r.type!=='random'));
const bankOnly=A.ingestGenerated(base(),forms.slice(0,10),{type:'random',destination:'bank',uid,rng,allowDrafts:true});
assert.equal(bankOnly.lexiconAdded,0);
assert.throws(()=>A.ingestGenerated(language,forms,{type:'random',uid,rng(){throw Error('RNG failure')},allowDrafts:true}),/RNG failure/);
assert.deepEqual(language,original,'failed random proposal remains atomic');
// Shared incoming/draft meaning control previews without applying or persisting.
const elements=Object.fromEntries(['meaning','concept','definition','function'].map(id=>[id,{value:id==='meaning'?'Original gloss':''}]));
const controls=Object.fromEntries(['[data-random-meaning]','[data-random-preview]','[data-apply-random]'].map(id=>[id,{}]));
const holder={innerHTML:'',querySelector:id=>controls[id]};
const ctx=vm.createContext({document:{addEventListener(){}},lang:()=>language,Semantics:S,$:id=>elements[id]});
vm.runInContext(fs.readFileSync('dist/editor-forms.js','utf8'),ctx);
ctx.holder=holder;ctx.fields={meaning:'meaning',concept:'concept',definition:'definition',function:'function'};
vm.runInContext("mountMeaningRandomization(holder,fields,'prefix')",ctx);
controls['[data-random-meaning]'].onclick();
assert.equal(elements.meaning.value,'Original gloss');assert.equal(elements.concept.value,'');
controls['[data-apply-random]'].onclick();
assert(elements.concept.value.startsWith('G-'));assert(elements.function.value);assert.notEqual(elements.meaning.value,'Original gloss');
assert.deepEqual(language,original,'applying a suggestion changes only editor fields');
console.log('Passed: per-form random types, eligibility, destinations, preview stability, idempotency, drafts, atomic failures and explicit draft-only meaning application.');
