/* Conlang Studio sound and morpheme generator. */
(function(root){
'use strict';
const Linguistics=typeof module!=='undefined'?require('./phonology-1.0.0.js'):root.ConlangPhonology1;
const VERSION='5.0.0';
const codes=['1C','2C','3C','1V','2V','3V','1K','2K','3K','T'];
const forms={O:['V'],AL:['V','K'],MI:['C','V'],RUN:['C','V','K']};
const positions=['mono','iS','mS','fS'];
const copy=x=>JSON.parse(JSON.stringify(x));
function defaults(language={}){
 const cfg={version:2,allowRepeats:false,inventory:Object.fromEntries(codes.map(c=>[c,[]])),rules:{},method:'three',hybrid:{form:'three',tone:'three',formation:'fixed',sound:'three'}};
 const sounds=(language.consonants||'p t k m n s l r').split(/\s+/).filter(Boolean),vowels=(language.vowels||'a e i o u').split(/\s+/).filter(Boolean);
 for(const c of ['1C','1K'])cfg.inventory[c]=sounds.map(sound=>({sound,text:sound}));cfg.inventory['1V']=vowels.map(sound=>({sound,text:sound}));
 cfg.rules.MF=Array.from({length:10},(_,i)=>({value:String(i+1),weight:i+1>=(language.min||2)&&i+1<=(language.max||3)?10:0}));
 const mapping={V:'O',VC:'AL',CV:'MI',CVC:'RUN'};const preferred=(language.patterns||'CV CVC').split(/\s+/).map(p=>mapping[p]).filter(Boolean);
 for(const pos of positions)cfg.rules['SF|'+pos]=Object.keys(forms).map(value=>({value,weight:preferred.includes(value)?10:0}));
 return complete(cfg);
}
function complete(cfg){
 cfg.allowRepeats??=false;
 cfg.allowedForms??=Object.keys(forms);
 // Version 1 used initial tables for monosyllables. Copy every table once.
 if(cfg.version===1){
  for(const [key,rows] of Object.entries(cfg.rules))if(key.endsWith('|iS')){
   const target=key.slice(0,-2)+'mono';
   if(!Object.hasOwn(cfg.rules,target))cfg.rules[target]=copy(rows);
  }
  // Previously the generator excluded onsetless forms after the first syllable.
  for(const pos of ['mS','fS'])for(const row of cfg.rules['SF|'+pos]||[])
   if(['O','AL'].includes(row.value))row.weight=0;
  cfg.version=2;
 }

 for(const c of codes)cfg.inventory[c]??=[];
 for(const pos of positions){
  cfg.rules['SF|'+pos]??=Object.keys(forms).map(value=>({value,weight:['MI','RUN'].includes(value)?10:0}));
  for(const [form,roles] of Object.entries(forms)){
   for(const role of roles){
    const fc=role+' Formation|'+form+'|'+pos;
    cfg.rules[fc]??=[1,2,3].map(n=>({value:n+role,weight:n===1?10:0}));
    for(let n=1;n<=3;n++){
     const code=n+role,key=code+'|'+form+'|'+pos,old=cfg.rules[key]||[];
     cfg.rules[key]=cfg.inventory[code].map(x=>({value:x.sound,weight:old.find(r=>r.value===x.sound)?.weight??10}));
    }
   }
   const key='T|'+form+'|'+pos,old=cfg.rules[key]||[];
   cfg.rules[key]=cfg.inventory.T.map(x=>({value:x.sound,weight:old.find(r=>r.value===x.sound)?.weight??0}));
  }
 }
 return cfg;
}
function validate(cfg){
 if(!cfg||![1,2].includes(cfg.version)||!cfg.rules||!cfg.inventory)throw Error('Invalid morpheme configuration.');
 if(cfg.allowedForms!==undefined&&(!Array.isArray(cfg.allowedForms)||!cfg.allowedForms.length||cfg.allowedForms.some(f=>!Object.hasOwn(forms,f))||new Set(cfg.allowedForms).size!==cfg.allowedForms.length))throw Error('Enable at least one valid syllable pattern in Sounds & Patterns.');
 if(cfg.allowRepeats!==undefined&&typeof cfg.allowRepeats!=='boolean')throw Error('Allow repeats must be a boolean.');
 if(cfg.excludedPhonetics!==undefined&&(!Array.isArray(cfg.excludedPhonetics)||cfg.excludedPhonetics.length>5000||cfg.excludedPhonetics.some(x=>typeof x!=='string'||!x.replace(/\s+/gu,'')||x.length>2000)))throw Error('Invalid generation exclusions.');
 if(!['three','fixed','dynamic','hybrid','random'].includes(cfg.method))throw Error('Invalid generation method.');
 for(const c of codes){if(!Array.isArray(cfg.inventory[c])||cfg.inventory[c].length>100)throw Error('Each inventory supports up to 100 entries.');const seen=new Set;for(const x of cfg.inventory[c]){if(typeof x.sound!=='string'||!x.sound.trim()||/\s/.test(x.sound)||typeof x.text!=='string'||seen.has(x.sound))throw Error('Sounds must be unique, nonempty, and contain no spaces within an inventory.');seen.add(x.sound)}}
 for(const rows of Object.values(cfg.rules)){if(!Array.isArray(rows)||rows.length>100)throw Error('Invalid frequency table.');for(const r of rows)if(typeof r.value!=='string'||!Number.isInteger(r.weight)||r.weight<0||r.weight>10)throw Error('Frequency controls must be whole numbers from 0 to 10.');}
 if(!cfg.rules.MF?.some(r=>r.weight>0))throw Error('Enable at least one morpheme length.');
 for(const r of cfg.rules.MF)if(!/^([1-9]|10)$/.test(r.value))throw Error('Morpheme length must be 1–10 syllables.');
 if(['hybrid','random'].includes(cfg.method))for(const stage of ['form','tone','formation','sound'])if(!['three','fixed','dynamic'].includes(cfg.hybrid?.[stage]))throw Error('Invalid hybrid stage method.');
 for(const rule of cfg.constraints||[]){
  if(!['any','syllable','boundary'].includes(rule.scope)||typeof rule.sequence!=='string'||!rule.sequence.trim()||rule.sequence.length>100)throw Error('Invalid sequence constraint.');
  if(rule.scope==='boundary'&&(rule.sequence.split('|').length!==2||rule.sequence.split('|').some(x=>!x)))throw Error('Boundary constraints use left|right, with both sides nonempty.');
 }
 if(cfg.constraints&&(!Array.isArray(cfg.constraints)||cfg.constraints.length>100))throw Error('Use at most 100 sequence constraints.');
 if(cfg.phonology){Linguistics.validate(cfg.phonology);for(const [code,entries] of Object.entries(cfg.inventory))for(const entry of entries)if(entry.phonemes){if(!Array.isArray(entry.phonemes)||!entry.phonemes.length||entry.phonemes.some(ref=>!cfg.phonology.phonemes.some(p=>p.id===ref)))throw Error('Invalid phoneme-unit references in '+code);}}
 return true;
}
function random(seed){let a=2166136261;for(const c of String(seed))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function constraintMatch(cfg,syllables){
 const segments=syllables.map(s=>s.parts.map(p=>p.sound).join(''));
 return (cfg.constraints||[]).find(rule=>{
  if(rule.scope==='any')return segments.join('').includes(rule.sequence);
  if(rule.scope==='syllable')return segments.some(s=>s.includes(rule.sequence));
  const [left,right]=rule.sequence.split('|');return segments.some((s,i)=>i<segments.length-1&&s.endsWith(left)&&segments[i+1].startsWith(right));
 });
}
function analyze(results){
 const lengths=Object.create(null),forms=Object.create(null),sounds=Object.create(null),methods=Object.create(null);let syllables=0,selections=0;
 const add=(table,k)=>table[k]=(table[k]||0)+1;
 for(const result of results){add(lengths,result.syllables.length);add(methods,result.method||'three');for(const s of result.syllables){syllables++;add(forms,s.form);for(const p of s.parts){selections++;add(sounds,p.sound)}}}
 return {total:results.length,syllables,selections,lengths,forms,sounds,methods};
}
function generate(cfg,{count=6,seed=String(Date.now())}={}){
 if(!Number.isInteger(count)||count<1||count>200)throw Error('Generate between 1 and 200 forms.');
 validate(cfg);complete(cfg);const rng=random(seed),methodRng=random(seed+'::methods'),pools=new Map,errors=[],diagnostics=new Map;let occurrence,selectedMethod;let attempted=0,rejected=0,duplicatesSkipped=0,excludedSkipped=0;const excluded=new Set((cfg.excludedPhonetics||[]).map(x=>x.replace(/\s+/gu,'').normalize('NFC')));
 const note=(kind,message,key='')=>{const id=kind+'|'+key+'|'+message;if(!diagnostics.has(id))diagnostics.set(id,{kind,message,key,count:0});diagnostics.get(id).count++};
 const pick=rows=>{const enabled=rows.filter(r=>r.weight>0);if(!enabled.length)throw Error('No enabled choices.');let accepted=[];for(let attempt=0;attempt<1000&&!accepted.length;attempt++)accepted=enabled.filter(r=>rng()*10<r.weight);if(!accepted.length)throw Error('Could not fill randomization pool.');return accepted[Math.floor(rng()*accepted.length)].value};
 const choose=(key,stage,index,allowed=null,optional=false)=>{
  const rows=(cfg.rules[key]||[]).filter(r=>!allowed||allowed.includes(r.value));
  if(!rows.some(r=>r.weight>0)){if(optional)return '';const error=Error('Enable choices for '+key.replaceAll('|',' · '));error.ruleKey=key;throw error;}
  const poolKey=key+'|'+(allowed?.join(',')||'');
  if(!pools.has(poolKey))pools.set(poolKey,Array.from({length:10},()=>pick(rows)));
  const pool=pools.get(poolKey),mode=selectedMethod==='hybrid'?(cfg.hybrid[stage]||'three'):selectedMethod;
  let idx;if(mode==='three')idx=Math.floor(rng()*10);else if(mode==='fixed')idx=index%10;else{idx=occurrence[key]||0;occurrence[key]=idx+1;idx%=10;}
  return pool[idx];
 };
 const results=[],seen=new Set;
 generation: for(let k=0;k<count;k++){
  selectedMethod=cfg.method==='random'?['three','fixed','dynamic','hybrid'][Math.floor(methodRng()*4)]:cfg.method;
  let accepted=false,ruleFailure=false,slotDuplicates=0,slotExclusions=0;
  for(let retry=0;retry<60;retry++){
  // Index-based methods must sample fresh pools for each candidate morpheme.
  pools.clear();occurrence={};attempted++;
  try{
   const n=Number(choose('MF','form',k)),syllables=[];
   for(let i=0;i<n;i++){
    const position=n===1?'mono':i===0?'iS':i===n-1?'fS':'mS';
    const allowed=cfg.allowedForms;
    const form=choose('SF|'+position,'form',i,allowed),parts=[];
    for(const role of forms[form]){
     const code=choose(role+' Formation|'+form+'|'+position,'formation',i),sound=choose(code+'|'+form+'|'+position,'sound',i),item=cfg.inventory[code]?.find(x=>x.sound===sound);
     if(!item)throw Error('Missing inventory entry: '+code+' '+sound);
     parts.push({role,code,sound,text:item.text,tokens:Linguistics.entryTokens(cfg,item)});
    }
    const tone=choose('T|'+form+'|'+position,'tone',i,null,true),toneText=cfg.inventory.T.find(t=>t.sound===tone)?.text||'';
    syllables.push({position,form,parts,tone,phonetic:parts.map(p=>p.sound).join('')+tone,text:parts.map(p=>p.text+(p.role==='V'?toneText:'')).join('')});
   }
   const tokenBan=Linguistics.banned(syllables.flatMap(s=>s.parts.flatMap(p=>p.tokens)),cfg.phonology);if(tokenBan){rejected++;note('phonology','Blocked context rule: '+tokenBan.name,tokenBan.id);continue;}
   const blocked=constraintMatch(cfg,syllables);
   if(blocked){rejected++;note('constraint','Blocked '+blocked.scope+' sequence: '+blocked.sequence);continue;}
   const phonetic=syllables.map(s=>s.phonetic).join(''),identity=phonetic.normalize('NFC');
   if(excluded.has(identity)){excludedSkipped++;slotExclusions++;note('exclusion','Excluded pronunciations skipped.');continue;}
   if(!cfg.allowRepeats&&seen.has(identity)){duplicatesSkipped++;slotDuplicates++;note('duplicate','Repeated pronunciations skipped.');continue;}
   seen.add(identity);results.push({phonetic,text:syllables.map(s=>s.text).join(''),syllables,method:selectedMethod});accepted=true;break;
  }catch(e){errors.push(e.message);note('rule',e.message,e.ruleKey||'');ruleFailure=true;break;}
  }
  if(!accepted&&!ruleFailure){
   if(slotExclusions){errors.push('Could not find an allowed form after 60 attempts. Returning '+results.length+' of '+count+'. Review the exclusion list, broaden the sound system, or request fewer forms.');break generation;}
   if(slotDuplicates){errors.push('Could not find another unique form after 60 attempts. Returning '+results.length+' of '+count+'. Try fewer forms, broader sound rules, relaxed constraints, or Allow repeats.');break generation;}
   errors.push('Could not find an allowed form after 60 attempts. Relax the sequence constraints.');
  }
 }
 return {engineVersion:VERSION,results,errors:[...new Set(errors)],diagnostics:[...diagnostics.values()],attempted,rejected,duplicatesSkipped,excludedSkipped,allowRepeats:cfg.allowRepeats,requested:count,seed,pools:Object.fromEntries(pools)};
}
const api={VERSION,codes,forms,positions,defaults,complete,validate,generate,copy,analyze,constraintMatch};if(typeof module!=='undefined')module.exports=api;else root.ConlangEngine5=api;
})(typeof window!=='undefined'?window:this);
