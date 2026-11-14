/* Prepare removal on a copy so cancellation and failed persistence leave data intact. */
(function(root){
'use strict';
const Composition=typeof module!=='undefined'?require('./composition.js'):root.Composition;
const lists={batches:['studio','batches'],pinned:['studio','kept'],bank:['studio','bank'],dictionary:['words'],exclusions:['morphemeExclusions']};
function items(language,kind){const path=lists[kind];if(!path)throw Error('Unknown removal list.');return path.reduce((value,key)=>value?.[key],language)||[];}
function plan(language,kind,ids,options={}){const wanted=new Set(ids),selected=items(language,kind).filter(x=>wanted.has(x.id)),removed=new Set(selected.map(x=>x.id)),next=JSON.parse(JSON.stringify(language));let rowsRemoved=0,definitionsRemoved=0;
const paradigmRows=[],exampleLinks=[];
if(kind==='exclusions')next.morphemeExclusions=items(next,kind).filter(x=>!removed.has(x.id));else if(kind==='dictionary')next.words=next.words.filter(x=>!removed.has(x.id));else if(next.studio)next.studio[lists[kind][1]]=items(next,kind).filter(x=>!removed.has(x.id));
const dependencies=kind==='bank'?Composition.removeDependencies(language,next,[...removed],options.decisions,options):null;
const removedWords=dependencies?.removedWords||(kind==='dictionary'?removed:new Set());
if(removedWords.size){
 next.words=next.words.filter(w=>!removedWords.has(w.id));
 for(const row of next.grammarExamples||[]){
  const lost=row.wordIds.filter(id=>removedWords.has(id));
  if(lost.length)exampleLinks.push({text:row.text,words:language.words.filter(w=>lost.includes(w.id)).map(w=>w.word)});
  row.wordIds=row.wordIds.filter(id=>!removedWords.has(id));
 }
 for(const m of next.studio?.bank||[])if(removedWords.has(m.dictionaryEntryId)){delete m.dictionaryEntryId;m.alsoSaveToDictionary=false;}
}
if(kind==='bank')for(const w of next.words)if(removed.has(w.morphemeId))delete w.morphemeId;
if(kind==='pinned')for(const batch of next.studio?.batches||[])for(const result of batch.results)if(removed.has(result.id)&&result.review==='kept')result.review='unreviewed';
if(kind==='bank'&&next.development){next.development.paradigms=next.development.paradigms.filter(def=>{const before=def.rows.length;def.rows=def.rows.filter(row=>{
 const matched=[...row.prefixes,...row.suffixes].filter(id=>removed.has(id));
 if(matched.length)paradigmRows.push({definition:def.name,row:row.label,ids:[...new Set(matched)]});
 return !matched.length;
});rowsRemoved+=before-def.rows.length;if(!def.rows.length){definitionsRemoved++;return false}return true});}
if(kind==='bank')Composition.validateLanguage(next);
return {language:next,ids:[...removed],count:selected.length,rowsRemoved,definitionsRemoved,paradigmRows,exampleLinks,dependencies,removedWords};}
const api={items,plan};if(typeof module!=='undefined')module.exports=api;else root.RemovalCore=api;
})(typeof window!=='undefined'?window:this);
