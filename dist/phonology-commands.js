/* Pure sound-system commands. The caller owns persistence and checkpoint ordering. */
(function(root){
'use strict';
const M=typeof module==='object'?require('./morphology.js'):root.Morphology;
const L=typeof module==='object'?require('./linguistics-core.js'):root.LinguisticsCore;
const copy=value=>JSON.parse(JSON.stringify(value));
const checkCode=code=>{if(!M.codes.includes(code))throw Error('Unknown inventory category.');};
function prepare(language,command){
 if(!command||typeof command!=='object')throw Error('Invalid sound-system command.');
 const cfg=copy(language.lab);let checkpoint='';
 if(command.kind==='frequencies'){
  const {code,pattern,position,changes}=command;
  if(!M.positions.includes(position))throw Error('Unknown syllable position.');
  if(code!==null){checkCode(code);if(!cfg.allowedForms.includes(pattern)||(code!=='T'&&!M.forms[pattern].includes(code.at(-1))))throw Error('Choose an available pattern using this role.');}
  const keys=code===null?['SF|'+position]:[code+'|'+pattern+'|'+position,...(code==='T'?[]:[code.at(-1)+' Formation|'+pattern+'|'+position])];
  if(!Array.isArray(changes)||changes.length>110)throw Error('Invalid frequency changes.');
  const seen=new Set();
  for(const change of changes){
   if(!keys.includes(change.key)||!Number.isInteger(change.weight)||change.weight<0||change.weight>10)throw Error('Use whole-number frequencies between 0 and 10 in this context.');
   const row=cfg.rules[change.key]?.find(row=>row.value===change.value),id=change.key+'\0'+change.value;
   if(!row||seen.has(id))throw Error('Unknown or duplicate frequency choice.');
   if(code===null&&!cfg.allowedForms.includes(change.value))throw Error('Unavailable patterns cannot be edited.');
   row.weight=change.weight;seen.add(id);
  }
 }else if(command.kind==='inventory'||command.kind==='inventoryText'){
  const {code}=command;checkCode(code);const previous=cfg.inventory[code];L.ensure(cfg);
  if(command.kind==='inventoryText'){
   if(typeof command.text!=='string'||command.text.length>100000)throw Error('Invalid inventory text.');
   cfg.inventory[code]=command.text.split('\n').map(line=>line.trim()).filter(Boolean).map(line=>{
    const parts=line.split('|').map(value=>value.trim());if(parts.length>3)throw Error('Use at most three columns.');
    const entry={sound:parts[0],text:parts.length>1?parts[1]:parts[0]},old=previous.find(item=>item.sound===entry.sound);
    if(code!=='T'){if(parts[2])L.setEntry(cfg,entry,L.split(parts[2]));else if(old?.phonemes){entry.phonemes=copy(old.phonemes);entry.segmentationReview=old.segmentationReview;}}
    return entry;
   });
  }else{
   if(!Array.isArray(command.entries)||command.entries.length>100)throw Error('Use at most 100 inventory entries.');
   const other=['C','K'].includes(code.at(-1))?cfg.inventory[code[0]+(code.at(-1)==='C'?'K':'C')]:[];
   cfg.inventory[code]=command.entries.map(item=>{
    if(typeof item.sound!=='string'||!item.sound||/\s/u.test(item.sound))throw Error('Enter one sound or sequence without spaces.');
    const old=previous.find(entry=>entry.sound===item.sound)||other.find(entry=>entry.sound===item.sound);
    if(old)return copy(old);
    const entry={sound:item.sound,text:item.sound};if(code!=='T'&&item.units?.length)L.setEntry(cfg,entry,item.units);
    if(code!=='T'&&code[0]!=='1'&&!item.units?.length)throw Error('Enter phoneme units for a new sequence.');
    return entry;
   });
  }
  L.ensure(cfg);M.validate(cfg);M.complete(cfg);
  if(previous.some(entry=>!cfg.inventory[code].some(next=>next.sound===entry.sound)))checkpoint='Before removing sound inventory entries';
 }else if(command.kind==='patterns'){
  if(!Array.isArray(command.patterns))throw Error('Invalid syllable patterns.');cfg.allowedForms=copy(command.patterns);
 }else if(command.kind==='units'){
  const p=L.ensure(cfg),previous=copy(p),symbols=L.split(command.symbols);
  if(new Set(symbols).size!==symbols.length)throw Error('Remove duplicate phoneme symbols.');
  if(!Array.isArray(command.classes)||command.classes.length>100)throw Error('Use at most 100 sound classes.');
  p.phonemes=symbols.map(symbol=>({id:previous.phonemes.find(unit=>unit.symbol===symbol)?.id||L.id(symbol),symbol}));
  p.classes=command.classes.map(row=>({name:row.name.trim(),members:L.split(row.members).map(symbol=>{const unit=p.phonemes.find(unit=>unit.symbol===symbol);if(!unit)throw Error('Unknown class member '+symbol);return unit.id;})}));
  M.validate(cfg);
  if(language.development)L.validateDevelopment(language.development,p,language.studio?.bank||[]);
  if(previous.phonemes.some(unit=>!p.phonemes.some(next=>next.id===unit.id))||previous.classes.some(group=>!p.classes.some(next=>next.name===group.name)))checkpoint='Before removing phoneme units or classes';
 }else if(command.kind==='contexts'){
  const p=L.ensure(cfg);if(!Array.isArray(command.rules)||command.rules.length>100)throw Error('Use at most 100 context rules.');
  p.rules=command.rules.map(row=>{const rule={id:row.id,name:row.name.trim(),type:row.type,target:row.target.trim(),replacement:row.replacement.trim(),left:row.left.trim(),right:row.right.trim(),enabled:row.enabled};L.compileRule(rule,p);return rule;});
 }else if(command.kind==='review'){
  if(!language.soundMigration?.archive)throw Error('No archived sound settings to review.');
  return {lab:cfg,review:{...copy(language.soundMigration),pending:false},checkpoint:''};
 }else throw Error('Unknown sound-system command.');
 M.validate(cfg);
 return {lab:cfg,checkpoint};
}
function read(config){const next=copy(config);L.ensure(next);return next;}
const api={prepare,read};if(typeof module==='object')module.exports=api;else root.PhonologyCommands=api;
})(typeof window!=='undefined'?window:globalThis);
