(function(root){
'use strict';
const defaults=['V','CV','VC','CVC'];
function signature(settings){
 const out={};for(const kind of ['types','classes']){
  const labels=[...new Set([...(kind==='types'?['root','prefix','suffix','particle','other']:['noun','verb','adjective','adverb','pronoun','particle','preposition','conjunction','interjection','other']),...Object.keys(settings[kind]||{})])].sort();
  out[kind]=labels.map(label=>{const p=Object.hasOwn(settings[kind]||{},label)?settings[kind][label]:{};
   return [label,p.base??(kind==='types'&&label==='other'?0:1),Array.from({length:10},(_,i)=>p.lengths?.[i+1]??1),[...new Set([...defaults,...Object.keys(p.structures||{})])].sort().map(s=>[s,p.structures?.[s]??1])];});
 }return JSON.stringify(out);
}
const api={signature};if(typeof module==='object'&&module.exports)module.exports=api;else root.AssignmentDraft=api;
})(globalThis);
