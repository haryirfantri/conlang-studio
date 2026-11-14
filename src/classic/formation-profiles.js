/* Optional type-specific length sampling around the unchanged morphology engine. */
(function(root){
'use strict';
const M=typeof module!=='undefined'?require('./morphology.js'):root.Morphology;
const VERSION='5.0.0-formation-1',types=['root','prefix','suffix','particle','other'];
const copy=x=>JSON.parse(JSON.stringify(x));
function settings(language){return language.formationProfiles||{version:1,mode:'shared',profiles:{}};}
function validate(value){
 if(!value||value.version!==1||!['shared','random',...types].includes(value.mode)||!value.profiles||typeof value.profiles!=='object'||Array.isArray(value.profiles))throw Error('Invalid formation profiles.');
 for(const [type,profile] of Object.entries(value.profiles)){
  if(!types.includes(type)||!profile||!Array.isArray(profile.weights)||profile.weights.length!==10||profile.weights.some(w=>!Number.isInteger(w)||w<0||w>100)||!profile.weights.some(w=>w>0))throw Error('Formation profiles need ten weights from 0–100 with at least one positive weight.');
 }
 return value;
}
function validateLanguage(language){if(language.formationProfiles!==undefined)validate(language.formationProfiles);return language;}
function validateRuntime(cfg){if(cfg.formationGeneration!==undefined)validate(cfg.formationGeneration);}
function config(language,base,mode=settings(language).mode){const value=copy(settings(language));value.mode=mode;validate(value);return {...copy(base),formationGeneration:value};}
function random(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function length(weights,rng){let n=rng()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<0)return i+1;}return weights.length;}
function generate(cfg,{count=6,seed=String(Date.now())}={}){
 validateRuntime(cfg);
 const spec=cfg.formationGeneration;
 if(!spec||spec.mode==='shared'){const plain=copy(cfg);delete plain.formationGeneration;return M.generate(plain,{count,seed});}
 if(!Number.isInteger(count)||count<1||count>200)throw Error('Generate between 1 and 200 forms.');
 M.validate(cfg);
 const typeRng=random(seed+'::types'),lengthRng=random(seed+'::lengths'),seen=new Set(),results=[],errors=[],diagnostics=[];
 const total={attempted:0,rejected:0,duplicatesSkipped:0,excludedSkipped:0};
 for(let i=0;i<count;i++){
  const type=spec.mode==='random'?types[Math.floor(typeRng()*4)]:spec.mode;
  const profile=spec.profiles[type],working=copy(cfg);delete working.formationGeneration;
  if(profile){const chosen=length(profile.weights,lengthRng);working.rules.MF=Array.from({length:10},(_,k)=>({value:String(k+1),weight:k+1===chosen?10:0}));}
  let accepted=false;
  for(let retry=0;retry<60;retry++){
   const out=M.generate(working,{count:1,seed:String(seed)+'::form:'+i+':'+retry});
   for(const key of Object.keys(total))total[key]+=out[key]||0;
   diagnostics.push(...out.diagnostics);errors.push(...out.errors);
   const result=out.results[0];if(!result)break;
   const identity=result.phonetic.normalize('NFC');
   if(!cfg.allowRepeats&&seen.has(identity)){total.duplicatesSkipped++;continue;}
   seen.add(identity);results.push({...result,formationType:type});accepted=true;break;
  }
  if(!accepted){errors.push('Could not generate another '+type+' form with its selected length and the current sound rules. Review the profile, constraints or repeat setting.');break;}
 }
 return {engineVersion:VERSION,seed,results,errors:[...new Set(errors)],diagnostics,...total,allowRepeats:cfg.allowRepeats,requested:count};
}
const api={VERSION,types,settings,validate,validateLanguage,validateRuntime,config,generate};
if(typeof module!=='undefined')module.exports=api;else{root.FormationProfiles=api;EngineRegistry[VERSION]=api;}
})(typeof window!=='undefined'?window:this);
