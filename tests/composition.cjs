const assert=require('node:assert/strict');
const C=require('../dist/composition'),R=require('../dist/removal-core'),S=require('../dist/studio-core');
const W=require('../dist/workspace-core'),Links=require('../dist/morpheme-links');
const morph=(id,text,type='root')=>({id,text,phonetic:text,meaning:text,notes:'',type});
const analysis=(...components)=>({components,altered:false,note:''});
const form=(id,text,analyses)=>({id,text,ipa:text,label:'plural',analyses,review:false});
const word=(id,text,analyses,forms=[])=>({id,word:text,ipa:text,meaning:text,pos:'noun',notes:'',composition:{...C.empty(),analyses,forms}});
let count=0;const uid=()=>`new-${++count}`;
const language={id:'lang',words:[
 word('al-word','al',[analysis('al')]),
 word('altered','hallaf',[{...analysis('halaf'),altered:true,note:'doubled l'}]),
 word('compound','alto',[analysis('al','to')]),
 word('alternative','tolo',[analysis('al','to'),analysis('to')]),
 word('multi','al',[analysis('al')],[form('plural','alto',[analysis('al','to')]),form('other','to',[analysis('to')])]),
 word('other-multi','to',[analysis('to')],[form('depends','alto',[analysis('al','to')])]),
 {id:'legacy',word:'al',ipa:'al',meaning:'different',pos:'noun',morphemeId:'al'},
 {id:'historical',word:'al',ipa:'al',meaning:'other',etymology:{morphemeId:'al'}},
],studio:{...S.empty(),bank:[morph('al','al'),morph('halaf','halaf'),morph('to','to'),morph('suffix','nu','suffix')]},
development:{version:1,historyRules:[],paradigms:[{id:'p',name:'Number',rows:[{label:'Plural',prefixes:[],suffixes:['suffix']}]}]},
grammarExamples:[{text:'Al.',wordIds:['al-word','historical']}]
};
const before=structuredClone(language);
C.validateLanguage(language);
let result=R.plan(language,'bank',['al','halaf','suffix']);
assert.deepEqual(result.removedWords,new Set(['al-word']));
assert.deepEqual(result.exampleLinks,[{text:'Al.',words:['al']}]);
assert.deepEqual(result.paradigmRows,[{definition:'Number',row:'Plural',ids:['suffix']}]);
assert.equal(result.language.words.find(w=>w.id==='compound').composition.review,true);
assert.equal(result.language.words.find(w=>w.id==='compound').composition.history[0].components[0].text,'al');
assert.deepEqual(result.language.words.find(w=>w.id==='alternative').composition.analyses,[analysis('to')]);
assert.equal(result.language.words.find(w=>w.id==='legacy').morphemeId,undefined);
assert.equal(result.language.words.find(w=>w.id==='historical').composition,undefined);
assert.equal(result.language.words.find(w=>w.id==='other-multi').composition.review,false);
assert.equal(result.language.words.find(w=>w.id==='other-multi').composition.forms[0].review,true);
assert.deepEqual(language,before);
const choice=(...rows)=>new Map(rows.map(([id,entries])=>[id,new Map(entries)]));
const decisions=choice(
 ['legacy',[['',{action:'confirm-direct'}]]],
 ['compound',[['',{action:'whole'}]]],
 ['altered',[['',{action:'revise',analysis:{...analysis('to'),altered:true,note:'reanalysis'}}]]],
 ['multi',[['',{action:'promote',promoteId:'other'}],['plural',{action:'remove-form'}]]],
 ['other-multi',[['depends',{action:'remove-form'}]]]
);
result=R.plan(language,'bank',['al','halaf'],{decisions,uid});
assert.deepEqual(result.removedWords,new Set(['al-word','legacy']));
const compound=result.language.words.find(w=>w.id==='compound');
assert.equal(compound.word,'alto');
assert.deepEqual(compound.composition.analyses,[analysis(compound.morphemeId)]);
const whole=result.language.studio.bank.find(m=>m.id===compound.morphemeId);
assert.equal(whole.dictionaryEntryId,compound.id);
assert.equal(whole.meaning,compound.meaning);
assert.equal(result.language.words.find(w=>w.id==='multi').word,'to');
assert.equal(result.language.words.find(w=>w.id==='multi').composition.forms.length,0);
assert.equal(result.language.words.find(w=>w.id==='other-multi').composition.forms.length,0);
assert.throws(()=>R.plan(language,'bank',['al'],{decisions:choice(['compound',[['',{action:'revise',analysis:analysis('al')}]]]),uid}),/valid morphemes/);
const sameSurface=word('same','al',[{...analysis('al'),altered:true,note:'a recorded alteration'}]);
assert.equal(R.plan({...language,words:[sameSurface]},'bank',['al']).removedWords.size,0);
const fromBank=Links.planBankSave({words:[],studio:S.empty()},{...morph('m','mal'),canStandAlone:true},{alsoSaveToDictionary:true,recordWhole:true,uid});
assert.deepEqual(fromBank.words[0].composition.analyses,[analysis('m')]);
const historical=W.unpack(JSON.stringify(W.pack({languages:[result.language]}))).languages[0];
C.validateLanguage(historical);
assert.deepEqual(historical.words,result.language.words);
console.log('Passed: direct cascade, altered and compound choices, alternatives, additional forms, promotion, legacy links, historical preservation, example cleanup and JSON round trip.');
