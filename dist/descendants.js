/* Sound changes transform forms while retaining the parent language's lexical evidence. */
(function(root){
'use strict';
const L=typeof module!=='undefined'?require('./linguistics-core.js'):root.LinguisticsCore;
const Sem=typeof module!=='undefined'?require('./semantics.js'):root.Semantics;
const copy=x=>JSON.parse(JSON.stringify(x));

function preview(records,rules,phonology,overrides={}){
 if(!records.length||records.length>5000)throw Error('Choose between 1 and 5000 source forms.');
 return records.map((record,index)=>{
  const text=record.word||record.text,ipa=overrides[index]??record.ipa??record.phonetic??'';
  try{
   if(!ipa.trim())throw Error('Pronunciation missing.');
   const source=L.tokenize(ipa,phonology),out=L.apply(source,rules,phonology);
   if(!out.tokens.length)throw Error('Sound changes removed the whole pronunciation.');
   return {index,record,text,ipa,source,phonetic:out.tokens.join(''),soundChanges:out.trace};
  }catch(error){
   return {index,record,text,ipa,issue:error.message};
  }
 });
}
function create(parent,child,{rows,cfg,rules},{uid}){
 const inherited=Sem.settings(parent);
 child.lab=copy(cfg);
 child.culture=parent.culture;
 child.vocabulary={...Sem.catalogStarterSettings(),custom:copy(inherited.custom),...(inherited.relations?{relations:copy(inherited.relations)}:{})};
 child.ancestry={parentId:parent.id,parentName:parent.name,created:new Date().toISOString(),
  phonologyVersion:L.VERSION,rules:copy(rules),inventoryNeedsReview:true};
 child.words=rows.map(row=>{
  const r=row.record,meaning=r.meaning||'';
  return {
   id:uid(),word:row.issue?row.text:row.phonetic,ipa:row.issue?row.ipa:row.phonetic,meaning,
   pos:r.pos||r.lexiconPos||'other',notes:r.notes||'',...Sem.fields(r),
   ...(r.features?{features:copy(r.features)}:{}),
   etymology:{sourceText:row.text,sourceTokens:row.source||[],changes:row.soundChanges||[],...(r.id?{sourceEntryId:r.id}:{})},
   inheritanceReview:{senses:!!r.senses?.length,pronunciation:row.issue||''}
  };
 });
 Sem.validateLanguage(child);
 return child;
}
const api={preview,create};
if(typeof module!=='undefined')module.exports=api;else root.Descendants=api;
})(typeof window!=='undefined'?window:this);
