/* Classification weights for existing forms. Never called by sound generation. */
(function(root){
'use strict';
const types=['root','prefix','suffix','particle','other'];
const classes=['noun','verb','adjective','adverb','pronoun','particle','preposition','conjunction','interjection','other'];
const copy=x=>JSON.parse(JSON.stringify(x));
function settings(language){return language.assignmentFrequencies||{version:1,types:{},classes:{}};}
function base(kind,label){return kind==='types'&&label==='other'?0:1;}
function shape(record){
 if(record?.classificationShape){validateShape(record.classificationShape);return copy(record.classificationShape);}
 const syllables=record?.syllables;
 if(!Array.isArray(syllables)||!syllables.length)return {count:0,structures:[]};
 const structures=syllables.map(s=>{
  if(Array.isArray(s.parts)&&s.parts.length){const parts=s.parts.map(p=>{const m=/^([123])([CVK])$/.exec(p.code||'');return m?(m[2]==='V'?'V':'C').repeat(+m[1]):'';});if(parts.every(Boolean))return parts.join('');}
  return {O:'V',AL:'VC',MI:'CV',RUN:'CVC'}[s.form]||'';
 });
 return {count:syllables.length,structures:structures.every(Boolean)?structures:[]};
}
function validateShape(value){if(!value||!Number.isInteger(value.count)||value.count<0||value.count>10||!Array.isArray(value.structures)||value.structures.length>10||value.structures.some(x=>typeof x!=='string'||!/^([CV]){1,9}$/.test(x))||value.structures.length&&value.structures.length!==value.count)throw Error('Use 1–10 syllables and one C/V structure per syllable, or leave the shape unknown.');return value;}
function parseShape(count,text){const structures=String(text||'').trim().toUpperCase().split(/[\s,.·]+/u).filter(Boolean);return validateShape({count:Number(count)||structures.length,structures});}
function validate(value){
 if(!value||value.version!==1)throw Error('Invalid assignment frequencies.');
 for(const kind of ['types','classes']){
  const map=value[kind];if(!map||typeof map!=='object'||Array.isArray(map)||Object.keys(map).length>100)throw Error('Invalid assignment categories.');
  for(const [label,profile] of Object.entries(map)){
   if(!label.trim()||label.length>80||kind==='types'&&!types.includes(label)||!profile||!Number.isFinite(profile.base)||profile.base<0||profile.base>100)throw Error('Assignment base weights must be between 0 and 100.');
   for(const field of ['lengths','structures']){
    const rules=profile[field];if(!rules||typeof rules!=='object'||Array.isArray(rules)||Object.keys(rules).length>300)throw Error('Invalid assignment weight rules.');
    for(const [key,weight] of Object.entries(rules))if(!(field==='lengths'?/^(?:[1-9]|10)$/.test(key):/^[CV]{1,9}$/.test(key))||!Number.isFinite(weight)||weight<0||weight>100)throw Error('Assignment weights must be between 0 and 100 with valid syllable counts or C/V structures.');
   }
  }
 }
 return value;
}
function validateLanguage(language){if(language.assignmentFrequencies!==undefined)validate(language.assignmentFrequencies);for(const r of [...(language.words||[]),...(language.studio?.bank||[])])if(r.classificationShape!==undefined)validateShape(r.classificationShape);return language;}
function categories(language,kind){return kind==='types'?types:[...new Set([...classes,...Object.keys(settings(language).classes),...Object.values(language.vocabulary?.suggestionProfiles||{}).flatMap(rows=>rows.map(row=>row.pos)),...(language.words||[]).map(w=>w.pos),...(language.studio?.bank||[]).map(m=>m.lexiconPos)].filter(x=>typeof x==='string'&&x.trim()&&x.trim().toLocaleLowerCase()!=='not applicable'))];}
function scores(language,kind,record,candidates=categories(language,kind)){
 const cfg=validate(settings(language)),form=shape(record);validateShape(form);
 return candidates.map(label=>{const identity=label.normalize('NFC').trim(),entries=Object.entries(cfg[kind]);const profile=cfg[kind][identity]&&Object.hasOwn(cfg[kind],identity)?cfg[kind][identity]:entries.find(([key])=>key.normalize('NFC').trim()===identity)?.[1]||null;let weight=profile?.base??base(kind,label);if(form.count)weight*=profile?.lengths?.[String(form.count)]??1;for(const pattern of form.structures)weight*=profile?.structures?.[pattern]??1;return {label,weight};});
}
function choose(language,kind,record,{rng=Math.random,candidates}={}){
 const rows=scores(language,kind,record,candidates),total=rows.reduce((sum,row)=>sum+row.weight,0);
 if(!(total>0))throw Error('No '+(kind==='types'?'morpheme type':'word class')+' has a positive assignment weight for this form. Change its assignment frequencies or choose a category explicitly.');
 let draw=rng()*total;for(const row of rows){draw-=row.weight;if(draw<0)return row.label;}return rows.filter(row=>row.weight>0).at(-1).label;
}
const api={types,classes,settings,base,shape,validateShape,parseShape,validate,validateLanguage,categories,scores,choose};if(typeof module!=='undefined')module.exports=api;else root.AssignmentFrequencies=api;
})(typeof window!=='undefined'?window:this);
