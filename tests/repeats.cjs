const assert=require('node:assert/strict'),M=require('../dist/morphology.js');
const canonical=forms=>forms.map(r=>r.phonetic.normalize('NFC'));
for(const method of ['three','fixed','dynamic','hybrid','random']){
 const cfg=M.defaults();cfg.method=method;
 const out=M.generate(cfg,{count:50,seed:'repeat-regression'});
 assert.equal(out.results.length,50,method+' should fill a rich sound system');assert.deepEqual(out.errors,[]);assert.equal(new Set(canonical(out.results)).size,50,method+' must not return duplicate pronunciations by default');
 assert.deepEqual(out,M.generate(cfg,{count:50,seed:'repeat-regression'}),method+' seed replay');
 // Enabling repeats bypasses duplicate filtering, so this detects the underlying pool bug.
 const raw=M.generate({...cfg,allowRepeats:true},{count:30,seed:'repeat-repro'});
 assert.equal(raw.duplicatesSkipped,0);assert.ok(new Set(canonical(raw.results)).size>15,method+' must refresh pools even when repeats are allowed');
}
for(const method of ['three','fixed','dynamic','hybrid','random']){
 const tiny=M.defaults({consonants:'p',vowels:'a',min:1,max:1,patterns:'CV'});tiny.method=method;
 const unique=M.generate(tiny,{count:8,seed:'only-one'});
 assert.equal(unique.results.length,1);assert.equal(unique.results[0].phonetic,'pa');assert.equal(unique.duplicatesSkipped,60);assert.equal(unique.attempted,61);assert.match(unique.errors[0],/Returning 1 of 8/);assert.equal(unique.diagnostics.find(d=>d.kind==='duplicate').count,60);
 const raw=M.generate({...tiny,allowRepeats:true},{count:8,seed:'only-one'});assert.equal(raw.results.length,8);assert.deepEqual(raw.errors,[]);assert.ok(raw.results.every(r=>r.phonetic==='pa'));
}
const small=M.defaults({consonants:'p t',vowels:'a',min:1,max:1,patterns:'CV'});let out=M.generate(small,{count:8,seed:'two-forms'});assert.deepEqual(new Set(canonical(out.results)),new Set(['pa','ta']));assert.match(out.errors[0],/Returning 2 of 8/);
// Pronunciation identity disregards written form, syllable breaks, and Unicode encoding variants.
const aliases=M.defaults({consonants:'p',vowels:'é é',min:1,max:1,patterns:'CV'});aliases.inventory['1V']=[{sound:'é',text:'one'},{sound:'é',text:'two'}];M.complete(aliases);out=M.generate(aliases,{count:4,seed:'normalized'});assert.equal(out.results.length,1);assert.equal(canonical(out.results)[0],'pé');
const constrained=M.defaults();constrained.constraints=[{scope:'any',sequence:'pa'}];out=M.generate(constrained,{count:50,seed:'combined'});assert.equal(out.results.length,50);assert.equal(new Set(canonical(out.results)).size,50);assert.ok(out.results.every(r=>!r.phonetic.includes('pa')));
const bad=M.defaults();bad.allowRepeats='yes';assert.throws(()=>M.validate(bad),/boolean/);
const legacy=M.defaults();delete legacy.allowRepeats;M.validate(legacy);M.complete(legacy);assert.equal(legacy.allowRepeats,false);legacy.allowRepeats=true;M.complete(legacy);assert.equal(legacy.allowRepeats,true);
console.log('Passed: all five methods produce distinct batches; raw sampling refreshes pools; bounded shortages, optional repeats, Unicode identity, constraints, and seed replay.');
