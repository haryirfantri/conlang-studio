/* Context is evaluated against the source IPA. Written output never becomes input. */
(function(root){
'use strict';
const L=typeof module!=='undefined'?require('./linguistics-core.js'):root.LinguisticsCore;

function compile(rules,p){
 if(!Array.isArray(rules)||rules.length>100)throw Error('Use at most 100 orthography rules.');
 const ids=new Set();
 return rules.map(rule=>{
  if(!rule||typeof rule.id!=='string'||!rule.id||ids.has(rule.id)||typeof rule.enabled!=='boolean'||
    ['name','target','left','right','spelling'].some(key=>typeof rule[key]!=='string'||rule[key].length>500)||!rule.name.trim())
   throw Error('Invalid orthography rule. Give each rule a name and a target.');
  ids.add(rule.id);
  const target=L.parsePattern(rule.target,p);
  if(!target.length||target.includes('#'))throw Error('An orthography target needs phonemes, a class, or a wildcard. Use # in the context.');
  return {...rule,target,left:L.parsePattern(rule.left,p),right:L.parsePattern(rule.right,p)};
 });
}

function phonologyFor(cfg){
 const p=L.ensure(L.copy(cfg));
 for(const tone of cfg.inventory.T||[])L.register(p,tone.sound);
 return p;
}

function mappings(cfg){
 const bySequence=new Map();
 for(const [code,entries] of Object.entries(cfg.inventory)){
  for(const entry of entries){
   const tokens=code==='T'?[entry.sound.normalize('NFC')]:L.entryTokens(cfg,entry),key=JSON.stringify(tokens);
   if(!bySequence.has(key))bySequence.set(key,{tokens,spellings:new Set()});
   bySequence.get(key).spellings.add(entry.text);
  }
 }
 return [...bySequence.values()].sort((a,b)=>b.tokens.length-a.tokens.length);
}

function preview(input,cfg,rules=[]){
 const p=phonologyFor(cfg),ordered=compile(rules,p).filter(r=>r.enabled),base=mappings(cfg);
 const lines=input.split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
 if(lines.length>100)throw Error('Preview up to 100 words at a time.');
 return lines.map(ipa=>{
  let tokens;
  try{tokens=L.tokenize(ipa,p);}catch(error){return {ipa,issue:error.message,steps:[]};}
  const matches=tokens.map((_,at)=>ordered.find(r=>L.matchAt(tokens,at,r.target,p)&&
   L.contextMatches(tokens,at,r.target.length,r.left,r.right,p)));
  const steps=[];
  for(let at=0;at<tokens.length;){
   const rule=matches[at];
   if(rule){
    const source=tokens.slice(at,at+rule.target.length);
    steps.push({source,spelling:rule.spelling,via:rule.name});
    at+=source.length;
    continue;
   }
   const entry=base.find(({tokens:units})=>units.every((unit,i)=>unit===tokens[at+i]&&(i===0||!matches[at+i])));
   if(!entry){
    steps.push({source:[tokens[at++]],issue:'No base spelling'});
    continue;
   }
   const {tokens:source,spellings}=entry;
   if(spellings.size===1)steps.push({source,spelling:[...spellings][0],via:'Base mapping'});
   else steps.push({source,issue:'Conflicting base spellings',choices:[...spellings]});
   at+=source.length;
  }
  const complete=steps.every(step=>!step.issue);
  return {ipa,steps,complete,spelling:complete?steps.map(step=>step.spelling).join(''):null};
 });
}
const api={compile,phonologyFor,preview};
if(typeof module!=='undefined')module.exports=api;else root.OrthographyCore=api;
})(typeof window!=='undefined'?window:this);
