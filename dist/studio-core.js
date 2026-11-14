/* Persistent research data and literal morpheme-boundary transformations. */
(function(root){
'use strict';
const Formation=typeof module!=='undefined'?require('./formation-profiles.js'):root.FormationProfiles;
const copy=x=>JSON.parse(JSON.stringify(x));
const Sem=typeof module!=='undefined'?require('./semantics.js'):root.Semantics;
function empty(){return {version:1,bank:[],kept:[],batches:[],snapshots:[],boundaryRules:[]}}
function validateResult(r){if(r?.formationType!==undefined&&!Formation.types.includes(r.formationType))throw Error('Invalid generated formation type.');if(!r||typeof r.text!=='string'||typeof r.phonetic!=='string'||!Array.isArray(r.syllables)||r.syllables.length>10)throw Error('Invalid saved generation result.');for(const s of r.syllables){if(typeof s.phonetic!=='string'||typeof s.position!=='string'||typeof s.form!=='string'||!Array.isArray(s.parts)||s.parts.some(p=>typeof p.sound!=='string'||typeof p.text!=='string'||typeof p.code!=='string'))throw Error('Invalid saved syllable.');}}
function read(data,M){if(!data)return empty();if(data.version!==1)throw Error('Unsupported studio data version.');const out=empty();for(const key of Object.keys(out).filter(k=>k!=='version')){if(data[key]!==undefined&&!Array.isArray(data[key]))throw Error('Invalid '+key+' data.');out[key]=copy(data[key]||[]);}
 for(const m of out.bank){if(typeof m.id!=='string'||!['root','prefix','suffix','particle','other'].includes(m.type)||['text','phonetic','meaning','notes'].some(k=>typeof m[k]!=='string')||!m.text||!m.phonetic)throw Error('Invalid morpheme bank entry.');}
 for(const m of out.bank){for(const key of ['canStandAlone','alsoSaveToDictionary'])if(m[key]!==undefined&&typeof m[key]!=='boolean')throw Error('Invalid morpheme word status.');if(m.dictionaryEntryId!==undefined&&typeof m.dictionaryEntryId!=='string')throw Error('Invalid linked lexicon identifier.');}
 for(const m of out.bank)Sem.validateRecord(m);
 for(const r of out.kept)validateResult(r);
 for(const b of out.batches){if(typeof b.id!=='string'||typeof b.name!=='string'||!Array.isArray(b.results)||typeof b.seed!=='string')throw Error('Invalid saved batch.');b.results.forEach(validateResult);if(b.config){Formation.validateRuntime(b.config);M.validate(b.config);M.complete(b.config)}}
 for(const s of out.snapshots){if(typeof s.id!=='string'||typeof s.name!=='string')throw Error('Invalid snapshot.');M.validate(s.config);M.complete(s.config)}
 for(const r of out.boundaryRules)validateBoundary(r);
 return out;
}
function validateBoundary(r){if(!r||!['text','phonetic'].includes(r.channel)||typeof r.left!=='string'||typeof r.right!=='string'||!r.left||!r.right||typeof r.replacement!=='string'||typeof r.name!=='string'||typeof r.enabled!=='boolean')throw Error('Boundary rules need nonempty left and right sides, a channel, and a replacement.');}
function build(bank,ids,rules){if(!ids.length)throw Error('Choose at least one morpheme.');const parts=ids.map(id=>{const m=bank.find(x=>x.id===id);if(!m)throw Error('A selected morpheme is missing.');return m});rules.forEach(validateBoundary);const output={text:parts[0].text,phonetic:parts[0].phonetic,trace:[],parts:copy(parts)};
 for(let i=1;i<parts.length;i++)for(const channel of ['text','phonetic']){let left=output[channel],right=parts[i][channel];const match=rules.find(r=>r.enabled&&r.channel===channel&&left.endsWith(r.left)&&right.startsWith(r.right));if(match){const before=left+' | '+right;left=left.slice(0,-match.left.length)+match.replacement;right=right.slice(match.right.length);output.trace.push({boundary:i,channel,rule:match.name,before,after:left+right});}output[channel]=left+right;}
 return output;
}
function diff(a,b){const changes=[];for(const c of Object.keys(a.inventory)){const left=a.inventory[c].map(x=>x.sound+' → '+x.text).join(', '),right=b.inventory[c].map(x=>x.sound+' → '+x.text).join(', ');if(left!==right)changes.push({setting:'Inventory '+c,before:left||'empty',after:right||'empty'});}for(const key of new Set([...Object.keys(a.rules),...Object.keys(b.rules)])){const str=rows=>(rows||[]).map(x=>x.value+': '+x.weight).join(', ');if(str(a.rules[key])!==str(b.rules[key]))changes.push({setting:key.replaceAll('|',' · '),before:str(a.rules[key])||'empty',after:str(b.rules[key])||'empty'});}for(const k of ['method','hybrid','constraints','allowRepeats','allowedForms','phonology'])if(JSON.stringify(a[k]||null)!==JSON.stringify(b[k]||null))changes.push({setting:k,before:JSON.stringify(a[k]||null),after:JSON.stringify(b[k]||null)});return changes;}
const api={empty,read,build,validateBoundary,diff};if(typeof module!=='undefined')module.exports=api;else root.StudioData=api;
})(typeof window!=='undefined'?window:this);
