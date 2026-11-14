'use strict';
// A read-only lookup of recorded values. It never invokes realization or changes morphology.
function featureCoverage(language,requirements){
 const paradigms=language.development?.paradigms||[],bank=new Set((language.studio?.bank||[]).map(m=>m.id)),groups=new Map();
 for(const [index,r] of requirements.entries()){const key=r.paradigmId?'p:'+r.paradigmId:'u:'+index;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({index,...r});}
 return [...groups.values()].map(requests=>{
  const id=requests[0].paradigmId,base={paradigmId:id||'',requests:requests.map(({index,key,value})=>({index,key,value})),rows:[]};
  if(requests.some(r=>!r.key||!r.value))return {...base,status:'incomplete',message:'Complete the key and value before checking recorded rows.'};
  if(!id)return {...base,status:'descriptive',message:'No paradigm linked. This requirement is recorded descriptively.'};
  const def=paradigms.find(p=>p.id===id);if(!def)return {...base,status:'unresolved',message:'The linked paradigm is missing in this language. Relink or clear it.'};
  const result={...base,paradigmName:def.name};
  if(requests.some(r=>!/^[A-Za-z][A-Za-z0-9_-]*$/.test(r.key)||['__proto__','constructor','prototype'].includes(r.key)))return {...result,status:'descriptive-key',message:'A key cannot be entered by the current Morphology feature-name editor. It remains an exact, descriptive Syntax key; no name is translated.'};
  const matching=(def.rows||[]).filter(row=>requests.every(r=>row.features&&Object.hasOwn(row.features,r.key)&&row.features[r.key]===r.value));
  const rows=matching.map(row=>({label:row.label,missingMorphemes:[...(row.prefixes||[]),...(row.suffixes||[])].filter(id=>!bank.has(id))}));
  if(!rows.length)return {...result,rows,status:'unmatched',message:'No saved row records all requested key/value pairs together.'};
  if(rows.some(r=>r.missingMorphemes.length))return {...result,rows,status:'unresolved-components',message:'Matching recorded rows contain missing morpheme links. Review Morphology.'};
  return {...result,rows,status:rows.length>1?'ambiguous':'recorded-match',message:rows.length>1?'Several rows record these values. No row has been selected.':'One saved row records these values. Realization has not been checked.'};
 });
}
module.exports={featureCoverage};
