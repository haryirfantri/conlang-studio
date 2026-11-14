/* Free-word status and explicit, reciprocal morpheme/lexicon links. */
(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const Sem=typeof module!=='undefined'?require('./semantics.js'):root.Semantics;
const Composition=typeof module!=='undefined'?require('./composition.js'):root.Composition;
const partsOfSpeech=['noun','verb','adjective','adverb','pronoun','particle','preposition','conjunction','interjection','other'];
function checkboxChange(flags,field,checked){const next={...flags,[field]:!!checked};if(field==='canStandAlone'&&checked)next.alsoSaveToDictionary=true;return next;}
function planBankSave(language,morpheme,{alsoSaveToDictionary=false,pos='other',uid,recordWhole=false}={}){if(!morpheme.id||!morpheme.text||!morpheme.phonetic||!morpheme.meaning)throw Error('Add forms and a meaning or function.');if(typeof morpheme.canStandAlone!=='boolean'||typeof alsoSaveToDictionary!=='boolean'||!Sem.validPos(pos))throw Error('Invalid word status or part of speech.');Sem.validateRecord(morpheme);const bank=copy(language.studio?.bank||[]),words=copy(language.words),previous=bank.find(x=>x.id===morpheme.id),entry={...copy(morpheme),alsoSaveToDictionary};let linked=words.find(w=>w.id===previous?.dictionaryEntryId&&(!w.morphemeId||w.morphemeId===entry.id))||words.find(w=>w.morphemeId===entry.id);
entry.lexiconPos=pos;if(alsoSaveToDictionary){if(!linked){if(typeof uid!=='function')throw Error('A new lexicon entry needs an identifier.');linked={id:uid()};words.push(linked);}Object.assign(linked,{word:entry.text,ipa:entry.phonetic,meaning:entry.meaning,notes:entry.notes,pos,morphemeId:entry.id,...Sem.fields(entry),...(entry.classificationShape?{classificationShape:copy(entry.classificationShape)}:{})});entry.dictionaryEntryId=linked.id;
 if(recordWhole){
  const data=linked.composition??=Composition.empty();
  if(!data.analyses.some(a=>Composition.direct(a,{text:linked.word,ipa:linked.ipa},entry))){
   data.analyses.push({components:[entry.id],altered:false,note:''});
  }
  data.review=false;
 }}else{delete entry.dictionaryEntryId;if(linked?.morphemeId===entry.id)delete linked.morphemeId;}
const index=bank.findIndex(x=>x.id===entry.id);if(index<0)bank.push(entry);else bank[index]=entry;return {bank,words,entry};}
function syncFromWord(language,word){Sem.validateRecord(word);const bank=copy(language.studio?.bank||[]),m=bank.find(m=>m.id===word.morphemeId&&m.dictionaryEntryId===word.id);if(m&&(!word.word?.trim()||!word.ipa?.trim()||!word.meaning?.trim()))throw Error('A linked morpheme needs a written form, pronunciation, and meaning. Unlink it in Morphology if it should be independent.');if(m)Object.assign(m,{text:word.word,phonetic:word.ipa,meaning:word.meaning,notes:word.notes,lexiconPos:word.pos,...Sem.fields(word),...(word.classificationShape?{classificationShape:copy(word.classificationShape)}:{})});return bank;}
function remapImportedLinks(language,idMap){for(const m of language.studio?.bank||[]){if(m.dictionaryEntryId){const next=idMap.get(m.dictionaryEntryId);if(next)m.dictionaryEntryId=next;else{delete m.dictionaryEntryId;m.alsoSaveToDictionary=false;}}}for(const w of language.words)if(w.morphemeId&&!language.studio?.bank.some(m=>m.id===w.morphemeId&&m.dictionaryEntryId===w.id))delete w.morphemeId;return language;}
const api={partsOfSpeech,checkboxChange,planBankSave,syncFromWord,remapImportedLinks};if(typeof module!=='undefined')module.exports=api;else root.MorphemeLinks=api;
})(typeof window!=='undefined'?window:this);
