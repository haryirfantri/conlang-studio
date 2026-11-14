const assert=require('node:assert/strict');
const fs=require('node:fs'),M=require('../dist/morphology.js');
const cfg=M.defaults({consonants:'p ʃ',vowels:'a i',min:1,max:4,patterns:'CV CVC V'});
for(const method of ['three','fixed','dynamic','hybrid']){
 const settings=M.copy(cfg);settings.method=method;
 const out=M.generate(settings,{count:50,seed:'studio-test'});
 assert.deepEqual(out.errors,[]);assert.equal(out.results.length,50);
 assert.deepEqual(out,M.generate(settings,{count:50,seed:'studio-test'}));
 for(const result of out.results){const n=result.syllables.length;assert.ok(n>=1&&n<=4);result.syllables.forEach((s,i)=>{
  assert.equal(s.position,n===1?'mono':i===0?'iS':i===n-1?'fS':'mS');
  for(const p of s.parts)assert.ok(settings.rules[p.code+'|'+s.form+'|'+s.position].find(x=>x.value===p.sound).weight>0);
 });}
}
// Existing combined tables migrate once, deeply, across every rule level.
const legacy=M.copy(cfg);legacy.version=1;
for(const key of Object.keys(legacy.rules))if(key.endsWith('|mono'))delete legacy.rules[key];
legacy.inventory.T=[{sound:'˥',text:'́'}];legacy.rules['T|MI|iS']=[{value:'˥',weight:7}];
legacy.rules['SF|fS'].find(r=>r.value==='O').weight=10;
const initial=M.copy(Object.fromEntries(Object.entries(legacy.rules).filter(([k])=>k.endsWith('|iS'))));
M.validate(legacy);M.complete(legacy);assert.equal(legacy.version,2);
for(const [key,rows] of Object.entries(initial)){assert.deepEqual(legacy.rules[key.slice(0,-2)+'mono'],legacy.rules[key]);for(const row of rows)assert.equal(legacy.rules[key].find(r=>r.value===row.value).weight,row.weight);}
assert.equal(legacy.rules['SF|fS'].find(r=>r.value==='O').weight,0,'preserve old effective final restrictions');
legacy.rules['1C|MI|mono'][0].weight=1;assert.notEqual(legacy.rules['1C|MI|iS'][0].weight,1);
legacy.rules['SF|mono'][0].weight=6;M.complete(legacy);assert.equal(legacy.rules['SF|mono'][0].weight,6,'migration is idempotent');
// Distinct form, formation size, sound, and tone rules drive the right positions.
const separate=M.defaults({consonants:'p',vowels:'a i',min:1,max:1,patterns:'CV'});
separate.inventory['2C']=[{sound:'tr',text:'tr'}];separate.inventory.T=[{sound:'˥',text:'́'},{sound:'˩',text:'̀'}];M.complete(separate);
const force=(key,value)=>{for(const r of separate.rules[key])r.weight=r.value===value?10:0};
force('SF|mono','MI');force('C Formation|MI|mono','2C');force('1V|MI|mono','i');force('T|MI|mono','˥');
force('SF|iS','O');force('1V|O|iS','a');force('T|O|iS','˩');
force('SF|mS','O');force('1V|O|mS','i');force('SF|fS','AL');force('1V|AL|fS','a');
let out=M.generate(separate,{count:1,seed:'independent'});assert.deepEqual(out.errors,[]);assert.equal(out.results[0].phonetic,'tri˥');assert.equal(out.results[0].text,'trí');
force('MF','3');out=M.generate(separate,{count:1,seed:'independent'});assert.deepEqual(out.errors,[]);assert.deepEqual(out.results[0].syllables.map(s=>[s.position,s.form,s.phonetic]),[['iS','O','a˩'],['mS','O','i'],['fS','AL','ap']]);
force('1V|O|iS','i');force('MF','1');assert.equal(M.generate(separate,{count:1,seed:'independent'}).results[0].phonetic,'tri˥','initial edits do not alter monosyllables');
force('1V|MI|mono','missing');assert.match(M.generate(separate,{count:1}).errors[0],/Enable choices/);
const invalid=M.copy(cfg);invalid.rules.MF[0].weight=-1;assert.throws(()=>M.validate(invalid),/0 to 10/);
const duplicate=M.copy(cfg);duplicate.inventory['1C'].push(duplicate.inventory['1C'][0]);assert.throws(()=>M.validate(duplicate),/unique/);
const roundTrip=JSON.parse(JSON.stringify(legacy));M.validate(roundTrip);M.complete(roundTrip);assert.deepEqual(M.generate(roundTrip,{count:10,seed:'backup'}),M.generate(legacy,{count:10,seed:'backup'}));
assert.doesNotMatch(fs.readFileSync(__dirname+'/../dist/index.html','utf8')+fs.readFileSync(__dirname+'/../dist/lab.js','utf8'),/hayyif|excel|workbook|worksheet|loadHayyif/i);
assert.ok(!fs.existsSync(__dirname+'/../dist/hayyif-preset.js'));
console.log('Passed: four generation modes, 200 forms, independent position rules at every level, legacy migration and idempotence, transcription and tones, JSON round-trip, invalid choices, and preset removal.');
