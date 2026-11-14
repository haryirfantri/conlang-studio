/* One active inventory per language, compatible with saved generator configurations. */
(function(root){
'use strict';
const M=typeof module!=='undefined'?require('./morphology.js'):root.Morphology;
const legacyFields=['consonants','vowels','patterns','min','max'];
const labels={O:'V',AL:'VK',MI:'CV',RUN:'CVK'};
const copy=x=>JSON.parse(JSON.stringify(x));
const tokens=text=>String(text||'').trim().split(/\s+/).filter(Boolean);
const same=(a,b)=>JSON.stringify([...new Set(a)].sort())===JSON.stringify([...new Set(b)].sort());
function readMigration(data){if(!data||data.version!==1||typeof data.pending!=='boolean'||!Array.isArray(data.reasons)||data.reasons.some(x=>typeof x!=='string'))throw Error('Invalid saved sound-system review.');if(data.archive!==null){if(!data.archive||typeof data.archive!=='object')throw Error('Invalid archived sound settings.');for(const key of ['consonants','vowels','patterns'])if(data.archive[key]!==undefined&&typeof data.archive[key]!=='string')throw Error('Invalid archived sound settings.');for(const key of ['min','max'])if(data.archive[key]!==undefined&&!Number.isFinite(data.archive[key]))throw Error('Invalid archived morpheme length.');}return {version:1,archive:data.archive===null?null:copy(data.archive),pending:data.pending,reasons:copy(data.reasons)};}
function upgrade(language){
 if(language.soundMigration?.version===1){language.soundMigration=readMigration(language.soundMigration);if(!language.lab)throw Error('Missing shared sound system.');M.complete(language.lab);return language;}
 const archive=Object.fromEntries(legacyFields.filter(f=>language[f]!==undefined).map(f=>[f,language[f]]));
 const hasLegacy=Object.keys(archive).length>0,hadLab=!!language.lab;
 const cfg=language.lab||M.defaults(language),hadMask=Array.isArray(cfg.allowedForms);M.complete(cfg);
 if(!hadLab||!hadMask){const used=Object.keys(M.forms).filter(form=>M.positions.some(pos=>(cfg.rules['SF|'+pos]||[]).some(r=>r.value===form&&r.weight>0)));cfg.allowedForms=used.length?used:Object.keys(M.forms);}
 const reasons=[];
 if(hadLab&&hasLegacy){
  const c=tokens(archive.consonants),v=tokens(archive.vowels);
  if(archive.consonants!==undefined&&(!same(c,cfg.inventory['1C'].map(x=>x.sound))||!same(c,cfg.inventory['1K'].map(x=>x.sound))))reasons.push('The former quick-generator consonants differ from the active onset or coda inventory.');
  if(archive.vowels!==undefined&&!same(v,cfg.inventory['1V'].map(x=>x.sound)))reasons.push('The former quick-generator vowels differ from the active nucleus inventory.');
  const shapes=tokens(archive.patterns),mapping={V:'O',VC:'AL',CV:'MI',CVC:'RUN'};
  const active=Object.keys(M.forms).filter(form=>M.positions.some(pos=>(cfg.rules['SF|'+pos]||[]).some(r=>r.value===form&&r.weight>0)));
  if(archive.patterns!==undefined&&(!shapes.every(s=>mapping[s])||!same(shapes.map(s=>mapping[s]),active)))reasons.push('The former quick-generator patterns differ from the active syllable-form rules.');
  if(Number.isInteger(archive.min)&&Number.isInteger(archive.max)){const lengths=Array.from({length:10},(_,i)=>i+1).filter(n=>n>=archive.min&&n<=archive.max).map(String);if(!same(lengths,cfg.rules.MF.filter(r=>r.weight>0).map(r=>r.value)))reasons.push('The former quick-generator length range differs from the active morpheme-length frequencies.');}
 }
 if(hasLegacy&&tokens(archive.patterns).some(s=>!['V','VC','CV','CVC'].includes(s)))reasons.push('Complex former quick-generator templates are archived for review. Configure clusters and component sizes explicitly before using them.');
 if(!hadLab&&!cfg.rules['SF|mono'].some(r=>r.weight>0)){for(const pos of M.positions)cfg.rules['SF|'+pos].find(r=>r.value==='MI').weight=10;cfg.allowedForms=['MI'];}
 M.validate(cfg);language.lab=cfg;
 language.soundMigration={version:1,archive:hasLegacy?archive:null,pending:reasons.length>0,reasons};
 for(const key of legacyFields)delete language[key];
 return language;
}
function create(){const cfg=M.defaults();cfg.allowedForms=['MI','RUN'];return cfg;}
function summary(cfg){const list=codes=>[...new Set(codes.flatMap(code=>(cfg.inventory[code]||[]).map(x=>x.sound)))];return {total:M.codes.reduce((n,c)=>n+cfg.inventory[c].length,0),consonants:list(['1C','2C','3C','1K','2K','3K']),vowels:list(['1V','2V','3V']),tones:list(['T']),patterns:(cfg.allowedForms||Object.keys(M.forms)).map(c=>labels[c]),lengths:cfg.rules.MF.filter(r=>r.weight>0).map(r=>r.value)};}
const api={upgrade,create,summary,readMigration,labels};if(typeof module!=='undefined')module.exports=api;else root.SoundSystem=api;
})(typeof window!=='undefined'?window:this);
