const assert=require('node:assert/strict'),S=require('../dist/semantics'),R=require('../dist/addition-review'),W=require('../dist/workspace-core'),M=require('../dist/morphology');
const base=()=>({id:'compatibility',name:'Test',words:[],vocabulary:S.starterSettings()});
const only=id=>{const l=base();l.vocabulary.sources=[];l.vocabulary.catalogSelections=[id];return l;};
const tuple=(type,pos,contribution='Language-specific realization.')=>({type,pos,contribution});
let uidN=0;const uid=()=>`compat-${++uidN}`;
const form={id:'unchanged',text:'pá',phonetic:'p á',classificationShape:{count:1,structures:['CV']}};
const before=JSON.stringify(form);
assert.equal(S.catalog(base()).filter(c=>c.core&&S.suggestionProfile(base(),c).reviewed).length,106);
assert.equal(S.catalog(base()).filter(c=>S.suggestionProfile(base(),c).reviewed).length,106);
for(const c of S.catalog(base()).filter(c=>c.core))for(const row of S.suggestionProfile(base(),c).combinations){assert.notEqual(row.type,'other');assert.notEqual(row.pos,'other');}
const night=only('D05-031');for(let i=0;i<10;i++){const s=S.select(night,{type:'random',pos:'random',rng:()=>i/10});assert.equal(s.suggestedType,'root');assert.equal(s.suggestedPos,'noun');assert.equal(s.gloss,'Night');}
assert.throws(()=>S.select(night,{type:'other'}),/reviewed compatible/);
assert.throws(()=>S.select(night,{type:'root',pos:'verb'}),/reviewed compatible/);
const person=only('G-PER-1');for(let i=0;i<100;i++){const s=S.select(person,{type:'random',pos:'random',rng:()=>i/100});assert(['prefix','suffix','particle','root'].includes(s.suggestedType));assert.equal(s.suggestedPos,['prefix','suffix'].includes(s.suggestedType)?'not applicable':s.suggestedType==='root'?'pronoun':'particle');assert.equal(s.gloss,'First person');assert(!/possess|subject|object/i.test(s.function));}
const bound=R.ingestGenerated(person,[form],{type:'prefix',destination:'dictionary',uid});assert.equal(bound.lexiconAdded,0);assert.equal(bound.language.studio.bank[0].lexiconPos,'not applicable');assert.equal(bound.language.studio.bank[0].meaning,'First person');
const mismatch=R.ingestGenerated(person,[form],{type:'particle',wordClass:'verb',uid,allowDrafts:true});assert.equal(mismatch.drafted,1);assert.equal(mismatch.bankAdded,0);
const unreviewed=only('D07-038');assert.equal(S.suggestionProfile(unreviewed,S.catalog(unreviewed).find(c=>c.id==='D07-038')).reviewed,false);
const draft=R.ingestGenerated(unreviewed,[form],{type:'random',wordClass:'random',uid,allowDrafts:true});assert.equal(draft.drafted,1);assert.equal(draft.lexiconAdded,0);assert.equal(draft.language.additionReview.drafts[0].type,undefined);
night.vocabulary.suggestionProfiles={'D05-031':[tuple('particle','verb')]};assert.equal(S.select(night,{type:'random',pos:'random'}).suggestedPos,'verb','Unusual tuples require an explicit language override');S.validateLanguage(night);
night.vocabulary.suggestionProfiles['D05-031']=[];assert.equal(S.eligibleConcepts(night,{type:'random'}).length,0);
night.vocabulary.suggestionProfiles['D05-031']=[tuple('other','other')];assert.equal(S.select(night,{type:'other'}).suggestedPos,'other');assert.throws(()=>S.select(night,{type:'random'}),/positive assignment weight/);
night.vocabulary.suggestionProfiles['D05-031']=[tuple('root','noun'),tuple('root','night word')];night.assignmentFrequencies={version:1,types:{},classes:{noun:{base:0,lengths:{},structures:{}},'night word':{base:1,lengths:{'1':4},structures:{CV:5}}}};
assert.equal(S.select(night,{type:'root',pos:'random',record:form}).suggestedPos,'night word');assert.equal(S.select(night,{type:'root',pos:'noun',record:form}).suggestedPos,'noun','Explicit choices bypass frequencies');
const old={id:'old',word:'na',ipa:'na',pos:'other',meaning:'Night',notes:'Original',senses:[{id:'stable',conceptId:'D05-031',gloss:'Night',definition:'Personal wording',function:'',examples:[]}]};night.words=[old];const packed=W.pack({version:2,languages:[night]});assert.deepEqual(W.unpack(JSON.stringify(packed)).languages[0],night);assert.equal(old.senses[0].id,'stable');assert.equal(old.pos,'other');
const invalid=base();invalid.vocabulary.suggestionProfiles={'missing':[tuple('root','noun')]};assert.throws(()=>S.validateLanguage(invalid),/Invalid concept/);invalid.vocabulary.suggestionProfiles={'D05-031':[tuple('root','not applicable')]};assert.throws(()=>S.validateLanguage(invalid),/word class/);
assert.equal(JSON.stringify(form),before);
const cfg=M.defaults(),generated=M.generate(cfg,{count:5,seed:'no-semantic-dependency'});S.select(base(),{type:'random',pos:'random',record:form});assert.deepEqual(M.generate(cfg,{count:5,seed:'no-semantic-dependency'}),generated);
console.log('Passed: 106 reviewed Core starters, coherent person/night tuples, bound N/A, explicit constraints, unresolved drafts, language overrides/disable/Other, weighted compatible classes, saved-record preservation, import validation and generator independence.');
