const assert=require('node:assert/strict');
const D=require('../dist/assignment-draft'),U=require('../dist/removal-undo'),L=require('../dist/location-state');
const base={version:1,types:{},classes:{}},explicit={version:1,types:{prefix:{base:1,lengths:{1:1,2:1},structures:{CV:1}}},classes:{}};
assert.equal(D.signature(base),D.signature(explicit),'unchanged effective defaults must not be dirty');
explicit.types.prefix.lengths[1]=2;assert.notEqual(D.signature(base),D.signature(explicit));explicit.types.prefix.lengths[1]=1;assert.equal(D.signature(base),D.signature(explicit),'reverting a weight clears effective changes');
explicit.classes['Stative verb']={base:1,lengths:{},structures:{}};assert.notEqual(D.signature(base),D.signature(explicit),'new custom class is a real change');
const before={version:2,selected:'one',languages:[{id:'one',name:'Test',words:[{id:'entry',word:'e\u0301ŋ̊',senses:[{id:'sense',conceptId:'D05-031'}]}]},{id:'two',name:'Other',words:[]}]};const after=structuredClone(before);after.languages[0].words=[];
const undo=U.capture(before,after,'entry');assert(U.available(undo,after));const selected=structuredClone(after);selected.selected='two';assert.equal(U.restore(undo,selected).selected,'two');assert.deepEqual(U.restore(undo,selected).languages[0].words,before.languages[0].words);
selected.languages[1].name='Later work';assert(!U.available(undo,selected));assert.throws(()=>U.restore(undo,selected),/Other edits/);assert.equal(before.languages[0].words.length,1);
for(const [module,views] of Object.entries(L.views))for(const view of views){const route={module,view,language:'lang/ŋ?#',concept:module==='semantics'&&view==='details'?'D05-031':''};assert.deepEqual(L.parse(L.encode(route)),route);}
assert.equal(L.parse('#main'),null);assert.equal(L.parse('#studio?module=__proto__'),null);assert.equal(L.parse('#studio?module=lab&view=bogus').view,'generate');assert(!L.encode({module:'lexicon',view:'entries',word:'private text'}).includes('private'));
console.log('Effective assignment defaults/reverts, guarded Unicode/relationship undo and validated route roundtrips passed');
const vm=require('node:vm'),fs=require('node:fs');
(async()=>{
 let writes=0,fail=false;const timers=new Map();let timer=0;const context={state:structuredClone(before),document:{addEventListener(){}},window:{addEventListener(){}},$:()=>null,saveFeedback(){},toast(){},setTimeout(fn){timers.set(++timer,fn);return timer;},clearTimeout(id){timers.delete(id);}};
 context.commitWorkspace=async data=>{writes++;if(fail)throw Error('quota');context.grammarNotesCommitted(data);};
 context.state.languages.forEach(l=>l.grammar={overview:''});vm.createContext(context);vm.runInContext(fs.readFileSync(__dirname+'/../dist/grammar-autosave.js','utf8'),context);
 for(let i=0;i<100;i++)context.queueGrammarNote('one','overview','note '+i);
 assert.equal(writes,0);assert.equal(timers.size,1);assert.equal(context.state.languages[0].grammar.overview,'note 99');await context.flushGrammarNotes();assert.equal(writes,1);assert.equal(context.grammarNotesPending(),false);
 fail=true;context.queueGrammarNote('two','overview','second-language note');await context.flushGrammarNotes();assert(context.grammarNotesPending());assert.equal(context.state.languages[1].grammar.overview,'second-language note');fail=false;await context.flushGrammarNotes();assert.equal(context.grammarNotesPending(),false);
 console.log('Grammar debounce: 100 input events → one flush; owner isolation and failed-save retention passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
