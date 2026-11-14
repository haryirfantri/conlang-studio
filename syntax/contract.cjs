/* Syntax V1 Stage-A contract. Pure validation only; NOT loaded by the application. */
'use strict';
const collections=['categories','relations','clausePatterns','phrasePatterns','constructions','predicateFrames','exampleAnalyses'];
const statuses=['draft','active','archived','needs-review'];
const limits=Object.freeze({recordsPerCollection:500,slotsPerPattern:100,participantsPerFrame:100,tokensPerAnalysis:200,constituentsPerAnalysis:100,constituentDepth:12,constraintsPerPattern:200,featuresPerOwner:50,text:6000,label:160,id:128,reference:256,jsonDepth:24,jsonNodes:100000,syntaxBytes:2097152,maxIssues:200});
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const idPattern=/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
function empty(){return {version:1,...Object.fromEntries(collections.map(k=>[k,[]]))};}
function sourceDigest(example){const text=JSON.stringify([example.text,example.gloss,example.translation,example.wordIds]);let hash=2166136261;for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);return 'fnv1a32:'+(hash>>>0).toString(16).padStart(8,'0');}
function inspect(language){
 const errors=[],warnings=[];const report=(level,code,path,message)=>{const list=level==='error'?errors:warnings;if(list.length<limits.maxIssues)list.push({code,path,message})};
 const fail=(code,path,message)=>report('error',code,path,message),warn=(code,path,message)=>report('warning',code,path,message);
 const result=()=>({valid:errors.length===0,errors,warnings});
 if(!object(language)){fail('language','language','Supply a language record.');return result()}
 if(language.syntax===undefined)return result();const s=language.syntax;
 if(!object(s)){fail('shape','syntax','Syntax must be an object, or absent for a legacy language.');return result()}
 // Traverse iteratively so hostile nesting never reaches recursive schema code.
 const seen=new WeakSet(),stack=[{value:s,path:'syntax',depth:0}];let nodes=0,unsafe=false;
 while(stack.length){const {value,path,depth}=stack.pop();if(++nodes>limits.jsonNodes||depth>limits.jsonDepth){fail('json-limit',path,'Reduce JSON nesting or record size.');unsafe=true;break}
  if(value===null||typeof value==='boolean')continue;
  if(typeof value==='string'){if(value.length>limits.text){fail('text-limit',path,'Use at most 6000 UTF-16 code units per text field.');unsafe=true}continue}
  if(typeof value==='number'){if(!Number.isFinite(value)){fail('json-value',path,'Use a finite JSON number.');unsafe=true}continue}
  if(typeof value!=='object'){fail('json-value',path,'Only plain JSON values may be saved.');unsafe=true;continue}
  if(seen.has(value)){fail('json-cycle',path,'Use a JSON tree without circular or shared object references.');unsafe=true;continue}seen.add(value);
  if(!Array.isArray(value)&&Object.getPrototypeOf(value)!==null&&Object.getPrototypeOf(Object.getPrototypeOf(value))!==null){fail('json-value',path,'Use a plain JSON object.');unsafe=true;continue}
  if(Object.keys(value).length>2000){fail('json-limit',path,'Reduce the number of object fields or array items.');unsafe=true;continue}
  for(const key of Object.keys(value)){if(['__proto__','constructor','prototype'].includes(key)){fail('unsafe-key',path+'/'+key,'Remove reserved object keys.');unsafe=true;continue}
   const d=Object.getOwnPropertyDescriptor(value,key);if(!d||!own(d,'value')){fail('json-value',path+'/'+key,'Executable getters and setters are not JSON.');unsafe=true;continue}
   stack.push({value:d.value,path:path+'/'+key,depth:depth+1});
  }
 }
 if(unsafe)return result();
 const bytes=new TextEncoder().encode(JSON.stringify(s)).length;if(bytes>limits.syntaxBytes){fail('byte-limit','syntax','Keep Syntax data at or below 2 MiB per language; export a backup before reducing it.');return result()}
 if(s.version!==1){fail('version','syntax/version','Unsupported Syntax version. Keep the original backup and open it with a compatible version.');return result()}
 const str=(value,path,max=limits.text,required=false)=>{if(typeof value!=='string'||value.length>max||(required&&!value.trim())){fail('text',path,'Provide '+(required?'nonempty ':'')+'text of at most '+max+' UTF-16 code units.');return false}return true};
 const newId=(value,path)=>{if(typeof value!=='string'||!idPattern.test(value)){fail('id',path,'Use a stable ASCII identifier of 1–128 characters: letters, numbers, dot, underscore, colon or hyphen.');return false}return true};
 const refId=(value,path)=>str(value,path,limits.reference,true);
 const list=(value,path,max,required=true)=>{if(value===undefined&&!required)return [];if(!Array.isArray(value)||value.length>max){fail('list-limit',path,'Provide a list of at most '+max+' items.');return []}if(value.every(x=>typeof x==='string')&&new Set(value).size!==value.length)fail('duplicate-reference',path,'List each reference once.');return value};
 const option=(value,choices,path,required=true)=>{if(value===undefined&&!required)return;if(!choices.includes(value))fail('choice',path,'Choose one of: '+choices.join(', ')+'.')};
 const bool=(value,path)=>{if(typeof value!=='boolean')fail('boolean',path,'Choose true or false explicitly.')};
 const index={};for(const type of collections){index[type]=new Map();for(const [i,r] of list(s[type],'syntax/'+type,limits.recordsPerCollection).entries()){const path='syntax/'+type+'/'+i;if(!object(r)){fail('record',path,'Provide a record object.');continue}if(newId(r.id,path+'/id')){if(index[type].has(r.id))fail('duplicate-id',path+'/id','Identifiers must be unique within '+type+'.');else index[type].set(r.id,r)}str(r.label,path+'/label',limits.label,true);option(r.status,statuses,path+'/status');for(const k of ['description','notes'])if(r[k]!==undefined)str(r[k],path+'/'+k)}}
 if(errors.length)return result();
 for(const [label,rows] of [['words',language.words],['grammarExamples',language.grammarExamples],['studio/bank',language.studio?.bank],['development/paradigms',language.development?.paradigms]]){if(rows!==undefined&&(!Array.isArray(rows)||rows.some(r=>!object(r)||typeof r.id!=='string'||!r.id))){fail('context-record','language/'+label,'Validate this language collection before resolving Syntax references.');return result()}}
 for(const word of language.words||[])if(word.senses!==undefined&&(!Array.isArray(word.senses)||word.senses.some(s=>!object(s)||typeof s.id!=='string'))){fail('context-record','language/words','Validate the owning word senses before resolving Syntax references.');return result()}
 for(const ex of language.grammarExamples||[])if(['text','gloss','translation'].some(k=>typeof ex[k]!=='string')||!Array.isArray(ex.wordIds)){fail('context-record','language/grammarExamples','Validate the shared example before adding annotations.');return result()}
 const words=new Map((language.words||[]).map(w=>[w.id,w])),examples=new Map((language.grammarExamples||[]).map(e=>[e.id,e]));
 const morphemes=new Map((language.studio?.bank||[]).map(m=>[m.id,m])),paradigms=new Map((language.development?.paradigms||[]).map(p=>[p.id,p]));
 const tokenIds=new Set(),constituentIds=new Set(),slotIds=new Set(),participantIds=new Set(),constraintIds=new Set();
 const childId=(value,path,ids)=>{if(newId(value,path)){if(ids.has(value))fail('duplicate-id',path,'Child identifiers must be unique within their type and language.');ids.add(value)}};
 function recordReferences(r,path,run){
  const markers=list(r.unresolvedReferences,path+'/unresolvedReferences',200,false),known=new Map(),used=new Set();
  for(const [i,m] of markers.entries()){
   const p=path+'/unresolvedReferences/'+i;if(!object(m)){fail('unresolved-marker',p,'Provide a path, targetType, targetId and reason.');continue}
   if(str(m.path,p+'/path',512,true)&&!/^\/(?:[A-Za-z0-9_~.-]+\/)*[A-Za-z0-9_~.-]+$/.test(m.path))fail('unresolved-marker',p+'/path','Use a record-relative JSON pointer such as /tokens/0/wordId.');
   option(m.targetType,['word','sense','example','category','relation','clausePattern','phrasePattern','construction','frame','token','constituent','slot','morpheme','paradigm'],p+'/targetType');refId(m.targetId,p+'/targetId');str(m.reason,p+'/reason',limits.text,true);
   if(known.has(m.path))fail('unresolved-marker',p,'Use one unresolved marker per reference path.');known.set(m.path,m);
  }
  const ref=(value,map,type,local,required=false)=>{
   if(value===undefined||value===null){if(required)fail('reference-required',path+local,'Choose a '+type+' or keep an explicitly unresolved reference.');return}
   if(!refId(value,path+local))return;
   if(map.has(value)){if(known.has(local))warn('resolved-marker',path+local,'This reference resolves again; remove its obsolete unresolved marker.');used.add(local);return}
   const m=known.get(local);if(m&&m.targetType===type&&m.targetId===value&&r.status!=='active'){used.add(local);warn('unresolved-reference',path+local,'Unresolved '+type+' '+value+': '+m.reason)}
   else fail('dangling-reference',path+local,'Reference '+value+' does not exist in this language. Relink it, or mark this draft/archived record explicitly unresolved.');
  };
  run(ref);
  for(const [pointer] of known)if(!used.has(pointer))fail('unresolved-marker',path+'/unresolvedReferences','Marker '+pointer+' does not describe an inspected reference. Correct the path or remove the marker.');
  if(r.status==='active'&&markers.length)fail('active-unresolved',path+'/status','Resolve references before marking this record active.');
 }
 function features(rows,path,ref,local){for(const [i,f] of list(rows,path,limits.featuresPerOwner,false).entries()){if(!object(f)){fail('feature',path+'/'+i,'Use a feature object with separate key and value.');continue}str(f.key,path+'/'+i+'/key',128,true);str(f.value,path+'/'+i+'/value',128,true);ref(f.paradigmId,paradigms,'paradigm',local+'/'+i+'/paradigmId');if(f.notes!==undefined)str(f.notes,path+'/'+i+'/notes')}}
 function references(r,path,ref){for(const [i,id] of list(r.exampleIds,path+'/exampleIds',500,false).entries())ref(id,examples,'example','/exampleIds/'+i);}
 for(const type of collections)for(const [i,r] of s[type].entries()){
  const path='syntax/'+type+'/'+i;
  recordReferences(r,path,ref=>{
   references(r,path,ref);
   if(['clausePatterns','phrasePatterns'].includes(type)){
    option(r.orderMode,['specified','flexible','discourse-conditioned','descriptive'],path+'/orderMode');if(r.context!==undefined)str(r.context,path+'/context');
    const slots=list(r.slots,path+'/slots',limits.slotsPerPattern),localSlots=new Map();
    for(const [n,slot] of slots.entries()){
     const p=path+'/slots/'+n;if(!object(slot)){fail('slot',p,'Provide a slot object.');continue}childId(slot.id,p+'/id',slotIds);str(slot.label,p+'/label',limits.label,true);bool(slot.optional,p+'/optional');localSlots.set(slot.id,n);
     ref(slot.categoryId,index.categories,'category','/slots/'+n+'/categoryId');ref(slot.relationId,index.relations,'relation','/slots/'+n+'/relationId');if(slot.semanticRole!==undefined)str(slot.semanticRole,p+'/semanticRole',limits.label);features(slot.featureRequirements,p+'/featureRequirements',ref,'/slots/'+n+'/featureRequirements');
    }
    if(type==='phrasePatterns'){option(r.arrangement,['continuous','discontinuous','unspecified'],path+'/arrangement');for(const [n,id] of list(r.headSlotIds,path+'/headSlotIds',100,false).entries())ref(id,localSlots,'slot','/headSlotIds/'+n);}
    const edges=new Map([...localSlots.keys()].map(id=>[id,[]]));
    for(const [n,c] of list(r.constraints,path+'/constraints',limits.constraintsPerPattern).entries()){
     const p=path+'/constraints/'+n;if(!object(c)){fail('constraint',p,'Use a typed before constraint; put other descriptions in notes.');continue}childId(c.id,p+'/id',constraintIds);option(c.kind,['before'],p+'/kind');
     ref(c.beforeSlotId,localSlots,'slot','/constraints/'+n+'/beforeSlotId',true);ref(c.afterSlotId,localSlots,'slot','/constraints/'+n+'/afterSlotId',true);
     if(localSlots.has(c.beforeSlotId)&&localSlots.has(c.afterSlotId)){edges.get(c.beforeSlotId).push(c.afterSlotId);if(r.orderMode==='specified'&&localSlots.get(c.beforeSlotId)>=localSlots.get(c.afterSlotId))fail('order-contradiction',p,'This before constraint contradicts the specified slot sequence. Reorder the slots or revise the constraint.');}
    }
    const indegree=new Map([...edges.keys()].map(id=>[id,0]));for(const tos of edges.values())for(const to of tos)indegree.set(to,indegree.get(to)+1);const queue=[...indegree.keys()].filter(k=>indegree.get(k)===0);let visited=0;for(let at=0;at<queue.length;at++){visited++;for(const to of edges.get(queue[at])){indegree.set(to,indegree.get(to)-1);if(indegree.get(to)===0)queue.push(to)}}if(visited!==edges.size)fail('order-cycle',path+'/constraints','Precedence constraints form a cycle. Revise the local pattern; this is not a judgment of the language.');
   }
   if(type==='constructions'){
    str(r.kind,path+'/kind',limits.label,true);if(r.conditions!==undefined)str(r.conditions,path+'/conditions');
    for(const [n,id] of list(r.clausePatternIds,path+'/clausePatternIds',100,false).entries())ref(id,index.clausePatterns,'clausePattern','/clausePatternIds/'+n);
    for(const [n,id] of list(r.phrasePatternIds,path+'/phrasePatternIds',100,false).entries())ref(id,index.phrasePatterns,'phrasePattern','/phrasePatternIds/'+n);
    features(r.featureRequirements,path+'/featureRequirements',ref,'/featureRequirements');
   }
   if(type==='predicateFrames'){
    ref(r.wordId,words,'word','/wordId',true);if(r.senseId!==undefined)ref(r.senseId,new Map((words.get(r.wordId)?.senses||[]).map(x=>[x.id,x])),'sense','/senseId');
    for(const [n,part] of list(r.participants,path+'/participants',limits.participantsPerFrame).entries()){
     const p=path+'/participants/'+n;if(!object(part)){fail('participant',p,'Provide a participant with an optionality flag and a semantic role.');continue}childId(part.id,p+'/id',participantIds);str(part.label,p+'/label',limits.label,true);str(part.semanticRole,p+'/semanticRole',limits.label,true);bool(part.optional,p+'/optional');ref(part.relationId,index.relations,'relation','/participants/'+n+'/relationId');features(part.featureRequirements,p+'/featureRequirements',ref,'/participants/'+n+'/featureRequirements');
    }
   }
   if(type==='exampleAnalyses'){
    for(const k of ['text','gloss','translation','wordIds'])if(own(r,k))fail('duplicate-source',path+'/'+k,'Keep sentence text, gloss, translation and linked words only in grammarExamples.');
    ref(r.grammarExampleId,examples,'example','/grammarExampleId',true);ref(r.clausePatternId,index.clausePatterns,'clausePattern','/clausePatternId');
    for(const [n,id] of list(r.constructionIds,path+'/constructionIds',100,false).entries())ref(id,index.constructions,'construction','/constructionIds/'+n);
    option(r.checkStatus,['not-checked','not-enough-information','manually-illustrated','needs-review'],path+'/checkStatus');
    if(r.sourceDigest!==undefined&&!(typeof r.sourceDigest==='string'&&/^fnv1a32:[0-9a-f]{8}$/.test(r.sourceDigest)))fail('source-digest',path+'/sourceDigest','Store the source example signature, not copied sentence text.');
    const example=examples.get(r.grammarExampleId),stale=example&&r.sourceDigest!==undefined&&r.sourceDigest!==sourceDigest(example);
    if(stale)warn('stale-source',path+'/sourceDigest','The shared example changed. Recheck token anchors and analysis; no source text has been rewritten.');
    const tokens=list(r.tokens,path+'/tokens',limits.tokensPerAnalysis),localTokens=new Map();
    for(const [n,t] of tokens.entries()){
     const p=path+'/tokens/'+n;if(!object(t)){fail('token',p,'Provide a token object.');continue}childId(t.id,p+'/id',tokenIds);localTokens.set(t.id,t);option(t.kind,['surface','unknown','omitted','nonlexical'],p+'/kind');
     ref(t.wordId,words,'word','/tokens/'+n+'/wordId');if(t.senseId!==undefined){if(t.wordId===undefined)fail('sense-owner',p+'/senseId','Choose an explicit owning word before linking a sense.');ref(t.senseId,new Map((words.get(t.wordId)?.senses||[]).map(x=>[x.id,x])),'sense','/tokens/'+n+'/senseId')}
     ref(t.morphemeId,morphemes,'morpheme','/tokens/'+n+'/morphemeId');if(t.notes!==undefined)str(t.notes,p+'/notes');
     if(t.span!==undefined){const span=t.span;if(!object(span)||!Number.isInteger(span.start)||!Number.isInteger(span.end)||span.start<0||span.end<=span.start)fail('token-span',p+'/span','Use a nonempty [start,end) span measured in Unicode code points.');else if(example&&!stale&&span.end>[...example.text].length)fail('token-span',p+'/span','The span exceeds the shared example text. Review its code-point offsets.');if(r.sourceDigest===undefined)fail('source-digest',path+'/sourceDigest','Record the source signature before storing token spans.');if(t.kind==='omitted')fail('token-span',p+'/span','An omitted token has no surface span.');}
    }
    const constituents=list(r.constituents,path+'/constituents',limits.constituentsPerAnalysis),localConstituents=new Map();
    for(const [n,c] of constituents.entries()){const p=path+'/constituents/'+n;if(!object(c)){fail('constituent',p,'Provide a constituent object.');continue}childId(c.id,p+'/id',constituentIds);localConstituents.set(c.id,c);str(c.label,p+'/label',limits.label,true);}
    for(const [n,c] of constituents.entries()){
     if(!object(c))continue;const p=path+'/constituents/'+n;
     ref(c.categoryId,index.categories,'category','/constituents/'+n+'/categoryId');ref(c.relationId,index.relations,'relation','/constituents/'+n+'/relationId');if(c.semanticRole!==undefined)str(c.semanticRole,p+'/semanticRole',limits.label);
     for(const [j,id] of list(c.tokenIds,p+'/tokenIds',200).entries())ref(id,localTokens,'token','/constituents/'+n+'/tokenIds/'+j);
     for(const [j,id] of list(c.childIds,p+'/childIds',100).entries())ref(id,localConstituents,'constituent','/constituents/'+n+'/childIds/'+j);
    }
    const reached=new Map(),visiting=new Set();function walk(id,depth){if(depth>limits.constituentDepth){fail('constituent-depth',path+'/constituents','Use at most 12 constituent levels.');return}if(visiting.has(id)){fail('constituent-cycle',path+'/constituents','Constituent references contain a cycle. Remove the cyclic link.');return}if((reached.get(id)||0)>=depth)return;reached.set(id,depth);visiting.add(id);for(const child of (Array.isArray(localConstituents.get(id)?.childIds)?localConstituents.get(id).childIds:[]))if(localConstituents.has(child))walk(child,depth+1);visiting.delete(id)}for(const id of localConstituents.keys())walk(id,1);
   }
  });
 }
 return result();
}
function validate(language){const r=inspect(language);if(!r.valid){const e=new Error(r.errors.map(e=>e.path+': '+e.message).join('\n'));e.name='SyntaxValidationError';e.issues=r.errors;throw e}return r;}
module.exports={version:1,collections:Object.freeze(collections),statuses:Object.freeze(statuses),limits,empty,sourceDigest,inspect,validate};
