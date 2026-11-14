/* Morphological analyses reference stable, language-local bank IDs. */
(function(root){
'use strict';
const copy=value=>JSON.parse(JSON.stringify(value));
const normalize=value=>String(value??'').trim().normalize('NFC');
const sound=value=>normalize(value).replace(/\s+/gu,'');
const empty=()=>({analyses:[],forms:[],history:[],review:false});

function direct(analysis,form,morpheme){
 return !!morpheme&&analysis.components.length===1&&analysis.components[0]===morpheme.id
  &&!analysis.altered&&normalize(form.text)===normalize(morpheme.text)
  &&!!sound(form.ipa)&&sound(form.ipa)===sound(morpheme.phonetic);
}
function validateAnalysis(analysis,known){
 if(!analysis||!Array.isArray(analysis.components)||!analysis.components.length||analysis.components.length>30
  ||analysis.components.some(id=>typeof id!=='string'||!known.has(id))
  ||typeof analysis.altered!=='boolean'||typeof analysis.note!=='string'||analysis.note.length>2000){
  throw Error('Each analysis needs valid morphemes and an alteration note of at most 2,000 characters.');
 }
}
function validateRecord(word,bank){
 const data=word.composition;
 if(data===undefined)return;
 if(!data||!Array.isArray(data.analyses)||!Array.isArray(data.forms)||data.forms.length>50
  ||!Array.isArray(data.history)||typeof data.review!=='boolean')throw Error('Invalid morphological composition.');
 const known=new Set(bank.map(m=>m.id)),ids=new Set();
 const validateAnalyses=analyses=>{
  if(!Array.isArray(analyses)||analyses.length>20)throw Error('Use up to 20 analyses per form.');
  for(const analysis of analyses)validateAnalysis(analysis,known);
 };
 validateAnalyses(data.analyses);
 for(const form of data.forms){
  if(!form||typeof form.id!=='string'||!form.id||ids.has(form.id)
   ||typeof form.text!=='string'||!form.text.trim()||form.text.length>200
   ||typeof form.ipa!=='string'||form.ipa.length>200
   ||typeof form.label!=='string'||form.label.length>200||typeof form.review!=='boolean')throw Error('Invalid additional lexeme form.');
  ids.add(form.id);
  validateAnalyses(form.analyses);
 }
 for(const entry of data.history){
  if(!entry||typeof entry.text!=='string'||typeof entry.ipa!=='string'||typeof entry.reason!=='string'
   ||!Array.isArray(entry.components)||entry.components.some(m=>!m||['id','text','phonetic'].some(key=>typeof m[key]!=='string'))
   ||typeof entry.altered!=='boolean'||typeof entry.note!=='string')throw Error('Invalid composition history.');
 }
}
function validateLanguage(language){
 const bank=language.studio?.bank||[];
 for(const word of language.words)validateRecord(word,bank);
 for(const item of language.additionReview?.pending||[])validateRecord(item.proposed,bank);
}
function fromBuild(bank,ids,result){
 const parts=ids.map(id=>bank.find(m=>m.id===id));
 const changed=parts.some(m=>!m)||result.trace?.length>0||result.soundChanges?.length>0
  ||result.allomorphs?.some(a=>a.variant!=='Base form')
  ||normalize(parts.map(m=>m?.text).join(''))!==normalize(result.text)
  ||sound(parts.map(m=>m?.phonetic).join(''))!==sound(result.phonetic);
 return {...empty(),analyses:[{components:[...ids],altered:!!changed,note:changed?['Built with form changes.',...new Set([...(result.trace||[]),...(result.soundChanges||[])].map(t=>t.rule))].join(' ').slice(0,2000):''}]};
}
function retainHistory(data,form,analysis,bank,reason){
 data.history.push({
  text:form.text,ipa:form.ipa,reason,altered:analysis.altered,note:analysis.note,
  components:analysis.components.map(id=>{
   const m=bank.get(id);
   return {id,text:m?.text||id,phonetic:m?.phonetic||''};
  })
 });
}
function legacyAnalyses(word,bank){
 const morphology=word.morphology,rootId=morphology?.rootId,rows=morphology?.definition?.rows;
 if(!bank.has(rootId)||!Array.isArray(rows))return [];
 const matches=rows.filter(row=>row?.label===word.meaning&&Array.isArray(row.prefixes)&&Array.isArray(row.suffixes)
  &&JSON.stringify(row.features)===JSON.stringify(word.features));
 if(matches.length!==1)return [];
 const row=matches[0],components=[...row.prefixes,rootId,...row.suffixes];
 if(components.length>30||components.some(id=>!bank.has(id)))return [];
 return [{components,altered:true,note:'Saved paradigm form from an older workspace.'}];
}
function plan(language,ids){
 const removed=new Set(ids),bank=new Map((language.studio?.bank||[]).map(m=>[m.id,m])),words=[],linkedTo=new Map();
 for(const m of bank.values())if(m.dictionaryEntryId&&removed.has(m.id)){
  if(!linkedTo.has(m.dictionaryEntryId))linkedTo.set(m.dictionaryEntryId,[]);
  linkedTo.get(m.dictionaryEntryId).push(m.id);
 }
 for(const word of language.words){
  const data=word.composition||{...empty(),analyses:legacyAnalyses(word,bank)};
  const main={id:'',text:word.word,ipa:word.ipa||'',label:'Headword',analyses:data.analyses};
  const forms=[main,...data.forms];
  const linked=new Set([word.morphemeId,...(linkedTo.get(word.id)||[])]);
  const dependencies=[];
  for(const form of forms){
   const affected=form.analyses.filter(a=>a.components.some(id=>removed.has(id)));
   const independent=form.analyses.filter(a=>!affected.includes(a));
   const unclear=form===main&&form.analyses.length===0?[...linked].filter(id=>removed.has(id)):[];
   if(!affected.length&&!unclear.length)continue;
   const ids=[...new Set([...affected.flatMap(a=>a.components.filter(id=>removed.has(id))),...unclear])];
   const exact=affected.length===1&&direct(affected[0],form,bank.get(ids[0]));
   const kind=unclear.length?'unclear':independent.length?'alternative':exact?'direct'
    :affected.some(a=>a.components.length>1)?'compound':'altered';
   const automatic=form===main&&forms.length===1&&exact&&independent.length===0;
   dependencies.push({form,affected,independent,ids,kind,automatic});
  }
  if(dependencies.length)words.push({word,dependencies});
 }
 return words;
}
function removeDependencies(language,next,ids,decisions,{uid}={}){
 const impacts=plan(language,ids),bank=new Map((language.studio?.bank||[]).map(m=>[m.id,m]));
 const survivors=next.studio?.bank||[],known=new Set(survivors.map(m=>m.id));
 const removedWords=new Set(),reviewWords=new Set(),removedForms=[],created=[];
 for(const {word,dependencies} of impacts){
  const choiceFor=dep=>decisions?.get(word.id)?.get(dep.form.id)||{action:dep.independent.length?'alternative':'review'};
  const automatic=dependencies.some(dep=>dep.automatic);
  const remove=dependencies.some(dep=>choiceFor(dep).action==='remove-word');
  const confirmed=dependencies.find(dep=>choiceFor(dep).action==='confirm-direct');
  if(confirmed&&(confirmed.kind!=='unclear'||word.composition?.forms.length||confirmed.ids.length!==1
    ||!direct({components:confirmed.ids,altered:false},confirmed.form,bank.get(confirmed.ids[0])))){
   throw Error('Only a matching, unchanged sole-morpheme headword can be confirmed for automatic removal.');
  }
  if(automatic||remove||confirmed){removedWords.add(word.id);continue;}
  const target=next.words.find(w=>w.id===word.id),data=target.composition??=empty();
  const retiring=new Set();
  let promoteId='';
  for(const dep of dependencies){
   const {form,affected,independent,kind}=dep,choice=choiceFor(dep);
   const row=form.id?data.forms.find(f=>f.id===form.id):data;
   if(!['review','alternative','revise','whole','remove-form','independent','promote'].includes(choice.action))throw Error('Choose a valid removal option.');
   if(choice.action==='alternative'&&!independent.length)throw Error('There is no unaffected analysis to keep.');
   if(choice.action==='independent'&&kind!=='unclear')throw Error('Only an unspecified link can be classified as independent.');
   const archived=affected.length?affected:kind==='unclear'?[{components:dep.ids,altered:false,note:'Unspecified bank link.'}]:[];
   for(const analysis of archived)retainHistory(data,form,analysis,bank,'Morpheme removed');
   row.analyses=copy(independent);
   row.review=choice.action==='review';
   if(choice.action==='review')reviewWords.add(word.id);
   if(choice.action==='revise'){
    validateAnalysis(choice.analysis,known);
    row.analyses.push(copy(choice.analysis));
   }
   if(choice.action==='whole'){
    if(typeof uid!=='function')throw Error('The new morpheme needs an identifier.');
    if(!target.meaning?.trim())throw Error('Give the lexeme a gloss before creating a whole-form morpheme.');
    const phonetic=normalize(form.ipa||choice.ipa);
    if(!phonetic||phonetic.length>200)throw Error('Enter a pronunciation for the new morpheme.');
    const m={id:uid(),text:form.text,phonetic,meaning:target.meaning,notes:target.notes||'',type:'root',
     canStandAlone:true,alsoSaveToDictionary:!form.id,lexiconPos:target.pos||'other'};
    if(target.senses)m.senses=copy(target.senses);
    if(!form.id){
     for(const other of survivors)if(other.dictionaryEntryId===target.id){delete other.dictionaryEntryId;other.alsoSaveToDictionary=false;}
     target.ipa=phonetic;target.morphemeId=m.id;m.dictionaryEntryId=target.id;
    }else row.ipa=phonetic;
    survivors.push(m);known.add(m.id);created.push(m);
    row.analyses=[{components:[m.id],altered:false,note:''}];
   }
   if(choice.action==='promote'){
    if(form.id||!data.forms.some(f=>f.id===choice.promoteId))throw Error('Choose an independent form to promote.');
    promoteId=choice.promoteId;
   }
   if(choice.action==='remove-form'){
    if(!form.id)throw Error('The headword cannot be removed as an additional form.');
    retiring.add(form.id);removedForms.push({word:word.word,form:form.text});
   }
  }
  if(promoteId){
   const form=data.forms.find(f=>f.id===promoteId);
   if(retiring.has(promoteId)||!form?.analyses.length)throw Error('The form chosen for promotion must have a surviving analysis.');
   for(const m of survivors)if(m.dictionaryEntryId===target.id){delete m.dictionaryEntryId;m.alsoSaveToDictionary=false;}
   delete target.morphemeId;
   target.word=form.text;target.ipa=form.ipa;data.analyses=form.analyses;data.review=form.review;
   retiring.add(promoteId);removedForms.push({word:word.word,form:word.word});
  }
  data.forms=data.forms.filter(f=>!retiring.has(f.id));
 }
 // A queued entry can outlive its source morphemes. Retain the proposal and flag its old analysis.
 for(const item of [...(next.additionReview?.pending||[]),...(next.additionReview?.resolved||[])]){
  const word=item.proposed,data=word.composition;
  if(!data)continue;
  for(const [row,form] of [[data,{text:word.text,ipa:word.phonetic}],...data.forms.map(f=>[f,f])]){
   const affected=row.analyses.filter(a=>a.components.some(id=>removed.has(id)));
   for(const analysis of affected)retainHistory(data,form,analysis,bank,'Morpheme removed before match review');
   if(affected.length){row.analyses=row.analyses.filter(a=>!affected.includes(a));row.review=true;}
  }
 }
 return {impacts,removedWords,reviewWords,removedForms,created};
}
const api={empty,direct,fromBuild,validateRecord,validateLanguage,plan,removeDependencies};
if(typeof module!=='undefined')module.exports=api;else root.Composition=api;
})(typeof window!=='undefined'?window:this);
